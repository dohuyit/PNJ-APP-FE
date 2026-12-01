// src/views/admin/payment-transaction/payment-transaction-detail-drawer.jsx
// Chi tiết giao dịch thanh toán — tabs: Tổng quan · Tài chính · Payload · Lịch sử

'use client';

import { useMemo, useState } from 'react';

import {
  Alert, Box, Button, Chip, Divider, IconButton, Stack, Tooltip, Typography,
} from '@mui/material';

import { adminPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fmtVND, fmtDateTime, fmtRelative } from 'src/utils/format';

import { DetailDrawer, DetailSection, DetailRow } from 'src/views/admin/_shared/detail-drawer';

import { Iconify } from 'src/components/iconify';

const GW = {
  vnpay:     { label: 'VNPay',   accent: '#1D4ED8', icon: 'solar:card-linear',          host: 'vnpay.vn' },
  momo:      { label: 'MoMo',    accent: '#D1366B', icon: 'solar:wallet-linear',        host: 'momo.vn' },
  zalopay:   { label: 'ZaloPay', accent: '#008FE5', icon: 'solar:chat-line-linear',     host: 'zalopay.vn' },
  cod:       { label: 'COD',     accent: '#637381', icon: 'solar:hand-stars-linear',    host: 'internal' },
  card_intl: { label: 'Thẻ QT',  accent: '#B76E00', icon: 'solar:card-2-linear',        host: 'onepay.vn' },
};
const gwMeta = (g) => GW[g] ?? { label: g ?? '—', accent: '#637381', icon: 'solar:card-linear', host: 'unknown' };

const STATUS_META = {
  success:  { label: 'Thành công', color: '#059669', soft: '#ECFDF5', icon: 'solar:check-circle-linear',   dot: 'success' },
  pending:  { label: 'Đang chờ',    color: '#D97706', soft: '#FFFBEB', icon: 'solar:clock-circle-linear',   dot: 'warning' },
  failed:   { label: 'Thất bại',    color: '#DC2626', soft: '#FEF2F2', icon: 'solar:close-circle-linear',   dot: 'error' },
  refunded: { label: 'Đã hoàn',     color: '#2563EB', soft: '#EFF6FF', icon: 'solar:undo-left-round-linear', dot: 'info' },
};
const statusMeta = (s) => STATUS_META[s] ?? { label: s, color: '#637381', soft: '#F8FAFC', icon: 'solar:question-circle-linear', dot: 'default' };

const TYPE_META = {
  auth:   { label: 'Giữ chỗ (Authorization)',    color: '#2563EB', soft: '#EFF6FF', icon: 'solar:lock-password-linear' },
  charge: { label: 'Thu (Charge/Capture)',       color: '#059669', soft: '#ECFDF5', icon: 'solar:arrow-down-linear' },
  refund: { label: 'Hoàn tiền (Refund)',          color: '#D97706', soft: '#FFFBEB', icon: 'solar:arrow-up-linear' },
};
const typeMeta = (t) => TYPE_META[t] ?? { label: t, color: '#637381', soft: '#F8FAFC', icon: 'solar:tag-linear' };

// ---------------------- Hero header ----------------------
function TxHero({ tx }) {
  const status = statusMeta(tx.status);
  const type = typeMeta(tx.type);
  const g = gwMeta(tx.gateway);
  const isRefund = tx.type === 'refund';
  return (
    <Box sx={{ px: 2.5, py: 2.25, bgcolor: 'grey.50' }}>
      <Stack direction="row" spacing={2} alignItems="flex-start">
        <Box sx={{
          width: 48, height: 48, borderRadius: 1,
          bgcolor: status.soft, color: status.color,
          display: 'grid', placeItems: 'center', flexShrink: 0,
        }}>
          <Iconify icon={status.icon} width={24} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase', color: 'text.disabled' }}>
            {type.label}
          </Typography>
          <Typography sx={{ fontSize: 20, fontWeight: 800, color: isRefund ? 'warning.dark' : 'success.dark', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1, mt: 0.25 }}>
            {isRefund ? '-' : '+'}{fmtVND(tx.amount ?? 0)}
          </Typography>
          <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" sx={{ mt: 0.75, gap: 0.5 }}>
            <Chip
              label={status.label}
              size="small"
              icon={<Iconify icon={status.icon} width={11} />}
              sx={{ height: 20, fontSize: 10.5, fontWeight: 600, bgcolor: status.soft, color: status.color, border: 1, borderColor: status.color + '33' }}
            />
            <Chip
              label={g.label}
              size="small"
              icon={<Iconify icon={g.icon} width={11} sx={{ color: g.accent }} />}
              sx={{ height: 20, fontSize: 10.5, fontWeight: 600, bgcolor: g.accent + '14', color: g.accent, border: 1, borderColor: g.accent + '33' }}
            />
            <Chip
              label={`Ca #${tx.attempt ?? 1}`}
              size="small"
              sx={{ height: 20, fontSize: 10.5, fontWeight: 600, bgcolor: 'grey.100' }}
            />
          </Stack>
        </Box>
      </Stack>
    </Box>
  );
}

// ---------------------- Tab: Tổng quan ----------------------
function OverviewTab({ tx }) {
  const g = gwMeta(tx.gateway);
  return (
    <>
      <TxHero tx={tx} />

      <DetailSection title="Thông tin giao dịch">
        <DetailRow label="Mã GD (reference)" value={tx.reference} icon="solar:hashtag-circle-linear" mono />
        <DetailRow label="Mã nội bộ" value={tx.code} icon="solar:hashtag-linear" mono />
        <DetailRow label="Gateway ref" value={tx.gateway_ref} icon="solar:link-linear" mono />
        <DetailRow label="Gateway" value={`${g.label} · ${g.host}`} icon={g.icon} />
        <DetailRow label="Phương thức ID" value={tx.method_id} icon="solar:tag-linear" mono />
      </DetailSection>

      <DetailSection title="Đơn hàng liên quan">
        <DetailRow
          label="Mã đơn"
          icon="solar:cart-large-linear"
          value={tx.order_no ? (
            <Typography
              component={RouterLink}
              href={adminPaths.order.detail(tx.order_id ?? '')}
              sx={{ fontSize: 12.5, fontFamily: 'monospace', fontWeight: 700, color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
            >
              {tx.order_no}
            </Typography>
          ) : '—'}
        />
        <DetailRow label="Customer ID" value={tx.customer_id} icon="solar:user-linear" mono />
      </DetailSection>

      <DetailSection title="Thời gian">
        <DetailRow label="Khởi tạo" value={fmtDateTime(tx.created_at)} icon="solar:calendar-add-linear" />
        <DetailRow
          label="Settled"
          icon="solar:check-read-linear"
          value={tx.settled_at ? (
            <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="flex-end">
              <Typography sx={{ fontSize: 12.5, fontWeight: 500 }}>{fmtDateTime(tx.settled_at)}</Typography>
              <Typography sx={{ fontSize: 10.5, color: 'text.disabled' }}>· {fmtRelative(tx.settled_at)}</Typography>
            </Stack>
          ) : (
            <Typography sx={{ fontSize: 12, color: 'text.disabled', fontStyle: 'italic' }}>Chưa settle</Typography>
          )}
        />
      </DetailSection>
    </>
  );
}

// ---------------------- Tab: Tài chính ----------------------
function FinanceTab({ tx }) {
  const gross = tx.amount ?? 0;
  const fee = tx.fee ?? 0;
  const net = tx.net_amount ?? (gross - fee);
  const feePct = gross > 0 ? (fee / gross) * 100 : 0;
  const isRefund = tx.type === 'refund';

  return (
    <>
      <DetailSection title="Bóc tách số tiền">
        <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
          <Stack divider={<Divider />}>
            <Stack direction="row" alignItems="center" sx={{ px: 2, py: 1.5 }}>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontSize: 11.5, color: 'text.secondary', fontWeight: 600 }}>
                  {isRefund ? 'Số tiền hoàn' : 'Tổng thu (gross)'}
                </Typography>
                <Typography sx={{ fontSize: 10.5, color: 'text.disabled' }}>
                  Giá trị gốc KH thanh toán
                </Typography>
              </Box>
              <Typography sx={{ fontSize: 15, fontWeight: 800, fontFamily: 'monospace', color: isRefund ? 'warning.dark' : 'text.primary' }}>
                {isRefund ? '-' : ''}{fmtVND(gross)}
              </Typography>
            </Stack>
            <Stack direction="row" alignItems="center" sx={{ px: 2, py: 1.5, bgcolor: 'warning.lighter' }}>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontSize: 11.5, color: 'warning.dark', fontWeight: 600 }}>
                  Phí gateway ({feePct.toFixed(2)}%)
                </Typography>
                <Typography sx={{ fontSize: 10.5, color: 'warning.dark' }}>
                  Phí xử lý từ cổng thanh toán
                </Typography>
              </Box>
              <Typography sx={{ fontSize: 14, fontWeight: 700, fontFamily: 'monospace', color: 'warning.dark' }}>
                -{fmtVND(fee)}
              </Typography>
            </Stack>
            <Stack direction="row" alignItems="center" sx={{ px: 2, py: 1.75, bgcolor: 'success.lighter' }}>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontSize: 11.5, color: 'success.dark', fontWeight: 700, letterSpacing: 0.3, textTransform: 'uppercase' }}>
                  Net nhận về
                </Typography>
                <Typography sx={{ fontSize: 10.5, color: 'success.dark' }}>
                  Số tiền thực nhận sau phí
                </Typography>
              </Box>
              <Typography sx={{ fontSize: 17, fontWeight: 800, fontFamily: 'monospace', color: 'success.dark' }}>
                {fmtVND(net)}
              </Typography>
            </Stack>
          </Stack>
        </Box>
      </DetailSection>

      <DetailSection title="Tỉ suất phí & tax">
        <DetailRow label="Tỉ suất phí" value={`${feePct.toFixed(3)}%`} icon="solar:percent-circle-linear" mono />
        <DetailRow label="VAT trên phí (10%)" value={fmtVND(Math.round(fee * 0.1))} icon="solar:calculator-linear" mono />
        <DetailRow label="Currency" value="VND · ₫" icon="solar:dollar-linear" />
      </DetailSection>

      {tx.status === 'failed' && (
        <Box sx={{ px: 2.5, py: 2 }}>
          <Alert severity="error" variant="outlined" sx={{ fontSize: 12 }}>
            Giao dịch thất bại — không có net inflow. Kiểm tra lại payload gateway và cho phép KH thử lại.
          </Alert>
        </Box>
      )}
    </>
  );
}

// ---------------------- Tab: Payload ----------------------
function PayloadTab({ tx }) {
  const payload = useMemo(() => ({
    reference: tx.reference,
    order_no: tx.order_no,
    gateway: tx.gateway,
    gateway_ref: tx.gateway_ref,
    method_id: tx.method_id,
    type: tx.type,
    status: tx.status,
    amount: tx.amount,
    fee: tx.fee,
    net_amount: tx.net_amount,
    currency: 'VND',
    created_at: tx.created_at,
    settled_at: tx.settled_at,
    attempt: tx.attempt,
    customer_id: tx.customer_id,
  }), [tx]);
  const json = JSON.stringify(payload, null, 2);
  return (
    <>
      <DetailSection
        title="Raw payload (JSON)"
        action={
          <Button
            size="small"
            startIcon={<Iconify icon="solar:copy-linear" width={13} />}
            onClick={() => navigator.clipboard?.writeText(json)}
            sx={{ fontSize: 11, textTransform: 'none' }}
          >
            Copy JSON
          </Button>
        }
      >
        <Box
          component="pre"
          sx={{
            m: 0, p: 1.5,
            bgcolor: 'grey.900', color: 'common.white',
            fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace',
            fontSize: 11.5, lineHeight: 1.6,
            borderRadius: 1,
            overflowX: 'auto',
            maxHeight: 400,
          }}
        >
          {json}
        </Box>
      </DetailSection>

      <DetailSection title="Webhook signature">
        <DetailRow label="Signed by" value={`${gwMeta(tx.gateway).host} · HMAC-SHA256`} icon="solar:key-linear" />
        <DetailRow label="Verified" value={
          <Chip
            size="small"
            label="OK"
            icon={<Iconify icon="solar:verified-check-bold" width={11} />}
            color="success"
            sx={{ height: 20, fontSize: 10.5, fontWeight: 700 }}
          />
        } />
        <DetailRow label="Idempotency key" value={`idemp-${(tx.reference ?? '').toLowerCase()}`} icon="solar:lock-linear" mono />
      </DetailSection>
    </>
  );
}

// ---------------------- Tab: Lịch sử ----------------------
function HistoryTab({ tx }) {
  const events = useMemo(() => {
    const list = [
      { ts: tx.created_at, title: 'Giao dịch được tạo', desc: `Khởi tạo bởi hệ thống · attempt #${tx.attempt ?? 1}`, icon: 'solar:add-circle-linear', color: 'info' },
    ];
    if (tx.type === 'auth' || tx.status === 'pending') {
      list.push({ ts: tx.created_at, title: 'Chờ xác nhận từ gateway', desc: `Gửi yêu cầu sang ${gwMeta(tx.gateway).label}`, icon: 'solar:clock-circle-linear', color: 'warning' });
    }
    if (tx.status === 'success' && tx.settled_at) {
      list.push({ ts: tx.settled_at, title: 'Settled', desc: `Gateway xác nhận thành công · Net ${fmtVND(tx.net_amount ?? 0)}`, icon: 'solar:check-circle-linear', color: 'success' });
    }
    if (tx.status === 'failed') {
      list.push({ ts: tx.created_at, title: 'Giao dịch thất bại', desc: 'Gateway từ chối hoặc timeout', icon: 'solar:close-circle-linear', color: 'error' });
    }
    if (tx.status === 'refunded' || tx.type === 'refund') {
      list.push({ ts: tx.settled_at ?? tx.created_at, title: 'Đã hoàn tiền', desc: `Hoàn ${fmtVND(tx.amount)} về nguồn thanh toán gốc`, icon: 'solar:undo-left-round-linear', color: 'warning' });
    }
    return list;
  }, [tx]);

  return (
    <DetailSection title="Timeline">
      <Stack spacing={0} sx={{ position: 'relative' }}>
        <Box sx={{ position: 'absolute', left: 13, top: 8, bottom: 8, width: 1, bgcolor: 'divider' }} />
        {events.map((e, i) => (
          <Stack key={i} direction="row" spacing={1.5} alignItems="flex-start" sx={{ py: 1.25, position: 'relative' }}>
            <Box sx={{
              width: 26, height: 26, borderRadius: '50%',
              bgcolor: `${e.color}.lighter`, color: `${e.color}.dark`,
              display: 'grid', placeItems: 'center', flexShrink: 0,
              border: 2, borderColor: 'background.paper',
              zIndex: 1,
            }}>
              <Iconify icon={e.icon} width={13} />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: 'text.primary', lineHeight: 1.3 }}>
                {e.title}
              </Typography>
              <Typography sx={{ fontSize: 11, color: 'text.secondary', mt: 0.25 }}>
                {e.desc}
              </Typography>
              <Typography sx={{ fontSize: 10.5, color: 'text.disabled', mt: 0.5, fontVariantNumeric: 'tabular-nums' }}>
                {fmtDateTime(e.ts)} · {fmtRelative(e.ts)}
              </Typography>
            </Box>
          </Stack>
        ))}
      </Stack>
    </DetailSection>
  );
}

// ---------------------- Entry ----------------------
export function PaymentTransactionDetailDrawer({ open, transaction, onClose, onRefund }) {
  if (!transaction) return null;
  const tx = transaction;
  const g = gwMeta(tx.gateway);
  const status = statusMeta(tx.status);
  const canRefund = tx.status === 'success' && tx.type !== 'refund';

  const tabs = [
    { value: 'overview', label: 'Tổng quan', icon: 'solar:widget-linear',           content: <OverviewTab tx={tx} /> },
    { value: 'finance',  label: 'Tài chính', icon: 'solar:dollar-linear',           content: <FinanceTab  tx={tx} /> },
    { value: 'payload',  label: 'Payload',   icon: 'solar:code-square-linear',      content: <PayloadTab  tx={tx} /> },
    { value: 'history',  label: 'Lịch sử',   icon: 'solar:history-linear',          content: <HistoryTab  tx={tx} /> },
  ];

  return (
    <DetailDrawer
      open={open}
      onClose={onClose}
      icon={g.icon}
      accent={g.accent}
      title={<>
        <Typography component="span" sx={{ fontFamily: 'monospace', fontWeight: 800 }}>{tx.reference}</Typography>
      </>}
      subtitle={
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>
            {g.label} · {status.label}
          </Typography>
          {tx.order_no && (
            <>
              <Box sx={{ width: 3, height: 3, borderRadius: '50%', bgcolor: 'text.disabled' }} />
              <Typography sx={{ fontSize: 11.5, color: 'text.secondary', fontFamily: 'monospace' }}>
                {tx.order_no}
              </Typography>
            </>
          )}
        </Stack>
      }
      headerActions={
        <>
          <Tooltip title="Sao chép mã GD">
            <IconButton size="small" onClick={() => navigator.clipboard?.writeText(tx.reference ?? '')}>
              <Iconify icon="solar:copy-linear" width={15} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Tải biên lai PDF">
            <IconButton size="small">
              <Iconify icon="solar:download-linear" width={15} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Mở trang gateway">
            <IconButton size="small">
              <Iconify icon="solar:external-link-linear" width={15} />
            </IconButton>
          </Tooltip>
        </>
      }
      tabs={tabs}
      footer={
        <>
          <Button size="small" variant="outlined" color="inherit" onClick={onClose} sx={{ borderColor: 'divider' }}>
            Đóng
          </Button>
          <Box sx={{ flex: 1 }} />
          <Button
            size="small"
            variant="outlined"
            startIcon={<Iconify icon="solar:refresh-linear" width={13} />}
            sx={{ borderColor: 'divider' }}
          >
            Đồng bộ lại từ gateway
          </Button>
          {canRefund && (
            <Button
              size="small"
              variant="contained"
              color="warning"
              startIcon={<Iconify icon="solar:undo-left-round-linear" width={13} />}
              onClick={() => onRefund?.(tx)}
            >
              Hoàn tiền
            </Button>
          )}
        </>
      }
    />
  );
}
