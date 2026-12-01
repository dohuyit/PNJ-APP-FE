// src/mock-data/payment-methods.js
// Phương thức thanh toán cho storefront + POS.

export const PAYMENT_METHOD_IDS = {
  COD:      'pm-cod',
  VNPAY:    'pm-vnpay',
  MOMO:     'pm-momo',
  ZALOPAY:  'pm-zalopay',
  CARD_INTL:'pm-card-intl',
  BANK_QR:  'pm-bank-qr',
  INSTALL:  'pm-installment',
  STORE_CASH:'pm-store-cash',
};

export const mockPaymentMethods = [
  { _id: PAYMENT_METHOD_IDS.COD,       id: PAYMENT_METHOD_IDS.COD,       code: 'cod',        name: 'Thanh toán khi nhận hàng', gateway: 'manual',  icon: 'solar:box-linear',             fee_percent: 0,    max_amount: 20_000_000,  sort: 10, status: 'active', scope: ['web','app'] },
  { _id: PAYMENT_METHOD_IDS.VNPAY,     id: PAYMENT_METHOD_IDS.VNPAY,     code: 'vnpay',      name: 'Cổng VNPay',               gateway: 'vnpay',   icon: 'solar:card-linear',            fee_percent: 1.2,  max_amount: 200_000_000, sort: 20, status: 'active', scope: ['web','app'] },
  { _id: PAYMENT_METHOD_IDS.MOMO,      id: PAYMENT_METHOD_IDS.MOMO,      code: 'momo',       name: 'MoMo ví điện tử',          gateway: 'momo',    icon: 'solar:wallet-money-linear',    fee_percent: 1.5,  max_amount: 50_000_000,  sort: 30, status: 'active', scope: ['web','app'] },
  { _id: PAYMENT_METHOD_IDS.ZALOPAY,   id: PAYMENT_METHOD_IDS.ZALOPAY,   code: 'zalopay',    name: 'ZaloPay',                  gateway: 'zalopay', icon: 'solar:wallet-linear',          fee_percent: 1.5,  max_amount: 50_000_000,  sort: 40, status: 'active', scope: ['web','app'] },
  { _id: PAYMENT_METHOD_IDS.CARD_INTL, id: PAYMENT_METHOD_IDS.CARD_INTL, code: 'card_intl',  name: 'Thẻ quốc tế (Visa/Master)',gateway: 'onepay',  icon: 'solar:card-send-linear',       fee_percent: 2.5,  max_amount: 500_000_000, sort: 50, status: 'active', scope: ['web','app'] },
  { _id: PAYMENT_METHOD_IDS.BANK_QR,   id: PAYMENT_METHOD_IDS.BANK_QR,   code: 'bank_qr',    name: 'QR ngân hàng',             gateway: 'manual',  icon: 'solar:qr-code-linear',         fee_percent: 0.8,  max_amount: 500_000_000, sort: 60, status: 'active', scope: ['web','store'] },
  { _id: PAYMENT_METHOD_IDS.INSTALL,   id: PAYMENT_METHOD_IDS.INSTALL,   code: 'installment',name: 'Trả góp 0%',               gateway: 'payoo',   icon: 'solar:dollar-linear',          fee_percent: 0,    max_amount: 300_000_000, sort: 70, status: 'active', scope: ['web','store'] },
  { _id: PAYMENT_METHOD_IDS.STORE_CASH,id: PAYMENT_METHOD_IDS.STORE_CASH,code: 'store_cash', name: 'Tiền mặt tại cửa hàng',    gateway: 'manual',  icon: 'solar:money-bag-linear',       fee_percent: 0,    max_amount: 0,           sort: 80, status: 'active', scope: ['store'] },
];
