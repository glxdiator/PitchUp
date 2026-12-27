const { Sequelize, DataTypes } = require('sequelize')

const defineUser = require('./User')
const defineSport = require('./Sport')
const defineGame = require('./Game')
const defineJoinRequest = require('./JoinRequest')
const defineParticipant = require('./Participant')
const defineChatRoom = require('./ChatRoom')
const defineMessage = require('./Message')

const sequelize = new Sequelize(
  process.env.DB_NAME || 'pitchup',
  process.env.DB_USER || process.env.DB_USERNAME || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    dialect: 'mysql',
    logging: false,
    define: {
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: false,
    },
  },
)

const User = defineUser(sequelize)
const Sport = defineSport(sequelize)
const Game = defineGame(sequelize)
const JoinRequest = defineJoinRequest(sequelize)
const Participant = defineParticipant(sequelize)
const ChatRoom = defineChatRoom(sequelize)
const Message = defineMessage(sequelize)

User.hasMany(Game, { foreignKey: 'host_id', as: 'hostedGames', onDelete: 'CASCADE' })
Game.belongsTo(User, { foreignKey: 'host_id', as: 'host' })

Sport.hasMany(Game, { foreignKey: 'sport_id', as: 'games', onDelete: 'RESTRICT' })
Game.belongsTo(Sport, { foreignKey: 'sport_id', as: 'sport' })

Game.hasMany(JoinRequest, { foreignKey: 'game_id', as: 'joinRequests', onDelete: 'CASCADE' })
JoinRequest.belongsTo(Game, { foreignKey: 'game_id', as: 'game' })
JoinRequest.belongsTo(User, { foreignKey: 'player_id', as: 'player' })
User.hasMany(JoinRequest, { foreignKey: 'player_id', as: 'joinRequests', onDelete: 'CASCADE' })

Game.hasMany(Participant, { foreignKey: 'game_id', as: 'participants', onDelete: 'CASCADE' })
Participant.belongsTo(Game, { foreignKey: 'game_id', as: 'game' })
Participant.belongsTo(User, { foreignKey: 'player_id', as: 'player' })
User.hasMany(Participant, { foreignKey: 'player_id', as: 'participations', onDelete: 'CASCADE' })

Game.hasOne(ChatRoom, { foreignKey: 'game_id', as: 'chatRoom', onDelete: 'CASCADE' })
ChatRoom.belongsTo(Game, { foreignKey: 'game_id', as: 'game' })

ChatRoom.hasMany(Message, { foreignKey: 'room_id', as: 'messages', onDelete: 'CASCADE' })
Message.belongsTo(ChatRoom, { foreignKey: 'room_id', as: 'room' })
Message.belongsTo(User, { foreignKey: 'sender_id', as: 'sender' })
User.hasMany(Message, { foreignKey: 'sender_id', as: 'sentMessages', onDelete: 'CASCADE' })

async function testConnection() {
  await sequelize.authenticate()
}

// sequelize.sync() creates missing tables but never touches existing ones, so columns
// added after a database was first created have to be filled in by hand.
const ADDED_COLUMNS = [
  ['games', 'map_link', { type: DataTypes.STRING(512), defaultValue: '' }],
]

async function addMissingColumns() {
  const queryInterface = sequelize.getQueryInterface()

  for (const [table, column, definition] of ADDED_COLUMNS) {
    const existing = await queryInterface.describeTable(table)
    if (existing[column]) continue
    await queryInterface.addColumn(table, column, definition)
    console.log(`Added missing column ${table}.${column}`)
  }
}

async function syncDatabase() {
  await sequelize.sync()
  await addMissingColumns()
}

module.exports = {
  sequelize,
  User,
  Sport,
  Game,
  JoinRequest,
  Participant,
  ChatRoom,
  Message,
  testConnection,
  syncDatabase,
}
