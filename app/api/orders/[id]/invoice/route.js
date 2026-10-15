import { NextResponse } from "next/server";
import { getDb, rowToOrder, getNextSequence, formatSequence } from "../../../../../lib/db.js";
import { generateInvoicePdf } from "../../../../../lib/generateOrderPdf.js";
import { uploadToS3, buildOrderFolderName } from "../../../../../lib/s3Upload.js";
import { sendCustomerWhatsApp } from "../../../../../lib/whatsapp.js";
import { sendCustomerEmail } from "../../../../../lib/email.js";
import { computeOrderTotals } from "../../../../../lib/orderPricing.js";

// POST /api/orders/[id]/invoice — finalize the order, generate & send the invoice
export async function POST(request, { params }) {
  const { id } = await params;
  const db = await getDb();

  const rowResult = await db.execute({ sql: "SELECT * FROM orders WHERE id = ?", args: [id] });
  const row = rowResult.rows[0] ?? null;
  if (!row) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const order = rowToOrder(row);
  if (order.status !== "confirmed") {
    return NextResponse.json({ error: "Send a quotation before completing the order" }, { status: 400 });
  }

  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  const invoiceNo = order.invoiceNo || formatSequence(await getNextSequence(db, "invoice"));

  let pdfBuffer;
  try {
    pdfBuffer = await generateInvoicePdf({ ...order, invoiceNo, invoiceDate: today });
  } catch (err) {
    console.error("Invoice PDF generation failed:", err);
    return NextResponse.json({ error: "PDF generation failed", details: err.message }, { status: 500 });
  }

  let pdfUrl;
  try {
    const key = `orders/${buildOrderFolderName(order)}/invoice/LeoShift_Invoice_${invoiceNo}.pdf`;
    pdfUrl = await uploadToS3(pdfBuffer, key);
  } catch (err) {
    console.error("S3 upload failed:", err);
    return NextResponse.json({ error: "S3 upload failed", details: err.message }, { status: 500 });
  }

  await db.execute({
    sql: `UPDATE orders SET
            status = 'completed', invoiceNo = ?, invoiceDate = ?, invoicePdfUrl = ?,
            completedAt = ?, updatedAt = ?
          WHERE id = ?`,
    args: [invoiceNo, today, pdfUrl, now, now, id],
  });

  const whatsappResult = await sendCustomerWhatsApp({
    customerName: order.fullName,
    customerWhatsApp: order.whatsapp || order.phone,
    pdfUrl,
    filename: `LeoShift_Invoice_${invoiceNo}.pdf`,
  });

  const { totalAmount } = computeOrderTotals(order, { isInvoice: true });
  const emailResult = await sendCustomerEmail({
    to: order.email,
    customerName: order.fullName,
    pdfBuffer,
    filename: `LeoShift_Invoice_${invoiceNo}.pdf`,
    docType: "INVOICE",
    docNo: invoiceNo,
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
