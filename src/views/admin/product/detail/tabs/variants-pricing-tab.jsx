// src/views/admin/product/detail/tabs/variants-pricing-tab.jsx
// Card-grid style — visual, soft, distinctive.
// Summary strip + variant cards với price prominent + stock progress bar.

'use client';

import EditOutlined from '@mui/icons-material/EditOutlined';
import PaidOutlined from '@mui/icons-material/PaidOutlined';
import WarningOutlined from '@mui/icons-material/WarningOutlined';
import StarRateOutlined from '@mui/icons-material/StarRateOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined';
import AddCircleOutlineOutlined from '@mui/icons-material/AddCircleOutlineOutlined';
import {
  Box, Chip, Grid, Stack, Button, Tooltip, Typography, IconButton, LinearProgress,
} from '@mui/material';

import { fNumber, fCurrency } from 'src/utils/format-number';

import { SectionCard } from 'src/views/admin/_shared/section-card';

function stockMeta(stock) {
  if (stock === 0) return { label: 'Hết hàng', color: '#DC2626', tone: 'error.main' };
  if (stock <= 3)  return { label: 'Sắp hết', color: '#D97706', tone: 'warning.main' };
  if (stock <= 10) return { label: 'Còn ít',  color: '#2563EB', tone: 'info.main' };
  return { label: 'Còn nhiều', color: '#059669', tone: 'success.main' };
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

function VariantCard({ v }) {
  const stock = v.total_stock ?? 0;
  const reserved = v.reserved ?? 0;
  const available = Math.max(0, stock - reserved);
  const pct = stock > 0 ? Math.min(100, (available / Math.max(stock, 10)) * 100) : 0;
  const meta = stockMeta(stock);
  const attrs = Object.entries(v.attribute_values ?? {});

  return (
    <Box
      sx={{
        position: 'relative',
        border: 1, borderColor: v.is_default ? 'warning.light' : 'divider',
        borderLeftWidth: v.is_default ? 3 : 1,
        borderLeftColor: v.is_default ? 'warning.main' : 'divider',
        borderRadius: 1,
        p: 2,
        bgcolor: 'background.paper',
        transition: 'border-color .15s, box-shadow .15s',
        '&:hover': { borderColor: 'text.primary', boxShadow: '0 1px 3px rgba(145,158,171,.12)' },
      }}
    >
      {/* Header: SKU + default badge + actions */}
      <Stack direction="row" alignItems="flex-start" spacing={1} sx={{ mb: 1.25 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Typography sx={{ fontFamily: 'monospace', fontSize: 12.5, fontWeight: 600 }} noWrap>{v.sku}</Typography>
            {v.is_default && (
              <Tooltip title="Biến thể mặc định">
                <StarRateOutlined sx={{ fontSize: 14, color: 'warning.main' }} />
              </Tooltip>
            )}
          </Stack>
          {attrs.length > 0 && (
            <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5, mt: 0.75 }}>
              {attrs.map(([k, val]) => (
                <Chip
                  key={k}
                  label={`${k}: ${val}`}
                  size="small" variant="outlined"
                  sx={{ height: 18, fontSize: 10, fontWeight: 500 }}
                />
              ))}
            </Stack>
          )}
        </Box>
        <Stack direction="row" spacing={0.25}>
          <Tooltip title="Chỉnh sửa">
            <IconButton size="small"><EditOutlined sx={{ fontSize: 15 }} /></IconButton>
          </Tooltip>
          <Tooltip title="Sao chép SKU">
            <IconButton size="small" onClick={() => navigator.clipboard?.writeText(v.sku)}>
              <ContentCopyOutlined sx={{ fontSize: 15 }} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      {/* Price block — prominent */}
      <Box sx={{ mb: 1.25 }}>
        <Typography sx={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>
          {fCurrency(v.price)}
        </Typography>
        {v.cost_price != null && (
          <Typography variant="caption" color="text.disabled" sx={{ fontVariantNumeric: 'tabular-nums' }}>
            Giá vốn {fCurrency(v.cost_price)} · Lợi nhuận {fCurrency(v.price - v.cost_price)}
          </Typography>
        )}
      </Box>

      {/* Stock bar */}
      <Box>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.5 }}>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Chip
              size="small" variant="outlined"
              label={meta.label}
              sx={{ height: 18, fontSize: 10, fontWeight: 500, borderColor: meta.color, color: meta.color }}
            />
            {reserved > 0 && (
              <Typography variant="caption" color="warning.dark">· {reserved} giữ</Typography>
            )}
          </Stack>
          <Typography variant="caption" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
            {fNumber(available)}/{fNumber(stock)}
          </Typography>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={pct}
          sx={{
            height: 4, borderRadius: 1, bgcolor: 'grey.100',
            '& .MuiLinearProgress-bar': { bgcolor: meta.tone, borderRadius: 1 },
          }}
        />
      </Box>
    </Box>
  );
}

export function VariantsPricingTab({ cross }) {
  const variants = cross.variants ?? [];

  const prices = variants.map((v) => v.price ?? 0).filter(Boolean);
  const totalStock = variants.reduce((s, v) => s + (v.total_stock ?? 0), 0);
  const totalReserved = variants.reduce((s, v) => s + (v.reserved ?? 0), 0);
  const outOfStock = variants.filter((v) => (v.total_stock ?? 0) === 0).length;
  const lowStock = variants.filter((v) => (v.total_stock ?? 0) > 0 && (v.total_stock ?? 0) <= 3).length;
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const maxPrice = prices.length ? Math.max(...prices) : 0;

  return (
    <Stack spacing={2}>
      {/* Summary strip */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden', bgcolor: 'background.paper' }}>
        <SummaryCell
          label="Khoảng giá"
          value={minPrice === maxPrice ? fCurrency(minPrice) : fCurrency(minPrice)}
          sub={minPrice !== maxPrice ? `→ ${fCurrency(maxPrice)}` : 'Giá đồng nhất'}
        />
        <SummaryCell
          label="Tổng tồn kho"
          value={fNumber(totalStock)}
          sub={totalReserved > 0 ? `${fNumber(totalReserved)} đang giữ` : 'Không có giữ chỗ'}
        />
        <SummaryCell
          label="Biến thể"
          value={fNumber(variants.length)}
          sub={`${variants.length - outOfStock} còn bán`}
        />
        <SummaryCell
          label="Cảnh báo"
          value={fNumber(outOfStock + lowStock)}
          sub={`${outOfStock} hết · ${lowStock} sắp hết`}
        />
      </Box>

      {/* Alert banner nếu có cảnh báo */}
      {(outOfStock > 0 || lowStock > 0) && (
        <Box
          sx={{
            p: 1.5, borderRadius: 1,
            border: 1, borderColor: 'warning.light',
            bgcolor: 'warning.lighter',
            display: 'flex', alignItems: 'center', gap: 1,
          }}
        >
          <WarningOutlined sx={{ fontSize: 18, color: 'warning.dark' }} />
          <Typography variant="body2" sx={{ color: 'warning.darker', flex: 1 }}>
            {outOfStock > 0 && <>{outOfStock} biến thể <b>hết hàng</b>. </>}
            {lowStock > 0 && <>{lowStock} biến thể <b>sắp hết</b> (≤3). </>}
            Nên nhập thêm hoặc điều chuyển kho.
          </Typography>
          <Button size="small" color="warning" variant="outlined" startIcon={<Inventory2Outlined sx={{ fontSize: 16 }} />}>
            Nhập kho
          </Button>
        </Box>
      )}

      <SectionCard
        title={`Danh sách biến thể (${variants.length})`}
        action={
          <Stack direction="row" spacing={1}>
            <Button size="small" color="inherit" startIcon={<PaidOutlined sx={{ fontSize: 16 }} />}>
              Sửa giá hàng loạt
            </Button>
            <Button size="small" startIcon={<AddCircleOutlineOutlined sx={{ fontSize: 16 }} />}>
              Thêm biến thể
            </Button>
          </Stack>
        }
      >
        {variants.length === 0 ? (
          <Typography variant="caption" color="text.disabled">Sản phẩm không có biến thể.</Typography>
        ) : (
          <Grid container spacing={1.5}>
            {variants.map((v) => (
              <Grid key={v.sku ?? v._id} size={{ xs: 12, sm: 6, md: 4 }}>
                <VariantCard v={v} />
              </Grid>
            ))}
          </Grid>
        )}
      </SectionCard>
    </Stack>
  );
}
