import { NextResponse } from "next/server";
import { getDb, rowToOrder } from "../../../../../lib/db.js";
import { generateOrderPdf } from "../../../../../lib/generateOrderPdf.js";
import { uploadToS3 } from "../../../../../lib/s3Upload.js";

async function sendCustomerWhatsApp({ customerName, customerWhatsApp, pdfUrl }) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;

  if (!token || !phoneId) {
    console.warn("[WhatsApp Customer] Missing env vars – skipping");
    return { success: false, error: "env_missing" };
  }

  let toNumber = customerWhatsApp.replace(/[^\d]/g, "");
  if (toNumber.length === 10) toNumber = "91" + toNumber;

  const payload = {
    messaging_product: "whatsapp",
    to: toNumber,
    type: "template",
    template: {
      name: "order_confirmation_with_document",
      language: { code: "en" },
      components: [
        {
          type: "header",
          parameters: [
            {
              type: "document",
              document: {
                link: pdfUrl,
                filename: "LeoShift_Order_Confirmation.pdf",
              },
            },
          ],
        },
        {
          type: "body",
          parameters: [{ type: "text", text: customerName }],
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
    const responseText = await res.text();
    if (!res.ok) {
      console.error("[WhatsApp Customer] API call failed:", res.status, responseText);
      return { success: false, error: responseText };
    }
    return { success: true, response: responseText };
  } catch (err) {
    console.error("[WhatsApp Customer] Fetch exception:", err.message);
    return { success: false, error: err.message };
  }
}

// POST /api/orders/[id]/confirm
export async function POST(request, { params }) {
  const { id } = await params;
  const db = await getDb();

  const rowResult = await db.execute({ sql: "SELECT * FROM orders WHERE id = ?", args: [id] });
  const row = rowResult.rows[0] ?? null;
  if (!row) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const order = rowToOrder(row);

  // 1. Generate PDF
  let pdfBuffer;
  try {
    pdfBuffer = await generateOrderPdf(order);
  } catch (err) {
    console.error("PDF generation failed:", err);
    return NextResponse.json({ error: "PDF generation failed", details: err.message }, { status: 500 });
  }

  // 2. Upload to S3
  let pdfUrl;
  try {
    const key = `orders/${id}/LeoShift_Order_${id.slice(0, 8)}.pdf`;
    pdfUrl = await uploadToS3(pdfBuffer, key);
  } catch (err) {
    console.error("S3 upload failed:", err);
    return NextResponse.json({ error: "S3 upload failed", details: err.message }, { status: 500 });
  }

  // 3. Update order in DB
  const now = new Date().toISOString();
  await db.execute({
    sql: `UPDATE orders SET status = 'confirmed', pdfUrl = ?, confirmedAt = ?, updatedAt = ? WHERE id = ?`,
    args: [pdfUrl, now, now, id],
  });

  // 4. Send WhatsApp to customer
  const whatsappResult = await sendCustomerWhatsApp({
    customerName: order.fullName,
    customerWhatsApp: order.whatsapp || order.phone,
    pdfUrl,
  });

  const updatedResult = await db.execute({ sql: "SELECT * FROM orders WHERE id = ?", args: [id] });
  const updatedRow = updatedResult.rows[0];
  return NextResponse.json({
    success: true,
    order: rowToOrder(updatedRow),
    pdfUrl,
    whatsapp: whatsappResult,
  });
}
