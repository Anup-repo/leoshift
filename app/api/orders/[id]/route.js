import { NextResponse } from "next/server";
import { getDb, rowToOrder } from "../../../../lib/db.js";

// GET /api/orders/[id]
export async function GET(request, { params }) {
  const { id } = await params;
  const row = getDb().prepare("SELECT * FROM orders WHERE id = ?").get(id);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(rowToOrder(row));
}

// PUT /api/orders/[id] — admin edits + status changes
export async function PUT(request, { params }) {
  const { id } = await params;
  const body = await request.json();
  const db = getDb();

  const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const updated = {
    adminPickup:  body.adminPickup  !== undefined ? body.adminPickup  : row.adminPickup,
    adminDrop:    body.adminDrop    !== undefined ? body.adminDrop    : row.adminDrop,
    adminDate:    body.adminDate    !== undefined ? body.adminDate    : row.adminDate,
    finalPrice:   body.finalPrice   !== undefined ? body.finalPrice   : row.finalPrice,
    adminNotes:   body.adminNotes   !== undefined ? body.adminNotes   : row.adminNotes,
    itemDetails:  body.itemDetails  !== undefined ? JSON.stringify(body.itemDetails) : row.itemDetails,
    status:       body.status       !== undefined ? body.status       : row.status,
    updatedAt:    new Date().toISOString(),
    id,
  };

  db.prepare(`
    UPDATE orders SET
      adminPickup = @adminPickup,
      adminDrop   = @adminDrop,
      adminDate   = @adminDate,
      finalPrice  = @finalPrice,
      adminNotes  = @adminNotes,
      itemDetails = @itemDetails,
      status      = @status,
      updatedAt   = @updatedAt
    WHERE id = @id
  `).run(updated);

  const result = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);
  return NextResponse.json(rowToOrder(result));
}

// DELETE /api/orders/[id]
export async function DELETE(request, { params }) {
  const { id } = await params;
  const db = getDb();
  const row = db.prepare("SELECT id FROM orders WHERE id = ?").get(id);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  db.prepare("DELETE FROM orders WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
