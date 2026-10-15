import { NextResponse } from "next/server";
import { getDb, rowToOrder, getNextSequence, formatSequence } from "../../../../../lib/db.js";
import { generateQuotationPdf } from "../../../../../lib/generateOrderPdf.js";
import { uploadToS3, buildOrderFolderName } from "../../../../../lib/s3Upload.js";
import { sendCustomerWhatsApp } from "../../../../../lib/whatsapp.js";
import { sendCustomerEmail } from "../../../../../lib/email.js";
import { computeOrderTotals } from "../../../../../lib/orderPricing.js";

// POST /api/orders/[id]/quotation — generate & send a quotation (repeatable)
export async function POST(request, { params }) {
  const { id } = await params;
  const db = await getDb();

  const rowResult = await db.execute({ sql: "SELECT * FROM orders WHERE id = ?", args: [id] });
  const row = rowResult.rows[0] ?? null;
  if (!row) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const order = rowToOrder(row);
  if (order.status === "completed") {
    return NextResponse.json({ error: "Order already completed — no further quotations can be sent" }, { status: 400 });
  }

  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  const quotationNo = order.quotationNo || formatSequence(await getNextSequence(db, "quotation"));

  let pdfBuffer;
  try {
    pdfBuffer = await generateQuotationPdf({ ...order, quotationNo, quotationDate: today });
  } catch (err) {
    console.error("Quotation PDF generation failed:", err);
    return NextResponse.json({ error: "PDF generation failed", details: err.message }, { status: 500 });
  }

  let pdfUrl;
  try {
    const key = `orders/${buildOrderFolderName(order)}/quotation/LeoShift_Quotation_${quotationNo}.pdf`;
    pdfUrl = await uploadToS3(pdfBuffer, key);
  } catch (err) {
    console.error("S3 upload failed:", err);
    return NextResponse.json({ error: "S3 upload failed", details: err.message }, { status: 500 });
  }

  const newStatus = order.status === "pending" ? "confirmed" : order.status;
  await db.execute({
    sql: `UPDATE orders SET
            status = ?, quotationNo = ?, quotationDate = ?, quotationPdfUrl = ?,
            confirmedAt = COALESCE(confirmedAt, ?), updatedAt = ?
          WHERE id = ?`,
    args: [newStatus, quotationNo, today, pdfUrl, now, now, id],
  });

  const whatsappResult = await sendCustomerWhatsApp({
    customerName: order.fullName,
    customerWhatsApp: order.whatsapp || order.phone,
    pdfUrl,
    filename: `LeoShift_Quotation_${quotationNo}.pdf`,
  });

  const { totalAmount } = computeOrderTotals(order, { isInvoice: false });
  const emailResult = await sendCustomerEmail({
    to: order.email,
    customerName: order.fullName,
    pdfBuffer,
    filename: `LeoShift_Quotation_${quotationNo}.pdf`,
    docType: "QUOTATION",
    docNo: quotationNo,
    totalAmount,
    movingDate: order.adminDate || order.movingDate,
  });

  const updatedResult = await db.execute({ sql: "SELECT * FROM orders WHERE id = ?", args: [id] });
  return NextResponse.json({
    success: true,
    order: rowToOrder(updatedResult.rows[0]),
    pdfUrl,
    whatsapp: whatsappResult,
    email: emailResult,
  });
}
