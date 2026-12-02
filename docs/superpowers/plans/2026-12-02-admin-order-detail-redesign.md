# Admin Order Detail Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` (inline). Steps use checkbox (`- [ ]`) for tracking. **No test framework** in project — verification via `yarn lint` + visual check on `yarn dev` (port 5002). **No commits** during execution (per user request).

**Goal:** Thay trang `admin/order/[id]` bằng khung split-pane (rail trái sticky + 5 tab phải + drawer nhật ký), nhồi cross-module data (cert, gold lock, customer 360, kho vận, promo, hậu mãi).

**Architecture:** Giữ `PipelineStepper` hiện có + nâng cấp sticky. Tạo cây file mới `src/views/admin/order/detail/*` chứa shell, rail, 5 tab, activity drawer. Dữ liệu mới mock trong `mock-data/orders.js`; cross-module data lấy từ hook list hiện có (orders/customers/loyalty-transactions/reviews/return-requests/notification-logs/movements) và filter theo id. Không đổi backend, không đổi list/kanban/hub view.

**Tech Stack:** Next.js 14 (App Router) · React 18 · MUI 7 · SWR · motion primitives trong `_shared/motion.jsx`.

**Spec reference:** `docs/superpowers/specs/2026-12-02-admin-order-detail-redesign-design.md`

---

## File Map

### Create (mới)
```
src/views/admin/order/detail/
  order-detail-split-view.jsx               # top-level view, thay OrderDetailPipelineView
  pipeline-stepper.jsx                      # extract từ order-detail-pipeline-view + thêm prop sticky
  rail/
    order-rail.jsx                          # rail sticky trái 280px
    refund-form-drawer.jsx                  # FormDrawer hoàn tiền
    transition-status-popover.jsx           # popover chuyển trạng thái
  tabs/
    overview-tab.jsx
    products-cert-tab.jsx
    customer-360-tab.jsx
    fulfillment-tab.jsx
    finance-aftersale-tab.jsx
  activity-drawer/
    activity-drawer.jsx                     # drawer phải 400px + FAB
```

### Modify (sửa)
- `src/app/admin/order/[id]/page.jsx` — đổi import sang `OrderDetailSplitView`.
- `src/mock-data/orders.js` — thêm field cert/engraving/warranty/gold_lock/gifts/source_store/tracking_events/ltv_at_order/sla_deadline cho đủ 25 đơn mock.
- `src/actions/admin/order.js` — thêm derive hook/helper (`useGetOrderById`, `useGetOrdersByCustomer`).

### Keep for now (migrate-safe)
- `src/views/admin/order/order-detail-pipeline-view.jsx` — không xoá; task cuối cùng của plan cleanup khi visual OK.

---

## Task 1: Enrich order mock-data

**Files:**
- Modify: `src/mock-data/orders.js`

- [ ] **Step 1: Thêm field mới cho mỗi item + fulfillment + order-level**

Chèn vào trong `for` loop, sau khi tính `items`, trước khi push:

```javascript
// Enrich items với cert/engraving/warranty/gold-lock/gifts
items.forEach((it, j) => {
  const itemIdx = i * 3 + j;
  it.cert_no = itemIdx % 2 === 0 ? `GIA-${String(2000000 + itemIdx).padStart(10, '0')}` : null;
  it.engraving = itemIdx % 3 === 0 ? { text: ['AN ♥ 2027', 'FOREVER', 'M & L'][itemIdx % 3], font: 'Script' } : null;
  it.warranty_type = itemIdx % 4 === 0 ? 'lifetime' : '12m';
  it.gold_price_locked = itemIdx % 2 === 1 ? 8_900_000 + (itemIdx % 5) * 50_000 : null;
  it.gifts = itemIdx % 5 === 0 ? [{ name: 'Hộp quà đỏ' }, { name: 'Thiệp chúc mừng' }] : [];
});

// SLA = created_at + 48h
const sla_deadline = new Date(new Date(createdAt).getTime() + 48 * 3600_000).toISOString();

// Tracking events (3-5 event theo stage)
const tracking_events = statusIdx >= 2 ? Array.from({ length: Math.min(statusIdx, 4) }, (_, k) => ({
  at: new Date(Date.now() - (i * 12 - k * 3) * 3600_000).toISOString(),
  location: ['Kho TTSG', 'Hub Q.1', 'Shipper nhận', 'Đang giao'][k] ?? 'Vận chuyển',
  note: ['Đã xuất kho', 'Đến hub trung chuyển', 'Shipper lấy hàng', 'Trên đường giao'][k] ?? '',
})) : [];

// LTV snapshot
const ltv_at_order = (i + 1) * 12_500_000;

// Source store (từ mockStores)
const source_store_id = store._id;
```

Và thêm vào object push:

```javascript
mockOrders.push({
  // ... existing fields
  sla_deadline,
  ltv_at_order,
  fulfillment: {
    // ... existing
    source_store_id,
    source_store_name: store.name,
    tracking_events,
    tracking_vendor: fulfillMethod === 'delivery' ? ['GHN', 'GHTK', 'Viettel Post'][i % 3] : null,
    tracking_no: fulfillMethod === 'delivery' ? `TRK${String(i).padStart(6, '0')}` : null,
  },
  // ...
});
```

- [ ] **Step 2: Verify lint**

Run: `yarn lint src/mock-data/orders.js`
Expected: Pass (0 errors).

---

## Task 2: Extract PipelineStepper with sticky prop

**Files:**
- Create: `src/views/admin/order/detail/pipeline-stepper.jsx`

- [ ] **Step 1: Tạo file mới, copy nguyên block `PipelineStepper` + `STAGES` từ `order-detail-pipeline-view.jsx` (dòng 28-127)**

Đầu file:

```javascript
'use client';
import { Box, Stack, Typography } from '@mui/material';
import { Iconify } from 'src/components/iconify';
import { m } from 'src/views/admin/_shared/motion';

export const STAGES = [
  { id: 'pending',    label: 'Chờ xác nhận', icon: 'solar:clock-circle-bold',   color: '#F59E0B' },
  { id: 'confirmed',  label: 'Đã xác nhận',  icon: 'solar:check-circle-bold',   color: '#3B82F6' },
  { id: 'processing', label: 'Đang chuẩn bị', icon: 'solar:box-bold',           color: '#8B5CF6' },
  { id: 'shipping',   label: 'Đang giao',    icon: 'solar:delivery-bold',        color: '#06B6D4' },
  { id: 'delivered',  label: 'Đã giao',       icon: 'solar:verified-check-bold', color: '#10B981' },
  { id: 'completed',  label: 'Hoàn tất',     icon: 'solar:cup-star-bold',        color: '#059669' },
];

export function PipelineStepper({ currentStatus, sticky = false }) {
  // ... copy body từ order-detail-pipeline-view.jsx
  // Sửa outer <Box sx={...}>:
  //   nếu sticky → thêm position:'sticky', top:0, zIndex:10
}
```

Đổi `sx` outer Box:

```javascript
sx={{
  bgcolor: 'background.paper',
  border: 1, borderColor: 'divider', borderRadius: 2.5,
  mx: { xs: 2, md: 3 }, mt: 2,
  p: { xs: 2, md: 2.5 },
  position: sticky ? 'sticky' : 'relative',
  top: sticky ? 0 : undefined,
  zIndex: sticky ? 10 : undefined,
  boxShadow: '0 1px 2px rgba(145, 158, 171, 0.08)',
}}
```

- [ ] **Step 2: Verify lint**

Run: `yarn lint src/views/admin/order/detail/pipeline-stepper.jsx`
Expected: Pass.

---

## Task 3: Add derive hooks in actions/admin/order.js

**Files:**
- Modify: `src/actions/admin/order.js`

- [ ] **Step 1: Thêm hook `useGetOrderById` và `useGetOrdersByCustomer` ở cuối file**

```javascript
import { mockCustomers, mockReviews, mockLoyaltyTransactions, mockReturnRequests, mockNotificationLogs, mockMovements, mockPaymentTransactions, mockEInvoices, mockInstallmentPlans } from 'src/mock-data';

export const useGetOrderById = (id) => useMemo(() => {
  const order = mockOrders.find((o) => o._id === id || o.id === id || o.order_no === id || o.code === id) ?? null;
  return { data: order, loading: false, error: null };
}, [id]);

export const useGetOrdersByCustomer = (customerId, { limit = 5 } = {}) => useMemo(() => {
  const items = mockOrders.filter((o) => o.customer_id === customerId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, limit);
  return { data: items, loading: false };
}, [customerId, limit]);

export const useGetCustomerById = (id) => useMemo(() => {
  const data = mockCustomers.find((c) => c._id === id || c.id === id) ?? null;
  return { data, loading: false };
}, [id]);

export const useGetOrderCrossModule = (order) => useMemo(() => {
  if (!order) return { loyalty: [], reviews: [], returns: [], notifications: [], movements: [], payments: [], einvoices: [], installments: [] };
  const oid = order._id ?? order.id;
  const cid = order.customer_id;
  return {
    loyalty: (mockLoyaltyTransactions ?? []).filter((t) => t.order_id === oid),
    reviews: (mockReviews ?? []).filter((r) => r.order_id === oid || (cid && r.customer_id === cid)),
    returns: (mockReturnRequests ?? []).filter((r) => r.order_id === oid),
    notifications: (mockNotificationLogs ?? []).filter((n) => n.order_id === oid).slice(0, 5),
    movements: (mockMovements ?? []).filter((m) => m.order_id === oid).slice(0, 3),
    payments: (mockPaymentTransactions ?? []).filter((p) => p.order_id === oid),
    einvoices: (mockEInvoices ?? []).filter((e) => e.order_id === oid),
    installments: (mockInstallmentPlans ?? []).filter((p) => p.order_id === oid),
  };
}, [order]);
```

**Lưu ý:** Nếu một trong các mock list chưa expose `order_id`/`customer_id`, hook sẽ trả `[]` — không break UI. Note TODO ở comment.

- [ ] **Step 2: Verify mock exports sẵn có**

Run: `grep -E "^export.*mock(Reviews|LoyaltyTransactions|ReturnRequests|NotificationLogs|Movements|PaymentTransactions|EInvoices|InstallmentPlans|Customers)" src/mock-data/index.js`
Expected: tên export khớp. Nếu thiếu, thêm re-export trong `src/mock-data/index.js`.

- [ ] **Step 3: Verify lint**

Run: `yarn lint src/actions/admin/order.js`
Expected: Pass.

---

## Task 4: Split view shell

**Files:**
- Create: `src/views/admin/order/detail/order-detail-split-view.jsx`

- [ ] **Step 1: Tạo shell với breakpoint rail/tab**

```javascript
'use client';

import { useState } from 'react';
import { Box, Grid, Stack, Tab, Tabs, Button } from '@mui/material';
import { Iconify } from 'src/components/iconify';
import { adminPaths } from 'src/routes/paths';
import { DashboardContent } from 'src/layouts/dashboard';
import { PageHeader } from 'src/components/common/page-header';
import { DetailSkeleton } from 'src/components/common/skeletons';
import { useGetOrderById, useGetOrderCrossModule } from 'src/actions/admin/order';

import { PipelineStepper } from './pipeline-stepper';
import { OrderRail } from './rail/order-rail';
import { OverviewTab } from './tabs/overview-tab';
import { ProductsCertTab } from './tabs/products-cert-tab';
import { Customer360Tab } from './tabs/customer-360-tab';
import { FulfillmentTab } from './tabs/fulfillment-tab';
import { FinanceAftersaleTab } from './tabs/finance-aftersale-tab';
import { ActivityDrawer, ActivityFab } from './activity-drawer/activity-drawer';

const TABS = [
  { value: 'overview',    label: 'Tổng quan',      icon: 'solar:dashboard-linear' },
  { value: 'products',    label: 'Sản phẩm & Cert', icon: 'solar:bag-linear' },
  { value: 'customer',    label: 'Khách 360',       icon: 'solar:user-id-linear' },
  { value: 'fulfillment', label: 'Giao nhận',       icon: 'solar:delivery-linear' },
  { value: 'finance',     label: 'Tài chính & Hậu mãi', icon: 'solar:dollar-linear' },
];

export function OrderDetailSplitView({ id }) {
  const { data: order, loading } = useGetOrderById(id);
  const cross = useGetOrderCrossModule(order);
  const [tab, setTab] = useState('overview');
  const [activityOpen, setActivityOpen] = useState(false);

  if (loading || !order) return <DashboardContent disablePadding><DetailSkeleton tabCount={5} leftSections={4} rightSections={3} /></DashboardContent>;

  return (
    <DashboardContent disablePadding>
      <PageHeader
        title={order.order_no}
        subtitle={`Đặt lúc ${order.created_at} · Kênh ${order.channel}`}
        breadcrumbs={[
          { label: 'PNJ Admin', href: adminPaths.dashboard },
          { label: 'Đơn hàng', href: adminPaths.order.root },
          { label: order.order_no },
        ]}
        actions={
          <Stack direction="row" spacing={1}>
            <Button size="small" variant="outlined" startIcon={<Iconify icon="solar:printer-linear" width={14} />}>In phiếu</Button>
            <Button size="small" variant="outlined" color="error" startIcon={<Iconify icon="solar:undo-left-linear" width={14} />}>Hoàn tiền</Button>
            <Button size="small" variant="contained" color="warning" startIcon={<Iconify icon="solar:refresh-circle-bold" width={14} />}>Chuyển trạng thái</Button>
          </Stack>
        }
      />

      <PipelineStepper currentStatus={order.status} sticky />

      <Box sx={{ p: { xs: 2, md: 3 } }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 'auto' }} sx={{ width: { md: 280 } }}>
            <Box sx={{ position: { md: 'sticky' }, top: { md: 104 } }}>
              <OrderRail order={order} />
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: true }}>
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
            >
              {TABS.map((t) => (
                <Tab
                  key={t.value}
                  value={t.value}
                  label={
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <Iconify icon={t.icon} width={14} />
                      <span>{t.label}</span>
                    </Stack>
                  }
                  sx={{ minHeight: 40, textTransform: 'none', fontSize: 13 }}
                />
              ))}
            </Tabs>

            {tab === 'overview'    && <OverviewTab order={order} cross={cross} onOpenActivity={() => setActivityOpen(true)} onGoTab={setTab} />}
            {tab === 'products'    && <ProductsCertTab order={order} />}
            {tab === 'customer'    && <Customer360Tab order={order} cross={cross} />}
            {tab === 'fulfillment' && <FulfillmentTab order={order} cross={cross} />}
            {tab === 'finance'     && <FinanceAftersaleTab order={order} cross={cross} />}
          </Grid>
        </Grid>
      </Box>

      <ActivityFab order={order} onClick={() => setActivityOpen(true)} />
      <ActivityDrawer open={activityOpen} onClose={() => setActivityOpen(false)} order={order} />
    </DashboardContent>
  );
}
```

- [ ] **Step 2: Verify lint**

Run: `yarn lint src/views/admin/order/detail/order-detail-split-view.jsx`
Expected: Pass (chú ý vài import chưa dùng sẽ là lỗi — xoá theo kết quả).

---

## Task 5: Rail trái

**Files:**
- Create: `src/views/admin/order/detail/rail/order-rail.jsx`

- [ ] **Step 1: Tạo rail**

Rail gồm: order header · status chips · grand total · customer mini · actions. Dùng `fCurrency` từ `src/utils/format-number`, `fToNow` từ `src/utils/format-time`. Rail mount `RefundFormDrawer` + `TransitionStatusPopover` locally để state không lọt ra ngoài.

```javascript
'use client';
import { useState, useRef } from 'react';
import { Avatar, Box, Button, Chip, Divider, IconButton, Menu, MenuItem, Stack, Typography } from '@mui/material';
import { Iconify } from 'src/components/iconify';
import { fCurrency } from 'src/utils/format-number';
import { fDate } from 'src/utils/format-time';
import { useGetCustomerById } from 'src/actions/admin/order';
import { RefundFormDrawer } from './refund-form-drawer';
import { TransitionStatusPopover } from './transition-status-popover';

const PAYMENT_LABEL = { paid: 'Đã TT', pending: 'Chờ TT', failed: 'TT lỗi', refunded: 'Đã hoàn' };
const PAYMENT_COLOR = { paid: 'success', pending: 'warning', failed: 'error', refunded: 'default' };

export function OrderRail({ order }) {
  const [refundOpen, setRefundOpen] = useState(false);
  const [moreAnchor, setMoreAnchor] = useState(null);
  const transitionBtnRef = useRef(null);
  const [transitionOpen, setTransitionOpen] = useState(false);
  const { data: customer } = useGetCustomerById(order.customer_id);

  return (
    <Stack spacing={1.5} sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 2, p: 2 }}>
      {/* Order header */}
      <Box>
        <Typography sx={{ fontFamily: 'monospace', fontWeight: 800, fontSize: 16 }}>{order.order_no}</Typography>
        <Typography variant="caption" color="text.disabled" sx={{ fontSize: 10.5 }}>
          {fDate(order.created_at)} · {order.channel}
        </Typography>
      </Box>

      {/* Status chips */}
      <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
        <Chip size="small" label={PAYMENT_LABEL[order.payment?.status] ?? order.payment?.status} color={PAYMENT_COLOR[order.payment?.status] ?? 'default'} sx={{ height: 20, fontSize: 10.5, fontWeight: 700 }} />
        {order.fulfillment?.express_3h && <Chip size="small" label="PNJ Fast 3H" sx={{ height: 20, fontSize: 10.5, fontWeight: 700, bgcolor: '#10B981', color: 'white' }} />}
        {order.fulfillment?.method === 'pickup' && <Chip size="small" label="Nhận tại CH" variant="outlined" sx={{ height: 20, fontSize: 10.5 }} />}
      </Stack>

      <Divider />

      {/* Grand total */}
      <Box>
        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 10.5, fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase' }}>Grand total</Typography>
        <Typography sx={{ fontWeight: 800, color: 'warning.dark', fontSize: 22, fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>
          {fCurrency(order.amounts?.grand_total ?? order.total ?? 0)}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11 }}>
          {order.items_count ?? order.items?.length ?? 0} SP · {(order.items ?? []).reduce((s, it) => s + (it.gifts?.length ?? 0), 0)} quà
        </Typography>
      </Box>

      <Divider />

      {/* Customer mini */}
      <Stack direction="row" spacing={1.25} alignItems="center">
        <Avatar sx={{ width: 32, height: 32, bgcolor: 'grey.200', fontSize: 13 }}>{order.buyer?.full_name?.[0]}</Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Typography sx={{ fontWeight: 700, fontSize: 12.5 }} noWrap>{order.buyer?.full_name}</Typography>
            {customer?.tier && <Chip label={customer.tier} size="small" sx={{ height: 15, fontSize: 9, fontWeight: 700, bgcolor: '#FEF3C7', color: '#B45309' }} />}
          </Stack>
          <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'text.secondary', fontSize: 10.5, cursor: 'copy' }} onClick={() => navigator.clipboard?.writeText(order.buyer?.phone ?? '')}>
            {order.buyer?.phone}
          </Typography>
        </Box>
        <Stack direction="row" spacing={0.25}>
          <IconButton size="small" sx={{ width: 26, height: 26, bgcolor: 'rgba(16,185,129,0.1)', color: 'success.main' }}><Iconify icon="solar:phone-bold" width={12} /></IconButton>
          <IconButton size="small" sx={{ width: 26, height: 26, bgcolor: 'rgba(59,130,246,0.1)', color: 'primary.main' }}><Iconify icon="solar:chat-line-bold" width={12} /></IconButton>
        </Stack>
      </Stack>

      <Divider />

      {/* Actions */}
      <Stack spacing={1}>
        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 10.5, fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase' }}>Thao tác</Typography>
        <Button ref={transitionBtnRef} fullWidth size="small" variant="contained" color="warning" startIcon={<Iconify icon="solar:refresh-circle-bold" width={14} />} onClick={() => setTransitionOpen(true)}>
          Chuyển trạng thái
        </Button>
        <Button fullWidth size="small" variant="outlined" color="error" startIcon={<Iconify icon="solar:undo-left-linear" width={14} />} onClick={() => setRefundOpen(true)}>
          Hoàn tiền
        </Button>
        <Button fullWidth size="small" variant="outlined" startIcon={<Iconify icon="solar:printer-linear" width={14} />}>In phiếu</Button>
        <Button fullWidth size="small" variant="text" startIcon={<Iconify icon="solar:menu-dots-bold" width={14} />} onClick={(e) => setMoreAnchor(e.currentTarget)}>Thêm</Button>
      </Stack>

      <Menu anchorEl={moreAnchor} open={!!moreAnchor} onClose={() => setMoreAnchor(null)}>
        <MenuItem onClick={() => { navigator.clipboard?.writeText(window.location.href); setMoreAnchor(null); }}>
          <Iconify icon="solar:link-linear" width={14} style={{ marginRight: 8 }} /> Copy link
        </MenuItem>
        <MenuItem onClick={() => setMoreAnchor(null)}>
          <Iconify icon="solar:phone-calling-linear" width={14} style={{ marginRight: 8 }} /> Gọi khách
        </MenuItem>
        <MenuItem onClick={() => setMoreAnchor(null)}>
          <Iconify icon="solar:bill-cross-linear" width={14} style={{ marginRight: 8 }} /> Tạo return
        </MenuItem>
      </Menu>

      <RefundFormDrawer open={refundOpen} onClose={() => setRefundOpen(false)} order={order} />
      <TransitionStatusPopover anchorEl={transitionBtnRef.current} open={transitionOpen} onClose={() => setTransitionOpen(false)} order={order} />
    </Stack>
  );
}
```

- [ ] **Step 2: Verify lint**

Run: `yarn lint src/views/admin/order/detail/rail/order-rail.jsx`
Expected: Pass.

---

## Task 6: Refund form drawer

**Files:**
- Create: `src/views/admin/order/detail/rail/refund-form-drawer.jsx`

- [ ] **Step 1: FormDrawer chọn items + lý do + method**

```javascript
'use client';
import { useState } from 'react';
import { Box, Stack, Checkbox, Typography, TextField, MenuItem, Button } from '@mui/material';
import { Iconify } from 'src/components/iconify';
import { fCurrency } from 'src/utils/format-number';
import { FormDrawer } from 'src/components/common/form-drawer';
import { toast } from 'src/components/snackbar';

const REASONS = ['Khách đổi ý', 'SP lỗi', 'Giao sai sản phẩm', 'Khác'];
const METHODS = [
  { value: 'origin', label: 'Về nguồn thanh toán gốc' },
  { value: 'bank',   label: 'Chuyển khoản ngân hàng' },
  { value: 'store',  label: 'Credit nội bộ (store credit)' },
];

export function RefundFormDrawer({ open, onClose, order }) {
  const [selected, setSelected] = useState({});
  const [reason, setReason] = useState(REASONS[0]);
  const [method, setMethod] = useState(METHODS[0].value);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toggle = (id) => setSelected((s) => ({ ...s, [id]: !s[id] }));
  const items = order?.items ?? [];
  const refundAmount = items
    .filter((it) => selected[it.sku])
    .reduce((s, it) => s + (it.total ?? it.line_total ?? it.price * (it.qty ?? 1)), 0);
  const canSubmit = refundAmount > 0;

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      // TODO: call actionRefundOrder — hiện mock
      await new Promise((r) => setTimeout(r, 400));
      toast.success(`Đã tạo yêu cầu hoàn tiền ${fCurrency(refundAmount)}`);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      width={520}
      title={`Hoàn tiền · ${order?.order_no ?? ''}`}
      subtitle="Chọn sản phẩm cần hoàn + lý do + phương thức"
      footer={
        <Stack direction="row" spacing={1} sx={{ width: '100%' }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="caption" color="text.secondary">Tổng hoàn</Typography>
            <Typography sx={{ fontWeight: 800, color: 'error.main', fontSize: 16 }}>{fCurrency(refundAmount)}</Typography>
          </Box>
          <Button onClick={onClose} color="inherit">Huỷ</Button>
          <Button variant="contained" color="error" disabled={!canSubmit || submitting} onClick={handleSubmit} startIcon={<Iconify icon="solar:undo-left-bold" width={14} />}>
            Tạo yêu cầu hoàn tiền
          </Button>
        </Stack>
      }
    >
      <Stack spacing={2}>
        <Box>
          <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: 0.4, color: 'text.secondary' }}>SẢN PHẨM HOÀN</Typography>
          <Stack spacing={1} sx={{ mt: 1 }}>
            {items.map((it) => (
              <Stack key={it.sku} direction="row" alignItems="center" spacing={1.25} sx={{ p: 1, borderRadius: 1, border: 1, borderColor: 'divider' }}>
                <Checkbox size="small" checked={!!selected[it.sku]} onChange={() => toggle(it.sku)} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 600 }} noWrap>{it.product_name}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10.5 }}>{it.sku} · SL {it.qty}</Typography>
                </Box>
                <Typography sx={{ fontWeight: 700, fontSize: 13 }}>{fCurrency(it.total ?? it.price * it.qty)}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <TextField select size="small" label="Lý do" value={reason} onChange={(e) => setReason(e.target.value)}>
          {REASONS.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
        </TextField>

        <TextField select size="small" label="Phương thức hoàn" value={method} onChange={(e) => setMethod(e.target.value)}>
          {METHODS.map((m) => <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>)}
        </TextField>

        <TextField size="small" label="Ghi chú nội bộ" multiline rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
      </Stack>
    </FormDrawer>
  );
}
```

- [ ] **Step 2: Verify lint**

Run: `yarn lint src/views/admin/order/detail/rail/refund-form-drawer.jsx`
Expected: Pass.

---

## Task 7: Transition status popover

**Files:**
- Create: `src/views/admin/order/detail/rail/transition-status-popover.jsx`

- [ ] **Step 1: Popover + validation next-state**

```javascript
'use client';
import { useState } from 'react';
import { Popover, Stack, Typography, Button, TextField, Box } from '@mui/material';
import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { actionChangeOrderStatus, refreshOrderList } from 'src/actions/admin/order';
import { STAGES } from '../pipeline-stepper';

// Valid next-states theo state hiện tại
const NEXT = {
  pending:    ['confirmed', 'canceled'],
  confirmed:  ['processing', 'canceled'],
  processing: ['shipping', 'canceled'],
  shipping:   ['delivered', 'canceled'],
  delivered:  ['completed', 'returned'],
  completed:  [],
};

export function TransitionStatusPopover({ anchorEl, open, onClose, order }) {
  const [target, setTarget] = useState(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const nexts = NEXT[order?.status] ?? [];

  const handleApply = async () => {
    if (!target) return;
    setSubmitting(true);
    try {
      await actionChangeOrderStatus(order._id ?? order.id, { status: target, note });
      await refreshOrderList();
      toast.success(`Đã chuyển sang "${STAGES.find((s) => s.id === target)?.label ?? target}"`);
      setTarget(null); setNote(''); onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Popover
      open={open} anchorEl={anchorEl} onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      slotProps={{ paper: { sx: { p: 2, width: 320 } } }}
    >
      <Stack spacing={1.5}>
        <Typography sx={{ fontWeight: 700, fontSize: 13 }}>Chuyển trạng thái</Typography>
        {nexts.length === 0 ? (
          <Typography variant="caption" color="text.disabled">Không còn trạng thái kế tiếp hợp lệ.</Typography>
        ) : (
          <Stack spacing={0.5}>
            {nexts.map((s) => {
              const stage = STAGES.find((x) => x.id === s);
              const isCancel = s === 'canceled' || s === 'returned';
              return (
                <Button
                  key={s}
                  size="small"
                  variant={target === s ? 'contained' : 'outlined'}
                  color={isCancel ? 'error' : 'warning'}
                  startIcon={<Iconify icon={stage?.icon ?? 'solar:arrow-right-linear'} width={14} />}
                  onClick={() => setTarget(s)}
                  sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                >
                  {stage?.label ?? s}
                </Button>
              );
            })}
          </Stack>
        )}
        {target && (
          <>
            <TextField size="small" label="Ghi chú (tuỳ chọn)" value={note} onChange={(e) => setNote(e.target.value)} multiline rows={2} />
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              <Button size="small" onClick={onClose}>Huỷ</Button>
              <Button size="small" variant="contained" color="warning" onClick={handleApply} disabled={submitting}>Áp dụng</Button>
            </Box>
          </>
        )}
      </Stack>
    </Popover>
  );
}
```

- [ ] **Step 2: Verify lint**

Run: `yarn lint src/views/admin/order/detail/rail/transition-status-popover.jsx`
Expected: Pass.

---

## Task 8: Overview tab

**Files:**
- Create: `src/views/admin/order/detail/tabs/overview-tab.jsx`

- [ ] **Step 1: 4 card grid 2 cột**

KPI row (4 KPI dùng `KpiCard` — có thể fallback inline nếu `cols` prop không phù hợp); ItemsSnapshot 3 thumb đầu + CTA "xem tất cả" chuyển tab; DeliveryTracker progress bar; RecentActivity 3 event cuối.

```javascript
'use client';
import { Box, Grid, Stack, Typography, LinearProgress, Button, Avatar, Chip } from '@mui/material';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined';
import LoyaltyOutlined from '@mui/icons-material/LoyaltyOutlined';
import { Iconify } from 'src/components/iconify';
import { fCurrency, fNumber } from 'src/utils/format-number';
import { fToNow, fDateTime } from 'src/utils/format-time';
import { KpiCard } from 'src/views/admin/_shared/kpi-card';
import { SectionCard } from 'src/views/admin/_shared/section-card';
import { ImgWire } from 'src/views/admin/_shared/img-wire';
import { STAGES } from '../pipeline-stepper';

export function OverviewTab({ order, cross, onOpenActivity, onGoTab }) {
  const items = order.items ?? [];
  const loyaltyEarned = (cross.loyalty ?? []).filter((t) => t.type === 'earn').reduce((s, t) => s + (t.points ?? 0), 0);
  const slaRemain = order.sla_deadline ? new Date(order.sla_deadline).getTime() - Date.now() : null;
  const slaLabel = slaRemain == null ? '—' : slaRemain > 0 ? `Còn ${Math.floor(slaRemain / 3600_000)}h` : `Trễ ${Math.floor(-slaRemain / 3600_000)}h`;
  const currentIdx = STAGES.findIndex((s) => s.id === order.status);
  const pct = Math.max(0, (currentIdx / (STAGES.length - 1)) * 100);

  return (
    <Grid container spacing={2}>
      {/* KPI row full-width */}
      <Grid size={12}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, border: 1, borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
          <KpiCard index={0} icon={ReceiptLongOutlined} label="Tổng đơn" value={fCurrency(order.amounts?.grand_total ?? order.total ?? 0)} color="warning" />
          <KpiCard index={1} icon={ScheduleOutlined}    label="SLA giao" value={slaLabel} color={slaRemain < 0 ? 'error' : 'info'} />
          <KpiCard index={2} icon={TrendingUpOutlined}  label="LTV khách" value={fCurrency(order.ltv_at_order ?? 0)} color="success" />
          <KpiCard index={3} icon={LoyaltyOutlined}     label="Loyalty" value={`+${fNumber(loyaltyEarned)} pts`} color="primary" />
        </Box>
      </Grid>

      {/* Items snapshot */}
      <Grid size={{ xs: 12, md: 6 }}>
        <SectionCard title={`Sản phẩm (${items.length})`} action={<Button size="small" onClick={() => onGoTab('products')}>Xem tất cả →</Button>}>
          <Stack spacing={1}>
            {items.slice(0, 3).map((it) => (
              <Stack key={it.sku} direction="row" spacing={1.25} alignItems="center">
                <ImgWire width={48} height={48} label={it.product_name} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontSize: 12.5, fontWeight: 600 }} noWrap>{it.product_name}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10.5 }}>SL {it.qty} · {fCurrency(it.price)}</Typography>
                </Box>
                {it.cert_no && <Chip label="GIA" size="small" sx={{ height: 18, fontSize: 9.5, fontWeight: 700, bgcolor: '#DBEAFE', color: '#1E40AF' }} />}
              </Stack>
            ))}
          </Stack>
        </SectionCard>
      </Grid>

      {/* Delivery tracker */}
      <Grid size={{ xs: 12, md: 6 }}>
        <SectionCard title="Tiến độ giao">
          <Stack spacing={1.5}>
            <LinearProgress variant="determinate" value={pct} sx={{ height: 6, borderRadius: 3 }} />
            <Typography variant="body2" sx={{ fontSize: 12.5 }}>
              <b>{STAGES[currentIdx]?.label ?? order.status}</b>
              {order.fulfillment?.tracking_vendor && ` · ${order.fulfillment.tracking_vendor} · ${order.fulfillment.tracking_no}`}
            </Typography>
            <Button size="small" variant="outlined" onClick={() => onGoTab('fulfillment')} startIcon={<Iconify icon="solar:delivery-linear" width={14} />}>
              Chi tiết giao nhận
            </Button>
          </Stack>
        </SectionCard>
      </Grid>

      {/* Recent activity */}
      <Grid size={12}>
        <SectionCard title="Hoạt động gần đây" action={<Button size="small" onClick={onOpenActivity}>Mở nhật ký →</Button>}>
          <Stack spacing={1}>
            {(order.status_history ?? []).slice(-3).reverse().map((ev, k) => {
              const stage = STAGES.find((s) => s.id === ev.status);
              return (
                <Stack key={k} direction="row" spacing={1.25} alignItems="center">
                  <Avatar sx={{ width: 24, height: 24, bgcolor: (stage?.color ?? '#9CA3AF') + '22', color: stage?.color ?? '#6B7280' }}>
                    <Iconify icon={stage?.icon ?? 'solar:clock-circle-linear'} width={12} />
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" sx={{ fontSize: 12.5 }}>{ev.label ?? stage?.label ?? ev.status}</Typography>
                    <Typography variant="caption" color="text.disabled" sx={{ fontSize: 10.5 }}>{fToNow(ev.at)} · {fDateTime(ev.at)}</Typography>
                  </Box>
                </Stack>
              );
            })}
          </Stack>
        </SectionCard>
      </Grid>
    </Grid>
  );
}
```

- [ ] **Step 2: Verify lint**

Run: `yarn lint src/views/admin/order/detail/tabs/overview-tab.jsx`
Expected: Pass.

---

## Task 9: Products & Cert tab

**Files:**
- Create: `src/views/admin/order/detail/tabs/products-cert-tab.jsx`

- [ ] **Step 1: Card lớn mỗi item, ẩn section null**

```javascript
'use client';
import { Box, Grid, Stack, Typography, Chip, Divider, Button } from '@mui/material';
import { Iconify } from 'src/components/iconify';
import { fCurrency } from 'src/utils/format-number';
import { SectionCard } from 'src/views/admin/_shared/section-card';
import { ImgWire } from 'src/views/admin/_shared/img-wire';

const GOLD_SPOT = 9_020_000; // TODO: nối useGetGoldPrice hiện tại

export function ProductsCertTab({ order }) {
  const items = order.items ?? [];
  return (
    <Stack spacing={2}>
      {items.map((it) => {
        const diff = it.gold_price_locked != null ? GOLD_SPOT - it.gold_price_locked : null;
        return (
          <SectionCard key={it.sku} title={it.product_name} description={`${it.sku} · SL ${it.qty}`} action={<Typography sx={{ fontWeight: 800, fontSize: 16, color: 'warning.dark' }}>{fCurrency(it.total ?? it.price * it.qty)}</Typography>}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 3 }}>
                <ImgWire width="100%" height={160} label={it.product_name} />
              </Grid>
              <Grid size={{ xs: 12, md: 9 }}>
                <Stack spacing={1.25}>
                  {it.cert_no && (
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.disabled', letterSpacing: 0.4, textTransform: 'uppercase' }}>Chứng nhận</Typography>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip icon={<Iconify icon="solar:diamond-bold" width={12} />} label={it.cert_no} size="small" color="info" sx={{ fontWeight: 700 }} />
                        <Button size="small" startIcon={<Iconify icon="solar:file-download-linear" width={12} />}>Xem PDF</Button>
                      </Stack>
                    </Box>
                  )}
                  {it.engraving && (
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.disabled', letterSpacing: 0.4, textTransform: 'uppercase' }}>Khắc chữ</Typography>
                      <Typography sx={{ fontFamily: 'cursive', fontSize: 18 }}>&ldquo;{it.engraving.text}&rdquo;</Typography>
                      <Typography variant="caption" color="text.secondary">Font: {it.engraving.font}</Typography>
                    </Box>
                  )}
                  {it.warranty_type && (
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.disabled', letterSpacing: 0.4, textTransform: 'uppercase' }}>Bảo hành</Typography>
                      <Chip label={it.warranty_type === 'lifetime' ? 'Trọn đời' : it.warranty_type} size="small" color={it.warranty_type === 'lifetime' ? 'success' : 'default'} />
                    </Box>
                  )}
                  {it.gold_price_locked != null && (
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.disabled', letterSpacing: 0.4, textTransform: 'uppercase' }}>Gold lock</Typography>
                      <Typography variant="body2">
                        {fCurrency(it.gold_price_locked)}/chỉ · hiện {fCurrency(GOLD_SPOT)}
                        {diff != null && <Box component="span" sx={{ ml: 1, color: diff > 0 ? 'success.main' : 'error.main', fontWeight: 700 }}>({diff > 0 ? '+' : ''}{fCurrency(diff)})</Box>}
                      </Typography>
                    </Box>
                  )}
                  {it.gifts?.length > 0 && (
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.disabled', letterSpacing: 0.4, textTransform: 'uppercase' }}>Quà kèm</Typography>
                      <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
                        {it.gifts.map((g, k) => (
                          <Chip key={k} label={g.name} size="small" icon={<Iconify icon="solar:gift-bold" width={12} />} color="error" variant="outlined" />
                        ))}
                      </Stack>
                    </Box>
                  )}
                </Stack>
              </Grid>
            </Grid>
          </SectionCard>
        );
      })}
    </Stack>
  );
}
```

- [ ] **Step 2: Verify lint**

Run: `yarn lint src/views/admin/order/detail/tabs/products-cert-tab.jsx`
Expected: Pass.

---

## Task 10: Customer 360 tab

**Files:**
- Create: `src/views/admin/order/detail/tabs/customer-360-tab.jsx`

- [ ] **Step 1: Header + 4 card grid**

```javascript
'use client';
import { Avatar, Box, Button, Chip, Grid, Stack, Typography } from '@mui/material';
import NextLink from 'next/link';
import { Iconify } from 'src/components/iconify';
import { adminPaths } from 'src/routes/paths';
import { fCurrency, fNumber } from 'src/utils/format-number';
import { fDate, fToNow } from 'src/utils/format-time';
import { SectionCard } from 'src/views/admin/_shared/section-card';
import { useGetCustomerById, useGetOrdersByCustomer } from 'src/actions/admin/order';

export function Customer360Tab({ order, cross }) {
  const { data: customer } = useGetCustomerById(order.customer_id);
  const { data: recent } = useGetOrdersByCustomer(order.customer_id, { limit: 5 });
  const loyaltyThisOrder = (cross.loyalty ?? []);
  const reviews = (cross.reviews ?? []);
  const totalSpent = (recent ?? []).reduce((s, o) => s + (o.amounts?.grand_total ?? o.total ?? 0), 0);
  const aov = recent?.length ? totalSpent / recent.length : 0;

  return (
    <Stack spacing={2}>
      <SectionCard title="Khách hàng">
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar sx={{ width: 64, height: 64, bgcolor: 'grey.200', fontSize: 24 }}>{order.buyer?.full_name?.[0]}</Avatar>
          <Box sx={{ flex: 1 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography sx={{ fontWeight: 800, fontSize: 18 }}>{order.buyer?.full_name}</Typography>
              {customer?.tier && <Chip label={customer.tier} size="small" sx={{ bgcolor: '#FEF3C7', color: '#B45309', fontWeight: 700 }} />}
            </Stack>
            <Typography variant="caption" color="text.secondary">{order.buyer?.phone} · {order.buyer?.email}</Typography>
            {customer?.created_at && <Typography variant="caption" color="text.disabled" sx={{ display: 'block', fontSize: 10.5 }}>Join {fDate(customer.created_at)}</Typography>}
          </Box>
          {order.customer_id && (
            <Button component={NextLink} href={adminPaths.customer?.detail?.(order.customer_id) ?? `/admin/customer/${order.customer_id}`} variant="outlined" size="small" endIcon={<Iconify icon="solar:arrow-right-linear" width={14} />}>
              Profile đầy đủ
            </Button>
          )}
        </Stack>
      </SectionCard>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title="LTV khách">
            <Stack direction="row" spacing={2}>
              <Box><Typography variant="caption" color="text.disabled">Tổng chi tiêu</Typography><Typography sx={{ fontWeight: 800, fontSize: 18, color: 'warning.dark' }}>{fCurrency(totalSpent)}</Typography></Box>
              <Box><Typography variant="caption" color="text.disabled">Số đơn</Typography><Typography sx={{ fontWeight: 800, fontSize: 18 }}>{recent?.length ?? 0}</Typography></Box>
              <Box><Typography variant="caption" color="text.disabled">AOV</Typography><Typography sx={{ fontWeight: 800, fontSize: 18 }}>{fCurrency(aov)}</Typography></Box>
            </Stack>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title="Loyalty đơn này">
            {loyaltyThisOrder.length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa phát sinh giao dịch điểm.</Typography>
            ) : (
              <Stack spacing={0.5}>
                {loyaltyThisOrder.map((t, k) => (
                  <Stack key={k} direction="row" justifyContent="space-between">
                    <Typography variant="body2">{t.type === 'earn' ? 'Tích' : 'Dùng'} điểm</Typography>
                    <Typography sx={{ fontWeight: 700, color: t.type === 'earn' ? 'success.main' : 'warning.main' }}>
                      {t.type === 'earn' ? '+' : '-'}{fNumber(t.points ?? 0)} pts
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={`Đơn gần đây (${recent?.length ?? 0})`}>
            <Stack spacing={0.75}>
              {(recent ?? []).map((o) => (
                <Stack key={o._id} direction="row" alignItems="center" spacing={1} component={NextLink} href={`/admin/order/${o._id}`} sx={{ textDecoration: 'none', color: 'inherit', p: 0.75, borderRadius: 1, '&:hover': { bgcolor: 'action.hover' } }}>
                  <Typography sx={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 700, flex: '0 0 90px' }}>{o.order_no}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>{fToNow(o.created_at)}</Typography>
                  <Typography sx={{ fontWeight: 700, fontSize: 12 }}>{fCurrency(o.amounts?.grand_total ?? o.total)}</Typography>
                </Stack>
              ))}
            </Stack>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={`Review đã viết (${reviews.length})`}>
            {reviews.length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa có review.</Typography>
            ) : (
              <Stack spacing={0.75}>
                {reviews.slice(0, 3).map((r, k) => (
                  <Box key={k}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Iconify key={i} icon="solar:star-bold" width={11} sx={{ color: i < (r.rating ?? 0) ? '#F59E0B' : 'grey.300' }} />
                      ))}
                      <Typography variant="caption" color="text.disabled" sx={{ ml: 0.5 }}>{fToNow(r.created_at ?? r.at)}</Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ fontSize: 12 }} noWrap>{r.content ?? r.comment}</Typography>
                  </Box>
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>
      </Grid>
    </Stack>
  );
}
```

- [ ] **Step 2: Verify lint**

Run: `yarn lint src/views/admin/order/detail/tabs/customer-360-tab.jsx`
Expected: Pass.

---

## Task 11: Fulfillment tab

**Files:**
- Create: `src/views/admin/order/detail/tabs/fulfillment-tab.jsx`

- [ ] **Step 1: Address + source store + tracking + shipping label**

```javascript
'use client';
import { Box, Button, Grid, Stack, Typography, Chip } from '@mui/material';
import { Iconify } from 'src/components/iconify';
import { fDateTime, fToNow } from 'src/utils/format-time';
import { SectionCard } from 'src/views/admin/_shared/section-card';

export function FulfillmentTab({ order, cross }) {
  const f = order.fulfillment ?? {};
  const isDelivery = f.method === 'delivery';
  const movements = cross.movements ?? [];

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 6 }}>
        <SectionCard title={isDelivery ? 'Địa chỉ giao hàng' : 'Nhận tại cửa hàng'}>
          {isDelivery && f.shipping_address ? (
            <Stack spacing={0.5}>
              <Typography sx={{ fontWeight: 700 }}>{f.shipping_address.full_name ?? order.buyer?.full_name}</Typography>
              <Typography variant="body2">{f.shipping_address.street}</Typography>
              <Typography variant="caption" color="text.secondary">{[f.shipping_address.ward_name, f.shipping_address.district_name, f.shipping_address.province_name].filter(Boolean).join(', ')}</Typography>
              {f.express_3h && <Chip label="PNJ Fast 3H" size="small" sx={{ mt: 1, alignSelf: 'flex-start', bgcolor: '#10B981', color: 'white', fontWeight: 700 }} />}
            </Stack>
          ) : f.pickup_store_snapshot ? (
            <Typography sx={{ fontWeight: 700 }}>{f.pickup_store_snapshot.name}</Typography>
          ) : (
            <Typography variant="caption" color="text.disabled">Chưa xác định.</Typography>
          )}
        </SectionCard>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <SectionCard title="Kho xuất">
          {f.source_store_name ? (
            <>
              <Stack direction="row" spacing={1} alignItems="center">
                <Iconify icon="solar:shop-bold" width={16} />
                <Typography sx={{ fontWeight: 700 }}>{f.source_store_name}</Typography>
              </Stack>
              {movements.length > 0 && (
                <Stack spacing={0.5} sx={{ mt: 1.5 }}>
                  <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase' }}>Movement log</Typography>
                  {movements.map((m, k) => (
                    <Typography key={k} variant="caption" sx={{ fontSize: 11 }}>• {m.type ?? 'move'} · {m.sku ?? '—'} · {fToNow(m.at ?? m.created_at)}</Typography>
                  ))}
                </Stack>
              )}
            </>
          ) : (
            <Typography variant="caption" color="text.disabled">Chưa gán kho xuất.</Typography>
          )}
        </SectionCard>
      </Grid>

      {isDelivery && (
        <Grid size={12}>
          <SectionCard
            title="Tracking"
            action={f.tracking_no && <Chip label={`${f.tracking_vendor} · ${f.tracking_no}`} size="small" sx={{ fontFamily: 'monospace', fontWeight: 700 }} />}
          >
            {(f.tracking_events ?? []).length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa có sự kiện tracking.</Typography>
            ) : (
              <Stack spacing={1}>
                {f.tracking_events.map((ev, k) => (
                  <Stack key={k} direction="row" spacing={1.5} alignItems="flex-start">
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: k === f.tracking_events.length - 1 ? 'primary.main' : 'grey.400', mt: 0.75, flexShrink: 0 }} />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 12.5 }}>{ev.note} · <Box component="span" sx={{ color: 'text.secondary' }}>{ev.location}</Box></Typography>
                      <Typography variant="caption" color="text.disabled" sx={{ fontSize: 10.5 }}>{fDateTime(ev.at)}</Typography>
                    </Box>
                  </Stack>
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>
      )}

      <Grid size={12}>
        <SectionCard title="Shipping label">
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" size="small" startIcon={<Iconify icon="solar:printer-linear" width={14} />}>In label</Button>
            <Button variant="outlined" size="small" startIcon={<Iconify icon="solar:barcode-linear" width={14} />}>Barcode preview</Button>
          </Stack>
        </SectionCard>
      </Grid>
    </Grid>
  );
}
```

- [ ] **Step 2: Verify lint**

Run: `yarn lint src/views/admin/order/detail/tabs/fulfillment-tab.jsx`
Expected: Pass.

---

## Task 12: Finance & Aftersale tab

**Files:**
- Create: `src/views/admin/order/detail/tabs/finance-aftersale-tab.jsx`

- [ ] **Step 1: 2 sub-section rõ (Tài chính · Hậu mãi), divider lớn**

```javascript
'use client';
import { Box, Button, Chip, Divider, Grid, Stack, Typography, Tooltip } from '@mui/material';
import { Iconify } from 'src/components/iconify';
import { fCurrency } from 'src/utils/format-number';
import { fToNow } from 'src/utils/format-time';
import { SectionCard } from 'src/views/admin/_shared/section-card';

export function FinanceAftersaleTab({ order, cross }) {
  const a = order.amounts ?? {};
  const payments = cross.payments ?? [];
  const einvoices = cross.einvoices ?? [];
  const installments = cross.installments ?? [];
  const returns = cross.returns ?? [];
  const review = (cross.reviews ?? []).find((r) => r.order_id === (order._id ?? order.id));
  const notifications = cross.notifications ?? [];

  return (
    <Stack spacing={2}>
      <Typography sx={{ fontWeight: 800, fontSize: 14, color: 'warning.dark', letterSpacing: 0.4, textTransform: 'uppercase' }}>
        <Iconify icon="solar:dollar-bold" width={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />
        Tài chính
      </Typography>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title="Payment breakdown">
            <Stack spacing={0.75}>
              {[
                { label: 'Tạm tính', value: a.subtotal ?? 0 },
                { label: 'Giảm giá',  value: -(a.discount ?? 0), color: 'success.main' },
                { label: 'Phí ship',  value: a.shipping_fee ?? 0 },
                { label: 'VAT',       value: a.vat ?? 0 },
              ].map((r) => (
                <Stack key={r.label} direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">{r.label}</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: r.color }}>{fCurrency(r.value)}</Typography>
                </Stack>
              ))}
              <Divider />
              <Stack direction="row" justifyContent="space-between">
                <Typography sx={{ fontWeight: 700 }}>Tổng cộng</Typography>
                <Typography sx={{ fontWeight: 800, fontSize: 18, color: 'warning.dark' }}>{fCurrency(a.grand_total ?? order.total ?? 0)}</Typography>
              </Stack>
            </Stack>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={`Payment transactions (${payments.length})`}>
            {payments.length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa có transaction.</Typography>
            ) : (
              <Stack spacing={0.75}>
                {payments.map((p, k) => (
                  <Stack key={k} direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body2" sx={{ fontSize: 12.5, fontWeight: 600 }}>{p.gateway ?? p.method ?? 'Payment'}</Typography>
                      <Typography variant="caption" color="text.disabled" sx={{ fontFamily: 'monospace', fontSize: 10.5 }}>{p.ref_id ?? p._id}</Typography>
                    </Box>
                    <Stack alignItems="flex-end">
                      <Typography sx={{ fontWeight: 700 }}>{fCurrency(p.amount ?? 0)}</Typography>
                      <Chip label={p.status} size="small" sx={{ height: 16, fontSize: 9.5 }} />
                    </Stack>
                  </Stack>
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>

        {installments.length > 0 && (
          <Grid size={{ xs: 12, md: 6 }}>
            <SectionCard title="Trả góp">
              {installments.map((p, k) => (
                <Typography key={k} variant="body2">{p.name ?? `Kế hoạch ${k + 1}`} · {p.terms ?? '—'} kỳ · đã trả {p.paid_count ?? 0}/{p.total_count ?? p.terms ?? 0}</Typography>
              ))}
            </SectionCard>
          </Grid>
        )}

        {(order.promotions_applied ?? []).length > 0 && (
          <Grid size={{ xs: 12, md: 6 }}>
            <SectionCard title="Khuyến mãi đã áp dụng">
              <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
                {order.promotions_applied.map((pr, k) => (
                  <Tooltip key={k} title={pr.name}>
                    <Chip label={`${pr.code} · -${fCurrency(pr.amount)}`} size="small" color="success" variant="outlined" />
                  </Tooltip>
                ))}
              </Stack>
            </SectionCard>
          </Grid>
        )}

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title="Hoá đơn điện tử">
            {einvoices.length === 0 ? (
              <Stack direction="row" spacing={1} alignItems="center">
                <Chip label="Chưa xuất" size="small" color="warning" />
                <Button size="small" variant="outlined" startIcon={<Iconify icon="solar:file-text-linear" width={14} />}>Xuất hoá đơn</Button>
              </Stack>
            ) : (
              <Stack spacing={0.5}>
                {einvoices.map((e, k) => (
                  <Stack key={k} direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{e.invoice_no}</Typography>
                    <Button size="small" startIcon={<Iconify icon="solar:file-download-linear" width={14} />}>PDF</Button>
                  </Stack>
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>
      </Grid>

      <Divider sx={{ my: 2 }}>
        <Chip label="HẬU MÃI" size="small" sx={{ fontWeight: 800, letterSpacing: 0.8 }} />
      </Divider>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={`Return request (${returns.length})`}>
            {returns.length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa có yêu cầu đổi trả.</Typography>
            ) : (
              <Stack spacing={0.5}>
                {returns.map((r, k) => (
                  <Stack key={k} direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" sx={{ fontSize: 12.5 }}>{r.code ?? r._id} · {r.reason ?? '—'}</Typography>
                    <Chip label={r.status} size="small" />
                  </Stack>
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title="Review của đơn">
            {!review ? (
              <Typography variant="caption" color="text.disabled">Khách chưa review.</Typography>
            ) : (
              <Box>
                <Stack direction="row" spacing={0.5} alignItems="center">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Iconify key={i} icon="solar:star-bold" width={14} sx={{ color: i < (review.rating ?? 0) ? '#F59E0B' : 'grey.300' }} />
                  ))}
                </Stack>
                <Typography variant="body2" sx={{ mt: 0.5 }}>{review.content ?? review.comment}</Typography>
              </Box>
            )}
          </SectionCard>
        </Grid>

        <Grid size={12}>
          <SectionCard title={`Notification log (${notifications.length})`}>
            {notifications.length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa gửi notification nào.</Typography>
            ) : (
              <Stack spacing={0.5}>
                {notifications.map((n, k) => (
                  <Stack key={k} direction="row" justifyContent="space-between" alignItems="center">
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Iconify icon={n.channel === 'email' ? 'solar:letter-linear' : n.channel === 'sms' ? 'solar:chat-line-linear' : 'solar:bell-linear'} width={14} />
                      <Typography variant="body2" sx={{ fontSize: 12.5 }}>{n.subject ?? n.template_name ?? n.template_code}</Typography>
                    </Stack>
                    <Typography variant="caption" color="text.disabled">{fToNow(n.sent_at ?? n.created_at)}</Typography>
                  </Stack>
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>
      </Grid>
    </Stack>
  );
}
```

- [ ] **Step 2: Verify lint**

Run: `yarn lint src/views/admin/order/detail/tabs/finance-aftersale-tab.jsx`
Expected: Pass.

---

## Task 13: Activity drawer + FAB

**Files:**
- Create: `src/views/admin/order/detail/activity-drawer/activity-drawer.jsx`

- [ ] **Step 1: FAB + Drawer 400px + 2 tab (status log · ghi chú nội bộ)**

```javascript
'use client';
import { useState } from 'react';
import { Avatar, Badge, Box, Button, Drawer, Fab, IconButton, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import { Iconify } from 'src/components/iconify';
import { fDateTime, fToNow } from 'src/utils/format-time';
import { STAGES } from '../pipeline-stepper';

export function ActivityFab({ order, onClick }) {
  const count = order?.status_history?.length ?? 0;
  return (
    <Fab color="primary" onClick={onClick} sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1200 }}>
      <Badge badgeContent={count} color="warning" max={99}>
        <Iconify icon="solar:chat-round-dots-bold" width={22} />
      </Badge>
    </Fab>
  );
}

export function ActivityDrawer({ open, onClose, order }) {
  const [tab, setTab] = useState('status');
  const [notes, setNotes] = useState([]);
  const [draft, setDraft] = useState('');
  const history = order?.status_history ?? [];

  const send = () => {
    if (!draft.trim()) return;
    setNotes((ns) => [...ns, { by: 'me', text: draft.trim(), at: new Date().toISOString() }]);
    setDraft('');
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ sx: { width: { xs: '100%', sm: 400 } } }}>
      <Stack sx={{ height: '100%' }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Typography sx={{ flex: 1, fontWeight: 700 }}>Nhật ký · {order?.order_no}</Typography>
          <IconButton size="small" onClick={onClose}><Iconify icon="solar:close-circle-linear" width={18} /></IconButton>
        </Stack>

        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 1, borderBottom: 1, borderColor: 'divider' }}>
          <Tab value="status" label={`Trạng thái (${history.length})`} />
          <Tab value="notes"  label={`Ghi chú (${notes.length})`} />
        </Tabs>

        <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          {tab === 'status' && (
            <Stack spacing={1.5}>
              {history.slice().reverse().map((ev, k) => {
                const stage = STAGES.find((s) => s.id === ev.status);
                return (
                  <Stack key={k} direction="row" spacing={1.25} alignItems="flex-start">
                    <Avatar sx={{ width: 28, height: 28, bgcolor: (stage?.color ?? '#9CA3AF') + '22', color: stage?.color ?? '#6B7280' }}>
                      <Iconify icon={stage?.icon ?? 'solar:clock-circle-linear'} width={14} />
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{ev.label ?? stage?.label ?? ev.status}</Typography>
                      <Typography variant="caption" color="text.disabled">{fToNow(ev.at)} · {fDateTime(ev.at)} · {ev.actor}</Typography>
                    </Box>
                  </Stack>
                );
              })}
            </Stack>
          )}

          {tab === 'notes' && (
            <Stack spacing={1}>
              {notes.length === 0 ? (
                <Typography variant="caption" color="text.disabled">Chưa có ghi chú nội bộ.</Typography>
              ) : notes.map((n, k) => (
                <Box key={k} sx={{ p: 1.25, borderRadius: 1.5, bgcolor: 'primary.lighter', color: 'primary.darker' }}>
                  <Typography variant="body2">{n.text}</Typography>
                  <Typography variant="caption" sx={{ opacity: 0.7, fontSize: 10.5 }}>{fToNow(n.at)}</Typography>
                </Box>
              ))}
            </Stack>
          )}
        </Box>

        {tab === 'notes' && (
          <Stack direction="row" spacing={1} sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
            <TextField
              size="small" fullWidth multiline maxRows={4}
              value={draft} onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder="Ghi chú nội bộ · Enter để gửi"
            />
            <Button variant="contained" onClick={send} disabled={!draft.trim()}>Gửi</Button>
          </Stack>
        )}
      </Stack>
    </Drawer>
  );
}
```

- [ ] **Step 2: Verify lint**

Run: `yarn lint src/views/admin/order/detail/activity-drawer/activity-drawer.jsx`
Expected: Pass.

---

## Task 14: Wire page.jsx + visual verification

**Files:**
- Modify: `src/app/admin/order/[id]/page.jsx`

- [ ] **Step 1: Đổi import**

```javascript
import { OrderDetailSplitView } from 'src/views/admin/order/detail/order-detail-split-view';
export const metadata = { title: 'Chi tiết đơn · PNJ Admin' };
export default function Page({ params }) { return <OrderDetailSplitView id={params.id} />; }
```

- [ ] **Step 2: Lint full module**

Run: `yarn lint src/views/admin/order/detail src/app/admin/order src/actions/admin/order.js src/mock-data/orders.js`
Expected: Pass. Fix mọi import-order / unused-import lỗi báo.

- [ ] **Step 3: Visual check trong dev**

Run: `yarn dev` (port 5002)
Mở: `http://localhost:5002/admin/order/order-1000` (dùng mock id đầu tiên)

Checklist nhìn mắt:
- Pipeline stepper ngang sticky, không bị che khi scroll.
- Rail trái 280px sticky, grand total đọc được, 4 action đủ (Chuyển trạng thái / Hoàn tiền / In phiếu / Thêm).
- 5 tab chuyển mượt. Mỗi tab render card đúng theo spec.
- FAB 💬 bottom-right mở drawer phải, 2 tab trong drawer hoạt động.
- Resize < 1200px: rail thành row trên cùng, tab vẫn OK.
- Mở `order-1001`, `order-1005`, `order-1012` để kiểm trường hợp: khác status, có pickup store, có cert vs không.

- [ ] **Step 4: Rollback plan nếu vỡ**

Nếu split-view có lỗi runtime: đổi tạm `page.jsx` về `import { OrderDetailPipelineView } from 'src/views/admin/order/order-detail-pipeline-view';` (file cũ vẫn còn). Mở ticket cleanup xoá file cũ sau khi UI đã ổn ≥ 1 tuần.

---

## Self-Review

- **Spec coverage:** Mỗi section của spec (layout, rail, 5 tab, drawer, data contract, states, responsive, scope) đều có task tương ứng (tasks 1-14).
- **No placeholders:** Mỗi task có code snippet cụ thể hoặc path file.
- **Type consistency:** `STAGES` export từ `pipeline-stepper.jsx` dùng chung bởi tabs + popover + drawer. `useGetOrderCrossModule` trả shape `{loyalty, reviews, returns, notifications, movements, payments, einvoices, installments}` — nhất quán giữa tab 3/4/5.
- **Risks noted trong spec:**
  - Permission guard chưa wire (sẽ TODO khi API refund có thật).
  - Cross-module mock có thể thiếu `order_id`/`customer_id` ở mock list — hook trả `[]`, không crash.
  - `adminPaths.customer?.detail?.()` có thể chưa tồn tại — fallback `/admin/customer/${id}`.
