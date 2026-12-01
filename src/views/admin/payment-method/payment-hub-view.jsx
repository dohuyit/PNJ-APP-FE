// src/views/admin/payment-method/payment-hub-view.jsx
// Sidebar "Thanh toán" — gộp Giao dịch TT + Hoá đơn ĐT.
// Phần cấu hình (PTTT / Ngân hàng / Trả góp) đã dời sang `payment-config-hub-view.jsx`.

'use client';

import { useState } from 'react';

import { Box } from '@mui/material';
import PaidOutlined from '@mui/icons-material/PaidOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';

import { adminPaths } from 'src/routes/paths';

import { DashboardContent } from 'src/layouts/dashboard';
import { HubTabs } from 'src/views/admin/_shared/hub-tabs';
import { EInvoiceListView } from 'src/views/admin/e-invoice/e-invoice-list-view';
import { PaymentTransactionListView } from 'src/views/admin/payment-transaction/payment-transaction-list-view';

import { PageHeader } from 'src/components/common/page-header';

import { mockEInvoices, mockPaymentTransactions } from 'src/mock-data';

const txList  = mockPaymentTransactions;
const invList = mockEInvoices;

const TABS = [
  { value: 'transactions', label: 'Giao dịch thanh toán', Icon: PaidOutlined,        count: txList.length,  subtitle: 'Nhật ký giao dịch · reconcile, refund, chargeback' },
  { value: 'einvoice',     label: 'Hoá đơn điện tử',    Icon: ReceiptLongOutlined,  count: invList.length, subtitle: 'E-invoice phát hành theo đơn · xuất PDF, gửi khách' },
];

export function PaymentHubView({ defaultTab = 'transactions' }) {
  const [tab, setTab] = useState(defaultTab);
  const active = TABS.find((t) => t.value === tab) ?? TABS[0];
  return (
    <DashboardContent disablePadding>
      <PageHeader
        title={active.label}
        subtitle={active.subtitle}
        breadcrumbs={[
          { label: 'PNJ Admin', href: adminPaths.dashboard },
          { label: 'Vận hành' },
          { label: active.label },
        ]}
      />
      <HubTabs value={tab} onChange={setTab} tabs={TABS} />
      <Box sx={{ bgcolor: 'background.paper', overflow: 'hidden' }}>
        {tab === 'transactions' && <PaymentTransactionListView embedded />}
        {tab === 'einvoice'     && <EInvoiceListView embedded />}
      </Box>
    </DashboardContent>
  );
}
