import { mockStores } from './stores';
import { mockVariants } from './variants';
// src/mock-data/orders.js
// 25 đơn hàng — shape giàu để khớp với admin order views (buyer/amounts/payment/fulfillment nested).
import { mockCustomers } from './customers';

const STATUSES = ['pending', 'confirmed', 'processing', 'shipping', 'delivered', 'canceled'];
const PAYMENTS = ['cod', 'vnpay', 'momo', 'zalopay', 'card_intl'];
const CHANNELS = ['web', 'store_order', 'hotline'];
const FULFILL_METHODS = ['delivery', 'pickup'];

const STATUS_LABEL = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  processing: 'Đang chuẩn bị',
  shipping: 'Đang giao',
  delivered: 'Đã giao',
  canceled: 'Đã huỷ',
};

export const mockOrders = [];

for (let i = 0; i < 25; i += 1) {
  const customer = mockCustomers[i % mockCustomers.length];
  const itemsCount = 1 + (i % 3);
  const items = Array.from({ length: itemsCount }, (_, j) => {
    const variant = mockVariants[(i * 3 + j) % mockVariants.length];
    return {
      variant_id: variant._id,
      sku: variant.sku,
      product_name: variant.product_name ?? variant.name ?? `SP ${variant.sku}`,
      qty: 1 + (j % 2),
      price: variant.price,
      total: (1 + (j % 2)) * variant.price,
    };
  });

  const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
  const discount = i % 4 === 0 ? 200_000 : 0;
  const shipping_fee = 30_000;
  const vat = Math.round(subtotal * 0.08);
  const grand_total = subtotal + shipping_fee + vat - discount;

  const status = STATUSES[i % STATUSES.length];
  const store = mockStores[i % mockStores.length];
  const fulfillMethod = FULFILL_METHODS[i % FULFILL_METHODS.length];
  const createdAt = new Date(Date.now() - i * 1000 * 60 * 60 * 12).toISOString();

  const paymentStatus =
    status === 'delivered' || status === 'confirmed' ? 'paid'
      : status === 'canceled' ? 'refunded'
      : 'pending';

  // Status history: chronological trail up to current status
  const statusChain = ['pending', 'confirmed', 'processing', 'shipping', 'delivered'];
  const statusIdx = statusChain.indexOf(status);
  const historyBase = statusIdx >= 0 ? statusChain.slice(0, statusIdx + 1) : [status];
  const status_history = historyBase.map((s, k) => ({
    status: s,
    label: STATUS_LABEL[s] ?? s,
    at: new Date(Date.now() - (i * 12 - k * 2) * 3600_000).toISOString(),
    actor: k === 0 ? 'system' : 'admin',
  }));

  // Enrich items với cert/engraving/warranty/gold-lock/gifts
  items.forEach((it, j) => {
    const itemIdx = i * 3 + j;
    it.cert_no = itemIdx % 2 === 0 ? `GIA-${String(2000000 + itemIdx).padStart(10, '0')}` : null;
    it.engraving = itemIdx % 3 === 0
      ? { text: ['AN ♥ 2027', 'FOREVER', 'M & L'][itemIdx % 3], font: 'Script' }
      : null;
    it.warranty_type = itemIdx % 4 === 0 ? 'lifetime' : '12m';
    it.gold_price_locked = itemIdx % 2 === 1 ? 8_900_000 + (itemIdx % 5) * 50_000 : null;
    it.gifts = itemIdx % 5 === 0 ? [{ name: 'Hộp quà đỏ' }, { name: 'Thiệp chúc mừng' }] : [];
  });

  const sla_deadline = new Date(new Date(createdAt).getTime() + 48 * 3600_000).toISOString();
  const ltv_at_order = (i + 1) * 12_500_000;
  const tracking_events = statusIdx >= 2
    ? Array.from({ length: Math.min(statusIdx, 4) }, (_, k) => ({
        at: new Date(Date.now() - (i * 12 - k * 3) * 3600_000).toISOString(),
        location: ['Kho TTSG', 'Hub Q.1', 'Shipper nhận', 'Đang giao'][k] ?? 'Vận chuyển',
        note: ['Đã xuất kho', 'Đến hub trung chuyển', 'Shipper lấy hàng', 'Trên đường giao'][k] ?? '',
      }))
    : [];

  // Ghi chú khách khi đặt hàng
  const customerNotes = [
    'Giao sau 18:00, vui lòng gọi trước 10 phút.',
    'Gói quà sinh nhật, kèm thiệp chúc.',
    'Khắc chữ đúng theo yêu cầu đã trao đổi qua Zalo.',
    'Cho xem hàng khi giao.',
    '',
  ];
  const customer_note = customerNotes[i % customerNotes.length];

  // Nhân sự phụ trách đơn
  const assignees = [
    { name: 'Trần Mỹ Linh',  branch: 'CN Nguyễn Thị Minh Khai' },
    { name: 'Lê Thu Hiền',   branch: 'CN Phan Đăng Lưu' },
    { name: 'Phạm Văn Nam',  branch: 'CN Hai Bà Trưng' },
    { name: 'Nguyễn Hoàng',  branch: 'CN 3 Tháng 2' },
  ];
  const assigned_to = assignees[i % assignees.length];
  const created_by  = { name: 'Tổng đài · Hotline', branch: 'Trung tâm hỗ trợ' };

  // VAT breakdown (giả lập — 8% hoặc 10% tuỳ loại hàng)
  const vat_breakdown = [
    { rate: 8,  amount: Math.round(subtotal * 0.08) },
  ];

  // Xuất hoá đơn VAT (nếu khách yêu cầu)
  const invoice_info = i % 3 === 0 ? {
    company_name: 'Công ty TNHH ABC',
    tax_code:     `0${100000000 + i * 7}`,
    address:      '12 Lê Lợi, Quận 1, TP.HCM',
    email:        'ketoan@abc.vn',
  } : null;

  // Bằng chứng giao hàng (chỉ có khi đã giao)
  const delivery_proof = (status === 'delivered' || status === 'completed') ? {
    photo_url: `/assets/mock/delivery-${(i % 5) + 1}.jpg`,
    signature_url: null,
    received_at: new Date(Date.now() - (i * 12 - 10) * 3600_000).toISOString(),
    received_by: ['Khách hàng ký nhận', 'Người thân nhận hộ', 'Lễ tân toà nhà', 'Bảo vệ ký nhận'][i % 4],
  } : null;

  // Mức ưu tiên (VIP khách tier cao / express)
  const priority = i % 7 === 0 ? 'vip' : i % 11 === 0 ? 'urgent' : 'normal';

  mockOrders.push({
    _id: `order-${String(1000 + i).padStart(4, '0')}`,
    id: `order-${String(1000 + i).padStart(4, '0')}`,
    order_no: `DH${String(1000 + i).padStart(6, '0')}`,
    // Giữ `code` để chỗ nào dùng tên cũ không vỡ
    code: `DH${String(1000 + i).padStart(6, '0')}`,
    status,
    channel: CHANNELS[i % CHANNELS.length],
    created_at: createdAt,
    customer_id: customer._id,

    buyer: {
      full_name: customer.name,
      phone: customer.phone,
      email: customer.email ?? (i % 3 === 0 ? `${customer.name?.toLowerCase?.().replace(/\s+/g, '.')}@pnj.local` : null),
    },

    items,
    items_count: itemsCount,
    item_count: itemsCount,
    first_item: items[0],

    amounts: {
      subtotal,
      discount,
      shipping_fee,
      vat,
      grand_total,
    },

    payment: {
      method_code: PAYMENTS[i % PAYMENTS.length],
      status: paymentStatus,
    },

    fulfillment: {
      method: fulfillMethod,
      express_3h: i % 5 === 0,
      pickup_store_snapshot: fulfillMethod === 'pickup'
        ? { id: store._id, name: store.name }
        : null,
      shipping_address: fulfillMethod === 'delivery' ? {
        street: `${100 + i} Nguyễn Trãi`,
        ward_name: 'Phường Bến Thành',
        district_name: 'Quận 1',
        province_name: 'TP.HCM',
      } : null,
      source_store_id: store._id,
      source_store_name: store.name,
      tracking_vendor: fulfillMethod === 'delivery' ? ['GHN', 'GHTK', 'Viettel Post'][i % 3] : null,
      tracking_no: fulfillMethod === 'delivery' ? `TRK${String(i).padStart(6, '0')}` : null,
      tracking_events,
    },

    sla_deadline,
    ltv_at_order,
    customer_note,
    assigned_to,
    created_by,
    vat_breakdown,
    invoice_info,
    delivery_proof,
    priority,

    promotions_applied: discount > 0 ? [{
      code: `SALE${i}`,
      name: `Ưu đãi ${i % 10 + 1}`,
      amount: discount,
    }] : [],

    status_history,

    ecard: {
      enabled: i % 7 === 0,
      recipient_phone: i % 7 === 0 ? customer.phone : '',
      message: i % 7 === 0 ? 'Chúc mừng sinh nhật!' : '',
    },

    promo_code: discount > 0 ? `SALE${i}` : null,

    // Legacy flat fields — một số view/hook cũ vẫn tham chiếu.
    customer_name: customer.name,
    customer_phone: customer.phone,
    store_id: store._id,
    store_name: store.name,
    subtotal,
    shipping_fee,
    discount,
    total: grand_total,
    payment_method: PAYMENTS[i % PAYMENTS.length],
    payment_status: paymentStatus,
  });
}
