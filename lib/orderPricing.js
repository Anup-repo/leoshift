/**
 * Shared pricing math for quotation/invoice PDFs and customer emails, so the
 * total shown in an email always matches the total printed on the attached
 * document.
 */
export function computeItemsSubtotal(itemDetails) {
  return Object.values(itemDetails || {}).flat().reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0,
  );
}

export function computeOrderTotals(order, { itemsSubtotal, isInvoice = false } = {}) {
  const charges = order.billingDetails?.charges || {};
  const goodsValue = itemsSubtotal ?? computeItemsSubtotal(order.itemDetails);

  const chargesTotal =
    (Number(charges.freight) || 0) +
    (Number(charges.packingCharge) || 0) +
    (Number(charges.unpackingCharge) || 0) +
    (Number(charges.loadingCharge) || 0) +
    (Number(charges.unloadingCharge) || 0) +
    (Number(charges.packMaterialCharge) || 0) +
    (Number(charges.otherCharge) || 0);

  const subTotal = Math.max(0, goodsValue + chargesTotal - (Number(charges.discount) || 0));

  const sgstPercent = Number(charges.sgstPercent) || 0;
  const cgstPercent = Number(charges.cgstPercent) || 0;
  const sgstAmount = (subTotal * sgstPercent) / 100;
  const cgstAmount = (subTotal * cgstPercent) / 100;
  const insuranceCharge = Number(charges.insuranceCharge) || 0;

  const computedTotal = subTotal + sgstAmount + cgstAmount + insuranceCharge;
  const totalAmount =
    isInvoice && order.finalPrice != null && order.finalPrice !== "" ? Number(order.finalPrice) : computedTotal;

  return { chargesTotal, subTotal, sgstPercent, cgstPercent, sgstAmount, cgstAmount, insuranceCharge, computedTotal, totalAmount };
}
