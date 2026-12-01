// src/mock-data/e-invoices.js
// Hoá đơn điện tử — link order_id.

import { mockOrders } from './orders';

const STATUS_CYCLE = ['issued', 'pending', 'cancelled'];

export const mockEInvoices = mockOrders
  .filter((o) => o.status === 'delivered' || o.status === 'confirmed')
  .map((o, i) => {
    const serial = 'C25TAA';
    const number = String(100000 + i).padStart(8, '0');
    const taxCode = i % 5 === 0 ? `0${Math.floor(Math.random() * 1e9)}` : null;
    return {
      _id: `einv-${String(i + 1).padStart(5, '0')}`,
      id: `einv-${String(i + 1).padStart(5, '0')}`,
      code: `HDPNJ${String(100000 + i).padStart(7, '0')}`,
      serial,
      number,
      invoice_no: `${serial}-${number}`,
      order_id: o._id,
      order_no: o.order_no,
      customer_id: o.customer_id,
      customer: o.buyer.full_name,
      buyer_name: o.buyer.full_name,
      mst: taxCode,
      tax_code: taxCode,
      subtotal: o.subtotal,
      amount_before_vat: o.subtotal,
      vat_rate: 10,
      vat_amount: Math.round(o.subtotal * 0.1),
      amount_total: o.grand_total,
      total: o.grand_total,
      status: STATUS_CYCLE[i % STATUS_CYCLE.length],
      issued_at: new Date(new Date(o.created_at).getTime() + 1 * 3600_000).toISOString(),
      sent_at: new Date(new Date(o.created_at).getTime() + 2 * 3600_000).toISOString(),
      pdf_url: '',
      xml_url: '',
    };
  });
