'use strict';

const { Sequelize } = require('sequelize');
const path = require('path');

// Determine the storage path based on environment
const storagePath =
  process.env.NODE_ENV === 'test'
    ? path.resolve(__dirname, '../../database.test.sqlite')
    : path.resolve(process.env.DB_STORAGE || './database.sqlite');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: storagePath,
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
});

module.exports = sequelize;
