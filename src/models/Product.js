'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Product model – basic inventory / catalogue item
const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(150),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Product name cannot be empty' },
      len: { args: [2, 150], msg: 'Name must be between 2 and 150 characters' },
    },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: { args: [0], msg: 'Price must be a non-negative number' },
      isDecimal: { msg: 'Price must be a valid decimal number' },
    },
  },
  stock: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: { args: [0], msg: 'Stock cannot be negative' },
      isInt: { msg: 'Stock must be an integer' },
    },
  },
  category: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
});

module.exports = Product;
