import { plans } from './plans.js';
import { normalizeQuantity, totalFor } from './calculate.js';

const money = new Intl.NumberFormat('zh-TW', {
  style: 'currency', currency: 'TWD', maximumFractionDigits: 0, minimumFractionDigits: 0,
});
const number = new Intl.NumberFormat('zh-TW');
const formatMoney = (value) => money.format(value).replace(/^\$/, 'NT$');
const get = (id) => document.getElementById(id);
const groupNames = ['第一顆球', '第二顆球'];
const quantityNames = ['購買數量', '產品贈品', '加贈'];
const initial = (rows) => rows.map((row) => [...row.initial]);
const quantities = plans.map((plan) => plan.groups.map(initial));
let planIndex = 0;
let groupIndex = 0;
let announceTimer;

function radioOptions(container, name, labels, selected, change) {
  container.innerHTML = labels.map((label, index) => `
    <label class="choice">
      <input type="radio" name="${name}" value="${index}" ${index === selected ? 'checked' : ''}>
      <span>${label}</span>
    </label>`).join('');
  container.addEventListener('change', (event) => change(Number(event.target.value)));
}

function metric(label, value) {
  return `<div><dt>${label}</dt><dd>${value}</dd></div>`;
}

function updateTotals(announce = false) {
  const { groups } = plans[planIndex];
  const chosen = quantities[planIndex];
  const sums = groups.map((rows, index) => totalFor(rows, chosen[index]));
  const group = sums[groupIndex];
  const sum = (key) => sums[0][key] + sums[1][key];
  get('overall').innerHTML = metric('優惠價', formatMoney(sum('price')))
    + metric('總 PV', number.format(sum('pv')))
    + metric('零售價', formatMoney(sum('retail')));
  get('subtotal').innerHTML = metric('本球 PV', number.format(group.pv))
    + metric('本球優惠價', formatMoney(group.price))
    + metric('本球零售價', formatMoney(group.retail));
  const received = new Map();
  groups.forEach((rows, ball) => rows.forEach((row, index) => {
    const [purchase, gifts, bonus] = chosen[ball][index];
    const units = purchase * row.multiplier + gifts + bonus;
    if (units) received.set(row.name, (received.get(row.name) ?? 0) + units);
  }));
  get('received').innerHTML = received.size
    ? Array.from(received, ([name, units]) => `<li><span>${name}</span><strong>${number.format(units)} 件</strong></li>`).join('')
    : '<li>目前沒有產品</li>';
  if (announce) {
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => {
      get('announcement').textContent = `${groupNames[groupIndex]} ${number.format(group.pv)} PV，優惠價 ${formatMoney(group.price)}。兩顆球合計 ${number.format(sum('pv'))} PV，優惠價 ${formatMoney(sum('price'))}。`;
    }, 280);
  }
}

function stepper(row, index, field, value, displayName) {
  const id = `${row.id}-${field}`;
  const label = quantityNames[field];
  const accessibleName = `${displayName} ${label}`;
  return `<div class="quantity">
    <label for="${id}">${label}</label>
    <div class="stepper">
      <button type="button" data-step="-1" aria-label="減少 ${accessibleName}">−</button>
      <input id="${id}" aria-label="${accessibleName}" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" value="${value}" data-row="${index}" data-field="${field}">
      <button type="button" data-step="1" aria-label="增加 ${accessibleName}">＋</button>
    </div>
  </div>`;
}

function renderProducts() {
  const rows = plans[planIndex].groups[groupIndex];
  const chosen = quantities[planIndex][groupIndex];
  const order = [3, 4, 0, 1, 2, 5, 6, 10, 11, 7, 8, 9];
  get('products').innerHTML = order.map((index) => {
    const row = rows[index];
    const [purchase, gifts, bonus] = chosen[index];
    const units = purchase * row.multiplier + gifts + bonus;
    const name = [row.name, row.variant].filter(Boolean).join(' ');
    return `<article class="product" aria-labelledby="${row.id}-name">
      <div class="product-header">
        <div class="photo ${row.variant ? 'combo' : ''}">
          ${row.images.map((image) => `<img src="./products/${image}.png" alt="" decoding="async">`).join('')}
        </div>
        <div>
          <h4 id="${row.id}-name">${name}</h4>
          <p class="unit-price">${formatMoney(row.price)} <span>／${row.variant ? '組' : '件'}</span></p>
          <p class="product-meta">${row.pv} PV <span aria-hidden="true">·</span> <span data-units>共 ${number.format(units)} 件</span></p>
        </div>
      </div>
      <div class="purchase">${stepper(row, index, 0, purchase, name)}</div>
      <details ${gifts || bonus ? 'open' : ''}>
        <summary>贈品與加贈</summary>
        <div class="gift-controls">${stepper(row, index, 1, gifts, name)}${stepper(row, index, 2, bonus, name)}</div>
      </details>
    </article>`;
  }).join('');
  updateTotals();
}

function updateQuantity(input, value) {
  const index = Number(input.dataset.row);
  const chosen = quantities[planIndex][groupIndex][index];
  chosen[Number(input.dataset.field)] = value;
  const row = plans[planIndex].groups[groupIndex][index];
  const [purchase, gifts, bonus] = chosen;
  input.closest('article').querySelector('[data-units]').textContent =
    `共 ${number.format(purchase * row.multiplier + gifts + bonus)} 件`;
  updateTotals(true);
}

radioOptions(get('plans'), 'plan', plans.map((plan) => plan.name), planIndex, (index) => {
  planIndex = index;
  renderProducts();
  updateTotals(true);
});
radioOptions(get('groups'), 'group', groupNames, groupIndex, (index) => {
  groupIndex = index;
  renderProducts();
  updateTotals(true);
});
get('products').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-step]');
  if (!button) return;
  const input = button.parentElement.querySelector('input');
  const next = normalizeQuantity(normalizeQuantity(input.value) + Number(button.dataset.step));
  input.value = next;
  updateQuantity(input, next);
});
get('products').addEventListener('input', (event) => {
  const input = event.target;
  if (!input.matches('input[data-row]')) return;
  const digits = input.value.replace(/[０-９]/g, (digit) =>
    String(digit.charCodeAt(0) - '０'.charCodeAt(0))).replace(/[^0-9]/g, '');
  if (input.value !== digits) input.value = digits;
  updateQuantity(input, normalizeQuantity(digits));
});
get('products').addEventListener('focusout', (event) => {
  if (event.target.matches('input[data-row]')) event.target.value = normalizeQuantity(event.target.value);
});
get('restore').addEventListener('click', () => {
  quantities[planIndex][groupIndex] = initial(plans[planIndex].groups[groupIndex]);
  renderProducts();
  get('announcement').textContent = `${groupNames[groupIndex]}已恢復預設配置。`;
});

renderProducts();
