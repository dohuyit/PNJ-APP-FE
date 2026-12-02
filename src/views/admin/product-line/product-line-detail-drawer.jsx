// src/views/admin/product-line/product-line-detail-drawer.jsx
// Detail drawer cho Dòng hàng — reuse pattern.

'use client';

import { useMemo, useState } from 'react';

import EditOutlined from '@mui/icons-material/EditOutlined';
import LinkOutlined from '@mui/icons-material/LinkOutlined';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import MoreVertOutlined from '@mui/icons-material/MoreVertOutlined';
import LanguageOutlined from '@mui/icons-material/LanguageOutlined';
import CategoryOutlined from '@mui/icons-material/CategoryOutlined';
import ArrowBackOutlined from '@mui/icons-material/ArrowBackOutlined';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import LocalOfferOutlined from '@mui/icons-material/LocalOfferOutlined';
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import {
  Box, Tab, Tabs, Chip, Menu, Stack, Avatar, Button, Drawer, Divider,
  MenuItem, IconButton, Typography,
} from '@mui/material';

import { fDate } from 'src/utils/format-time';

import { useGetProductLineCrossModule } from 'src/actions/admin/product-line';

import { Scrollbar } from 'src/components/scrollbar';

import { OverviewTab } from './detail/tabs/overview-tab';
import { ProductsTab } from './detail/tabs/products-tab';
import { ClassificationTab } from './detail/tabs/classification-tab';
import { ContentSupportTab } from './detail/tabs/content-support-tab';

const STATUS_META = {
  active:   { label: 'Đang hiển thị', color: '#059669' },
  draft:    { label: 'Nháp',           color: '#6B7280' },
  inactive: { label: 'Tạm ẩn',         color: '#9CA3AF' },
};

const TABS = [
  { key: 'overview',       Icon: DashboardOutlined,   label: 'Tổng quan' },
  { key: 'classification', Icon: CategoryOutlined,    label: 'Phân loại & nhóm con' },
  { key: 'products',       Icon: Inventory2Outlined,  label: 'Sản phẩm' },
  { key: 'content',        Icon: LanguageOutlined,    label: 'Nội dung · Hỗ trợ · SEO' },
  { key: 'activity',       Icon: HistoryOutlined,     label: 'Nhật ký' },
];

function HeroHeader({ line, cross }) {
  const status = STATUS_META[line.status] ?? STATUS_META.active;

  return (
    <Box sx={{ px: { xs: 2, md: 3 }, pt: 2, pb: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
      <Stack direction="row" alignItems="flex-start" spacing={2}>
        <Avatar variant="rounded" sx={{ width: 64, height: 64, bgcolor: 'grey.100', border: 1, borderColor: 'divider' }}>
          <LocalOfferOutlined sx={{ fontSize: 28, color: 'text.disabled' }} />
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 18, fontWeight: 600, lineHeight: 1.3 }} noWrap>{line.name}</Typography>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }} flexWrap="wrap">
            <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>/{line.slug}</Typography>
            <Chip size="small" variant="outlined" label={status.label} sx={{ height: 20, fontSize: 11, borderColor: status.color, color: status.color }} />
            {line.is_co_brand && <Chip size="small" variant="outlined" color="info" label={`Co-brand · ${line.co_brand_partner ?? ''}`} sx={{ height: 20, fontSize: 11 }} />}
            {line.is_featured_home && <Chip size="small" variant="outlined" color="warning" label="Nổi bật trang chủ" sx={{ height: 20, fontSize: 11 }} />}
            {line.is_in_mega_menu && <Chip size="small" variant="outlined" color="primary" label="Mega-menu" sx={{ height: 20, fontSize: 11 }} />}
          </Stack>
          {line.tagline && (
            <Typography variant="body2" sx={{ fontStyle: 'italic', color: 'text.secondary', mt: 0.75 }}>&ldquo;{line.tagline}&rdquo;</Typography>
          )}
        </Box>
      </Stack>

      <Stack direction="row" spacing={3} flexWrap="wrap" sx={{ mt: 1.5, rowGap: 1 }}>
        <Meta label="Thương hiệu" value={cross.brand?.name} />
        <Meta label="Số SP" value={cross.products?.length ?? 0} />
        <Meta label="Chủng loại" value={line.jewelry_types?.length ?? 0} />
        <Meta label="Chất liệu" value={line.materials?.length ?? 0} />
        <Meta label="Nhóm con" value={line.sub_types?.length ?? 0} />
        <Meta label="Thứ tự" value={`#${line.sort ?? '—'}`} />
      </Stack>
    </Box>
  );
}

function Meta({ label, value }) {
  return (
    <Stack direction="row" spacing={0.75} alignItems="center">
      <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 10.5, letterSpacing: 0.3, textTransform: 'uppercase', fontWeight: 600 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontSize: 12.5, fontWeight: 500 }} noWrap>{value ?? '—'}</Typography>
    </Stack>
  );
}

function TabBar({ value, onChange, counts }) {
  return (
    <Tabs
      value={value}
      onChange={(_, v) => onChange(v)}
      variant="scrollable" scrollButtons="auto"
      sx={{
        px: { xs: 1.5, md: 3 },
        borderBottom: 1, borderColor: 'divider',
        bgcolor: 'background.paper',
        minHeight: 44,
        '& .MuiTabs-flexContainer': { gap: 0.5 },
        '& .MuiTab-root': { minHeight: 44, minWidth: 'auto', textTransform: 'none', fontSize: 13, fontWeight: 500, px: 1, mr: 0 },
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
              counts?.[t.key] != null ? (
                <Stack component="span" direction="row" spacing={0.75} alignItems="center">
                  <span>{t.label}</span>
                  <Box component="span" sx={{ px: 0.75, py: 0.125, borderRadius: 0.5, fontSize: 10, fontWeight: 600, bgcolor: 'grey.100', color: 'text.secondary' }}>
                    {counts[t.key]}
                  </Box>
                </Stack>
              ) : t.label
            }
          />
        );
      })}
    </Tabs>
  );
}

export function ProductLineDetailDrawer({ open, onClose, line, onEdit }) {
  const [tab, setTab] = useState('overview');
  const [moreAnchor, setMoreAnchor] = useState(null);
  const cross = useGetProductLineCrossModule(line);

  const counts = useMemo(() => ({
    classification: (line?.jewelry_types?.length ?? 0) + (line?.materials?.length ?? 0) || null,
    products: cross?.products?.length || null,
  }), [cross, line]);

  if (!line) return null;

  return (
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
          size="small" variant="contained"
          startIcon={<EditOutlined sx={{ fontSize: 16 }} />}
          onClick={() => { onEdit?.(line); onClose(); }}
        >
          Chỉnh sửa dòng hàng
        </Button>
        <Button
          size="small" variant="outlined" color="inherit"
          startIcon={<VisibilityOutlined sx={{ fontSize: 16 }} />}
          onClick={() => line.slug && window.open(`/dong-hang/${line.slug}`, '_blank', 'noopener,noreferrer')}
        >
          Xem trên site
        </Button>
        <IconButton size="small" onClick={(e) => setMoreAnchor(e.currentTarget)} sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
          <MoreVertOutlined sx={{ fontSize: 16 }} />
        </IconButton>
        <Menu anchorEl={moreAnchor} open={!!moreAnchor} onClose={() => setMoreAnchor(null)} slotProps={{ paper: { sx: { minWidth: 220 } } }}>
          <MenuItem onClick={() => { navigator.clipboard?.writeText(line.slug ?? ''); setMoreAnchor(null); }}>
            <ContentCopyOutlined sx={{ fontSize: 16, mr: 1 }} /> Sao chép slug
          </MenuItem>
          <MenuItem onClick={() => { navigator.clipboard?.writeText(window.location.href); setMoreAnchor(null); }}>
            <LinkOutlined sx={{ fontSize: 16, mr: 1 }} /> Sao chép liên kết
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => setMoreAnchor(null)}>
            <ContentCopyOutlined sx={{ fontSize: 16, mr: 1 }} /> Nhân bản dòng hàng
          </MenuItem>
          <MenuItem onClick={() => setMoreAnchor(null)} sx={{ color: 'error.main' }} disabled={(cross.products?.length ?? 0) > 0}>
            <DeleteOutlineOutlined sx={{ fontSize: 16, mr: 1 }} /> Xoá dòng hàng
          </MenuItem>
        </Menu>
      </Stack>

      <HeroHeader line={line} cross={cross} />

      <TabBar value={tab} onChange={setTab} counts={counts} />

      <Scrollbar sx={{ flex: 1, minHeight: 0, bgcolor: 'grey.50' }}>
        <Box sx={{ p: { xs: 2, md: 3 }, pb: { xs: 10, md: 10 } }}>
          {tab === 'overview'       && <OverviewTab       line={line} cross={cross} />}
          {tab === 'classification' && <ClassificationTab line={line} />}
          {tab === 'products'       && <ProductsTab       line={line} cross={cross} />}
          {tab === 'content'        && <ContentSupportTab line={line} cross={cross} />}
          {tab === 'activity'       && (
            <Typography variant="body2" color="text.disabled">Nhật ký thay đổi dòng hàng sẽ hiển thị tại đây (chưa có dữ liệu).</Typography>
          )}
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
        <HistoryOutlined sx={{ fontSize: 16, color: 'text.disabled' }} />
        <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>
          Cập nhật {line.updated_at ? fDate(line.updated_at) : '—'}
        </Typography>
        <Button variant="outlined" color="inherit" size="small" onClick={onClose} startIcon={<CloseOutlined sx={{ fontSize: 16 }} />}>
          Đóng
        </Button>
      </Stack>
    </Drawer>
  );
}
