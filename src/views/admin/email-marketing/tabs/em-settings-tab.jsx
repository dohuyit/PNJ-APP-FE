'use client';

import { toast } from 'sonner';
import { useMemo, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import FormControlLabel from '@mui/material/FormControlLabel';

import {
    useGetEmailFooter,
    refreshEmailFooter,
    actionUpdateEmailFooter,
} from 'src/actions/admin/email-marketing';

import { Iconify } from 'src/components/iconify';

import { emBeToFooter, EM_EMPTY_FOOTER } from '../utils';
import { EmMailPreview } from '../elements/em-mail-preview';

const footerToBe = (f) => ({
    company: f.company,
    tax: f.tax,
    address: f.address,
    email: f.email,
    website: f.website,
    facebook: f.facebook,
    tiktok: f.tiktok,
    youtube: f.youtube,
    zalo: f.zalo,
    reason_signups: f.reasonSignups,
    reason_shops: f.reasonShops,
    hotlines: f.hotlines,
    show_tax: f.showTax,
    show_copy: f.showCopy,
});

const EM_SET_PV_BGS = [
    { k: 'white', lbl: 'Nền sáng' },
    { k: 'ink',   lbl: 'Nền tối' },
];

const PV_DRAFT = {
    design: { hero: null, accent: '#fe2c55' },
    heading: 'Tiêu đề email',
    body: '<p>Nội dung của chiến dịch hiển thị ở đây. Phần bên dưới là chân email dùng chung cho mọi chiến dịch.</p>',
};

function ZovSeg({ children }) {
    return (
        <Box
            sx={{
                display: 'inline-flex', flexWrap: 'wrap', gap: '2px',
                p: '2px', bgcolor: 'grey.100', borderRadius: '8px',
            }}
        >
            {children}
        </Box>
    );
}

function ZovSegBtn({ active, children, onClick }) {
    return (
        <Box
            component="button"
            type="button"
            onClick={onClick}
            sx={{
                border: 0,
                bgcolor: active ? 'background.paper' : 'transparent',
                color: active ? 'text.primary' : 'grey.700',
                boxShadow: active ? '0 1px 2px rgba(28,37,46,.08)' : 'none',
                cursor: 'pointer',
                padding: '5px 10px',
                borderRadius: '6px',
                fontSize: 12, fontWeight: 500,
                '&:hover': { color: 'text.primary' },
                whiteSpace: 'nowrap',
            }}
        >
            {children}
        </Box>
    );
}

function Section({ title, hint, children }) {
    return (
        <Stack spacing="12px" sx={{ p: '16px 22px', borderBottom: '1px solid rgba(145,158,171,.12)' }}>
            <Typography component="div" sx={{ fontSize: 13, fontWeight: 600, color: 'text.primary' }}>
                {title}
                {hint && (
                    <Box component="em" sx={{ ml: '6px', fontStyle: 'normal', fontSize: 12, fontWeight: 400, color: 'text.disabled' }}>
                        {hint}
                    </Box>
                )}
            </Typography>
            {children}
        </Stack>
    );
}

function TwoCol({ children }) {
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: '12px' }}>
            {children}
        </Box>
    );
}

function Field({ label, required, hint, children }) {
    return (
        <Stack sx={{ gap: '6px' }}>
            {label !== '' && (
                <Typography component="span" sx={{ fontSize: 12, fontWeight: 500, color: 'grey.700' }}>
                    {label}
                    {required && <Box component="em" sx={{ fontStyle: 'normal', color: '#B71D18', ml: '2px' }}>*</Box>}
                    {hint && !required && (
                        <Box component="em" sx={{ fontStyle: 'normal', fontWeight: 400, color: 'text.disabled', ml: '4px' }}>{hint}</Box>
                    )}
                </Typography>
            )}
            {children}
        </Stack>
    );
}

function CompactInput({ error, sx, ...props }) {
    return (
        <TextField
            size="small"
            fullWidth
            error={error}
            {...props}
            sx={{
                '& .MuiOutlinedInput-root': {
                    fontSize: 13,
                    bgcolor: 'background.paper',
                    borderRadius: '8px',
                },
                '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(145,158,171,.24)' },
                '& .MuiOutlinedInput-input': { py: '8px', px: '11px', color: 'text.primary' },
                '& .Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main', borderWidth: '1px' },
                ...sx,
            }}
        />
    );
}

export function EmSettingsTab({ onDirtyChange }) {
    const footerSWR = useGetEmailFooter();
    const [saved, setSaved] = useState(EM_EMPTY_FOOTER);
    const [footer, setFooter] = useState(EM_EMPTY_FOOTER);
    const [beErrors, setBeErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [previewSrc, setPreviewSrc] = useState('signups');
    const [previewBg, setPreviewBg] = useState('white');
    const [previewDev, setPreviewDev] = useState('desktop');

    const defaultFooter = useMemo(() => emBeToFooter(footerSWR.data?.default_footer), [footerSWR.data]);
    const isDefault = !!footerSWR.data?.is_default;

    useEffect(() => {
        const normalized = emBeToFooter(footerSWR.data?.footer);
        setSaved(normalized);
        setFooter(normalized);
    }, [footerSWR.data]);

    const dirty = useMemo(() => JSON.stringify(saved) !== JSON.stringify(footer), [saved, footer]);

    useEffect(() => { onDirtyChange?.(dirty); }, [dirty, onDirtyChange]);
    useEffect(() => () => onDirtyChange?.(false), [onDirtyChange]);

    const clearErr = (key) => setBeErrors((prev) => {
        if (!prev[key]) return prev;
        const rest = { ...prev };
        delete rest[key];
        return rest;
    });
    const set = (patch) => {
        setFooter((prev) => ({ ...prev, ...patch }));
        Object.keys(patch).forEach(clearErr);
    };
    const setHotline = (i, patch) => {
        setFooter((prev) => ({
            ...prev,
            hotlines: prev.hotlines.map((h, idx) => (idx === i ? { ...h, ...patch } : h)),
        }));
        Object.keys(patch).forEach((k) => clearErr(`hotlines.${i}.${k}`));
    };
    const addHotline = () => setFooter((prev) => (prev.hotlines.length >= 3
        ? prev
        : { ...prev, hotlines: [...prev.hotlines, { label: '', phone: '' }] }));
    const removeHotline = (i) => setFooter((prev) => ({
        ...prev,
        hotlines: prev.hotlines.filter((_, idx) => idx !== i),
    }));

    const handleSave = () => {
        if (submitting) return;
        setSubmitting(true);
        const promise = actionUpdateEmailFooter(footerToBe(footer))
            .then(() => { setSaved(footer); setBeErrors({}); })
            .catch((res) => { setBeErrors(res?.errors || {}); throw res; })
            .finally(() => { refreshEmailFooter(); });
        toast.promise(promise, {
            loading: 'Đang lưu cài đặt...',
            success: 'Đã lưu cài đặt chân email',
            error: (res) => res?.message || 'Lưu cài đặt thất bại',
        });
        promise.finally(() => setSubmitting(false)).catch(() => {});
    };
    const handleCancel = () => { setFooter(saved); setBeErrors({}); };
    const handleRestore = () => { setFooter(defaultFooter); setBeErrors({}); };

    const pvDraft = useMemo(
        () => ({
            ...PV_DRAFT,
            design: { ...PV_DRAFT.design, bg: previewBg },
            audience: { source: previewSrc },
        }),
        [previewSrc, previewBg]
    );

    return (
        <Card sx={{ borderRadius: 0, boxShadow: 'none', overflow: 'visible' }}>
            {footerSWR.loading && <LinearProgress sx={{ height: 2 }} />}
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', lg: 'minmax(420px, 560px) 1fr' },
                    borderTop: '1px solid rgba(145,158,171,.12)',
                    bgcolor: 'background.paper',
                    minHeight: 560,
                }}
            >
                <Box sx={{ borderRight: { lg: '1px solid rgba(145,158,171,.12)' }, pb: '12px' }}>
                    <Box sx={{ p: '16px 22px 14px', borderBottom: '1px solid rgba(145,158,171,.12)' }}>
                        <Typography component="div" sx={{ fontFamily: '"Barlow", sans-serif', fontSize: 15, fontWeight: 600, color: 'text.primary' }}>
                            Chân email dùng chung
                        </Typography>
                        <Typography component="div" sx={{ mt: '3px', fontSize: 12.5, color: 'text.disabled', lineHeight: 1.5 }}>
                            Áp dụng cho mọi email marketing, kể cả mẫu HTML. Sale không sửa được theo từng chiến dịch.
                        </Typography>
                    </Box>

                    <Section title="Thông tin công ty" hint="Bắt buộc">
                        <TwoCol>
                            <Field label="Tên công ty" required>
                                <CompactInput value={footer.company} onChange={(e) => set({ company: e.target.value })} inputProps={{ maxLength: 120 }} error={!!beErrors.company} helperText={beErrors.company} />
                            </Field>
                            <Field label="Mã số thuế">
                                <CompactInput value={footer.tax} onChange={(e) => set({ tax: e.target.value })} inputProps={{ maxLength: 20, inputMode: 'numeric' }} error={!!beErrors.tax} helperText={beErrors.tax} />
                            </Field>
                        </TwoCol>
                        <Field label="Địa chỉ" required>
                            <CompactInput value={footer.address} onChange={(e) => set({ address: e.target.value })} inputProps={{ maxLength: 200 }} error={!!beErrors.address} helperText={beErrors.address} />
                        </Field>
                    </Section>

                    <Section title="Liên hệ" hint="Cần ít nhất 1 kênh">
                        <Stack sx={{ gap: '8px' }}>
                            {footer.hotlines.map((h, i) => (
                                <Box key={i} sx={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr 32px', gap: '10px', alignItems: 'end' }}>
                                    <Field label={i ? '' : 'Hotline'}>
                                        <CompactInput value={h.phone} onChange={(e) => setHotline(i, { phone: e.target.value })} placeholder="0964 665 999" inputProps={{ inputMode: 'tel' }} error={!!beErrors[`hotlines.${i}.phone`]} helperText={beErrors[`hotlines.${i}.phone`]} />
                                    </Field>
                                    <Field label={i ? '' : 'Ghi chú'}>
                                        <CompactInput value={h.label} onChange={(e) => setHotline(i, { label: e.target.value })} placeholder="VD: Hà Nội" inputProps={{ maxLength: 30 }} error={!!beErrors[`hotlines.${i}.label`]} helperText={beErrors[`hotlines.${i}.label`]} />
                                    </Field>
                                    <IconButton
                                        onClick={() => removeHotline(i)}
                                        title="Xoá số này"
                                        aria-label="Xoá số hotline"
                                        sx={{
                                            width: 32, height: 36, borderRadius: '8px',
                                            color: 'text.disabled',
                                            '&:hover': { bgcolor: '#FFE9D5', color: '#B71D18' },
                                        }}
                                    >
                                        <Iconify icon="material-symbols-light:close" width={16} />
                                    </IconButton>
                                </Box>
                            ))}
                        </Stack>
                        {footer.hotlines.length < 3 && (
                            <Box
                                component="button"
                                type="button"
                                onClick={addHotline}
                                sx={{
                                    alignSelf: 'flex-start',
                                    display: 'inline-flex', alignItems: 'center', gap: '5px',
                                    border: '1px dashed', borderColor: 'rgba(145,158,171,.4)',
                                    bgcolor: 'transparent',
                                    borderRadius: '8px',
                                    padding: '5px 10px',
                                    fontSize: 12.5, fontWeight: 500,
                                    color: 'primary.dark',
                                    cursor: 'pointer',
                                    fontFamily: 'inherit',
                                    '&:hover': { bgcolor: 'primary.lighter', borderStyle: 'solid', borderColor: 'rgba(0,167,111,0.24)' },
                                }}
                            >
                                <Iconify icon="material-symbols-light:add" width={15} />
                                Thêm số hotline
                            </Box>
                        )}
                        <TwoCol>
                            <Field label="Email hỗ trợ">
                                <CompactInput type="email" value={footer.email} onChange={(e) => set({ email: e.target.value })} inputProps={{ maxLength: 120 }} error={!!beErrors.email} helperText={beErrors.email} />
                            </Field>
                            <Field label="Website">
                                <CompactInput value={footer.website} onChange={(e) => set({ website: e.target.value })} inputProps={{ maxLength: 80 }} error={!!beErrors.website} helperText={beErrors.website} />
                            </Field>
                        </TwoCol>
                    </Section>

                    <Section title="Lý do nhận email" hint="Theo nguồn người nhận của chiến dịch">
                        <Field label="Khách đăng ký mới" required>
                            <CompactInput value={footer.reasonSignups} onChange={(e) => set({ reasonSignups: e.target.value })} inputProps={{ maxLength: 160 }} error={!!beErrors.reasonSignups} helperText={beErrors.reasonSignups} />
                        </Field>
                        <Field label="Nhà bán hàng" required>
                            <CompactInput value={footer.reasonShops} onChange={(e) => set({ reasonShops: e.target.value })} inputProps={{ maxLength: 160 }} error={!!beErrors.reasonShops} helperText={beErrors.reasonShops} />
                        </Field>
                        <Box sx={{ display: 'flex', gap: '10px', alignItems: 'flex-start', p: '10px 12px', borderRadius: '10px', bgcolor: 'grey.100', border: '1px dashed', borderColor: 'rgba(145,158,171,.4)' }}>
                            <Iconify icon="material-symbols-light:lock-outline" width={16} sx={{ color: 'text.disabled', mt: '1px', flexShrink: 0 }} />
                            <Box>
                                <Box component="b" sx={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'text.primary' }}>
                                    Link “Hủy nhận email” luôn hiển thị
                                </Box>
                                <Box component="span" sx={{ fontSize: 12, color: 'text.disabled' }}>
                                    Đặt ngay sau lý do nhận email. Không thể tắt, kể cả với quản trị.
                                </Box>
                            </Box>
                        </Box>
                    </Section>

                    <Section title="Mạng xã hội" hint="Tuỳ chọn, để trống sẽ ẩn">
                        <TwoCol>
                            <Field label="Facebook">
                                <CompactInput type="url" value={footer.facebook} onChange={(e) => set({ facebook: e.target.value })} placeholder="https://www.facebook.com/…" error={!!beErrors.facebook} helperText={beErrors.facebook} />
                            </Field>
                            <Field label="TikTok">
                                <CompactInput type="url" value={footer.tiktok} onChange={(e) => set({ tiktok: e.target.value })} placeholder="https://www.tiktok.com/@…" error={!!beErrors.tiktok} helperText={beErrors.tiktok} />
                            </Field>
                            <Field label="YouTube">
                                <CompactInput type="url" value={footer.youtube} onChange={(e) => set({ youtube: e.target.value })} placeholder="https://www.youtube.com/@…" error={!!beErrors.youtube} helperText={beErrors.youtube} />
                            </Field>
                            <Field label="Zalo OA">
                                <CompactInput type="url" value={footer.zalo} onChange={(e) => set({ zalo: e.target.value })} placeholder="https://zalo.me/…" error={!!beErrors.zalo} helperText={beErrors.zalo} />
                            </Field>
                        </TwoCol>
                    </Section>

                    <Section title="Hiển thị">
                        <FormControlLabel
                            control={<Switch size="small" checked={footer.showTax} onChange={(_, v) => set({ showTax: v })} />}
                            label={<Typography component="span" sx={{ fontSize: 13, color: 'text.primary' }}>Hiện mã số thuế</Typography>}
                            sx={{ m: 0, gap: '10px' }}
                        />
                        <FormControlLabel
                            control={<Switch size="small" checked={footer.showCopy} onChange={(_, v) => set({ showCopy: v })} />}
                            label={
                                <Typography component="span" sx={{ fontSize: 13, color: 'text.primary' }}>
                                    Hiện dòng bản quyền{' '}
                                    <Box component="b" sx={{ fontWeight: 500, color: 'text.disabled', ml: '4px' }}>© {new Date().getFullYear()} {footer.company}</Box>
                                </Typography>
                            }
                            sx={{ m: 0, gap: '10px' }}
                        />
                    </Section>
                </Box>

                {/* `.zem-set-pv` của design: sticky top:0 — khi form (trái) scroll lên,
                     preview mail (phải) dính nguyên ở đầu panel để user vừa sửa chân email
                     vừa nhìn thấy mail cập nhật live. */}
                <Box
                    sx={{
                        display: 'flex', flexDirection: 'column',
                        bgcolor: 'grey.100',
                        minWidth: 0,
                        position: { lg: 'sticky' },
                        top: { lg: 0 },
                        alignSelf: { lg: 'start' },
                        maxHeight: { lg: 'calc(100vh - 60px)' },
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '10px 22px', borderBottom: '1px solid rgba(145,158,171,.12)', bgcolor: 'background.paper', flexWrap: 'wrap', rowGap: '8px', flexShrink: 0 }}>
                        <ZovSeg>
                            {[['signups', 'Khách đăng ký mới'], ['shops', 'Nhà bán hàng']].map(([v, lbl]) => (
                                <ZovSegBtn key={v} active={previewSrc === v} onClick={() => setPreviewSrc(v)}>{lbl}</ZovSegBtn>
                            ))}
                        </ZovSeg>
                        <Box sx={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <ZovSeg>
                                {EM_SET_PV_BGS.map((b) => (
                                    <ZovSegBtn key={b.k} active={previewBg === b.k} onClick={() => setPreviewBg(b.k)}>{b.lbl}</ZovSegBtn>
                                ))}
                            </ZovSeg>
                            <ZovSeg>
                                <ZovSegBtn active={previewDev === 'desktop'} onClick={() => setPreviewDev('desktop')}>Máy tính</ZovSegBtn>
                                <ZovSegBtn active={previewDev === 'mobile'} onClick={() => setPreviewDev('mobile')}>Điện thoại</ZovSegBtn>
                            </ZovSeg>
                        </Box>
                    </Box>
                    <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: '20px 24px 40px' }}>
                        <EmMailPreview draft={pvDraft} footer={footer} mobile={previewDev === 'mobile'} />
                    </Box>
                </Box>
            </Box>

            <Box
                sx={{
                    position: 'sticky', bottom: 0, zIndex: 5,
                    display: 'flex', alignItems: 'center', gap: '10px',
                    p: '12px 22px',
                    bgcolor: 'background.paper',
                    borderTop: '1px solid rgba(145,158,171,.12)',
                    boxShadow: '0 -4px 12px rgba(28,37,46,.05)',
                    flexWrap: 'wrap',
                }}
            >
                <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px', fontSize: 12.5, color: 'text.disabled' }}>
                    {dirty && <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#FFAB00' }} />}
                    {dirty
                        ? 'Có thay đổi chưa lưu'
                        : (isDefault ? 'Đang dùng thông tin mặc định từ zibu.vn' : 'Đã lưu cài đặt tuỳ chỉnh')}
                </Box>
                <Box
                    component="button"
                    type="button"
                    onClick={handleRestore}
                    sx={{
                        border: 0, bgcolor: 'transparent',
                        color: 'grey.700',
                        fontSize: 12.5, fontWeight: 500,
                        cursor: 'pointer',
                        padding: '6px 8px', borderRadius: '7px',
                        fontFamily: 'inherit',
                        '&:hover': { bgcolor: 'grey.100', color: 'text.primary' },
                    }}
                >
                    Khôi phục mặc định
                </Box>
                <Button size="small" variant="outlined" color="inherit" disabled={!dirty} onClick={handleCancel}>
                    Huỷ thay đổi
                </Button>
                <Button size="small" variant="contained" color="primary" disabled={!dirty || submitting} onClick={handleSave}>
                    Lưu cài đặt
                </Button>
            </Box>
        </Card>
    );
}
