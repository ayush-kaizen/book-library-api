const Database = require('better-sqlite3');

// Create/open database file
const db = new Database('books.db');

// Create books table if it doesn't exist
const createTable = () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      year INTEGER NOT NULL,
      category TEXT DEFAULT 'Uncategorized',
      rating INTEGER DEFAULT 0,
      notes TEXT
    )
  `;
  db.prepare(sql).run();
};

// Initialize database
createTable();

module.exports = db;