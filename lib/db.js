import { createClient } from '@libsql/client';

let _dbPromise;

const NEW_COLUMNS = [
  ['email', 'TEXT'],
  ['quotationNo', 'TEXT'],
  ['quotationDate', 'TEXT'],
  ['quotationPdfUrl', 'TEXT'],
  ['invoiceNo', 'TEXT'],
  ['invoiceDate', 'TEXT'],
  ['invoicePdfUrl', 'TEXT'],
  ['completedAt', 'TEXT'],
  ['billingDetails', 'TEXT'],
];

export const DEFAULT_BILLING_DETAILS = {
  packingDate: '',
  easyAccess: 'Yes',
  balconyAccess: 'N/A',
  restrictions: 'N/A',
  specialNeeds: 'N/A',
  remark: 'Goods and household items',
  charges: {
    freight: 0,
    packingCharge: 0,
    unpackingCharge: 0,
    loadingCharge: 0,
    unloadingCharge: 0,
    packMaterialCharge: 0,
    otherCharge: 0,
    discount: 0,
    sgstPercent: 9,
    cgstPercent: 9,
    insuranceCharge: null,
  },
};

function mergeBillingDetails(parsed) {
  return {
    ...DEFAULT_BILLING_DETAILS,
    ...parsed,
    charges: { ...DEFAULT_BILLING_DETAILS.charges, ...(parsed?.charges || {}) },
  };
}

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

      await client.execute(`
        CREATE TABLE IF NOT EXISTS counters (
          name  TEXT PRIMARY KEY,
          value INTEGER NOT NULL DEFAULT 0
        )
      `);

      const tableInfo = await client.execute('PRAGMA table_info(orders)');
      const existingColumns = new Set(tableInfo.rows.map((r) => r.name));
      for (const [name, type] of NEW_COLUMNS) {
        if (!existingColumns.has(name)) {
          await client.execute(`ALTER TABLE orders ADD COLUMN ${name} ${type}`);
        }
      }

      return client;
    })();
  }
  return _dbPromise;
}

export async function getNextSequence(db, name) {
  await db.execute({ sql: 'INSERT OR IGNORE INTO counters (name, value) VALUES (?, 0)', args: [name] });
  const result = await db.execute({
    sql: 'UPDATE counters SET value = value + 1 WHERE name = ? RETURNING value',
    args: [name],
  });
  return result.rows[0].value;
}

export function formatSequence(n) {
  return String(n).padStart(4, '0');
}

export function rowToOrder(row) {
  if (!row) return null;
  const obj = { ...row };
  return {
    ...obj,
    itemDetails: JSON.parse(obj.itemDetails || '{}'),
    billingDetails: mergeBillingDetails(obj.billingDetails ? JSON.parse(obj.billingDetails) : {}),
  };
}
