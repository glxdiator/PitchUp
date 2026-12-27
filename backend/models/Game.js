const { DataTypes } = require('sequelize')

function defineGame(sequelize) {
  return sequelize.define(
    'Game',
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      host_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      sport_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      start_time: {
        type: DataTypes.TIME,
        allowNull: false,
      },
      duration_minutes: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 60,
      },
      venue: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      address_details: {
        type: DataTypes.STRING(255),
        defaultValue: '',
      },
      map_link: {
        type: DataTypes.STRING(512),
        defaultValue: '',
      },
      total_spots: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 10,
      },
      skill_level: {
        type: DataTypes.STRING(32),
        allowNull: false,
        defaultValue: 'any',
      },
      cost_per_player: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },
      status: {
        type: DataTypes.STRING(32),
        allowNull: false,
        defaultValue: 'open',
      },
      cover_image: {
        type: DataTypes.TEXT('long'),
        allowNull: true,
      },
    },
    {
      tableName: 'games',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: false,
    },
  )
}

module.exports = defineGame
