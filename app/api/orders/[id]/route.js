import { NextResponse } from "next/server";
import { getDb, rowToOrder } from "../../../../lib/db.js";

// GET /api/orders/[id]
export async function GET(request, { params }) {
  const { id } = await params;
  const db = await getDb();
  const result = await db.execute({ sql: "SELECT * FROM orders WHERE id = ?", args: [id] });
  const row = result.rows[0] ?? null;
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(rowToOrder(row));
}

// PUT /api/orders/[id] — admin edits + status changes
export async function PUT(request, { params }) {
  const { id } = await params;
  const body = await request.json();
  const db = await getDb();

  const existResult = await db.execute({ sql: "SELECT * FROM orders WHERE id = ?", args: [id] });
  const row = existResult.rows[0] ?? null;
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const existingOrder = rowToOrder(row);
  const mergedBilling =
    body.billingDetails !== undefined
      ? {
          ...existingOrder.billingDetails,
          ...body.billingDetails,
          pickup: { ...existingOrder.billingDetails.pickup, ...(body.billingDetails.pickup || {}) },
          drop: { ...existingOrder.billingDetails.drop, ...(body.billingDetails.drop || {}) },
          charges: { ...existingOrder.billingDetails.charges, ...(body.billingDetails.charges || {}) },
        }
      : existingOrder.billingDetails;

  const updated = {
    adminPickup:  body.adminPickup  !== undefined ? body.adminPickup  : row.adminPickup,
    adminDrop:    body.adminDrop    !== undefined ? body.adminDrop    : row.adminDrop,
    adminDate:    body.adminDate    !== undefined ? body.adminDate    : row.adminDate,
    finalPrice:   body.finalPrice   !== undefined ? body.finalPrice   : row.finalPrice,
    adminNotes:   body.adminNotes   !== undefined ? body.adminNotes   : row.adminNotes,
    itemDetails:  body.itemDetails  !== undefined ? JSON.stringify(body.itemDetails) : row.itemDetails,
    billingDetails: JSON.stringify(mergedBilling),
    status:       body.status       !== undefined ? body.status       : row.status,
    updatedAt:    new Date().toISOString(),
  };

  await db.execute({
    sql: `UPDATE orders SET
            adminPickup = ?, adminDrop = ?, adminDate = ?, finalPrice = ?,
            adminNotes = ?, itemDetails = ?, billingDetails = ?, status = ?, updatedAt = ?
          WHERE id = ?`,
    args: [
      updated.adminPickup, updated.adminDrop, updated.adminDate, updated.finalPrice,
      updated.adminNotes, updated.itemDetails, updated.billingDetails, updated.status, updated.updatedAt,
      id,
    ],
  });

  const finalResult = await db.execute({ sql: "SELECT * FROM orders WHERE id = ?", args: [id] });
  return NextResponse.json(rowToOrder(finalResult.rows[0]));
}

// DELETE /api/orders/[id]
export async function DELETE(request, { params }) {
  const { id } = await params;
  const db = await getDb();
  const checkResult = await db.execute({ sql: "SELECT id FROM orders WHERE id = ?", args: [id] });
  if (!checkResult.rows[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await db.execute({ sql: "DELETE FROM orders WHERE id = ?", args: [id] });
  return NextResponse.json({ success: true });
}
