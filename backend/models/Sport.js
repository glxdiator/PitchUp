const { DataTypes } = require('sequelize')

function defineSport(sequelize) {
  return sequelize.define(
    'Sport',
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(64),
        allowNull: false,
        unique: true,
      },
      icon: {
        type: DataTypes.STRING(64),
        defaultValue: 'sports',
      },
      image_url: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'sports',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: false,
    },
  )
}

module.exports = defineSport
