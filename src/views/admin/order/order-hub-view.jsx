// src/views/admin/order/order-hub-view.jsx — Hub wrap 3 tab: Đơn hàng + Giao dịch + Hoá đơn ĐT.

'use client';

import { useState } from 'react';

import { Box } from '@mui/material';
import PaidOutlined from '@mui/icons-material/PaidOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import ShoppingCartOutlined from '@mui/icons-material/ShoppingCartOutlined';

import { adminPaths } from 'src/routes/paths';

import { DashboardContent } from 'src/layouts/dashboard';
import { HubTabs } from 'src/views/admin/_shared/hub-tabs';
import { EInvoiceListView } from 'src/views/admin/e-invoice/e-invoice-list-view';
import { PaymentTransactionListView } from 'src/views/admin/payment-transaction/payment-transaction-list-view';

import { PageHeader } from 'src/components/common/page-header';

import { OrderListView } from './order-list-view';
import { mockOrders, mockEInvoices, mockPaymentTransactions } from 'src/mock-data';

const ordersList = mockOrders;
const txList     = mockPaymentTransactions;
const invList    = mockEInvoices;

const TABS = [
  { value: 'orders',       label: 'Đơn hàng',           Icon: ShoppingCartOutlined, count: ordersList.length, subtitle: 'Quản lý đơn hàng · trạng thái, in phiếu, xuất hoá đơn' },
  { value: 'transactions', label: 'Giao dịch thanh toán', Icon: PaidOutlined,        count: txList.length,      subtitle: 'Nhật ký thanh toán · reconcile, hoàn tiền, chargeback' },
  { value: 'einvoice',     label: 'Hoá đơn điện tử',    Icon: ReceiptLongOutlined,  count: invList.length,     subtitle: 'E-invoice · xuất PDF, gửi email khách hàng' },
];

export function OrderHubView({ defaultTab = 'orders' }) {
  const [tab, setTab] = useState(defaultTab);
  const active = TABS.find((t) => t.value === tab) ?? TABS[0];
  return (
    <DashboardContent disablePadding>
      <PageHeader
        title={active.label}
        subtitle={active.subtitle}
        breadcrumbs={[
          { label: 'PNJ Admin', href: adminPaths.dashboard },
          { label: 'Bán hàng' },
          { label: active.label },
        ]}
      />
      <HubTabs value={tab} onChange={setTab} tabs={TABS} />
      <Box sx={{ bgcolor: 'background.paper', overflow: 'hidden' }}>
        {tab === 'orders'       && <OrderListView embedded />}
        {tab === 'transactions' && <PaymentTransactionListView embedded />}
        {tab === 'einvoice'     && <EInvoiceListView embedded />}
      </Box>
    </DashboardContent>
  );
}
