const {isMainThread} = require('worker_threads');

const config = require('config');
const mongoose = require('mongoose');

let conn;

if (isMainThread) {
  mongoose.Promise = global.Promise;
  mongoose.connect(config.get(`mongoUri`));
  conn = mongoose.connection;

  // TODO: Useful during development or boilerplate setup.
  // You may want to remove or replace these logs in production with a proper logger.
  conn.on('error', () => console.error('MongoDB connection error'));
  // eslint-disable-next-line no-console
  conn.on('open', () => console.log('Connected to MongoDB'));
}

module.exports = conn;
