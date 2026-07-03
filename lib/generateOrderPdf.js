import PDFDocument from "pdfkit";
import path from "path";

/**
 * Generates a professional LeoShift order confirmation PDF (Porter-style invoice).
 * Returns a Buffer containing the PDF bytes.
 */
export async function generateOrderPdf(order) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 40,
      info: {
        Title: `LeoShift Order Confirmation`,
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

    // ── Colors ──
    const PRIMARY = "#2563eb";
    const DARK = "#1e293b";
    const GRAY = "#64748b";
    const LIGHT_BG = "#f8fafc";
    const BORDER = "#e2e8f0";
    const GREEN = "#16a34a";
    const RED = "#dc2626";

    const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    // ── Helpers ──
    const formatDate = (d) => {
      if (!d) return "N/A";
      return new Date(d).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    };

    const formatCurrency = (n) => {
      const num = Number(n) || 0;
      return "Rs. " + num.toLocaleString("en-IN");
    };

    const drawHorizontalLine = (y, color = BORDER) => {
      doc
        .moveTo(MARGIN, y)
        .lineTo(PAGE_WIDTH - MARGIN, y)
        .strokeColor(color)
        .lineWidth(0.5)
        .stroke();
    };

    // Rounded-rect card background
    const drawCard = (x, yPos, w, h, bgColor = LIGHT_BG, radius = 6) => {
      doc.roundedRect(x, yPos, w, h, radius).fill(bgColor);
    };

    const SECTION_LABELS = {
      bedroom: "Bedroom",
      kitchen: "Kitchen",
      living: "Living Room",
      others: "Others",
    };

    // ══════════════════════════════════════════════════
    // HEADER — Company branding (logo only, no "Packers & Movers")
    // ══════════════════════════════════════════════════
    const logoPath = path.join(process.cwd(), "public", "img", "logo.png");
    try {
      doc.image(logoPath, MARGIN, MARGIN, { width: 100 });
    } catch {
      doc.fontSize(22).fillColor(PRIMARY).text("LeoShift Packers & Movers", MARGIN, MARGIN);
    }

    // Right-aligned company info
    doc
      .fontSize(9)
      .fillColor(GRAY)
      .text("LeoShift Packers & Movers", MARGIN, MARGIN, {
        width: CONTENT_WIDTH,
        align: "right",
      })
      .text("Odisha, India", {
        width: CONTENT_WIDTH,
        align: "right",
      })
      .text("support@leoshift.in", {
        width: CONTENT_WIDTH,
        align: "right",
      })
      .text("+91-8118003339", {
        width: CONTENT_WIDTH,
        align: "right",
      });

    let y = MARGIN + 70;
    drawHorizontalLine(y, PRIMARY);
    y += 10;

    // ── Title — descriptive confirmation message ──
    const confirmDate = formatDate(
      order.confirmedAt || order.updatedAt || order.createdAt,
    );
    const moveDate = formatDate(order.adminDate || order.movingDate);

    doc
      .fontSize(16)
      .fillColor(DARK)
      .text("Order Confirmation", MARGIN, y, { width: CONTENT_WIDTH });
    y += 24;

    doc
      .fontSize(10)
      .fillColor(GREEN)
      .text(
        `Your order has been confirmed on ${confirmDate}. Your shifting is scheduled for ${moveDate}.`,
        MARGIN,
        y,
        { width: CONTENT_WIDTH },
      );
    y += doc.heightOfString(
      `Your order has been confirmed on ${confirmDate}. Your shifting is scheduled for ${moveDate}.`,
      { width: CONTENT_WIDTH },
    );
    y += 16;

    drawHorizontalLine(y);
    y += 16;

    // ══════════════════════════════════════════════════
    // BOOKING DETAILS (card layout like Porter)
    // ══════════════════════════════════════════════════
    doc.fontSize(13).fillColor(DARK).text("Booking Details", MARGIN, y);
    y += 22;

    // Card background
    const cardH = 110;
    drawCard(MARGIN, y, CONTENT_WIDTH, cardH);

    const cardLeft = MARGIN + 14;
    const cardMid = MARGIN + CONTENT_WIDTH / 2 + 10;
    let cy = y + 12;

    // Customer name
    doc.fontSize(10).fillColor(DARK).text(`Customer name`, cardLeft, cy);
    cy += 14;
    doc
      .fontSize(11)
      .fillColor(DARK)
      .text(order.fullName || "—", cardLeft, cy);
    cy += 22;

    // Contact number
    doc.fontSize(10).fillColor(DARK).text(`Contact number`, cardLeft, cy);
    cy += 14;
    doc
      .fontSize(11)
      .fillColor(DARK)
      .text(order.phone || "—", cardLeft, cy);
    cy += 22;

    // Shifting date (right column)
    let ry = y + 12;
    doc.fontSize(10).fillColor(DARK).text(`Shifting date`, cardMid, ry);
    ry += 14;
    doc.fontSize(11).fillColor(DARK).text(moveDate, cardMid, ry);
    ry += 22;

    // Move type & size
    const moveTypeLabel =
      {
        home: "Home Shifting",
        office: "Office Relocation",
        vehicle: "Vehicle Transport",
        intercity: "Intercity Shifting",
      }[order.type] || order.type;
    const sizeLabel =
      {
        "1bhk": "1 BHK",
        "2bhk": "2 BHK",
        "3bhk+": "3 BHK+",
        villa: "Villa / Duplex",
      }[order.size] || order.size;
    doc.fontSize(10).fillColor(DARK).text(`Move type`, cardMid, ry);
    ry += 14;
    doc
      .fontSize(11)
      .fillColor(DARK)
      .text(`${moveTypeLabel} | ${sizeLabel}`, cardMid, ry);

    y += cardH + 14;

    // ══════════════════════════════════════════════════
    // PICKUP & DROP — card style with colored dots
    // ══════════════════════════════════════════════════
    const pickupAddr = order.adminPickup || order.pickup || "—";
    const dropAddr = order.adminDrop || order.drop || "—";

    const pickupH =
      50 +
      doc.heightOfString(pickupAddr, {
        width: CONTENT_WIDTH / 2 - 50,
        fontSize: 10,
      });
    const dropH =
      50 +
      doc.heightOfString(dropAddr, {
        width: CONTENT_WIDTH / 2 - 50,
        fontSize: 10,
      });
    const addrCardH = Math.max(pickupH, dropH, 70);

    drawCard(MARGIN, y, CONTENT_WIDTH, addrCardH);

    // Pickup
    const dotRadius = 5;
    doc.circle(MARGIN + 18, y + 18, dotRadius).fill(GREEN);
    doc
      .fontSize(11)
      .fillColor(DARK)
      .text("Pickup location", MARGIN + 30, y + 12);
    doc
      .fontSize(10)
      .fillColor(GRAY)
      .text(pickupAddr, MARGIN + 30, y + 28, {
        width: CONTENT_WIDTH / 2 - 50,
      });

    // Drop
    doc.circle(cardMid - 6, y + 18, dotRadius).fill(RED);
    doc
      .fontSize(11)
      .fillColor(DARK)
      .text("Drop location", cardMid + 6, y + 12);
    doc
      .fontSize(10)
      .fillColor(GRAY)
      .text(dropAddr, cardMid + 6, y + 28, {
        width: CONTENT_WIDTH / 2 - 50,
      });

    y += addrCardH + 16;

    drawHorizontalLine(y);
    y += 16;

    // ══════════════════════════════════════════════════
    // ITEM DETAILS TABLE
    // ══════════════════════════════════════════════════
    doc.fontSize(13).fillColor(DARK).text("Item Details", MARGIN, y);
    y += 22;

    // Table header
    const COL_ITEM = MARGIN + 4;
    const COL_QTY = MARGIN + 260;
    const COL_PRICE = MARGIN + 340;
    const COL_TOTAL = MARGIN + 430;

    doc.rect(MARGIN, y - 4, CONTENT_WIDTH, 20).fill(PRIMARY);
    doc
      .fontSize(9)
      .fillColor("#ffffff")
      .text("Item", COL_ITEM, y, { width: 200 })
      .text("Qty", COL_QTY, y, { width: 60, align: "center" })
      .text("Price", COL_PRICE, y, { width: 70, align: "right" })
      .text("Total", COL_TOTAL, y, { width: 70, align: "right" });
    y += 22;

    let grandTotal = 0;
    const items = order.itemDetails || {};
    let rowIdx = 0;

    for (const [section, sectionItems] of Object.entries(items)) {
      if (!sectionItems || sectionItems.length === 0) continue;

      // Section label
      doc.rect(MARGIN, y - 2, CONTENT_WIDTH, 16).fill(LIGHT_BG);
      doc
        .fontSize(8)
        .fillColor(PRIMARY)
        .text(
          (SECTION_LABELS[section] || section).toUpperCase(),
          COL_ITEM,
          y + 1,
        );
      y += 18;

      for (const item of sectionItems) {
        const qty = Number(item.quantity) || 0;
        const price = Number(item.unitPrice) || 0;
        const lineTotal = qty * price;
        grandTotal += lineTotal;

        // Alternate row shading
        if (rowIdx % 2 === 1) {
          doc.rect(MARGIN, y - 2, CONTENT_WIDTH, 18).fill("#f1f5f9");
        }
        rowIdx++;

        doc
          .fontSize(9)
          .fillColor(DARK)
          .text(item.name || "(Unnamed)", COL_ITEM, y, { width: 240 })
          .text(String(qty), COL_QTY, y, { width: 60, align: "center" })
          .text(formatCurrency(price), COL_PRICE, y, {
            width: 70,
            align: "right",
          })
          .text(formatCurrency(lineTotal), COL_TOTAL, y, {
            width: 70,
            align: "right",
          });
        y += 18;

        // Check if we need a new page
        if (y > doc.page.height - 200) {
          doc.addPage();
          y = MARGIN;
        }
      }
    }

    // Subtotal line
    y += 4;
    drawHorizontalLine(y);
    y += 10;

    const finalPrice =
      order.finalPrice != null && order.finalPrice !== ""
        ? Number(order.finalPrice)
        : grandTotal;

    doc
      .fontSize(10)
      .fillColor(DARK)
      .text("Subtotal", COL_ITEM, y, { width: 380 })
      .text(formatCurrency(grandTotal), COL_TOTAL, y, {
        width: 70,
        align: "right",
      });
    y += 20;

    if (finalPrice !== grandTotal) {
      doc
        .fontSize(11)
        .fillColor(PRIMARY)
        .text("Final Confirmed Price", COL_ITEM, y, {
          width: 380,
          continued: false,
        });
      doc
        .fontSize(11)
        .fillColor(PRIMARY)
        .text(formatCurrency(finalPrice), COL_TOTAL, y, {
          width: 70,
          align: "right",
        });
      y += 22;
    } else {
      doc
        .fontSize(11)
        .fillColor(PRIMARY)
        .text("Total", COL_ITEM, y, { width: 380 })
        .text(formatCurrency(finalPrice), COL_TOTAL, y, {
          width: 70,
          align: "right",
        });
      y += 22;
    }

    y += 6;
    drawHorizontalLine(y);
    y += 16;

    // Check page space
    if (y > doc.page.height - 280) {
      doc.addPage();
      y = MARGIN;
    }

    // ══════════════════════════════════════════════════
    // ADDITIONAL COSTS (card style like Porter)
    // ══════════════════════════════════════════════════
    doc.fontSize(13).fillColor(DARK).text("Additional Costs", MARGIN, y);
    y += 22;

    const additionalCosts = [
      {
        title: "Keeping LeoShift carton box",
        desc: "Rs. 60/box will be charged in case you want to keep LeoShift cartons.",
      },
      {
        title: "Service lift usage",
        desc: "Extra cost shall be applied in case if service lift is not usable/available.",
      },
      {
        title: "Toll charges",
        desc: "Toll charges, if any, during transit will be borne by the customer.",
      },
      {
        title: "Cancellation charge",
        desc: "Cancellation within 24 hours of the move may attract a cancellation fee.",
      },
    ];

    const costCardH = 50;
    const halfW = (CONTENT_WIDTH - 12) / 2;

    for (let i = 0; i < additionalCosts.length; i += 2) {
      const left = additionalCosts[i];
      const right = additionalCosts[i + 1];

      drawCard(MARGIN, y, halfW, costCardH);
      doc
        .fontSize(10)
        .fillColor(DARK)
        .text(left.title, MARGIN + 12, y + 8, { width: halfW - 24 });
      doc
        .fontSize(8)
        .fillColor(GRAY)
        .text(left.desc, MARGIN + 12, y + 22, { width: halfW - 24 });

      if (right) {
        drawCard(MARGIN + halfW + 12, y, halfW, costCardH);
        doc
          .fontSize(10)
          .fillColor(DARK)
          .text(right.title, MARGIN + halfW + 24, y + 8, {
            width: halfW - 24,
          });
        doc
          .fontSize(8)
          .fillColor(GRAY)
          .text(right.desc, MARGIN + halfW + 24, y + 22, {
            width: halfW - 24,
          });
      }

      y += costCardH + 8;
    }

    y += 8;
    drawHorizontalLine(y);
    y += 16;

    // ══════════════════════════════════════════════════
    // WHY LEOSHIFT
    // ══════════════════════════════════════════════════
    if (y > doc.page.height - 180) {
      doc.addPage();
      y = MARGIN;
    }

    doc.fontSize(13).fillColor(DARK).text("Why LeoShift?", MARGIN, y);
    y += 22;

    const reasons = [
      "• 10,000+ happy customers across Odisha & India",
      "• 98% on-time delivery rate",
      "• Professional packing with high-quality materials",
      "• Fully insured transit — zero damage guarantee",
      "• Real-time tracking & dedicated move manager",
      "• Transparent pricing — no hidden costs",
    ];

    for (const reason of reasons) {
      doc
        .fontSize(9)
        .fillColor(DARK)
        .text(`  ${reason}`, MARGIN + 4, y, {
          width: CONTENT_WIDTH - 8,
        });
      y += 16;
    }

    y += 14;
    drawHorizontalLine(y, PRIMARY);
    y += 14;

    // ══════════════════════════════════════════════════
    // FOOTER — with terms link
    // ══════════════════════════════════════════════════
    if (y > doc.page.height - 80) {
      doc.addPage();
      y = MARGIN;
    }

    doc
      .fontSize(9)
      .fillColor(GRAY)
      .text(
        "This is a system-generated document. For any queries, contact support@leoshift.in or call +91-8118003339.",
        MARGIN,
        y,
        { width: CONTENT_WIDTH, align: "center" },
      );
    y += 16;

    doc
      .fontSize(8)
      .fillColor(GRAY)
      .text("LeoShift. All rights reserved.", MARGIN, y, {
        width: CONTENT_WIDTH,
        align: "center",
      });

    doc.end();
  });
}
