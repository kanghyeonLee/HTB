const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const User = require('./user');
const VideoLike = require('./videoLike');
const VideoBookmark = require('./videoBookmark');
const Video = sequelize.define('Video', {
  intro: DataTypes.STRING,
  url: DataTypes.STRING,
  avatar: DataTypes.STRING,
  isPrivate:  { type: DataTypes.BOOLEAN, defaultValue: false },
  likes: DataTypes.INTEGER,
  comments: DataTypes.INTEGER,
  shares: DataTypes.INTEGER
});
Video.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Video, { foreignKey: 'userId' });

Video.hasMany(VideoLike, { foreignKey: 'videoId' });
VideoLike.belongsTo(Video, { foreignKey: 'videoId' });
User.hasMany(VideoLike, { foreignKey: 'userId' });
VideoLike.belongsTo(User, { foreignKey: 'userId' });

Video.hasMany(VideoBookmark, { foreignKey: 'videoId' });
VideoBookmark.belongsTo(Video, { foreignKey: 'videoId' });
User.hasMany(VideoBookmark, { foreignKey: 'userId' });
VideoBookmark.belongsTo(User, { foreignKey: 'userId' });

module.exports = Video;