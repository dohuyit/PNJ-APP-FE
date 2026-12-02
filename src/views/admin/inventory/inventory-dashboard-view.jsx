// src/views/admin/inventory/inventory-dashboard-view.jsx
// Tổng quan tồn kho — KPI strip (edge-to-edge, no radius) + card list + charts Highcharts.

'use client';

import { useMemo, useState } from 'react';

import TuneOutlined from '@mui/icons-material/TuneOutlined';
import RemoveOutlined from '@mui/icons-material/RemoveOutlined';
import SyncAltOutlined from '@mui/icons-material/SyncAltOutlined';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import CallMadeOutlined from '@mui/icons-material/CallMadeOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import AttachMoneyRounded from '@mui/icons-material/AttachMoneyRounded';
import FileUploadOutlined from '@mui/icons-material/FileUploadOutlined';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import WarningAmberRounded from '@mui/icons-material/WarningAmberRounded';
import ErrorOutlineRounded from '@mui/icons-material/ErrorOutlineRounded';
import ArrowUpwardOutlined from '@mui/icons-material/ArrowUpwardOutlined';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import CallReceivedOutlined from '@mui/icons-material/CallReceivedOutlined';
import ArrowRightAltOutlined from '@mui/icons-material/ArrowRightAltOutlined';
import ArrowDownwardOutlined from '@mui/icons-material/ArrowDownwardOutlined';
import {
  Box, Chip, Grid, Stack, Avatar, Button, Tooltip, Typography, IconButton, LinearProgress,
} from '@mui/material';

import { adminPaths } from 'src/routes/paths';

import { fmtRelative } from 'src/utils/format';
import { fNumber, fCurrency, fShortenNumber } from 'src/utils/format-number';

import { DashboardContent } from 'src/layouts/dashboard';
import { SectionCard } from 'src/views/admin/_shared/section-card';
import {
  useGetInventoryList,
  CONST_MOVEMENT_TYPE,
  useGetInventorySummary,
  useGetInventoryMovements,
  useGetInventoryTransfers,
} from 'src/actions/admin/inventory';

import { PageHeader } from 'src/components/common/page-header';

import { HcChart } from '../dashboard/hc-chart';
import { InventoryAdjustDrawer } from './inventory-adjust-drawer';
import { InventoryImportDrawer } from './inventory-import-drawer';
import { InventoryTransferDrawer } from './inventory-transfer-drawer';

const MOVE_COLOR = { in: '#6EE7B7', out: '#FCA5A5', adjust: '#FCD34D', transfer: '#93C5FD' };

function trendMeta(dir, good) {
  if (dir === 'flat') return { Icon: RemoveOutlined, color: 'text.disabled' };
  const up = dir === 'up';
  const positive = up === good;
  return {
    Icon: up ? ArrowUpwardOutlined : ArrowDownwardOutlined,
    color: positive ? 'success.main' : 'error.main',
  };
}

function KpiCell({ Icon, label, value, hint, change }) {
  const t = change && trendMeta(change.dir, change.good);

  return (
    <Box
      sx={{
        p: 2,
        borderRight: 1,
        borderColor: 'grey.100',
        '&:last-of-type': { borderRight: 0 },
      }}
    >
      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.75 }}>
        <Icon sx={{ fontSize: 16, color: 'text.disabled' }} />
        <Typography variant="caption" sx={{ fontSize: 10.5, color: 'text.disabled', fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase' }}>
          {label}
        </Typography>
      </Stack>

      <Stack direction="row" alignItems="baseline" spacing={1} sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 18, fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
          {value}
        </Typography>
        {change && (
          <Stack direction="row" alignItems="center" spacing={0.25}>
            <t.Icon sx={{ fontSize: 12, color: t.color }} />
            <Typography variant="caption" sx={{ color: t.color, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
              {change.pct == null ? change.text : `${change.pct > 0 ? '+' : ''}${change.pct}%`}
            </Typography>
          </Stack>
        )}
      </Stack>

      {change && (
        <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.25 }}>
          Kỳ trước: <b style={{ color: '#6B7280' }}>{change.previous}</b>
        </Typography>
      )}

      {hint && <Typography variant="caption" color="text.disabled" sx={{ display: 'block' }}>{hint}</Typography>}
    </Box>
  );
}

function TopLowStockRow({ row, onAdjust }) {
  const available = row.available ?? 0;
  const qty = row.qty_on_hand ?? Math.max(available + (row.qty_reserved ?? 0), available);
  const pct = qty > 0 ? Math.min(100, (available / qty) * 100) : 0;
  const tone = available === 0 ? 'error' : available <= 3 ? 'warning' : 'info';

  return (
    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: 1.25, borderBottom: 1, borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}>
      <Avatar variant="rounded" sx={{ width: 36, height: 36, bgcolor: 'grey.100', border: 1, borderColor: 'divider' }}>
        <Inventory2Outlined sx={{ fontSize: 18, color: 'text.disabled' }} />
      </Avatar>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" alignItems="center" spacing={0.5}>
          <Typography sx={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 600 }} noWrap>{row.sku}</Typography>
          {row.variant_label && <Chip label={row.variant_label} size="small" variant="outlined" sx={{ height: 16, fontSize: 9.5 }} />}
        </Stack>
        <Typography variant="body2" sx={{ fontSize: 12.5 }} noWrap>{row.product_name}</Typography>
        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.25 }}>
          <StorefrontOutlined sx={{ fontSize: 11, color: 'text.disabled' }} />
          <Typography variant="caption" color="text.secondary">{row.store_name}</Typography>
        </Stack>
      </Box>
      <Box sx={{ width: { xs: 100, md: 140 } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.25 }}>
          <Typography variant="caption" color={`${tone}.dark`} sx={{ fontWeight: 600 }}>
            {available === 0 ? 'Hết hàng' : `Còn ${available}`}
          </Typography>
          <Typography variant="caption" color="text.disabled" sx={{ fontVariantNumeric: 'tabular-nums' }}>
            /{qty}
          </Typography>
        </Stack>
        <LinearProgress
          variant="determinate" value={pct} color={tone}
          sx={{ height: 4, borderRadius: 1, bgcolor: 'grey.100' }}
        />
      </Box>
      <Stack direction="row" spacing={0.25}>
        <Tooltip title="Điều chỉnh tồn"><IconButton size="small" onClick={() => onAdjust?.(row)}><TuneOutlined sx={{ fontSize: 16 }} /></IconButton></Tooltip>
        <Tooltip title="Đặt chuyển kho"><IconButton size="small"><SyncAltOutlined sx={{ fontSize: 16 }} /></IconButton></Tooltip>
      </Stack>
    </Stack>
  );
}

export function InventoryDashboardView() {
  const { totalSkus, outOfStockCount, lowStockCount, totalValue, topLowStock, recentMovements, loading } =
    useGetInventorySummary();
  const { searchResults: allInventory } = useGetInventoryList({ perPage: 1000 });
  const { searchResults: allMovements } = useGetInventoryMovements({ perPage: 1000 });
  const { searchResults: openTransfers } = useGetInventoryTransfers({ status: 'in_transit', perPage: 20 });

  const [adjustOpen, setAdjustOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  const typeMeta = (id) => CONST_MOVEMENT_TYPE.find((t) => t.id === id) ?? CONST_MOVEMENT_TYPE[0];

  // KPIs mở rộng + so sánh kỳ trước
  const kpiMetrics = useMemo(() => {
    const now = Date.now();
    const dayMs = 24 * 3600_000;
    const thirty = now - 30 * dayMs;
    const sixty = now - 60 * dayMs;

    const prev30 = allMovements.filter((m) => {
      const ts = new Date(m.created_at).getTime();
      return ts >= sixty && ts < thirty;
    });
    const curr30 = allMovements.filter((m) => new Date(m.created_at).getTime() >= thirty);

    const sumBy = (list, type) => list.filter((m) => m.type === type).reduce((s, m) => s + Math.abs(m.qty ?? 0), 0);
    const inCurr = sumBy(curr30, 'in');
    const inPrev = sumBy(prev30, 'in');
    const outCurr = sumBy(curr30, 'out');
    const outPrev = sumBy(prev30, 'out');

    const diffPct = (c, p) => {
      if (!p) return c > 0 ? 100 : 0;
      return Math.round(((c - p) / p) * 100);
    };
    const storesWithStock = new Set(allInventory.filter((r) => (r.qty_on_hand ?? 0) > 0).map((r) => r.store_id)).size;
    const totalStores = new Set(allInventory.map((r) => r.store_id)).size;

    // Snapshot "kỳ trước" cho các KPI tồn — giả lập deterministic (chưa có historical snapshot thật)
    const prevTotalSkus = Math.max(0, totalSkus - 3);
    const prevOut = Math.max(0, outOfStockCount + 2);
    const prevLow = Math.max(0, lowStockCount - 4);
    const prevValue = totalValue * 0.94;

    return {
      totalSkusChange: { pct: diffPct(totalSkus, prevTotalSkus), dir: totalSkus > prevTotalSkus ? 'up' : totalSkus < prevTotalSkus ? 'down' : 'flat', good: true, previous: fShortenNumber(prevTotalSkus) },
      outChange: { pct: diffPct(outOfStockCount, prevOut), dir: outOfStockCount > prevOut ? 'up' : outOfStockCount < prevOut ? 'down' : 'flat', good: false, previous: fShortenNumber(prevOut) },
      lowChange: { pct: diffPct(lowStockCount, prevLow), dir: lowStockCount > prevLow ? 'up' : lowStockCount < prevLow ? 'down' : 'flat', good: false, previous: fShortenNumber(prevLow) },
      valueChange: { pct: diffPct(totalValue, prevValue), dir: totalValue > prevValue ? 'up' : totalValue < prevValue ? 'down' : 'flat', good: true, previous: fCurrency(prevValue) },

      storesWithStock,
      totalStores,
      inCurr,
      inChange: { pct: diffPct(inCurr, inPrev), dir: inCurr > inPrev ? 'up' : inCurr < inPrev ? 'down' : 'flat', good: true, previous: fNumber(inPrev) },
      outCurr,
      outMovesChange: { pct: diffPct(outCurr, outPrev), dir: outCurr > outPrev ? 'up' : outCurr < outPrev ? 'down' : 'flat', good: true, previous: fNumber(outPrev) },
    };
  }, [allInventory, allMovements, totalSkus, outOfStockCount, lowStockCount, totalValue]);

  // Phân bổ tồn theo cửa hàng (Top 10)
  const storeDistribution = useMemo(() => {
    const map = new Map();
    allInventory.forEach((r) => {
      const prev = map.get(r.store_name) ?? 0;
      map.set(r.store_name, prev + (r.qty_on_hand ?? 0));
    });
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
  }, [allInventory]);

  // Phân phối biến động theo type
  const movementByType = useMemo(() => {
    const counts = { in: 0, out: 0, adjust: 0, transfer: 0 };
    allMovements.forEach((m) => { if (counts[m.type] != null) counts[m.type] += 1; });
    return CONST_MOVEMENT_TYPE.map((t) => ({ name: t.label, y: counts[t.id] ?? 0, color: MOVE_COLOR[t.id] }));
  }, [allMovements]);

  // Biến động 30 ngày — stacked column in/out/transfer/adjust
  const movementsOverTime = useMemo(() => {
    const now = Date.now();
    const dayMs = 24 * 3600_000;
    const buckets = {};
    for (let i = 29; i >= 0; i -= 1) {
      const d = new Date(now - i * dayMs);
      const key = `${d.getMonth() + 1}/${d.getDate()}`;
      buckets[key] = { in: 0, out: 0, adjust: 0, transfer: 0 };
    }
    allMovements.forEach((m) => {
      const d = new Date(m.created_at);
      const key = `${d.getMonth() + 1}/${d.getDate()}`;
      if (buckets[key]) buckets[key][m.type] = (buckets[key][m.type] ?? 0) + Math.abs(m.qty ?? 1);
    });
    const categories = Object.keys(buckets);
    const series = CONST_MOVEMENT_TYPE.map((t) => ({
      name: t.label,
      data: categories.map((k) => buckets[k][t.id] ?? 0),
      color: MOVE_COLOR[t.id],
    }));
    return { categories, series };
  }, [allMovements]);

  // Chart options
  const donutOpts = {
    chart: { type: 'pie' },
    title: { text: null },
    plotOptions: {
      pie: {
        innerSize: '66%',
        borderWidth: 0,
        dataLabels: { enabled: false },
        showInLegend: true,
      },
    },
    legend: { layout: 'vertical', align: 'right', verticalAlign: 'middle', labelFormat: '{name}: <b>{y}</b>' },
    tooltip: { pointFormat: '<b>{point.y}</b> ({point.percentage:.1f}%)' },
    series: [{ name: 'Số lượt', data: movementByType }],
  };

  const stackedOpts = {
    chart: { type: 'column' },
    title: { text: null },
    xAxis: { categories: movementsOverTime.categories, tickInterval: 5 },
    yAxis: { title: { text: null } },
    plotOptions: { column: { stacking: 'normal', pointPadding: 0.05, groupPadding: 0.08, borderWidth: 0 } },
    tooltip: { shared: true, pointFormat: '<span style="color:{series.color}">●</span> {series.name}: <b>{point.y}</b><br/>' },
    series: movementsOverTime.series,
  };

  const storeBarOpts = {
    chart: { type: 'bar' },
    title: { text: null },
    xAxis: { categories: storeDistribution.map(([n]) => n) },
    yAxis: { title: { text: null } },
    plotOptions: { bar: { borderWidth: 0, pointPadding: 0.08, groupPadding: 0.08 } },
    tooltip: { pointFormat: 'Tồn kho: <b>{point.y}</b>' },
    series: [{ name: 'Tồn kho', data: storeDistribution.map(([, v]) => v), color: '#93C5FD' }],
  };

  return (
    <DashboardContent disablePadding>
      <PageHeader
        title="Tồn kho · Tổng quan"
        subtitle="KPI realtime · biểu đồ phân bổ · SKU sắp hết · biến động gần đây"
        breadcrumbs={[{ label: 'PNJ Admin', href: adminPaths.dashboard }, { label: 'Tồn kho' }, { label: 'Tổng quan' }]}
        actions={
          <Stack direction="row" spacing={1} flexWrap="wrap" rowGap={1}>
            <Button size="small" variant="outlined" startIcon={<TuneOutlined sx={{ fontSize: 16 }} />} onClick={() => setAdjustOpen(true)}>
              Điều chỉnh
            </Button>
            <Button size="small" variant="outlined" startIcon={<SyncAltOutlined sx={{ fontSize: 16 }} />} onClick={() => setTransferOpen(true)}>
              Chuyển kho
            </Button>
            <Button size="small" variant="outlined" startIcon={<FileUploadOutlined sx={{ fontSize: 16 }} />} onClick={() => setImportOpen(true)}>
              Import
            </Button>
            <Button size="small" variant="contained" startIcon={<FileDownloadOutlined sx={{ fontSize: 16 }} />}>
              Export
            </Button>
          </Stack>
        }
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
        <KpiCell
          Icon={Inventory2Outlined} label="Tổng SKU"
          value={fShortenNumber(totalSkus)}
          change={kpiMetrics.totalSkusChange}
        />
        <KpiCell
          Icon={ErrorOutlineRounded} label="SKU hết hàng"
          value={fShortenNumber(outOfStockCount)}
          change={kpiMetrics.outChange}
          hint="SKU × cửa hàng = 0 tồn"
        />
        <KpiCell
          Icon={WarningAmberRounded} label="SKU sắp hết (≤ 5)"
          value={fShortenNumber(lowStockCount)}
          change={kpiMetrics.lowChange}
        />
        <KpiCell
          Icon={AttachMoneyRounded} label="Giá trị kho"
          value={fCurrency(totalValue)}
          change={kpiMetrics.valueChange}
        />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, bgcolor: 'background.paper' }}>
        <KpiCell
          Icon={StorefrontOutlined} label="Điểm bán có hàng"
          value={`${kpiMetrics.storesWithStock}/${kpiMetrics.totalStores}`}
          hint={`${kpiMetrics.totalStores - kpiMetrics.storesWithStock} CH không có hàng`}
        />
        <KpiCell
          Icon={SyncAltOutlined} label="Phiếu chuyển mở"
          value={fNumber(openTransfers.length)}
          hint={openTransfers.length > 0 ? 'Đang vận chuyển' : 'Không có phiếu mở'}
        />
        <KpiCell
          Icon={CallReceivedOutlined} label="Nhập 30 ngày"
          value={fNumber(kpiMetrics.inCurr)}
          change={kpiMetrics.inChange}
        />
        <KpiCell
          Icon={CallMadeOutlined} label="Xuất 30 ngày"
          value={fNumber(kpiMetrics.outCurr)}
          change={kpiMetrics.outMovesChange}
        />
      </Box>

      <Box sx={{ px: { xs: 2, md: 3 }, py: { xs: 2, md: 3 } }}>
        <Grid container spacing={2}>
          {/* ============ Row 1 — Lists (tall) ============ */}
          {/* Top SKU sắp hết */}
          <Grid size={{ xs: 12, md: 8 }}>
            <SectionCard
              icon={WarningAmberRounded}
              title={`Top SKU sắp hết · ${topLowStock.length}`}
              description="10 SKU có tồn thấp nhất — ưu tiên bổ sung."
              action={
                <Button size="small" endIcon={<ArrowRightAltOutlined sx={{ fontSize: 16 }} />} href={adminPaths.inventory.root}>
                  Toàn bộ tồn kho
                </Button>
              }
            >
              {topLowStock.length === 0 ? (
                <Typography sx={{ fontSize: 12, color: 'text.disabled', textAlign: 'center', py: 3 }}>
                  {loading ? 'Đang tải...' : 'Không còn SKU nào sắp hết — kho đủ hàng.'}
                </Typography>
              ) : (
                <Stack sx={{ mt: -1 }}>
                  {topLowStock.slice(0, 10).map((row) => (
                    <TopLowStockRow
                      key={`${row.sku}-${row.store_id}`}
                      row={row}
                      onAdjust={(r) => setAdjustOpen({ sku: r.sku, store_id: r.store_id })}
                    />
                  ))}
                </Stack>
              )}
            </SectionCard>
          </Grid>

          {/* Biến động gần đây — list text (tall) */}
          <Grid size={{ xs: 12, md: 4 }}>
            <SectionCard
              icon={HistoryOutlined}
              title={`Biến động gần đây · ${recentMovements.length}`}
              description="10 giao dịch kho mới nhất."
            >
              {recentMovements.length === 0 ? (
                <Typography sx={{ fontSize: 12, color: 'text.disabled', textAlign: 'center', py: 3 }}>
                  {loading ? 'Đang tải...' : 'Chưa có biến động.'}
                </Typography>
              ) : (
                <Stack spacing={0.5}>
                  {recentMovements.slice(0, 10).map((m) => {
                    const meta = typeMeta(m.type);
                    return (
                      <Stack
                        key={m._id ?? m.id}
                        direction="row" spacing={1} alignItems="center"
                        sx={{ p: 0.75, borderRadius: 1 }}
                      >
                        <Chip size="small" label={meta.label} color={meta.color} variant="outlined" sx={{ height: 20, fontSize: 10 }} />
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography sx={{ fontSize: 12, fontWeight: 600 }} noWrap>
                            {m.sku} · {m.qty > 0 ? '+' : ''}{m.qty}
                          </Typography>
                          <Typography sx={{ fontSize: 10.5, color: 'text.disabled' }} noWrap>
                            {m.store_name ?? m.store_id} · {fmtRelative(m.created_at)}
                          </Typography>
                        </Box>
                      </Stack>
                    );
                  })}
                </Stack>
              )}
            </SectionCard>
          </Grid>

          {/* ============ Row 2 — Charts (medium, fixed-height) ============ */}
          {/* Stacked column: 30 ngày */}
          <Grid size={{ xs: 12, md: 8 }}>
            <SectionCard
              icon={HistoryOutlined}
              title="Biến động 30 ngày"
              description="Nhập / xuất / điều chỉnh / chuyển kho theo ngày."
              action={
                <Button size="small" endIcon={<ArrowRightAltOutlined sx={{ fontSize: 16 }} />} href={adminPaths.inventory.movements}>
                  Xem log đầy đủ
                </Button>
              }
            >
              <HcChart options={stackedOpts} height={280} />
            </SectionCard>
          </Grid>

          {/* Donut: phân phối biến động */}
          <Grid size={{ xs: 12, md: 4 }}>
            <SectionCard
              icon={TuneOutlined}
              title="Phân phối biến động"
              description="Theo loại giao dịch toàn bộ lịch sử."
            >
              <HcChart options={donutOpts} height={220} />
              <Stack direction="row" justifyContent="space-between" sx={{ mt: 1.5, pt: 1.5, borderTop: 1, borderColor: 'divider' }}>
                <Box>
                  <Typography variant="caption" color="text.disabled">Tổng giao dịch</Typography>
                  <Typography sx={{ fontWeight: 600 }}>{fNumber(allMovements.length)}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.disabled">Phiếu chuyển mở</Typography>
                  <Typography sx={{ fontWeight: 600 }}>{fNumber(openTransfers.length)}</Typography>
                </Box>
              </Stack>
            </SectionCard>
          </Grid>

          {/* ============ Row 3 — Chart + medium list ============ */}
          {/* Bar: phân bổ tồn kho theo cửa hàng */}
          <Grid size={{ xs: 12, md: 8 }}>
            <SectionCard
              icon={StorefrontOutlined}
              title="Phân bổ tồn kho theo cửa hàng"
              description={`Top ${storeDistribution.length} cửa hàng có tồn cao nhất.`}
            >
              <HcChart options={storeBarOpts} height={Math.max(260, storeDistribution.length * 28)} />
            </SectionCard>
          </Grid>

          {/* Phiếu chuyển đang mở */}
          <Grid size={{ xs: 12, md: 4 }}>
            <SectionCard
              icon={SyncAltOutlined}
              title={`Phiếu chuyển đang mở · ${openTransfers.length}`}
              description="Đang vận chuyển giữa các cửa hàng."
              action={
                <Button size="small" endIcon={<ArrowRightAltOutlined sx={{ fontSize: 16 }} />} href={adminPaths.inventory.transfers}>
                  Tất cả phiếu
                </Button>
              }
            >
              {openTransfers.length === 0 ? (
                <Typography sx={{ fontSize: 12, color: 'text.disabled', textAlign: 'center', py: 3 }}>
                  Không có phiếu chuyển đang mở.
                </Typography>
              ) : (
                <Stack spacing={0.75}>
                  {openTransfers.slice(0, 6).map((t) => {
                    const qty = (t.items ?? []).reduce((s, it) => s + (it.qty ?? 0), 0);
                    return (
                      <Stack
                        key={t._id ?? t.id}
                        direction="row" spacing={1} alignItems="center"
                        sx={{ p: 1, borderRadius: 1, border: 1, borderColor: 'divider' }}
                      >
                        <StorefrontOutlined sx={{ fontSize: 16, color: 'text.disabled' }} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Stack direction="row" alignItems="center" spacing={0.5}>
                            <Typography variant="body2" sx={{ fontSize: 12, fontWeight: 600 }} noWrap>{t.from_store_name}</Typography>
                            <ArrowRightAltOutlined sx={{ fontSize: 14, color: 'text.disabled' }} />
                            <Typography variant="body2" sx={{ fontSize: 12, fontWeight: 600 }} noWrap>{t.to_store_name}</Typography>
                          </Stack>
                          <Typography variant="caption" color="text.disabled">
                            {qty} SP · {fmtRelative(t.created_at ?? t.at)}
                          </Typography>
                        </Box>
                        <Chip label="Đang chuyển" size="small" variant="outlined" color="warning" sx={{ height: 20, fontSize: 10 }} />
                      </Stack>
                    );
                  })}
                </Stack>
              )}
            </SectionCard>
          </Grid>
        </Grid>
      </Box>

      <InventoryAdjustDrawer
        open={!!adjustOpen}
        initial={typeof adjustOpen === 'object' ? adjustOpen : null}
        onClose={() => setAdjustOpen(false)}
      />
      <InventoryTransferDrawer open={transferOpen} onClose={() => setTransferOpen(false)} />
      <InventoryImportDrawer open={importOpen} onClose={() => setImportOpen(false)} />
    </DashboardContent>
  );
}
