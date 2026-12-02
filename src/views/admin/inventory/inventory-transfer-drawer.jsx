// src/views/admin/inventory/inventory-transfer-drawer.jsx
// FormDrawer tạo phiếu chuyển kho — pattern 2 cột với visual route card, item card chi tiết,
// preview đầy đủ với icon avatar + stats cards + status alerts.

'use client';

import { useMemo, useState, useEffect } from 'react';

import { alpha } from '@mui/material/styles';
import AddOutlined from '@mui/icons-material/AddOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import CheckOutlined from '@mui/icons-material/CheckOutlined';
import LayersOutlined from '@mui/icons-material/LayersOutlined';
import RemoveOutlined from '@mui/icons-material/RemoveOutlined';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import SyncAltOutlined from '@mui/icons-material/SyncAltOutlined';
import NoteAltOutlined from '@mui/icons-material/NoteAltOutlined';
import SwapHorizOutlined from '@mui/icons-material/SwapHorizOutlined';
import SwapCallsOutlined from '@mui/icons-material/SwapCallsOutlined';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import AddCircleOutlineOutlined from '@mui/icons-material/AddCircleOutlineOutlined';
import {
  Box, Chip, Grid, List, Alert, Stack, Avatar, Button, Divider, Popover,
  Tooltip, TextField, Typography, ButtonBase, IconButton, ListItemText, Autocomplete,
  ListItemButton, InputAdornment,
} from '@mui/material';

import { fNumber } from 'src/utils/format-number';

import { useGetStoreList } from 'src/actions/admin/store';
import { useGetProductList } from 'src/actions/admin/product';
import { UploadField } from 'src/views/admin/_shared/upload-field';
import { SectionCard } from 'src/views/admin/_shared/section-card';
import {
  refreshInventoryList,
  useGetInventoryByStore,
  actionInventoryTransfer,
  refreshInventoryTransfers,
} from 'src/actions/admin/inventory';

import { toast } from 'src/components/snackbar';
import { FormDrawer } from 'src/components/common/form-drawer';

const EMPTY = {
  from_store_id: null,
  to_store_id: null,
  items: [{ sku: '', qty: 1 }],
  note: '',
  attachment: null,
};

// ----- Reusable: Store slot card for route visual -----

function StoreSlot({ store, role, color, onChange, options, disabled }) {
  const picked = !!store;
  const [anchor, setAnchor] = useState(null);
  const [query, setQuery] = useState('');

  const openPopover = (e) => { setAnchor(e.currentTarget); setQuery(''); };
  const closePopover = () => { setAnchor(null); setQuery(''); };
  const pickStore = (opt) => { onChange(opt._id ?? opt.id); closePopover(); };

  const filtered = query.trim()
    ? options.filter((o) => {
        const q = query.trim().toLowerCase();
        return (o.name ?? '').toLowerCase().includes(q) || (o.code ?? '').toLowerCase().includes(q);
      })
    : options;

  return (
    <Box
      sx={{
        flex: 1, p: 2, borderRadius: 1.5,
        border: 1, borderStyle: picked ? 'solid' : 'dashed',
        borderColor: picked ? `${color}.light` : 'grey.200',
        bgcolor: picked ? (theme) => alpha(theme.palette[color].main, 0.04) : 'background.paper',
        transition: 'all .25s cubic-bezier(.4,0,.2,1)',
        position: 'relative', overflow: 'hidden',
        animation: picked ? 'slotPick .35s cubic-bezier(.4,0,.2,1)' : 'none',
        '@keyframes slotPick': {
          from: { opacity: 0.6, transform: 'scale(0.98)' },
          to:   { opacity: 1, transform: 'scale(1)' },
        },
        '&::before': picked ? {
          content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: 2,
          bgcolor: (theme) => alpha(theme.palette[color].main, 0.5),
        } : {},
      }}
    >
      {/* Role label */}
      <Typography
        variant="caption"
        sx={{
          color: picked ? `${color}.dark` : 'text.disabled',
          fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase',
          display: 'block', mb: 1.25,
        }}
      >
        {role}
      </Typography>

      {picked ? (
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Avatar
            variant="rounded"
            sx={{
              width: 44, height: 44,
              bgcolor: `${color}.main`,
              color: 'common.white',
              boxShadow: (theme) => `0 4px 12px ${alpha(theme.palette[color].main, 0.28)}`,
              flexShrink: 0,
            }}
          >
            <StorefrontOutlined sx={{ fontSize: 22 }} />
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 16, fontWeight: 700, lineHeight: 1.2,
                color: `${color}.darker`,
                letterSpacing: '-0.01em',
              }}
              noWrap
            >
              {store.name}
            </Typography>
            {store.code && (
              <Typography variant="caption" color="text.disabled" sx={{ fontFamily: 'monospace', display: 'block', mt: 0.25 }}>
                {store.code}
              </Typography>
            )}
          </Box>
          <Tooltip title="Đổi cửa hàng">
            <IconButton
              size="small"
              onClick={openPopover}
              disabled={disabled}
              sx={{
                border: 1, borderColor: (theme) => alpha(theme.palette[color].main, 0.3),
                color: `${color}.dark`,
                '&:hover': { bgcolor: (theme) => alpha(theme.palette[color].main, 0.08), borderColor: `${color}.main` },
              }}
            >
              <EditOutlined sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Stack>
      ) : (
        <ButtonBase
          onClick={openPopover}
          disabled={disabled}
          sx={(theme) => ({
            width: '100%', py: 1.25, px: 1.5, borderRadius: 1,
            border: `1px dashed ${theme.palette.grey[300]}`,
            color: 'text.disabled',
            display: 'flex', alignItems: 'center', gap: 1,
            transition: 'all .2s',
            '&:hover': { borderColor: theme.palette[color].main, color: theme.palette[color].dark, bgcolor: alpha(theme.palette[color].main, 0.04) },
          })}
        >
          <StorefrontOutlined sx={{ fontSize: 18 }} />
          <Typography variant="body2" sx={{ flex: 1, textAlign: 'left' }}>Chọn cửa hàng...</Typography>
        </ButtonBase>
      )}

      {/* Popover list cửa hàng */}
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={closePopover}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.5,
              width: { xs: 'calc(100vw - 32px)', sm: 360 },
              borderRadius: 1.5,
              boxShadow: '0 8px 32px rgba(145,158,171,.2)',
              overflow: 'hidden',
            },
          },
        }}
      >
        <Box sx={{ p: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'grey.50' }}>
          <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: 0.3, textTransform: 'uppercase', color: 'text.secondary', display: 'block', mb: 1 }}>
            Chọn {role.toLowerCase()}
          </Typography>
          <TextField
            size="small" fullWidth autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tên / mã cửa hàng..."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlined sx={{ fontSize: 16, color: 'text.disabled' }} />
                </InputAdornment>
              ),
            }}
          />
        </Box>
        <List disablePadding sx={{ maxHeight: 360, overflow: 'auto', py: 0.5 }}>
          {filtered.length === 0 ? (
            <Typography variant="caption" color="text.disabled" sx={{ display: 'block', textAlign: 'center', py: 3 }}>
              Không tìm thấy cửa hàng.
            </Typography>
          ) : (
            filtered.map((opt) => {
              const selected = (opt._id ?? opt.id) === (store?._id ?? store?.id);
              return (
                <ListItemButton
                  key={opt._id ?? opt.id}
                  onClick={() => pickStore(opt)}
                  selected={selected}
                  sx={{
                    px: 1.5, py: 1, gap: 1.25,
                    '&.Mui-selected': {
                      bgcolor: (theme) => alpha(theme.palette[color].main, 0.08),
                      '&:hover': { bgcolor: (theme) => alpha(theme.palette[color].main, 0.12) },
                    },
                  }}
                >
                  <Avatar
                    variant="rounded"
                    sx={{
                      width: 32, height: 32, flexShrink: 0,
                      bgcolor: selected ? `${color}.main` : 'grey.100',
                      color: selected ? 'common.white' : 'text.disabled',
                    }}
                  >
                    <StorefrontOutlined sx={{ fontSize: 16 }} />
                  </Avatar>
                  <ListItemText
                    primary={opt.name}
                    secondary={opt.code}
                    primaryTypographyProps={{ fontSize: 13, fontWeight: selected ? 700 : 500, noWrap: true }}
                    secondaryTypographyProps={{ fontSize: 11, fontFamily: 'monospace', color: 'text.disabled' }}
                  />
                  {selected && (
                    <CheckOutlined sx={{ fontSize: 16, color: `${color}.main`, flexShrink: 0 }} />
                  )}
                </ListItemButton>
              );
            })
          )}
        </List>
      </Popover>
    </Box>
  );
}

// ----- Reusable: Item row card with avatar + inline qty controls -----

function TransferItemCard({ item, skuOptions, pickedByOthers, onChange, onRemove, canRemove, disabled, fromStoreName }) {
  const match = item.match;
  const qty = item.qtyNum;
  const hasProblem = item.insufficient || item.notInStock;

  const bump = (delta) => {
    const next = Math.max(1, qty + delta);
    const capped = match ? Math.min(next, match.available) : next;
    onChange({ qty: capped });
  };

  return (
    <Box
      sx={{
        p: 1.5, borderRadius: 1.5,
        border: 1,
        borderColor: hasProblem ? (theme) => alpha(theme.palette.error.main, 0.3) : 'divider',
        bgcolor: hasProblem ? (theme) => alpha(theme.palette.error.main, 0.04) : 'background.paper',
        transition: 'all .2s cubic-bezier(.4,0,.2,1)',
        animation: 'itemSlideIn .3s cubic-bezier(.4,0,.2,1)',
        '@keyframes itemSlideIn': {
          from: { opacity: 0, transform: 'translateX(-8px)' },
          to:   { opacity: 1, transform: 'translateX(0)' },
        },
        '&:hover': {
          borderColor: hasProblem ? 'error.light' : (theme) => alpha(theme.palette.primary.main, 0.3),
          boxShadow: (theme) => `0 2px 8px ${alpha(theme.palette.grey[500], 0.08)}`,
        },
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        <Avatar
          src={match?.thumbnail}
          variant="rounded"
          sx={{ width: 44, height: 44, bgcolor: 'grey.100', border: 1, borderColor: 'divider', flexShrink: 0 }}
        >
          <Inventory2Outlined sx={{ fontSize: 20, color: 'text.disabled' }} />
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Autocomplete
            size="small"
            freeSolo
            disabled={disabled}
            options={skuOptions.filter((o) => !pickedByOthers.includes(o.sku))}
            value={match ?? item.sku}
            getOptionLabel={(o) => (typeof o === 'string' ? o : o?.sku ?? '')}
            isOptionEqualToValue={(a, b) => a?.sku === b?.sku}
            onChange={(_, v) => onChange({ sku: typeof v === 'string' ? v : v?.sku ?? '' })}
            onInputChange={(_, v, reason) => { if (reason === 'input') onChange({ sku: v }); }}
            renderOption={(props, opt) => {
              const { key, ...optProps } = props;
              return (
                <Box
                  component="li"
                  key={key}
                  {...optProps}
                  sx={{ px: 1.5, py: 1.25, gap: 1.25, alignItems: 'center' }}
                >
                  <Avatar
                    src={opt.thumbnail}
                    variant="rounded"
                    sx={{ width: 36, height: 36, bgcolor: 'grey.100', flexShrink: 0, border: 1, borderColor: 'divider' }}
                  >
                    <Inventory2Outlined sx={{ fontSize: 16, color: 'text.disabled' }} />
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontFamily: 'monospace', fontSize: 12.5, fontWeight: 600, lineHeight: 1.3 }} noWrap>
                      {opt.sku}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.3 }} noWrap>
                      {opt.product_name}{opt.variant_label ? ` · ${opt.variant_label}` : ''}
                    </Typography>
                  </Box>
                  <Chip
                    label={`${opt.available}/${opt.qty_on_hand}`}
                    size="small" variant="outlined"
                    color={opt.available === 0 ? 'error' : opt.available <= 3 ? 'warning' : 'success'}
                    sx={{ height: 22, fontSize: 10.5, flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}
                  />
                </Box>
              );
            }}
            renderInput={(p) => (
              <TextField
                {...p}
                placeholder={disabled ? 'Chọn kho xuất trước...' : (fromStoreName ? `Tìm SKU trong ${fromStoreName}...` : 'Gõ hoặc chọn SKU...')}
                sx={{ '& input': { fontFamily: 'monospace', fontSize: 12.5, fontWeight: 600 } }}
              />
            )}
            slotProps={{
              paper: { sx: { minWidth: 460, boxShadow: '0 4px 20px rgba(145,158,171,.15)' } },
              listbox: { sx: { maxHeight: 360, py: 0.5 } },
            }}
            noOptionsText="Không có SKU nào tại kho xuất."
          />

          {match && (
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.75 }}>
              <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }} noWrap>
                {match.product_name}{match.variant_label ? ` · ${match.variant_label}` : ''}
              </Typography>
              <Chip
                icon={<LayersOutlined sx={{ fontSize: 12 }} />}
                label={`Có sẵn ${fNumber(match.available)}`}
                size="small" variant="outlined"
                color={match.available === 0 ? 'error' : match.available <= 3 ? 'warning' : 'success'}
                sx={{ height: 20, fontSize: 10.5 }}
              />
            </Stack>
          )}

          {item.notInStock && (
            <Alert severity="error" variant="outlined" icon={false} sx={{ mt: 0.75, py: 0, fontSize: 11 }}>
              SKU không có tại kho xuất.
            </Alert>
          )}
          {item.insufficient && (
            <Alert severity="error" variant="outlined" icon={false} sx={{ mt: 0.75, py: 0, fontSize: 11 }}>
              Vượt tồn có sẵn (tối đa {fNumber(match.available)}).
            </Alert>
          )}
        </Box>

        {/* Qty stepper */}
        <Stack direction="row" alignItems="center" spacing={0} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
          <IconButton size="small" onClick={() => bump(-1)} disabled={qty <= 1} sx={{ borderRadius: 0 }}>
            <RemoveOutlined sx={{ fontSize: 14 }} />
          </IconButton>
          <TextField
            size="small" type="number"
            value={item.qty}
            onChange={(e) => onChange({ qty: e.target.value })}
            sx={{
              width: 56,
              '& fieldset': { border: 'none' },
              '& input': { textAlign: 'center', fontWeight: 600, fontSize: 13, p: 0.5, fontVariantNumeric: 'tabular-nums' },
              '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': { display: 'none' },
            }}
            inputProps={{ min: 1, max: match?.available }}
          />
          <IconButton size="small" onClick={() => bump(1)} disabled={match ? qty >= match.available : false} sx={{ borderRadius: 0 }}>
            <AddOutlined sx={{ fontSize: 14 }} />
          </IconButton>
        </Stack>

        {match && (
          <Tooltip title={`Lấy tối đa (${match.available})`}>
            <span>
              <IconButton size="small" onClick={() => onChange({ qty: match.available })} disabled={qty === match.available}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main' }}>MAX</Typography>
              </IconButton>
            </span>
          </Tooltip>
        )}

        <IconButton
          size="small"
          disabled={!canRemove}
          onClick={onRemove}
          sx={{ color: 'error.main' }}
        >
          <DeleteOutlineOutlined sx={{ fontSize: 18 }} />
        </IconButton>
      </Stack>
    </Box>
  );
}

// ----- Main drawer -----

export function InventoryTransferDrawer({ open, onClose }) {
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);

  const { searchResults: storeOpts = [] } = useGetStoreList({ perPage: 200 });
  const { searchResults: productOpts = [] } = useGetProductList({ perPage: 500 });
  const { searchResults: fromStoreStock = [] } = useGetInventoryByStore(form.from_store_id, { perPage: 1000 });

  useEffect(() => {
    if (open) setForm(EMPTY);
  }, [open]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setItem = (i, patch) =>
    setForm((f) => ({ ...f, items: f.items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)) }));
  const addItem = () => setForm((f) => ({ ...f, items: [...f.items, { sku: '', qty: 1 }] }));
  const removeItem = (i) => setForm((f) => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));
  const swapStores = () => setForm((f) => ({ ...f, from_store_id: f.to_store_id, to_store_id: f.from_store_id }));

  const fromStore = storeOpts.find((o) => (o._id ?? o.id) === form.from_store_id);
  const toStore = storeOpts.find((o) => (o._id ?? o.id) === form.to_store_id);

  const skuOptions = useMemo(() => {
    if (!form.from_store_id) return [];
    const map = new Map();
    fromStoreStock.forEach((r) => {
      const p = productOpts.find((pp) => pp._id === r.product_id || (pp.variants ?? []).some((v) => v.sku === r.sku));
      map.set(r.sku, {
        sku: r.sku,
        available: r.available ?? 0,
        qty_on_hand: r.qty_on_hand ?? 0,
        variant_label: r.variant_label,
        product_name: r.product_name,
        thumbnail: p?.primary_image_url,
      });
    });
    return Array.from(map.values()).sort((a, b) => b.available - a.available);
  }, [form.from_store_id, fromStoreStock, productOpts]);

  const itemsWithMeta = useMemo(() => form.items.map((it) => {
    const match = skuOptions.find((o) => o.sku === it.sku);
    const qty = Number(it.qty) || 0;
    return {
      ...it,
      match,
      qtyNum: qty,
      insufficient: !!(match && qty > match.available),
      notInStock: !!(form.from_store_id && it.sku && !match),
    };
  }), [form.items, form.from_store_id, skuOptions]);

  const sameStore = form.from_store_id && form.to_store_id && form.from_store_id === form.to_store_id;
  const totalQty = itemsWithMeta.reduce((s, it) => s + it.qtyNum, 0);
  const totalSku = itemsWithMeta.filter((it) => it.sku && it.qtyNum > 0).length;
  const hasInsufficient = itemsWithMeta.some((it) => it.insufficient);
  const hasNotInStock = itemsWithMeta.some((it) => it.notInStock);
  const bothStoresPicked = !!fromStore && !!toStore && !sameStore;

  const canSubmit =
    bothStoresPicked &&
    !hasInsufficient &&
    form.items.length > 0 &&
    form.items.every((it) => it.sku.trim() && Number(it.qty) > 0);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await actionInventoryTransfer({
        from_store_id: form.from_store_id,
        to_store_id: form.to_store_id,
        items: form.items.map((it) => ({ sku: it.sku.trim(), qty: Number(it.qty) })),
        note: form.note,
        attachment_file_id: typeof form.attachment === 'string' ? form.attachment : null,
      });
      toast.success(`Đã tạo phiếu chuyển ${totalSku} SKU · ${totalQty} SP`);
      refreshInventoryList();
      refreshInventoryTransfers();
      onClose?.();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Lỗi khi tạo phiếu chuyển');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormDrawer
      open={!!open}
      onClose={onClose}
      width="min(1280px, 100vw)"
      title="Tạo phiếu chuyển kho"
      subtitle="Chuyển SKU giữa 2 cửa hàng — sinh 2 movement ở cả 2 phía + 1 bản ghi phiếu chuyển."
      footer={
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ width: '100%' }}>
          <Box sx={{ flex: 1 }}>
            {bothStoresPicked && totalSku > 0 && (
              <Stack direction="row" spacing={0.5} alignItems="center">
                <LocalShippingOutlined sx={{ fontSize: 16, color: hasInsufficient ? 'error.main' : 'success.main' }} />
                <Typography variant="caption" color={hasInsufficient ? 'error.main' : 'text.secondary'}>
                  <b>{fNumber(totalSku)}</b> SKU · <b>{fNumber(totalQty)}</b> SP từ <b>{fromStore.name}</b> → <b>{toStore.name}</b>
                </Typography>
              </Stack>
            )}
          </Box>
          <Button onClick={onClose} color="inherit" startIcon={<CloseOutlined sx={{ fontSize: 16 }} />}>
            Huỷ
          </Button>
          <Button
            variant="contained"
            color="primary"
            disabled={!canSubmit || submitting}
            startIcon={<LocalShippingOutlined sx={{ fontSize: 16 }} />}
            onClick={handleSubmit}
          >
            Tạo phiếu chuyển
          </Button>
        </Stack>
      }
    >
      <Box sx={{ bgcolor: 'grey.50', mx: -3, my: -2.5, px: { xs: 2, md: 3 }, py: { xs: 2, md: 2.5 }, minHeight: '100%' }}>
        <Grid container spacing={2}>
          {/* ============ LEFT (md=7) ============ */}
          <Grid size={{ xs: 12, md: 7 }}>
            <Stack spacing={2}>
              {/* Route card với 2 store slot + swap button */}
              <SectionCard
                icon={SwapCallsOutlined}
                title="Tuyến vận chuyển"
                description="Chọn kho xuất và kho nhận. Hệ thống sẽ sinh 2 movement + 1 bản ghi phiếu chuyển."
                action={
                  <Tooltip title="Hoán đổi kho xuất / nhận">
                    <span>
                      <IconButton
                        size="small"
                        onClick={swapStores}
                        disabled={!form.from_store_id || !form.to_store_id}
                        sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}
                      >
                        <SwapHorizOutlined sx={{ fontSize: 18 }} />
                      </IconButton>
                    </span>
                  </Tooltip>
                }
              >
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="stretch">
                  <StoreSlot
                    store={fromStore}
                    role="Kho xuất"
                    color="error"
                    options={storeOpts}
                    onChange={(id) => set('from_store_id', id)}
                  />

                  {/* Animated truck arrow */}
                  <Box
                    sx={{
                      display: 'flex', flexDirection: { xs: 'row', sm: 'column' }, alignItems: 'center', justifyContent: 'center',
                      minWidth: 64, py: { xs: 1, sm: 0 }, position: 'relative',
                    }}
                  >
                    {/* No divider line — truck icon is the only visual connector */}
                    <Avatar
                      sx={{
                        width: 40, height: 40,
                        bgcolor: bothStoresPicked ? 'primary.lighter' : 'grey.100',
                        color: bothStoresPicked ? 'primary.dark' : 'text.disabled',
                        transition: 'all .25s ease',
                        zIndex: 1,
                        animation: bothStoresPicked ? 'truckMove 2.4s ease-in-out infinite' : 'none',
                        '@keyframes truckMove': {
                          '0%,100%': { transform: 'translateX(-3px)' },
                          '50%':     { transform: 'translateX(3px)' },
                        },
                      }}
                    >
                      <LocalShippingOutlined sx={{ fontSize: 20 }} />
                    </Avatar>
                  </Box>

                  <StoreSlot
                    store={toStore}
                    role="Kho nhận"
                    color="success"
                    options={storeOpts.filter((o) => (o._id ?? o.id) !== form.from_store_id)}
                    onChange={(id) => set('to_store_id', id)}
                  />
                </Stack>

                {sameStore && (
                  <Alert severity="warning" sx={{ mt: 2 }} icon={<WarningAmberOutlined sx={{ fontSize: 18 }} />}>
                    Kho xuất và kho nhận phải khác nhau. Hãy chọn 2 cửa hàng riêng biệt.
                  </Alert>
                )}
              </SectionCard>

              {/* Items card */}
              <SectionCard
                icon={Inventory2Outlined}
                title={`SKU chuyển · ${form.items.length}`}
                description={form.from_store_id ? `Chỉ hiện SKU có tồn tại ${fromStore?.name ?? 'kho xuất'}. Nút ± để chỉnh nhanh.` : 'Chọn kho xuất ở trên để bắt đầu thêm SKU.'}
                action={
                  <Button
                    size="small"
                    variant="outlined"
                    color="primary"
                    startIcon={<AddCircleOutlineOutlined sx={{ fontSize: 16 }} />}
                    onClick={addItem}
                    disabled={!form.from_store_id}
                  >
                    Thêm dòng
                  </Button>
                }
              >
                {!form.from_store_id ? (
                  <Box
                    sx={{
                      py: 5, px: 3, textAlign: 'center',
                      borderRadius: 1.5,
                      border: '1px dashed',
                      borderColor: 'grey.200',
                      bgcolor: (theme) => alpha(theme.palette.grey[500], 0.02),
                    }}
                  >
                    <Avatar variant="rounded" sx={{ width: 56, height: 56, bgcolor: 'grey.100', mx: 'auto', mb: 1.5 }}>
                      <Inventory2Outlined sx={{ fontSize: 28, color: 'text.disabled' }} />
                    </Avatar>
                    <Typography sx={{ fontWeight: 600, mb: 0.5 }}>Chưa thể chọn SKU</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Hãy chọn <b>Kho xuất</b> ở card &ldquo;Tuyến vận chuyển&rdquo; để xem danh sách SKU có tồn.
                    </Typography>
                  </Box>
                ) : (
                  <Stack spacing={1}>
                    {itemsWithMeta.map((it, i) => (
                      <TransferItemCard
                        key={i}
                        item={it}
                        skuOptions={skuOptions}
                        pickedByOthers={form.items.filter((_, idx) => idx !== i).map((o) => o.sku).filter(Boolean)}
                        onChange={(patch) => setItem(i, patch)}
                        onRemove={() => removeItem(i)}
                        canRemove={form.items.length > 1}
                        disabled={!form.from_store_id}
                        fromStoreName={fromStore?.name}
                      />
                    ))}
                  </Stack>
                )}
              </SectionCard>

              <SectionCard icon={NoteAltOutlined} title="Ghi chú & chứng từ" description="Tuỳ chọn — ghi lại lý do chuyển và đính kèm phiếu nếu có.">
                <Stack spacing={2}>
                  <TextField
                    label="Ghi chú phiếu chuyển" fullWidth size="small" multiline rows={2}
                    value={form.note}
                    onChange={(e) => set('note', e.target.value)}
                    placeholder="Vd: Chuyển bổ sung tồn đợt Tết. Kho Q.1 đang hết hàng."
                  />
                  <UploadField
                    label="CHỨNG TỪ (phiếu chuyển · tuỳ chọn)"
                    value={form.attachment}
                    onChange={(v) => set('attachment', v)}
                    accept={{ 'image/*': [], 'application/pdf': [] }}
                  />
                </Stack>
              </SectionCard>
            </Stack>
          </Grid>

          {/* ============ RIGHT (md=5) — Preview ============ */}
          <Grid size={{ xs: 12, md: 5 }}>
            <Box sx={{ position: { md: 'sticky' }, top: { md: 16 } }}>
              <Stack spacing={2}>
                <SectionCard icon={SyncAltOutlined} title="Tóm tắt phiếu chuyển" description="Cập nhật realtime khi bạn chỉnh form.">
                  {!bothStoresPicked ? (
                    <Stack alignItems="center" spacing={1} sx={{ py: 3 }}>
                      <LocalShippingOutlined sx={{ fontSize: 40, color: 'grey.300' }} />
                      <Typography variant="caption" color="text.disabled" sx={{ textAlign: 'center' }}>
                        Chọn kho xuất & kho nhận để xem tóm tắt phiếu chuyển.
                      </Typography>
                    </Stack>
                  ) : (
                    <Stack spacing={1.5}>
                      {/* Route mini */}
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Chip
                          icon={<StorefrontOutlined sx={{ fontSize: 14 }} />}
                          label={fromStore.name}
                          size="small" variant="outlined" color="error"
                          sx={{ flex: 1, justifyContent: 'flex-start' }}
                        />
                        <LocalShippingOutlined sx={{ fontSize: 18, color: 'primary.main' }} />
                        <Chip
                          icon={<StorefrontOutlined sx={{ fontSize: 14 }} />}
                          label={toStore.name}
                          size="small" variant="outlined" color="success"
                          sx={{ flex: 1, justifyContent: 'flex-start' }}
                        />
                      </Stack>

                      <Divider />

                      {/* Stat cards */}
                      <Stack direction="row" spacing={1}>
                        <StatBox Icon={Inventory2Outlined} label="SKU" value={totalSku} color="info" />
                        <StatBox Icon={LayersOutlined} label="Tổng SP" value={totalQty} color="primary" />
                        <StatBox Icon={SyncAltOutlined} label="Movement" value={totalSku * 2} color="warning" />
                      </Stack>

                      {/* Alerts */}
                      {hasInsufficient && (
                        <Alert severity="error" icon={<WarningAmberOutlined sx={{ fontSize: 18 }} />}>
                          Có SKU vượt tồn có sẵn — giảm số lượng trước khi tạo phiếu.
                        </Alert>
                      )}
                      {hasNotInStock && !hasInsufficient && (
                        <Alert severity="warning" icon={<WarningAmberOutlined sx={{ fontSize: 18 }} />}>
                          Có SKU không tồn tại ở kho xuất — kiểm tra lại.
                        </Alert>
                      )}
                      {!hasInsufficient && !hasNotInStock && totalSku > 0 && (
                        <Alert severity="success" icon={<CheckCircleOutlined sx={{ fontSize: 18 }} />}>
                          Phiếu hợp lệ — sẵn sàng tạo.
                        </Alert>
                      )}
                      {totalSku === 0 && (
                        <Alert severity="info">Chưa có SKU nào được chọn.</Alert>
                      )}
                    </Stack>
                  )}
                </SectionCard>

                {/* Quick add SKU chips */}
                {form.from_store_id && skuOptions.length > 0 && (
                  <SectionCard
                    icon={LayersOutlined}
                    title={`SKU gợi ý · ${skuOptions.length}`}
                    description="Click để thêm nhanh vào phiếu."
                  >
                    <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
                      {skuOptions.slice(0, 18).map((o) => {
                        const alreadyPicked = form.items.some((it) => it.sku === o.sku);
                        return (
                          <Chip
                            key={o.sku}
                            icon={alreadyPicked ? <CheckCircleOutlined sx={{ fontSize: 12 }} /> : null}
                            label={
                              <Box component="span">
                                <Box component="span" sx={{ fontFamily: 'monospace' }}>{o.sku}</Box>
                                <Box component="span" sx={{ ml: 0.5, color: 'text.disabled' }}>· {o.available}</Box>
                              </Box>
                            }
                            size="small"
                            clickable
                            variant={alreadyPicked ? 'filled' : 'outlined'}
                            color={alreadyPicked ? 'primary' : o.available <= 3 ? 'warning' : 'default'}
                            onClick={() => {
                              if (alreadyPicked) return;
                              const emptyIdx = form.items.findIndex((it) => !it.sku);
                              if (emptyIdx >= 0) setItem(emptyIdx, { sku: o.sku, qty: 1 });
                              else setForm((f) => ({ ...f, items: [...f.items, { sku: o.sku, qty: 1 }] }));
                            }}
                            sx={{ fontSize: 11 }}
                          />
                        );
                      })}
                    </Stack>
                  </SectionCard>
                )}
              </Stack>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </FormDrawer>
  );
}

// ----- Small stat tile for preview -----

function StatBox({ Icon, label, value, color }) {
  return (
    <Box
      sx={{
        flex: 1, p: 1.25, borderRadius: 1.5,
        border: 1, borderColor: 'divider',
        bgcolor: 'background.paper',
        textAlign: 'center',
        transition: 'all .2s ease',
        animation: 'statFadeIn .35s ease-out',
        '@keyframes statFadeIn': {
          from: { opacity: 0, transform: 'translateY(4px)' },
          to:   { opacity: 1, transform: 'translateY(0)' },
        },
        '&:hover': {
          borderColor: (theme) => alpha(theme.palette[color].main, 0.3),
          boxShadow: (theme) => `0 2px 8px ${alpha(theme.palette[color].main, 0.08)}`,
        },
      }}
    >
      <Avatar sx={{ width: 28, height: 28, bgcolor: `${color}.lighter`, color: `${color}.dark`, mx: 'auto', mb: 0.5 }}>
        <Icon sx={{ fontSize: 16 }} />
      </Avatar>
      <Typography sx={{ fontSize: 18, fontWeight: 700, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
        {fNumber(value)}
      </Typography>
      <Typography variant="caption" color="text.disabled" sx={{ fontSize: 10.5 }}>{label}</Typography>
    </Box>
  );
}
