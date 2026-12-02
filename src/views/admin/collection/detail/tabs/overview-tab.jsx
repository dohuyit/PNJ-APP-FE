// src/views/admin/collection/detail/tabs/overview-tab.jsx

'use client';

import SortOutlined from '@mui/icons-material/SortOutlined';
import EventOutlined from '@mui/icons-material/EventOutlined';
import FavoriteOutlined from '@mui/icons-material/FavoriteOutlined';
import {
  Box, Chip, Grid, Stack, Typography,
} from '@mui/material';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';

import { fDate } from 'src/utils/format-time';
import { fNumber } from 'src/utils/format-number';

import { ImgWire } from 'src/views/admin/_shared/img-wire';
import { SectionCard } from 'src/views/admin/_shared/section-card';

const STATUS_LABEL = { active: 'Đang hiển thị', draft: 'Nháp', inactive: 'Tạm ẩn' };

function KpiCell({ Icon, label, value, sub }) {
  return (
    <Box sx={{ p: 2, borderRight: 1, borderColor: 'divider', '&:last-child': { borderRight: 0 } }}>
      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.75 }}>
        <Icon sx={{ fontSize: 16, color: 'text.disabled' }} />
        <Typography variant="caption" sx={{ fontSize: 10.5, color: 'text.disabled', fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase' }}>
          {label}
        </Typography>
      </Stack>
      <Typography sx={{ fontSize: 18, fontWeight: 600 }}>{value}</Typography>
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

export function OverviewTab({ collection, cross }) {
  const productsCount = cross.products?.length ?? collection.product_count ?? 0;

  return (
    <Grid container spacing={2}>
      <Grid size={12}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden', bgcolor: 'background.paper' }}>
          <KpiCell Icon={Inventory2Outlined} label="Số SP"           value={fNumber(productsCount)} sub={`${collection.status === 'active' ? 'Đang hiển thị' : STATUS_LABEL[collection.status] ?? collection.status}`} />
          <KpiCell Icon={EventOutlined}       label="Ngày ra mắt"     value={collection.launch_date ? fDate(collection.launch_date) : '—'} sub={collection.end_date ? `Kết thúc ${fDate(collection.end_date)}` : 'Không giới hạn'} />
          <KpiCell Icon={FavoriteOutlined}    label="BST cưới / mới"  value={`${collection.is_wedding ? 'Cưới' : '—'} / ${collection.is_new_badge ? 'NEW' : '—'}`} />
          <KpiCell Icon={SortOutlined}        label="Thứ tự hiển thị" value={`#${collection.sort ?? '—'}`} />
        </Box>
      </Grid>

      {collection.cover_url && (
        <Grid size={12}>
          <SectionCard title="Ảnh bìa">
            <ImgWire ratio="2/1" label="Cover" />
          </SectionCard>
        </Grid>
      )}

      {collection.short_description && (
        <Grid size={12}>
          <SectionCard title="Mô tả ngắn">
            <Typography variant="body2" color="text.secondary">{collection.short_description}</Typography>
          </SectionCard>
        </Grid>
      )}

      <Grid size={{ xs: 12, md: 6 }}>
        <SectionCard title="Thông tin cơ bản">
          <Stack spacing={1}>
            <KV label="Thương hiệu" value={cross.brand?.name} />
            <KV label="Slug URL" value={collection.slug} />
            <KV label="Thứ tự" value={`#${collection.sort ?? '—'}`} />
            <KV label="Trạng thái" value={STATUS_LABEL[collection.status] ?? collection.status} />
          </Stack>
        </SectionCard>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <SectionCard title="Nhãn gắn trên BST">
          <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
            {collection.is_wedding && <Chip label="BST Cưới" size="small" variant="outlined" color="error" />}
            {collection.is_new_badge && <Chip label="Nhãn NEW" size="small" variant="outlined" color="info" />}
            {collection.is_featured_home && <Chip label="Nổi bật trang chủ" size="small" variant="outlined" color="warning" />}
            {!collection.is_wedding && !collection.is_new_badge && !collection.is_featured_home && (
              <Typography variant="caption" color="text.disabled">Chưa gắn nhãn.</Typography>
            )}
          </Stack>
        </SectionCard>
      </Grid>
    </Grid>
  );
}
