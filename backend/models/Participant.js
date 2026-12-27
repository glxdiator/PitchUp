const { DataTypes } = require('sequelize')

function defineParticipant(sequelize) {
  return sequelize.define(
    'Participant',
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      game_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      player_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      is_host: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      tableName: 'participants',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: false,
    },
  )
}

module.exports = defineParticipant
