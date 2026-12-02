// src/views/admin/product/detail/tabs/overview-tab.jsx — tổng quan SP

'use client';

import { useState } from 'react';

import PaidOutlined from '@mui/icons-material/PaidOutlined';
import StarOutlined from '@mui/icons-material/StarOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import ShoppingBagOutlined from '@mui/icons-material/ShoppingBagOutlined';
import {
  Box, Chip, Grid, Link, Stack, Button, Typography,
} from '@mui/material';

import { fNumber, fCurrency } from 'src/utils/format-number';

import { ImgWire } from 'src/views/admin/_shared/img-wire';
import { SectionCard } from 'src/views/admin/_shared/section-card';
import { CollectionDetailDrawer } from 'src/views/admin/collection/collection-detail-drawer';
import { ProductLineDetailDrawer } from 'src/views/admin/product-line/product-line-detail-drawer';

const MATERIAL_LABEL = { gold: 'Vàng', silver: 'Bạc', platinum: 'Platinum' };
const STONE_LABEL = { diamond_natural: 'Kim cương thiên nhiên', diamond_lab: 'Kim cương lab', cz: 'CZ', ecz: 'ECZ', pearl: 'Ngọc trai', colored_stone: 'Đá màu' };

function KpiCell({ Icon, label, value, sub }) {
  return (
    <Box sx={{ p: 2, borderRight: 1, borderColor: 'divider', '&:last-child': { borderRight: 0 } }}>
      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.75 }}>
        <Icon sx={{ fontSize: 16, color: 'text.disabled' }} />
        <Typography variant="caption" sx={{ fontSize: 10.5, color: 'text.disabled', fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase' }}>
          {label}
        </Typography>
      </Stack>
      <Typography sx={{ fontSize: 18, fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {value}
      </Typography>
      {sub && <Typography variant="caption" color="text.disabled">{sub}</Typography>}
    </Box>
  );
}

export function OverviewTab({ product, cross, onGoTab }) {
  const [viewingLine, setViewingLine] = useState(null);
  const [viewingCollection, setViewingCollection] = useState(null);

  const totalStock = (cross.variants ?? []).reduce((s, v) => s + (v.total_stock ?? 0), 0);
  const soldCount = product.stats?.sold_count ?? 0;
  const viewCount = product.stats?.view_count ?? 0;
  const rating = product.rating?.avg ?? 0;
  const ratingCount = product.rating?.count ?? 0;
  const price = product.sale_price ?? 0;
  const compareAt = product.compare_at_price ?? 0;
  const attrs = product.attrs ?? {};
  const material = MATERIAL_LABEL[attrs.material] ?? attrs.material;
  const stoneType = STONE_LABEL[attrs.stone_type] ?? attrs.stone_type;

  return (
    <Grid container spacing={2}>
      <Grid size={12}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden', bgcolor: 'background.paper' }}>
          <KpiCell Icon={PaidOutlined}         label="Giá bán"  value={fCurrency(price)} sub={compareAt > price ? `So giá ${fCurrency(compareAt)}` : null} />
          <KpiCell Icon={Inventory2Outlined}   label="Tồn kho"  value={fNumber(totalStock)} sub={`${cross.variants?.length ?? 0} biến thể`} />
          <KpiCell Icon={ShoppingBagOutlined}  label="Đã bán"   value={fNumber(soldCount)} sub={`${fNumber(viewCount)} lượt xem`} />
          <KpiCell Icon={StarOutlined}         label="Đánh giá" value={`${rating.toFixed(1)} ★`} sub={`${fNumber(ratingCount)} lượt`} />
        </Box>
      </Grid>

      {product.short_description && (
        <Grid size={12}>
          <SectionCard title="Mô tả ngắn">
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>{product.short_description}</Typography>
          </SectionCard>
        </Grid>
      )}

      <Grid size={{ xs: 12, md: 7 }}>
        <SectionCard title="Thuộc tính nhanh">
          <Grid container spacing={1.5}>
            {material && <AttrCell label="Chất liệu"   value={material} />}
            {attrs.gold_weight && <AttrCell label="Trọng lượng vàng" value={`${attrs.gold_weight} chỉ`} />}
            {stoneType && <AttrCell label="Đá chính"   value={stoneType} />}
            {attrs.stone_carat && <AttrCell label="Carat" value={attrs.stone_carat} />}
            {attrs.stone_color && <AttrCell label="Màu đá" value={attrs.stone_color} />}
            {attrs.stone_clarity && <AttrCell label="Độ trong" value={attrs.stone_clarity} />}
            {attrs.cert_type && <AttrCell label="Giấy CN" value={attrs.cert_type} />}
            {attrs.origin && <AttrCell label="Xuất xứ" value={attrs.origin} />}
          </Grid>
        </SectionCard>
      </Grid>

      <Grid size={{ xs: 12, md: 5 }}>
        <SectionCard title="Phân loại & liên kết">
          <Stack spacing={1}>
            <KV label="Danh mục"    value={cross.category?.name} />
            <KV label="Thương hiệu" value={cross.brand?.name} />
            <KV
              label="Dòng hàng"
              value={cross.line ? (
                <Link
                  component="button" type="button" underline="hover" color="inherit"
                  onClick={() => setViewingLine(cross.line)}
                  sx={{ fontWeight: 500 }}
                >
                  {cross.line.name}
                </Link>
              ) : null}
            />
            <KV
              label="Bộ sưu tập"
              value={(cross.collections ?? []).length > 0 ? (
                <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5, justifyContent: 'flex-end' }}>
                  {cross.collections.map((c) => (
                    <Chip
                      key={c._id}
                      label={c.name}
                      size="small" variant="outlined" clickable
                      onClick={() => setViewingCollection(c)}
                      sx={{ height: 20, fontSize: 11 }}
                    />
                  ))}
                </Stack>
              ) : null}
            />
          </Stack>
        </SectionCard>
      </Grid>

      {(product.gallery_image_urls?.length ?? 0) > 0 && (
        <Grid size={12}>
          <SectionCard
            title={`Hình ảnh (${product.gallery_image_urls.length})`}
            action={<Button size="small" onClick={() => onGoTab('media')}>Xem tất cả →</Button>}
          >
            <Grid container spacing={1}>
              {product.gallery_image_urls.slice(0, 5).map((url, i) => (
                <Grid key={i} size={{ xs: 4, md: 2 }}>
                  <ImgWire ratio="1/1" label={`ảnh ${i + 1}`} />
                </Grid>
              ))}
            </Grid>
          </SectionCard>
        </Grid>
      )}

      {(product.tags?.length ?? 0) > 0 && (
        <Grid size={12}>
          <SectionCard title="Tags">
            <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
              {product.tags.map((tag, k) => (
                <Chip key={k} label={tag} size="small" variant="outlined" />
              ))}
            </Stack>
          </SectionCard>
        </Grid>
      )}

      <ProductLineDetailDrawer
        open={!!viewingLine}
        line={viewingLine}
        onClose={() => setViewingLine(null)}
      />
      <CollectionDetailDrawer
        open={!!viewingCollection}
        collection={viewingCollection}
        onClose={() => setViewingCollection(null)}
      />
    </Grid>
  );
}

function AttrCell({ label, value }) {
  return (
    <Grid size={{ xs: 6, md: 4 }}>
      <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 600, letterSpacing: 0.3, textTransform: 'uppercase', fontSize: 10.5 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 500 }}>{value}</Typography>
    </Grid>
  );
}

function KV({ label, value }) {
  return (
    <Stack direction="row" justifyContent="space-between" spacing={1}>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 500, textAlign: 'right' }}>
        {value || <Box component="span" sx={{ color: 'text.disabled' }}>—</Box>}
      </Typography>
    </Stack>
  );
}
