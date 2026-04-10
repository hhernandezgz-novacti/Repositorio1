'use strict';

require('dotenv').config();
const app = require('./src/app');
const { syncDatabase } = require('./src/models');

const PORT = process.env.PORT || 3000;

const start = async () => {
  try {
    await syncDatabase();
    console.log('[DB] Database synchronised successfully.');

    app.listen(PORT, () => {
      console.log(`[SERVER] Running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  } catch (err) {
    console.error('[FATAL] Could not start server:', err.message);
    process.exit(1);
  }
};

start();
