'use client';

import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

import { EM_PAPER_FLAT_SX } from '../constants';

const TONE_META = {
    error:   { bg: '#FFE9D5', fg: '#B71D18', btn: 'error',   icon: 'material-symbols-light:report-outline' },
    warning: { bg: '#FFF5CC', fg: '#B76E00', btn: 'primary', icon: 'material-symbols-light:info-outline' },
    brand:   { bg: '#DBF6E9', fg: '#007867', btn: 'primary', icon: 'material-symbols-light:check-circle-outline' },
};

export function EmConfirmDialog({ open, title, children, ok = 'Xác nhận', cancel = 'Huỷ', tone = 'warning', onConfirm, onCancel }) {
    const meta = TONE_META[tone] || TONE_META.warning;
    return (
        <Dialog
            open={open}
            onClose={onCancel}
            PaperProps={{
                sx: {
                    width: 440, maxWidth: '92vw',
                    borderRadius: '14px',
                    boxShadow: '0 24px 60px rgba(28,37,46,.32)',
                    ...EM_PAPER_FLAT_SX,
                },
            }}
        >
            <Box sx={{ p: '24px 24px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <Box
                    sx={{
                        width: 56, height: 56, borderRadius: '50%', flexShrink: 0,
                        display: 'grid', placeItems: 'center',
                        bgcolor: meta.bg, color: meta.fg,
                        mb: '14px',
                    }}
                >
                    <Iconify icon={meta.icon} width={28} />
                </Box>
                <Typography
                    component="div"
                    sx={{
                        fontFamily: '"Barlow", sans-serif',
                        fontWeight: 700, fontSize: 17,
                        color: 'text.primary',
                        letterSpacing: '-.01em',
                        mb: '8px',
                    }}
                >
                    {title}
                </Typography>
                <Box
                    sx={{
                        fontSize: 13, color: '#637381', lineHeight: 1.6,
                        width: '100%', textAlign: 'left',
                        '& b': { color: 'text.primary', fontWeight: 600 },
                    }}
                >
                    {children}
                </Box>
            </Box>
            <Box
                sx={{
                    p: '14px 22px',
                    borderTop: '1px solid rgba(145,158,171,.12)',
                    bgcolor: 'grey.100',
                    display: 'flex', justifyContent: 'flex-end', gap: '8px',
                    borderBottomLeftRadius: '14px',
                    borderBottomRightRadius: '14px',
                }}
            >
                <Button size="small" variant="outlined" color="inherit" onClick={onCancel}>
                    {cancel}
                </Button>
                <Button size="small" variant="contained" color={meta.btn} onClick={onConfirm}>
                    {ok}
                </Button>
            </Box>
        </Dialog>
    );
}
