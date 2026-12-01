// src/mock-data/gold-prices.js

const NOW = Date.now();
const DAY = 86_400_000;

export const GOLD_TYPE_IDS = {
  K24: 'gt-24k', K18: 'gt-18k', K14: 'gt-14k', K10: 'gt-10k', SJC: 'gt-sjc', PNJ999: 'gt-pnj999',
};

export const mockGoldTypes = [
  { _id: GOLD_TYPE_IDS.K24,    id: GOLD_TYPE_IDS.K24,    code: '24K',     name: 'Vàng 24K (9999)',    karat_label: '9999', purity: 99.99, color: '#D97706', status: 'active', note: 'Vàng miếng cao cấp' },
  { _id: GOLD_TYPE_IDS.K18,    id: GOLD_TYPE_IDS.K18,    code: '18K',     name: 'Vàng 18K (750)',     karat_label: '750',  purity: 75.00, color: '#EAB308', status: 'active', note: 'Trang sức phổ biến' },
  { _id: GOLD_TYPE_IDS.K14,    id: GOLD_TYPE_IDS.K14,    code: '14K',     name: 'Vàng 14K (585)',     karat_label: '585',  purity: 58.50, color: '#CA8A04', status: 'active', note: 'Trang sức tiết kiệm' },
  { _id: GOLD_TYPE_IDS.K10,    id: GOLD_TYPE_IDS.K10,    code: '10K',     name: 'Vàng 10K (417)',     karat_label: '417',  purity: 41.70, color: '#A16207', status: 'active', note: 'Trang sức phổ thông' },
  { _id: GOLD_TYPE_IDS.SJC,    id: GOLD_TYPE_IDS.SJC,    code: 'SJC',     name: 'Vàng miếng SJC',     karat_label: 'SJC',  purity: 99.99, color: '#C2410C', status: 'active', note: 'Chuẩn SJC' },
  { _id: GOLD_TYPE_IDS.PNJ999, id: GOLD_TYPE_IDS.PNJ999, code: 'PNJ-999', name: 'Vàng miếng PNJ-999', karat_label: '999',  purity: 99.90, color: '#B45309', status: 'active', note: 'Chuẩn PNJ' },
];

const BASE_BUY = {
  '24K': 7_500_000, '18K': 5_625_000, '14K': 4_388_000, '10K': 3_128_000, 'SJC': 7_550_000, 'PNJ-999': 7_490_000,
};

// Current snapshot — one row per gold type.
export const mockGoldPrices = mockGoldTypes.map((t, i) => {
  const buy = BASE_BUY[t.code];
  const spread = Math.round(buy * 0.011);
  const changePct = [1.2, -0.8, 0.3, -0.5, 1.6, 0.4][i % 6];
  return {
    _id: `gp-${t.code.toLowerCase()}`,
    id: `gp-${t.code.toLowerCase()}`,
    gold_type_id: t.id,
    gold_type_code: t.code,
    gold_type_name: t.name,
    karat_label: t.karat_label,
    buy,
    sell: buy + spread,
    buy_price: buy,
    sell_price: buy + spread,
    change_pct: changePct,
    region: 'HCM',
    source: 'PNJ',
    status: 'active',
    updated_at: new Date(NOW).toISOString(),
    date: new Date(NOW).toISOString(),
  };
});

// 30-day history across all gold types — used by chart.
export const mockGoldPriceHistory = mockGoldTypes.flatMap((t) => {
  const base = BASE_BUY[t.code];
  return Array.from({ length: 30 }, (_, d) => {
    const drift = Math.sin((d + t.purity) / 5) * (base * 0.01);
    const buy = Math.round(base + drift - d * 1500);
    const sell = buy + Math.round(base * 0.011);
    const iso = new Date(NOW - (29 - d) * DAY).toISOString();
    return {
      _id: `gph-${t.code}-${d}`,
      gold_type_code: t.code,
      ts: iso,
      date: iso,
      buy,
      sell,
      buy_price: buy,
      sell_price: sell,
    };
  });
});

export const mockGoldPriceRegions = [
  { _id: 'gr-hcm', id: 'gr-hcm', code: 'HCM', name: 'TP. Hồ Chí Minh', buy_adjust: 0,      sell_adjust: 0,      status: 'active' },
  { _id: 'gr-hn',  id: 'gr-hn',  code: 'HN',  name: 'Hà Nội',          buy_adjust: 20_000, sell_adjust: 20_000, status: 'active' },
  { _id: 'gr-dn',  id: 'gr-dn',  code: 'DN',  name: 'Đà Nẵng',         buy_adjust: 10_000, sell_adjust: 10_000, status: 'active' },
  { _id: 'gr-ct',  id: 'gr-ct',  code: 'CT',  name: 'Cần Thơ',         buy_adjust: 5_000,  sell_adjust: 5_000,  status: 'active' },
  { _id: 'gr-hp',  id: 'gr-hp',  code: 'HP',  name: 'Hải Phòng',       buy_adjust: 15_000, sell_adjust: 15_000, status: 'active' },
  { _id: 'gr-nat', id: 'gr-nat', code: 'NAT', name: 'Giá quốc gia',    buy_adjust: 0,      sell_adjust: 0,      status: 'active' },
];
