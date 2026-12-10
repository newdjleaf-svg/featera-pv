export function contentsFor(row, [quantity, gifts, bonus, , choice]) {
  if (row.manualGifts) return { [row.name]: quantity + gifts + bonus };
  if (row.s2Choice) return { S2: quantity * choice, S3: quantity * (9 - choice) };
  const contents = Object.fromEntries(Object.entries(row.contents).map(([name, units]) => [name, units * quantity]));
  if (row.giftChoices) {
    const gift = row.giftChoices[choice];
    contents[gift] = (contents[gift] ?? 0) + quantity;
  }
  return contents;
}

export function totalFor(rows, quantities) {
  return rows.reduce((sum, row, index) => {
    const [purchase, , , timing] = quantities[index];
    const pv = row.timings?.[timing];
    sum.pv += purchase * (pv?.current ?? row.pv);
    sum.deferred += purchase * (pv?.deferred ?? 0);
    sum.retail += purchase * (row.retail ?? 0);
    sum.missingRetail ||= purchase > 0 && row.price > 0 && row.retail == null;
    sum.price += purchase * row.price;
    return sum;
  }, { pv: 0, deferred: 0, retail: 0, missingRetail: false, price: 0 });
}

export function normalizeQuantity(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(999999, Math.max(0, Math.trunc(number))) : 0;
}
