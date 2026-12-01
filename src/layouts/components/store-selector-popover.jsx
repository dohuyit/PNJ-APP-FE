// src/layouts/components/store-selector-popover.jsx
// Selector cửa hàng ở header admin. Tự ẩn nếu user không có quyền store.switch hoặc không có store nào.

'use client';

import { useMemo, useState } from 'react';
import { usePopover } from 'minimal-shared/hooks';

import {
  Box, ButtonBase, Chip, Divider, InputAdornment, Stack, TextField, Typography,
} from '@mui/material';

import { Iconify } from 'src/components/iconify';
import { CustomPopover } from 'src/components/custom-popover';
import { usePermission } from 'src/auth/pnj/use-auth-context';
import { useCurrentStore, ALL_STORES } from 'src/contexts/current-store';
import { m, AnimatePresence, fadeIn, staggerContainer } from 'src/views/admin/_shared/motion';

const STATUS_COLOR = {
  active:   { bg: '#059669', label: 'Hoạt động' },
  inactive: { bg: '#94A3B8', label: 'Tạm dừng' },
  closed:   { bg: '#DC2626', label: 'Đã đóng' },
};

function StoreRow({ store, selected, onPick }) {
  const status = STATUS_COLOR[store.status] ?? STATUS_COLOR.inactive;
  return (
    <m.div variants={fadeIn} whileHover={{ x: 2 }} transition={{ type: 'spring', stiffness: 400, damping: 30 }}>
      <ButtonBase
        onClick={onPick}
        sx={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'auto 1fr auto',
          alignItems: 'center',
          gap: 1,
          px: 1.25, py: 0.875,
          position: 'relative',
          bgcolor: selected ? 'primary.lighter' : 'transparent',
          transition: 'background-color .15s',
          '&::before': {
            content: '""',
            position: 'absolute', left: 0, top: 4, bottom: 4,
            width: 3, borderRadius: 2,
            bgcolor: selected ? 'primary.main' : 'transparent',
            transition: 'background-color .2s',
          },
          '&:hover': { bgcolor: selected ? 'primary.lighter' : 'grey.50' },
          '&:hover::before': { bgcolor: selected ? 'primary.main' : 'grey.300' },
          textAlign: 'left',
        }}
      >
        <m.div
          animate={selected ? { scale: [1, 1.08, 1] } : { scale: 1 }}
          transition={{ duration: 0.4 }}
          style={{
            width: 28, height: 28, borderRadius: 8,
            background: selected
              ? 'linear-gradient(135deg, #FDF5E6, #F0D9A8)'
              : '#F4F6F8',
            color: selected ? '#8C6128' : '#637381',
            display: 'grid', placeItems: 'center',
            boxShadow: selected ? 'inset 0 -1px 0 rgba(140,97,40,0.1)' : 'none',
          }}
        >
          <Iconify icon={selected ? 'solar:shop-2-bold-duotone' : 'solar:shop-2-linear'} width={14} />
        </m.div>

        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <Typography sx={{ fontSize: 10, fontFamily: 'monospace', color: selected ? 'primary.dark' : 'text.disabled', fontWeight: 700, flexShrink: 0 }}>
              {store.code}
            </Typography>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: 'text.primary' }} noWrap>
              {store.name}
            </Typography>
          </Stack>
          <Typography sx={{ fontSize: 10.5, color: 'text.disabled' }} noWrap>
            {store.district} · {store.phone}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box sx={{
            width: 7, height: 7, borderRadius: '50%',
            bgcolor: status.bg,
            boxShadow: `0 0 0 2px ${status.bg}26`,
          }} />
          <AnimatePresence>
            {selected && (
              <m.div
                initial={{ scale: 0, rotate: -90, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                style={{ display: 'grid', placeItems: 'center' }}
              >
                <Iconify icon="solar:check-circle-bold" width={15} sx={{ color: 'primary.main' }} />
              </m.div>
            )}
          </AnimatePresence>
        </Box>
      </ButtonBase>
    </m.div>
  );
}

export function StoreSelectorPopover({ sx }) {
  const { has } = usePermission();
  const { currentStore, availableStores, isAllStores, canViewAll, setCurrentStoreId } = useCurrentStore();
  const popover = usePopover();
  const [search, setSearch] = useState('');

  const canSwitch = has('store.switch') || canViewAll;
  if (!canSwitch || !availableStores?.length) return null;

  const groupedByProvince = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? availableStores.filter((s) =>
          s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q) || s.district?.toLowerCase().includes(q)
        )
      : availableStores;
    const map = new Map();
    filtered.forEach((s) => {
      const key = s.province ?? 'Khác';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(s);
    });
    return Array.from(map.entries()).map(([province, stores]) => ({ province, stores }));
  }, [availableStores, search]);

  const pick = (id) => {
    setCurrentStoreId(id);
    popover.onClose();
    setSearch('');
  };

  const activeStatus = isAllStores ? 'active' : (currentStore?.status ?? 'inactive');
  const activeDot = STATUS_COLOR[activeStatus] ?? STATUS_COLOR.inactive;

  return (
    <>
      <m.div
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.98 }}
        style={{ display: 'inline-flex' }}
      >
        <ButtonBase
          onClick={popover.onOpen}
          disableRipple
          sx={[{
            position: 'relative',
            height: 40,
            pl: 0.75, pr: { xs: 0.75, sm: 1.25 },
            py: 0.5,
            borderRadius: 1.25,
            display: 'inline-flex', alignItems: 'center', gap: 1,
            minWidth: { xs: 'auto', sm: 220 },
            // Gradient border via mask — trông premium hơn 1px solid.
            bgcolor: popover.open ? 'common.white' : 'background.paper',
            border: 1,
            borderColor: popover.open ? 'primary.main' : 'divider',
            boxShadow: popover.open
              ? '0 4px 14px rgba(140,97,40,0.14), inset 0 0 0 1px rgba(140,97,40,0.08)'
              : '0 1px 2px rgba(145,158,171,0.08)',
            transition: 'border-color .2s, box-shadow .25s ease, background-color .2s',
            '&:hover': {
              borderColor: 'primary.light',
              boxShadow: '0 4px 12px rgba(140,97,40,0.1)',
              bgcolor: 'common.white',
            },
            '&::before': popover.open ? {
              content: '""',
              position: 'absolute', inset: -2,
              borderRadius: 'inherit',
              background: 'linear-gradient(135deg, rgba(140,97,40,0.25), rgba(140,97,40,0))',
              zIndex: -1,
              filter: 'blur(6px)',
            } : undefined,
          }, ...(Array.isArray(sx) ? sx : [sx])]}
        >
          <Box sx={{ position: 'relative', flexShrink: 0 }}>
            <m.div
              animate={popover.open ? { rotate: [0, -6, 6, 0] } : { rotate: 0 }}
              transition={{ duration: 0.5 }}
              style={{
                width: 30, height: 30, borderRadius: 8,
                display: 'grid', placeItems: 'center',
                background: isAllStores
                  ? 'linear-gradient(135deg, #FFF4D6, #FFE7A8)'
                  : 'linear-gradient(135deg, #FDF5E6, #F7E0B9)',
                color: isAllStores ? '#B76E00' : '#8C6128',
                boxShadow: 'inset 0 -1px 0 rgba(140,97,40,0.08)',
              }}
            >
              <Iconify icon={isAllStores ? 'solar:global-bold-duotone' : 'solar:shop-2-bold-duotone'} width={17} />
            </m.div>
            {/* Live status dot */}
            <m.span
              animate={{ scale: [1, 1.35, 1], opacity: [0.9, 0.5, 0.9] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                position: 'absolute', bottom: -1, right: -1,
                width: 10, height: 10, borderRadius: '50%',
                background: activeDot.bg,
                border: '2px solid #fff',
              }}
            />
          </Box>

          <Box sx={{ textAlign: 'left', minWidth: 0, flex: 1, display: { xs: 'none', sm: 'block' } }}>
            <Stack direction="row" spacing={0.5} alignItems="center" sx={{ lineHeight: 1 }}>
              <Typography sx={{ fontSize: 9, color: 'text.disabled', letterSpacing: 0.6, textTransform: 'uppercase', fontWeight: 700 }}>
                Chi nhánh
              </Typography>
              {!isAllStores && currentStore?.code && (
                <Chip
                  label={currentStore.code}
                  size="small"
                  sx={{
                    height: 13, fontSize: 9, fontWeight: 700, fontFamily: 'monospace',
                    bgcolor: 'primary.lighter', color: 'primary.dark',
                    border: 'none',
                    '& .MuiChip-label': { px: 0.5 },
                  }}
                />
              )}
            </Stack>
            <AnimatePresence mode="wait">
              <m.div
                key={isAllStores ? 'all' : currentStore?.id}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.2 }}
              >
                <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: 'text.primary', lineHeight: 1.25, mt: 0.1 }} noWrap>
                  {isAllStores ? 'Tất cả cửa hàng' : (currentStore?.name ?? '—')}
                </Typography>
              </m.div>
            </AnimatePresence>
          </Box>

          <m.div
            animate={{ rotate: popover.open ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            style={{ display: 'grid', placeItems: 'center' }}
          >
            <Iconify
              icon="solar:alt-arrow-down-bold"
              width={13}
              sx={{ color: popover.open ? 'primary.main' : 'text.disabled' }}
            />
          </m.div>
        </ButtonBase>
      </m.div>

      <CustomPopover
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={() => { popover.onClose(); setSearch(''); }}
        slotProps={{
          arrow: { placement: 'top-left' },
          paper: {
            sx: {
              mt: 0.75,
              width: { xs: 'calc(100vw - 24px)', sm: 360 },
              maxWidth: 360,
              overflow: 'hidden',
              border: 1, borderColor: 'divider',
              borderRadius: 1.5,
              boxShadow: '0 20px 48px -12px rgba(26,20,19,0.18), 0 4px 10px rgba(26,20,19,0.06)',
            },
          },
        }}
      >
        {/* Header with gradient strip */}
        <Box sx={{
          position: 'relative',
          px: 1.75, pt: 1.5, pb: 1.25,
          background: 'linear-gradient(135deg, #FDF5E6 0%, #FFFFFF 70%)',
          borderBottom: 1, borderColor: 'divider',
        }}>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.25 }}>
            <m.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              style={{
                width: 28, height: 28, borderRadius: 8,
                background: 'linear-gradient(135deg, #8C6128, #B76E00)',
                color: '#fff',
                display: 'grid', placeItems: 'center',
                boxShadow: '0 4px 10px rgba(140,97,40,0.3)',
              }}
            >
              <Iconify icon="solar:shop-2-bold-duotone" width={15} />
            </m.div>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: 'text.primary', letterSpacing: 0.3, textTransform: 'uppercase', lineHeight: 1.2 }}>
                Chọn chi nhánh
              </Typography>
              <Typography sx={{ fontSize: 10.5, color: 'text.secondary', lineHeight: 1.2 }}>
                Chuyển ngữ cảnh làm việc giữa các cửa hàng
              </Typography>
            </Box>
            <Chip
              label={availableStores.length}
              size="small"
              sx={{
                height: 20, fontSize: 10.5, fontWeight: 800,
                bgcolor: 'common.white', color: 'primary.dark',
                border: 1, borderColor: 'primary.light',
                '& .MuiChip-label': { px: 0.75 },
              }}
            />
          </Stack>

          <TextField
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            size="small" fullWidth
            autoFocus
            placeholder="Tìm theo mã, tên, quận…"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Iconify icon="solar:magnifer-linear" width={14} sx={{ color: 'text.disabled' }} />
                </InputAdornment>
              ),
              sx: {
                fontSize: 12.5, bgcolor: 'common.white',
                '& fieldset': { borderColor: 'divider' },
                '&:hover fieldset': { borderColor: 'primary.light !important' },
                '&.Mui-focused fieldset': { borderColor: 'primary.main !important', borderWidth: 1 },
              },
            }}
          />
        </Box>

        <Divider />

        <Box sx={{ maxHeight: 420, overflowY: 'auto', py: 0.5 }}>
          {canViewAll && (
            <>
              <StoreRow
                store={{
                  code: '🌐', name: 'Tất cả cửa hàng',
                  district: 'Dữ liệu tổng hợp cross-store', phone: '',
                  status: 'active',
                }}
                selected={isAllStores}
                onPick={() => pick(ALL_STORES)}
              />
              <Divider sx={{ my: 0.5 }} />
            </>
          )}

          <AnimatePresence initial={false}>
            {groupedByProvince.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4, color: 'text.disabled' }}>
                <Iconify icon="solar:magnifer-linear" width={22} sx={{ mb: 0.5 }} />
                <Typography sx={{ fontSize: 11.5 }}>Không có cửa hàng nào khớp</Typography>
              </Box>
            ) : (
              <m.div variants={staggerContainer(0.03, 0)} initial="hidden" animate="show">
                {groupedByProvince.map(({ province, stores }) => (
                  <Box key={province} sx={{ mb: 0.5 }}>
                    <Stack
                      direction="row" alignItems="center" spacing={0.75}
                      sx={{ px: 1.5, py: 0.5, bgcolor: 'grey.50' }}
                    >
                      <Iconify icon="solar:map-point-linear" width={11} sx={{ color: 'text.disabled' }} />
                      <Typography sx={{ fontSize: 10, fontWeight: 700, color: 'text.disabled', letterSpacing: 0.3, textTransform: 'uppercase' }}>
                        {province}
                      </Typography>
                      <Typography sx={{ fontSize: 10, color: 'text.disabled', ml: 'auto' }}>
                        {stores.length}
                      </Typography>
                    </Stack>
                    {stores.map((s) => (
                      <StoreRow
                        key={s.id}
                        store={s}
                        selected={!isAllStores && currentStore?.id === s.id}
                        onPick={() => pick(s.id)}
                      />
                    ))}
                  </Box>
                ))}
              </m.div>
            )}
          </AnimatePresence>
        </Box>

        <Divider />

        <Box sx={{ px: 1.5, py: 1, bgcolor: 'grey.50' }}>
          <Typography sx={{ fontSize: 10.5, color: 'text.disabled', lineHeight: 1.4 }}>
            {isAllStores
              ? 'Đang xem dữ liệu tất cả cửa hàng có quyền truy cập.'
              : `Đang xem riêng cửa hàng ${currentStore?.name ?? ''}.`}
          </Typography>
        </Box>
      </CustomPopover>
    </>
  );
}
