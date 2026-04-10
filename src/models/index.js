'use strict';

const sequelize = require('../config/database');
const User = require('./User');
const Product = require('./Product');

// Sync all models with the database
const syncDatabase = async () => {
  await sequelize.sync({ alter: true });
};

module.exports = { sequelize, User, Product, syncDatabase };
