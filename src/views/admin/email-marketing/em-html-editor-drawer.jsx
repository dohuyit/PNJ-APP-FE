'use client';

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import FormControlLabel from '@mui/material/FormControlLabel';

import { Iconify } from 'src/components/iconify';

import { EmMailPreview } from './elements/em-mail-preview';
import { emFormatHtml, emBuildInnerHtml } from './elements/em-build-html';
import { EM_TPL_CATS, EM_PAPER_FLAT_SX, EM_SELECT_MENU_PROPS } from './constants';

const DEFAULT_HTML = `<div style="padding:26px 28px 22px">
  <h1 style="margin:0 0 14px;font:800 24px/1.3 Arial,Helvetica,sans-serif;color:#161823">Tiêu đề email</h1>
  <p style="margin:0 0 14px;font:400 15px/1.65 Arial,Helvetica,sans-serif;color:#2b2d33">Chào {{ten}},</p>
  <p style="margin:0 0 14px;font:400 15px/1.65 Arial,Helvetica,sans-serif;color:#2b2d33">Nội dung HTML của bạn ở đây…</p>
</div>`;

const BLANK = { id: null, name: '', desc: '', category: 'news', html: DEFAULT_HTML };

const LEVEL_META = {
    err:  { bg: '#FFE9D5', fg: '#B71D18', icon: 'material-symbols-light:report-outline',    label: 'Lỗi' },
    warn: { bg: '#FFF5CC', fg: '#B76E00', icon: 'material-symbols-light:info-outline',       label: 'Cảnh báo' },
    info: { bg: '#D0F2FF', fg: '#0C53B7', icon: 'material-symbols-light:lightbulb-outline',  label: 'Gợi ý' },
};

function BeErrorPanel({ error, onClose }) {
    const check = error?.errors?.html_check;
    const items = Array.isArray(check?.items) ? check.items : [];
    const title = error?.message || 'HTML mẫu còn lỗi';
    const errCount = items.filter((i) => i.level === 'err').length;
    const hasErr = errCount > 0;
    return (
        <Box
            sx={{
                borderBottom: '1px solid rgba(145,158,171,.12)',
                bgcolor: hasErr ? '#FFF5F0' : '#FFFBEB',
                px: '18px', py: '12px',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <Box
                    sx={{
                        width: 28, height: 28, borderRadius: '50%',
                        display: 'grid', placeItems: 'center', flexShrink: 0,
                        bgcolor: hasErr ? '#FFE9D5' : '#FFF5CC',
                        color: hasErr ? '#B71D18' : '#B76E00',
                    }}
                >
                    <Iconify icon={hasErr ? 'material-symbols-light:report-outline' : 'material-symbols-light:info-outline'} width={18} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <Typography component="span" sx={{ fontSize: 13.5, fontWeight: 700, color: hasErr ? '#B71D18' : '#B76E00' }}>
                            {title}
                        </Typography>
                        {check?.size_kb != null && (
                            <Box sx={{ display: 'inline-flex', alignItems: 'center', px: '7px', py: '1px', borderRadius: '999px', bgcolor: 'rgba(22,24,35,0.06)', fontSize: 11, fontWeight: 600, color: 'text.secondary' }}>
                                {check.size_kb} KB
                            </Box>
                        )}
                    </Box>
                    {items.length > 0 && (
                        <Stack spacing={0.75} sx={{ mt: '8px' }}>
                            {items.map((it, i) => {
                                const m = LEVEL_META[it.level] || LEVEL_META.info;
                                return (
                                    <Box key={i} sx={{ display: 'flex', alignItems: 'flex-start', gap: '8px', p: '7px 10px', borderRadius: '8px', bgcolor: m.bg, color: m.fg }}>
                                        <Iconify icon={m.icon} width={15} sx={{ mt: '1px', flexShrink: 0 }} />
                                        <Box sx={{ fontSize: 12.5, lineHeight: 1.5, color: m.fg }}>{it.message}</Box>
                                    </Box>
                                );
                            })}
                        </Stack>
                    )}
                </Box>
                <IconButton size="small" onClick={onClose} aria-label="Đóng cảnh báo" sx={{ flexShrink: 0, color: 'text.disabled' }}>
                    <Iconify icon="material-symbols-light:close" width={16} />
                </IconButton>
            </Box>
        </Box>
    );
}

const CODE_SX = {
    fontFamily: '"JetBrains Mono", ui-monospace, Menlo, monospace',
    fontSize: 12.5,
    lineHeight: 1.6,
    bgcolor: '#161823',
    color: '#e6e7ee',
    '& textarea': {
        bgcolor: 'transparent',
        color: 'inherit',
        resize: 'none',
        border: 0,
        outline: 'none',
        whiteSpace: 'pre',
    },
};

export function EmHtmlEditorDrawer({ open, initial, onClose, onSave, onDelete }) {
    const [state, setState] = useState(BLANK);
    const [fmtState, setFmtState] = useState('idle');
    const [rawSnapshot, setRawSnapshot] = useState(null);
    const [mobileView, setMobileView] = useState('code');
    const [submitting, setSubmitting] = useState(false);
    const [beError, setBeError] = useState(null);

    useEffect(() => {
        if (!open) return undefined;
        setSubmitting(false);
        setBeError(null);
        if (!initial) { setState(BLANK); setMobileView('code'); return undefined; }
        setMobileView('code');
        const seed = emBuildInnerHtml(initial) || DEFAULT_HTML;
        const cat = initial.category || initial.cat;
        setState({
            id: initial.id || null,
            name: initial.name || '',
            desc: initial.desc || '',
            category: cat && cat !== 'blank' ? cat : 'news',
            html: seed,
        });
        let cancelled = false;
        setFmtState('busy');
        setRawSnapshot(seed);
        emFormatHtml(seed).then((pretty) => {
            if (cancelled) return;
            if (pretty) setState((prev) => ({ ...prev, html: pretty }));
            setFmtState('done');
        }).catch(() => {
            if (!cancelled) setFmtState('idle');
        });
        return () => { cancelled = true; };
    }, [open, initial]);

    const set = (patch) => { setState((prev) => ({ ...prev, ...patch })); setBeError(null); };
    const handleHtmlChange = (nextHtml) => {
        if (fmtState === 'done') setFmtState('idle');
        setRawSnapshot(nextHtml);
        setState((prev) => ({ ...prev, html: nextHtml }));
        setBeError(null);
    };
    const handleFormatToggle = async (checked) => {
        if (!checked) {
            if (rawSnapshot != null) setState((prev) => ({ ...prev, html: rawSnapshot }));
            setFmtState('idle');
            return;
        }
        setRawSnapshot(state.html);
        setFmtState('busy');
        try {
            const pretty = await emFormatHtml(state.html);
            if (pretty) setState((prev) => ({ ...prev, html: pretty }));
            setFmtState('done');
        } catch {
            setFmtState('err');
        }
    };

    const designSrc = initial?.content?.design || initial?.design || {};
    const previewDraft = {
        design: {
            hero: null,
            bg: designSrc.bg || 'white',
            accent: designSrc.accent || '#fe2c55',
        },
        body: state.html,
        audience: initial?.suggested_audience || initial?.audience || { source: 'signups' },
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth={false}
            fullWidth
            PaperProps={{
                sx: {
                    width: { xs: '100vw', sm: 'calc(100vw - 48px)' },
                    height: { xs: '100vh', sm: 'calc(100vh - 48px)' },
                    maxWidth: 'none',
                    m: { xs: 0, sm: 3 },
                    borderRadius: { xs: 0, sm: '12px' },
                    display: 'flex',
                    flexDirection: 'column',
                    ...EM_PAPER_FLAT_SX,
                },
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: '12px 18px', borderBottom: '1px solid rgba(145,158,171,.12)', flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '4px', px: '8px', py: '3px', borderRadius: '6px', bgcolor: 'warning.lighter', color: 'warning.dark', fontSize: 11, fontWeight: 600, flexShrink: 0 }}>
                        <Iconify icon="material-symbols-light:lock-outline" width={12} />
                        <span>Quản trị</span>
                    </Box>
                    <Typography
                        component="div"
                        sx={{
                            fontFamily: '"Barlow", sans-serif',
                            fontSize: 15, fontWeight: 600,
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                            minWidth: 0,
                        }}
                    >
                        {state.id ? 'Sửa HTML mẫu email' : 'Tạo mẫu bằng HTML'}
                    </Typography>
                </Box>
                <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
                    {state.id && !initial?.is_system && (
                        <Button size="small" variant="text" color="error" disabled={submitting} onClick={() => onDelete?.(state)} startIcon={<Iconify icon="material-symbols-light:delete-outline" width={16} />}>
                            Xoá mẫu
                        </Button>
                    )}
                    <Button size="small" variant="outlined" color="inherit" disabled={submitting} onClick={onClose}>Huỷ</Button>
                    <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        disabled={submitting}
                        onClick={async () => {
                            if (submitting) return;
                            setSubmitting(true);
                            setBeError(null);
                            try { await onSave?.(state); onClose?.(); }
                            catch (res) { setBeError(res || null); }
                            finally { setSubmitting(false); }
                        }}
                    >
                        Lưu mẫu
                    </Button>
                </Stack>
                <IconButton size="small" disabled={submitting} onClick={onClose} sx={{ flexShrink: 0 }}>
                    <Iconify icon="material-symbols-light:close" width={20} />
                </IconButton>
            </Box>

            <Box sx={{ p: '12px 18px', borderBottom: '1px solid rgba(145,158,171,.12)', display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1.2fr 1.6fr 1fr' }, gap: 1.5 }}>
                <Stack spacing={0.5}>
                    <Typography component="div" sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary' }}>
                        Tên mẫu <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                    </Typography>
                    <TextField size="small" value={state.name} onChange={(e) => set({ name: e.target.value })} inputProps={{ maxLength: 60 }} sx={{ '& .MuiOutlinedInput-input': { py: '8px', fontSize: 13 } }} />
                </Stack>
                <Stack spacing={0.5}>
                    <Typography component="div" sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary' }}>Mô tả ngắn</Typography>
                    <TextField size="small" value={state.desc} onChange={(e) => set({ desc: e.target.value })} inputProps={{ maxLength: 90 }} sx={{ '& .MuiOutlinedInput-input': { py: '8px', fontSize: 13 } }} />
                </Stack>
                <Stack spacing={0.5}>
                    <Typography component="div" sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary' }}>Nhóm</Typography>
                    <Select size="small" value={state.category} onChange={(e) => set({ category: e.target.value })} MenuProps={EM_SELECT_MENU_PROPS} sx={{ fontSize: 13, height: 36, '& .MuiSelect-select': { py: '8px', px: '11px' } }}>
                        {Object.entries(EM_TPL_CATS).filter(([k]) => k !== 'blank').map(([k, lbl]) => (
                            <MenuItem key={k} value={k} sx={{ fontSize: 13 }}>{lbl}</MenuItem>
                        ))}
                    </Select>
                </Stack>
            </Box>

            {beError && <BeErrorPanel error={beError} onClose={() => setBeError(null)} />}

            <Box sx={{ display: { xs: 'flex', md: 'none' }, borderBottom: '1px solid rgba(145,158,171,.12)' }}>
                {[['code', 'HTML'], ['preview', 'Xem trước']].map(([k, lbl]) => (
                    <Box
                        key={k}
                        component="button"
                        type="button"
                        onClick={() => setMobileView(k)}
                        sx={{
                            flex: 1,
                            border: 0,
                            bgcolor: 'transparent',
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                            fontSize: 13, fontWeight: 600,
                            color: mobileView === k ? 'primary.dark' : 'text.secondary',
                            padding: '10px 12px',
                            borderBottom: '2px solid',
                            borderColor: mobileView === k ? 'primary.main' : 'transparent',
                        }}
                    >
                        {lbl}
                    </Box>
                ))}
            </Box>

            <Box sx={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
                <Box sx={{ display: { xs: mobileView === 'code' ? 'flex' : 'none', md: 'flex' }, flexDirection: 'column', borderRight: { md: '1px solid rgba(145,158,171,.12)' }, minHeight: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: '8px 14px', borderBottom: '1px solid rgba(145,158,171,.12)', minWidth: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, flex: 1, minWidth: 0, flexWrap: 'wrap', rowGap: '2px' }}>
                            <Typography component="div" sx={{ fontSize: 12, fontWeight: 600, color: 'text.secondary', flexShrink: 0 }}>HTML phần thân email</Typography>
                            <Typography
                                component="em"
                                sx={{
                                    fontStyle: 'normal', fontSize: 11.5, color: 'text.disabled',
                                    display: { xs: 'none', md: 'inline' },
                                }}
                            >
                                Phần đầu &ldquo;PNJ&rdquo;, nền email và chân có link hủy nhận do hệ thống tự thêm
                            </Typography>
                        </Box>
                        <FormControlLabel
                            sx={{
                                flexShrink: 0, m: 0, gap: '2px',
                                '& .MuiFormControlLabel-label': { display: 'inline-flex', alignItems: 'center', gap: '4px', lineHeight: 1 },
                            }}
                            control={
                                <Checkbox
                                    size="small"
                                    checked={fmtState === 'done'}
                                    disabled={fmtState === 'busy'}
                                    onChange={(e) => handleFormatToggle(e.target.checked)}
                                    sx={{ p: '4px' }}
                                />
                            }
                            label={
                                <>
                                    <Iconify icon="material-symbols-light:format-align-left" width={14} />
                                    <Box component="span" sx={{ fontSize: 12.5, fontWeight: 500, color: fmtState === 'err' ? 'error.dark' : 'text.secondary' }}>
                                        {fmtState === 'busy' ? 'Đang format…' : fmtState === 'err' ? 'Format lỗi' : 'Format'}
                                    </Box>
                                </>
                            }
                        />
                    </Box>
                    <Box sx={{ flex: 1, minHeight: 0, display: 'flex', ...CODE_SX }}>
                        <Box
                            component="textarea"
                            value={state.html}
                            onChange={(e) => handleHtmlChange(e.target.value)}
                            spellCheck={false}
                            wrap="off"
                            sx={{ flex: 1, p: 1.5 }}
                        />
                    </Box>
                </Box>

                <Box sx={{ display: { xs: mobileView === 'preview' ? 'flex' : 'none', md: 'flex' }, flexDirection: 'column', bgcolor: 'grey.100', minHeight: 0 }}>
                    <Stack direction="row" alignItems="center" sx={{ p: '8px 18px', borderBottom: '1px solid rgba(145,158,171,.12)', bgcolor: 'background.paper' }}>
                        <Typography component="div" sx={{ fontSize: 12, fontWeight: 500, color: 'text.disabled' }}>
                            Xem trước (đã lọc an toàn, dữ liệu mẫu)
                        </Typography>
                    </Stack>
                    <Box sx={{ flex: 1, overflow: 'auto', p: '20px 24px 40px' }}>
                        <Box
                            sx={{
                                maxWidth: 640, mx: 'auto',
                                borderRadius: '12px', overflow: 'hidden',
                                border: '1px solid', borderColor: 'rgba(145,158,171,.12)',
                            }}
                        >
                            <EmMailPreview draft={previewDraft} />
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Dialog>
    );
}
