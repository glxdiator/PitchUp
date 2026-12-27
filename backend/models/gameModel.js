const { Op } = require('sequelize')
const { Game, Sport, User, Participant, JoinRequest, ChatRoom, Message, sequelize } = require('./index')
const { toPublicUser } = require('./userModel')
const { toSport } = require('./sportModel')
const { todayDateKey, localDateTimeKey, toDateOnly, toTimeOnly } = require('../utils/time')

const HOST_ATTRIBUTES = ['id', 'name', 'avatar_url', 'skill_level', 'program', 'games_played', 'joined']

const INCLUDES = [
  { model: Sport, as: 'sport' },
  { model: User, as: 'host', attributes: HOST_ATTRIBUTES },
  { model: Participant, as: 'participants', attributes: ['id'] },
]

function toGameResponse(row) {
  if (!row) return null
  const data = row.get ? row.get({ plain: true }) : row
  const spotsFilled = Array.isArray(data.participants) ? data.participants.length : 0

  return {
    id: data.id,
    hostId: data.host_id,
    host: data.host ? toPublicUser(data.host) : null,
    sportId: data.sport_id,
    sport: data.sport ? toSport(data.sport) : null,
    title: data.title,
    description: data.description || '',
    date: toDateOnly(data.date),
    startTime: toTimeOnly(data.start_time),
    durationMinutes: data.duration_minutes,
    venue: data.venue,
    addressDetails: data.address_details || '',
    mapLink: data.map_link || '',
    totalSpots: data.total_spots,
    spotsFilled,
    spotsLeft: Math.max(0, data.total_spots - spotsFilled),
    skillLevel: data.skill_level,
    costPerPlayer: Number(data.cost_per_player),
    isFree: Number(data.cost_per_player) === 0,
    status: data.status,
    coverImage: data.cover_image || '',
    createdAt: data.created_at,
  }
}

// Games have no scheduler behind them, so a game whose end time has passed is retired
// lazily: one cheap UPDATE ahead of a read, throttled so a burst of requests does not
// repeat it. The cutoff is built from the app's clock rather than the database's NOW(),
// because date/start_time hold wall-clock values the host typed, and the DB server sits
// in its own timezone. Cancelled games are left alone.
const FINISH_SWEEP_INTERVAL_MS = 60 * 1000
let lastSweepAt = 0

async function finishPastGames() {
  const startedAt = Date.now()
  if (startedAt - lastSweepAt < FINISH_SWEEP_INTERVAL_MS) return
  lastSweepAt = startedAt

  try {
    await sequelize.query(
      `UPDATE games
          SET status = 'finished'
        WHERE status IN ('open', 'full')
          AND TIMESTAMP(\`date\`, start_time) + INTERVAL duration_minutes MINUTE < ?`,
      { replacements: [localDateTimeKey()] },
    )
  } catch (error) {
    // A failed sweep must never take a read down with it.
    console.error('[games] could not retire past games:', error.message)
  }
}

function buildFilters(query = {}) {
  const where = {}

  if (query.sportId) where.sport_id = query.sportId
  if (query.hostId) where.host_id = query.hostId
  if (query.status) where.status = query.status
  if (query.skillLevel && query.skillLevel !== 'any') where.skill_level = query.skillLevel
  if (query.date) where.date = query.date
  if (query.from) where.date = { [Op.gte]: query.from }
  if (query.search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${query.search}%` } },
      { venue: { [Op.like]: `%${query.search}%` } },
    ]
  }

  return where
}

async function getAll(query = {}) {
  await finishPastGames()

  const rows = await Game.findAll({
    where: buildFilters(query),
    include: INCLUDES,
    order: [
      ['date', 'ASC'],
      ['start_time', 'ASC'],
    ],
  })

  const games = rows.map(toGameResponse)
  if (query.openOnly === 'true' || query.openOnly === true) {
    return games.filter((game) => game.status === 'open' && game.spotsLeft > 0)
  }
  return games
}

// "Happening soon" means upcoming. Nothing moves a game to 'finished' when its time
// passes, so without a date floor the oldest still-open game leads the landing page.
async function getFeatured(limit = 4) {
  const games = await getAll({ status: 'open', from: todayDateKey() })
  return games.slice(0, limit)
}

async function getById(id) {
  await finishPastGames()
  return toGameResponse(await Game.findByPk(id, { include: INCLUDES }))
}

async function getByHost(hostId) {
  return getAll({ hostId })
}

async function create(hostId, data) {
  const game = await Game.create({
    host_id: hostId,
    sport_id: data.sportId,
    title: data.title,
    description: data.description || '',
    date: data.date,
    start_time: data.startTime,
    duration_minutes: data.durationMinutes || 60,
    venue: data.venue,
    address_details: data.addressDetails || '',
    map_link: data.mapLink || '',
    total_spots: data.totalSpots,
    skill_level: data.skillLevel || 'any',
    cost_per_player: data.costPerPlayer || 0,
    status: data.status || 'open',
    cover_image: data.coverImage || '',
  })

  await Participant.create({ game_id: game.id, player_id: hostId, is_host: true })
  await ChatRoom.create({ game_id: game.id, name: game.title })

  return getById(game.id)
}

async function update(id, data) {
  const updates = {}
  const map = {
    sportId: 'sport_id',
    title: 'title',
    description: 'description',
    date: 'date',
    startTime: 'start_time',
    durationMinutes: 'duration_minutes',
    venue: 'venue',
    addressDetails: 'address_details',
    mapLink: 'map_link',
    totalSpots: 'total_spots',
    skillLevel: 'skill_level',
    costPerPlayer: 'cost_per_player',
    status: 'status',
    coverImage: 'cover_image',
  }

  for (const [key, column] of Object.entries(map)) {
    if (data[key] !== undefined) updates[column] = data[key]
  }

  if (Object.keys(updates).length > 0) {
    await Game.update(updates, { where: { id } })
  }

  if (updates.title) {
    await ChatRoom.update({ name: updates.title }, { where: { game_id: id } })
  }

  return getById(id)
}

async function remove(id) {
  return sequelize.transaction(async (transaction) => {
    const rooms = await ChatRoom.findAll({
      where: { game_id: id },
      attributes: ['id'],
      transaction,
    })
    const roomIds = rooms.map((room) => room.id)

    if (roomIds.length > 0) {
      await Message.destroy({ where: { room_id: roomIds }, transaction })
      await ChatRoom.destroy({ where: { game_id: id }, transaction })
    }

    await JoinRequest.destroy({ where: { game_id: id }, transaction })
    await Participant.destroy({ where: { game_id: id }, transaction })

    return Game.destroy({ where: { id }, transaction })
  })
}

async function getParticipants(gameId) {
  const rows = await Participant.findAll({
    where: { game_id: gameId },
    include: [{ model: User, as: 'player', attributes: HOST_ATTRIBUTES }],
    order: [['id', 'ASC']],
  })

  return rows.map((row) => {
    const data = row.get({ plain: true })
    return {
      id: data.id,
      gameId: data.game_id,
      isHost: Boolean(data.is_host),
      joinedAt: data.created_at,
      player: toPublicUser(data.player),
    }
  })
}

async function isParticipant(gameId, playerId) {
  const total = await Participant.count({ where: { game_id: gameId, player_id: playerId } })
  return total > 0
}

async function countParticipants(gameId) {
  return Participant.count({ where: { game_id: gameId } })
}

async function addParticipant(gameId, playerId) {
  const [participant] = await Participant.findOrCreate({
    where: { game_id: gameId, player_id: playerId },
    defaults: { game_id: gameId, player_id: playerId, is_host: false },
  })
  return participant
}

async function removeParticipant(participantId) {
  return Participant.destroy({ where: { id: participantId } })
}

async function findParticipant(participantId) {
  const row = await Participant.findByPk(participantId, {
    include: [{ model: Game, as: 'game' }],
  })
  if (!row) return null
  const data = row.get({ plain: true })
  return {
    id: data.id,
    gameId: data.game_id,
    playerId: data.player_id,
    isHost: Boolean(data.is_host),
    hostId: data.game?.host_id,
    gameStatus: data.game?.status,
  }
}

async function refreshStatus(gameId) {
  const game = await Game.findByPk(gameId)
  if (!game || game.status === 'cancelled' || game.status === 'finished') return

  const filled = await countParticipants(gameId)
  const nextStatus = filled >= game.total_spots ? 'full' : 'open'
  if (game.status !== nextStatus) {
    await Game.update({ status: nextStatus }, { where: { id: gameId } })
  }
}

module.exports = {
  toGameResponse,
  finishPastGames,
  getAll,
  getFeatured,
  getById,
  getByHost,
  create,
  update,
  remove,
  getParticipants,
  isParticipant,
  countParticipants,
  addParticipant,
  removeParticipant,
  findParticipant,
  refreshStatus,
}
