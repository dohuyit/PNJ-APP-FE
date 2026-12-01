// src/views/admin/payment-method/payment-config-hub-view.jsx
// Cấu hình thanh toán — Phương thức + Ngân hàng + Gói trả góp (3 tab).

'use client';

import { useState } from 'react';

import { Box } from '@mui/material';
import EventOutlined from '@mui/icons-material/EventOutlined';
import CreditCardOutlined from '@mui/icons-material/CreditCardOutlined';
import AccountBalanceOutlined from '@mui/icons-material/AccountBalanceOutlined';

import { adminPaths } from 'src/routes/paths';

import { DashboardContent } from 'src/layouts/dashboard';
import { HubTabs } from 'src/views/admin/_shared/hub-tabs';
import { BankListView } from 'src/views/admin/bank/bank-list-view';
import { InstallmentPlanListView } from 'src/views/admin/installment-plan/installment-plan-list-view';

import { PageHeader } from 'src/components/common/page-header';

import { PaymentMethodListView } from './payment-method-list-view';
import { mockInstallmentPlans, mockBanks, mockPaymentMethods } from 'src/mock-data';

const methodsList = mockPaymentMethods;
const banksList   = mockBanks;
const plansList   = mockInstallmentPlans;

const TABS = [
  { value: 'methods',     label: 'Phương thức thanh toán', Icon: CreditCardOutlined,    count: methodsList.length, subtitle: 'Cổng thanh toán · PTTT bật/tắt theo kênh' },
  { value: 'banks',       label: 'Ngân hàng',               Icon: AccountBalanceOutlined, count: banksList.length,   subtitle: 'Danh mục ngân hàng hỗ trợ chuyển khoản' },
  { value: 'installment', label: 'Gói trả góp',             Icon: EventOutlined,          count: plansList.length,   subtitle: 'Gói trả góp 0% qua thẻ tín dụng / tổ chức' },
];

export function PaymentConfigHubView({ defaultTab = 'methods' }) {
  const [tab, setTab] = useState(defaultTab);
  const active = TABS.find((t) => t.value === tab) ?? TABS[0];
  return (
    <DashboardContent disablePadding>
      <PageHeader
        title={active.label}
        subtitle={active.subtitle}
        breadcrumbs={[
          { label: 'PNJ Admin', href: adminPaths.dashboard },
          { label: 'Cấu hình' },
          { label: active.label },
        ]}
      />
      <HubTabs value={tab} onChange={setTab} tabs={TABS} />
      <Box sx={{ bgcolor: 'background.paper', overflow: 'hidden' }}>
        {tab === 'methods'     && <PaymentMethodListView embedded />}
        {tab === 'banks'       && <BankListView embedded />}
        {tab === 'installment' && <InstallmentPlanListView embedded />}
      </Box>
    </DashboardContent>
  );
}
