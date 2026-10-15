import nodemailer from "nodemailer";

const COMPANY_NAME = "LeoShift Packers & Movers";
const SUPPORT_PHONE = "+91 99388 87130";
const SUPPORT_EMAIL = "support.leoshift@gmail.com";
const PRIMARY_COLOR = "#ea580c";
const DARK_COLOR = "#1e293b";
const GRAY_COLOR = "#64748b";

let _transporter;
function getTransporter() {
  if (!_transporter) {
    _transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });
  }
  return _transporter;
}

function formatCurrency(n) {
  const num = Number(n) || 0;
  return "Rs. " + num.toLocaleString("en-IN");
}

function buildEmailContent({ docType, customerName, docNo, totalAmount, movingDate }) {
  const isInvoice = docType === "INVOICE";
  const firstName = (customerName || "").trim().split(/\s+/)[0] || "there";
  const docLabel = isInvoice ? "Invoice" : "Quotation";
  const formattedDate = movingDate
    ? new Date(movingDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    : null;

  const subject = isInvoice
    ? `Your ${COMPANY_NAME} Invoice #${docNo}`
    : `Your ${COMPANY_NAME} Quotation #${docNo}`;

  const intro = isInvoice
    ? `Thank you for choosing ${COMPANY_NAME} for your recent move. Your relocation is now complete, and we've attached the final invoice for your records.`
    : `Thank you for your enquiry with ${COMPANY_NAME}. Please find attached the quotation for your upcoming move${formattedDate ? ` on <strong>${formattedDate}</strong>` : ""}.`;

  const introText = isInvoice
    ? `Thank you for choosing ${COMPANY_NAME} for your recent move. Your relocation is now complete, and we've attached the final invoice for your records.`
    : `Thank you for your enquiry with ${COMPANY_NAME}. Please find attached the quotation for your upcoming move${formattedDate ? ` on ${formattedDate}` : ""}.`;

  const closing = isInvoice
    ? `We hope you had a smooth relocation experience with us. If you have any questions about this invoice, simply reply to this email or call us at ${SUPPORT_PHONE}.`
    : `This quotation reflects the details discussed with our team. If you'd like to proceed, have questions, or need any changes, just reply to this email or call us at ${SUPPORT_PHONE}.`;

  const html = `
  <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; color: ${DARK_COLOR};">
    <div style="background: ${PRIMARY_COLOR}; padding: 22px 28px; border-radius: 10px 10px 0 0;">
      <h1 style="margin: 0; color: #fff; font-size: 20px; font-weight: 700;">${COMPANY_NAME}</h1>
      <p style="margin: 4px 0 0; color: rgba(255,255,255,0.9); font-size: 13px;">Trust In Transit</p>
    </div>
    <div style="border: 1px solid #e2e8f0; border-top: none; padding: 28px; border-radius: 0 0 10px 10px;">
      <p style="margin: 0 0 16px; font-size: 15px;">Dear ${firstName},</p>
      <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6;">${intro}</p>

      <table style="width: 100%; border-collapse: collapse; background: #f8fafc; border-radius: 8px; margin-bottom: 20px;">
        <tr>
          <td style="padding: 14px 16px; color: ${GRAY_COLOR}; font-size: 13px;">${docLabel} No.</td>
          <td style="padding: 14px 16px; text-align: right; font-weight: 700; font-size: 14px;">${docNo}</td>
        </tr>
        ${
          totalAmount != null
            ? `<tr>
                <td style="padding: 0 16px 14px; color: ${GRAY_COLOR}; font-size: 13px;">Total Amount</td>
                <td style="padding: 0 16px 14px; text-align: right; font-weight: 700; font-size: 15px; color: ${PRIMARY_COLOR};">${formatCurrency(totalAmount)}</td>
              </tr>`
            : ""
        }
      </table>

      <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6;">
        The complete ${docLabel.toLowerCase()} — including the itemized breakdown, charges, and terms &amp; conditions — is attached to this email as a PDF.
      </p>

      <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6;">${closing}</p>

      <p style="margin: 0; font-size: 15px;">Warm regards,</p>
      <p style="margin: 2px 0 0; font-size: 15px; font-weight: 700;">${COMPANY_NAME}</p>
    </div>
    <p style="text-align: center; color: #94a3b8; font-size: 12px; margin: 16px 0 0;">
      This is an automated email regarding your move with ${COMPANY_NAME}.<br />
      For support, call ${SUPPORT_PHONE} or reply to this email.
    </p>
  </div>`;

  const text = [
    `Dear ${firstName},`,
    "",
    introText,
    "",
    `${docLabel} No.: ${docNo}`,
    totalAmount != null ? `Total Amount: ${formatCurrency(totalAmount)}` : null,
    "",
    `The complete ${docLabel.toLowerCase()} is attached to this email as a PDF.`,
    "",
    closing,
    "",
    "Warm regards,",
    COMPANY_NAME,
  ]
    .filter((line) => line !== null)
    .join("\n");

  return { subject, html, text };
}

/**
 * Emails a quotation/invoice PDF to the customer via Gmail SMTP (App Password auth).
 * Best-effort — mirrors sendCustomerWhatsApp's non-throwing, { success, error } contract.
 */
export async function sendCustomerEmail({ to, customerName, pdfBuffer, filename, docType, docNo, totalAmount, movingDate }) {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    console.warn("[Email] Missing GMAIL_USER/GMAIL_APP_PASSWORD — skipping");
    return { success: false, error: "env_missing" };
  }
  if (!to) {
    console.warn("[Email] No recipient email on order — skipping");
    return { success: false, error: "no_recipient" };
  }

  const { subject, html, text } = buildEmailContent({ docType, customerName, docNo, totalAmount, movingDate });

  try {
    const info = await getTransporter().sendMail({
      from: `"${COMPANY_NAME}" <${user}>`,
      replyTo: SUPPORT_EMAIL,
      to,
      subject,
      text,
      html,
      attachments: [{ filename, content: pdfBuffer, contentType: "application/pdf" }],
    });
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error("[Email] Send failed:", err.message);
    return { success: false, error: err.message };
  }
}
