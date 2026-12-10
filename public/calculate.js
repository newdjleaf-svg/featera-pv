import { retailPrices } from './plans.js';

const giftGroups = [
  ['NP 罐裝一組', ['N1', 'N2', 'N3']],
  ['TNP 旅組一組', ['N1旅組', 'N2旅組', 'N3旅組']],
];

function purchasedContents(row, quantity, choice) {
  if (row.s2Choice) return { S2: quantity * choice, S3: quantity * (9 - choice) };
  const contents = Object.fromEntries(Object.entries(row.contents).map(([name, units]) => [name, units * quantity]));
  if (row.giftChoices) {
    const gift = row.giftChoices[choice];
    contents[gift] = (contents[gift] ?? 0) + quantity;
  }
  return contents;
}

export function extraOptions(row) {
  const names = Object.keys(purchasedContents(row, 1, 0));
  const groups = giftGroups.filter(([, members]) => members.every((name) => names.includes(name)));
  return [...groups, ...names.map((name) => [name, [name]])];
}

export function contentsFor(row, [purchase, gifts, bonus, choice, giftType, bonusType]) {
  const contents = purchasedContents(row, purchase, choice);
  if (gifts || bonus) {
    const options = extraOptions(row);
    for (const [amount, type] of [[gifts, giftType], [bonus, bonusType]]) {
      for (const name of options[type][1]) {
        contents[name] = (contents[name] ?? 0) + amount;
      }
    }
  }
  return contents;
}

export function retailFor(row, quantity, choice) {
  let amount = 0;
  if (row.giftOnly || quantity === 0) return amount;
  for (const [name, units] of Object.entries(purchasedContents(row, quantity, choice))) {
    if (units === 0) continue;
    const price = retailPrices.get(name);
    if (price == null) return null;
    amount += units * price;
  }
  return amount;
}

export function totalFor(rows, quantities) {
  return rows.reduce((sum, row, index) => {
    const [purchase, , , choice] = quantities[index];
    const retail = retailFor(row, purchase, choice);
    sum.pv += purchase * row.pv;
    sum.retail += retail ?? 0;
    sum.missingRetail ||= retail === null;
    sum.price += purchase * row.price;
    return sum;
  }, { pv: 0, retail: 0, missingRetail: false, price: 0 });
}

export function normalizeQuantity(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(999999, Math.max(0, Math.trunc(number))) : 0;
}
