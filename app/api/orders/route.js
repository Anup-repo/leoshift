import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getDb, rowToOrder } from "../../../lib/db.js";

async function sendAdminWhatsApp({ fullName, movingDate, orderId }) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;
  const adminNumber = process.env.ADMIN_WHATSAPP_NUMBER;

  if (!token || !phoneId || !adminNumber) {
    console.warn("[WhatsApp Admin] Missing env vars  skipping notification - route.js:11");
    return;
  }

  const formattedDate = movingDate
    ? new Date(movingDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "N/A";

  const payload = {
    messaging_product: "whatsapp",
    to: adminNumber,
    type: "template",
    template: {
      name: "admin_update",
      language: { code: "en" },
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: fullName },
            { type: "text", text: formattedDate },
          ],
        },
      ],
    },
  };

  try {
    const res = await fetch(
      `https://graph.facebook.com/v22.0/${phoneId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );
    if (!res.ok) {
      console.error("[WhatsApp Admin] API call failed: - route.js:55", res.status, await res.text());
    } else {
      console.log(`[WhatsApp Admin] Notification sent for order ${orderId} - route.js:57`);
    }
  } catch (err) {
    console.error("[WhatsApp Admin] Fetch exception: - route.js:60", err.message);
  }
}

// GET /api/orders — list all + auto-purge expired
export async function GET() {
  const db = await getDb();
  const today = new Date().toISOString().slice(0, 10);

  await db.execute({
    sql: `DELETE FROM orders
          WHERE status != 'completed'
            AND COALESCE(adminDate, movingDate, '') < ?
            AND COALESCE(adminDate, movingDate, '') != ''`,
    args: [today],
  });

  const result = await db.execute("SELECT * FROM orders ORDER BY createdAt DESC");
  return NextResponse.json(result.rows.map(rowToOrder));
}

// POST /api/orders — create new order
export async function POST(request) {
  const body = await request.json();
  const db = await getDb();

  const normalize = (n) => (n || "").replace(/\D/g, "").replace(/^91/, "").slice(-10);
  const incomingPhone = normalize(body.phone);

  const existingResult = await db.execute({
    sql: "SELECT id FROM orders WHERE status = 'pending' AND REPLACE(REPLACE(phone, '+', ''), ' ', '') LIKE ?",
    args: [`%${incomingPhone}`],
  });

  if (existingResult.rows[0]) {
    return NextResponse.json({ error: "PENDING_EXISTS" }, { status: 409 });
  }

  const total = Object.values(body.itemDetails || {})
    .flat()
    .reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), 0);

  const newOrder = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    updatedAt: null,
    confirmedAt: null,
    status: "pending",
    city: body.city || "",
    fullName: body.fullName || "",
    phone: body.phone || "",
    whatsapp: body.whatsapp || "",
    email: body.email || "",
    type: body.type || "",
    pickup: body.pickup || "",
    drop: body.drop || "",
    movingDate: body.movingDate || "",
    size: body.size || "",
    itemDetails: JSON.stringify(body.itemDetails || {}),
    estimateLow: Math.round(total * 0.9),
    estimateHigh: Math.round(total * 1.2),
    adminPickup: body.pickup || "",
    adminDrop: body.drop || "",
    adminDate: body.movingDate || "",
    finalPrice: null,
    adminNotes: "",
    pdfUrl: null,
  };

  await db.execute({
    sql: `INSERT INTO orders
            (id, createdAt, updatedAt, confirmedAt, status, city, fullName, phone, whatsapp, email,
             type, pickup, "drop", movingDate, size, itemDetails, estimateLow, estimateHigh,
             adminPickup, adminDrop, adminDate, finalPrice, adminNotes, pdfUrl)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      newOrder.id, newOrder.createdAt, newOrder.updatedAt, newOrder.confirmedAt,
      newOrder.status, newOrder.city, newOrder.fullName, newOrder.phone, newOrder.whatsapp, newOrder.email,
      newOrder.type, newOrder.pickup, newOrder.drop, newOrder.movingDate, newOrder.size,
      newOrder.itemDetails, newOrder.estimateLow, newOrder.estimateHigh,
      newOrder.adminPickup, newOrder.adminDrop, newOrder.adminDate,
      newOrder.finalPrice, newOrder.adminNotes, newOrder.pdfUrl,
    ],
  });

  await sendAdminWhatsApp({
    fullName: newOrder.fullName,
    movingDate: newOrder.movingDate,
    orderId: newOrder.id,
  });

  return NextResponse.json(rowToOrder({ ...newOrder, itemDetails: newOrder.itemDetails }), { status: 201 });
}
