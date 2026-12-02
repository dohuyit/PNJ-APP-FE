// src/views/admin/order/detail/rail/transition-status-popover.jsx — next-state transition popover

'use client';

import { useState } from 'react';

import ArrowForwardOutlined from '@mui/icons-material/ArrowForwardOutlined';
import { Box, Stack, Button, Popover, TextField, Typography } from '@mui/material';

import { refreshOrderList, actionChangeOrderStatus } from 'src/actions/admin/order';

import { toast } from 'src/components/snackbar';

import { STAGES } from '../pipeline-stepper';

// Valid next-states theo state hiện tại
const NEXT = {
  pending:    ['confirmed', 'canceled'],
  confirmed:  ['processing', 'canceled'],
  processing: ['shipping', 'canceled'],
  shipping:   ['delivered', 'canceled'],
  delivered:  ['completed', 'returned'],
  completed:  [],
};

export function TransitionStatusPopover({ anchorEl, open, onClose, order }) {
  const [target, setTarget] = useState(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const nexts = NEXT[order?.status] ?? [];

  const handleApply = async () => {
    if (!target) return;
    setSubmitting(true);
    try {
      await actionChangeOrderStatus(order._id ?? order.id, { status: target, note });
      await refreshOrderList();
      toast.success(`Đã chuyển sang "${STAGES.find((s) => s.id === target)?.label ?? target}"`);
      setTarget(null); setNote(''); onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Popover
      open={open} anchorEl={anchorEl} onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      slotProps={{ paper: { sx: { p: 2, width: 320 } } }}
    >
      <Stack spacing={1.5}>
        <Typography sx={{ fontWeight: 700, fontSize: 13 }}>Chuyển trạng thái</Typography>
        {nexts.length === 0 ? (
          <Typography variant="caption" color="text.disabled">Không còn trạng thái kế tiếp hợp lệ.</Typography>
        ) : (
          <Stack spacing={0.5}>
            {nexts.map((s) => {
              const stage = STAGES.find((x) => x.id === s);
              const isCancel = s === 'canceled' || s === 'returned';
              const StageIcon = stage?.Icon ?? ArrowForwardOutlined;
              return (
                <Button
                  key={s}
                  size="small"
                  variant={target === s ? 'contained' : 'outlined'}
                  color={isCancel ? 'error' : 'inherit'}
                  startIcon={<StageIcon sx={{ fontSize: 16 }} />}
                  onClick={() => setTarget(s)}
                  sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                >
                  {stage?.label ?? s}
                </Button>
              );
            })}
          </Stack>
        )}
        {target && (
          <>
            <TextField size="small" label="Ghi chú (tuỳ chọn)" value={note} onChange={(e) => setNote(e.target.value)} multiline rows={2} />
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              <Button size="small" onClick={onClose}>Huỷ</Button>
              <Button size="small" variant="contained" color="warning" onClick={handleApply} disabled={submitting}>Áp dụng</Button>
            </Box>
          </>
        )}
      </Stack>
    </Popover>
  );
}
