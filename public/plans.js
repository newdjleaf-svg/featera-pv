const singles = [
  ['N1', 'n1', 2390, 45, 2890], ['N2', 'n2', 1590, 35, 1990],
  ['N3', 'n3', 1390, 30, 1790], ['N4', 'n4', 1680, 30, 2180],
  ['N5', 'n5', 2250, 35, 2850], ['超氧', 'oxygen', 1880, 25, 3380],
  ['超抗', 'anti', 3050, 30, 5450], ['S1', 's1', 3580, 85, 4100],
  ['S2', 's2', 2450, 60, 3250], ['S3', 's3', 2450, 60, 3250],
  ['N1旅組', 'tn1', 2550, 45], ['N2旅組', 'tn2', 1750, 35],
  ['N3旅組', 'tn3', 1550, 30], ['N4旅組', 'tn4', 1850, 30],
  ['N5E+（預購）', 'n5e', 2250, 35],
];
function item(id, name, images, price, pv, contents, description, options = {}) {
  return { id, name, images, price, pv, contents, description, ...options };
}
const products = singles.map(([name, image, price, pv]) =>
  item(image, name, [image], price, pv, { [name]: 1 },
    image === 'n5e' ? '優循能軟膠囊預購單盒。每盒 35 PV。' : '單件購買。可另外登記贈品與加贈。',
    { single: true }));
const cans = ['n1', 'n2', 'n3'];
const travel = ['tn1', 'tn2', 'tn3'];
const np = { N1: 7, N2: 7, N3: 7 };
const tnp = { N1旅組: 7, N2旅組: 7, N3旅組: 7 };
const mixed = (c, t) => ({ N1: c, N2: c, N3: c, N1旅組: t, N2旅組: t, N3旅組: t });
const fixed = (c, t, s) => ({
  ...(c && { N1: c, N2: c, N3: c }), ...(t && { N1旅組: t, N2旅組: t, N3旅組: t }),
  ...(s && { S1: s }),
});
const bundle = (id, name, images, price, contents, description, options) =>
  item(id, name, images, price, 550, contents, description, options);
// Enrollment purchase prices from the enrollment order form.
const enrollmentPrices = {
  np: 37680,
  tnp: 40800,
  'mix-one': 38200,
  'mix-three': 39240,
  's1-np': 37620,
  'c-np': 95520,
  'c-np-s1': 95240,
  'c-tnp': 103800,
  'c-tnp-s1': 100940,
};
const enrollmentBundle = (id, name, images, contents, description) =>
  bundle('join-' + id, name, images, enrollmentPrices[id], contents, description);
const enrollment = [
  enrollmentBundle('np', '入會｜NP 罐裝 6+1', cans, np, '入會自由配的 NP 6+1 搭配項。'),
  enrollmentBundle('tnp', '入會｜TNP 旅組 6+1', travel, tnp, '入會自由配的 6+1 搭配項。'),
  enrollmentBundle('mix-one', '入會｜6 組罐裝＋1 組旅組', [...cans, ...travel], mixed(6, 1), '入會自由配的 6+1 搭配項。'),
  enrollmentBundle('mix-three', '入會｜4 組罐裝＋3 組旅組', [...cans, ...travel], mixed(4, 3), '入會自由配的 6+1 搭配項。'),
  enrollmentBundle('s1-np', '入會｜S1 8+1＋NP 1 組', ['s1', ...cans], fixed(1, 0, 9), '入會 N.S. 系列，須搭配 NP 6+1。'),
  bundle('join-s23-s1', '入會｜S2×4＋S3×4＋S1×3', ['s2', 's3', 's1'], 38300, { S2: 4, S3: 4, S1: 3 }, 'S2 或 S3 擇一贈送。須搭配 NP 6+1。', { giftChoices: ['S2', 'S3'] }),
  bundle('join-s123', '入會｜S1 8+1＋S2＋S3', ['s1', 's2', 's3'], 39300, { S1: 9, S2: 1, S3: 1 }, '入會 N.S. 系列，須搭配 NP 6+1。'),
  bundle('join-s23-np', '入會｜S2×4＋S3×4＋NP 2 組', ['s2', 's3', ...cans], 38560, { ...fixed(2, 0, 0), S2: 4, S3: 4 }, 'S2 或 S3 擇一贈送。須搭配 NP 6+1。', { giftChoices: ['S2', 'S3'] }),
];
const member = [
  ['np', 'NP 罐裝 6+1', cans, 28920, np],
  ['tnp', 'TNP 旅組 6+1', travel, 31500, tnp],
  ['mix-one', '6 組罐裝＋1 組旅組', [...cans, ...travel], 29350, mixed(6, 1)],
  ['mix-three', '4 組罐裝＋3 組旅組', [...cans, ...travel], 30210, mixed(4, 3)],
  ['np-f2', 'NP 罐裝 7／10／4', cans, 29470, { N1: 7, N2: 10, N3: 4 }],
  ['np-f3', 'NP 罐裝 7／4／10', cans, 28370, { N1: 7, N2: 4, N3: 10 }],
  ['tnp-f2', 'TNP 旅組 7／10／4', travel, 32040, { N1旅組: 7, N2旅組: 10, N3旅組: 4 }],
  ['tnp-f3', 'TNP 旅組 7／4／10', travel, 30960, { N1旅組: 7, N2旅組: 4, N3旅組: 10 }],
].map(([id, name, images, price, contents]) => bundle(id, name, images, price, contents,
  '會員綜合營養配套，每套 550 PV。'));
const packPrices = [
  ['n1', 14340, 270, 7], ['n2', 9540, 210, 7], ['n3', 8340, 180, 7],
  ['n4', 13440, 240, 9], ['n5', 18000, 280, 9], ['oxygen', 11280, 150, 7],
  ['anti', 18300, 180, 7], ['s1', 28640, 680, 9],
  ['tn1', 15300, 270, 7], ['tn2', 10500, 210, 7], ['tn3', 9300, 180, 7],
  ['tn4', 14800, 240, 9], ['n5e', 18000, 280, 9],
];
const packs = packPrices.map(([image, price, pv, units]) => {
  const product = products.find(({ id }) => id === image);
  const pack = units === 7 ? '6+1' : '8+1';
  return item(image + '-pack', product.name + ' ' + pack, [image], price, pv, { [product.name]: units },
    `每套共 ${units} 件，已包含 1 件贈品。`);
});
packs.push(
  item('n4-mixed', 'N4 罐裝＋旅組', ['n4', 'tn4'], 14120, 240, { N4: 5, N4旅組: 4 }, '一般訂購單配套，每套共 5 罐及 4 盒。'),
  item('s23', 'S2／S3 任選 8+1', ['s2', 's3'], 19600, 480, {}, '每套共 9 件。選填每套的 S2 件數，其餘為 S3。', { s2Choice: true }),
);
const gifts = [
  item('gift-cans', 'C 方案贈品｜罐裝', cans, 0, 0, { ...fixed(1, 0, 0), N4: 1, N5: 1 }, '每份含 NP 罐裝 1 組、N4 1 罐及 N5 1 盒。', { giftOnly: true }),
  item('gift-travel', 'C 方案贈品｜旅組', travel, 0, 0, { ...fixed(0, 1, 0), N4旅組: 1, N5: 1 }, '每份含 TNP 旅組 1 組、N4 旅組 1 盒及 N5 1 盒。', { giftOnly: true }),
];
const fixedC = (join) => [
  ['np', 'NP 罐裝 18+3 再贈 1 組', cans, join ? enrollmentPrices['c-np'] : 86760, fixed(22, 0, 0), 1650],
  ['np-s1', 'NP 罐裝 12+2 再贈 1 組＋S1 8+1', [...cans, 's1'], join ? enrollmentPrices['c-np-s1'] : 86480, fixed(15, 0, 9), 1780],
  ['tnp', 'TNP 旅組 18+3 再贈 1 組', travel, join ? enrollmentPrices['c-tnp'] : 94500, fixed(0, 22, 0), 1650],
  ['tnp-s1', 'TNP 旅組 12+2 再贈 1 組＋S1 8+1', [...travel, 's1'], join ? enrollmentPrices['c-tnp-s1'] : 91640, fixed(0, 15, 9), 1780],
].map(([id, name, images, price, contents, pv]) => item('c-' + id, name, images, price, pv, contents,
  '依 C 方案訂購單列出整套價格及 PV。'));

function cRows(includeEnrollment) {
  return [...(includeEnrollment ? enrollment : []), ...member, ...fixedC(includeEnrollment), ...products, ...packs, ...gifts];
}

export const retailPrices = new Map(singles.filter((product) => product[4] != null)
  .map(([name, , , , price]) => [name, price]));

function freeRows(includeEnrollment) {
  const largeBundles = fixedC(includeEnrollment).filter(({ id }) => id === 'c-np' || id === 'c-tnp');
  return [...(includeEnrollment ? enrollment : []), ...member, ...largeBundles, ...products, ...packs];
}
const newMemberFree = freeRows(true);
const memberFree = freeRows(false);

export const plans = [
  {
    name: '新會員 C 方案',
    help: '第一顆球與第二顆球都可選入會配套與會員配套。',
    groups: [cRows(true), cRows(true)],
  },
  {
    name: '會員第一次買 C 方案',
    help: '第一顆球使用會員配套。第二顆球可選入會配套與會員配套。',
    groups: [cRows(false), cRows(true)],
  },
  {
    name: '會員 C 方案',
    help: '第一顆球與第二顆球都使用會員配套。',
    groups: [cRows(false), cRows(false)],
  },
  {
    name: '新會員 5000 PV 自由配',
    help: '使用新會員可選的入會配套、會員配套與單品，試算距離 5,000 PV 的差額。',
    groups: [newMemberFree, newMemberFree],
    target: 5000,
  },
  {
    name: '會員 5000 PV 自由配',
    help: '從零自行搭配單品與配套，試算累積 PV 與距離 5,000 PV 的差額。金額沿用目前的會員單品與配套試算價。',
    groups: [memberFree, memberFree],
    target: 5000,
  },
];
