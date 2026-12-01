// src/views/admin/store/store-create-drawer.jsx — Full-width drawer tạo/sửa cửa hàng
// Style thống nhất với product-form.jsx (SectionCard + FieldLabel từ _shared/section-card).
// Địa chỉ 2 cấp lấy từ Cas AddressKit (Tỉnh → Phường/Xã).

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import MapOutlined from '@mui/icons-material/MapOutlined';
import EmailOutlined from '@mui/icons-material/EmailOutlined';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import PersonOutlined from '@mui/icons-material/PersonOutlined';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import ToggleOnOutlined from '@mui/icons-material/ToggleOnOutlined';
import MyLocationOutlined from '@mui/icons-material/MyLocationOutlined';
import HandshakeOutlined from '@mui/icons-material/HandshakeOutlined';
import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import AccessTimeOutlined from '@mui/icons-material/AccessTimeOutlined';
import TravelExploreOutlined from '@mui/icons-material/TravelExploreOutlined';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import {
  Autocomplete, Box, Button, Chip, CircularProgress, FormControlLabel, Grid, IconButton, InputAdornment,
  MenuItem, Stack, Switch, TextField, Tooltip, Typography,
} from '@mui/material';

import { useAddressProvinces, useAddressCommunes } from 'src/actions/common/address-kit';
import { SectionCard, FieldLabel } from 'src/views/admin/_shared/section-card';

import { Iconify } from 'src/components/iconify';
import { FormDrawer } from 'src/components/common/form-drawer';


const TYPES = [
  { value: 'jewelry_center', label: 'TT Kim hoàn',  icon: 'solar:crown-linear' },
  { value: 'store',          label: 'Cửa hàng',     icon: 'solar:shop-linear' },
  { value: 'watch_store',    label: 'CH Đồng hồ',   icon: 'solar:clock-circle-linear' },
  { value: 'kiosk',          label: 'Kiosk',        icon: 'solar:tag-horizontal-linear' },
  { value: 'flagship',       label: 'Flagship',     icon: 'solar:star-shine-linear' },
];

const SERVICES = [
  { value: 'pickup',         label: 'Nhận tại CH',     icon: 'solar:box-linear' },
  { value: 'pos',            label: 'POS',             icon: 'solar:card-linear' },
  { value: 'buy_gold_raw',   label: 'Mua vàng miếng',  icon: 'solar:dollar-linear' },
  { value: 'diamond_check',  label: 'KT kim cương',    icon: 'solar:star-shine-linear' },
  { value: 'engraving',      label: 'Khắc chữ',        icon: 'solar:pen-new-square-linear' },
  { value: 'repair',         label: 'Sửa chữa',        icon: 'solar:tool-linear' },
  { value: 'express_3h',     label: 'Giao 3H',         icon: 'solar:delivery-linear' },
];

const LEAFLET_VERSION = '1.9.4';
const LEAFLET_JS  = `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.js`;
const LEAFLET_CSS = `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.css`;
// Mặc định toạ độ Nhà thờ Đức Bà, Q.1, TP.HCM — trọng tâm Việt Nam cũng ổn cho zoom-out.
const DEFAULT_CENTER = { lat: 10.7797, lng: 106.6990 };

// Load Leaflet từ CDN lần đầu cần dùng; promise cache lại cho lần sau.
let leafletPromise = null;
const loadLeaflet = () => {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.L) return Promise.resolve(window.L);
  if (leafletPromise) return leafletPromise;
  leafletPromise = new Promise((resolve, reject) => {
    if (!document.querySelector(`link[href="${LEAFLET_CSS}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = LEAFLET_CSS;
      document.head.appendChild(link);
    }
    const script = document.createElement('script');
    script.src = LEAFLET_JS;
    script.async = true;
    script.onload = () => resolve(window.L);
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return leafletPromise;
};

// Mapping cấp hành chính (từ addresskit `administrativeLevel`) → icon + màu.
const ADMIN_LEVEL_META = {
  'Thành phố Trung ương': { icon: 'solar:buildings-2-bold-duotone', color: '#8C6128', bg: 'rgba(140,97,40,0.08)', short: 'TP' },
  'Tỉnh':                 { icon: 'solar:map-point-wave-bold-duotone', color: '#1D4ED8', bg: 'rgba(29,78,216,0.08)', short: 'TỈNH' },
  'Thành phố':            { icon: 'solar:buildings-bold-duotone',   color: '#1D4ED8', bg: 'rgba(29,78,216,0.08)', short: 'TP' },
  'Phường':               { icon: 'solar:buildings-3-bold-duotone', color: '#118D57', bg: 'rgba(17,141,87,0.08)',  short: 'P' },
  'Xã':                   { icon: 'solar:home-angle-bold-duotone',  color: '#B76E00', bg: 'rgba(183,110,0,0.08)',  short: 'XÃ' },
  'Thị trấn':             { icon: 'solar:shop-bold-duotone',        color: '#003468', bg: 'rgba(0,52,104,0.08)',   short: 'TT' },
};
const adminMeta = (lvl) =>
  ADMIN_LEVEL_META[lvl] ?? { icon: 'solar:map-point-linear', color: '#637381', bg: 'rgba(99,115,129,0.08)', short: '—' };

// Loại bỏ tiền tố "Thành phố ", "Tỉnh ", "Phường ", "Xã " khỏi tên khi admin level đã nói rõ.
const stripLevelPrefix = (name = '', level = '') =>
  name.replace(new RegExp(`^${level}\\s+`, 'i'), '').trim() || name;

const DAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const DAY_FULL = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const WEEKDAYS = [1, 2, 3, 4, 5]; // T2..T6
const WEEKEND  = [0, 6];          // CN, T7

const DEFAULT_SLOT = { open: '09:00', close: '20:00' };
const makeDefaultHours = () =>
  DAYS.map((_, d) => ({ day: d, closed: false, slots: [{ ...DEFAULT_SLOT }] }));

// Chuẩn hoá opening_hours cũ dạng {day, open, close} → shape mới {day, closed, slots}.
const normalizeHours = (raw) => {
  if (!Array.isArray(raw) || raw.length === 0) return makeDefaultHours();
  return DAYS.map((_, d) => {
    const row = raw.find((r) => r.day === d);
    if (!row) return { day: d, closed: true, slots: [] };
    if (Array.isArray(row.slots)) {
      return { day: d, closed: !!row.closed, slots: row.closed ? [] : row.slots };
    }
    return { day: d, closed: false, slots: [{ open: row.open ?? '09:00', close: row.close ?? '20:00' }] };
  });
};

const HOURS_TEMPLATES = [
  { id: 'std',       label: 'Giờ hành chính',    desc: '9:00 → 20:00 cả tuần',           icon: 'solar:sun-linear' },
  { id: 'extended',  label: 'Giờ mở rộng',       desc: '8:30 → 21:30 cả tuần',           icon: 'solar:moon-stars-linear' },
  { id: 'lunch',     label: 'Nghỉ trưa',         desc: '9-12 · 13:30-20 cả tuần',        icon: 'solar:tea-cup-linear' },
  { id: 'weekday',   label: 'T2-T6 mở, T7-CN nghỉ', desc: 'Chỉ ngày thường',             icon: 'solar:calendar-mark-linear' },
  { id: 'weekend',   label: 'T7-CN mở',          desc: 'Chỉ cuối tuần',                  icon: 'solar:emoji-funny-circle-linear' },
  { id: '24x7',      label: '24/7',              desc: 'Mở cả ngày, cả tuần',            icon: 'solar:refresh-linear' },
  { id: 'clear',     label: 'Đóng cửa toàn bộ',  desc: 'Reset về trạng thái nghỉ',       icon: 'solar:close-circle-linear' },
];

const applyHoursTemplate = (tplId) => {
  const openClose = (o, c) => DAYS.map((_, d) => ({ day: d, closed: false, slots: [{ open: o, close: c }] }));
  switch (tplId) {
    case 'std':      return openClose('09:00', '20:00');
    case 'extended': return openClose('08:30', '21:30');
    case 'lunch':    return DAYS.map((_, d) => ({ day: d, closed: false, slots: [{ open: '09:00', close: '12:00' }, { open: '13:30', close: '20:00' }] }));
    case 'weekday':  return DAYS.map((_, d) => WEEKDAYS.includes(d)
                        ? { day: d, closed: false, slots: [{ open: '09:00', close: '20:00' }] }
                        : { day: d, closed: true, slots: [] });
    case 'weekend':  return DAYS.map((_, d) => WEEKEND.includes(d)
                        ? { day: d, closed: false, slots: [{ open: '09:00', close: '21:00' }] }
                        : { day: d, closed: true, slots: [] });
    case '24x7':     return openClose('00:00', '23:59');
    case 'clear':    return DAYS.map((_, d) => ({ day: d, closed: true, slots: [] }));
    default:         return makeDefaultHours();
  }
};

// Tính "mở X giờ Y phút / tuần" từ shape mới.
const sumWeeklyMinutes = (hours) => hours.reduce((total, d) => {
  if (d.closed) return total;
  return total + d.slots.reduce((sum, s) => {
    if (!s.open || !s.close) return sum;
    const [oh, om] = s.open.split(':').map(Number);
    const [ch, cm] = s.close.split(':').map(Number);
    return sum + Math.max(0, (ch * 60 + cm) - (oh * 60 + om));
  }, 0);
}, 0);

const EMPTY = {
  code: '',
  name: '',
  type: 'store',
  address: '',
  province_code: '',
  province_name: '',
  ward_code: '',
  ward_name: '',
  address_note: '',
  phone: '',
  hotline: '',
  email: '',
  website: '',
  manager_name: '',
  lat: '',
  lng: '',
  services: ['pickup', 'pos'],
  accept_store_order: true,
  opening_hours: makeDefaultHours(),
  sort: 1,
  status: 'active',
};

function StoreMapPicker({ lat, lng, onPick, searchQuery, storeLabel }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const [status, setStatus] = useState('idle'); // idle | loading | ready | error
  const [geocoding, setGeocoding] = useState(false);
  const [locating, setLocating] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const numLat = Number(lat);
  const numLng = Number(lng);
  const hasCoords = !!(lat && lng && Number.isFinite(numLat) && Number.isFinite(numLng));

  // Mount map 1 lần. Marker sync qua prop lat/lng ở effect khác.
  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    loadLeaflet().then((L) => {
      if (cancelled || !containerRef.current || mapRef.current || !L) return;
      const center = hasCoords ? [numLat, numLng] : [DEFAULT_CENTER.lat, DEFAULT_CENTER.lng];
      const map = L.map(containerRef.current, { zoomControl: true, attributionControl: true })
        .setView(center, hasCoords ? 17 : 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(map);
      const icon = L.divIcon({
        className: 'pnj-map-pin',
        html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:#8C6128;transform:rotate(-45deg);display:grid;place-items:center;box-shadow:0 4px 10px rgba(140,97,40,.45);border:3px solid #fff"><div style="transform:rotate(45deg);color:#fff;font-weight:800;font-size:11px">PNJ</div></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
      });
      const marker = L.marker(center, { draggable: true, icon }).addTo(map);
      marker.on('dragend', (e) => {
        const p = e.target.getLatLng();
        onPick(p.lat.toFixed(6), p.lng.toFixed(6));
      });
      map.on('click', (e) => {
        marker.setLatLng(e.latlng);
        onPick(e.latlng.lat.toFixed(6), e.latlng.lng.toFixed(6));
      });
      mapRef.current = map;
      markerRef.current = marker;
      setStatus('ready');
      // Leaflet đôi khi render trước container-size settle → force invalidate sau 1 tick.
      setTimeout(() => map.invalidateSize(), 50);
    }).catch(() => setStatus('error'));
    return () => {
      cancelled = true;
      mapRef.current?.remove?.();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Khi lat/lng thay đổi từ ngoài (geocode / my-location / chỉnh tay trong tương lai).
  useEffect(() => {
    if (!mapRef.current || !markerRef.current || !hasCoords) return;
    const pos = [numLat, numLng];
    markerRef.current.setLatLng(pos);
    mapRef.current.panTo(pos);
  }, [numLat, numLng, hasCoords]);

  const flyTo = (la, lo, zoom = 17) => {
    const pos = [la, lo];
    markerRef.current?.setLatLng(pos);
    mapRef.current?.flyTo(pos, zoom, { duration: 1.2 });
  };

  const geocode = async () => {
    const q = searchQuery?.trim();
    if (!q) {
      setFeedback({ severity: 'warning', text: 'Nhập số nhà + đường + phường/xã trước đã.' });
      return;
    }
    setGeocoding(true);
    setFeedback(null);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=vn&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, { headers: { 'Accept-Language': 'vi' } });
      const data = await res.json();
      const hit = data?.[0];
      if (!hit) {
        setFeedback({ severity: 'warning', text: 'Không tìm thấy vị trí — thử rút gọn địa chỉ.' });
        return;
      }
      const la = Number(hit.lat), lo = Number(hit.lon);
      onPick(la.toFixed(6), lo.toFixed(6));
      flyTo(la, lo, 18);
      setFeedback({ severity: 'success', text: hit.display_name });
    } catch {
      setFeedback({ severity: 'error', text: 'Nominatim lỗi — thử lại sau.' });
    } finally {
      setGeocoding(false);
    }
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setFeedback({ severity: 'warning', text: 'Trình duyệt không hỗ trợ định vị.' });
      return;
    }
    setLocating(true);
    setFeedback(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const la = pos.coords.latitude, lo = pos.coords.longitude;
        onPick(la.toFixed(6), lo.toFixed(6));
        flyTo(la, lo, 18);
        setLocating(false);
      },
      () => {
        setFeedback({ severity: 'error', text: 'Không lấy được vị trí hiện tại.' });
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ gap: 1 }}>
        <Button
          size="small" variant="contained" color="primary"
          onClick={geocode}
          disabled={geocoding}
          startIcon={geocoding ? <CircularProgress size={14} color="inherit" /> : <TravelExploreOutlined sx={{ fontSize: 16 }} />}
        >
          Tra địa chỉ trên bản đồ
        </Button>
        <Button
          size="small" variant="outlined"
          onClick={useMyLocation}
          disabled={locating}
          startIcon={locating ? <CircularProgress size={14} /> : <MyLocationOutlined sx={{ fontSize: 16 }} />}
        >
          Dùng vị trí hiện tại
        </Button>
        <Box sx={{ flex: 1 }} />
        {hasCoords && (
          <Chip
            size="small"
            icon={<Iconify icon="solar:map-point-wave-bold-duotone" width={14} sx={{ color: 'primary.main' }} />}
            label={`${numLat.toFixed(5)}, ${numLng.toFixed(5)}`}
            sx={{ fontFamily: 'monospace', fontWeight: 700, bgcolor: 'primary.lighter', color: 'primary.dark' }}
          />
        )}
      </Stack>

      <Box
        sx={{
          position: 'relative',
          height: 360,
          borderRadius: 1,
          overflow: 'hidden',
          border: 1,
          borderColor: 'divider',
          bgcolor: 'grey.100',
          '& .leaflet-container': { width: '100%', height: '100%', fontFamily: 'inherit' },
        }}
      >
        <Box ref={containerRef} sx={{ width: '100%', height: '100%' }} />
        {status !== 'ready' && (
          <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.65)', backdropFilter: 'blur(4px)' }}>
            {status === 'error' ? (
              <Stack alignItems="center" spacing={1}>
                <Iconify icon="solar:danger-triangle-linear" width={28} sx={{ color: 'error.main' }} />
                <Typography sx={{ fontSize: 12, color: 'error.dark' }}>Không tải được bản đồ · kiểm tra mạng</Typography>
              </Stack>
            ) : (
              <Stack alignItems="center" spacing={1}>
                <CircularProgress size={22} />
                <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>Đang tải bản đồ…</Typography>
              </Stack>
            )}
          </Box>
        )}
        {status === 'ready' && (
          <Box sx={{
            position: 'absolute', left: 12, bottom: 12, zIndex: 400,
            bgcolor: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(6px)',
            border: 1, borderColor: 'divider', borderRadius: 1,
            px: 1.25, py: 0.75,
            display: 'flex', alignItems: 'center', gap: 0.75,
            boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
            pointerEvents: 'none',
          }}>
            <Iconify icon="solar:hand-shake-linear" width={14} sx={{ color: 'text.disabled' }} />
            <Typography sx={{ fontSize: 10.5, color: 'text.secondary', fontWeight: 500 }}>
              Kéo pin PNJ hoặc click vào bản đồ để đặt vị trí {storeLabel || 'cửa hàng'}
            </Typography>
          </Box>
        )}
      </Box>

      {feedback && (
        <Box sx={{
          px: 1.25, py: 0.75, borderRadius: 1,
          bgcolor: feedback.severity === 'success' ? 'success.lighter'
                 : feedback.severity === 'error'   ? 'error.lighter'
                 : 'warning.lighter',
          color:   feedback.severity === 'success' ? 'success.dark'
                 : feedback.severity === 'error'   ? 'error.dark'
                 : 'warning.dark',
          display: 'flex', alignItems: 'center', gap: 1,
        }}>
          <Iconify
            icon={feedback.severity === 'success' ? 'solar:check-circle-bold' : 'solar:info-circle-bold'}
            width={16}
          />
          <Typography sx={{ fontSize: 11.5, flex: 1 }} noWrap title={feedback.text}>{feedback.text}</Typography>
        </Box>
      )}
    </Stack>
  );
}

export function StoreFormDrawer({ open, onClose, onSubmit, initial }) {
  const { provinces, provincesLoading } = useAddressProvinces();
  const isEdit = !!initial;
  const [form, setForm] = useState(EMPTY);
  const [dirty, setDirty] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initial ? {
        ...EMPTY,
        ...initial,
        services: initial.services ?? EMPTY.services,
        opening_hours: normalizeHours(initial.opening_hours),
      } : EMPTY);
      setDirty(false);
    }
  }, [open, initial]);

  const { communes, communesLoading } = useAddressCommunes(form.province_code);

  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setDirty(true); };
  const toggleService = (v) =>
    set('services', form.services.includes(v) ? form.services.filter((x) => x !== v) : [...form.services, v]);

  const mutateDay = (day, fn) =>
    set('opening_hours', form.opening_hours.map((h) => (h.day === day ? fn(h) : h)));
  const toggleDayClosed = (day) => mutateDay(day, (h) => ({
    ...h,
    closed: !h.closed,
    slots: !h.closed ? [] : (h.slots.length > 0 ? h.slots : [{ ...DEFAULT_SLOT }]),
  }));
  const setSlot = (day, idx, k, v) => mutateDay(day, (h) => ({
    ...h,
    slots: h.slots.map((s, i) => (i === idx ? { ...s, [k]: v } : s)),
  }));
  const addSlot = (day) => mutateDay(day, (h) => {
    const last = h.slots[h.slots.length - 1];
    const nextOpen = last ? last.close : '13:30';
    return { ...h, closed: false, slots: [...h.slots, { open: nextOpen, close: '20:00' }] };
  });
  const removeSlot = (day, idx) => mutateDay(day, (h) => {
    const remaining = h.slots.filter((_, i) => i !== idx);
    return { ...h, closed: remaining.length === 0, slots: remaining };
  });
  const copyDayDown = (fromDay) => {
    const src = form.opening_hours.find((h) => h.day === fromDay);
    if (!src) return;
    set('opening_hours', form.opening_hours.map((h) =>
      h.day > fromDay ? { ...h, closed: src.closed, slots: src.slots.map((s) => ({ ...s })) } : h
    ));
  };
  const applyToAll = (fromDay) => {
    const src = form.opening_hours.find((h) => h.day === fromDay);
    if (!src) return;
    set('opening_hours', form.opening_hours.map((h) => ({
      ...h, closed: src.closed, slots: src.slots.map((s) => ({ ...s })),
    })));
  };
  const applyTemplate = (tplId) => set('opening_hours', applyHoursTemplate(tplId));

  const weeklyMinutes = useMemo(() => sumWeeklyMinutes(form.opening_hours), [form.opening_hours]);
  const openDays = form.opening_hours.filter((h) => !h.closed && h.slots.length > 0).length;

  const selectedProvince = useMemo(
    () => provinces.find((p) => p.code === form.province_code) ?? null,
    [provinces, form.province_code],
  );
  const selectedCommune = useMemo(
    () => communes.find((c) => c.code === form.ward_code) ?? null,
    [communes, form.ward_code],
  );

  const onPickProvince = (province) => {
    setForm((f) => ({
      ...f,
      province_code: province?.code ?? '',
      province_name: province?.name ?? '',
      ward_code: '',
      ward_name: '',
    }));
    setDirty(true);
  };
  const onPickCommune = (commune) => {
    setForm((f) => ({
      ...f,
      ward_code: commune?.code ?? '',
      ward_name: commune?.name ?? '',
    }));
    setDirty(true);
  };

  const canSubmit = form.code.trim() && form.name.trim() && form.phone.trim() && form.province_code && form.ward_code && form.address.trim();

  const handleSubmit = async () => {
    setSubmitting(true);
    try { await onSubmit?.(form); onClose(); } finally { setSubmitting(false); }
  };

  const fullAddress = [form.address, form.ward_name, form.province_name].filter(Boolean).join(', ');

  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      width="100vw"
      title={isEdit ? `Sửa cửa hàng · ${initial?.code ?? ''}` : 'Tạo cửa hàng mới'}
      subtitle={isEdit ? (fullAddress || initial?.address) : 'Thông tin chi tiết · Google Maps · giờ hoạt động · dịch vụ'}
      footer={
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ width: '100%' }}>
          {dirty && <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'warning.main' }} />}
          <Typography variant="body2" sx={{ flex: 1, fontWeight: 500, color: dirty ? 'warning.dark' : 'text.secondary' }}>
            {dirty ? 'Có thay đổi chưa lưu' : isEdit ? 'Chưa có thay đổi' : 'Điền thông tin rồi bấm Tạo'}
          </Typography>
          <Button onClick={onClose} color="inherit" startIcon={<CloseOutlined sx={{ fontSize: 16 }} />}>Huỷ</Button>
          <Button
            variant="contained"
            disabled={!canSubmit || submitting || (isEdit && !dirty)}
            startIcon={<CheckCircleOutlined sx={{ fontSize: 16 }} />}
            onClick={handleSubmit}
          >
            {isEdit ? 'Lưu thay đổi' : 'Tạo cửa hàng'}
          </Button>
        </Stack>
      }
    >
      <Box sx={{ bgcolor: 'grey.50', mx: -3, my: -2.5, px: { xs: 2, md: 3 }, py: { xs: 2, md: 2.5 }, minHeight: '100%' }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Stack spacing={2}>
              <SectionCard icon={StorefrontOutlined} title="Thông tin cửa hàng" description="Mã nội bộ, tên hiển thị, loại hình kinh doanh.">
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 4 }}>
                    <FieldLabel required>MÃ CỬA HÀNG</FieldLabel>
                    <TextField
                      value={form.code}
                      onChange={(e) => set('code', e.target.value.toUpperCase().replace(/\s+/g, ''))}
                      fullWidth size="small" autoFocus
                      placeholder="HCM01"
                      inputProps={{ style: { fontFamily: 'monospace' } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 8 }}>
                    <FieldLabel required>TÊN CỬA HÀNG</FieldLabel>
                    <TextField
                      value={form.name}
                      onChange={(e) => set('name', e.target.value)}
                      fullWidth size="small"
                      placeholder="PNJ Nguyễn Thị Minh Khai"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <FieldLabel required>LOẠI HÌNH</FieldLabel>
                    <TextField
                      select fullWidth size="small"
                      value={form.type}
                      onChange={(e) => set('type', e.target.value)}
                    >
                      {TYPES.map((t) => (
                        <MenuItem key={t.value} value={t.value}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Iconify icon={t.icon} width={16} sx={{ color: 'text.secondary' }} />
                            <span>{t.label}</span>
                          </Stack>
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <FieldLabel required>SỐ ĐIỆN THOẠI</FieldLabel>
                    <TextField
                      value={form.phone}
                      onChange={(e) => set('phone', e.target.value)}
                      fullWidth size="small"
                      placeholder="028 3930 2399"
                      inputProps={{ style: { fontFamily: 'monospace' } }}
                    />
                  </Grid>
                </Grid>
              </SectionCard>

              <SectionCard
                icon={PlaceOutlined}
                title="Địa chỉ"
                description="Chọn Tỉnh / Thành phố và Phường / Xã, sau đó nhập địa chỉ chi tiết."
              >
                <Stack spacing={2}>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <FieldLabel required>TỈNH / THÀNH PHỐ</FieldLabel>
                      <Autocomplete
                        options={provinces}
                        value={selectedProvince}
                        onChange={(_, v) => onPickProvince(v)}
                        loading={provincesLoading}
                        getOptionLabel={(o) => o?.name ?? ''}
                        isOptionEqualToValue={(a, b) => a?.code === b?.code}
                        groupBy={(o) => o.administrativeLevel}
                        renderInput={(params) => {
                          const meta = selectedProvince ? adminMeta(selectedProvince.administrativeLevel) : null;
                          return (
                            <TextField
                              {...params}
                              size="small"
                              placeholder="Chọn tỉnh / thành phố…"
                              InputProps={{
                                ...params.InputProps,
                                startAdornment: (
                                  <InputAdornment position="start" sx={{ ml: 0.5 }}>
                                    <Box sx={{
                                      width: 24, height: 24, borderRadius: 0.75,
                                      display: 'grid', placeItems: 'center',
                                      bgcolor: meta?.bg ?? 'grey.100',
                                      color: meta?.color ?? 'text.disabled',
                                    }}>
                                      <Iconify icon={meta?.icon ?? 'solar:global-linear'} width={14} />
                                    </Box>
                                  </InputAdornment>
                                ),
                                endAdornment: (
                                  <>
                                    {provincesLoading ? <CircularProgress size={14} /> : null}
                                    {params.InputProps.endAdornment}
                                  </>
                                ),
                              }}
                              sx={{ '& .MuiInputBase-input': { fontWeight: 500 } }}
                            />
                          );
                        }}
                        renderGroup={(group) => (
                          <li key={group.key}>
                            <Box sx={{
                              px: 1.5, py: 0.75,
                              fontSize: 10.5, fontWeight: 700, letterSpacing: 0.5,
                              textTransform: 'uppercase', color: 'text.disabled',
                              bgcolor: 'grey.50', borderBottom: 1, borderColor: 'divider',
                              position: 'sticky', top: 0, zIndex: 1,
                            }}>
                              {group.group}
                            </Box>
                            <ul style={{ padding: 0, margin: 0 }}>{group.children}</ul>
                          </li>
                        )}
                        renderOption={(props, option) => {
                          const meta = adminMeta(option.administrativeLevel);
                          const cleanName = stripLevelPrefix(option.name, option.administrativeLevel.replace(' Trung ương', ''));
                          return (
                            <li {...props} key={option.code}>
                              <Stack direction="row" spacing={1.25} alignItems="center" sx={{ width: '100%', py: 0.25 }}>
                                <Box sx={{
                                  width: 32, height: 32, borderRadius: 1,
                                  display: 'grid', placeItems: 'center',
                                  bgcolor: meta.bg, color: meta.color, flexShrink: 0,
                                }}>
                                  <Iconify icon={meta.icon} width={18} />
                                </Box>
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                  <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }} noWrap>
                                    {cleanName}
                                  </Typography>
                                  <Typography sx={{ fontSize: 10.5, color: 'text.disabled', fontFamily: 'monospace', lineHeight: 1.2 }}>
                                    Mã {option.code}
                                  </Typography>
                                </Box>
                                <Chip
                                  size="small" label={meta.short}
                                  sx={{ height: 18, fontSize: 10, fontWeight: 700, bgcolor: meta.bg, color: meta.color, border: 'none' }}
                                />
                              </Stack>
                            </li>
                          );
                        }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <FieldLabel required>PHƯỜNG / XÃ</FieldLabel>
                      <Autocomplete
                        options={communes}
                        value={selectedCommune}
                        onChange={(_, v) => onPickCommune(v)}
                        loading={communesLoading}
                        disabled={!form.province_code}
                        getOptionLabel={(o) => o?.name ?? ''}
                        isOptionEqualToValue={(a, b) => a?.code === b?.code}
                        groupBy={(o) => o.administrativeLevel}
                        renderInput={(params) => {
                          const meta = selectedCommune ? adminMeta(selectedCommune.administrativeLevel) : null;
                          return (
                            <TextField
                              {...params}
                              size="small"
                              placeholder={form.province_code ? 'Chọn phường / xã…' : 'Chọn tỉnh trước'}
                              InputProps={{
                                ...params.InputProps,
                                startAdornment: (
                                  <InputAdornment position="start" sx={{ ml: 0.5 }}>
                                    <Box sx={{
                                      width: 24, height: 24, borderRadius: 0.75,
                                      display: 'grid', placeItems: 'center',
                                      bgcolor: meta?.bg ?? (form.province_code ? 'grey.100' : 'grey.50'),
                                      color: meta?.color ?? 'text.disabled',
                                      opacity: form.province_code ? 1 : 0.5,
                                    }}>
                                      <Iconify icon={meta?.icon ?? 'solar:home-angle-linear'} width={14} />
                                    </Box>
                                  </InputAdornment>
                                ),
                                endAdornment: (
                                  <>
                                    {communesLoading ? <CircularProgress size={14} /> : null}
                                    {params.InputProps.endAdornment}
                                  </>
                                ),
                              }}
                              sx={{ '& .MuiInputBase-input': { fontWeight: 500 } }}
                            />
                          );
                        }}
                        renderGroup={(group) => (
                          <li key={group.key}>
                            <Box sx={{
                              px: 1.5, py: 0.75,
                              fontSize: 10.5, fontWeight: 700, letterSpacing: 0.5,
                              textTransform: 'uppercase', color: 'text.disabled',
                              bgcolor: 'grey.50', borderBottom: 1, borderColor: 'divider',
                              position: 'sticky', top: 0, zIndex: 1,
                            }}>
                              {group.group}
                            </Box>
                            <ul style={{ padding: 0, margin: 0 }}>{group.children}</ul>
                          </li>
                        )}
                        renderOption={(props, option) => {
                          const meta = adminMeta(option.administrativeLevel);
                          const cleanName = stripLevelPrefix(option.name, option.administrativeLevel);
                          return (
                            <li {...props} key={option.code}>
                              <Stack direction="row" spacing={1.25} alignItems="center" sx={{ width: '100%', py: 0.25 }}>
                                <Box sx={{
                                  width: 32, height: 32, borderRadius: 1,
                                  display: 'grid', placeItems: 'center',
                                  bgcolor: meta.bg, color: meta.color, flexShrink: 0,
                                }}>
                                  <Iconify icon={meta.icon} width={18} />
                                </Box>
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                  <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }} noWrap>
                                    {cleanName}
                                  </Typography>
                                  <Typography sx={{ fontSize: 10.5, color: 'text.disabled', fontFamily: 'monospace', lineHeight: 1.2 }}>
                                    Mã {option.code}
                                  </Typography>
                                </Box>
                                <Chip
                                  size="small" label={meta.short}
                                  sx={{ height: 18, fontSize: 10, fontWeight: 700, bgcolor: meta.bg, color: meta.color, border: 'none' }}
                                />
                              </Stack>
                            </li>
                          );
                        }}
                      />
                    </Grid>
                  </Grid>
                  <Box>
                    <FieldLabel required>SỐ NHÀ + ĐƯỜNG</FieldLabel>
                    <TextField
                      value={form.address}
                      onChange={(e) => set('address', e.target.value)}
                      fullWidth size="small"
                      placeholder="170E Nguyễn Thị Minh Khai"
                    />
                  </Box>
                  <Box>
                    <FieldLabel tooltip="Chỉ dẫn thêm cho shipper / khách: tầng, lô, cột mốc gần đó.">GHI CHÚ ĐỊA CHỈ</FieldLabel>
                    <TextField
                      value={form.address_note}
                      onChange={(e) => set('address_note', e.target.value)}
                      fullWidth size="small"
                      placeholder="Tầng trệt toà nhà ABC · đối diện bệnh viện Từ Dũ"
                    />
                  </Box>
                  {fullAddress && (
                    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, px: 1.25, py: 1, bgcolor: 'background.paper' }}>
                      <Typography sx={{ fontSize: 10.5, color: 'text.disabled', fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase', mb: 0.25 }}>
                        Địa chỉ đầy đủ
                      </Typography>
                      <Typography sx={{ fontSize: 13, fontWeight: 500 }}>{fullAddress}</Typography>
                    </Box>
                  )}
                </Stack>
              </SectionCard>

              <SectionCard
                icon={MapOutlined}
                title="Vị trí trên bản đồ"
                description="Click, kéo pin hoặc tra địa chỉ để đặt toạ độ chính xác."
                action={
                  form.lat && form.lng ? (
                    <Button
                      size="small"
                      variant="text"
                      href={`https://www.google.com/maps/@${form.lat},${form.lng},18z`}
                      target="_blank"
                      startIcon={<Iconify icon="solar:external-link-linear" width={13} />}
                      sx={{ fontSize: 11, textTransform: 'none' }}
                    >
                      Google Maps
                    </Button>
                  ) : null
                }
              >
                <StoreMapPicker
                  lat={form.lat}
                  lng={form.lng}
                  searchQuery={fullAddress}
                  storeLabel={form.name || form.code}
                  onPick={(la, lo) => {
                    setForm((f) => ({ ...f, lat: la, lng: lo }));
                    setDirty(true);
                  }}
                />
              </SectionCard>

              <SectionCard icon={PersonOutlined} title="Liên hệ & quản lý">
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <FieldLabel>EMAIL CỬA HÀNG</FieldLabel>
                    <TextField
                      value={form.email}
                      onChange={(e) => set('email', e.target.value)}
                      fullWidth size="small"
                      placeholder="hcm01@pnj.com.vn"
                      type="email"
                      InputProps={{ startAdornment: <InputAdornment position="start"><EmailOutlined sx={{ fontSize: 16, color: 'text.disabled' }} /></InputAdornment> }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <FieldLabel>HOTLINE</FieldLabel>
                    <TextField
                      value={form.hotline}
                      onChange={(e) => set('hotline', e.target.value)}
                      fullWidth size="small"
                      placeholder="1800 1234"
                      inputProps={{ style: { fontFamily: 'monospace' } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <FieldLabel>CỬA HÀNG TRƯỞNG</FieldLabel>
                    <TextField
                      value={form.manager_name}
                      onChange={(e) => set('manager_name', e.target.value)}
                      fullWidth size="small"
                      placeholder="Nguyễn Thị A"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <FieldLabel>WEBSITE / LANDING</FieldLabel>
                    <TextField
                      value={form.website}
                      onChange={(e) => set('website', e.target.value)}
                      fullWidth size="small"
                      placeholder="https://pnj.com.vn/cua-hang/hcm01"
                    />
                  </Grid>
                </Grid>
              </SectionCard>

              <SectionCard
                icon={AccessTimeOutlined}
                title="Giờ mở cửa"
                description="Tắt/mở từng ngày · ca sáng + ca chiều · áp nhanh mẫu cho cả tuần."
                action={
                  <Stack direction="row" spacing={1.25} alignItems="center" sx={{ flexShrink: 0, flexWrap: 'nowrap' }}>
                    <Stack direction="row" spacing={0.5} alignItems="center" sx={{ whiteSpace: 'nowrap' }}>
                      <Iconify icon="solar:calendar-linear" width={12} sx={{ color: 'text.disabled' }} />
                      <Typography sx={{ fontSize: 11, fontWeight: 600, color: 'text.secondary', whiteSpace: 'nowrap' }}>
                        {openDays}/7 ngày
                      </Typography>
                    </Stack>
                    <Box sx={{ width: '1px', height: 10, bgcolor: 'divider', flexShrink: 0 }} />
                    <Stack direction="row" spacing={0.5} alignItems="center" sx={{ whiteSpace: 'nowrap' }}>
                      <Iconify icon="solar:clock-circle-linear" width={12} sx={{ color: 'text.disabled' }} />
                      <Typography sx={{ fontSize: 11, fontWeight: 600, color: 'text.secondary', whiteSpace: 'nowrap' }}>
                        {Math.floor(weeklyMinutes / 60)}h{weeklyMinutes % 60 ? ` ${weeklyMinutes % 60}p` : ''}/tuần
                      </Typography>
                    </Stack>
                  </Stack>
                }
              >
                <Stack spacing={1.75}>
                  {/* Templates row */}
                  <Box>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, color: 'text.disabled', textTransform: 'uppercase', mb: 0.75 }}>
                      Áp nhanh mẫu
                    </Typography>
                    <Stack direction="row" flexWrap="wrap" sx={{ gap: 0.75 }}>
                      {HOURS_TEMPLATES.map((t) => (
                        <Tooltip key={t.id} title={t.desc} arrow placement="top">
                          <Chip
                            icon={<Iconify icon={t.icon} width={13} sx={{ ml: 0.5, color: 'text.disabled' }} />}
                            label={t.label}
                            size="small"
                            variant="outlined"
                            clickable
                            onClick={() => applyTemplate(t.id)}
                            sx={{
                              height: 24, fontWeight: 500, fontSize: 11.5, borderRadius: 0.5,
                              bgcolor: 'background.paper',
                              color: t.id === 'clear' ? 'error.main' : 'text.secondary',
                              borderColor: 'divider',
                              '&:hover': {
                                bgcolor: 'grey.50',
                                borderColor: 'text.disabled',
                              },
                            }}
                          />
                        </Tooltip>
                      ))}
                    </Stack>
                  </Box>

                  <Box sx={{ borderTop: 1, borderColor: 'divider' }} />

                  {/* Per-day editor */}
                  <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 0.5, overflow: 'hidden' }}>
                    {form.opening_hours.map((h, idx) => {
                      const disabled = h.closed;
                      const hasMultiSlot = h.slots.length > 1;
                      return (
                        <Box
                          key={h.day}
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: 'auto 72px 1fr auto',
                            alignItems: 'start',
                            gap: 1.25,
                            px: 1.25, py: 1,
                            bgcolor: disabled ? 'grey.50' : 'background.paper',
                            borderTop: idx === 0 ? 0 : 1,
                            borderColor: 'divider',
                          }}
                        >
                          {/* Day label (text-only, no color tile) */}
                          <Box sx={{
                            width: 32, height: 32,
                            display: 'grid', placeItems: 'center',
                          }}>
                            <Typography sx={{
                              fontSize: 12.5, fontWeight: 700, letterSpacing: 0.3,
                              color: disabled ? 'text.disabled' : (WEEKEND.includes(h.day) ? 'text.secondary' : 'text.primary'),
                            }}>
                              {DAYS[h.day]}
                            </Typography>
                          </Box>

                          {/* Toggle */}
                          <FormControlLabel
                            sx={{ m: 0, mt: 0.25, '& .MuiFormControlLabel-label': { fontSize: 11, fontWeight: 500, color: 'text.secondary' } }}
                            control={
                              <Switch
                                size="small"
                                checked={!disabled}
                                onChange={() => toggleDayClosed(h.day)}
                              />
                            }
                            label={disabled ? 'Nghỉ' : 'Mở'}
                          />

                          {/* Slots */}
                          <Box sx={{ minWidth: 0 }}>
                            {disabled ? (
                              <Typography sx={{ fontSize: 11.5, color: 'text.disabled', mt: 0.5 }}>
                                {DAY_FULL[h.day]} — nghỉ cả ngày
                              </Typography>
                            ) : (
                              <Stack spacing={0.5}>
                                {h.slots.map((s, i) => (
                                  <Stack key={i} direction="row" spacing={0.75} alignItems="center">
                                    <TextField
                                      type="time" size="small" sx={{ width: 108, '& input': { fontFamily: 'monospace' } }}
                                      value={s.open}
                                      onChange={(e) => setSlot(h.day, i, 'open', e.target.value)}
                                    />
                                    <Iconify icon="solar:arrow-right-linear" width={13} sx={{ color: 'text.disabled' }} />
                                    <TextField
                                      type="time" size="small" sx={{ width: 108, '& input': { fontFamily: 'monospace' } }}
                                      value={s.close}
                                      onChange={(e) => setSlot(h.day, i, 'close', e.target.value)}
                                    />
                                    {hasMultiSlot && (
                                      <Typography sx={{ fontSize: 10.5, color: 'text.disabled', fontWeight: 500, ml: 0.5 }}>
                                        {i === 0 ? 'Sáng' : i === 1 ? 'Chiều' : `Ca ${i + 1}`}
                                      </Typography>
                                    )}
                                    {hasMultiSlot && (
                                      <Tooltip title="Xoá ca này">
                                        <IconButton size="small" onClick={() => removeSlot(h.day, i)} sx={{ color: 'text.disabled' }}>
                                          <Iconify icon="solar:close-circle-linear" width={14} />
                                        </IconButton>
                                      </Tooltip>
                                    )}
                                  </Stack>
                                ))}
                                {h.slots.length < 3 && (
                                  <Button
                                    size="small"
                                    variant="text"
                                    startIcon={<Iconify icon="solar:add-circle-linear" width={13} />}
                                    onClick={() => addSlot(h.day)}
                                    sx={{ alignSelf: 'flex-start', fontSize: 11, textTransform: 'none', color: 'text.secondary', px: 0.5, '&:hover': { bgcolor: 'transparent', color: 'primary.main' } }}
                                  >
                                    Thêm ca
                                  </Button>
                                )}
                              </Stack>
                            )}
                          </Box>

                          {/* Row actions */}
                          <Stack direction="row" spacing={0.25} alignItems="center" sx={{ mt: 0.25 }}>
                            {idx < DAYS.length - 1 && (
                              <Tooltip title="Sao chép ngày này xuống các ngày sau">
                                <IconButton size="small" onClick={() => copyDayDown(h.day)} sx={{ color: 'text.disabled' }}>
                                  <Iconify icon="solar:arrow-down-linear" width={13} />
                                </IconButton>
                              </Tooltip>
                            )}
                            <Tooltip title="Áp cho cả 7 ngày">
                              <IconButton size="small" onClick={() => applyToAll(h.day)} sx={{ color: 'text.disabled' }}>
                                <Iconify icon="solar:copy-linear" width={13} />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </Box>
                      );
                    })}
                  </Box>
                </Stack>
              </SectionCard>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Stack spacing={2}>
              <SectionCard icon={ToggleOnOutlined} title="Trạng thái">
                <Stack spacing={2}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={form.status === 'active'}
                        onChange={(_, v) => set('status', v ? 'active' : 'inactive')}
                      />
                    }
                    label={form.status === 'active' ? 'Đang mở' : 'Tạm ngưng'}
                  />
                  <FormControlLabel
                    control={<Switch checked={form.accept_store_order} onChange={(_, v) => set('accept_store_order', v)} />}
                    label="Nhận đặt tại cửa hàng"
                    sx={{ '& .MuiFormControlLabel-label': { fontSize: 13 } }}
                  />
                  <Box>
                    <FieldLabel>THỨ TỰ HIỂN THỊ</FieldLabel>
                    <TextField
                      type="number" size="small" sx={{ width: 120 }}
                      value={form.sort}
                      onChange={(e) => set('sort', Number(e.target.value) || 0)}
                    />
                  </Box>
                </Stack>
              </SectionCard>

              <SectionCard icon={HandshakeOutlined} title="Dịch vụ cung cấp">
                <Stack direction="row" spacing={0.75} flexWrap="wrap" sx={{ gap: 0.75 }}>
                  {SERVICES.map((s) => {
                    const active = form.services.includes(s.value);
                    return (
                      <Chip
                        key={s.value}
                        icon={<Iconify icon={s.icon} width={14} sx={{ ml: 0.5 }} />}
                        label={s.label}
                        size="small"
                        color={active ? 'primary' : 'default'}
                        variant={active ? 'filled' : 'outlined'}
                        onClick={() => toggleService(s.value)}
                      />
                    );
                  })}
                </Stack>
              </SectionCard>

              <SectionCard icon={ApartmentOutlined} title="Preview">
                <Stack spacing={1.25}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box sx={{ width: 42, height: 42, borderRadius: 1, display: 'grid', placeItems: 'center', bgcolor: 'primary.lighter', color: 'primary.main' }}>
                      <StorefrontOutlined />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: 13, fontWeight: 700 }} noWrap>{form.name || 'Tên cửa hàng'}</Typography>
                      <Typography sx={{ fontSize: 11, color: 'text.secondary', fontFamily: 'monospace' }} noWrap>
                        {form.code || '—'} · {TYPES.find((t) => t.value === form.type)?.label}
                      </Typography>
                    </Box>
                  </Stack>
                  {fullAddress && (
                    <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>
                      📍 {fullAddress}
                    </Typography>
                  )}
                  <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
                    {form.services.slice(0, 5).map((v) => (
                      <Chip key={v} label={SERVICES.find((s) => s.value === v)?.label ?? v} size="small" sx={{ height: 18, fontSize: 10 }} />
                    ))}
                  </Stack>
                </Stack>
              </SectionCard>
            </Stack>
          </Grid>
        </Grid>
      </Box>
    </FormDrawer>
  );
}
