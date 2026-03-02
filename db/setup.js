// Ali Masoumi
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./db/movies.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT DEFAULT 'guest'
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS watchlist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    movie_id TEXT,
    title TEXT,
    poster TEXT,
  overview TEXT
  )`);

  db.run(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      movie_id INTEGER,
      review TEXT
    )`);

  db.run(`INSERT OR IGNORE INTO users (username, password, role) VALUES ('admin', 'secret1', 'admin')`);
});

module.exports = db;
