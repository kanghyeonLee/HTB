const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const VideoBookmark = sequelize.define('VideoBookmark', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  videoId: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  indexes: [
    { unique: true, fields: ['userId','videoId'] }
  ]
});

module.exports = VideoBookmark;
