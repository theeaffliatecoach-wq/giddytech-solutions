export function toCents(value) {
  if (typeof value !== "string" || !/^\\d+(\\.\\d{1,2})?$/.test(value)) throw new TypeError("Invalid monetary amount");
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole) * 100n + BigInt((fraction + "00").slice(0, 2));
}
export function lineCents(quantity, unitPrice) {
  if (typeof quantity !== "string" || !/^\\d+(\\.\\d{1,3})?$/.test(quantity) || Number(quantity) <= 0) throw new TypeError("Invalid quantity");
  const [whole, fraction = ""] = quantity.split(".");
  const thousandths = BigInt(whole) * 1000n + BigInt((fraction + "000").slice(0, 3));
  return (thousandths * toCents(unitPrice) + 500n) / 1000n;
}
export function fromCents(value) {
  if (typeof value !== "bigint" || value < 0n) throw new TypeError("Expected a non-negative BigInt amount");
  return (value / 100n).toString() + "." + (value % 100n).toString().padStart(2, "0");
}
export function calculateMilestoneCents(total) {
  if (typeof total !== "bigint" || total < 0n) throw new TypeError("Expected a non-negative BigInt total");
  const commencement = (total * 50n + 50n) / 100n;
  const approval = (total * 30n + 50n) / 100n;
  return [commencement, approval, total - commencement - approval];
}
export function calculateQuotationCents(items, discount, tax) {
  const subtotal = items.reduce((sum, item) => sum + lineCents(item.quantity, item.unitPrice), 0n);
  const discountCents = toCents(discount), taxCents = toCents(tax);
  if (discountCents > subtotal) throw new RangeError("Discount cannot exceed subtotal");
  return { subtotal, discount: discountCents, tax: taxCents, total: subtotal - discountCents + taxCents };
}
