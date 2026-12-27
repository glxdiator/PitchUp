const crypto = require('crypto')
const { User, Sport, Game, JoinRequest, Participant, ChatRoom, Message } = require('../models/index')
const { hashPassword, checkPassword } = require('./authentication')
const { logger } = require('./logger')
const { joinedLabel, todayDateKey } = require('../utils/time')

// Earlier versions gave every demo account this password, so it is public knowledge.
// It can't be chosen any more, and accounts that still use it are moved off it at startup.
const RETIRED_PASSWORD = 'password123'
const MIN_PASSWORD_LENGTH = 10

/**
 * The password for the demo accounts: DEMO_PASSWORD from .env, or a random one when that
 * is missing, too short or the retired password. Nothing usable is kept in the source.
 */
function chooseDemoPassword() {
  const fromEnv = (process.env.DEMO_PASSWORD || '').trim()
  if (fromEnv.length >= MIN_PASSWORD_LENGTH && fromEnv !== RETIRED_PASSWORD) {
    return { password: fromEnv, generated: false }
  }
  if (fromEnv) {
    logger.warn(`DEMO_PASSWORD ignored: use at least ${MIN_PASSWORD_LENGTH} characters and not the old demo password`)
  }
  return { password: crypto.randomBytes(12).toString('base64url'), generated: true }
}

const SPORTS = [
  { name: 'Football', icon: 'sports_soccer', imageUrl: 'https://images.unsplash.com/photo-1517927033932-b3d18e61fb3a?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Basketball', icon: 'sports_basketball', imageUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Tennis', icon: 'sports_tennis', imageUrl: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Volleyball', icon: 'sports_volleyball', imageUrl: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Padel', icon: 'sports_tennis', imageUrl: 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Athletics', icon: 'directions_run', imageUrl: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1200&q=80' },
]

const USERS = [
  {
    name: 'Alex Chen',
    email: 'alex@university.edu',
    role: 'admin',
    program: 'Computer Science, Class of 2025',
    skillLevel: 'advanced',
    bio: 'Runs the board and plays wherever a spot is open.',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=176&h=176&q=75',
    joined: 'Aug 2021',
  },
  {
    name: 'Sarah Jenkins',
    email: 'sarah@university.edu',
    role: 'user',
    program: 'Mechanical Engineering, Class of 2026',
    skillLevel: 'intermediate',
    bio: 'Left back, always up for a midweek kickaround.',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=176&h=176&q=75',
    joined: 'Sep 2022',
  },
  {
    name: 'Marcus Doyle',
    email: 'marcus@university.edu',
    role: 'user',
    program: 'Sports Science, Class of 2027',
    skillLevel: 'beginner',
    bio: 'New in town, learning the ropes on the court.',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=176&h=176&q=75',
    joined: 'Jan 2024',
  },
]

// Seeded games are dated relative to the day the seed runs, so a freshly provisioned
// database always shows upcoming games rather than a board full of expired ones.
function dateInDays(offset) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return todayDateKey(date)
}

function gamesFor(userIds, sportIds) {
  return [
    {
      hostId: userIds['sarah@university.edu'],
      sportId: sportIds.Football,
      title: 'Tuesday Evening Kickaround',
      description:
        'Casual 5-a-side on the astro turf. We play for an hour and mix teams up halfway if it is unbalanced. Bring boots suitable for 3G, no metal studs. Ball and bibs provided.',
      date: dateInDays(2),
      startTime: '18:00',
      durationMinutes: 60,
      venue: 'Regents Park - The Hub',
      addressDetails: 'Pitch 3, main entrance off Outer Circle',
      totalSpots: 10,
      skillLevel: 'intermediate',
      costPerPlayer: 5,
      coverImage: SPORTS[0].imageUrl,
    },
    {
      hostId: userIds['alex@university.edu'],
      sportId: sportIds.Basketball,
      title: 'Downtown Courts 3v3',
      description: 'Quick after-lecture run at the main campus courts. First to 21, winners stay on.',
      date: dateInDays(3),
      startTime: '18:00',
      durationMinutes: 45,
      venue: 'Main Campus West',
      totalSpots: 6,
      skillLevel: 'intermediate',
      costPerPlayer: 0,
      coverImage: SPORTS[1].imageUrl,
    },
    {
      hostId: userIds['alex@university.edu'],
      sportId: sportIds.Tennis,
      title: 'Evening Doubles',
      description: 'Advanced doubles. First to arrive picks the court, we rotate partners each set.',
      date: dateInDays(4),
      startTime: '19:30',
      durationMinutes: 90,
      venue: 'North Rec Center',
      totalSpots: 4,
      skillLevel: 'advanced',
      costPerPlayer: 8,
      coverImage: SPORTS[2].imageUrl,
    },
    {
      hostId: userIds['sarah@university.edu'],
      sportId: sportIds.Volleyball,
      title: 'Beach V-Ball Social',
      description: 'Mixed 4v4 on the sand pits. Beginners very welcome, we rotate every game.',
      date: dateInDays(6),
      startTime: '16:00',
      durationMinutes: 120,
      venue: 'Sand Pits South',
      totalSpots: 8,
      skillLevel: 'any',
      costPerPlayer: 0,
      coverImage: SPORTS[3].imageUrl,
    },
    {
      hostId: userIds['marcus@university.edu'],
      sportId: sportIds.Athletics,
      title: 'Sunday Long Run',
      description:
        'Steady 10k loop through the park and back along the canal. Two pace groups, nobody gets left behind.',
      date: dateInDays(9),
      startTime: '08:00',
      durationMinutes: 90,
      venue: 'Outside the St. James hospital',
      mapLink: '48.2082, 16.3738',
      totalSpots: 10,
      skillLevel: 'any',
      costPerPlayer: 0,
      coverImage: SPORTS[5].imageUrl,
    },
  ]
}

/** Insert the sport lookup rows that are missing. Safe to call on every boot. */
async function seedSports() {
  const sportIds = {}
  for (const sport of SPORTS) {
    const [row] = await Sport.findOrCreate({
      where: { name: sport.name },
      defaults: { name: sport.name, icon: sport.icon, image_url: sport.imageUrl },
    })
    sportIds[sport.name] = row.id
  }
  return sportIds
}

/** Insert the demo accounts that are missing and retire the old public password. */
async function seedUsers() {
  const userIds = {}
  const { password, generated } = chooseDemoPassword()
  let changed = 0

  for (const user of USERS) {
    const existing = await User.findOne({ where: { email: user.email } })
    if (existing) {
      userIds[user.email] = existing.id
      if (await checkPassword(RETIRED_PASSWORD, existing.password)) {
        await existing.update({ password: await hashPassword(password) })
        changed += 1
        logger.warn(`Replaced the old public password of ${user.email}`)
      }
      continue
    }

    const created = await User.create({
      name: user.name,
      email: user.email,
      password: await hashPassword(password),
      role: user.role,
      program: user.program,
      skill_level: user.skillLevel,
      bio: user.bio,
      avatar_url: user.avatarUrl,
      joined: user.joined || joinedLabel(),
    })
    userIds[user.email] = created.id
    changed += 1
    logger.info(`Seeded ${user.role} account ${user.email}`)
  }

  // Shown once on the console only. The logger also writes to files, where it would stay.
  if (generated && changed > 0) {
    console.log(`\nDemo account password (shown once): ${password}\nSet DEMO_PASSWORD in .env to choose your own.\n`)
  }
  return userIds
}

/**
 * Games are only seeded into an empty games table. Once anybody has posted a real game
 * the demo content stays out of the way rather than reappearing on every restart.
 */
async function seedGames(userIds, sportIds) {
  if ((await Game.count()) > 0) return

  const created = []
  for (const game of gamesFor(userIds, sportIds)) {
    const row = await Game.create({
      host_id: game.hostId,
      sport_id: game.sportId,
      title: game.title,
      description: game.description || '',
      date: game.date,
      start_time: game.startTime,
      duration_minutes: game.durationMinutes,
      venue: game.venue,
      address_details: game.addressDetails || '',
      map_link: game.mapLink || '',
      total_spots: game.totalSpots,
      skill_level: game.skillLevel,
      cost_per_player: game.costPerPlayer,
      status: 'open',
      cover_image: game.coverImage || '',
    })

    // Every game carries its host on the team sheet and owns exactly one chat room,
    // matching what gameModel.create() does for a game posted through the API.
    await Participant.create({ game_id: row.id, player_id: game.hostId, is_host: true })
    const room = await ChatRoom.create({ game_id: row.id, name: row.title })
    await Message.create({
      room_id: room.id,
      sender_id: game.hostId,
      body: `${USERS.find((u) => userIds[u.email] === game.hostId)?.name} created this game`,
      type: 'system',
    })

    created.push({ game: row, room })
  }

  const marcusId = userIds['marcus@university.edu']
  const kickaround = created[0]
  const doubles = created[2]

  // One accepted request (Marcus is on the team sheet with chat history) and one still
  // pending, so the request inbox has something in it on the first login.
  await JoinRequest.create({
    game_id: kickaround.game.id,
    player_id: marcusId,
    message: 'Hey, missed the last run but I am back in town. Need a defender?',
    status: 'accepted',
  })
  await Participant.create({ game_id: kickaround.game.id, player_id: marcusId, is_host: false })
  await Message.create({
    room_id: kickaround.room.id,
    sender_id: marcusId,
    body: 'Marcus Doyle joined the game',
    type: 'system',
  })
  await Message.create({
    room_id: kickaround.room.id,
    sender_id: userIds['sarah@university.edu'],
    body: 'Marcus is in. See everyone tomorrow at 6!',
    type: 'text',
  })

  await JoinRequest.create({
    game_id: doubles.game.id,
    player_id: marcusId,
    message: 'Still learning but I can hold a rally. Room for one more?',
    status: 'pending',
  })

  logger.info(`Seeded ${created.length} demo games with chat rooms and join requests`)
}

/**
 * Fill an empty database with the content the README documents. Every step is additive
 * and checks for what already exists, so running it on a populated database is a no-op
 * and re-running `node app.js` is always safe.
 */
async function seedDatabase() {
  const sportIds = await seedSports()
  const userIds = await seedUsers()
  await seedGames(userIds, sportIds)
}

module.exports = { seedDatabase }
