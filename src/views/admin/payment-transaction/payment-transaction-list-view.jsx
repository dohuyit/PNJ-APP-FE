'use client';

import { useMemo, useState } from 'react';

import {
  Box, Chip, Divider, Grid, IconButton, Stack, Tooltip, Typography,
} from '@mui/material';

import { adminPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fmtVND, fmtDateTime, fmtRelative, fmtNumber } from 'src/utils/format';

import { SimpleListView } from 'src/views/admin/_shared/simple-list-view';

import { Iconify } from 'src/components/iconify';
import { Label } from 'src/components/common/label';
import { mockPaymentTransactions } from 'src/mock-data';

import { PaymentTransactionDetailDrawer } from './payment-transaction-detail-drawer';

const paymentTransactionsList = mockPaymentTransactions;

const GW = {
  vnpay:     { label: 'VNPay',   color: '#1D4ED8', bg: 'rgba(29,78,216,0.08)',  icon: 'solar:card-linear' },
  momo:      { label: 'MoMo',    color: '#D1366B', bg: 'rgba(209,54,107,0.08)', icon: 'solar:wallet-linear' },
  zalopay:   { label: 'ZaloPay', color: '#008FE5', bg: 'rgba(0,143,229,0.08)',  icon: 'solar:chat-line-linear' },
  cod:       { label: 'COD',     color: '#637381', bg: 'rgba(99,115,129,0.08)', icon: 'solar:hand-stars-linear' },
  card_intl: { label: 'Thẻ QT',  color: '#B76E00', bg: 'rgba(183,110,0,0.08)',  icon: 'solar:card-2-linear' },
};
const gwMeta = (g) => GW[g] ?? { label: g ?? '—', color: '#637381', bg: 'rgba(99,115,129,0.08)', icon: 'solar:card-linear' };

const TYPE = {
  auth:   { label: 'Giữ chỗ', color: 'info',    icon: 'solar:lock-password-linear' },
  charge: { label: 'Thu',     color: 'success', icon: 'solar:arrow-down-linear' },
  refund: { label: 'Hoàn',    color: 'warning', icon: 'solar:arrow-up-linear' },
};

const STATUS = {
  success:  { label: 'Thành công', color: 'success' },
  pending:  { label: 'Đang chờ',    color: 'warning' },
  failed:   { label: 'Thất bại',    color: 'error' },
  refunded: { label: 'Đã hoàn',     color: 'info' },
};

const makeColumns = ({ onView } = {}) => [
  {
    field: 'reference', headerName: 'Mã GD', width: 200,
    renderCell: (p) => (
      <Stack>
        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 12.5 }}>
          {p.row.reference ?? '-'}
        </Typography>
        <Typography variant="caption" sx={{ fontSize: 10.5, color: 'text.disabled', fontFamily: 'monospace' }}>
          {p.row.gateway_ref ?? ''}
        </Typography>
      </Stack>
    ),
  },
  {
    field: 'gateway', headerName: 'Gateway', width: 150,
    renderCell: (p) => {
      const g = gwMeta(p.row.gateway);
      return (
        <Stack direction="row" spacing={1} alignItems="center">
          <Box sx={{
            width: 26, height: 26, borderRadius: 0.75,
            display: 'grid', placeItems: 'center',
            bgcolor: g.bg, color: g.color, flexShrink: 0,
          }}>
            <Iconify icon={g.icon} width={14} />
          </Box>
          <Typography variant="body2" sx={{ fontSize: 12.5, fontWeight: 600 }}>{g.label}</Typography>
        </Stack>
      );
    },
  },
  {
    field: 'order_no', headerName: 'Đơn', width: 160,
    renderCell: (p) => p.row.order_no ? (
      <Typography
        component={RouterLink}
        href={adminPaths.order.detail(p.row.order_id ?? '')}
        variant="body2"
        sx={{
          fontFamily: 'monospace', fontWeight: 600, fontSize: 12.5,
          color: 'primary.main', textDecoration: 'none',
          '&:hover': { textDecoration: 'underline' },
        }}
      >
        {p.row.order_no}
      </Typography>
    ) : <Typography variant="caption" color="text.disabled">—</Typography>,
  },
  {
    field: 'type', headerName: 'Loại', width: 110,
    renderCell: (p) => {
      const t = TYPE[p.row.type] ?? { label: p.row.type, color: 'default', icon: 'solar:tag-linear' };
      return (
        <Chip
          icon={<Iconify icon={t.icon} width={12} />}
          label={t.label}
          size="small"
          color={t.color}
          variant="outlined"
          sx={{ height: 22, fontSize: 11, fontWeight: 600 }}
        />
      );
    },
  },
  {
    field: 'amount', headerName: 'Số tiền', width: 180, align: 'right', headerAlign: 'right',
    renderCell: (p) => {
      const isRefund = p.row.type === 'refund';
      const sign = isRefund ? '-' : '+';
      return (
        <Stack alignItems="flex-end" spacing={0.25}>
          <Typography
            variant="body2"
            sx={{
              fontFamily: 'monospace', fontWeight: 800, fontSize: 13,
              color: isRefund ? 'warning.dark' : 'success.dark',
            }}
          >
            {sign}{fmtVND(p.row.amount ?? 0)}
          </Typography>
          {p.row.fee != null && (
            <Typography variant="caption" sx={{ fontSize: 10.5, color: 'text.disabled', fontFamily: 'monospace' }}>
              Phí: {fmtVND(p.row.fee)}
            </Typography>
          )}
        </Stack>
      );
    },
  },
  {
    field: 'net_amount', headerName: 'Net', width: 150, align: 'right', headerAlign: 'right',
    renderCell: (p) => (
      <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: 12, color: 'text.secondary' }}>
        {fmtVND(p.row.net_amount ?? p.row.amount ?? 0)}
      </Typography>
    ),
  },
  {
    field: 'status', headerName: 'Trạng thái', width: 130,
    renderCell: (p) => {
      const s = STATUS[p.row.status] ?? { label: p.row.status, color: 'default' };
      return <Label color={s.color} variant="filled">{s.label}</Label>;
    },
  },
  {
    field: 'created_at', headerName: 'Thời gian', width: 170,
    renderCell: (p) => (
      <Stack>
        <Typography variant="body2" sx={{ fontSize: 12 }}>{fmtRelative(p.row.created_at)}</Typography>
        <Typography variant="caption" sx={{ fontSize: 10.5, color: 'text.disabled' }}>
          {p.row.settled_at ? `Settled ${fmtDateTime(p.row.settled_at)}` : '—'}
        </Typography>
      </Stack>
    ),
  },
  {
    field: 'actions', headerName: '', width: 110, align: 'center', sortable: false,
    renderCell: (p) => (
      <Stack direction="row" spacing={0.25}>
        <Tooltip title="Xem chi tiết">
          <IconButton size="small" onClick={() => onView?.(p.row)}>
            <Iconify icon="solar:eye-linear" width={15} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Sao chép mã giao dịch">
          <IconButton size="small" onClick={() => navigator.clipboard?.writeText(p.row.reference ?? '')}>
            <Iconify icon="solar:copy-linear" width={14} />
          </IconButton>
        </Tooltip>
        {p.row.status === 'success' && p.row.type !== 'refund' && (
          <Tooltip title="Hoàn tiền">
            <IconButton size="small" sx={{ color: 'warning.main' }}>
              <Iconify icon="solar:undo-left-round-linear" width={14} />
            </IconButton>
          </Tooltip>
        )}
      </Stack>
    ),
  },
];

const GATEWAY_OPTS = [
  { value: 'all', label: 'Tất cả gateway', icon: 'solar:layers-minimalistic-linear' },
  { value: 'vnpay',     label: 'VNPay',   icon: 'solar:card-linear' },
  { value: 'momo',      label: 'MoMo',    icon: 'solar:wallet-linear' },
  { value: 'zalopay',   label: 'ZaloPay', icon: 'solar:chat-line-linear' },
  { value: 'cod',       label: 'COD',     icon: 'solar:hand-stars-linear' },
  { value: 'card_intl', label: 'Thẻ QT',  icon: 'solar:card-2-linear' },
];

const STATUS_OPTS = [
  { value: 'all',      label: 'Tất cả trạng thái', icon: 'solar:layers-minimalistic-linear' },
  { value: 'success',  label: 'Thành công',         dot: 'success.main' },
  { value: 'pending',  label: 'Đang chờ',           dot: 'warning.main' },
  { value: 'failed',   label: 'Thất bại',           dot: 'error.main' },
  { value: 'refunded', label: 'Đã hoàn',            dot: 'info.main' },
];

const TYPE_OPTS = [
  { value: 'all',    label: 'Tất cả loại',    icon: 'solar:layers-minimalistic-linear' },
  { value: 'charge', label: 'Thu',             icon: 'solar:arrow-down-linear' },
  { value: 'auth',   label: 'Giữ chỗ',         icon: 'solar:lock-password-linear' },
  { value: 'refund', label: 'Hoàn tiền',       icon: 'solar:arrow-up-linear' },
];

function KpiTile({ icon, label, value, sub, tone = 'primary' }) {
  return (
    <Box sx={{
      p: { xs: 1.5, md: 2 },
      bgcolor: 'background.paper',
      borderRight: { md: 1 }, borderBottom: { xs: 1, md: 0 }, borderColor: 'divider',
      '&:last-child': { borderRight: 0 },
    }}>
      <Stack direction="row" spacing={1.25} alignItems="flex-start">
        <Box sx={{
          width: 32, height: 32, borderRadius: 0.75,
          display: 'grid', placeItems: 'center',
          bgcolor: `${tone}.lighter`, color: `${tone}.dark`, flexShrink: 0,
        }}>
          <Iconify icon={icon} width={16} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: 'text.disabled', letterSpacing: 0.4, textTransform: 'uppercase', lineHeight: 1.2 }}>
            {label}
          </Typography>
          <Typography sx={{ fontSize: 16, fontWeight: 800, color: 'text.primary', lineHeight: 1.3, fontVariantNumeric: 'tabular-nums' }} noWrap>
            {value}
          </Typography>
          {sub && (
            <Typography sx={{ fontSize: 10.5, color: 'text.disabled', mt: 0.25, lineHeight: 1.3 }} noWrap>
              {sub}
            </Typography>
          )}
        </Box>
      </Stack>
    </Box>
  );
}

export function PaymentTransactionListView({ embedded = false } = {}) {
  const [gateway, setGateway] = useState('all');
  const [status, setStatus] = useState('all');
  const [type, setType] = useState('all');
  const [viewing, setViewing] = useState(null);

  const columns = useMemo(() => makeColumns({ onView: setViewing }), []);

  const rows = useMemo(() => {
    let r = paymentTransactionsList;
    if (gateway !== 'all') r = r.filter((t) => t.gateway === gateway);
    if (status !== 'all')  r = r.filter((t) => t.status === status);
    if (type !== 'all')    r = r.filter((t) => t.type === type);
    return r;
  }, [gateway, status, type]);

  const kpi = useMemo(() => {
    const total = paymentTransactionsList.length;
    const totalVolume = paymentTransactionsList.reduce((s, t) => s + (t.amount ?? 0), 0);
    const settled = paymentTransactionsList.filter((t) => t.status === 'success');
    const settledAmount = settled.reduce((s, t) => s + (t.net_amount ?? t.amount ?? 0), 0);
    const refunded = paymentTransactionsList.filter((t) => t.type === 'refund' || t.status === 'refunded');
    const refundedAmount = refunded.reduce((s, t) => s + (t.amount ?? 0), 0);
    const failed = paymentTransactionsList.filter((t) => t.status === 'failed').length;
    const successRate = total > 0 ? (settled.length / total) * 100 : 0;
    return { total, totalVolume, settledAmount, refundedAmount, failed, successRate };
  }, []);

  const subtitle = `${fmtNumber(kpi.total)} giao dịch · ${fmtVND(kpi.totalVolume)} GMV · tỉ lệ thành công ${kpi.successRate.toFixed(1)}%`;

  return (
    <>
      {/* KPI strip */}
      <Box sx={{
        borderBottom: 1, borderColor: 'divider',
        bgcolor: 'grey.50',
      }}>
        <Grid container spacing={0}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <KpiTile
              icon="solar:card-linear"
              label="Tổng GD"
              value={fmtNumber(kpi.total)}
              sub={`${kpi.failed} thất bại`}
              tone="primary"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <KpiTile
              icon="solar:dollar-linear"
              label="Tổng volume"
              value={fmtVND(kpi.totalVolume)}
              sub="Tổng số tiền giao dịch"
              tone="info"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <KpiTile
              icon="solar:check-circle-linear"
              label="Đã settle"
              value={fmtVND(kpi.settledAmount)}
              sub={`Tỉ lệ ${kpi.successRate.toFixed(1)}%`}
              tone="success"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <KpiTile
              icon="solar:undo-left-round-linear"
              label="Đã hoàn"
              value={fmtVND(kpi.refundedAmount)}
              sub="Refund / chargeback"
              tone="warning"
            />
          </Grid>
        </Grid>
      </Box>

      <SimpleListView
        embedded={embedded}
        fullBleed
        title="Giao dịch thanh toán"
        subtitle={subtitle}
        breadcrumbs={[{ label: 'PNJ Admin', href: adminPaths.dashboard }, { label: 'Thanh toán' }, { label: 'Giao dịch' }]}
        rows={rows}
        columns={columns}
        searchKeys={['reference', 'order_no', 'gateway_ref']}
        filters={[
          { key: 'gateway', options: GATEWAY_OPTS, predicate: (r, v) => r.gateway === v, minWidth: 170 },
          { key: 'type',    options: TYPE_OPTS,    predicate: (r, v) => r.type === v,    minWidth: 150 },
          { key: 'status',  options: STATUS_OPTS,  predicate: (r, v) => r.status === v,  minWidth: 170 },
        ]}
      />

      <PaymentTransactionDetailDrawer
        open={!!viewing}
        transaction={viewing}
        onClose={() => setViewing(null)}
        onRefund={(tx) => alert('Hoàn tiền giao dịch: ' + tx.reference)}
      />
    </>
  );
}
