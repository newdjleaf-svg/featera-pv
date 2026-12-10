export function totalFor(rows, quantities) {
  return rows.reduce((sum, row, index) => {
    const [purchase, gifts, bonus] = quantities[index];
    sum.pv += purchase * row.pv;
    sum.retail += purchase * row.retail;
    sum.price += purchase * row.price;
    sum.units += purchase * row.multiplier + gifts + bonus;
    return sum;
  }, { pv: 0, retail: 0, price: 0, units: 0 });
}

export function normalizeQuantity(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(999999, Math.max(0, Math.trunc(number))) : 0;
}
