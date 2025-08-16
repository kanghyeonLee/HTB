const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const User = require('./user');
const Video = require('./video');

const Comment = sequelize.define('Comment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  }
});

Comment.belongsTo(User,   { foreignKey: 'userId' });
Comment.belongsTo(Video,  { foreignKey: 'videoId' });
User.hasMany(Comment,     { foreignKey: 'userId' });
Video.hasMany(Comment,    { foreignKey: 'videoId' });

module.exports = Comment;
