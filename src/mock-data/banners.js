// src/mock-data/banners.js
// Banner storefront — full field: KPIs, A/B test, device split, schedule, link target, tags.

import { PROMOTION_IDS } from './promotions';
import { COLLECTION_IDS, CATEGORY_IDS } from './ids';

const day = (n) => new Date(Date.now() + n * 86_400_000).toISOString();

const AUTHORS = [
  'Trần Thị Mai Anh',
  'Ngô Phương Linh',
  'Lưu Khả Ngân',
  'Hoàng Minh Khôi',
  'Phạm Quỳnh Trang',
];

export const BANNER_IDS = {
  B1: 'ban-hero-tet',     B2: 'ban-hero-val',      B3: 'ban-hero-wed',
  B4: 'ban-strip-ship',   B5: 'ban-hero-83',       B6: 'ban-cat-ring',
  B7: 'ban-popup-gift',   B8: 'ban-strip-gold',    B9: 'ban-promo-diamond',
  B10:'ban-mobile-flash', B11:'ban-cat-watch',     B12:'ban-megamenu-wed',
};

/**
 * Shape — tương thích cả list-view (name) lẫn gallery (title = alias name).
 * Metrics realistic: CTR 2-8%, conversion 0.3-3%, revenue tính theo click × AOV.
 */
const RAW = [
  {
    ids: ['B1', 'HERO_TET',    'Hero · Tết 2026 — Khai xuân vạn lộc'],
    subtitle: 'Tân xuân thịnh vượng · Giảm đến 30% toàn hệ thống',
    tags: ['tet-2026', 'hero', 'campaign'],
    position: 'home_hero',   device: 'both',    status: 'active',
    link_type: 'promotion',  link_id: PROMOTION_IDS.P1, link_url: '/khuyen-mai/tet-2026',
    priority: 10,            start: -14, end: 14,
    desktop_dims: '1920×640', mobile_dims: '750×844',
    impressions: 482_300, clicks: 31_420, conversion_count: 2_180, revenue: 1_870_000_000,
    ab_variant: 'A', ab_weight: 50,
    trend_impression: 12.4, trend_click: 18.6,
    author: AUTHORS[0],
  },
  {
    ids: ['B2', 'HERO_VAL',    'Hero · Valentine — Khúc ca yêu thương'],
    subtitle: 'BST Only You · Giảm thêm 15% khi mua đôi',
    tags: ['valentine', 'hero', 'couple'],
    position: 'home_hero',   device: 'both',    status: 'active',
    link_type: 'collection', link_id: COLLECTION_IDS.VALENTINE, link_url: '/bo-suu-tap/valentine',
    priority: 9,             start: -7,  end: 20,
    desktop_dims: '1920×640', mobile_dims: '750×844',
    impressions: 291_050, clicks: 18_920, conversion_count: 1_240, revenue: 980_500_000,
    ab_variant: 'B', ab_weight: 50,
    trend_impression: 8.1, trend_click: -2.3,
    author: AUTHORS[1],
  },
  {
    ids: ['B3', 'HERO_WED',    'Hero · Mùa cưới — Lá Ngọc Cành Vàng'],
    subtitle: 'Nhẫn cưới PNJ · Trả góp 0% · Khắc chữ miễn phí',
    tags: ['wedding', 'hero', 'evergreen'],
    position: 'home_hero',   device: 'both',    status: 'active',
    link_type: 'collection', link_id: COLLECTION_IDS.WEDDING, link_url: '/cuoi-hoi',
    priority: 8,             start: -30, end: 60,
    desktop_dims: '1920×640', mobile_dims: '750×844',
    impressions: 563_200, clicks: 46_210, conversion_count: 3_150, revenue: 3_240_000_000,
    ab_variant: null, ab_weight: null,
    trend_impression: 4.8, trend_click: 6.2,
    author: AUTHORS[0],
  },
  {
    ids: ['B4', 'STRIP_SHIP',  'Strip · Miễn phí giao hàng toàn quốc'],
    subtitle: 'Đơn từ 500.000₫ · PNJ Fast giao 3H nội thành',
    tags: ['service', 'strip', 'evergreen'],
    position: 'home_strip',  device: 'both',    status: 'active',
    link_type: 'static',     link_id: null,     link_url: '/dich-vu/giao-nhanh',
    priority: 5,             start: -180, end: 365,
    desktop_dims: '1920×72', mobile_dims: '750×120',
    impressions: 3_201_540, clicks: 124_180, conversion_count: 8_420, revenue: 6_120_000_000,
    ab_variant: null, ab_weight: null,
    trend_impression: 1.2, trend_click: 0.4,
    author: AUTHORS[3],
  },
  {
    ids: ['B5', 'HERO_83',     'Hero · 8/3 — Phụ nữ rực rỡ'],
    subtitle: 'Giảm 20% · Khắc chữ tri ân mẹ, vợ, chị em',
    tags: ['83', 'hero', 'scheduled'],
    position: 'home_hero',   device: 'both',    status: 'scheduled',
    link_type: 'promotion',  link_id: PROMOTION_IDS.P3, link_url: '/khuyen-mai/8-3-2026',
    priority: 8,             start: 10, end: 25,
    desktop_dims: '1920×640', mobile_dims: '750×844',
    impressions: 0, clicks: 0, conversion_count: 0, revenue: 0,
    ab_variant: null, ab_weight: null,
    trend_impression: 0, trend_click: 0,
    author: AUTHORS[1],
  },
  {
    ids: ['B6', 'CAT_RING',    'Category · Nhẫn — Dành riêng cho bạn'],
    subtitle: 'Hơn 850 mẫu nhẫn nữ · Cập nhật xu hướng 2026',
    tags: ['category', 'nhan', 'evergreen'],
    position: 'category_top', device: 'both',   status: 'active',
    link_type: 'category',   link_id: CATEGORY_IDS.NHAN, link_url: '/nhan',
    priority: 3,             start: -180, end: 365,
    desktop_dims: '1600×400', mobile_dims: '750×560',
    impressions: 182_480, clicks: 9_210, conversion_count: 540, revenue: 410_600_000,
    ab_variant: null, ab_weight: null,
    trend_impression: -3.1, trend_click: -5.6,
    author: AUTHORS[4],
  },
  {
    ids: ['B7', 'POPUP_GIFT',  'Popup · Tặng thẻ quà 500K'],
    subtitle: 'Đăng ký tài khoản mới · Nhận ngay thẻ quà PNJ',
    tags: ['popup', 'gift', 'signup'],
    position: 'popup',        device: 'desktop', status: 'active',
    link_type: 'static',     link_id: null,     link_url: '/the-qua-pnj',
    priority: 2,             start: -30, end: 30,
    desktop_dims: '600×450', mobile_dims: null,
    impressions: 84_020, clicks: 4_210, conversion_count: 318, revenue: 158_400_000,
    ab_variant: 'A', ab_weight: 50,
    trend_impression: -8.2, trend_click: -11.4,
    author: AUTHORS[2],
  },
  {
    ids: ['B8', 'STRIP_GOLD',  'Strip · Ngày vàng — Mua lại giá cao'],
    subtitle: 'Mua lại vàng PNJ giá niêm yết · Chỉ hôm nay',
    tags: ['gold', 'strip', 'buyback'],
    position: 'home_strip',  device: 'both',    status: 'active',
    link_type: 'promotion',  link_id: PROMOTION_IDS.P6, link_url: '/dich-vu/mua-lai',
    priority: 7,             start: -3, end: 1,
    desktop_dims: '1920×72', mobile_dims: '750×120',
    impressions: 123_040, clicks: 15_420, conversion_count: 862, revenue: 892_300_000,
    ab_variant: null, ab_weight: null,
    trend_impression: 22.8, trend_click: 31.2,
    author: AUTHORS[3],
  },
  {
    ids: ['B9', 'PROMO_DIAMOND','Promo page · Kim cương Signature'],
    subtitle: 'Chứng nhận GIA · Trả góp 0% lên đến 24 tháng',
    tags: ['diamond', 'promo-page', 'signature'],
    position: 'promo_page',  device: 'both',    status: 'active',
    link_type: 'collection', link_id: COLLECTION_IDS.TET_2026, link_url: '/kim-cuong',
    priority: 6,             start: -60, end: 90,
    desktop_dims: '1600×720', mobile_dims: '750×1100',
    impressions: 92_300, clicks: 7_240, conversion_count: 182, revenue: 2_460_000_000,
    ab_variant: null, ab_weight: null,
    trend_impression: 5.4, trend_click: 9.7,
    author: AUTHORS[0],
  },
  {
    ids: ['B10','MOB_FLASH',   'Mobile hero · Flash sale 3 giờ'],
    subtitle: 'Nhẫn nữ dưới 5 triệu · 20h-23h hôm nay',
    tags: ['mobile', 'flash', 'urgent'],
    position: 'mobile_hero', device: 'mobile',  status: 'active',
    link_type: 'promotion',  link_id: PROMOTION_IDS.P7, link_url: '/khuyen-mai/flash-nhan',
    priority: 9,             start: 0, end: 1,
    desktop_dims: null, mobile_dims: '750×1200',
    impressions: 48_120, clicks: 6_920, conversion_count: 412, revenue: 318_500_000,
    ab_variant: 'B', ab_weight: 50,
    trend_impression: 48.2, trend_click: 62.1,
    author: AUTHORS[1],
  },
  {
    ids: ['B11','CAT_WATCH',   'Category · Đồng hồ — Phong cách doanh nhân'],
    subtitle: 'BST Longines, Tissot, Seiko · Bảo hành chính hãng',
    tags: ['category', 'watch', 'evergreen'],
    position: 'category_top', device: 'both',   status: 'inactive',
    link_type: 'category',   link_id: null,     link_url: '/dong-ho',
    priority: 2,             start: -200, end: -10,
    desktop_dims: '1600×400', mobile_dims: '750×560',
    impressions: 112_320, clicks: 3_480, conversion_count: 92, revenue: 128_600_000,
    ab_variant: null, ab_weight: null,
    trend_impression: -18.4, trend_click: -24.2,
    author: AUTHORS[4],
  },
  {
    ids: ['B12','MEGA_WED',    'Mega menu · Trang sức cưới'],
    subtitle: 'Hover Nữ → Trang sức cưới · Banner phải',
    tags: ['mega-menu', 'wedding'],
    position: 'mega_menu',   device: 'desktop', status: 'draft',
    link_type: 'collection', link_id: COLLECTION_IDS.WEDDING, link_url: '/cuoi-hoi',
    priority: 4,             start: null, end: null,
    desktop_dims: '480×320', mobile_dims: null,
    impressions: 0, clicks: 0, conversion_count: 0, revenue: 0,
    ab_variant: null, ab_weight: null,
    trend_impression: 0, trend_click: 0,
    author: AUTHORS[2],
  },
];

function deriveCTR(impressions, clicks) {
  if (!impressions) return 0;
  return Number(((clicks / impressions) * 100).toFixed(2));
}

function deriveConvRate(clicks, conversions) {
  if (!clicks) return 0;
  return Number(((conversions / clicks) * 100).toFixed(2));
}

export const mockBanners = RAW.map((r) => {
  const [key, code, title] = r.ids;
  const _id = BANNER_IDS[key];
  return {
    _id, id: _id, code,
    name: title,
    title,
    subtitle: r.subtitle,
    tags: r.tags,
    position: r.position,
    status: r.status,
    device: r.device,
    priority: r.priority,
    image: '',
    image_desktop: '',
    image_mobile: '',
    image_desktop_dims: r.desktop_dims,
    image_mobile_dims: r.mobile_dims,
    link_type: r.link_type,
    link_id: r.link_id,
    link_url: r.link_url,
    start_at: r.start === null ? null : day(r.start),
    end_at:   r.end   === null ? null : day(r.end),
    impressions: r.impressions,
    clicks: r.clicks,
    impression_count: r.impressions, // alias cho view cũ
    click_count: r.clicks,            // alias cho view cũ
    ctr: deriveCTR(r.impressions, r.clicks),
    conversion_count: r.conversion_count,
    conversion_rate: deriveConvRate(r.clicks, r.conversion_count),
    revenue_attributed: r.revenue,
    ab_variant: r.ab_variant,
    ab_weight: r.ab_weight,
    trend_impression: r.trend_impression,
    trend_click: r.trend_click,
    updated_by: r.author,
    updated_at: day(Math.floor(-Math.random() * 10)),
  };
});
