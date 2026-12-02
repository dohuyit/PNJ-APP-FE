// src/views/admin/inventory/inventory-adjust-drawer.jsx
// FormDrawer điều chỉnh tồn kho — pattern giống brand/collection: 2 cột, section cards,
// smart type toggle, quick-qty, preview trước/sau, validation realtime.

'use client';

import { useMemo, useState, useEffect } from 'react';

import { alpha } from '@mui/material/styles';
import TuneOutlined from '@mui/icons-material/TuneOutlined';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import CheckOutlined from '@mui/icons-material/CheckOutlined';
import NoteAltOutlined from '@mui/icons-material/NoteAltOutlined';
import CallMadeOutlined from '@mui/icons-material/CallMadeOutlined';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import ArrowForwardOutlined from '@mui/icons-material/ArrowForwardOutlined';
import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined';
import CallReceivedOutlined from '@mui/icons-material/CallReceivedOutlined';
import {
  Box, Chip, Grid, Alert, Stack, Avatar, Button, Divider, MenuItem,
  TextField, ButtonBase, Typography, Autocomplete,
} from '@mui/material';

import { fNumber } from 'src/utils/format-number';

import { useGetStoreList } from 'src/actions/admin/store';
import { useGetProductList } from 'src/actions/admin/product';
import { UploadField } from 'src/views/admin/_shared/upload-field';
import { FieldLabel, SectionCard } from 'src/views/admin/_shared/section-card';
import {
  useGetInventoryList,
  useGetInventoryBySku,
  refreshInventoryList,
  CONST_MOVEMENT_REASON,
  actionInventoryMovement,
  refreshInventoryMovements,
} from 'src/actions/admin/inventory';

import { toast } from 'src/components/snackbar';
import { FormDrawer } from 'src/components/common/form-drawer';

// Types with icons + colors
const TYPES = [
  { id: 'in',     label: 'Nhập kho',   Icon: CallReceivedOutlined, color: 'success', description: 'Tăng tồn, dương', signHint: '+' },
  { id: 'out',    label: 'Xuất kho',   Icon: CallMadeOutlined,     color: 'error',   description: 'Giảm tồn, âm',     signHint: '-' },
  { id: 'adjust', label: 'Điều chỉnh', Icon: TuneOutlined,         color: 'warning', description: 'Kiểm kê, ± tuỳ',   signHint: '±' },
];

// Reasons filtered by type
const REASONS_BY_TYPE = {
  in:     ['purchase', 'return_customer', 'transfer_in'],
  out:    ['order', 'damage', 'transfer_out'],
  adjust: ['stock_count', 'manual'],
};

const EMPTY = {
  type: 'adjust',
  store_id: null,
  sku: '',
  qty: 0,
  reason: 'manual',
  note: '',
  attachment: null,
};

// Quick-qty presets
const QUICK_QTYS = {
  in:     [1, 5, 10, 50, 100],
  out:    [1, 5, 10, 50, 100],
  adjust: [1, 2, 3, -1, -2, -3],
};

// Select card theo pattern zeno-crm-fe/workflow — ButtonBase + checkmark badge + lift + colored shadow
function TypeSelectCard({ Icon, label, description, active, color, onClick }) {
  return (
    <ButtonBase
      onClick={onClick}
      sx={(theme) => ({
        width: '100%', p: 2, pt: 2.5, borderRadius: 2,
        display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left',
        gap: 1, bgcolor: 'background.paper',
        border: `1.5px solid ${theme.palette.divider}`,
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative', overflow: 'visible',
        ...(active ? {
          borderColor: theme.palette[color].main,
          borderWidth: 2, p: 'calc(16px - 0.5px)', pt: 'calc(20px - 0.5px)',
          bgcolor: theme.palette[color].lighter,
          boxShadow: `0 8px 24px -4px ${alpha(theme.palette[color].main, 0.28)}`,
        } : {
          '&:hover': {
            borderColor: theme.palette[color].main,
            transform: 'translateY(-1px)',
            boxShadow: `0 4px 12px 0 ${alpha(theme.palette[color].main, 0.12)}`,
          },
        }),
      })}
    >
      {active && (
        <Box
          sx={(theme) => ({
            position: 'absolute', top: -8, right: -8, width: 24, height: 24, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            bgcolor: theme.palette[color].main, color: 'common.white',
            border: `2px solid ${theme.palette.background.paper}`,
            boxShadow: `0 2px 6px 0 ${alpha(theme.palette[color].main, 0.4)}`,
          })}
        >
          <CheckOutlined sx={{ fontSize: 14 }} />
        </Box>
      )}

      <Box
        sx={(theme) => ({
          width: 40, height: 40, borderRadius: 1.25,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          transition: 'all 0.2s',
          bgcolor: active ? theme.palette[color].main : theme.palette[color].lighter,
          color: active ? 'common.white' : theme.palette[color].dark,
          boxShadow: active ? `0 4px 8px 0 ${alpha(theme.palette[color].main, 0.32)}` : 'none',
        })}
      >
        <Icon sx={{ fontSize: 22 }} />
      </Box>

      <Typography
        sx={(theme) => ({
          fontSize: 14, fontWeight: active ? 700 : 600, lineHeight: 1.3,
          color: active ? theme.palette[color].darker : 'text.primary',
          transition: 'color 0.2s',
        })}
      >
        {label}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.4, fontSize: 11.5 }}>
        {description}
      </Typography>
    </ButtonBase>
  );
}

export function InventoryAdjustDrawer({ open, onClose, initial }) {
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);

  const { searchResults: storeOpts = [] } = useGetStoreList({ perPage: 200 });
  const { searchResults: productOpts = [] } = useGetProductList({ perPage: 500 });
  const { searchResults: allInventory = [] } = useGetInventoryList({ perPage: 2000 });
  const { byStore: skuStocks = [] } = useGetInventoryBySku(form.sku);

  useEffect(() => {
    if (open) setForm({ ...EMPTY, ...(initial ?? {}) });
  }, [open, initial]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const type = useMemo(() => TYPES.find((t) => t.id === form.type) ?? TYPES[0], [form.type]);

  // Khi đổi loại, auto-set reason mặc định + điều chỉnh dấu qty
  useEffect(() => {
    const validReasons = REASONS_BY_TYPE[form.type] ?? [];
    if (!validReasons.includes(form.reason)) {
      set('reason', validReasons[0] ?? 'manual');
    }
    // Normalize sign khi đổi type
    setForm((f) => {
      const n = Number(f.qty) || 0;
      if (f.type === 'in' && n < 0) return { ...f, qty: Math.abs(n) };
      if (f.type === 'out' && n > 0) return { ...f, qty: -Math.abs(n) };
      return f;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.type]);

  const filteredReasons = CONST_MOVEMENT_REASON.filter((r) => (REASONS_BY_TYPE[form.type] ?? []).includes(r.id));

  // Build SKU options từ inventory (filter theo store nếu đã chọn, không thì lấy tất cả)
  const skuOptions = useMemo(() => {
    const source = form.store_id
      ? allInventory.filter((r) => r.store_id === form.store_id)
      : allInventory;
    const seen = new Map();
    source.forEach((r) => {
      if (seen.has(r.sku)) return;
      const p = productOpts.find((pp) => pp._id === r.product_id || pp.id === r.product_id);
      seen.set(r.sku, {
        sku: r.sku,
        product_name: r.product_name ?? p?.name ?? '—',
        product_id: r.product_id,
        thumbnail: p?.primary_image_url,
        variant_label: r.variant_label || null,
        available: r.available ?? 0,
        qty_on_hand: r.qty_on_hand ?? 0,
      });
    });
    return Array.from(seen.values()).sort((a, b) => b.available - a.available);
  }, [form.store_id, allInventory, productOpts]);

  const selectedSku = useMemo(() => skuOptions.find((o) => o.sku === form.sku) ?? null, [skuOptions, form.sku]);
  const currentStock = useMemo(() => {
    if (!form.store_id || !form.sku) return null;
    const row = skuStocks.find((r) => r.store_id === form.store_id);
    return row ?? null;
  }, [form.store_id, form.sku, skuStocks]);

  const numQty = Number(form.qty) || 0;
  const signedQty = form.type === 'out' ? -Math.abs(numQty) : form.type === 'in' ? Math.abs(numQty) : numQty;
  const stockBefore = currentStock?.qty_on_hand ?? 0;
  const stockAfter = stockBefore + signedQty;
  const willBeNegative = stockAfter < 0;
  const warningStock = stockAfter >= 0 && stockAfter <= 3 && stockBefore > 3;

  const canSubmit = form.store_id && form.sku && numQty !== 0 && !willBeNegative;

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await actionInventoryMovement({
        type: form.type,
        store_id: form.store_id,
        sku: form.sku,
        qty: signedQty,
        reason: form.reason,
        note: form.note,
        attachment_file_id: typeof form.attachment === 'string' ? form.attachment : null,
      });
      toast.success(`Đã ghi ${type.label.toLowerCase()} ${Math.abs(signedQty)} SP cho ${form.sku}`);
      refreshInventoryList();
      refreshInventoryMovements();
      onClose?.();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Lỗi khi ghi điều chỉnh');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedStore = storeOpts.find((o) => (o._id ?? o.id) === form.store_id);

  return (
    <FormDrawer
      open={!!open}
      onClose={onClose}
      width="min(1280px, 100vw)"
      title="Điều chỉnh tồn kho"
      subtitle="Ghi nhận giao dịch nhập / xuất / điều chỉnh — cập nhật ngay vào nhật ký kho."
      footer={
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ width: '100%' }}>
          <Box sx={{ flex: 1 }}>
            {form.store_id && form.sku && numQty !== 0 && (
              <Typography variant="caption" color={willBeNegative ? 'error.main' : 'text.secondary'}>
                {type.label} <b>{fNumber(Math.abs(signedQty))}</b> SP — Tồn sẽ thành <b>{fNumber(stockAfter)}</b>
              </Typography>
            )}
          </Box>
          <Button onClick={onClose} color="inherit" startIcon={<CloseOutlined sx={{ fontSize: 16 }} />}>
            Huỷ
          </Button>
          <Button
            variant="contained"
            color={type.color === 'error' ? 'error' : type.color === 'success' ? 'success' : 'warning'}
            disabled={!canSubmit || submitting}
            startIcon={<CheckCircleOutlined sx={{ fontSize: 16 }} />}
            onClick={handleSubmit}
          >
            Ghi {type.label.toLowerCase()}
          </Button>
        </Stack>
      }
    >
      <Box sx={{ bgcolor: 'grey.50', mx: -3, my: -2.5, px: { xs: 2, md: 3 }, py: { xs: 2, md: 2.5 }, minHeight: '100%' }}>
        <Grid container spacing={2}>
          {/* ====== LEFT (md=7) — Form ====== */}
          <Grid size={{ xs: 12, md: 7 }}>
            <Stack spacing={2}>
              <SectionCard icon={TuneOutlined} title="Loại giao dịch" description="Chọn loại — hệ thống sẽ tự điều chỉnh dấu số lượng và danh sách lý do.">
                <Grid container spacing={1.5}>
                  {TYPES.map((t) => (
                    <Grid key={t.id} size={{ xs: 12, sm: 4 }}>
                      <TypeSelectCard
                        Icon={t.Icon}
                        label={t.label}
                        description={t.description}
                        color={t.color}
                        active={form.type === t.id}
                        onClick={() => set('type', t.id)}
                      />
                    </Grid>
                  ))}
                </Grid>
              </SectionCard>

              <SectionCard
                icon={StorefrontOutlined}
                title="Vị trí & sản phẩm"
                description={form.store_id ? `Đang xem SKU tại cửa hàng này (${skuOptions.length} SKU)` : 'Chọn cửa hàng trước để lọc SKU — hoặc chọn SKU trực tiếp.'}
              >
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <FieldLabel required>CỬA HÀNG</FieldLabel>
                    <Autocomplete
                      size="small"
                      options={storeOpts}
                      value={selectedStore ?? null}
                      getOptionLabel={(o) => o?.name ?? ''}
                      isOptionEqualToValue={(a, b) => (a._id ?? a.id) === (b._id ?? b.id)}
                      onChange={(_, v) => set('store_id', v ? (v._id ?? v.id) : null)}
                      renderOption={(props, opt) => (
                        <Box component="li" {...props}>
                          <StorefrontOutlined sx={{ fontSize: 16, color: 'text.disabled', mr: 1 }} />
                          <Box>
                            <Typography variant="body2">{opt.name}</Typography>
                            <Typography variant="caption" color="text.disabled" sx={{ fontFamily: 'monospace' }}>{opt.code}</Typography>
                          </Box>
                        </Box>
                      )}
                      renderInput={(p) => <TextField {...p} placeholder="Chọn cửa hàng..." />}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <FieldLabel required>
                      MÃ SKU {form.store_id && <Box component="span" sx={{ color: 'text.disabled', ml: 0.5, fontWeight: 400 }}>· {skuOptions.length} có tồn</Box>}
                    </FieldLabel>
                    <Autocomplete
                      size="small"
                      freeSolo
                      options={skuOptions}
                      value={selectedSku ?? form.sku}
                      getOptionLabel={(o) => (typeof o === 'string' ? o : o?.sku ?? '')}
                      isOptionEqualToValue={(a, b) => a?.sku === b?.sku}
                      onChange={(_, v) => set('sku', typeof v === 'string' ? v : v?.sku ?? '')}
                      onInputChange={(_, v, reason) => { if (reason === 'input') set('sku', v); }}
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
                          placeholder={form.store_id ? `Chọn SKU trong ${selectedStore?.name ?? 'cửa hàng'}...` : 'Gõ hoặc chọn SKU...'}
                          sx={{ '& input': { fontFamily: 'monospace' } }}
                        />
                      )}
                      noOptionsText={form.store_id ? 'Không có SKU nào tại cửa hàng này.' : 'Không có SKU.'}
                      slotProps={{
                        paper: { sx: { minWidth: 420, boxShadow: '0 4px 20px rgba(145,158,171,.15)' } },
                        listbox: { sx: { maxHeight: 360, py: 0.5 } },
                      }}
                    />
                  </Grid>
                </Grid>
              </SectionCard>

              <SectionCard icon={ReceiptLongOutlined} title="Số lượng & lý do" description="Nhập số lượng (hệ thống tự thêm dấu theo loại) và chọn lý do phù hợp.">
                <Stack spacing={2}>
                  <Box>
                    <FieldLabel required>SỐ LƯỢNG ({type.signHint})</FieldLabel>
                    <TextField
                      type="number" size="small" fullWidth
                      value={form.qty}
                      onChange={(e) => set('qty', e.target.value)}
                      placeholder="0"
                      autoFocus
                    />
                    <Stack direction="row" spacing={0.5} sx={{ mt: 1, flexWrap: 'wrap', gap: 0.5 }}>
                      {(QUICK_QTYS[form.type] ?? []).map((q) => (
                        <Chip
                          key={q}
                          label={q > 0 ? `+${q}` : q}
                          size="small" clickable variant="outlined"
                          onClick={() => set('qty', q)}
                        />
                      ))}
                      <Chip label="Clear" size="small" clickable variant="outlined" onClick={() => set('qty', 0)} sx={{ color: 'text.disabled' }} />
                    </Stack>
                  </Box>

                  <Box>
                    <FieldLabel required>LÝ DO</FieldLabel>
                    <TextField
                      select fullWidth size="small"
                      value={form.reason}
                      onChange={(e) => set('reason', e.target.value)}
                    >
                      {filteredReasons.map((r) => (
                        <MenuItem key={r.id} value={r.id}>{r.label}</MenuItem>
                      ))}
                    </TextField>
                  </Box>
                </Stack>
              </SectionCard>

              <SectionCard icon={NoteAltOutlined} title="Ghi chú & chứng từ" description="Tuỳ chọn — ghi chú nội bộ và đính kèm ảnh/scan phiếu nếu có.">
                <Stack spacing={2}>
                  <TextField
                    label="Ghi chú nội bộ" fullWidth size="small" multiline rows={3}
                    value={form.note}
                    onChange={(e) => set('note', e.target.value)}
                    placeholder="Vd: Kiểm kê cuối tháng, chênh lệch 2 chiếc do hỏng khuy cài."
                  />
                  <UploadField
                    label="CHỨNG TỪ (ảnh / scan / PDF)"
                    value={form.attachment}
                    onChange={(v) => set('attachment', v)}
                    accept={{ 'image/*': [], 'application/pdf': [] }}
                    helperText="Chụp phiếu kiểm kê hoặc scan chứng từ nếu có."
                  />
                </Stack>
              </SectionCard>
            </Stack>
          </Grid>

          {/* ====== RIGHT (md=5) — Preview ====== */}
          <Grid size={{ xs: 12, md: 5 }}>
            <Box sx={{ position: { md: 'sticky' }, top: { md: 16 } }}>
              <Stack spacing={2}>
                <SectionCard icon={Inventory2Outlined} title="Xem trước thay đổi" description="Cập nhật realtime khi bạn chọn cửa hàng / SKU / số lượng.">
                  {(!form.store_id || !form.sku) ? (
                    <Typography variant="caption" color="text.disabled">
                      Chọn cửa hàng và SKU để xem tồn hiện tại + preview sau giao dịch.
                    </Typography>
                  ) : (
                    <Stack spacing={1.5}>
                      {/* SKU info */}
                      {selectedSku && (
                        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ p: 1.5, bgcolor: 'grey.50', borderRadius: 1, border: 1, borderColor: 'divider' }}>
                          <Avatar src={selectedSku.thumbnail} variant="rounded" sx={{ width: 44, height: 44, bgcolor: 'grey.100' }}>
                            <Inventory2Outlined sx={{ fontSize: 20, color: 'text.disabled' }} />
                          </Avatar>
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography sx={{ fontFamily: 'monospace', fontSize: 12.5, fontWeight: 600 }} noWrap>{selectedSku.sku}</Typography>
                            <Typography variant="caption" color="text.secondary" noWrap>{selectedSku.product_name}</Typography>
                            {selectedSku.variant_label && (
                              <Chip label={selectedSku.variant_label} size="small" variant="outlined" sx={{ height: 16, fontSize: 9.5, mt: 0.25 }} />
                            )}
                          </Box>
                        </Stack>
                      )}

                      {/* Store info */}
                      {selectedStore && (
                        <Stack direction="row" spacing={1} alignItems="center">
                          <StorefrontOutlined sx={{ fontSize: 16, color: 'text.disabled' }} />
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>{selectedStore.name}</Typography>
                          <Typography variant="caption" color="text.disabled" sx={{ fontFamily: 'monospace' }}>· {selectedStore.code}</Typography>
                        </Stack>
                      )}

                      <Divider />

                      {/* Before → After */}
                      <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 600, letterSpacing: 0.3, textTransform: 'uppercase' }}>
                            Trước
                          </Typography>
                          <Typography sx={{ fontSize: 24, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                            {fNumber(stockBefore)}
                          </Typography>
                        </Box>
                        <ArrowForwardOutlined sx={{ fontSize: 24, color: 'text.disabled' }} />
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="caption" color={`${type.color}.dark`} sx={{ fontWeight: 600, letterSpacing: 0.3, textTransform: 'uppercase' }}>
                            {signedQty > 0 ? `+${signedQty}` : signedQty}
                          </Typography>
                          <Typography sx={{ fontSize: 24, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: willBeNegative ? 'error.main' : `${type.color}.dark` }}>
                            {fNumber(stockAfter)}
                          </Typography>
                        </Box>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 600, letterSpacing: 0.3, textTransform: 'uppercase' }}>
                            Sau
                          </Typography>
                          <Typography sx={{ fontSize: 24, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                            {fNumber(Math.max(0, stockAfter))}
                          </Typography>
                        </Box>
                      </Stack>

                      {/* Reserved display */}
                      {currentStock && currentStock.qty_reserved > 0 && (
                        <Typography variant="caption" color="text.disabled" sx={{ textAlign: 'center', display: 'block' }}>
                          Đang giữ: <b>{fNumber(currentStock.qty_reserved)}</b> · Có sẵn trước: <b>{fNumber(currentStock.available)}</b>
                        </Typography>
                      )}

                      {/* Alerts */}
                      {willBeNegative && (
                        <Alert severity="error" icon={<WarningAmberOutlined sx={{ fontSize: 18 }} />}>
                          Tồn sẽ âm ({fNumber(stockAfter)}). Không thể ghi giao dịch này — giảm số lượng xuất.
                        </Alert>
                      )}
                      {warningStock && (
                        <Alert severity="warning" icon={<WarningAmberOutlined sx={{ fontSize: 18 }} />}>
                          Sau giao dịch, SKU này sẽ còn ≤ 3 — xem xét bổ sung.
                        </Alert>
                      )}
                      {!currentStock && (
                        <Alert severity="info">
                          Chưa có bản ghi tồn kho cho SKU × cửa hàng này — giao dịch sẽ tạo bản ghi mới.
                        </Alert>
                      )}
                    </Stack>
                  )}
                </SectionCard>

                {/* Other stores with this SKU */}
                {form.sku && skuStocks.length > 1 && (
                  <SectionCard title={`Tồn ở cửa hàng khác (${skuStocks.filter((s) => s.store_id !== form.store_id).length})`}>
                    <Stack spacing={0.75}>
                      {skuStocks.filter((s) => s.store_id !== form.store_id).slice(0, 5).map((s) => (
                        <Stack key={s.store_id} direction="row" alignItems="center" spacing={1}>
                          <StorefrontOutlined sx={{ fontSize: 14, color: 'text.disabled' }} />
                          <Typography variant="body2" sx={{ flex: 1, fontSize: 12.5 }} noWrap>{s.store_name}</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                            {fNumber(s.available)} / {fNumber(s.qty_on_hand)}
                          </Typography>
                        </Stack>
                      ))}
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
