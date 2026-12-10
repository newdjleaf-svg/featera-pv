import { plans } from './plans.js';
import { contentsFor, normalizeQuantity, totalFor } from './calculate.js';

const money = new Intl.NumberFormat('zh-TW', {
  style: 'currency', currency: 'TWD', maximumFractionDigits: 0, minimumFractionDigits: 0,
});
const number = new Intl.NumberFormat('zh-TW');
const formatMoney = (value) => money.format(value).replace(/^\$/, 'NT$');
const get = (id) => document.getElementById(id);
const groupNames = ['第一顆球', '第二顆球'];
const quantityNames = ['購買數量', '產品贈品', '加贈'];
const categories = ['單品', '自由配套', 'C 方案整套', '方案贈品'];
const emptyQuantities = () => plans.map((plan) => plan.groups.map((rows) =>
  rows.map(() => [0, 0, 0, 0, 0])));
let quantities = emptyQuantities();
let planIndex = 0;
let groupIndex = 0;
let categoryIndex = 0;
let announceTimer;

function help(label, description) {
  return `<button class="help" type="button" aria-label="${label}說明" data-help="${description}">!</button>`;
}

function radioOptions(container, name, labels, descriptions, change) {
  container.innerHTML = labels.map((label, index) => `
    <div class="choice-wrap">
      <label class="choice">
        <input type="radio" name="${name}" value="${index}" ${index === 0 ? 'checked' : ''}>
        <span>${label}</span>
      </label>
      ${help(label, descriptions[index])}
    </div>`).join('');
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
    + metric('總 PV', number.format(sum('pv') + sum('deferred')))
    + (sum('deferred') ? metric('其中遞延 PV', number.format(sum('deferred'))) : '')
    + metric('零售價', sums.some((total) => total.missingRetail) ? '資料不全' : formatMoney(sum('retail')));
  get('retail-note').hidden = !sums.some((total) => total.missingRetail);
  get('subtotal').innerHTML = metric('本球 PV', number.format(group.pv + group.deferred))
    + (group.deferred ? metric('其中遞延 PV', number.format(group.deferred)) : '')
    + metric('本球優惠價', formatMoney(group.price))
    + metric('本球零售價', group.missingRetail ? '資料不全' : formatMoney(group.retail));
  const received = new Map();
  groups.forEach((rows, ball) => rows.forEach((row, index) => {
    for (const [name, units] of Object.entries(contentsFor(row, chosen[ball][index]))) {
      if (units) received.set(name, (received.get(name) ?? 0) + units);
    }
  }));
  get('received').innerHTML = received.size
    ? Array.from(received, ([name, units]) => `<li><span>${name}</span><strong>${number.format(units)} 件</strong></li>`).join('')
    : '<li>目前沒有產品</li>';
  if (announce) {
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => {
      get('announcement').textContent = `${groupNames[groupIndex]} ${number.format(group.pv + group.deferred)} PV，優惠價 ${formatMoney(group.price)}。兩顆球合計 ${number.format(sum('pv') + sum('deferred'))} PV，優惠價 ${formatMoney(sum('price'))}。`;
    }, 280);
  }
}

function stepper(row, index, field, value, displayName) {
  const id = `${row.id}-${field}`;
  const label = quantityNames[field];
  const accessibleName = `${displayName} ${label}`;
  return `<div class="quantity">
    <div class="with-help"><label for="${id}">${label}</label>${help(label, [
      '可用加減按鈕或直接輸入數量。購買數量會計入金額及 PV。',
      '手動登記產品贈品，只增加產品總數。',
      '手動登記加贈，只增加產品總數。',
    ][field])}</div>
    <div class="stepper">
      <button type="button" data-step="-1" aria-label="減少 ${accessibleName}">−</button>
      <input id="${id}" aria-label="${accessibleName}" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" value="${value}" data-row="${index}" data-field="${field}">
      <button type="button" data-step="1" aria-label="增加 ${accessibleName}">＋</button>
    </div>
  </div>`;
}

function selectOption(row, index, field, name, options, selected, description) {
  const id = `${row.id}-option-${field}`;
  return `<div class="product-option">
    <div class="with-help"><label for="${id}">${name}</label>${help(name, description)}</div>
    <select id="${id}" aria-label="${row.name} ${name}" data-row="${index}" data-field="${field}">
      ${options.map((label, value) => `<option value="${value}" ${value === selected ? 'selected' : ''}>${label}</option>`).join('')}
    </select>
  </div>`;
}

function productFacts(row, values) {
  const timing = row.timings?.[values[3]];
  const pv = (timing?.current ?? row.pv) + (timing?.deferred ?? 0);
  const units = Object.values(contentsFor(row, values)).reduce((sum, count) => sum + count, 0);
  return `${pv} PV／${row.manualGifts ? '件' : '套'} · 共 ${number.format(units)} 件`;
}

function renderProducts() {
  const rows = plans[planIndex].groups[groupIndex];
  const chosen = quantities[planIndex][groupIndex];
  get('products').innerHTML = rows.map((row, index) => {
    if (row.category !== categoryIndex) return '';
    const values = chosen[index];
    const [purchase, gifts, bonus, timing, choice] = values;
    const contents = Object.entries(row.contents).map(([name, count]) => `${name}×${count}`).join('、');
    const retail = row.retail == null ? '' : ` 零售價 ${formatMoney(row.retail)}。`;
    return `<article class="product" aria-labelledby="${row.id}-name">
      <div class="product-header">
        <div class="photo ${row.images.length > 1 ? 'combo' : ''}">
          ${row.images.map((image) => `<img src="./products/${image}.png" alt="" decoding="async">`).join('')}
        </div>
        <div>
          <div class="with-help"><h4 id="${row.id}-name">${row.name}</h4>${help(row.name, row.description + (contents && !row.manualGifts ? ' 內含 ' + contents + '。' : '') + retail)}</div>
          <p class="unit-price">${formatMoney(row.price)} <span>／${row.manualGifts ? '件' : '套'}</span></p>
          <p class="product-meta" data-facts>${productFacts(row, values)}</p>
        </div>
      </div>
      ${row.timings ? selectOption(row, index, 3, 'PV 配置', row.timings.map(({ label }) => label), timing,
        '選擇訂購單的 PV 配置。總 PV 包含遞延，畫面會另外標示其中的遞延 PV。') : ''}
      ${row.giftChoices ? selectOption(row, index, 4, '贈品選擇', row.giftChoices, choice,
        '每套可從 S2 和 S3 擇一贈送，選擇後會更新產品總數。') : ''}
      ${row.s2Choice ? selectOption(row, index, 4, 'S2／S3 搭配', Array.from({ length: 10 }, (_, n) => `S2 ${n} 件＋S3 ${9 - n} 件`), choice,
        '每套合計 9 件，選擇 S2 和 S3 的件數。') : ''}
      <div class="purchase">${stepper(row, index, 0, purchase, row.name)}</div>
      ${row.manualGifts ? `<details ${gifts || bonus ? 'open' : ''}>
        <summary>贈品與加贈</summary>
        <div class="gift-controls">${stepper(row, index, 1, gifts, row.name)}${stepper(row, index, 2, bonus, row.name)}</div>
      </details>` : ''}
    </article>`;
  }).join('');
  updateTotals();
}

function updateQuantity(input, value) {
  const index = Number(input.dataset.row);
  const chosen = quantities[planIndex][groupIndex][index];
  chosen[Number(input.dataset.field)] = value;
  const row = plans[planIndex].groups[groupIndex][index];
  input.closest('article').querySelector('[data-facts]').textContent = productFacts(row, chosen);
  updateTotals(true);
}

radioOptions(get('plans'), 'plan', plans.map((plan) => plan.name), plans.map((plan) => plan.help), (index) => {
  planIndex = index;
  renderProducts();
  updateTotals(true);
});
radioOptions(get('groups'), 'group', groupNames, groupNames.map((name) => `編輯${name}的品項、PV 與金額。兩顆球分開輸入。`), (index) => {
  groupIndex = index;
  renderProducts();
  updateTotals(true);
});
radioOptions(get('categories'), 'category', categories, [
  '按件購買，包含旅組與 N5E+ 預購。贈品與加贈只計件數。',
  '依自由配或一般訂購單選購配套。套組已包含表列贈品。',
  '使用 C 方案訂購單的整套價格。整套內容已計入產品總數。',
  '依 C 方案訂購單登記適用的贈品。每份只增加產品數量。',
], (index) => {
  categoryIndex = index;
  renderProducts();
});
document.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-help]');
  if (!button) return;
  get('help-title').textContent = button.getAttribute('aria-label');
  get('help-text').textContent = button.dataset.help;
  get('help-dialog').showModal();
});
get('products').addEventListener('change', (event) => {
  const select = event.target;
  if (select.matches('select[data-row]')) updateQuantity(select, Number(select.value));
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
get('reset').addEventListener('click', () => {
  clearTimeout(announceTimer);
  quantities = emptyQuantities();
  renderProducts();
  get('announcement').textContent = '已重置所有方案與兩顆球，全部數量及合計歸零。';
});

renderProducts();
