'use client';

import { useMemo, useState } from 'react';

import {
  Box, Grid, IconButton, Stack, Tooltip, Typography,
} from '@mui/material';

import { adminPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fmtVND, fmtDate, fmtNumber } from 'src/utils/format';

import { SimpleListView } from 'src/views/admin/_shared/simple-list-view';

import { Iconify } from 'src/components/iconify';
import { Label } from 'src/components/common/label';
import { mockEInvoices } from 'src/mock-data';

const eInvoicesList = mockEInvoices;

const STATUS = {
  issued:    { label: 'Đã phát hành',  color: 'success', icon: 'solar:check-circle-linear' },
  pending:   { label: 'Chờ phát hành', color: 'warning', icon: 'solar:clock-circle-linear' },
  cancelled: { label: 'Đã huỷ',        color: 'error',   icon: 'solar:close-circle-linear' },
  signed:    { label: 'Đã ký',         color: 'info',    icon: 'solar:verified-check-linear' },
  sent:      { label: 'Đã gửi KH',     color: 'info',    icon: 'solar:letter-linear' },
};

const columns = [
  {
    field: 'invoice_no', headerName: 'Số hoá đơn', width: 230,
    renderCell: (p) => (
      <Stack direction="row" spacing={1.25} alignItems="center">
        <Box sx={{
          width: 32, height: 32, borderRadius: 0.75,
          display: 'grid', placeItems: 'center',
          bgcolor: 'rgba(239,68,68,0.08)', color: 'error.main', flexShrink: 0,
        }}>
          <Iconify icon="solar:file-text-linear" width={16} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 800, fontSize: 12.5 }} noWrap>
            {p.row.invoice_no ?? '-'}
          </Typography>
          <Typography variant="caption" sx={{ fontSize: 10.5, color: 'text.disabled' }}>
            Seri {p.row.serial ?? '—'}
          </Typography>
        </Box>
      </Stack>
    ),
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
    field: 'customer', headerName: 'Khách hàng', flex: 1, minWidth: 220,
    renderCell: (p) => (
      <Stack>
        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 12.5 }} noWrap>
          {p.row.customer ?? p.row.buyer_name ?? '—'}
        </Typography>
        {p.row.mst && (
          <Typography variant="caption" sx={{ fontSize: 10.5, color: 'text.secondary', fontFamily: 'monospace' }}>
            MST: {p.row.mst}
          </Typography>
        )}
      </Stack>
    ),
  },
  {
    field: 'amount_before_vat', headerName: 'Trước VAT', width: 140, align: 'right', headerAlign: 'right',
    renderCell: (p) => (
      <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: 12 }}>
        {fmtVND(p.row.amount_before_vat ?? 0)}
      </Typography>
    ),
  },
  {
    field: 'vat_amount', headerName: 'VAT', width: 140, align: 'right', headerAlign: 'right',
    renderCell: (p) => (
      <Stack alignItems="flex-end" spacing={0.25}>
        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: 12 }}>
          {fmtVND(p.row.vat_amount ?? 0)}
        </Typography>
        <Typography variant="caption" sx={{ fontSize: 10, color: 'text.disabled' }}>
          {p.row.vat_rate ?? 10}%
        </Typography>
      </Stack>
    ),
  },
  {
    field: 'amount_total', headerName: 'Tổng tiền', width: 170, align: 'right', headerAlign: 'right',
    renderCell: (p) => (
      <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 800, fontSize: 13, color: 'warning.dark' }}>
        {fmtVND(p.row.amount_total ?? p.row.total ?? 0)}
      </Typography>
    ),
  },
  {
    field: 'issued_at', headerName: 'Ngày phát hành', width: 150,
    renderCell: (p) => (
      <Typography variant="body2" sx={{ fontSize: 12 }}>
        {fmtDate(p.row.issued_at)}
      </Typography>
    ),
  },
  {
    field: 'status', headerName: 'Trạng thái', width: 150,
    renderCell: (p) => {
      const s = STATUS[p.row.status] ?? { label: p.row.status, color: 'default' };
      return <Label color={s.color} variant="filled">{s.label}</Label>;
    },
  },
  {
    field: 'actions', headerName: '', width: 130, align: 'center', sortable: false,
    renderCell: (p) => (
      <Stack direction="row" spacing={0.25} justifyContent="center">
        <Tooltip title="Xem bản PDF">
          <IconButton size="small"><Iconify icon="solar:eye-linear" width={15} /></IconButton>
        </Tooltip>
        <Tooltip title="Tải PDF">
          <IconButton size="small" onClick={() => p.row.pdf_url && window.open(p.row.pdf_url, '_blank')}>
            <Iconify icon="solar:download-linear" width={15} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Gửi email cho khách">
          <IconButton size="small"><Iconify icon="solar:letter-linear" width={15} /></IconButton>
        </Tooltip>
      </Stack>
    ),
  },
];

const STATUS_OPTS = [
  { value: 'all',       label: 'Tất cả trạng thái',  icon: 'solar:layers-minimalistic-linear' },
  { value: 'issued',    label: 'Đã phát hành',        dot: 'success.main' },
  { value: 'pending',   label: 'Chờ phát hành',       dot: 'warning.main' },
  { value: 'cancelled', label: 'Đã huỷ',              dot: 'error.main' },
];

const AMOUNT_OPTS = [
  { value: 'all', label: 'Tất cả giá trị',   icon: 'solar:dollar-linear' },
  { value: 'lt5',  label: 'Dưới 5tr',       dot: 'info.main' },
  { value: '5to50',label: '5tr — 50tr',     dot: 'warning.main' },
  { value: 'gt50', label: 'Trên 50tr',      dot: 'error.main' },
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

const amountPredicate = (r, v) => {
  const amt = r.amount_total ?? r.total ?? 0;
  if (v === 'lt5')   return amt < 5_000_000;
  if (v === '5to50') return amt >= 5_000_000 && amt < 50_000_000;
  if (v === 'gt50')  return amt >= 50_000_000;
  return true;
};

export function EInvoiceListView({ embedded = false } = {}) {
  const [status, setStatus] = useState('all');
  const [amount, setAmount] = useState('all');

  const rows = useMemo(() => {
    let r = eInvoicesList;
    if (status !== 'all') r = r.filter((i) => i.status === status);
    if (amount !== 'all') r = r.filter((i) => amountPredicate(i, amount));
    return r;
  }, [status, amount]);

  const kpi = useMemo(() => {
    const total = eInvoicesList.length;
    const totalAmount = eInvoicesList.reduce((s, i) => s + (i.amount_total ?? i.total ?? 0), 0);
    const totalVat    = eInvoicesList.reduce((s, i) => s + (i.vat_amount ?? 0), 0);
    const issued = eInvoicesList.filter((i) => i.status === 'issued').length;
    const pending = eInvoicesList.filter((i) => i.status === 'pending').length;
    return { total, totalAmount, totalVat, issued, pending };
  }, []);

  const subtitle = `${fmtNumber(kpi.total)} hoá đơn · ${fmtVND(kpi.totalAmount)} tổng · VAT ${fmtVND(kpi.totalVat)}`;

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
              icon="solar:file-text-linear"
              label="Tổng hoá đơn"
              value={fmtNumber(kpi.total)}
              sub={`${kpi.issued} đã phát hành · ${kpi.pending} chờ`}
              tone="primary"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <KpiTile
              icon="solar:dollar-linear"
              label="Tổng doanh thu"
              value={fmtVND(kpi.totalAmount)}
              sub="Bao gồm VAT"
              tone="warning"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <KpiTile
              icon="solar:calculator-linear"
              label="Tổng VAT"
              value={fmtVND(kpi.totalVat)}
              sub="Phải nộp thuế"
              tone="info"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <KpiTile
              icon="solar:check-circle-linear"
              label="Đã phát hành"
              value={fmtNumber(kpi.issued)}
              sub={kpi.total > 0 ? `${((kpi.issued / kpi.total) * 100).toFixed(1)}% toàn bộ` : '—'}
              tone="success"
            />
          </Grid>
        </Grid>
      </Box>

      <SimpleListView
        embedded={embedded}
        fullBleed
        title="Hoá đơn điện tử"
        subtitle={subtitle}
        breadcrumbs={[{ label: 'PNJ Admin', href: adminPaths.dashboard }, { label: 'Thanh toán' }, { label: 'E-invoice' }]}
        rows={rows}
        columns={columns}
        searchKeys={['invoice_no', 'order_no', 'customer', 'buyer_name', 'mst']}
        filters={[
          { key: 'status', options: STATUS_OPTS, predicate: (r, v) => r.status === v, minWidth: 180 },
          { key: 'amount', options: AMOUNT_OPTS, predicate: amountPredicate,          minWidth: 170 },
        ]}
      />
    </>
  );
}
