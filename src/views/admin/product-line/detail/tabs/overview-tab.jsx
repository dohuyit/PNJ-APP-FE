// src/views/admin/product-line/detail/tabs/overview-tab.jsx

'use client';

import PaidOutlined from '@mui/icons-material/PaidOutlined';
import DiamondOutlined from '@mui/icons-material/DiamondOutlined';
import {
  Box, Chip, Grid, Stack, Typography,
} from '@mui/material';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';

import { fNumber, fCurrency } from 'src/utils/format-number';

import { ImgWire } from 'src/views/admin/_shared/img-wire';
import { SectionCard } from 'src/views/admin/_shared/section-card';

const MATERIAL_LABEL = { gold: 'Vàng', silver: 'Bạc', platinum: 'Platinum' };
const AUDIENCE_LABEL = { women: 'Nữ', men: 'Nam', children: 'Trẻ em' };

function KpiCell({ Icon, label, value, sub }) {
  return (
    <Box sx={{ p: 2, borderRight: 1, borderColor: 'divider', '&:last-child': { borderRight: 0 } }}>
      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.75 }}>
        <Icon sx={{ fontSize: 16, color: 'text.disabled' }} />
        <Typography variant="caption" sx={{ fontSize: 10.5, color: 'text.disabled', fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase' }}>
          {label}
        </Typography>
      </Stack>
      <Typography sx={{ fontSize: 18, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{value}</Typography>
      {sub && <Typography variant="caption" color="text.disabled">{sub}</Typography>}
    </Box>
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

export function OverviewTab({ line, cross }) {
  const products = cross.products ?? [];
  const materialsLabels = (line.materials ?? []).map((m) => MATERIAL_LABEL[m] ?? m).join(', ');
  const audiencesLabels = (line.audiences ?? []).map((a) => AUDIENCE_LABEL[a] ?? a).join(', ');
  const priceRange = line.price_min && line.price_max
    ? `${fCurrency(line.price_min)} — ${fCurrency(line.price_max)}`
    : line.price_min ? `Từ ${fCurrency(line.price_min)}`
    : '—';

  return (
    <Grid container spacing={2}>
      <Grid size={12}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden', bgcolor: 'background.paper' }}>
          <KpiCell Icon={Inventory2Outlined}  label="Số SP"         value={fNumber(products.length)} />
          <KpiCell Icon={PaidOutlined}        label="Khoảng giá"    value={priceRange} />
          <KpiCell Icon={DiamondOutlined}     label="Chủng loại SP" value={fNumber(line.jewelry_types?.length ?? 0)} sub={`${line.sub_types?.length ?? 0} nhóm con`} />
          <KpiCell Icon={StorefrontOutlined}  label="Thương hiệu"   value={cross.brand?.name ?? '—'} />
        </Box>
      </Grid>

      {line.banner_image_url && (
        <Grid size={12}>
          <SectionCard title="Banner landing">
            <ImgWire ratio="16/9" label="Banner" />
          </SectionCard>
        </Grid>
      )}

      {line.tagline && (
        <Grid size={12}>
          <SectionCard title="Slogan / Tagline">
            <Typography sx={{ fontSize: 15, fontStyle: 'italic', color: 'text.secondary' }}>&ldquo;{line.tagline}&rdquo;</Typography>
          </SectionCard>
        </Grid>
      )}

      {line.short_description && (
        <Grid size={12}>
          <SectionCard title="Mô tả ngắn">
            <Typography variant="body2" color="text.secondary">{line.short_description}</Typography>
          </SectionCard>
        </Grid>
      )}

      <Grid size={{ xs: 12, md: 6 }}>
        <SectionCard title="Thông tin cơ bản">
          <Stack spacing={1}>
            <KV label="Thương hiệu" value={cross.brand?.name} />
            <KV label="Bộ thuộc tính" value={cross.attrSet?.name} />
            <KV label="Chất liệu" value={materialsLabels} />
            <KV label="Đối tượng" value={audiencesLabels} />
            <KV label="Xu hướng" value={line.trend_tag} />
            <KV label="Slug URL" value={line.slug} />
          </Stack>
        </SectionCard>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <SectionCard title="Nhãn hiển thị">
          <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
            {line.is_featured_home && <Chip label="Nổi bật trang chủ" size="small" variant="outlined" color="warning" />}
            {line.is_in_mega_menu && <Chip label="Mega-menu" size="small" variant="outlined" color="primary" />}
            {line.show_gold_price_widget && <Chip label="Widget giá vàng" size="small" variant="outlined" />}
            {line.is_new_badge && <Chip label="NEW" size="small" variant="outlined" color="info" />}
            {line.is_co_brand && <Chip label={`Co-brand: ${line.co_brand_partner ?? '—'}`} size="small" variant="outlined" color="info" />}
            {!line.is_featured_home && !line.is_in_mega_menu && !line.show_gold_price_widget && !line.is_new_badge && !line.is_co_brand && (
              <Typography variant="caption" color="text.disabled">Chưa gắn nhãn.</Typography>
            )}
          </Stack>
        </SectionCard>
      </Grid>
    </Grid>
  );
}
