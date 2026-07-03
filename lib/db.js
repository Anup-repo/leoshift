import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'orders.db');

let _db;

export function getDb() {
  if (_db) return _db;

  if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

  _db = new Database(DB_PATH);
  _db.pragma('journal_mode = WAL'); // better concurrency
  _db.pragma('foreign_keys = ON');

  _db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id          TEXT PRIMARY KEY,
      createdAt   TEXT NOT NULL,
      updatedAt   TEXT,
      confirmedAt TEXT,
      status      TEXT NOT NULL DEFAULT 'pending',
      city        TEXT,
      fullName    TEXT,
      phone       TEXT,
      whatsapp    TEXT,
      type        TEXT,
      pickup      TEXT,
      "drop"      TEXT,
      movingDate  TEXT,
      size        TEXT,
      itemDetails TEXT,
      estimateLow  INTEGER,
      estimateHigh INTEGER,
      adminPickup TEXT,
      adminDrop   TEXT,
      adminDate   TEXT,
      finalPrice  REAL,
      adminNotes  TEXT,
      pdfUrl      TEXT
    )
  `);

  return _db;
}

export function rowToOrder(row) {
  if (!row) return null;
  return { ...row, itemDetails: JSON.parse(row.itemDetails || '{}') };
}
