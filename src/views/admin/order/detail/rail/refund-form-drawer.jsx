// src/views/admin/order/detail/rail/refund-form-drawer.jsx — refund request drawer

'use client';

import { useState } from 'react';

import UndoOutlined from '@mui/icons-material/UndoOutlined';
import {
  Box, Stack, Button, MenuItem, Checkbox, TextField, Typography,
} from '@mui/material';

import { fCurrency } from 'src/utils/format-number';

import { toast } from 'src/components/snackbar';
import { FormDrawer } from 'src/components/common/form-drawer';

const REASONS = ['Khách đổi ý', 'SP lỗi', 'Giao sai sản phẩm', 'Khác'];
const METHODS = [
  { value: 'origin', label: 'Về nguồn thanh toán gốc' },
  { value: 'bank',   label: 'Chuyển khoản ngân hàng' },
  { value: 'store',  label: 'Credit nội bộ (store credit)' },
];

export function RefundFormDrawer({ open, onClose, order }) {
  const [selected, setSelected] = useState({});
  const [reason, setReason] = useState(REASONS[0]);
  const [method, setMethod] = useState(METHODS[0].value);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toggle = (id) => setSelected((s) => ({ ...s, [id]: !s[id] }));
  const items = order?.items ?? [];
  const refundAmount = items
    .filter((it) => selected[it.sku])
    .reduce((s, it) => s + (it.total ?? it.price * (it.qty ?? 1)), 0);
  const canSubmit = refundAmount > 0;

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      // shortcut: mock-only refund call, upgrade khi API thực sự có actionRefundOrder
      await new Promise((r) => { setTimeout(r, 400); });
      toast.success(`Đã tạo yêu cầu hoàn tiền ${fCurrency(refundAmount)}`);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      width={520}
      title={`Hoàn tiền · ${order?.order_no ?? ''}`}
      subtitle="Chọn sản phẩm cần hoàn + lý do + phương thức"
      footer={
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ width: '100%' }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="caption" color="text.secondary">Tổng hoàn</Typography>
            <Typography sx={{ fontWeight: 800, color: 'error.main', fontSize: 16 }}>{fCurrency(refundAmount)}</Typography>
          </Box>
          <Button onClick={onClose} color="inherit">Huỷ</Button>
          <Button
            variant="contained" color="error"
            disabled={!canSubmit || submitting}
            onClick={handleSubmit}
            startIcon={<UndoOutlined sx={{ fontSize: 16 }} />}
          >
            Tạo yêu cầu hoàn tiền
          </Button>
        </Stack>
      }
    >
      <Stack spacing={2}>
        <Box>
          <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: 0.4, color: 'text.secondary' }}>
            SẢN PHẨM HOÀN
          </Typography>
          <Stack spacing={1} sx={{ mt: 1 }}>
            {items.map((it) => (
              <Stack
                key={it.sku}
                direction="row" alignItems="center" spacing={1.25}
                sx={{ p: 1, borderRadius: 1, border: 1, borderColor: 'divider' }}
              >
                <Checkbox size="small" checked={!!selected[it.sku]} onChange={() => toggle(it.sku)} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 600 }} noWrap>{it.product_name}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10.5 }}>
                    {it.sku} · SL {it.qty}
                  </Typography>
                </Box>
                <Typography sx={{ fontWeight: 700, fontSize: 13 }}>
                  {fCurrency(it.total ?? it.price * it.qty)}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <TextField select size="small" label="Lý do" value={reason} onChange={(e) => setReason(e.target.value)}>
          {REASONS.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
        </TextField>

        <TextField select size="small" label="Phương thức hoàn" value={method} onChange={(e) => setMethod(e.target.value)}>
          {METHODS.map((m) => <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>)}
        </TextField>

        <TextField size="small" label="Ghi chú nội bộ" multiline rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
      </Stack>
    </FormDrawer>
  );
}
