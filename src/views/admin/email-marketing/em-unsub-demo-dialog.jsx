'use client';

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';

import { Iconify } from 'src/components/iconify';

import { EM_PAPER_FLAT_SX, EM_UNSUB_REASON_OPTIONS } from './constants';

const BRAND = '#fe2c55';
const INK = '#161823';

export function EmUnsubDemoDialog({ open, onClose, defaultEmail = 'ngoc.tt@beefood.vn', onConfirm }) {
    const [reason, setReason] = useState(EM_UNSUB_REASON_OPTIONS[0]?.label || '');
    const [done, setDone] = useState(false);

    useEffect(() => {
        if (open) { setDone(false); setReason(EM_UNSUB_REASON_OPTIONS[0]?.label || ''); }
    }, [open]);

    const handleConfirm = () => {
        setDone(true);
        onConfirm?.({ email: defaultEmail, reason: reason || 'Không ghi lý do' });
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: 'min(560px, calc(100vw - 32px))',
                    maxWidth: 'none',
                    m: 2,
                    borderRadius: '14px',
                    overflow: 'hidden',
                    ...EM_PAPER_FLAT_SX,
                },
            }}
        >
            {/* .zem-up-chrome — thanh browser giả: 3 chấm xám + URL + close */}
            <Stack direction="row" alignItems="center" spacing="6px" sx={{ p: '10px 12px', bgcolor: '#f2f3f5', borderBottom: '1px solid #e5e6ea' }}>
                <Stack direction="row" spacing="6px">
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#d6d8de' }} />
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#d6d8de' }} />
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#d6d8de' }} />
                </Stack>
                <Box sx={{ flex: 1, ml: '8px', bgcolor: '#fff', borderRadius: '6px', px: '10px', py: '4px', fontSize: 12, color: '#6b6d75', fontFamily: 'inherit' }}>
                    zibu.vn/huy-nhan-email?t=…
                </Box>
                <IconButton size="small" onClick={onClose} sx={{ width: 26, height: 26, borderRadius: '6px', color: '#6b6d75', '&:hover': { bgcolor: '#e5e6ea' } }}>
                    <Iconify icon="material-symbols-light:close" width={16} />
                </IconButton>
            </Stack>

            {/* .zem-up-body — font Arial, center, color ink */}
            <Box sx={{ p: '28px 32px 24px', fontFamily: 'Arial, Helvetica, sans-serif', color: INK, textAlign: 'center' }}>
                {/* Logo "PNJ" — border-bottom pink 3px */}
                <Box
                    component="span"
                    sx={{
                        display: 'inline-block',
                        font: '800 22px Arial, sans-serif',
                        letterSpacing: '-.02em',
                        pb: '6px',
                        borderBottom: `3px solid ${BRAND}`,
                        mb: '18px',
                    }}
                >
                    PNJ
                </Box>

                {done ? (
                    <>
                        <Box sx={{ color: '#118D57', mb: '10px' }}>
                            <Iconify icon="material-symbols-light:check-circle-outline" width={48} />
                        </Box>
                        <Box component="h2" sx={{ font: '800 20px Arial, sans-serif', m: '0 0 10px', color: INK }}>
                            Đã hủy nhận thành công
                        </Box>
                        <Box component="p" sx={{ fontSize: 14, lineHeight: 1.6, color: '#4a4c55', m: '0 0 16px' }}>
                            <Box component="b" sx={{ color: INK }}>{defaultEmail}</Box> sẽ không nhận email marketing từ PNJ nữa. Email về tài khoản, OTP và hoá đơn vẫn gửi bình thường.
                        </Box>
                        <Box
                            component="button"
                            type="button"
                            onClick={onClose}
                            sx={{
                                border: 0, bgcolor: 'transparent',
                                color: BRAND,
                                font: '600 13px Arial, sans-serif',
                                textDecoration: 'underline',
                                cursor: 'pointer',
                                p: 0,
                            }}
                        >
                            Tôi bấm nhầm, muốn nhận lại email
                        </Box>
                    </>
                ) : (
                    <>
                        <Box component="h2" sx={{ font: '800 20px Arial, sans-serif', m: '0 0 10px', color: INK }}>
                            Hủy nhận email từ PNJ
                        </Box>
                        <Box component="p" sx={{ fontSize: 14, lineHeight: 1.6, color: '#4a4c55', m: '0 0 16px' }}>
                            Email <Box component="b" sx={{ color: INK }}>{defaultEmail}</Box> sẽ không nhận email giới thiệu, ưu đãi và bản tin nữa. Email về tài khoản, mã OTP và hoá đơn vẫn được gửi.
                        </Box>

                        <Box
                            component="fieldset"
                            sx={{
                                border: 0, p: 0,
                                m: '0 auto 18px',
                                maxWidth: 360,
                                textAlign: 'left',
                                display: 'flex', flexDirection: 'column', gap: '8px',
                            }}
                        >
                            <Box component="legend" sx={{ font: '700 13px Arial, sans-serif', mb: '8px', color: INK }}>
                                Cho PNJ biết lý do (không bắt buộc)
                            </Box>
                            {EM_UNSUB_REASON_OPTIONS.map((o) => (
                                <Box
                                    key={o.value}
                                    component="label"
                                    sx={{
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        fontSize: 14, color: '#2b2d33', cursor: 'pointer',
                                    }}
                                >
                                    <Box
                                        component="input"
                                        type="radio"
                                        name="zem-up-r"
                                        value={o.label}
                                        checked={reason === o.label}
                                        onChange={() => setReason(o.label)}
                                        sx={{ accentColor: BRAND, width: 16, height: 16, m: 0 }}
                                    />
                                    {o.label}
                                </Box>
                            ))}
                        </Box>

                        <Box
                            component="button"
                            type="button"
                            onClick={handleConfirm}
                            sx={{
                                border: 0,
                                bgcolor: INK,
                                color: '#fff',
                                font: '700 14px Arial, sans-serif',
                                padding: '12px 22px',
                                borderRadius: '10px',
                                cursor: 'pointer',
                                '&:hover': { bgcolor: '#2b2d33' },
                            }}
                        >
                            Xác nhận hủy nhận
                        </Box>
                    </>
                )}
            </Box>

            <Box sx={{ p: '10px 20px', bgcolor: '#f9fafb', fontSize: 11.5, color: '#919EAB', lineHeight: 1.55, borderTop: '1px solid rgba(145,158,171,.12)' }}>
                Đây là bản xem trước trang người nhận mở khi bấm &ldquo;Hủy nhận email&rdquo;. Thao tác ở đây sẽ ghi thật vào danh sách hủy nhận trong bản demo.
            </Box>
        </Dialog>
    );
}
