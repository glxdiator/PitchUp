const { DataTypes } = require('sequelize')

function defineJoinRequest(sequelize) {
  return sequelize.define(
    'JoinRequest',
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
      message: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'pending',
      },
    },
    {
      tableName: 'join_requests',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: false,
    },
  )
}

module.exports = defineJoinRequest
