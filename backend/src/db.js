const path = require("path");
const Database = require("better-sqlite3");

const db = new Database(path.join(__dirname, "..", "shiro.db"));
db.pragma("foreign_keys = ON");

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE COLLATE NOCASE,
        password_hash TEXT NOT NULL,
        email TEXT UNIQUE COLLATE NOCASE,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`);

db.exec(`
    CREATE TABLE IF NOT EXISTS stores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL UNIQUE REFERENCES users(id),
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        whatsapp TEXT NOT NULL,
        description TEXT,
        logo_url TEXT,
        cover_url TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`);

db.exec(`
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        store_id INTEGER NOT NULL REFERENCES stores(id),
        name TEXT NOT NULL,
        price REAL NOT NULL,
        description TEXT NOT NULL DEFAULT ''
)`);

module.exports = db;