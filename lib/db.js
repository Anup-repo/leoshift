import { createClient } from '@libsql/client';

let _dbPromise;

export function getDb() {
  if (!_dbPromise) {
    _dbPromise = (async () => {
      const client = createClient({
        url: process.env.TURSO_DATABASE_URL,
        authToken: process.env.TURSO_AUTH_TOKEN,
      });
      await client.execute(`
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
      return client;
    })();
  }
  return _dbPromise;
}

export function rowToOrder(row) {
  if (!row) return null;
  const obj = { ...row };
  return { ...obj, itemDetails: JSON.parse(obj.itemDetails || '{}') };
}
