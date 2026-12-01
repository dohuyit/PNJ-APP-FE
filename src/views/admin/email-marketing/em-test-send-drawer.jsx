'use client';

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { actionTestSendEmailCampaign } from 'src/actions/admin/email-marketing';

import { Iconify } from 'src/components/iconify';

import { EM_SENDERS, EM_PAPER_FLAT_SX } from './constants';

function CompareCol({ title, icon, items, highlight }) {
    return (
        <Box
            sx={{
                p: 1.25,
                border: '1px solid',
                borderColor: highlight ? 'primary.lighter' : 'divider',
                bgcolor: highlight ? 'primary.lighter' : 'grey.100',
                borderRadius: 1.25,
            }}
        >
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75, fontSize: 12.5, fontWeight: 600, color: 'text.primary' }}>
                <Iconify icon={icon} width={15} sx={{ color: highlight ? 'primary.dark' : 'text.secondary' }} />
                <span>{title}</span>
            </Stack>
            <Box component="ul" sx={{ m: 0, pl: 2, fontSize: 12, color: 'text.secondary', lineHeight: 1.55 }}>
                {items.map((it) => <li key={it}>{it}</li>)}
            </Box>
        </Box>
    );
}

export function EmTestSendDrawer({ open, draft, audienceCount, onClose, onSent }) {
    const sender = EM_SENDERS.find((s) => s.id === draft?.from) || EM_SENDERS[0];
    const [to, setTo] = useState('');
    const [err, setErr] = useState('');

    useEffect(() => {
        if (open) {
            setTo(draft?.lastTest?.to.join(', ') || sender.email);
            setErr('');
        }
    }, [open, draft, sender.email]);

    const handleSend = async () => {
        if (!draft?.subject?.trim()) { setErr('Cần nhập tiêu đề email trước khi gửi thử'); return; }
        const emails = to.split(/[,;\s]+/).map((s) => s.trim()).filter(Boolean);
        if (!emails.length) { setErr('Nhập ít nhất 1 email để nhận bản thử'); return; }
        if (emails.length > 5) { setErr('Chỉ gửi thử tối đa 5 email'); return; }
        const bad = emails.filter((e) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));
        if (bad.length) { setErr(`Email chưa đúng: ${bad.join(', ')}`); return; }
        if (draft?.id) {
            try { await actionTestSendEmailCampaign(draft.id, { recipients: emails }); }
            catch (e) { setErr(e?.response?.data?.message || 'Gửi thử thất bại'); return; }
        }
        onSent?.(emails);
        onClose?.();
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { p: 2.5, borderRadius: 2, ...EM_PAPER_FLAT_SX } }}>
            <Typography component="div" sx={{ fontFamily: '"Barlow", sans-serif', fontSize: 16, fontWeight: 600, mb: 1.5 }}>
                Gửi thử để kiểm tra
            </Typography>

            <Stack direction="row" spacing={1.25} sx={{ mb: 2 }}>
                <CompareCol
                    highlight
                    title="Gửi thử"
                    icon="material-symbols-light:mail-outline"
                    items={[
                        'Chỉ gửi tới email nội bộ bạn nhập bên dưới',
                        'Tiêu đề có thêm [Gửi thử]',
                        'Không tính vào thống kê, không đổi trạng thái chiến dịch',
                    ]}
                />
                <CompareCol
                    title="Gửi thật"
                    icon="material-symbols-light:send-outline"
                    items={[
                        `Gửi tới toàn bộ ${audienceCount} người nhận`,
                        'Không thu hồi được sau khi gửi',
                        'Có thống kê mở, bấm link, hủy nhận',
                    ]}
                />
            </Stack>

            <Stack spacing={1} sx={{ mb: 2 }}>
                <Typography component="div" sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary' }}>
                    Gửi tới
                    <Box component="em" sx={{ fontStyle: 'normal', fontWeight: 400, color: 'text.disabled', ml: 0.5 }}>
                        Tối đa 5 email, cách nhau bằng dấu phẩy
                    </Box>
                </Typography>
                <TextField
                    size="small"
                    fullWidth
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    sx={{ '& .MuiOutlinedInput-root': { fontSize: 13 }, '& .MuiOutlinedInput-input': { py: '8px' } }}
                />
            </Stack>

            {err && (
                <Typography component="div" sx={{ fontSize: 12, color: 'error.main', mb: 1.5 }}>
                    {err}
                </Typography>
            )}

            <Stack direction="row" spacing={1} justifyContent="flex-end">
                <Button size="small" variant="outlined" color="inherit" onClick={onClose}>Huỷ</Button>
                <Button size="small" variant="contained" color="primary" onClick={handleSend} startIcon={<Iconify icon="material-symbols-light:mail-outline" width={16} />}>
                    Gửi email thử
                </Button>
            </Stack>
        </Dialog>
    );
}
