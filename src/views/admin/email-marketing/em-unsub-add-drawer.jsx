'use client';

import { toast } from 'sonner';
import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { EM_PAPER_FLAT_SX, EM_SELECT_MENU_PROPS, EM_UNSUB_REASON_OPTIONS } from './constants';

const EM_INPUT_BORDER = 'rgba(145,158,171,.24)';
const INPUT_SX = {
    '& .MuiOutlinedInput-root': {
        fontSize: 13,
        borderRadius: '8px',
        bgcolor: 'background.paper',
        transition: 'box-shadow .12s',
    },
    '& .MuiOutlinedInput-notchedOutline': { borderColor: EM_INPUT_BORDER },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: EM_INPUT_BORDER },
    '& .MuiOutlinedInput-root.Mui-focused': { boxShadow: '0 0 0 3px #DBF6E9' },
    '& .Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main', borderWidth: '1px' },
    '& .MuiOutlinedInput-input': { py: '8px', px: '11px', color: 'text.primary' },
};
const SELECT_SX = {
    fontSize: 13,
    bgcolor: 'background.paper',
    borderRadius: '8px',
    transition: 'box-shadow .12s',
    '& .MuiOutlinedInput-notchedOutline': { borderColor: EM_INPUT_BORDER },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: EM_INPUT_BORDER },
    '&.Mui-focused': { boxShadow: '0 0 0 3px #DBF6E9' },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main', borderWidth: '1px' },
    '& .MuiSelect-select': { minHeight: 'unset', py: '6.5px', pl: '11px', pr: '32px', color: 'text.primary' },
};

export function EmUnsubAddDrawer({ open, onClose, onAdd }) {
    const [email, setEmail] = useState('');
    const [reason, setReason] = useState(EM_UNSUB_REASON_OPTIONS[0].value);
    const [err, setErr] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (open) { setEmail(''); setReason(EM_UNSUB_REASON_OPTIONS[0].value); setErr(''); setSubmitting(false); }
    }, [open]);

    const handleSave = async () => {
        if (submitting) return;
        if (!email.trim()) { setErr('Nhập email cần thêm vào danh sách'); return; }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) { setErr('Email chưa đúng định dạng'); return; }
        const reasonLabel = EM_UNSUB_REASON_OPTIONS.find((o) => o.value === reason)?.label || reason;
        setSubmitting(true);
        const promise = Promise.resolve(onAdd?.({ email: email.trim(), reason: reasonLabel, source: 'manual' }));
        toast.promise(promise, {
            loading: 'Đang thêm vào danh sách...',
            success: 'Đã thêm email vào danh sách hủy nhận',
            error: 'Thêm email thất bại',
        });
        try { await promise; onClose?.(); } catch { /* keep dialog open */ }
        finally { setSubmitting(false); }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { p: 2.5, borderRadius: 2, ...EM_PAPER_FLAT_SX } }}>
            <Typography component="div" sx={{ fontFamily: '"Barlow", sans-serif', fontSize: 16, fontWeight: 600, mb: 0.5 }}>
                Thêm email vào danh sách hủy nhận
            </Typography>
            <Typography component="div" sx={{ fontSize: 12, color: 'text.disabled', lineHeight: 1.55, mb: 2 }}>
                Dùng khi khách yêu cầu qua điện thoại hoặc chat. Email này sẽ không nhận email marketing nữa.
            </Typography>

            <Stack spacing={1.5}>
                <Stack spacing={0.5}>
                    <Typography component="div" sx={{ fontSize: 12, fontWeight: 500, color: 'grey.700' }}>
                        Email <Box component="span" sx={{ color: '#B71D18', ml: '2px' }}>*</Box>
                    </Typography>
                    <TextField
                        size="small"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="email@khachhang.vn"
                        sx={INPUT_SX}
                    />
                </Stack>
                <Stack spacing={0.5}>
                    <Typography component="div" sx={{ fontSize: 12, fontWeight: 500, color: 'grey.700' }}>Lý do</Typography>
                    <Select
                        size="small"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        MenuProps={EM_SELECT_MENU_PROPS}
                        sx={SELECT_SX}
                    >
                        {EM_UNSUB_REASON_OPTIONS.map((o) => (
                            <MenuItem key={o.value} value={o.value} sx={{ fontSize: 13 }}>{o.label}</MenuItem>
                        ))}
                    </Select>
                </Stack>
            </Stack>

            {err && (
                <Typography component="div" sx={{ mt: 1.5, fontSize: 12, color: 'error.main' }}>
                    {err}
                </Typography>
            )}

            <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ mt: 2.5 }}>
                <Button size="small" variant="outlined" color="inherit" onClick={onClose} disabled={submitting}>Huỷ</Button>
                <Button size="small" variant="contained" color="primary" onClick={handleSave} disabled={submitting}>
                    Thêm vào danh sách
                </Button>
            </Stack>
        </Dialog>
    );
}
