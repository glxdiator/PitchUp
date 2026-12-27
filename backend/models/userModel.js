const { Op } = require('sequelize')
const { User, Game, JoinRequest, Participant, ChatRoom, Message, sequelize } = require('./index')

const COLUMN_MAP = {
  name: 'name',
  email: 'email',
  role: 'role',
  program: 'program',
  skillLevel: 'skill_level',
  bio: 'bio',
  avatarUrl: 'avatar_url',
  passwordHash: 'password',
  deleted: 'deleted',
}

function toPublicUser(row) {
  if (!row) return null
  const data = row.get ? row.get({ plain: true }) : row
  return {
    id: data.id,
    name: data.name,
    role: data.role || 'user',
    program: data.program || '',
    skillLevel: data.skill_level || 'beginner',
    bio: data.bio || '',
    avatarUrl: data.avatar_url || '',
    gamesPlayed: data.games_played || 0,
    joined: data.joined || '',
  }
}

function toPrivateUser(row) {
  if (!row) return null
  const data = row.get ? row.get({ plain: true }) : row
  return {
    ...toPublicUser(row),
    email: data.email,
    deleted: Boolean(data.deleted),
  }
}

async function count() {
  return User.count()
}

async function findRawById(id) {
  return User.findByPk(id)
}

async function findRawByEmail(email) {
  return User.findOne({ where: { email } })
}

async function getPublicById(id) {
  return toPublicUser(await User.findOne({ where: { id, deleted: false } }))
}

async function getPrivateById(id) {
  return toPrivateUser(await findRawById(id))
}

async function getAllPublic() {
  const rows = await User.findAll({ where: { deleted: false }, order: [['id', 'ASC']] })
  return rows.map(toPublicUser)
}

async function getAllPrivate() {
  const rows = await User.findAll({ order: [['id', 'ASC']] })
  return rows.map(toPrivateUser)
}

async function emailExists(email) {
  const total = await User.count({ where: { email } })
  return total > 0
}

async function create(data) {
  const user = await User.create({
    name: data.name,
    email: data.email,
    password: data.passwordHash,
    role: data.role || 'user',
    program: data.program || 'Student',
    skill_level: data.skillLevel || 'beginner',
    bio: data.bio || '',
    avatar_url: data.avatarUrl || '',
    joined: data.joined,
  })
  return toPrivateUser(user)
}

async function update(id, fields) {
  const updates = {}
  for (const [key, column] of Object.entries(COLUMN_MAP)) {
    if (fields[key] !== undefined) {
      updates[column] = fields[key]
    }
  }

  if (Object.keys(updates).length > 0) {
    await User.update(updates, { where: { id } })
  }

  return getPrivateById(id)
}

async function softDelete(id) {
  await User.update({ deleted: true }, { where: { id } })
  return getPrivateById(id)
}

async function remove(id) {
  return sequelize.transaction(async (transaction) => {
    const games = await Game.findAll({
      where: { host_id: id },
      attributes: ['id'],
      transaction,
    })
    const gameIds = games.map((game) => game.id)

    if (gameIds.length > 0) {
      const rooms = await ChatRoom.findAll({
        where: { game_id: gameIds },
        attributes: ['id'],
        transaction,
      })
      const roomIds = rooms.map((room) => room.id)

      if (roomIds.length > 0) {
        await Message.destroy({ where: { room_id: roomIds }, transaction })
        await ChatRoom.destroy({ where: { game_id: gameIds }, transaction })
      }

      await JoinRequest.destroy({ where: { game_id: gameIds }, transaction })
      await Participant.destroy({ where: { game_id: gameIds }, transaction })
      await Game.destroy({ where: { host_id: id }, transaction })
    }

    await Message.destroy({ where: { sender_id: id }, transaction })
    await JoinRequest.destroy({ where: { player_id: id }, transaction })
    await Participant.destroy({ where: { player_id: id }, transaction })

    return User.destroy({ where: { id }, transaction })
  })
}

async function findFirstAdmin() {
  const row = await User.findOne({ where: { role: 'admin' }, order: [['id', 'ASC']] })
  return toPrivateUser(row)
}

async function incrementGamesPlayed(id) {
  await User.increment('games_played', { where: { id } })
}

async function search(term) {
  return User.findAll({
    where: { deleted: false, name: { [Op.like]: `%${term}%` } },
    order: [['name', 'ASC']],
  }).then((rows) => rows.map(toPublicUser))
}

module.exports = {
  toPublicUser,
  toPrivateUser,
  findRawById,
  findRawByEmail,
  getPublicById,
  getPrivateById,
  getAllPublic,
  getAllPrivate,
  emailExists,
  create,
  update,
  softDelete,
  remove,
  findFirstAdmin,
  incrementGamesPlayed,
  search,
  count,
}
