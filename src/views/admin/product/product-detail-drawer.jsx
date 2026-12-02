// src/views/admin/product/product-detail-drawer.jsx
// Wide right-anchored drawer for product detail — same shell pattern as order-detail-drawer.
// Toolbar + Hero + 7 tabs + scroll body + sticky footer. MUI icons outlined, soft tone.

'use client';

import { useMemo, useState } from 'react';

import EditOutlined from '@mui/icons-material/EditOutlined';
import StarOutlined from '@mui/icons-material/StarOutlined';
import LinkOutlined from '@mui/icons-material/LinkOutlined';
import PaidOutlined from '@mui/icons-material/PaidOutlined';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import ArchiveOutlined from '@mui/icons-material/ArchiveOutlined';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import MoreVertOutlined from '@mui/icons-material/MoreVertOutlined';
import ArrowBackOutlined from '@mui/icons-material/ArrowBackOutlined';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import LocalOfferOutlined from '@mui/icons-material/LocalOfferOutlined';
import ShoppingBagOutlined from '@mui/icons-material/ShoppingBagOutlined';
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import CollectionsOutlined from '@mui/icons-material/CollectionsOutlined';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import {
  Box, Tab, Tabs, Chip, Menu, Stack, Avatar, Button, Drawer, Divider,
  MenuItem, IconButton, Typography,
} from '@mui/material';

import { fDate } from 'src/utils/format-time';
import { fCurrency } from 'src/utils/format-number';

import { useGetProductCrossModule } from 'src/actions/admin/product';

import { Scrollbar } from 'src/components/scrollbar';

import { MediaTab } from './detail/tabs/media-tab';
import { OrdersTab } from './detail/tabs/orders-tab';
import { ReviewsTab } from './detail/tabs/reviews-tab';
import { OverviewTab } from './detail/tabs/overview-tab';
import { InventoryTab } from './detail/tabs/inventory-tab';
import { DescriptionSeoTab } from './detail/tabs/description-seo-tab';
import { VariantsPricingTab } from './detail/tabs/variants-pricing-tab';

const STATUS_META = {
  active:       { label: 'Đang bán',  color: '#059669' },
  draft:        { label: 'Nháp',      color: '#6B7280' },
  inactive:     { label: 'Tạm ẩn',    color: '#9CA3AF' },
  out_of_stock: { label: 'Hết hàng',  color: '#DC2626' },
};

const TYPE_LABEL = { jewelry: 'Trang sức', watch: 'Đồng hồ', diamond: 'Kim cương', gift: 'Quà tặng', egift: 'eGift', collectible: 'Sưu tầm' };

const TABS = [
  { key: 'overview',    Icon: DashboardOutlined,     label: 'Tổng quan' },
  { key: 'variants',    Icon: LocalOfferOutlined,    label: 'Biến thể & giá' },
  { key: 'inventory',   Icon: Inventory2Outlined,    label: 'Kho & phân phối' },
  { key: 'media',       Icon: CollectionsOutlined,   label: 'Hình ảnh' },
  { key: 'description', Icon: DescriptionOutlined,   label: 'Mô tả & SEO' },
  { key: 'reviews',     Icon: StarOutlined,          label: 'Đánh giá' },
  { key: 'orders',      Icon: ShoppingBagOutlined,   label: 'Đơn hàng' },
  { key: 'activity',    Icon: HistoryOutlined,       label: 'Nhật ký' },
];

function HeroHeader({ product, cross }) {
  const status = STATUS_META[product.status] ?? STATUS_META.active;

  return (
    <Box sx={{ px: { xs: 2, md: 3 }, pt: 2, pb: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
      <Stack direction="row" alignItems="flex-start" spacing={2}>
        <Avatar variant="rounded" sx={{ width: 64, height: 64, bgcolor: 'grey.100', border: 1, borderColor: 'divider' }}>
          <CollectionsOutlined sx={{ fontSize: 28, color: 'text.disabled' }} />
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 18, fontWeight: 600, lineHeight: 1.3 }} noWrap>{product.name}</Typography>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }} flexWrap="wrap">
            <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>
              {product.display_code ?? product.code}
            </Typography>
            <Chip
              size="small" variant="outlined"
              label={status.label}
              sx={{ height: 20, fontSize: 11, fontWeight: 500, borderColor: status.color, color: status.color }}
            />
            <Chip size="small" variant="outlined" label={TYPE_LABEL[product.type] ?? product.type} sx={{ height: 20, fontSize: 11 }} />
            {product.flags?.is_best_seller && <Chip size="small" variant="outlined" color="warning" label="Bán chạy" sx={{ height: 20, fontSize: 11 }} />}
            {product.is_new && <Chip size="small" variant="outlined" color="info" label="Mới" sx={{ height: 20, fontSize: 11 }} />}
            {product.flags?.fast_delivery_3h && <Chip size="small" variant="outlined" color="success" label="PNJ Fast 3H" sx={{ height: 20, fontSize: 11 }} />}
          </Stack>
        </Box>
      </Stack>

      <Stack direction="row" spacing={3} flexWrap="wrap" sx={{ mt: 1.5, rowGap: 1 }}>
        <Meta Icon={PaidOutlined} label="Giá bán" value={fCurrency(product.sale_price ?? 0)} />
        <Meta Icon={CollectionsOutlined} label="Danh mục" value={cross.category?.name} />
        <Meta Icon={LocalOfferOutlined} label="Thương hiệu" value={cross.brand?.name} />
        {cross.line?.name && <Meta Icon={LocalOfferOutlined} label="Dòng hàng" value={cross.line.name} />}
        <Meta Icon={HistoryOutlined} label="Cập nhật" value={product.updated_at ? fDate(product.updated_at) : '—'} />
      </Stack>
    </Box>
  );
}

function Meta({ Icon, label, value }) {
  return (
    <Stack direction="row" spacing={0.75} alignItems="center" sx={{ minWidth: 0 }}>
      <Icon sx={{ fontSize: 14, color: 'text.disabled' }} />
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
      variant="scrollable"
      scrollButtons="auto"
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

export function ProductDetailDrawer({ open, onClose, product, onEdit }) {
  const [tab, setTab] = useState('overview');
  const [moreAnchor, setMoreAnchor] = useState(null);
  const cross = useGetProductCrossModule(product);

  const counts = useMemo(() => ({
    variants: cross?.variants?.length || null,
    inventory: cross?.inventory?.length || null,
    media: (product?.gallery_image_urls?.length ?? 0) || null,
    reviews: cross?.reviews?.length || null,
    orders: cross?.recentOrders?.length || null,
  }), [cross, product]);

  if (!product) return null;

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
      {/* Toolbar */}
      <Stack direction="row" alignItems="center" spacing={1} sx={{ px: { xs: 2, md: 3 }, py: 1.25, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
        <IconButton size="small" onClick={onClose} sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
          <ArrowBackOutlined sx={{ fontSize: 16 }} />
        </IconButton>
        <Box sx={{ flex: 1 }} />
        <Button
          size="small" variant="contained"
          startIcon={<EditOutlined sx={{ fontSize: 16 }} />}
          onClick={() => { onEdit?.(product); onClose(); }}
        >
          Chỉnh sửa sản phẩm
        </Button>
        <Button
          size="small" variant="outlined" color="inherit"
          startIcon={<VisibilityOutlined sx={{ fontSize: 16 }} />}
          onClick={() => product.slug && window.open(`/products/${product.slug}`, '_blank', 'noopener,noreferrer')}
        >
          Xem trên site
        </Button>
        <Button
          size="small" variant="outlined" color="inherit"
          startIcon={<ContentCopyOutlined sx={{ fontSize: 16 }} />}
        >
          Nhân bản
        </Button>
        <IconButton size="small" onClick={(e) => setMoreAnchor(e.currentTarget)} sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
          <MoreVertOutlined sx={{ fontSize: 16 }} />
        </IconButton>
        <Menu anchorEl={moreAnchor} open={!!moreAnchor} onClose={() => setMoreAnchor(null)} slotProps={{ paper: { sx: { minWidth: 240 } } }}>
          <MenuItem onClick={() => { navigator.clipboard?.writeText(window.location.href); setMoreAnchor(null); }}>
            <LinkOutlined sx={{ fontSize: 16, mr: 1 }} /> Sao chép liên kết SP
          </MenuItem>
          <MenuItem onClick={() => { navigator.clipboard?.writeText(product.display_code ?? ''); setMoreAnchor(null); }}>
            <ContentCopyOutlined sx={{ fontSize: 16, mr: 1 }} /> Sao chép mã SP
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => setMoreAnchor(null)}>
            <FileDownloadOutlined sx={{ fontSize: 16, mr: 1 }} /> Xuất CSV sản phẩm
          </MenuItem>
          <MenuItem onClick={() => setMoreAnchor(null)}>
            <CollectionsOutlined sx={{ fontSize: 16, mr: 1 }} /> Gán bộ sưu tập
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => setMoreAnchor(null)}>
            <ArchiveOutlined sx={{ fontSize: 16, mr: 1 }} /> Lưu trữ sản phẩm
          </MenuItem>
          <MenuItem onClick={() => setMoreAnchor(null)} sx={{ color: 'error.main' }}>
            <DeleteOutlineOutlined sx={{ fontSize: 16, mr: 1 }} /> Xoá sản phẩm
          </MenuItem>
        </Menu>
      </Stack>

      <HeroHeader product={product} cross={cross} />

      <TabBar value={tab} onChange={setTab} counts={counts} />

      <Scrollbar sx={{ flex: 1, minHeight: 0, bgcolor: 'grey.50' }}>
        <Box sx={{ p: { xs: 2, md: 3 }, pb: { xs: 10, md: 10 } }}>
          {tab === 'overview'    && <OverviewTab product={product} cross={cross} onGoTab={setTab} />}
          {tab === 'variants'    && <VariantsPricingTab cross={cross} />}
          {tab === 'inventory'   && <InventoryTab cross={cross} />}
          {tab === 'media'       && <MediaTab product={product} />}
          {tab === 'description' && <DescriptionSeoTab product={product} />}
          {tab === 'reviews'     && <ReviewsTab product={product} cross={cross} />}
          {tab === 'orders'      && <OrdersTab cross={cross} />}
          {tab === 'activity'    && (
            <Typography variant="body2" color="text.disabled">Nhật ký thay đổi sẽ hiển thị tại đây (chưa có dữ liệu).</Typography>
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
          Tạo lúc {product.created_at ? fDate(product.created_at) : '—'} · Cập nhật {product.updated_at ? fDate(product.updated_at) : '—'}
        </Typography>
        <Button variant="outlined" color="inherit" size="small" onClick={onClose} startIcon={<CloseOutlined sx={{ fontSize: 16 }} />}>
          Đóng
        </Button>
      </Stack>
    </Drawer>
  );
}
