import PDFDocument from "pdfkit";
import path from "path";
import { numberToIndianWords } from "./numberToWords.js";
import { computeOrderTotals } from "./orderPricing.js";

const COMPANY = {
  tagline: "Trust In Transit",
  affiliation: "Affiliated By: All India Transporters Welfare Association",
  isoCert: "AN ISO CERTIFIED: 9001",
  addressLines: ["Near AIIMS satellite centre, Bampada", "Balasore, Odisha – 756003"],
  gst: "21AAKFL0475G1ZK",
  pan: "AAMFL9162G",
  phone: "+91 99388 87130",
  website: "www.leoshift.in",
  email: "support.leoshift@gmail.com",
};

const BANK = {
  beneficiary: "Leoland ventures",
  bankName: "HDFC Bank",
  accountNo: "50200082517302",
  ifsc: "HDFC0000366",
  otherPayment: "PhonePe/Google Pay",
};

const NOTE_TEXT =
  "Please keep your Cash/Jewelery and all important documents in your Custody/Lock. Carrying Liquor, Gas Cylinder, Acid or any type of liquids (like Ghee Tin, Oil, etc.) is totally prohibited.";

const TERMS = [
  "We do not undertake Electrical, Carpentry & Plumber jobs.",
  "The vehicle transportation charges given above are based on the present prevailing market rate.",
  "We or our agent shall be exempted from any loss or damage caused by accident, pilferage, fire, rain, collision or any other road/transit related risk.",
  "In case of any natural calamity or hazard, we advise you to insure your consignment covering all risks. Cover, on an individual policy/receipt basis, will be provided by the insurance company.",
  "We request 80% of the total amount as advance along with your purchase order, and the balance on completion at the loading point. The insurance premium is payable at the loading point, before departure of your household consignment.",
  "The above rates are quoted keeping in view our standard packing materials used for your valued household articles.",
  "If required, we also provide storage facility to our customers at a very nominal charge.",
  "We would be thankful if you could give us prior intimation of 4-5 days in advance to start packing your valued articles. The vehicle should have at least 10 litres of petrol.",
  "Extra payment will be charged for wooden packing on the moving date.",
  "We are not responsible for Gold & Cash. Please keep them in your own custody/lock.",
  "Interest will be charged @24% per annum if payment is not made within 15 days.",
  "Payment will be made in favour of LeoShift by Cash/Cheque.",
  "Thanking you, and awaiting your valued work order to serve you.",
];

const SECTION_LABELS = {
  bedroom: "Bedroom",
  kitchen: "Kitchen",
  living: "Living Room",
  others: "Others",
};

const MOVE_TYPE_LABELS = {
  home: "Home Shifting",
  office: "Office Relocation",
  vehicle: "Vehicle Transport",
  intercity: "Intercity Shifting",
};

const SIZE_LABELS = {
  "1bhk": "1 BHK",
  "2bhk": "2 BHK",
  "3bhk+": "3 BHK+",
  villa: "Villa / Duplex",
};

// ── Colors ──
const PRIMARY = "#ea580c";
const DARK = "#1e293b";
const GRAY = "#64748b";
const LIGHT_BG = "#f8fafc";
const BORDER = "#e2e8f0";

function formatDate(d) {
  if (!d) return "N/A";
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatCurrency(n) {
  const num = Number(n) || 0;
  return "Rs. " + num.toLocaleString("en-IN");
}

/**
 * Builds a quotation or invoice PDF for an order. Both documents share the
 * same layout — only the title banner, document number/date and whether the
 * final total can be overridden by `finalPrice` (invoice only) differ.
 */
function buildDocument(order, { docType, docNo, docDate }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 40,
      info: {
        Title: `LeoShift ${docType === "INVOICE" ? "Invoice" : "Quotation"}`,
        Author: "LeoShift Packers & Movers",
      },
    });

    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const PAGE_WIDTH = doc.page.width;
    const MARGIN = 40;
    const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
    const HALF_WIDTH = CONTENT_WIDTH / 2;

    const billing = order.billingDetails || {};
    const charges = billing.charges || {};

    let pageNum = 1;

    const drawHorizontalLine = (y, color = BORDER) => {
      doc.moveTo(MARGIN, y).lineTo(PAGE_WIDTH - MARGIN, y).strokeColor(color).lineWidth(0.5).stroke();
    };

    const drawCard = (x, yPos, w, h, bgColor = LIGHT_BG, radius = 4) => {
      doc.roundedRect(x, yPos, w, h, radius).fill(bgColor);
    };

    const ensureSpace = (y, needed) => {
      const maxY = doc.page.height - doc.page.margins.bottom;
      if (y + needed > maxY) {
        doc.addPage();
        pageNum += 1;
        return MARGIN;
      }
      return y;
    };

    const fieldRow = (x, y, label, value, labelWidth = 100) => {
      doc.fontSize(9).fillColor(GRAY).text(label, x, y, { width: labelWidth, continued: false });
      doc.fontSize(9).fillColor(DARK).text(value || "—", x + labelWidth, y, { width: HALF_WIDTH - labelWidth - 20 });
    };

    // ══════════════════════════════════════════════════
    // TOP STRIP + HEADER
    // ══════════════════════════════════════════════════
    doc.fontSize(8).fillColor(GRAY).text(COMPANY.affiliation, MARGIN, MARGIN);
    let y = MARGIN + 16;

    const logoPath = path.join(process.cwd(), "public", "img", "logo.png");
    try {
      doc.image(logoPath, MARGIN, y, { width: 90 });
    } catch {
      doc.fontSize(20).fillColor(PRIMARY).text("LEOSHIFT", MARGIN, y);
    }
    doc.fontSize(9).fillColor(PRIMARY).text(COMPANY.tagline, MARGIN, y + 34);

    doc
      .fontSize(9)
      .fillColor(GRAY)
      .text(COMPANY.addressLines.join(", "), MARGIN, y, { width: CONTENT_WIDTH, align: "right" })
      .text(`GST No.: ${COMPANY.gst}    PAN No.: ${COMPANY.pan}`, { width: CONTENT_WIDTH, align: "right" })
      .text(`Phone: ${COMPANY.phone}`, { width: CONTENT_WIDTH, align: "right" })
      .text(`Website: ${COMPANY.website}`, { width: CONTENT_WIDTH, align: "right" })
      .text(`Email: ${COMPANY.email}`, { width: CONTENT_WIDTH, align: "right" });

    y += 56;

    // ISO cert bar
    doc.rect(MARGIN, y, CONTENT_WIDTH, 16).fill(DARK);
    doc.fontSize(9).fillColor("#ffffff").text(COMPANY.isoCert, MARGIN, y + 4, { width: CONTENT_WIDTH, align: "center" });
    y += 22;

    // Title banner
    doc.rect(MARGIN, y, CONTENT_WIDTH, 22).fill(PRIMARY);
    doc.fontSize(13).fillColor("#ffffff").text(docType, MARGIN, y + 5, { width: CONTENT_WIDTH, align: "center" });
    y += 30;

    // ══════════════════════════════════════════════════
    // CUSTOMER / DOCUMENT INFO GRID
    // ══════════════════════════════════════════════════
    const infoCardH = 96;
    drawCard(MARGIN, y, CONTENT_WIDTH, infoCardH);
    const leftX = MARGIN + 12;
    const rightX = MARGIN + HALF_WIDTH + 10;
    let ly = y + 10;
    let ry = y + 10;

    fieldRow(leftX, ly, "Name", order.fullName, 90); ly += 16;
    fieldRow(leftX, ly, "Phone", order.phone, 90); ly += 16;
    fieldRow(leftX, ly, "WhatsApp", order.whatsapp || order.phone, 90); ly += 16;
    fieldRow(leftX, ly, "Email", order.email || "—", 90); ly += 16;
    fieldRow(leftX, ly, "Moving Type", MOVE_TYPE_LABELS[order.type] || order.type || "—", 90); ly += 16;

    fieldRow(rightX, ry, docType === "INVOICE" ? "Invoice No." : "Quotation No.", docNo, 110); ry += 16;
    fieldRow(rightX, ry, docType === "INVOICE" ? "Invoice Date" : "Quotation Date", formatDate(docDate), 110); ry += 16;
    if (docType !== "INVOICE") {
      fieldRow(rightX, ry, "Packing Date", formatDate(billing.packingDate), 110);
      ry += 16;
    }
    fieldRow(rightX, ry, "Moving Date", formatDate(order.adminDate || order.movingDate), 110); ry += 16;
    fieldRow(rightX, ry, "Size", SIZE_LABELS[order.size] || order.size || "—", 110);

    y += infoCardH + 14;

    // ══════════════════════════════════════════════════
    // GREETING
    // ══════════════════════════════════════════════════
    const greeting =
      docType === "INVOICE"
        ? "Dear Sir/Madam, thank you for choosing LeoShift. Please find below the final invoice for the packing and shifting of your moving items."
        : "Dear Sir/Madam, we thank you for your valuable enquiry regarding the packing and shifting of your moving items. We are pleased to quote the rates for the same as follows:";
    doc.fontSize(10).fillColor(DARK).text(greeting, MARGIN, y, { width: CONTENT_WIDTH });
    y += doc.heightOfString(greeting, { width: CONTENT_WIDTH }) + 14;

    // ══════════════════════════════════════════════════
    // MOVE FROM / MOVE TO
    // ══════════════════════════════════════════════════
    const pickupAddr = order.adminPickup || order.pickup || "—";
    const dropAddr = order.adminDrop || order.drop || "—";
    const addrHeight = Math.max(
      doc.heightOfString(pickupAddr, { width: HALF_WIDTH - 70 }),
      doc.heightOfString(dropAddr, { width: HALF_WIDTH - 70 }),
    );
    const moveCardH = 34 + addrHeight;
    y = ensureSpace(y, moveCardH + 60);
    drawCard(MARGIN, y, CONTENT_WIDTH, moveCardH);

    let mly = y + 10;
    let mry = y + 10;
    doc.fontSize(10).fillColor(PRIMARY).text("Move From", leftX, mly);
    doc.fontSize(10).fillColor(PRIMARY).text("Move To", rightX, mry);
    mly += 18; mry += 18;

    doc.fontSize(9).fillColor(DARK).text(pickupAddr, leftX, mly, { width: HALF_WIDTH - 30 });
    doc.fontSize(9).fillColor(DARK).text(dropAddr, rightX, mry, { width: HALF_WIDTH - 30 });

    y += moveCardH + 14;

    // ══════════════════════════════════════════════════
    // LOGISTICS Q&A
    // ══════════════════════════════════════════════════
    y = ensureSpace(y, 100);
    const qa = [
      ["Is there easy access for loading & unloading at pickup/drop?", billing.easyAccess],
      ["Should any items be got down through balcony?", billing.balconyAccess],
      ["Are there any restrictions for loading/unloading?", billing.restrictions],
      ["Any special needs or concerns?", billing.specialNeeds],
      ["Remark", billing.remark],
    ];
    for (const [label, value] of qa) {
      doc.fontSize(9).fillColor(GRAY).text(label, MARGIN, y, { width: 320, continued: false });
      doc.fontSize(9).fillColor(DARK).text(value || "N/A", MARGIN + 330, y, { width: CONTENT_WIDTH - 330 });
      y += 15;
    }
    y += 6;
    drawHorizontalLine(y);
    y += 14;

    // ══════════════════════════════════════════════════
    // ITEM DETAILS TABLE
    // ══════════════════════════════════════════════════
    y = ensureSpace(y, 120);
    doc.fontSize(12).fillColor(DARK).text("Item Details", MARGIN, y);
    y += 20;

    const COL_ITEM = MARGIN + 4;
    const COL_QTY = MARGIN + 260;
    const COL_PRICE = MARGIN + 340;
    const COL_TOTAL = MARGIN + 430;

    doc.rect(MARGIN, y - 4, CONTENT_WIDTH, 18).fill(PRIMARY);
    doc
      .fontSize(9)
      .fillColor("#ffffff")
      .text("Item", COL_ITEM, y, { width: 200 })
      .text("Qty", COL_QTY, y, { width: 60, align: "center" })
      .text("Price", COL_PRICE, y, { width: 70, align: "right" })
      .text("Total", COL_TOTAL, y, { width: 70, align: "right" });
    y += 20;

    let itemsSubtotal = 0;
    const items = order.itemDetails || {};
    let rowIdx = 0;

    for (const [section, sectionItems] of Object.entries(items)) {
      if (!sectionItems || sectionItems.length === 0) continue;

      y = ensureSpace(y, 60);
      doc.rect(MARGIN, y - 2, CONTENT_WIDTH, 16).fill(LIGHT_BG);
      doc.fontSize(8).fillColor(PRIMARY).text((SECTION_LABELS[section] || section).toUpperCase(), COL_ITEM, y + 1);
      y += 18;

      for (const item of sectionItems) {
        y = ensureSpace(y, 40);
        const qty = Number(item.quantity) || 0;
        const price = Number(item.unitPrice) || 0;
        const lineTotal = qty * price;
        itemsSubtotal += lineTotal;

        if (rowIdx % 2 === 1) doc.rect(MARGIN, y - 2, CONTENT_WIDTH, 18).fill("#f1f5f9");
        rowIdx++;

        doc
          .fontSize(9)
          .fillColor(DARK)
          .text(item.name || "(Unnamed)", COL_ITEM, y, { width: 240 })
          .text(String(qty), COL_QTY, y, { width: 60, align: "center" })
          .text(formatCurrency(price), COL_PRICE, y, { width: 70, align: "right" })
          .text(formatCurrency(lineTotal), COL_TOTAL, y, { width: 70, align: "right" });
        y += 18;
      }
    }

    y += 4;
    drawHorizontalLine(y);
    y += 16;

    // ══════════════════════════════════════════════════
    // PARTICULARS & AMOUNT
    // ══════════════════════════════════════════════════
    y = ensureSpace(y, 260);
    doc.fontSize(12).fillColor(DARK).text("Particulars & Amount", MARGIN, y);
    y += 20;

    const LABEL_COL = MARGIN + 4;
    const AMOUNT_COL = MARGIN + 380;
    const AMOUNT_W = CONTENT_WIDTH - 384;

    const chargeRow = (label, value, opts = {}) => {
      y = ensureSpace(y, 24);
      if (opts.shaded) doc.rect(MARGIN, y - 3, CONTENT_WIDTH, 17).fill(LIGHT_BG);
      doc
        .fontSize(9.5)
        .fillColor(opts.color || DARK)
        .text(label, LABEL_COL, y, { width: 330 })
        .text(value, AMOUNT_COL, y, { width: AMOUNT_W, align: "right" });
      y += 17;
    };

    chargeRow("Freight", formatCurrency(charges.freight));
    chargeRow("Packing Charge", charges.packingCharge ? formatCurrency(charges.packingCharge) : "Included");
    chargeRow("Un Packing Charge", charges.unpackingCharge ? formatCurrency(charges.unpackingCharge) : "Included");
    chargeRow("Loading Charge", charges.loadingCharge ? formatCurrency(charges.loadingCharge) : "Included");
    chargeRow("Un Loading Charge", charges.unloadingCharge ? formatCurrency(charges.unloadingCharge) : "Included");
    chargeRow("Pack Material Charge", charges.packMaterialCharge ? formatCurrency(charges.packMaterialCharge) : "Included");
    chargeRow("Other Charge", formatCurrency(charges.otherCharge));
    if (itemsSubtotal > 0) {
      chargeRow("Goods Value (Item Details)", formatCurrency(itemsSubtotal));
    }
    chargeRow("Discount", `- ${formatCurrency(charges.discount)}`);

    const { subTotal, sgstPercent, cgstPercent, sgstAmount, cgstAmount, totalAmount } = computeOrderTotals(order, {
      itemsSubtotal,
      isInvoice: docType === "INVOICE",
    });

    y = ensureSpace(y, 30);
    y += 4;
    drawHorizontalLine(y);
    y += 8;
    chargeRow("Sub Total", formatCurrency(subTotal), { shaded: true, color: PRIMARY });

    chargeRow(`SGST (${sgstPercent}%)`, formatCurrency(sgstAmount));
    chargeRow(`CGST (${cgstPercent}%)`, formatCurrency(cgstAmount));
    chargeRow(
      "Insurance Charge",
      charges.insuranceCharge != null && charges.insuranceCharge !== "" ? formatCurrency(charges.insuranceCharge) : "Optional",
    );

    y = ensureSpace(y, 30);
    y += 4;
    drawHorizontalLine(y, PRIMARY);
    y += 8;
    chargeRow("Total Amount", formatCurrency(totalAmount), { shaded: true, color: PRIMARY });
    chargeRow("Reverse Charge", "N/A");

    y = ensureSpace(y, 30);
    y += 10;
    doc.fontSize(9).fillColor(GRAY).text("Insurance charge @3% on declared value of goods, if opted.", MARGIN, y, { width: CONTENT_WIDTH });
    y += 16;

    y = ensureSpace(y, 30);
    doc.fontSize(10).fillColor(DARK).text("Total Amount In Words:", MARGIN, y, { width: CONTENT_WIDTH, continued: false });
    y += 14;
    const words = numberToIndianWords(totalAmount);
    const wordsHeight = doc.heightOfString(words, { width: CONTENT_WIDTH });
    y = ensureSpace(y, wordsHeight + 16);
    doc.fontSize(10).fillColor(PRIMARY).text(words, MARGIN, y, { width: CONTENT_WIDTH });
    y += wordsHeight + 16;

    // ══════════════════════════════════════════════════
    // SIGNATURE BLOCK
    // ══════════════════════════════════════════════════
    y = ensureSpace(y, 140);
    const sigCardH = 70;
    drawCard(MARGIN, y, HALF_WIDTH - 6, sigCardH);
    drawCard(MARGIN + HALF_WIDTH + 6, y, HALF_WIDTH - 6, sigCardH);
    doc.fontSize(9).fillColor(DARK).text("LEOSHIFT", MARGIN + 12, y + 10);
    doc.fontSize(9).fillColor(GRAY).text("Authorized Signatory", MARGIN + 12, y + sigCardH - 22);
    doc
      .fontSize(9)
      .fillColor(GRAY)
      .text("I Agree with Terms & Conditions as Overleaf.", MARGIN + HALF_WIDTH + 18, y + 10, { width: HALF_WIDTH - 30 });
    doc.fontSize(9).fillColor(GRAY).text("Signature / Receiver's", MARGIN + HALF_WIDTH + 18, y + sigCardH - 22);
    y += sigCardH + 14;

    // ══════════════════════════════════════════════════
    // BANK DETAILS + NOTE
    // ══════════════════════════════════════════════════
    y = ensureSpace(y, 140);
    const bankCardH = 84;
    drawCard(MARGIN, y, HALF_WIDTH - 6, bankCardH);
    drawCard(MARGIN + HALF_WIDTH + 6, y, HALF_WIDTH - 6, bankCardH);

    let by = y + 10;
    doc.fontSize(10).fillColor(PRIMARY).text("Bank Details", MARGIN + 12, by);
    by += 15;
    doc.fontSize(9).fillColor(DARK).text(`Beneficiary Name: ${BANK.beneficiary}`, MARGIN + 12, by, { width: HALF_WIDTH - 30 }); by += 13;
    doc.fontSize(9).fillColor(DARK).text(`Bank Name: ${BANK.bankName}`, MARGIN + 12, by, { width: HALF_WIDTH - 30 }); by += 13;
    doc.fontSize(9).fillColor(DARK).text(`A/C No.: ${BANK.accountNo}`, MARGIN + 12, by, { width: HALF_WIDTH - 30 }); by += 13;
    doc.fontSize(9).fillColor(DARK).text(`IFSC Code: ${BANK.ifsc}`, MARGIN + 12, by, { width: HALF_WIDTH - 30 });

    let ny = y + 10;
    doc.fontSize(10).fillColor(PRIMARY).text("Other Payment Options", MARGIN + HALF_WIDTH + 18, ny, { width: HALF_WIDTH - 30 });
    ny += 15;
    doc.fontSize(9).fillColor(DARK).text(BANK.otherPayment, MARGIN + HALF_WIDTH + 18, ny, { width: HALF_WIDTH - 30 });

    y += bankCardH + 14;

    y = ensureSpace(y, 100);
    doc.fontSize(8.5).fillColor(GRAY).text(`Note: ${NOTE_TEXT}`, MARGIN, y, { width: CONTENT_WIDTH });
    y += doc.heightOfString(`Note: ${NOTE_TEXT}`, { width: CONTENT_WIDTH }) + 14;

    drawHorizontalLine(y, PRIMARY);
    y += 12;

    doc
      .fontSize(8)
      .fillColor(GRAY)
      .text("This is a computer-generated document. SAVE PAPER – SAVE TREES | BE DIGITAL – GO GREEN", MARGIN, y, {
        width: CONTENT_WIDTH,
        align: "center",
      });
    y += 12;
    doc
      .fontSize(8)
      .fillColor(GRAY)
      .text(`For any query, contact us: Mob. ${COMPANY.phone} | ${COMPANY.email}`, MARGIN, y, {
        width: CONTENT_WIDTH,
        align: "center",
      });

    // ══════════════════════════════════════════════════
    // TERMS & CONDITIONS (own page)
    // ══════════════════════════════════════════════════
    doc.addPage();
    pageNum += 1;
    let ty = MARGIN;
    doc.fontSize(12).fillColor(DARK).text("Terms & Conditions", MARGIN, ty);
    ty += 22;
    for (const term of TERMS) {
      ty = ensureSpace(ty, 60);
      const text = `•  ${term}`;
      doc.fontSize(9).fillColor(DARK).text(text, MARGIN + 4, ty, { width: CONTENT_WIDTH - 8 });
      ty += doc.heightOfString(text, { width: CONTENT_WIDTH - 8 }) + 8;
    }

    doc.end();
  });
}

export function generateQuotationPdf(order) {
  return buildDocument(order, { docType: "QUOTATION", docNo: order.quotationNo, docDate: order.quotationDate });
}

export function generateInvoicePdf(order) {
  return buildDocument(order, { docType: "INVOICE", docNo: order.invoiceNo, docDate: order.invoiceDate });
}
