const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const User = sequelize.define('User', {
  username:    { type: DataTypes.STRING, unique: true, allowNull: false },
  passwordHash:{ type: DataTypes.STRING, allowNull: false },
  name:        { type: DataTypes.STRING, allowNull: false },
  phone:       { type: DataTypes.STRING, unique: true, allowNull: false },
  email:       { type: DataTypes.STRING, unique: true, allowNull: false },
  avatar:      { type: DataTypes.STRING, allowNull: true}
}, {
  indexes: [
    { unique: true, fields: ['username'] },
    { unique: true, fields: ['phone'] },
    { unique: true, fields: ['email'] }
  ]
});
module.exports = User;