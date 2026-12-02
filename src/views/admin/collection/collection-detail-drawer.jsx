// src/views/admin/collection/collection-detail-drawer.jsx
// Detail drawer cho Bộ sưu tập — reuse pattern từ order/product detail.

'use client';

import { useMemo, useState } from 'react';

import EditOutlined from '@mui/icons-material/EditOutlined';
import LinkOutlined from '@mui/icons-material/LinkOutlined';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import MoreVertOutlined from '@mui/icons-material/MoreVertOutlined';
import LanguageOutlined from '@mui/icons-material/LanguageOutlined';
import ArrowBackOutlined from '@mui/icons-material/ArrowBackOutlined';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined';
import CollectionsOutlined from '@mui/icons-material/CollectionsOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import {
  Box, Tab, Tabs, Chip, Menu, Stack, Avatar, Button, Drawer, Divider,
  MenuItem, IconButton, Typography,
} from '@mui/material';

import { fDate } from 'src/utils/format-time';

import { useGetCollectionCrossModule } from 'src/actions/admin/collection';

import { Scrollbar } from 'src/components/scrollbar';

import { OverviewTab } from './detail/tabs/overview-tab';
import { ProductsTab } from './detail/tabs/products-tab';
import { ContentSeoTab } from './detail/tabs/content-seo-tab';

const STATUS_META = {
  active:   { label: 'Đang hiển thị', color: '#059669' },
  draft:    { label: 'Nháp',           color: '#6B7280' },
  inactive: { label: 'Tạm ẩn',         color: '#9CA3AF' },
};

const TABS = [
  { key: 'overview', Icon: DashboardOutlined,   label: 'Tổng quan' },
  { key: 'products', Icon: Inventory2Outlined,  label: 'Sản phẩm' },
  { key: 'content',  Icon: LanguageOutlined,    label: 'Nội dung & SEO' },
  { key: 'activity', Icon: HistoryOutlined,     label: 'Nhật ký' },
];

function HeroHeader({ collection, cross }) {
  const status = STATUS_META[collection.status] ?? STATUS_META.active;

  return (
    <Box sx={{ px: { xs: 2, md: 3 }, pt: 2, pb: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
      <Stack direction="row" alignItems="flex-start" spacing={2}>
        <Avatar variant="rounded" sx={{ width: 64, height: 64, bgcolor: 'grey.100', border: 1, borderColor: 'divider' }}>
          <CollectionsOutlined sx={{ fontSize: 28, color: 'text.disabled' }} />
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 18, fontWeight: 600, lineHeight: 1.3 }} noWrap>{collection.name}</Typography>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }} flexWrap="wrap">
            <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>/{collection.slug}</Typography>
            <Chip size="small" variant="outlined" label={status.label} sx={{ height: 20, fontSize: 11, borderColor: status.color, color: status.color }} />
            {collection.is_wedding && <Chip size="small" variant="outlined" color="error" label="BST Cưới" sx={{ height: 20, fontSize: 11 }} />}
            {collection.is_new_badge && <Chip size="small" variant="outlined" color="info" label="NEW" sx={{ height: 20, fontSize: 11 }} />}
            {collection.is_featured_home && <Chip size="small" variant="outlined" color="warning" label="Nổi bật trang chủ" sx={{ height: 20, fontSize: 11 }} />}
          </Stack>
        </Box>
      </Stack>

      <Stack direction="row" spacing={3} flexWrap="wrap" sx={{ mt: 1.5, rowGap: 1 }}>
        <Meta label="Thương hiệu" value={cross.brand?.name} />
        <Meta label="Số SP" value={cross.products?.length ?? collection.product_count ?? 0} />
        <Meta label="Ra mắt" value={collection.launch_date ? fDate(collection.launch_date) : '—'} />
        {collection.end_date && <Meta label="Kết thúc" value={fDate(collection.end_date)} />}
        <Meta label="Thứ tự" value={`#${collection.sort ?? '—'}`} />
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

export function CollectionDetailDrawer({ open, onClose, collection, onEdit }) {
  const [tab, setTab] = useState('overview');
  const [moreAnchor, setMoreAnchor] = useState(null);
  const cross = useGetCollectionCrossModule(collection);

  const counts = useMemo(() => ({
    products: cross?.products?.length || null,
  }), [cross]);

  if (!collection) return null;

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
          onClick={() => { onEdit?.(collection); onClose(); }}
        >
          Chỉnh sửa BST
        </Button>
        <Button
          size="small" variant="outlined" color="inherit"
          startIcon={<VisibilityOutlined sx={{ fontSize: 16 }} />}
          onClick={() => collection.slug && window.open(`/collection/${collection.slug}`, '_blank', 'noopener,noreferrer')}
        >
          Xem trên site
        </Button>
        <IconButton size="small" onClick={(e) => setMoreAnchor(e.currentTarget)} sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
          <MoreVertOutlined sx={{ fontSize: 16 }} />
        </IconButton>
        <Menu anchorEl={moreAnchor} open={!!moreAnchor} onClose={() => setMoreAnchor(null)} slotProps={{ paper: { sx: { minWidth: 220 } } }}>
          <MenuItem onClick={() => { navigator.clipboard?.writeText(collection.slug ?? ''); setMoreAnchor(null); }}>
            <ContentCopyOutlined sx={{ fontSize: 16, mr: 1 }} /> Sao chép slug
          </MenuItem>
          <MenuItem onClick={() => { navigator.clipboard?.writeText(window.location.href); setMoreAnchor(null); }}>
            <LinkOutlined sx={{ fontSize: 16, mr: 1 }} /> Sao chép liên kết
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => setMoreAnchor(null)}>
            <ContentCopyOutlined sx={{ fontSize: 16, mr: 1 }} /> Nhân bản BST
          </MenuItem>
          <MenuItem onClick={() => setMoreAnchor(null)} sx={{ color: 'error.main' }} disabled={(collection.product_count ?? 0) > 0}>
            <DeleteOutlineOutlined sx={{ fontSize: 16, mr: 1 }} /> Xoá BST
          </MenuItem>
        </Menu>
      </Stack>

      <HeroHeader collection={collection} cross={cross} />

      <TabBar value={tab} onChange={setTab} counts={counts} />

      <Scrollbar sx={{ flex: 1, minHeight: 0, bgcolor: 'grey.50' }}>
        <Box sx={{ p: { xs: 2, md: 3 }, pb: { xs: 10, md: 10 } }}>
          {tab === 'overview' && <OverviewTab collection={collection} cross={cross} />}
          {tab === 'products' && <ProductsTab collection={collection} cross={cross} />}
          {tab === 'content'  && <ContentSeoTab collection={collection} />}
          {tab === 'activity' && (
            <Typography variant="body2" color="text.disabled">Nhật ký thay đổi BST sẽ hiển thị tại đây (chưa có dữ liệu).</Typography>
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
          Ra mắt {collection.launch_date ? fDate(collection.launch_date) : '—'} · Cập nhật {collection.updated_at ? fDate(collection.updated_at) : '—'}
        </Typography>
        <Button variant="outlined" color="inherit" size="small" onClick={onClose} startIcon={<CloseOutlined sx={{ fontSize: 16 }} />}>
          Đóng
        </Button>
      </Stack>
    </Drawer>
  );
}
