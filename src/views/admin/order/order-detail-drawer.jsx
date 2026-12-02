// src/views/admin/order/order-detail-drawer.jsx
// Wide right-anchored drawer for order detail — inspired by zeno-crm-fe ads-account-detail shell.
// Toolbar + Pipeline stepper + Hero + 6 tabs + scroll body + sticky footer.
// All icons via @mui/icons-material Outlined. Soft tone, radius 1, shadow minimal.

'use client';

import { useRef, useMemo, useState } from 'react';

import PaidOutlined from '@mui/icons-material/PaidOutlined';
import LinkOutlined from '@mui/icons-material/LinkOutlined';
import UndoOutlined from '@mui/icons-material/UndoOutlined';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import PrintOutlined from '@mui/icons-material/PrintOutlined';
import CancelOutlined from '@mui/icons-material/CancelOutlined';
import ContentCopyTwoTone from '@mui/icons-material/ContentCopy';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import ReceiptOutlined from '@mui/icons-material/ReceiptOutlined';
import MoreVertOutlined from '@mui/icons-material/MoreVertOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import LanguageOutlined from '@mui/icons-material/LanguageOutlined';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import ArrowBackOutlined from '@mui/icons-material/ArrowBackOutlined';
import AutorenewOutlined from '@mui/icons-material/AutorenewOutlined';
import SwapHorizOutlined from '@mui/icons-material/SwapHorizOutlined';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import ShoppingBagOutlined from '@mui/icons-material/ShoppingBagOutlined';
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined';
import MailOutlineOutlined from '@mui/icons-material/MailOutlineOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import PermIdentityOutlined from '@mui/icons-material/PermIdentityOutlined';
import SupportAgentOutlined from '@mui/icons-material/SupportAgentOutlined';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import PersonOutlineOutlined from '@mui/icons-material/PersonOutlineOutlined';
import PhoneForwardedOutlined from '@mui/icons-material/PhoneForwardedOutlined';
import {
  Box, Tab, Tabs, Chip, Menu, Stack, Avatar, Button, Drawer, Divider,
  MenuItem, IconButton, Typography,
} from '@mui/material';

import { fDateTime } from 'src/utils/format-time';

import { useGetCustomerById, useGetOrderCrossModule } from 'src/actions/admin/order';

import { Scrollbar } from 'src/components/scrollbar';

import { OverviewTab } from './detail/tabs/overview-tab';
import { FulfillmentTab } from './detail/tabs/fulfillment-tab';
import { Customer360Tab } from './detail/tabs/customer-360-tab';
import { ProductsCertTab } from './detail/tabs/products-cert-tab';
import { STAGES, PipelineStepper } from './detail/pipeline-stepper';
import { RefundFormDrawer } from './detail/rail/refund-form-drawer';
import { ActivityPanel } from './detail/activity-drawer/activity-drawer';
import { FinanceAftersaleTab } from './detail/tabs/finance-aftersale-tab';
import { TransitionStatusPopover } from './detail/rail/transition-status-popover';

const PAYMENT_LABEL = { paid: 'Đã thanh toán', pending: 'Chờ thanh toán', failed: 'Thất bại', refunded: 'Đã hoàn' };

const CHANNEL_LABEL = { web: 'Website', app: 'Mobile App', store_order: 'Tại cửa hàng', hotline: 'Hotline' };

const TABS = [
  { key: 'overview',    Icon: DashboardOutlined,      label: 'Tổng quan' },
  { key: 'products',    Icon: ShoppingBagOutlined,    label: 'Sản phẩm & Cert' },
  { key: 'customer',    Icon: PermIdentityOutlined,   label: 'Khách 360' },
  { key: 'fulfillment', Icon: LocalShippingOutlined,  label: 'Giao nhận' },
  { key: 'finance',     Icon: PaidOutlined,           label: 'Tài chính & Hậu mãi' },
  { key: 'activity',    Icon: HistoryOutlined,        label: 'Nhật ký' },
];

// ---------- Hero ----------

function HeroHeader({ order, customer }) {
  const stage = STAGES.find((s) => s.id === order.status);
  const StageIcon = stage?.Icon ?? ScheduleOutlined;

  return (
    <Box sx={{ px: { xs: 2, md: 3 }, pt: 2, pb: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
      <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" sx={{ rowGap: 0.75 }}>
        <Typography sx={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 700, letterSpacing: 0.3 }}>
          {order.order_no}
        </Typography>
        <Chip
          size="small"
          variant="outlined"
          icon={<StageIcon sx={{ fontSize: 14 }} />}
          label={stage?.label ?? order.status}
          sx={{ height: 20, fontSize: 11, fontWeight: 500, borderColor: stage?.color, color: stage?.color, '& .MuiChip-icon': { color: 'inherit' } }}
        />
        <Chip
          size="small" variant="outlined"
          label={PAYMENT_LABEL[order.payment?.status] ?? order.payment?.status}
          sx={{ height: 20, fontSize: 11, fontWeight: 500 }}
        />
        {order.fulfillment?.express_3h && (
          <Chip size="small" variant="outlined" color="success" label="PNJ Fast 3H" sx={{ height: 22, fontWeight: 500 }} />
        )}
        {order.fulfillment?.method === 'pickup' && (
          <Chip size="small" variant="outlined" label="Nhận tại cửa hàng" sx={{ height: 22, fontWeight: 500 }} />
        )}
      </Stack>

      <Stack direction="row" spacing={3} flexWrap="wrap" sx={{ mt: 1.5, rowGap: 1 }}>
        <Meta Icon={CalendarMonthOutlined} label="Đặt lúc" value={fDateTime(order.created_at)} />
        <Meta Icon={LanguageOutlined} label="Kênh" value={CHANNEL_LABEL[order.channel] ?? order.channel} />
        <Meta
          Icon={PersonOutlineOutlined}
          label="Khách hàng"
          value={
            <Stack direction="row" spacing={0.5} alignItems="center">
              <Avatar sx={{ width: 20, height: 20, bgcolor: 'grey.200', fontSize: 11 }}>
                {order.buyer?.full_name?.[0]}
              </Avatar>
              <Box component="span">{order.buyer?.full_name}</Box>
              {customer?.tier && (
                <Chip label={customer.tier} size="small" variant="outlined" sx={{ height: 16, fontSize: 9.5, fontWeight: 500 }} />
              )}
            </Stack>
          }
        />
        <Meta Icon={PhoneOutlined} label="SĐT" value={order.buyer?.phone} mono />
        {order.fulfillment?.source_store_name && (
          <Meta Icon={StorefrontOutlined} label="Kho xuất" value={order.fulfillment.source_store_name} />
        )}
        {order.assigned_to?.name && (
          <Meta Icon={SupportAgentOutlined} label="Phụ trách" value={order.assigned_to.name} />
        )}
        {order.priority && order.priority !== 'normal' && (
          <Chip
            size="small" variant="outlined"
            color={order.priority === 'vip' ? 'warning' : 'error'}
            label={order.priority === 'vip' ? 'KHÁCH VIP' : 'ƯU TIÊN KHẨN'}
            sx={{ height: 20, fontSize: 10.5, fontWeight: 600, letterSpacing: 0.4 }}
          />
        )}
      </Stack>
    </Box>
  );
}

function Meta({ Icon, label, value, mono }) {
  return (
    <Stack direction="row" spacing={0.75} alignItems="center" sx={{ minWidth: 0 }}>
      <Icon sx={{ fontSize: 14, color: 'text.disabled' }} />
      <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 10.5, letterSpacing: 0.3, textTransform: 'uppercase', fontWeight: 600 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontSize: 12.5, fontWeight: 500, fontFamily: mono ? 'monospace' : undefined }} noWrap>
        {value ?? '—'}
      </Typography>
    </Stack>
  );
}

// ---------- Tab bar (MUI) ----------

function TabBar({ value, onChange, counts }) {
  return (
    <Tabs
      value={value}
      onChange={(_, v) => onChange(v)}
      variant="scrollable"
      scrollButtons="auto"
      sx={{
        px: { xs: 1.5, md: 3 },
        borderBottom: 1, borderColor: 'divider',
        bgcolor: 'background.paper',
        minHeight: 44,
        '& .MuiTabs-flexContainer': { gap: 0.5 },
        '& .MuiTab-root': {
          minHeight: 44, minWidth: 'auto', textTransform: 'none',
          fontSize: 13, fontWeight: 500,
          px: 1, mr: 0,
        },
        '& .MuiTab-root.Mui-selected': { fontWeight: 600 },
        '& .MuiTabs-indicator': { backgroundColor: 'text.primary', height: 2 },
      }}
    >
      {TABS.map((t) => {
        const Icon = t.Icon;
        return (
          <Tab
            key={t.key}
            value={t.key}
            iconPosition="start"
            icon={<Icon sx={{ fontSize: 16 }} />}
            label={
              counts?.[t.key] != null
                ? (
                  <Stack component="span" direction="row" spacing={0.75} alignItems="center">
                    <span>{t.label}</span>
                    <Box component="span" sx={{
                      px: 0.75, py: 0.125, borderRadius: 0.5, fontSize: 10, fontWeight: 600,
                      bgcolor: 'grey.100', color: 'text.secondary',
                    }}>
                      {counts[t.key]}
                    </Box>
                  </Stack>
                )
                : t.label
            }
          />
        );
      })}
    </Tabs>
  );
}

// ---------- Main ----------

export function OrderDetailDrawer({ open, onClose, order, onUpdateStatus }) {
  const [tab, setTab] = useState('overview');
  const [moreAnchor, setMoreAnchor] = useState(null);
  const [refundOpen, setRefundOpen] = useState(false);
  const [transitionOpen, setTransitionOpen] = useState(false);
  const transitionBtnRef = useRef(null);
  const cross = useGetOrderCrossModule(order);
  const { data: customer } = useGetCustomerById(order?.customer_id);

  const counts = useMemo(() => ({
    products: order?.items?.length ?? 0,
    fulfillment: order?.fulfillment?.tracking_events?.length || null,
    finance: ((cross?.returns?.length ?? 0) + (cross?.payments?.length ?? 0)) || null,
    activity: order?.status_history?.length ?? null,
  }), [order, cross]);

  if (!order) return null;

  return (
    <>
      <Drawer
        anchor="right"
        open={open}
        onClose={onClose}
        PaperProps={{
          sx: {
            width: { xs: '100%', md: 'min(1080px, 100vw)' },
            display: 'flex', flexDirection: 'column',
            bgcolor: 'grey.50',
            overflow: 'hidden',
          },
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1} sx={{ px: { xs: 2, md: 3 }, py: 1.25, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
          <IconButton size="small" onClick={onClose} sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
            <ArrowBackOutlined sx={{ fontSize: 16 }} />
          </IconButton>
          <Box sx={{ flex: 1 }} />
          <Button
            ref={transitionBtnRef}
            size="small" variant="contained"
            startIcon={<AutorenewOutlined sx={{ fontSize: 16 }} />}
            onClick={() => (onUpdateStatus ? onUpdateStatus(order) : setTransitionOpen(true))}
          >
            Chuyển trạng thái
          </Button>
          <Button
            size="small" variant="outlined" color="error"
            startIcon={<UndoOutlined sx={{ fontSize: 16 }} />}
            onClick={() => setRefundOpen(true)}
          >
            Hoàn tiền
          </Button>
          <Button size="small" variant="outlined" color="inherit" startIcon={<PrintOutlined sx={{ fontSize: 16 }} />}>
            In phiếu
          </Button>
          <IconButton size="small" onClick={(e) => setMoreAnchor(e.currentTarget)} sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
            <MoreVertOutlined sx={{ fontSize: 16 }} />
          </IconButton>
          <Menu anchorEl={moreAnchor} open={!!moreAnchor} onClose={() => setMoreAnchor(null)} slotProps={{ paper: { sx: { minWidth: 240 } } }}>
            <MenuItem onClick={() => { navigator.clipboard?.writeText(window.location.href); setMoreAnchor(null); }}>
              <LinkOutlined sx={{ fontSize: 16, mr: 1 }} /> Sao chép liên kết đơn
            </MenuItem>
            <MenuItem onClick={() => { navigator.clipboard?.writeText(order.order_no); setMoreAnchor(null); }}>
              <ContentCopyOutlined sx={{ fontSize: 16, mr: 1 }} /> Sao chép mã đơn
            </MenuItem>
            <Divider />
            <MenuItem onClick={() => setMoreAnchor(null)}>
              <PhoneForwardedOutlined sx={{ fontSize: 16, mr: 1 }} /> Gọi khách
            </MenuItem>
            <MenuItem onClick={() => setMoreAnchor(null)}>
              <MailOutlineOutlined sx={{ fontSize: 16, mr: 1 }} /> Gửi lại email xác nhận
            </MenuItem>
            <MenuItem onClick={() => setMoreAnchor(null)}>
              <DescriptionOutlined sx={{ fontSize: 16, mr: 1 }} /> Gửi lại hoá đơn qua email
            </MenuItem>
            <Divider />
            <MenuItem onClick={() => setMoreAnchor(null)}>
              <ReceiptOutlined sx={{ fontSize: 16, mr: 1 }} /> Tạo yêu cầu đổi / trả
            </MenuItem>
            <MenuItem onClick={() => setMoreAnchor(null)}>
              <ContentCopyTwoTone sx={{ fontSize: 16, mr: 1 }} /> Nhân bản đơn
            </MenuItem>
            <MenuItem onClick={() => setMoreAnchor(null)}>
              <SwapHorizOutlined sx={{ fontSize: 16, mr: 1 }} /> Gán nhân sự phụ trách
            </MenuItem>
            <Divider />
            <MenuItem onClick={() => setMoreAnchor(null)} sx={{ color: 'error.main' }}>
              <CancelOutlined sx={{ fontSize: 16, mr: 1 }} /> Huỷ đơn hàng
            </MenuItem>
          </Menu>
        </Stack>

        <Box sx={{ px: { xs: 2, md: 3 }, py: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
          <PipelineStepper currentStatus={order.status} />
        </Box>

        <HeroHeader order={order} customer={customer} />

        <TabBar value={tab} onChange={setTab} counts={counts} />

        <Scrollbar sx={{ flex: 1, minHeight: 0, bgcolor: 'grey.50' }}>
          <Box sx={{ p: { xs: 2, md: 3 }, pb: { xs: 10, md: 10 } }}>
            {tab === 'overview'    && <OverviewTab order={order} cross={cross} onGoTab={setTab} />}
            {tab === 'products'    && <ProductsCertTab order={order} />}
            {tab === 'customer'    && <Customer360Tab order={order} cross={cross} />}
            {tab === 'fulfillment' && <FulfillmentTab order={order} cross={cross} />}
            {tab === 'finance'     && <FinanceAftersaleTab order={order} cross={cross} />}
            {tab === 'activity'    && <ActivityPanel order={order} />}
          </Box>
        </Scrollbar>

        <Stack
          direction="row" spacing={1.5} alignItems="center"
          sx={{
            position: 'absolute', left: 0, right: 0, bottom: 0,
            px: { xs: 2, md: 3 }, py: 1.5,
            borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper',
          }}
        >
          <ScheduleOutlined sx={{ fontSize: 16, color: 'text.disabled' }} />
          <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>
            {order.sla_deadline
              ? <>Hạn SLA: <b>{fDateTime(order.sla_deadline)}</b></>
              : <>Không có SLA</>}
          </Typography>
          <Button variant="outlined" color="inherit" size="small" onClick={onClose} startIcon={<CloseOutlined sx={{ fontSize: 16 }} />}>
            Đóng
          </Button>
        </Stack>
      </Drawer>

      <RefundFormDrawer open={refundOpen} onClose={() => setRefundOpen(false)} order={order} />
      <TransitionStatusPopover anchorEl={transitionBtnRef.current} open={transitionOpen} onClose={() => setTransitionOpen(false)} order={order} />
    </>
  );
}
