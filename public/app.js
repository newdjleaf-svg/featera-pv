import { plans } from './plans.js';
import { contentsFor, receiptFor, extraOptions, normalizeQuantity, retailFor, totalFor } from './calculate.js';

const money = new Intl.NumberFormat('zh-TW', {
  style: 'currency', currency: 'TWD', maximumFractionDigits: 0, minimumFractionDigits: 0,
});
const number = new Intl.NumberFormat('zh-TW');
const formatMoney = (value) => money.format(value).replace('$', 'NT$');
const get = (id) => document.getElementById(id);
const groupNames = ['第一顆球', '第二顆球'];
const quantityNames = ['購買數量', '產品贈品', '加贈'];
const emptyQuantities = () => plans.map((plan) => plan.groups.map((rows) =>
  rows.map(() => [0, 0, 0, 0, 0, 0])));
let quantities = emptyQuantities();
const vouchers = new Set();
let planIndex = 0;
let groupIndex = 0;
let announceTimer;

function help(label, description, isProduct = false) {
  return `<button class="help" ${isProduct ? 'data-product-help' : ''} type="button" aria-label="${label}說明" data-help="${description}">!</button>`;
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
  const { groups, target } = plans[planIndex];
  const chosen = quantities[planIndex];
  const sums = groups.map((rows, index) => totalFor(rows, chosen[index]));
  const group = sums[groupIndex];
  const sum = (key) => sums.reduce((total, item) => total + item[key], 0);
  const pv = sum('pv');
  const remaining = target - pv;
  get('pv-goal').hidden = !target;
  get('pv-goal').textContent = target ? (remaining > 0
    ? `距離 ${number.format(target)} PV 還差 ${number.format(remaining)} PV`
    : `已達 ${number.format(target)} PV 目標`) : '';
  const missingRetail = sums.some((total) => total.missingRetail);
  get('overall').innerHTML = metric('優惠價', formatMoney(sum('price')))
    + metric('總 PV', number.format(pv))
    + metric('零售比較價', missingRetail ? '資料不全' : formatMoney(sum('retail')))
    + metric('價差', missingRetail ? '—' : formatMoney(sum('retail') - sum('price')));
  get('retail-note').hidden = !missingRetail;
  get('subtotal').innerHTML = metric('本球 PV', number.format(group.pv))
    + metric('本球優惠價', formatMoney(group.price))
    + metric('本球零售比較價', group.missingRetail ? '資料不全' : formatMoney(group.retail))
    + metric('本球價差', group.missingRetail ? '—' : formatMoney(group.retail - group.price));
  const eligible = Boolean(target && pv >= target);
  if (!eligible) vouchers.delete(planIndex);
  const hasVoucher = vouchers.has(planIndex);
  get('voucher').hidden = !target;
  get('voucher-plus').disabled = !eligible || hasVoucher;
  get('voucher-minus').disabled = !hasVoucher;
  get('voucher-count').textContent = hasVoucher ? '1' : '0';
  get('voucher-status').textContent = eligible ? '已達 5,000 PV，每方案可領 1 張。' : '兩顆球合計達 5,000 PV 後可領取。';

  const received = receiptFor(groups, chosen);
  if (hasVoucher) received.push({ name: 'NT$30,000 提貨券', quantity: 1, unit: '張' });
  get('received').innerHTML = received.length
    ? received.map(({ name, quantity, unit }) => `<li><span>${name}</span><strong>${number.format(quantity)} ${unit}</strong></li>`).join('')
    : '<li>目前沒有產品</li>';
  get('export-png').disabled = received.length === 0;
  get('export-status').hidden = true;
  if (announce) {
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => {
      get('announcement').textContent = `${groupNames[groupIndex]} ${number.format(group.pv)} PV，優惠價 ${formatMoney(group.price)}。兩顆球合計 ${number.format(pv)} PV，優惠價 ${formatMoney(sum('price'))}。${get('pv-goal').textContent}`;
    }, 280);
  }
}

function stepper(row, index, field, value, displayName, label = quantityNames[field]) {
  const id = `${row.id}-${field}`;
  const accessibleName = `${displayName} ${label}`;
  return `<div class="quantity">
    <div class="with-help"><label for="${id}">${label}</label>${help(label, [
      '可用加減按鈕或直接輸入數量。購買數量會計入金額及 PV。',
      '手動登記產品贈品，只增加產品總數。',
      '手動登記加贈，只增加產品總數。',
    ][row.giftOnly ? 1 : field])}</div>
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
  const units = Object.values(contentsFor(row, values)).reduce((sum, count) => sum + count, 0);
  return `${row.pv} PV／${row.single ? '件' : '套'} · 共 ${number.format(units)} 件`;
}

function productDescription(row, choice) {
  const contents = Object.entries(contentsFor(row, [1, 0, 0, choice, 0, 0]))
    .filter(([, count]) => count > 0).map(([name, count]) => `${name}×${count}`).join('、');
  const retail = retailFor(row, 1, choice);
  return row.description + (row.single ? '' : ` 內含 ${contents}。`)
    + (row.giftOnly || retail == null ? '' : ` 零售比較價 ${formatMoney(retail)}。`);
}

function renderProducts() {
  const rows = plans[planIndex].groups[groupIndex];
  const chosen = quantities[planIndex][groupIndex];
  get('products').innerHTML = rows.map((row, index) => {
    const values = chosen[index];
    const [purchase, gifts, bonus, choice, giftType, bonusType] = values;
    const options = extraOptions(row).map(([label]) => label);
    return `<article class="product" aria-labelledby="${row.id}-name">
      <div class="product-header">
        <div class="photo ${row.images.length > 1 ? 'combo' : ''}">
          ${row.images.map((image) => `<img src="./products/${image}.png" alt="" decoding="async">`).join('')}
        </div>
        <div>
          <div class="with-help"><h4 id="${row.id}-name">${row.name}</h4>${help(row.name, productDescription(row, choice), true)}</div>
          <p class="unit-price">${row.giftOnly ? '方案贈品' : `${formatMoney(row.price)} <span>／${row.single ? '件' : '套'}</span>`}</p>
          <p class="product-meta" data-facts>${productFacts(row, values)}</p>
        </div>
      </div>
      ${row.giftChoices ? selectOption(row, index, 3, '贈品選擇', row.giftChoices, choice,
        '每套可從 S2 和 S3 擇一贈送，選擇後會更新產品總數。') : ''}
      ${row.s2Choice ? selectOption(row, index, 3, 'S2／S3 搭配', Array.from({ length: 10 }, (_, n) => `S2 ${n} 件＋S3 ${9 - n} 件`), choice,
        '每套合計 9 件，選擇 S2 和 S3 的件數。') : ''}
      <div class="purchase">${stepper(row, index, 0, purchase, row.name, row.giftOnly ? '贈品份數' : quantityNames[0])}</div>
      ${!row.giftOnly ? `<details ${gifts || bonus ? 'open' : ''}>
        <summary>贈品與加贈</summary>
        <div class="gift-controls">
          ${options.length > 1 ? selectOption(row, index, 4, '贈品品項', options, giftType, '選擇贈品品項，再輸入件數或組數。') : ''}
          ${stepper(row, index, 1, gifts, row.name)}
          ${options.length > 1 ? selectOption(row, index, 5, '加贈品項', options, bonusType, '選擇加贈品項，再輸入件數或組數。') : ''}
          ${stepper(row, index, 2, bonus, row.name)}
        </div>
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
  const card = input.closest('article');
  card.querySelector('[data-facts]').textContent = productFacts(row, chosen);
  card.querySelector('[data-product-help]').dataset.help = productDescription(row, chosen[3]);
  updateTotals(true);
}

radioOptions(get('plans'), 'plan', plans.map((plan) => plan.name), plans.map((plan) => plan.help), (index) => {
  planIndex = index;
  if (groupIndex >= plans[planIndex].groups.length) {
    groupIndex = 0;
    get('groups').querySelector('input').checked = true;
  }
  renderProducts();
  updateTotals(true);
});
radioOptions(get('groups'), 'group', groupNames, groupNames.map((name) => `編輯${name}的品項、PV 與金額。兩顆球分開輸入。`), (index) => {
  groupIndex = index;
  renderProducts();
  updateTotals(true);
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
let voucherZoom = 100;
function setVoucherZoom(percent) {
  voucherZoom = Math.min(300, Math.max(100, percent));
  get('voucher-full-image').style.width = `${voucherZoom}%`;
  get('voucher-zoom').textContent = `${voucherZoom}%`;
  get('voucher-zoom-out').disabled = voucherZoom === 100;
  get('voucher-zoom-in').disabled = voucherZoom === 300;
}

get('voucher-preview').addEventListener('click', () => {
  get('voucher-full-image').src = get('voucher-preview').querySelector('img').src;
  setVoucherZoom(100);
  get('voucher-dialog').showModal();
  get('voucher-viewport').scrollTo(0, 0);
});
get('voucher-zoom-out').addEventListener('click', () => setVoucherZoom(voucherZoom - 50));
get('voucher-zoom-in').addEventListener('click', () => setVoucherZoom(voucherZoom + 50));

get('voucher-plus').addEventListener('click', () => {
  if (get('voucher-plus').disabled) return;
  vouchers.add(planIndex);
  updateTotals();
});
get('voucher-minus').addEventListener('click', () => {
  vouchers.delete(planIndex);
  updateTotals();
});
get('reset').addEventListener('click', () => {
  clearTimeout(announceTimer);
  quantities = emptyQuantities();
  vouchers.clear();
  renderProducts();
  get('announcement').textContent = '已重置 C 方案和 5000 PV 自由配，全部數量及合計歸零。';
});

get('export-png').addEventListener('click', async () => {
  const status = get('export-status');
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const plan = plans[planIndex];
    const sections = plan.groups.map((rows, ball) => ({
      title: groupNames[ball],
      items: receiptFor([rows], [quantities[planIndex][ball]]),
    }));
    if (vouchers.has(planIndex)) {
      sections.push({ title: '方案贈品', items: [{ name: 'NT$30,000 提貨券', quantity: 1, unit: '張' }] });
    }
    const metrics = Array.from(get('overall').children, (metric) => ({
      label: metric.firstElementChild.textContent,
      value: metric.lastElementChild.textContent,
    }));
    canvas.width = 1000;
    canvas.height = 422 + sections.reduce((height, section) => height + 62 + Math.max(1, section.items.length) * 56, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#184d3a';
    ctx.fillRect(0, 0, canvas.width, 104);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.fillText(get('receipt-title').textContent, 42, 66, 916);
    ctx.fillStyle = '#182b23';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(plan.name, 42, 153, 916);
    ctx.fillStyle = '#eff6ef';
    ctx.fillRect(42, 177, 916, 209);
    metrics.forEach(({ label, value }, index) => {
      const x = 66 + (index % 2) * 452;
      const y = 217 + Math.floor(index / 2) * 97;
      ctx.fillStyle = '#315042';
      ctx.font = '24px system-ui, sans-serif';
      ctx.fillText(label, x, y, 416);
      ctx.fillStyle = '#182b23';
      ctx.font = 'bold 33px system-ui, sans-serif';
      ctx.fillText(value, x, y + 41, 416);
    });
    let y = 402;
    for (const { title, items } of sections) {
      ctx.fillStyle = '#eff6ef';
      ctx.fillRect(42, y, 916, 50);
      ctx.fillStyle = '#184d3a';
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.fillText(title, 58, y + 35);
      y += 62;

      const lines = items.length ? items.map(({ name, quantity, unit }) =>
        `${name} ／ ${number.format(quantity)} ${unit}`) : ['目前沒有產品'];
      ctx.font = '30px system-ui, sans-serif';
      for (const line of lines) {
        ctx.fillStyle = '#182b23';
        ctx.fillText(line, 58, y + 32, 884);
        ctx.fillStyle = '#c7d2c8';
        ctx.fillRect(58, y + 46, 884, 1);
        y += 56;
      }
    }
    const filename = `芙瑞納-${plan.name}-產品總數.png`;
    const png = canvas.toDataURL('image/png');
    if (navigator.share && navigator.canShare) {
      // Keep file creation synchronous so the native share sheet retains the tap gesture.
      const bytes = Uint8Array.from(atob(png.split(',')[1]), (char) => char.charCodeAt(0));
      const file = new File([bytes], filename, { type: 'image/png' });
      const data = { files: [file] };
      if (navigator.canShare(data)) {
        try {
          await navigator.share(data);
          return;
        } catch (error) {
          if (error.name === 'AbortError') return;
        }
      }
    }
    const link = document.createElement('a');
    link.download = filename;
    link.href = png;
    link.click();
    status.textContent = '已開始下載 PNG。';
  } catch {
    status.textContent = '目前無法產生 PNG，請重新整理後再試。';
  }
  status.hidden = false;
});

renderProducts();
