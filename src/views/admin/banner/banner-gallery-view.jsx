// src/views/admin/banner/banner-gallery-view.jsx
// Masonry gallery UI · ảnh banner theo tỉ lệ thật, overlay hover để xem metrics.

'use client';

import { useMemo, useState } from 'react';

import {
  Box, Button, Chip, Dialog, IconButton, Stack, ToggleButton, ToggleButtonGroup, Tooltip, Typography,
} from '@mui/material';

import { adminPaths } from 'src/routes/paths';

import { fmtNumber, fmtDate, fmtRelative } from 'src/utils/format';
import { fShortenNumber, fmtVNDCompact } from 'src/utils/format-number';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetBannerList } from 'src/actions/admin/banner';
import { ImgWire } from 'src/views/admin/_shared/img-wire';

import { Iconify } from 'src/components/iconify';
import { FilterBar } from 'src/components/common/filter-bar';
import { PageHeader } from 'src/components/common/page-header';
import { GridCardSkeleton } from 'src/components/common/skeletons';

import { BannerFormDrawer } from './banner-create-drawer';


const POSITION_META = {
  home_hero:    { label: 'Hero',       color: '#EF4444', icon: 'solar:gallery-wide-bold' },
  home_strip:   { label: 'Strip',      color: '#F59E0B', icon: 'solar:menu-dots-bold' },
  category_top: { label: 'Category',   color: '#3B82F6', icon: 'solar:widget-bold' },
  popup:        { label: 'Popup',      color: '#A855F7', icon: 'solar:dialog-bold' },
  mobile_hero:  { label: 'Mobile',     color: '#10B981', icon: 'solar:iphone-bold' },
  promo_page:   { label: 'Promo page', color: '#EC4899', icon: 'solar:star-shine-bold' },
  mega_menu:    { label: 'Mega menu',  color: '#0EA5E9', icon: 'solar:hamburger-menu-bold' },
};

const POSITION_OPTS = [
  { value: 'all',          label: 'Mọi vị trí',    icon: 'solar:layers-minimalistic-linear' },
  { value: 'home_hero',    label: 'Hero trang chủ', icon: 'solar:gallery-wide-linear' },
  { value: 'home_strip',   label: 'Strip trang chủ', icon: 'solar:menu-dots-linear' },
  { value: 'category_top', label: 'Đầu danh mục',  icon: 'solar:widget-linear' },
  { value: 'popup',        label: 'Popup',         icon: 'solar:dialog-linear' },
  { value: 'mobile_hero',  label: 'Mobile hero',   icon: 'solar:iphone-linear' },
  { value: 'promo_page',   label: 'Promo page',    icon: 'solar:star-shine-linear' },
  { value: 'mega_menu',    label: 'Mega menu',     icon: 'solar:hamburger-menu-linear' },
];

const STATUS_OPTS = [
  { value: 'all',       label: 'Mọi trạng thái', icon: 'solar:layers-minimalistic-linear' },
  { value: 'active',    label: 'Đang hiển thị',  dot: 'success.main' },
  { value: 'scheduled', label: 'Lên lịch',        dot: 'info.main' },
  { value: 'draft',     label: 'Nháp',            dot: 'warning.main' },
  { value: 'inactive',  label: 'Đã ẩn',           dot: 'text.disabled' },
];

const STATUS_META = {
  active:    { label: 'Đang chạy', color: '#16A34A', bg: '#F0FDF4', border: '#BBF7D0', dot: '#22C55E', pulse: true },
  scheduled: { label: 'Lên lịch',   color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE', dot: '#3B82F6', pulse: false },
  draft:     { label: 'Nháp',       color: '#A16207', bg: '#FEFCE8', border: '#FEF08A', dot: '#EAB308', pulse: false },
  inactive:  { label: 'Đã ẩn',      color: '#6B7280', bg: '#F3F4F6', border: '#E5E7EB', dot: '#9CA3AF', pulse: false },
};

const DEVICE_META = {
  desktop: { label: 'Desktop', icon: 'solar:monitor-linear' },
  mobile:  { label: 'Mobile',  icon: 'solar:iphone-linear' },
  both:    { label: 'All',     icon: 'solar:devices-linear' },
};

const LINK_TYPE_META = {
  promotion:  { label: 'Khuyến mãi', icon: 'solar:tag-price-linear',  color: '#EC4899' },
  collection: { label: 'Bộ sưu tập', icon: 'solar:folder-linear',     color: '#8B5CF6' },
  category:   { label: 'Danh mục',   icon: 'solar:widget-linear',     color: '#3B82F6' },
  static:     { label: 'Link tĩnh',  icon: 'solar:link-linear',       color: '#64748B' },
};

const TIME_OPTS = [
  { value: 'all',     label: 'Mọi thời gian',    icon: 'solar:infinity-linear' },
  { value: 'ending',  label: 'Sắp hết hạn (7d)', dot: 'warning.main' },
  { value: 'expired', label: 'Đã hết hạn',       dot: 'text.disabled' },
];

// -------------------------------------------- Device preview

const DEVICES = {
  desktop: { label: 'Desktop', icon: 'solar:monitor-linear',       width: 1440, viewportW: 800 },
  tablet:  { label: 'Tablet',  icon: 'solar:tablet-linear',        width: 820,  viewportW: 560 },
  mobile:  { label: 'Mobile',  icon: 'solar:iphone-linear',        width: 390,  viewportW: 340 },
};

function BannerPreviewDialog({ banner, onClose, onEdit }) {
  const [device, setDevice] = useState('desktop');
  const spec = DEVICES[device];

  if (!banner) return null;
  const pm = POSITION_META[banner.position] ?? { label: banner.position, color: '#64748B', icon: 'solar:tag-linear' };
  const img = device === 'mobile' && banner.image_mobile ? banner.image_mobile : banner.image_desktop;

  return (
    <Dialog
      open={!!banner}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{ sx: { bgcolor: 'background.paper', borderRadius: 1, overflow: 'hidden' } }}
    >
      {/* Header */}
      <Stack
        direction="row" alignItems="center" spacing={1.5}
        sx={{ px: 2, py: 1.5, bgcolor: 'grey.50', borderBottom: 1, borderColor: 'divider' }}
      >
        <Box sx={{
          width: 34, height: 34, borderRadius: 0.75,
          bgcolor: pm.color + '14', color: pm.color,
          display: 'grid', placeItems: 'center', flexShrink: 0,
        }}>
          <Iconify icon={pm.icon} width={16} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 700, color: 'text.primary', lineHeight: 1.2 }} noWrap>
            {banner.title}
          </Typography>
          <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>
            Vị trí {pm.label} · {banner.image_desktop ? '🖥 Desktop' : ''} {banner.image_mobile ? '📱 Mobile' : ''}
          </Typography>
        </Box>

        {/* Device switch */}
        <ToggleButtonGroup
          size="small"
          exclusive
          value={device}
          onChange={(_, v) => v && setDevice(v)}
          sx={{
            '& .MuiToggleButton-root': {
              px: 1, py: 0.5, fontSize: 11, fontWeight: 600, textTransform: 'none',
              border: 1, borderColor: 'divider',
              '&.Mui-selected': {
                bgcolor: 'primary.lighter', color: 'primary.main',
                borderColor: 'primary.main',
              },
            },
          }}
        >
          {Object.entries(DEVICES).map(([k, d]) => (
            <ToggleButton key={k} value={k}>
              <Iconify icon={d.icon} width={13} sx={{ mr: 0.5 }} />
              {d.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        <Button
          size="small" variant="outlined"
          onClick={() => onEdit?.(banner)}
          startIcon={<Iconify icon="solar:pen-linear" width={13} />}
          sx={{ boxShadow: 'none', borderColor: 'divider' }}
        >
          Sửa
        </Button>
        <IconButton size="small" onClick={onClose}>
          <Iconify icon="solar:close-circle-linear" width={16} />
        </IconButton>
      </Stack>

      {/* Preview canvas — mô phỏng khung device */}
      <Box sx={{
        bgcolor: 'grey.100',
        p: 3,
        display: 'grid', placeItems: 'center',
        minHeight: 420,
      }}>
        <Box sx={{
          width: spec.viewportW,
          maxWidth: '100%',
          bgcolor: 'common.white',
          border: '12px solid #0F172A',
          borderRadius: device === 'mobile' ? 3 : device === 'tablet' ? 2 : 1,
          boxShadow: '0 20px 40px -10px rgba(0,0,0,0.25)',
          overflow: 'hidden',
          position: 'relative',
        }}>
          {/* Fake browser chrome for desktop/tablet */}
          {device !== 'mobile' && (
            <Stack direction="row" spacing={0.5} sx={{ px: 1, py: 0.75, bgcolor: 'grey.100', borderBottom: 1, borderColor: 'divider' }}>
              {[0, 1, 2].map((i) => (
                <Box key={i} sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: ['#EF4444', '#F59E0B', '#10B981'][i] }} />
              ))}
              <Box sx={{
                ml: 1, flex: 1, bgcolor: 'common.white', border: 1, borderColor: 'divider', borderRadius: 0.5,
                px: 1, fontSize: 9.5, color: 'text.disabled',
                display: 'flex', alignItems: 'center',
              }}>
                www.pnj.com.vn
              </Box>
            </Stack>
          )}
          {/* Mobile notch */}
          {device === 'mobile' && (
            <Box sx={{ height: 20, bgcolor: '#0F172A', position: 'relative', mt: '-12px' }}>
              <Box sx={{
                position: 'absolute', top: 4, left: '50%', transform: 'translateX(-50%)',
                width: 80, height: 14, bgcolor: '#0F172A', borderRadius: 1,
              }} />
            </Box>
          )}
          <ImgWire
            width="100%"
            ratio={device === 'mobile' ? '9/16' : '16/9'}
            label={banner.title}
            rounded={0}
          />
          {banner.link_url && (
            <Box sx={{ px: 1.5, py: 1, bgcolor: 'grey.50', borderTop: 1, borderColor: 'divider' }}>
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <Iconify icon="solar:link-linear" width={11} sx={{ color: 'text.disabled' }} />
                <Typography sx={{ fontSize: 10, fontFamily: 'ui-monospace, monospace', color: 'text.disabled' }} noWrap>
                  {banner.link_url}
                </Typography>
              </Stack>
            </Box>
          )}
        </Box>
      </Box>

      {/* Meta row */}
      <Stack
        direction="row" spacing={2} alignItems="center"
        sx={{ px: 2, py: 1.5, bgcolor: 'grey.50', borderTop: 1, borderColor: 'divider' }}
      >
        <Stack direction="row" alignItems="center" spacing={0.5}>
          <Iconify icon="solar:eye-linear" width={12} sx={{ color: 'text.disabled' }} />
          <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>
            {fmtNumber(banner.impression_count ?? 0)} impressions
          </Typography>
        </Stack>
        <Stack direction="row" alignItems="center" spacing={0.5}>
          <Iconify icon="solar:cursor-linear" width={12} sx={{ color: 'text.disabled' }} />
          <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>
            {fmtNumber(banner.click_count ?? 0)} clicks
          </Typography>
        </Stack>
        {banner.impression_count > 0 && (
          <Chip
            label={`CTR ${((banner.click_count / banner.impression_count) * 100).toFixed(2)}%`}
            size="small"
            sx={{ height: 20, fontSize: 10.5, fontWeight: 700, bgcolor: 'success.lighter', color: 'success.dark' }}
          />
        )}
        <Box sx={{ flex: 1 }} />
        {banner.start_at && (
          <Typography sx={{ fontSize: 10.5, color: 'text.disabled' }}>
            Bắt đầu {fmtDate(banner.start_at)}
          </Typography>
        )}
        {banner.end_at && (
          <Typography sx={{ fontSize: 10.5, color: 'text.disabled' }}>
            → {fmtDate(banner.end_at)}
          </Typography>
        )}
      </Stack>
    </Dialog>
  );
}

// -------------------------------------------- Timeline view

const DAY = 86_400_000;

function TimelineView({ banners, onPreview }) {
  const { lanes, dayLabels, totalDays, todayPct } = useMemo(() => {
    const now = Date.now();
    const start = now - 14 * DAY;
    const end = now + 30 * DAY;
    const tDays = Math.floor((end - start) / DAY);

    // Group by position
    const grouped = {};
    banners.forEach((b) => {
      if (!b.start_at && !b.end_at) return;
      const key = b.position ?? 'other';
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(b);
    });

    const laneList = Object.entries(grouped).map(([pos, items]) => ({
      position: pos,
      meta: POSITION_META[pos] ?? { label: pos, color: '#64748B', icon: 'solar:tag-linear' },
      items: items.map((b) => {
        const s = new Date(b.start_at ?? now).getTime();
        const e = new Date(b.end_at ?? s + 7 * DAY).getTime();
        const leftPct = Math.max(0, Math.min(100, ((s - start) / (end - start)) * 100));
        const rightPct = Math.max(0, Math.min(100, ((e - start) / (end - start)) * 100));
        return { ...b, leftPct, widthPct: Math.max(1.5, rightPct - leftPct) };
      }).sort((a, b) => a.leftPct - b.leftPct),
    }));

    // Day labels — every ~5 days
    const labels = [];
    for (let i = 0; i <= tDays; i += Math.ceil(tDays / 8)) {
      const d = new Date(start + i * DAY);
      labels.push({ pct: (i / tDays) * 100, label: `${d.getDate()}/${d.getMonth() + 1}` });
    }

    const tPct = ((now - start) / (end - start)) * 100;

    return { lanes: laneList, dayLabels: labels, totalDays: tDays, todayPct: tPct };
  }, [banners]);

  if (lanes.length === 0) {
    return (
      <Stack alignItems="center" spacing={1.5} sx={{ py: 10, color: 'text.disabled' }}>
        <Iconify icon="solar:calendar-linear" width={40} />
        <Typography variant="body2">Chưa có banner nào có lịch chạy</Typography>
      </Stack>
    );
  }

  return (
    <Box sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
      {/* Axis header */}
      <Stack direction="row" sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'grey.50' }}>
        <Box sx={{ width: 160, px: 2, py: 1, borderRight: 1, borderColor: 'divider' }}>
          <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: 'text.disabled', letterSpacing: 0.4, textTransform: 'uppercase' }}>
            Vị trí
          </Typography>
        </Box>
        <Box sx={{ flex: 1, position: 'relative', py: 1, px: 1 }}>
          {dayLabels.map((l, i) => (
            <Typography
              key={i}
              sx={{
                position: 'absolute', top: 6,
                left: `${l.pct}%`,
                transform: 'translateX(-50%)',
                fontSize: 9.5, color: 'text.disabled', fontFamily: 'ui-monospace, monospace',
                fontWeight: 600,
              }}
            >
              {l.label}
            </Typography>
          ))}
        </Box>
      </Stack>

      {/* Lanes */}
      {lanes.map((lane) => (
        <Stack key={lane.position} direction="row" sx={{ borderBottom: 1, borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}>
          <Stack direction="row" alignItems="center" spacing={0.75} sx={{
            width: 160, px: 2, py: 1.5, borderRight: 1, borderColor: 'divider', flexShrink: 0,
          }}>
            <Box sx={{
              width: 24, height: 24, borderRadius: 0.5,
              bgcolor: lane.meta.color + '14', color: lane.meta.color,
              display: 'grid', placeItems: 'center',
            }}>
              <Iconify icon={lane.meta.icon} width={12} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: 'text.primary' }} noWrap>
                {lane.meta.label}
              </Typography>
              <Typography sx={{ fontSize: 10, color: 'text.disabled' }}>
                {lane.items.length} banner
              </Typography>
            </Box>
          </Stack>
          <Box sx={{ flex: 1, position: 'relative', minHeight: 56, py: 1 }}>
            {/* Today line */}
            <Box sx={{
              position: 'absolute', top: 0, bottom: 0, left: `${todayPct}%`,
              width: 1, bgcolor: 'primary.main', zIndex: 2,
            }} />
            <Box sx={{
              position: 'absolute', top: -2, left: `${todayPct}%`,
              transform: 'translateX(-50%)',
              fontSize: 8.5, fontWeight: 800, color: 'primary.main', letterSpacing: 0.4,
              bgcolor: 'background.paper', px: 0.5,
              zIndex: 3,
            }}>
              HÔM NAY
            </Box>

            {/* Bars */}
            {lane.items.map((b, i) => (
              <Tooltip key={b.id} title={`${b.title} · ${fmtDate(b.start_at)} → ${fmtDate(b.end_at)}`}>
                <Box
                  onClick={() => onPreview?.(b)}
                  sx={{
                    position: 'absolute',
                    top: 8 + i * 22,
                    height: 18,
                    left: `${b.leftPct}%`,
                    width: `${b.widthPct}%`,
                    bgcolor: lane.meta.color,
                    opacity: b.status === 'active' ? 0.85 : b.status === 'draft' ? 0.4 : 0.6,
                    borderRadius: 0.5,
                    display: 'flex', alignItems: 'center',
                    px: 0.75,
                    cursor: 'pointer',
                    transition: 'opacity .18s, transform .18s',
                    '&:hover': { opacity: 1, transform: 'translateY(-1px)' },
                  }}
                >
                  <Typography sx={{
                    fontSize: 9.5, fontWeight: 700,
                    color: 'common.white',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {b.title}
                  </Typography>
                </Box>
              </Tooltip>
            ))}
          </Box>
        </Stack>
      ))}
    </Box>
  );
}

// -------------------------------------------- Masonry card

// Trend arrow — up/down với màu + độ nghiêng theo %
function TrendPill({ value }) {
  if (value == null || value === 0) {
    return (
      <Typography sx={{ fontSize: 9.5, color: 'text.disabled', fontWeight: 600, fontFamily: 'monospace' }}>
        —
      </Typography>
    );
  }
  const up = value > 0;
  return (
    <Stack direction="row" alignItems="center" spacing={0.125}>
      <Iconify
        icon={up ? 'solar:arrow-up-bold' : 'solar:arrow-down-bold'}
        width={9}
        sx={{ color: up ? 'success.main' : 'error.main' }}
      />
      <Typography sx={{
        fontSize: 9.5, fontWeight: 700, fontFamily: 'monospace',
        color: up ? 'success.main' : 'error.main',
      }}>
        {Math.abs(value).toFixed(1)}%
      </Typography>
    </Stack>
  );
}

// 1 ô KPI trong grid 4 cột
function KpiCell({ icon, label, value, trend, sublabel }) {
  return (
    <Box sx={{ minWidth: 0, flex: 1 }}>
      <Stack direction="row" alignItems="center" spacing={0.3} sx={{ mb: 0.25 }}>
        <Iconify icon={icon} width={10} sx={{ color: 'text.disabled' }} />
        <Typography sx={{ fontSize: 8.5, fontWeight: 700, color: 'text.disabled', letterSpacing: 0.3, textTransform: 'uppercase' }}>
          {label}
        </Typography>
      </Stack>
      <Typography sx={{
        fontSize: 13, fontWeight: 700, fontFamily: 'monospace', color: 'text.primary',
        lineHeight: 1.1, fontVariantNumeric: 'tabular-nums',
      }} noWrap>
        {value}
      </Typography>
      {(trend != null || sublabel) && (
        <Box sx={{ mt: 0.25 }}>
          {trend != null ? <TrendPill value={trend} /> : (
            <Typography sx={{ fontSize: 9.5, color: 'text.disabled', fontFamily: 'monospace' }}>
              {sublabel}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
}

function BannerTile({ banner, onEdit }) {
  const pm = POSITION_META[banner.position]
    ?? { label: banner.position, color: '#64748B', icon: 'solar:tag-linear' };
  const sm = STATUS_META[banner.status] ?? STATUS_META.inactive;
  const dm = DEVICE_META[banner.device] ?? DEVICE_META.both;
  const lm = LINK_TYPE_META[banner.link_type] ?? LINK_TYPE_META.static;

  // Schedule progress
  const now = Date.now();
  const startTs = banner.start_at ? new Date(banner.start_at).getTime() : null;
  const endTs = banner.end_at ? new Date(banner.end_at).getTime() : null;
  const hasSchedule = startTs && endTs && endTs > startTs;
  const progressPct = hasSchedule
    ? Math.min(100, Math.max(0, ((now - startTs) / (endTs - startTs)) * 100))
    : null;
  const daysLeft = endTs ? Math.ceil((endTs - now) / 86_400_000) : null;
  const scheduleHint = (() => {
    if (!hasSchedule) return 'Chưa đặt lịch';
    if (now < startTs) return `Bắt đầu sau ${Math.ceil((startTs - now) / 86_400_000)} ngày`;
    if (now > endTs)   return `Hết hạn ${Math.abs(daysLeft)} ngày trước`;
    return `Còn ${daysLeft} ngày`;
  })();

  return (
    <Box
      sx={{
        breakInside: 'avoid',
        mb: 2,
        position: 'relative',
        borderRadius: 1.5,
        overflow: 'hidden',
        border: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        transition: 'border-color .18s ease, box-shadow .18s ease, transform .18s ease',
        '&:hover': {
          borderColor: pm.color + '66',
          boxShadow: `0 6px 20px ${pm.color}1F`,
          transform: 'translateY(-1px)',
          '& .banner-actions': { opacity: 1, transform: 'translateY(0)' },
        },
      }}
    >
      {/* ------- IMAGE AREA ------- */}
      <Box sx={{ position: 'relative', overflow: 'hidden' }}>
        <ImgWire
          width="100%"
          ratio="16/9"
          label={banner.image_desktop_dims ?? banner.image_mobile_dims ?? '—'}
          rounded={0}
        />

        {/* Top-left: position chip + priority */}
        <Stack
          direction="row" spacing={0.5}
          sx={{ position: 'absolute', top: 8, left: 8 }}
        >
          <Stack
            direction="row" alignItems="center" spacing={0.375}
            sx={{
              px: 0.875, py: 0.3, borderRadius: 0.75,
              bgcolor: 'rgba(17,24,39,0.78)',
              color: 'common.white',
              fontSize: 10.5, fontWeight: 700, letterSpacing: 0.2,
              backdropFilter: 'blur(6px)',
            }}
          >
            <Iconify icon={pm.icon} width={11} />
            {pm.label}
          </Stack>
          {banner.priority != null && (
            <Tooltip title={`Ưu tiên ${banner.priority}/10`}>
              <Stack
                direction="row" alignItems="center" spacing={0.25}
                sx={{
                  px: 0.625, py: 0.3, borderRadius: 0.75,
                  bgcolor: 'rgba(255,255,255,0.95)',
                  color: pm.color,
                  fontSize: 10, fontWeight: 800, fontFamily: 'monospace',
                  letterSpacing: 0.2,
                  backdropFilter: 'blur(6px)',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                }}
              >
                <Iconify icon="solar:flag-bold" width={10} />
                P{banner.priority}
              </Stack>
            </Tooltip>
          )}
        </Stack>

        {/* Top-right: hover actions */}
        <Stack
          className="banner-actions"
          direction="row" spacing={0.5}
          sx={{
            position: 'absolute', top: 8, right: 8,
            opacity: 0,
            transform: 'translateY(-4px)',
            transition: 'opacity .2s ease, transform .2s ease',
          }}
        >
          <Tooltip title="Sửa banner">
            <IconButton
              size="small"
              onClick={(e) => { e.stopPropagation(); onEdit(banner); }}
              sx={{
                width: 28, height: 28,
                bgcolor: 'rgba(255,255,255,0.95)',
                color: 'text.primary',
                backdropFilter: 'blur(4px)',
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                '&:hover': { bgcolor: 'common.white' },
              }}
            >
              <Iconify icon="solar:pen-linear" width={14} />
            </IconButton>
          </Tooltip>
          {banner.link_url && (
            <Tooltip title={`Mở ${banner.link_url}`}>
              <IconButton
                size="small"
                onClick={(e) => { e.stopPropagation(); window.open(banner.link_url, '_blank'); }}
                sx={{
                  width: 28, height: 28,
                  bgcolor: 'rgba(255,255,255,0.95)',
                  color: 'text.primary',
                  backdropFilter: 'blur(4px)',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                  '&:hover': { bgcolor: 'common.white' },
                }}
              >
                <Iconify icon="solar:external-link-linear" width={14} />
              </IconButton>
            </Tooltip>
          )}
        </Stack>

        {/* Bottom-left: device + ab variant */}
        <Stack
          direction="row" spacing={0.5}
          sx={{ position: 'absolute', bottom: 8, left: 8 }}
        >
          <Stack
            direction="row" alignItems="center" spacing={0.375}
            sx={{
              px: 0.625, py: 0.25, borderRadius: 0.75,
              bgcolor: 'rgba(17,24,39,0.78)', color: 'common.white',
              fontSize: 9.5, fontWeight: 600, letterSpacing: 0.2,
              backdropFilter: 'blur(6px)',
            }}
          >
            <Iconify icon={dm.icon} width={10} />
            {dm.label}
          </Stack>
          {banner.ab_variant && (
            <Tooltip title={`A/B test — nhánh ${banner.ab_variant} · weight ${banner.ab_weight}%`}>
              <Stack
                direction="row" alignItems="center" spacing={0.25}
                sx={{
                  px: 0.625, py: 0.25, borderRadius: 0.75,
                  bgcolor: 'rgba(124,58,237,0.92)', color: 'common.white',
                  fontSize: 9.5, fontWeight: 700,
                  backdropFilter: 'blur(6px)',
                }}
              >
                <Iconify icon="solar:test-tube-linear" width={10} />
                {banner.ab_variant} · {banner.ab_weight}%
              </Stack>
            </Tooltip>
          )}
        </Stack>

        {/* Bottom-right: status chip */}
        <Stack
          direction="row" alignItems="center" spacing={0.375}
          sx={{
            position: 'absolute', bottom: 8, right: 8,
            px: 0.75, py: 0.25, borderRadius: 0.75,
            bgcolor: sm.bg,
            border: `1px solid ${sm.border}`,
            color: sm.color,
            fontSize: 9.5, fontWeight: 700, letterSpacing: 0.2,
            backdropFilter: 'blur(6px)',
          }}
        >
          <Box sx={{
            width: 5, height: 5, borderRadius: '50%', bgcolor: sm.dot,
            ...(sm.pulse && {
              animation: 'bnStatusPulse 1.8s ease-in-out infinite',
              '@keyframes bnStatusPulse': {
                '0%,100%': { opacity: 1 }, '50%': { opacity: 0.35 },
              },
            }),
          }} />
          {sm.label}
        </Stack>
      </Box>

      {/* ------- CONTENT ------- */}
      <Box sx={{ px: 1.5, pt: 1.25, pb: 1.5 }}>
        {/* Title + subtitle */}
        <Typography sx={{ fontSize: 13, fontWeight: 700, color: 'text.primary', lineHeight: 1.3 }} noWrap>
          {banner.title}
        </Typography>
        {banner.subtitle && (
          <Typography sx={{ fontSize: 11, color: 'text.secondary', mt: 0.25, lineHeight: 1.35 }} noWrap>
            {banner.subtitle}
          </Typography>
        )}

        {/* Schedule progress */}
        {hasSchedule && (
          <Box sx={{ mt: 1 }}>
            <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 0.4 }}>
              <Iconify icon="solar:calendar-linear" width={10} sx={{ color: 'text.disabled' }} />
              <Typography sx={{ fontSize: 9.5, color: 'text.disabled', fontFamily: 'monospace', fontWeight: 600 }}>
                {fmtDate(banner.start_at)} → {fmtDate(banner.end_at)}
              </Typography>
              <Box sx={{ flex: 1 }} />
              <Typography sx={{
                fontSize: 9.5, fontWeight: 700,
                color: now > endTs ? 'error.main' : daysLeft <= 3 ? 'warning.dark' : 'text.secondary',
              }}>
                {scheduleHint}
              </Typography>
            </Stack>
            <Box sx={{ height: 3, bgcolor: 'grey.100', borderRadius: 2, overflow: 'hidden' }}>
              <Box sx={{
                width: `${progressPct}%`,
                height: '100%',
                bgcolor: now > endTs ? 'error.main' : pm.color,
                transition: 'width .4s ease',
              }} />
            </Box>
          </Box>
        )}

        {/* KPI grid */}
        <Stack
          direction="row"
          divider={<Box sx={{ width: 1, bgcolor: 'divider', alignSelf: 'stretch', my: 0.5 }} />}
          sx={{
            mt: 1.25, py: 1, px: 1,
            bgcolor: 'grey.50',
            borderRadius: 1,
            border: 1, borderColor: 'divider',
          }}
          spacing={1}
        >
          <KpiCell
            icon="solar:eye-linear"
            label="Imp"
            value={fShortenNumber(banner.impressions)}
            trend={banner.trend_impression}
          />
          <KpiCell
            icon="solar:cursor-linear"
            label="Click"
            value={fShortenNumber(banner.clicks)}
            trend={banner.trend_click}
          />
          <KpiCell
            icon="solar:bolt-linear"
            label="CTR"
            value={`${banner.ctr.toFixed(2)}%`}
            sublabel={banner.conversion_rate ? `CR ${banner.conversion_rate.toFixed(1)}%` : '—'}
          />
          <KpiCell
            icon="solar:dollar-linear"
            label="Rev"
            value={banner.revenue_attributed ? fmtVNDCompact(banner.revenue_attributed, 'VND', { showCurrencySymbol: true }) : '—'}
            sublabel={banner.conversion_count ? `${fmtNumber(banner.conversion_count)} đơn` : '0 đơn'}
          />
        </Stack>

        {/* Bottom row: link target + tags + updated */}
        <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 1, flexWrap: 'nowrap', minWidth: 0 }}>
          <Tooltip title={banner.link_url ?? '—'}>
            <Stack
              direction="row" alignItems="center" spacing={0.375}
              sx={{
                px: 0.625, py: 0.25, borderRadius: 0.5,
                bgcolor: lm.color + '14',
                color: lm.color,
                fontSize: 9.5, fontWeight: 700, letterSpacing: 0.2,
                flexShrink: 0,
              }}
            >
              <Iconify icon={lm.icon} width={10} />
              {lm.label}
            </Stack>
          </Tooltip>
          {(banner.tags ?? []).slice(0, 2).map((t) => (
            <Typography
              key={t}
              sx={{
                fontSize: 9.5, fontWeight: 600, color: 'text.disabled',
                fontFamily: 'monospace',
                px: 0.5, py: 0.1,
                bgcolor: 'grey.100', borderRadius: 0.5,
                flexShrink: 0,
              }}
              noWrap
            >
              #{t}
            </Typography>
          ))}
          <Box sx={{ flex: 1, minWidth: 0 }} />
          {banner.updated_by && (
            <Tooltip title={`${banner.updated_by} · ${fmtRelative(banner.updated_at)}`}>
              <Stack direction="row" alignItems="center" spacing={0.3} sx={{ flexShrink: 0 }}>
                <Iconify icon="solar:user-linear" width={10} sx={{ color: 'text.disabled' }} />
                <Typography sx={{ fontSize: 9.5, color: 'text.disabled', fontWeight: 600 }} noWrap>
                  {banner.updated_by.split(' ').slice(-1)[0]}
                </Typography>
              </Stack>
            </Tooltip>
          )}
        </Stack>
      </Box>
    </Box>
  );
}

// -------------------------------------------- Main

export function BannerGalleryView({ embedded = false } = {}) {
  const { searchResults: bannersList, searchLoading: bannersLoading } = useGetBannerList();
  const [editing, setEditing]       = useState(null);
  const [previewing, setPreviewing] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [viewMode, setViewMode]     = useState('gallery'); // 'gallery' | 'timeline'
  const [search, setSearch]   = useState('');
  const [position, setPos]    = useState('all');
  const [status, setStatus]   = useState('all');
  const [timeRange, setTime]  = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bannersList.filter((b) => {
      if (q && !b.title.toLowerCase().includes(q)) return false;
      if (position !== 'all' && b.position !== position) return false;
      if (status   !== 'all' && b.status   !== status)   return false;
      if (timeRange !== 'all' && b.end_at) {
        const daysLeft = (new Date(b.end_at) - Date.now()) / 86_400_000;
        if (timeRange === 'ending'  && !(daysLeft >= 0 && daysLeft <= 7)) return false;
        if (timeRange === 'expired' && daysLeft > 0) return false;
      }
      return true;
    });
  }, [bannersList, search, position, status, timeRange]);

  const hasFilter = search || position !== 'all' || status !== 'all' || timeRange !== 'all';

  const Wrap = embedded ? Box : DashboardContent;
  const wrapProps = embedded ? {} : { disablePadding: true };
  if (bannersLoading) {
    return <Wrap {...wrapProps}><GridCardSkeleton count={9} cols={{ xs: 12, sm: 6, md: 4 }} imageHeight={200} /></Wrap>;
  }
  return (
    <Wrap {...wrapProps}>
      {!embedded && (
      <PageHeader
        title="Thư viện Banner"
        subtitle="Masonry gallery · xem ảnh theo tỉ lệ thật, hover để đọc metrics, click để sửa"
        breadcrumbs={[
          { label: 'PNJ Admin', href: adminPaths.dashboard },
          { label: 'Marketing' },
          { label: 'Banner' },
        ]}
        actions={
          <Button
            variant="contained"
            startIcon={<Iconify icon="solar:add-circle-bold" width={16} />}
            onClick={() => setCreateOpen(true)}
          >
            Tạo banner
          </Button>
        }
      />
      )}

      {/* Filter toolbar · dùng FilterBar shared giống order/product + view toggle */}
      <Box sx={{ px: { xs: 2, md: 3 }, py: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
        <FilterBar
          searchValue={search}
          onSearch={setSearch}
          placeholder="Tìm banner…"
          filters={[
            { value: position,  onChange: setPos,    options: POSITION_OPTS, minWidth: 170 },
            { value: status,    onChange: setStatus, options: STATUS_OPTS,   minWidth: 170 },
            { value: timeRange, onChange: setTime,   options: TIME_OPTS,     minWidth: 180 },
          ]}
          onReset={hasFilter ? () => { setSearch(''); setPos('all'); setStatus('all'); setTime('all'); } : undefined}
          extra={
            <ToggleButtonGroup
              size="small"
              exclusive
              value={viewMode}
              onChange={(_, v) => v && setViewMode(v)}
              sx={{
                ml: 1,
                '& .MuiToggleButton-root': {
                  px: 1.25, py: 0.5, fontSize: 11, fontWeight: 600, textTransform: 'none',
                  border: 1, borderColor: 'divider',
                  '&.Mui-selected': {
                    bgcolor: 'primary.lighter', color: 'primary.main',
                    borderColor: 'primary.main',
                  },
                },
              }}
            >
              <ToggleButton value="gallery">
                <Iconify icon="solar:gallery-wide-linear" width={13} sx={{ mr: 0.5 }} />
                Gallery
              </ToggleButton>
              <ToggleButton value="timeline">
                <Iconify icon="solar:calendar-linear" width={13} sx={{ mr: 0.5 }} />
                Lịch chạy
              </ToggleButton>
            </ToggleButtonGroup>
          }
        />
      </Box>

      {/* Content area: Gallery hoặc Timeline */}
      <Box sx={{ px: { xs: 2, md: 3 }, pb: 3, bgcolor: 'grey.50', minHeight: '60vh' }}>
        {filtered.length === 0 ? (
          <Stack alignItems="center" spacing={1.5} sx={{ py: 10, color: 'text.disabled' }}>
            <Iconify icon="solar:gallery-wide-linear" width={40} />
            <Typography variant="body2">Không có banner phù hợp</Typography>
          </Stack>
        ) : viewMode === 'timeline' ? (
          <Box sx={{ pt: 2 }}>
            <TimelineView banners={filtered} onPreview={setPreviewing} />
          </Box>
        ) : (
          <Box
            sx={{
              pt: 2,
              columnCount: { xs: 1, sm: 2, md: 3, lg: 4 },
              columnGap: 2,
            }}
          >
            {filtered.map((b) => (
              <Box key={b.id} onClick={() => setPreviewing(b)} sx={{ cursor: 'pointer' }}>
                <BannerTile banner={b} onEdit={setEditing} />
              </Box>
            ))}
          </Box>
        )}
      </Box>

      <BannerPreviewDialog
        banner={previewing}
        onClose={() => setPreviewing(null)}
        onEdit={(b) => { setPreviewing(null); setEditing(b); }}
      />

      <BannerFormDrawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={(v) => console.log('create banner', v)}
      />
      <BannerFormDrawer
        open={!!editing}
        initial={editing}
        onClose={() => setEditing(null)}
        onSubmit={(v) => console.log('update banner', v)}
      />
    </Wrap>
  );
}
