// src/views/admin/store/store-detail-drawer.jsx
// Detail drawer cho cửa hàng — reuse pattern từ collection/product detail.
// Toolbar + Hero + Tabs + Scrollbar body + sticky footer. Single-file: inline tab contents.

'use client';

import { useMemo, useState } from 'react';

import MapOutlined from '@mui/icons-material/MapOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import CallOutlined from '@mui/icons-material/CallOutlined';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import EmailOutlined from '@mui/icons-material/EmailOutlined';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import PersonOutlined from '@mui/icons-material/PersonOutlined';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import LanguageOutlined from '@mui/icons-material/LanguageOutlined';
import ContactsOutlined from '@mui/icons-material/ContactsOutlined';
import MoreVertOutlined from '@mui/icons-material/MoreVertOutlined';
import ArrowBackOutlined from '@mui/icons-material/ArrowBackOutlined';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import HandshakeOutlined from '@mui/icons-material/HandshakeOutlined';
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import AccessTimeOutlined from '@mui/icons-material/AccessTimeOutlined';
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import {
  Box, Tab, Tabs, Chip, Grid, Menu, Link, Stack, Avatar, Button, Drawer,
  Divider, MenuItem, IconButton, Typography,
} from '@mui/material';

import { SectionCard } from 'src/views/admin/_shared/section-card';

import { Scrollbar } from 'src/components/scrollbar';

const STORE_ACCENT = '#2563EB';

const STATUS_META = {
  active:   { label: 'Đang hoạt động', color: '#059669' },
  inactive: { label: 'Tạm ngưng',      color: '#9CA3AF' },
  closed:   { label: 'Đã đóng',        color: '#DC2626' },
};

const SERVICE_META = {
  pickup:        { label: 'Nhận tại CH',       icon: 'solar:box-linear' },
  pos:           { label: 'POS',               icon: 'solar:card-linear' },
  buy_gold_raw:  { label: 'Thu mua vàng',      icon: 'solar:dollar-linear' },
  diamond_check: { label: 'Kiểm định KC',      icon: 'solar:star-shine-linear' },
  engraving:     { label: 'Khắc chữ',          icon: 'solar:pen-new-square-linear' },
  repair:        { label: 'Sửa chữa',          icon: 'solar:tool-linear' },
  express_3h:    { label: 'Giao 3H',           icon: 'solar:delivery-linear' },
};

const DAY_LABEL = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

const TABS = [
  { key: 'overview', Icon: DashboardOutlined,  label: 'Tổng quan' },
  { key: 'services', Icon: HandshakeOutlined,  label: 'Dịch vụ & giờ mở' },
  { key: 'location', Icon: MapOutlined,        label: 'Vị trí & bản đồ' },
  { key: 'activity', Icon: HistoryOutlined,    label: 'Nhật ký' },
];

function HeroHeader({ store }) {
  const status = STATUS_META[store.status] ?? STATUS_META.active;
  const hasCoords = Number.isFinite(Number(store.lat)) && Number.isFinite(Number(store.lng));

  return (
    <Box sx={{ px: { xs: 2, md: 3 }, pt: 2, pb: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
      <Stack direction="row" alignItems="flex-start" spacing={2}>
        <Avatar variant="rounded" sx={{ width: 64, height: 64, bgcolor: STORE_ACCENT + '14', color: STORE_ACCENT, border: 1, borderColor: 'divider' }}>
          <StorefrontOutlined sx={{ fontSize: 30 }} />
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 18, fontWeight: 600, lineHeight: 1.3 }} noWrap>{store.name}</Typography>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }} flexWrap="wrap">
            <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>
              {store.code ?? '—'}
            </Typography>
            <Chip
              size="small" variant="outlined"
              label={status.label}
              sx={{ height: 20, fontSize: 11, fontWeight: 500, borderColor: status.color, color: status.color }}
            />
            {store.accept_store_order && (
              <Chip size="small" variant="outlined" color="info" label="Nhận đặt tại CH" sx={{ height: 20, fontSize: 11 }} />
            )}
          </Stack>
        </Box>
      </Stack>

      <Stack direction="row" spacing={3} flexWrap="wrap" sx={{ mt: 1.5, rowGap: 1 }}>
        <Meta Icon={PlaceOutlined} label="Tỉnh/TP" value={store.province ?? store.province_name} />
        <Meta Icon={PlaceOutlined} label="Quận/Huyện" value={store.district ?? store.ward_name} />
        <Meta Icon={CallOutlined}  label="Hotline" value={store.phone} mono />
        <Meta Icon={HandshakeOutlined} label="Dịch vụ" value={`${(store.services ?? []).length} loại`} />
        {hasCoords && <Meta Icon={MapOutlined} label="Toạ độ" value={`${Number(store.lat).toFixed(4)}, ${Number(store.lng).toFixed(4)}`} mono />}
      </Stack>
    </Box>
  );
}

function Meta({ Icon, label, value, mono }) {
  return (
    <Stack direction="row" spacing={0.75} alignItems="center" sx={{ minWidth: 0 }}>
      <Icon sx={{ fontSize: 14, color: 'text.disabled' }} />
      <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 10.5, letterSpacing: 0.3, textTransform: 'uppercase', fontWeight: 600 }}>
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{ fontSize: 12.5, fontWeight: 500, fontFamily: mono ? 'monospace' : undefined }}
        noWrap
      >
        {value ?? '—'}
      </Typography>
    </Stack>
  );
}

function TabBar({ value, onChange }) {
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
            label={t.label}
          />
        );
      })}
    </Tabs>
  );
}

function InfoRow({ label, value, mono, copy }) {
  return (
    <Stack direction="row" spacing={1.25} alignItems="center" sx={{ py: 0.75, borderBottom: 1, borderColor: 'divider', '&:last-of-type': { borderBottom: 0 } }}>
      <Typography sx={{ fontSize: 11.5, color: 'text.secondary', minWidth: 160, flexShrink: 0 }}>{label}</Typography>
      <Typography
        sx={{
          fontSize: 12.5, fontWeight: 500, flex: 1,
          fontFamily: mono ? 'ui-monospace, "SF Mono", Menlo, monospace' : undefined,
          fontVariantNumeric: mono ? 'tabular-nums' : undefined,
          wordBreak: 'break-word',
        }}
      >
        {value ?? '—'}
      </Typography>
      {copy && value && (
        <IconButton size="small" onClick={() => navigator.clipboard?.writeText(String(value))} sx={{ color: 'text.disabled' }}>
          <ContentCopyOutlined sx={{ fontSize: 14 }} />
        </IconButton>
      )}
    </Stack>
  );
}

function OverviewTab({ store }) {
  const fullAddress = [store.address, store.district, store.province].filter(Boolean).join(', ');
  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 7 }}>
        <SectionCard icon={StorefrontOutlined} title="Thông tin cơ bản">
          <InfoRow label="Mã cửa hàng" value={store.code} mono copy />
          <InfoRow label="Tên cửa hàng" value={store.name} copy />
          <InfoRow label="Trạng thái" value={(STATUS_META[store.status] ?? {}).label ?? store.status ?? '—'} />
          <InfoRow label="Thứ tự hiển thị" value={store.sort != null ? `#${store.sort}` : '—'} />
        </SectionCard>
      </Grid>

      <Grid size={{ xs: 12, md: 5 }}>
        <SectionCard icon={ContactsOutlined} title="Liên hệ">
          <InfoRow label="Số điện thoại" value={store.phone} mono copy />
          <InfoRow label="Hotline" value={store.hotline} mono copy />
          <InfoRow label="Email" value={store.email} copy />
          <InfoRow label="Cửa hàng trưởng" value={store.manager_name} />
        </SectionCard>
      </Grid>

      <Grid size={12}>
        <SectionCard icon={PlaceOutlined} title="Địa chỉ">
          <InfoRow label="Số nhà + đường" value={store.address} copy />
          <InfoRow label="Phường / Xã" value={store.ward_name} />
          <InfoRow label="Quận / Huyện" value={store.district} />
          <InfoRow label="Tỉnh / Thành phố" value={store.province ?? store.province_name} />
          {store.address_note && <InfoRow label="Ghi chú" value={store.address_note} />}
          {fullAddress && (
            <Box sx={{ mt: 1.5, p: 1.25, border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: 'grey.50' }}>
              <Typography sx={{ fontSize: 10.5, color: 'text.disabled', fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase', mb: 0.25 }}>
                Địa chỉ đầy đủ
              </Typography>
              <Typography sx={{ fontSize: 13, fontWeight: 500 }}>{fullAddress}</Typography>
            </Box>
          )}
        </SectionCard>
      </Grid>

      {store.website && (
        <Grid size={12}>
          <SectionCard icon={LanguageOutlined} title="Website">
            <Link href={store.website} target="_blank" rel="noopener" underline="hover" sx={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
              {store.website}
              <OpenInNewOutlined sx={{ fontSize: 14 }} />
            </Link>
          </SectionCard>
        </Grid>
      )}
    </Grid>
  );
}

function ServicesHoursTab({ store }) {
  const services = store.services ?? [];
  const openingHours = Array.isArray(store.opening_hours) && store.opening_hours.length > 0
    ? store.opening_hours
    : null;

  return (
    <Grid container spacing={2}>
      <Grid size={12}>
        <SectionCard icon={HandshakeOutlined} title={`Dịch vụ cung cấp · ${services.length}`}>
          {services.length === 0 ? (
            <Typography variant="body2" color="text.disabled">Chưa cấu hình dịch vụ nào.</Typography>
          ) : (
            <Stack direction="row" spacing={0.75} flexWrap="wrap" sx={{ gap: 0.75 }}>
              {services.map((s) => {
                const meta = SERVICE_META[s];
                return (
                  <Chip
                    key={s}
                    label={meta?.label ?? s}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ fontWeight: 500 }}
                  />
                );
              })}
            </Stack>
          )}
        </SectionCard>
      </Grid>

      <Grid size={12}>
        <SectionCard icon={AccessTimeOutlined} title="Giờ mở cửa">
          {openingHours ? (
            <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
              {openingHours.map((h, idx) => (
                <Stack
                  key={h.day ?? idx}
                  direction="row" alignItems="center" spacing={1.5}
                  sx={{
                    px: 1.5, py: 1,
                    borderTop: idx === 0 ? 0 : 1, borderColor: 'divider',
                    bgcolor: h.closed ? 'grey.50' : 'background.paper',
                  }}
                >
                  <Typography sx={{ fontSize: 12.5, fontWeight: 600, minWidth: 80 }}>
                    {DAY_LABEL[h.day] ?? `Ngày ${h.day}`}
                  </Typography>
                  {h.closed ? (
                    <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>Nghỉ</Typography>
                  ) : (
                    <Stack direction="row" spacing={1.25} flexWrap="wrap" sx={{ gap: 0.5 }}>
                      {(h.slots ?? [{ open: h.open, close: h.close }]).map((s, i) => (
                        <Typography key={i} sx={{ fontSize: 12.5, fontFamily: 'monospace', fontWeight: 500 }}>
                          {s.open ?? '—'} → {s.close ?? '—'}
                        </Typography>
                      ))}
                    </Stack>
                  )}
                </Stack>
              ))}
            </Box>
          ) : store.open_time && store.close_time ? (
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ p: 1.25, border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: 'grey.50' }}>
              <AccessTimeOutlined sx={{ fontSize: 18, color: 'text.disabled' }} />
              <Typography sx={{ fontSize: 13, fontWeight: 500 }}>
                Mở cửa cả tuần: <Box component="span" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>{store.open_time} → {store.close_time}</Box>
              </Typography>
            </Stack>
          ) : (
            <Typography variant="body2" color="text.disabled">Chưa có lịch mở cửa.</Typography>
          )}
        </SectionCard>
      </Grid>
    </Grid>
  );
}

function LocationTab({ store }) {
  const numLat = Number(store.lat);
  const numLng = Number(store.lng);
  const hasCoords = Number.isFinite(numLat) && Number.isFinite(numLng);
  const delta = 0.005;
  const bbox = hasCoords ? `${numLng - delta},${numLat - delta},${numLng + delta},${numLat + delta}` : null;
  const embedSrc = hasCoords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${numLat},${numLng}`
    : null;

  return (
    <Grid container spacing={2}>
      <Grid size={12}>
        <SectionCard icon={MapOutlined} title="Toạ độ & liên kết">
          <InfoRow label="Vĩ độ (lat)" value={hasCoords ? numLat.toFixed(6) : null} mono copy />
          <InfoRow label="Kinh độ (lng)" value={hasCoords ? numLng.toFixed(6) : null} mono copy />
          {hasCoords && (
            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
              <Button
                size="small" variant="outlined"
                href={`https://www.google.com/maps/@${numLat},${numLng},18z`}
                target="_blank" rel="noopener"
                startIcon={<OpenInNewOutlined sx={{ fontSize: 14 }} />}
              >
                Mở Google Maps
              </Button>
              <Button
                size="small" variant="outlined"
                href={`https://www.openstreetmap.org/?mlat=${numLat}&mlon=${numLng}#map=18/${numLat}/${numLng}`}
                target="_blank" rel="noopener"
                startIcon={<OpenInNewOutlined sx={{ fontSize: 14 }} />}
              >
                OpenStreetMap
              </Button>
            </Stack>
          )}
        </SectionCard>
      </Grid>

      {embedSrc && (
        <Grid size={12}>
          <SectionCard icon={MapOutlined} title="Bản đồ">
            <Box
              sx={{
                height: 360, borderRadius: 1, overflow: 'hidden',
                border: 1, borderColor: 'divider', bgcolor: 'grey.100',
              }}
            >
              <Box
                component="iframe"
                src={embedSrc}
                sx={{ width: '100%', height: '100%', border: 0 }}
                title="store-map"
                loading="lazy"
              />
            </Box>
          </SectionCard>
        </Grid>
      )}
    </Grid>
  );
}

export function StoreDetailDrawer({ open, onClose, store, onEdit }) {
  const [tab, setTab] = useState('overview');
  const [moreAnchor, setMoreAnchor] = useState(null);

  const addressLink = useMemo(() => {
    if (!store) return null;
    const full = [store.address, store.district, store.province].filter(Boolean).join(', ');
    return full ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(full)}` : null;
  }, [store]);

  if (!store) return null;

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
        {onEdit && (
          <Button
            size="small" variant="contained"
            startIcon={<EditOutlined sx={{ fontSize: 16 }} />}
            onClick={() => { onEdit?.(store); onClose(); }}
          >
            Chỉnh sửa cửa hàng
          </Button>
        )}
        {store.phone && (
          <Button
            size="small" variant="outlined" color="inherit"
            startIcon={<CallOutlined sx={{ fontSize: 16 }} />}
            href={`tel:${String(store.phone).replace(/\s+/g, '')}`}
          >
            Gọi
          </Button>
        )}
        {addressLink && (
          <Button
            size="small" variant="outlined" color="inherit"
            startIcon={<MapOutlined sx={{ fontSize: 16 }} />}
            href={addressLink}
            target="_blank" rel="noopener"
          >
            Chỉ đường
          </Button>
        )}
        <IconButton size="small" onClick={(e) => setMoreAnchor(e.currentTarget)} sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
          <MoreVertOutlined sx={{ fontSize: 16 }} />
        </IconButton>
        <Menu anchorEl={moreAnchor} open={!!moreAnchor} onClose={() => setMoreAnchor(null)} slotProps={{ paper: { sx: { minWidth: 220 } } }}>
          <MenuItem onClick={() => { navigator.clipboard?.writeText(store.code ?? ''); setMoreAnchor(null); }}>
            <ContentCopyOutlined sx={{ fontSize: 16, mr: 1 }} /> Sao chép mã cửa hàng
          </MenuItem>
          {store.email && (
            <MenuItem onClick={() => { navigator.clipboard?.writeText(store.email); setMoreAnchor(null); }}>
              <EmailOutlined sx={{ fontSize: 16, mr: 1 }} /> Sao chép email
            </MenuItem>
          )}
          <Divider />
          <MenuItem onClick={() => setMoreAnchor(null)} sx={{ color: 'error.main' }}>
            <DeleteOutlineOutlined sx={{ fontSize: 16, mr: 1 }} /> Xoá cửa hàng
          </MenuItem>
        </Menu>
      </Stack>

      <HeroHeader store={store} />

      <TabBar value={tab} onChange={setTab} />

      <Scrollbar sx={{ flex: 1, minHeight: 0, bgcolor: 'grey.50' }}>
        <Box sx={{ p: { xs: 2, md: 3 }, pb: { xs: 10, md: 10 } }}>
          {tab === 'overview' && <OverviewTab store={store} />}
          {tab === 'services' && <ServicesHoursTab store={store} />}
          {tab === 'location' && <LocationTab store={store} />}
          {tab === 'activity' && (
            <Typography variant="body2" color="text.disabled">Nhật ký thay đổi cửa hàng sẽ hiển thị tại đây (chưa có dữ liệu).</Typography>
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
        <PersonOutlined sx={{ fontSize: 16, color: 'text.disabled' }} />
        <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>
          Phụ trách: {store.manager_name || '—'}
        </Typography>
        <Button variant="outlined" color="inherit" size="small" onClick={onClose} startIcon={<CloseOutlined sx={{ fontSize: 16 }} />}>
          Đóng
        </Button>
      </Stack>
    </Drawer>
  );
}
