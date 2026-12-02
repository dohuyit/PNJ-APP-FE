// src/views/admin/product/detail/tabs/inventory-tab.jsx
// Tồn kho chi tiết: summary strip + alert + store cards + variant breakdown + movement timeline với filter

'use client';

import { useMemo, useState } from 'react';

import { timelineItemClasses } from '@mui/lab/TimelineItem';
import TuneOutlined from '@mui/icons-material/TuneOutlined';
import WarningOutlined from '@mui/icons-material/WarningOutlined';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import CallMadeOutlined from '@mui/icons-material/CallMadeOutlined';
import SwapHorizOutlined from '@mui/icons-material/SwapHorizOutlined';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import AttachFileOutlined from '@mui/icons-material/AttachFileOutlined';
import ArrowForwardOutlined from '@mui/icons-material/ArrowForwardOutlined';
import CallReceivedOutlined from '@mui/icons-material/CallReceivedOutlined';
import {
  Timeline, TimelineDot, TimelineItem, TimelineContent,
  TimelineSeparator, TimelineConnector,
} from '@mui/lab';
import {
  Box, Chip, Grid, Table, Stack, Avatar, Button, Tooltip, TableRow, TableBody,
  TableCell, TableHead, Typography, IconButton, LinearProgress,
} from '@mui/material';

import { fNumber } from 'src/utils/format-number';
import { fToNow, fDateTime } from 'src/utils/format-time';

import { SectionCard } from 'src/views/admin/_shared/section-card';

const MOVE_META = {
  in:       { label: 'Nhập kho',     Icon: CallReceivedOutlined, color: '#059669' },
  out:      { label: 'Xuất kho',     Icon: CallMadeOutlined,     color: '#DC2626' },
  transfer: { label: 'Chuyển kho',   Icon: SwapHorizOutlined,    color: '#2563EB' },
  adjust:   { label: 'Điều chỉnh',   Icon: TuneOutlined,         color: '#7C3AED' },
};

const REASON_LABEL = {
  purchase: 'Mua hàng', return_customer: 'Khách trả', transfer_in: 'Nhận chuyển',
  order: 'Xuất đơn hàng', damage: 'Hư hỏng',
  stock_count: 'Kiểm kê', manual: 'Thủ công',
  transfer_out: 'Chuyển đi',
};

function stockMeta(available) {
  if (available === 0) return { label: 'Hết hàng', color: '#DC2626', tone: 'error.main' };
  if (available <= 3)  return { label: 'Sắp hết', color: '#D97706', tone: 'warning.main' };
  if (available <= 10) return { label: 'Còn ít',  color: '#2563EB', tone: 'info.main' };
  return { label: 'Đủ hàng', color: '#059669', tone: 'success.main' };
}

function SummaryCell({ label, value, sub }) {
  return (
    <Box sx={{ p: 2, borderRight: 1, borderColor: 'divider', '&:last-child': { borderRight: 0 } }}>
      <Typography variant="caption" sx={{ fontSize: 10.5, color: 'text.disabled', fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase' }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: 18, fontWeight: 600, fontVariantNumeric: 'tabular-nums', mt: 0.5 }}>{value}</Typography>
      {sub && <Typography variant="caption" color="text.disabled">{sub}</Typography>}
    </Box>
  );
}

function StoreCard({ rows, totalForBar }) {
  const first = rows[0];
  const total = rows.reduce((s, r) => s + (r.qty_on_hand ?? 0), 0);
  const reserved = rows.reduce((s, r) => s + (r.qty_reserved ?? 0), 0);
  const available = Math.max(0, total - reserved);
  const meta = stockMeta(available);
  const pct = Math.min(100, (available / Math.max(totalForBar, 10)) * 100);
  const lastSync = rows.map((r) => r.synced_at).sort().reverse()[0];

  return (
    <Box sx={{
      p: 2, border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: 'background.paper',
      transition: 'border-color .15s, box-shadow .15s',
      '&:hover': { borderColor: 'text.primary', boxShadow: '0 1px 3px rgba(145,158,171,.12)' },
    }}>
      <Stack direction="row" alignItems="flex-start" spacing={1} sx={{ mb: 1 }}>
        <Avatar variant="rounded" sx={{ width: 36, height: 36, bgcolor: 'grey.100', border: 1, borderColor: 'divider' }}>
          <StorefrontOutlined sx={{ fontSize: 18, color: 'text.disabled' }} />
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{first.store_name}</Typography>
          <Typography variant="caption" color="text.disabled" sx={{ fontFamily: 'monospace' }}>{first.store_code}</Typography>
        </Box>
        <Chip
          size="small" variant="outlined" label={meta.label}
          sx={{ height: 18, fontSize: 10, fontWeight: 500, borderColor: meta.color, color: meta.color }}
        />
      </Stack>

      <Stack direction="row" spacing={2.5} sx={{ mb: 1 }}>
        <Box>
          <Typography variant="caption" color="text.disabled">Có sẵn</Typography>
          <Typography sx={{ fontWeight: 600, fontSize: 18, fontVariantNumeric: 'tabular-nums', color: meta.tone }}>
            {fNumber(available)}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.disabled">Tổng</Typography>
          <Typography sx={{ fontWeight: 600, fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>{fNumber(total)}</Typography>
        </Box>
        {reserved > 0 && (
          <Box>
            <Typography variant="caption" color="text.disabled">Đã giữ</Typography>
            <Typography sx={{ fontWeight: 600, fontSize: 18, color: 'warning.dark', fontVariantNumeric: 'tabular-nums' }}>{fNumber(reserved)}</Typography>
          </Box>
        )}
      </Stack>

      <LinearProgress
        variant="determinate" value={pct}
        sx={{ height: 4, borderRadius: 1, bgcolor: 'grey.100', '& .MuiLinearProgress-bar': { bgcolor: meta.tone, borderRadius: 1 }, mb: 1 }}
      />

      <Stack direction="row" alignItems="center" spacing={1}>
        <Typography variant="caption" color="text.disabled" sx={{ flex: 1 }}>
          {lastSync ? `Đồng bộ ${fToNow(lastSync)}` : '—'} · <Chip label={first.synced_source ?? 'ERP'} size="small" variant="outlined" sx={{ height: 14, fontSize: 9 }} />
        </Typography>
        <Tooltip title="Điều chuyển kho">
          <IconButton size="small"><SwapHorizOutlined sx={{ fontSize: 16 }} /></IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
}

function MovementItem({ m, isLast }) {
  const meta = MOVE_META[m.type] ?? { label: m.type, Icon: TuneOutlined, color: '#6B7280' };
  const Icon = meta.Icon;
  const qtyLabel = m.qty > 0 ? `+${m.qty}` : String(m.qty);

  return (
    <TimelineItem
      sx={{
        opacity: 0,
        animation: 'tlSlideIn 0.4s ease-out forwards',
        animationDelay: `${Math.min(10, 0) * 0.04}s`,
        '@keyframes tlSlideIn': {
          from: { opacity: 0, transform: 'translateX(-10px)' },
          to:   { opacity: 1, transform: 'translateX(0)' },
        },
      }}
    >
      <TimelineSeparator>
        <TimelineDot variant="outlined" sx={{ m: 0, borderColor: meta.color, color: meta.color }}>
          <Icon sx={{ fontSize: 14 }} />
        </TimelineDot>
        {!isLast && <TimelineConnector />}
      </TimelineSeparator>
      <TimelineContent sx={{ py: 0.75 }}>
        <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" sx={{ rowGap: 0.5 }}>
          <Chip size="small" variant="outlined" label={meta.label} sx={{ height: 20, fontSize: 10.5, fontWeight: 500, borderColor: meta.color, color: meta.color }} />
          <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: 12.5 }}>{m.sku}</Typography>
          <Typography variant="body2" sx={{ fontWeight: 700, color: meta.color, fontVariantNumeric: 'tabular-nums' }}>{qtyLabel}</Typography>
          {m.type === 'transfer' ? (
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <Typography variant="caption" color="text.secondary">{m.from_store_name}</Typography>
              <ArrowForwardOutlined sx={{ fontSize: 12, color: 'text.disabled' }} />
              <Typography variant="caption" color="text.secondary">{m.to_store_name}</Typography>
            </Stack>
          ) : (
            <Typography variant="caption" color="text.secondary">
              {m.from_store_name || m.to_store_name || '—'}
            </Typography>
          )}
          {REASON_LABEL[m.reason] && (
            <Typography variant="caption" color="text.disabled">· {REASON_LABEL[m.reason]}</Typography>
          )}
          {m.attachment_url && (
            <Tooltip title="Xem file đính kèm">
              <IconButton size="small" component="a" href={m.attachment_url} target="_blank"><AttachFileOutlined sx={{ fontSize: 14 }} /></IconButton>
            </Tooltip>
          )}
        </Stack>
        {m.note && (
          <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic', display: 'block', mt: 0.25 }}>
            &ldquo;{m.note}&rdquo;
          </Typography>
        )}
        <Typography variant="caption" color="text.disabled" sx={{ fontSize: 10.5 }}>
          {fDateTime(m.created_at)} · {m.actor_name}
        </Typography>
      </TimelineContent>
    </TimelineItem>
  );
}

export function InventoryTab({ cross }) {
  const [filter, setFilter] = useState('all');
  const inventory = useMemo(() => cross.inventory ?? [], [cross.inventory]);
  const movements = useMemo(() => cross.movements ?? [], [cross.movements]);

  // Group inventory by store
  const byStore = useMemo(() => {
    const map = new Map();
    inventory.forEach((r) => {
      if (!map.has(r.store_id)) map.set(r.store_id, []);
      map.get(r.store_id).push(r);
    });
    return Array.from(map.values());
  }, [inventory]);

  const totalOnHand = inventory.reduce((s, r) => s + (r.qty_on_hand ?? 0), 0);
  const totalReserved = inventory.reduce((s, r) => s + (r.qty_reserved ?? 0), 0);
  const totalAvailable = Math.max(0, totalOnHand - totalReserved);
  const storesWithStock = byStore.filter((rows) => rows.reduce((s, r) => s + (r.qty_on_hand - r.qty_reserved), 0) > 0).length;
  const lowStoreCount = byStore.filter((rows) => {
    const av = rows.reduce((s, r) => s + Math.max(0, r.qty_on_hand - r.qty_reserved), 0);
    return av > 0 && av <= 5;
  }).length;
  const outStoreCount = byStore.filter((rows) => rows.reduce((s, r) => s + Math.max(0, r.qty_on_hand - r.qty_reserved), 0) === 0).length;

  // Variant breakdown — group by sku
  const byVariant = useMemo(() => {
    const map = new Map();
    inventory.forEach((r) => {
      if (!map.has(r.sku)) map.set(r.sku, { sku: r.sku, label: r.variant_label, rows: [], total: 0, reserved: 0 });
      const b = map.get(r.sku);
      b.rows.push(r);
      b.total += r.qty_on_hand ?? 0;
      b.reserved += r.qty_reserved ?? 0;
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [inventory]);

  const filteredMovements = filter === 'all' ? movements : movements.filter((m) => m.type === filter);
  const movementCounts = useMemo(() => ({
    all: movements.length,
    in: movements.filter((m) => m.type === 'in').length,
    out: movements.filter((m) => m.type === 'out').length,
    transfer: movements.filter((m) => m.type === 'transfer').length,
    adjust: movements.filter((m) => m.type === 'adjust').length,
  }), [movements]);

  return (
    <Stack spacing={2}>
      {/* Summary strip */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(5, 1fr)' }, border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden', bgcolor: 'background.paper' }}>
        <SummaryCell label="Tổng tồn kho" value={fNumber(totalOnHand)} sub={`${inventory.length} dòng dữ liệu`} />
        <SummaryCell label="Có sẵn bán"   value={fNumber(totalAvailable)} sub={totalReserved > 0 ? `${fNumber(totalReserved)} đang giữ` : 'Không có giữ chỗ'} />
        <SummaryCell label="Điểm bán có hàng" value={`${storesWithStock}/${byStore.length}`} />
        <SummaryCell label="Cửa hàng sắp hết" value={fNumber(lowStoreCount)} sub={lowStoreCount > 0 ? '≤ 5 sp có sẵn' : 'An toàn'} />
        <SummaryCell label="Cửa hàng hết"    value={fNumber(outStoreCount)} sub={outStoreCount > 0 ? 'Cần bổ sung ngay' : 'An toàn'} />
      </Box>

      {/* Alert */}
      {(outStoreCount > 0 || lowStoreCount > 0) && (
        <Box sx={{ p: 1.5, borderRadius: 1, border: 1, borderColor: 'warning.light', bgcolor: 'warning.lighter', display: 'flex', alignItems: 'center', gap: 1 }}>
          <WarningOutlined sx={{ fontSize: 18, color: 'warning.dark' }} />
          <Typography variant="body2" sx={{ color: 'warning.darker', flex: 1 }}>
            {outStoreCount > 0 && <><b>{outStoreCount}</b> cửa hàng đang <b>hết</b> SP. </>}
            {lowStoreCount > 0 && <><b>{lowStoreCount}</b> cửa hàng <b>sắp hết</b> (≤5). </>}
            Đề xuất điều chuyển từ cửa hàng có tồn cao hoặc tạo phiếu nhập.
          </Typography>
          <Button size="small" color="warning" variant="outlined" startIcon={<SwapHorizOutlined sx={{ fontSize: 16 }} />}>
            Đề xuất điều chuyển
          </Button>
          <Button size="small" color="warning" variant="contained" startIcon={<Inventory2Outlined sx={{ fontSize: 16 }} />}>
            Tạo phiếu nhập
          </Button>
        </Box>
      )}

      {/* Store cards grid */}
      <SectionCard
        title={`Tồn kho theo cửa hàng (${byStore.length})`}
        action={
          <Stack direction="row" spacing={0.5}>
            <Button size="small" color="inherit" startIcon={<DownloadOutlined sx={{ fontSize: 16 }} />}>
              Xuất Excel
            </Button>
          </Stack>
        }
      >
        {byStore.length === 0 ? (
          <Typography variant="caption" color="text.disabled">Chưa có tồn kho tại cửa hàng nào.</Typography>
        ) : (
          <Grid container spacing={1.5}>
            {byStore.map((rows) => {
              const totalForBar = Math.max(...byStore.map((r) => r.reduce((s, x) => s + (x.qty_on_hand ?? 0), 0)), 1);
              return (
                <Grid key={rows[0].store_id} size={{ xs: 12, sm: 6, md: 4 }}>
                  <StoreCard rows={rows} totalForBar={totalForBar} />
                </Grid>
              );
            })}
          </Grid>
        )}
      </SectionCard>

      {/* Variant breakdown */}
      {byVariant.length > 1 && (
        <SectionCard title={`Tồn theo biến thể (${byVariant.length})`}>
          <Table size="small" sx={{ '& .MuiTableBody-root .MuiTableCell-root': { borderBottom: 'none' } }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>SKU</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Biến thể</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600, fontSize: 12 }}>Số điểm bán</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, fontSize: 12 }}>Tổng tồn</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, fontSize: 12 }}>Đã giữ</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, fontSize: 12 }}>Có sẵn</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {byVariant.map((v) => {
                const available = Math.max(0, v.total - v.reserved);
                const meta = stockMeta(available);
                return (
                  <TableRow key={v.sku} hover>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 600 }}>{v.sku}</TableCell>
                    <TableCell sx={{ fontSize: 12.5 }}>{v.label}</TableCell>
                    <TableCell align="center" sx={{ fontVariantNumeric: 'tabular-nums' }}>{v.rows.length}</TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{fNumber(v.total)}</TableCell>
                    <TableCell align="right" sx={{ color: v.reserved > 0 ? 'warning.dark' : 'text.disabled', fontVariantNumeric: 'tabular-nums' }}>{fNumber(v.reserved)}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, color: meta.tone, fontVariantNumeric: 'tabular-nums' }}>{fNumber(available)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </SectionCard>
      )}

      {/* Movements timeline */}
      <SectionCard
        title={`Nhật ký xuất nhập kho (${movements.length})`}
        action={
          <Stack direction="row" spacing={0.5}>
            {[
              { k: 'all', label: `Tất cả · ${movementCounts.all}` },
              { k: 'in', label: `Nhập · ${movementCounts.in}` },
              { k: 'out', label: `Xuất · ${movementCounts.out}` },
              { k: 'transfer', label: `Chuyển · ${movementCounts.transfer}` },
              { k: 'adjust', label: `Điều chỉnh · ${movementCounts.adjust}` },
            ].map((f) => (
              <Chip
                key={f.k}
                label={f.label}
                size="small"
                clickable
                variant={filter === f.k ? 'filled' : 'outlined'}
                color={filter === f.k ? 'primary' : 'default'}
                onClick={() => setFilter(f.k)}
                sx={{ height: 24, fontSize: 11 }}
              />
            ))}
          </Stack>
        }
      >
        {filteredMovements.length === 0 ? (
          <Typography variant="caption" color="text.disabled">Chưa có giao dịch kho {filter !== 'all' && `loại "${MOVE_META[filter]?.label ?? filter}"`}.</Typography>
        ) : (
          <Timeline sx={{ m: 0, p: 0, [`& .${timelineItemClasses.root}:before`]: { flex: 0, padding: 0 } }}>
            {filteredMovements.map((m, k, arr) => (
              <MovementItem key={m._id ?? k} m={m} isLast={k === arr.length - 1} />
            ))}
          </Timeline>
        )}
      </SectionCard>
    </Stack>
  );
}
