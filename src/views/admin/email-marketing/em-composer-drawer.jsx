'use client';

import { toast } from 'sonner';
import { useRef, useMemo, useState, useEffect, useDeferredValue } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import Popover from '@mui/material/Popover';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { FormDrawer } from 'src/components/common/form-drawer';

import {
    useGetEmailFooter,
    useGetEmailTemplates,
    actionUploadEmailAsset,
    useGetEmailCampaignDetail,
    useGetEmailAudiencePreview,
} from 'src/actions/admin/email-marketing';

import { ZPill } from 'src/components/z-pill';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

import { useAuthContext } from 'src/auth/pnj/use-auth-context';

import { emMerge, emBeToFooter } from './utils';
import { EmRte } from './elements/em-rte';
import { EmFileSource } from './elements/em-file-source';
import { EmRecipientsModal } from './em-recipients-modal';
import { EmMailPreview } from './elements/em-mail-preview';
import { EmConfirmDialog } from './elements/em-confirm-dialog';
import { emBgPatternCss } from './elements/em-hero-svg';
import { HeroPreview } from './elements/em-hero-preview';
import {
    EM_BGS,
    EM_HEROES,
    EM_SENDERS,
    EM_ACCENTS,
    EM_STATUS_META,
    EM_SEG_FILTERS,
    EM_SOURCE_META,
    emSanitizeFilters,
    EM_SELECT_MENU_PROPS,
} from './constants';

const BLANK_DRAFT = {
    id: null,
    tpl: 'blank',
    name: '',
    status: 'draft',
    seg: { src: 'signups', f: {}, file: null, consent: false, consent_by: null, consent_at: null },
    design: { hero: null, bg: 'white', accent: '#fe2c55' },
    from: 'sales',
    reply: 'phongkinhdoanh@zenodigital.vn',
    subject: '',
    pre: '',
    heading: '',
    body: '<p>Chào {{ten}},</p><p><br/></p>',
    extras: null,
    cta: '',
    url: '',
    when: 'now',
    atInput: '',
    excluded: [],
    lastTest: null,
};

function heroBeToInternal(design = {}) {
    const h = design.hero;
    if (h && typeof h === 'object') {
        if (h.type === 'custom') return { hero: 'custom', heroSrc: h.url };
        return { hero: h.key || null, heroSrc: null };
    }
    return { hero: h || null, heroSrc: design.heroSrc || design.hero_src || null };
}

function heroInternalToBe(hero, heroSrc) {
    if (hero === 'custom') return { type: 'custom', url: heroSrc || '' };
    if (hero) return { type: 'preset', key: hero };
    return null;
}

function beToInternal(be, templates = []) {
    if (!be) return BLANK_DRAFT;
    const tpl = be.template_id || be.tpl
        ? templates.find((t) => t.id === (be.template_id || be.tpl) || t.key === (be.template_id || be.tpl))
        : null;
    const content = be.content || tpl?.content || {};
    const design = content.design || {};
    const heroPart = heroBeToInternal(design);
    const aud = be.audience || tpl?.suggested_audience || null;
    const audSrc = aud?.source || 'signups';
    const seg = {
        src: audSrc,
        f: emSanitizeFilters(audSrc, aud?.filters || {}),
        file: audSrc === 'file' ? (aud?.import || null) : null,
        consent: audSrc === 'file' ? !!aud?.import?.consent?.by : false,
        consent_by: aud?.import?.consent?.by || null,
        consent_at: aud?.import?.consent?.at || null,
    };
    const scheduled = be.scheduled_at;
    const atInput = scheduled
        ? new Date(scheduled * 1000).toISOString().slice(0, 16)
        : (be.atInput || '');
    return {
        id: be.id || null,
        tpl: be.template_id || be.tpl || tpl?.id || 'blank',
        name: be.name || '',
        status: be.status || 'draft',
        seg,
        design: {
            ...heroPart,
            bg: design.bg || 'white',
            accent: design.accent || '#fe2c55',
        },
        from: be.from || 'sales',
        reply: be.reply_to || be.reply || 'phongkinhdoanh@zenodigital.vn',
        subject: be.subject ?? tpl?.subject ?? '',
        pre: be.preheader ?? be.pre ?? tpl?.preheader ?? '',
        heading: content.heading ?? be.heading ?? '',
        body: content.body_html ?? content.html ?? be.body ?? '',
        extras: content.extras !== undefined ? content.extras : (be.extras ?? null),
        cta: content.cta?.text ?? be.cta ?? '',
        url: content.cta?.url ?? be.url ?? '',
        when: be.when || (scheduled ? 'later' : 'now'),
        atInput,
        excluded: aud?.excluded_emails || be.excluded || [],
        lastTest: be.lastTest || be.last_test || null,
    };
}

function internalToBe(d) {
    const src = d.seg?.src || 'signups';
    const audience = src === 'file'
        ? (() => {
            const f = d.seg?.file;
            const consentBy = d.seg?.consent ? (d.seg?.consent_by || undefined) : undefined;
            const consentAt = d.seg?.consent ? (d.seg?.consent_at || Math.floor(Date.now() / 1000)) : undefined;
            return {
                source: 'file',
                excluded_emails: d.excluded || [],
                import: {
                    import_id: f?._id || undefined,
                    consent: consentBy ? { by: consentBy, at: consentAt } : undefined,
                },
            };
        })()
        : {
            source: src,
            filters: emSanitizeFilters(src, d.seg?.f || {}),
            excluded_emails: d.excluded || [],
        };
    return {
        template_id: d.tpl && d.tpl !== 'blank' ? d.tpl : undefined,
        name: d.name,
        reply_to: d.reply,
        subject: d.subject,
        preheader: d.pre,
        audience,
        content: {
            design: {
                hero: heroInternalToBe(d.design?.hero, d.design?.heroSrc),
                bg: d.design?.bg || 'white',
                accent: d.design?.accent || '#fe2c55',
            },
            heading: d.heading || '',
            body_html: d.body || '',
            extras: d.extras ?? null,
            cta: { text: d.cta || '', url: d.url || '' },
        },
    };
}

const EM_BORDER = 'rgba(145,158,171,.12)';

// Card-style section — mỗi step là 1 card trắng, có border gold-nhạt, bo tròn,
// giãn cách giữa card là 12px ở page bg pearl (champagne nhạt).
const STEP_SX = {
    p: '18px 22px',
    m: '12px 16px 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: '#EDE2C4',  // champagne border
    borderRadius: '12px',
    boxShadow: '0 1px 2px rgba(201, 169, 97, 0.04)',
    '&:last-child': { mb: '16px' },
};
const STEP_H_SX = {
    display: 'flex', alignItems: 'center', gap: '10px',
    fontFamily: '"Barlow", sans-serif', fontSize: 14, fontWeight: 700, color: '#1A3C5A',
    pb: '8px',
    borderBottom: '1px dashed #EDE2C4',
};
const STEP_NUM_SX = {
    width: 26, height: 26, borderRadius: '50%',
    display: 'grid', placeItems: 'center',
    bgcolor: '#C9A961', color: '#FFFFFF',
    fontSize: 12, fontWeight: 800, fontFamily: '"Barlow", sans-serif',
    flexShrink: 0,
    boxShadow: '0 2px 4px rgba(201, 169, 97, 0.35)',
};

const FIELD_INPUT_SX = {
    width: '100%',
    boxSizing: 'border-box',
    border: '1px solid',
    borderColor: 'rgba(145,158,171,.24)',
    borderRadius: '8px',
    bgcolor: 'background.paper',
    padding: '8px 11px',
    fontSize: 13, fontWeight: 400,
    color: 'text.primary',
    fontFamily: 'inherit',
    outline: 'none',
    '&:focus': { borderColor: 'primary.main', boxShadow: '0 0 0 3px #DBF6E9' },
    '&::placeholder': { color: 'text.disabled' },
};

const HINT_SX = { fontStyle: 'normal', fontSize: 11.5, color: 'text.disabled' };

function ZovSeg({ children }) {
    return (
        <Box
            sx={{
                display: 'inline-flex',
                flexWrap: 'wrap',
                gap: '2px',
                p: '2px',
                bgcolor: 'grey.100',
                borderRadius: '8px',
                alignSelf: 'flex-start',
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
                display: 'inline-flex',
                gap: '6px',
                alignItems: 'center',
                '&:hover': { color: 'text.primary' },
            }}
        >
            {children}
        </Box>
    );
}

function ZemChip({ active, children, onClick }) {
    return (
        <Box
            component="button"
            type="button"
            onClick={onClick}
            sx={{
                border: '1px solid',
                borderColor: active ? 'rgba(0,167,111,0.24)' : 'divider',
                bgcolor: active ? 'primary.lighter' : 'background.paper',
                color: active ? 'primary.dark' : 'grey.700',
                borderRadius: '999px',
                padding: '4px 11px',
                fontSize: 12, fontWeight: 500,
                cursor: 'pointer',
                transition: 'all .12s',
                '&:hover': { borderColor: active ? 'rgba(0,167,111,0.24)' : 'text.disabled', color: active ? 'primary.dark' : 'text.primary' },
            }}
        >
            {children}
        </Box>
    );
}

function Field({ label, required, hint, error, children }) {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <Typography component="span" sx={{ fontSize: 12, fontWeight: 500, color: 'grey.700' }}>
                {label}
                {required && <Box component="em" sx={{ fontStyle: 'normal', color: '#B71D18', ml: '2px' }}>*</Box>}
                {hint && <Box component="em" sx={{ fontStyle: 'normal', fontWeight: 400, color: 'text.disabled', ml: '4px' }}>{hint}</Box>}
            </Typography>
            {children}
            {error && (
                <Typography component="span" sx={{ fontSize: 11.5, color: 'error.main', mt: '2px' }}>
                    {error}
                </Typography>
            )}
        </Box>
    );
}

function BaseInput({ sx, error, ...props }) {
    return <Box component="input" sx={{ ...FIELD_INPUT_SX, ...(error ? { borderColor: 'error.main', '&:focus': { borderColor: 'error.main', boxShadow: '0 0 0 3px rgba(183,29,24,.18)' } } : null), ...sx }} {...props} />;
}

function BaseTextarea({ sx, ...props }) {
    return (
        <Box
            component="textarea"
            sx={{
                ...FIELD_INPUT_SX,
                resize: 'vertical',
                minHeight: 76,
                lineHeight: 1.6,
                fontFamily: 'inherit',
                ...sx,
            }}
            {...props}
        />
    );
}

const EXTRAS_TITLE = {
    steps:    'Các bước',
    benefits: 'Lợi ích nổi bật',
    news:     'Bài viết trong bản tin',
    coupon:   'Mã ưu đãi',
    event:    'Thông tin sự kiện',
};

function ExtrasEditor({ extras, onChange }) {
    if (!extras || !EXTRAS_TITLE[extras.type]) return null;
    const title = EXTRAS_TITLE[extras.type];
    const patch = (p) => onChange({ ...extras, ...p });
    const linesLabel = extras.type === 'steps' ? 'Mỗi dòng một bước' : 'Mỗi dòng một lợi ích';

    return (
        <Box
            sx={{
                display: 'flex', flexDirection: 'column', gap: '10px',
                p: '12px 14px',
                border: '1px solid', borderColor: 'divider',
                borderRadius: '10px',
                bgcolor: 'grey.100',
            }}
        >
            <Box sx={{ fontSize: 12, fontWeight: 600, color: 'grey.700' }}>{title}</Box>

            {(extras.type === 'steps' || extras.type === 'benefits') && (
                <Field label={linesLabel}>
                    <BaseTextarea
                        rows={3}
                        value={(extras.items || []).map((i) => i.t).join('\n')}
                        onChange={(e) => {
                            const items = e.target.value
                                .split('\n')
                                .map((t) => ({ t: t.trim() }))
                                .filter((i) => i.t);
                            patch({ items });
                        }}
                    />
                </Field>
            )}

            {extras.type === 'news' && (extras.items || []).map((it, i) => (
                <Box key={i} sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: '12px' }}>
                    <Field label={`Bài ${i + 1} · tiêu đề`}>
                        <BaseInput
                            value={it.t || ''}
                            onChange={(e) => {
                                const items = extras.items.map((x, idx) => (idx === i ? { ...x, t: e.target.value } : x));
                                patch({ items });
                            }}
                        />
                    </Field>
                    <Field label="Mô tả ngắn">
                        <BaseInput
                            value={it.d || ''}
                            onChange={(e) => {
                                const items = extras.items.map((x, idx) => (idx === i ? { ...x, d: e.target.value } : x));
                                patch({ items });
                            }}
                        />
                    </Field>
                </Box>
            ))}

            {extras.type === 'coupon' && (
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: '12px' }}>
                    <Field label="Mã">
                        <BaseInput value={extras.code || ''} onChange={(e) => patch({ code: e.target.value })} placeholder="VD: ZIBU20" />
                    </Field>
                    <Field label="Điều kiện / ghi chú">
                        <BaseInput value={extras.note || ''} onChange={(e) => patch({ note: e.target.value })} />
                    </Field>
                </Box>
            )}

            {extras.type === 'event' && (
                <>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: '12px' }}>
                        <Field label="Ngày">
                            <BaseInput value={extras.date || ''} onChange={(e) => patch({ date: e.target.value })} />
                        </Field>
                        <Field label="Giờ">
                            <BaseInput value={extras.time || ''} onChange={(e) => patch({ time: e.target.value })} />
                        </Field>
                    </Box>
                    <Field label="Hình thức / địa điểm">
                        <BaseInput value={extras.place || ''} onChange={(e) => patch({ place: e.target.value })} />
                    </Field>
                </>
            )}
        </Box>
    );
}

function Section({ step, title, children }) {
    return (
        <Box sx={STEP_SX}>
            <Box sx={STEP_H_SX}>
                <Box sx={STEP_NUM_SX}>{step}</Box>
                {title}
            </Box>
            {children}
        </Box>
    );
}

function TemplateMini({ tpl, selected, onClick }) {
    const design = tpl.content?.design || tpl.design || {};
    const previewBg = EM_BGS.find((b) => b.key === design.bg) || EM_BGS[0];
    const bgCss = emBgPatternCss(design.bg) || previewBg.css;
    const accent = design.accent || '#fe2c55';
    const heroRaw = design.hero;
    const hero = heroRaw && typeof heroRaw === 'object'
        ? (heroRaw.type === 'custom' ? null : heroRaw.key)
        : heroRaw;
    return (
        <Box
            component="button"
            type="button"
            onClick={onClick}
            title={tpl.desc}
            role="option"
            aria-selected={selected}
            sx={{
                border: '1px solid',
                borderColor: selected ? 'primary.main' : 'divider',
                boxShadow: selected ? '0 0 0 2px rgba(0,167,111,0.24)' : 'none',
                borderRadius: '10px',
                p: '6px',
                bgcolor: 'background.paper',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                alignItems: 'stretch',
                textAlign: 'left',
                transition: 'border-color .12s, box-shadow .12s',
                '&:hover': { borderColor: selected ? 'primary.main' : 'text.disabled' },
            }}
        >
            <Box
                sx={{
                    display: 'block',
                    width: '100%',
                    boxSizing: 'border-box',
                    aspectRatio: '600 / 260',
                    borderRadius: '6px',
                    background: bgCss,
                    overflow: 'hidden',
                    position: 'relative',
                }}
            >
                {hero ? (
                    <HeroPreview heroKey={hero} accent={accent} compact />
                ) : (
                    <Box sx={{ p: '10px 12px', boxSizing: 'border-box', width: '100%', height: '100%', bgcolor: '#fff' }}>
                        <Box sx={{ display: 'block', height: 6, width: '62%', borderRadius: '2px', bgcolor: accent, mb: '7px' }} />
                        <Box sx={{ display: 'block', height: 4, width: '92%', borderRadius: '2px', bgcolor: '#e5e6ea', mb: '5px' }} />
                        <Box sx={{ display: 'block', height: 4, width: '74%', borderRadius: '2px', bgcolor: '#e5e6ea', mb: '5px' }} />
                        <Box sx={{ display: 'block', height: 4, width: '92%', borderRadius: '2px', bgcolor: '#e5e6ea' }} />
                    </Box>
                )}
            </Box>
            <Box component="span" sx={{ fontSize: 11.5, fontWeight: 500, color: selected ? 'primary.dark' : 'grey.700', lineHeight: 1.3 }}>
                {tpl.name}
            </Box>
        </Box>
    );
}

function HeroPicker({ value, heroSrc, accent, onPick }) {
    const hasCustom = !!heroSrc;
    const customOn = value === 'custom' && hasCustom;
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
            <Box
                component="button"
                type="button"
                aria-pressed={!value}
                onClick={() => onPick(null)}
                sx={{
                    border: '1px solid',
                    borderColor: !value ? 'primary.main' : 'divider',
                    boxShadow: !value ? '0 0 0 2px rgba(0,167,111,0.24)' : 'none',
                    bgcolor: 'grey.100',
                    borderRadius: '8px',
                    p: 0,
                    overflow: 'hidden',
                    aspectRatio: '600 / 260',
                    cursor: 'pointer',
                    display: 'grid', placeItems: 'center',
                    transition: 'border-color .12s, box-shadow .12s',
                    '&:hover': { borderColor: !value ? 'primary.main' : 'text.disabled' },
                }}
            >
                <Box component="span" sx={{ fontSize: 11.5, fontWeight: 500, color: 'text.disabled' }}>
                    Không ảnh
                </Box>
            </Box>
            {EM_HEROES.map((h) => {
                const on = value === h.key;
                return (
                    <Box
                        key={h.key}
                        component="button"
                        type="button"
                        aria-pressed={on}
                        title={h.label}
                        onClick={() => onPick(h.key)}
                        sx={{
                            border: '1px solid',
                            borderColor: on ? 'primary.main' : 'divider',
                            boxShadow: on ? '0 0 0 2px rgba(0,167,111,0.24)' : 'none',
                            borderRadius: '8px',
                            p: 0,
                            overflow: 'hidden',
                            aspectRatio: '600 / 260',
                            cursor: 'pointer',
                            bgcolor: 'grey.100',
                            transition: 'border-color .12s, box-shadow .12s',
                            '&:hover': { borderColor: on ? 'primary.main' : 'text.disabled' },
                        }}
                    >
                        <HeroPreview heroKey={h.key} accent={accent} />
                    </Box>
                );
            })}
            {hasCustom && (
                <Box
                    component="button"
                    type="button"
                    aria-pressed={customOn}
                    title="Ảnh của bạn"
                    onClick={() => onPick('custom')}
                    sx={{
                        border: '1px solid',
                        borderColor: customOn ? 'primary.main' : 'divider',
                        boxShadow: customOn ? '0 0 0 2px rgba(0,167,111,0.24)' : 'none',
                        borderRadius: '8px',
                        p: 0,
                        overflow: 'hidden',
                        aspectRatio: '600 / 260',
                        cursor: 'pointer',
                        bgcolor: 'grey.100',
                        '&:hover': { borderColor: customOn ? 'primary.main' : 'text.disabled' },
                    }}
                >
                    <Box component="img" src={heroSrc} alt="Ảnh đã tải lên" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </Box>
            )}
        </Box>
    );
}

function BgPicker({ value, onPick }) {
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
            {EM_BGS.map((b) => {
                const on = value === b.key;
                const swatchBg = emBgPatternCss(b.key) || b.css;
                return (
                    <Box
                        key={b.key}
                        component="button"
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => onPick(b.key)}
                        title={b.label}
                        sx={{
                            border: '1px solid',
                            borderColor: on ? 'primary.main' : 'divider',
                            boxShadow: on ? '0 0 0 2px rgba(0,167,111,0.24)' : 'none',
                            borderRadius: '9px',
                            p: '4px 4px 5px',
                            bgcolor: 'background.paper',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px',
                            minWidth: 0,
                        }}
                    >
                        <Box sx={{ display: 'block', width: '100%', height: 34, borderRadius: '6px', border: '1px solid rgba(22,24,35,.08)', background: swatchBg }} />
                        <Box component="em" sx={{ fontStyle: 'normal', fontSize: 11, fontWeight: 500, color: 'grey.700', textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {b.label}
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
}

function AccentPicker({ value, onPick }) {
    const custom = !EM_ACCENTS.includes(value);
    const anchorRef = useRef(null);
    const [open, setOpen] = useState(false);
    const [hexInput, setHexInput] = useState(value);

    useEffect(() => { setHexInput(value); }, [value]);

    const handleHexCommit = (next) => {
        const v = String(next || '').trim();
        if (/^#?[0-9a-f]{6}$/i.test(v)) onPick(v.startsWith('#') ? v : `#${v}`);
        else setHexInput(value);
    };

    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {EM_ACCENTS.map((c) => {
                const on = value === c;
                return (
                    <Box
                        key={c}
                        component="button"
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => onPick(c)}
                        title={c}
                        sx={{
                            width: 30, height: 30, borderRadius: '50%',
                            border: '2px solid #fff',
                            boxShadow: on
                                ? '0 0 0 2px #1C252E'
                                : '0 0 0 1px rgba(145,158,171,.12)',
                            bgcolor: c,
                            p: 0,
                            cursor: 'pointer',
                            display: 'grid', placeItems: 'center',
                        }}
                    />
                );
            })}
            <Box
                ref={anchorRef}
                component="button"
                type="button"
                title="Chọn màu khác"
                onClick={() => setOpen(true)}
                sx={{
                    position: 'relative',
                    width: 30, height: 30, borderRadius: '50%',
                    border: '2px solid #fff',
                    boxShadow: custom ? '0 0 0 2px #1C252E' : '0 0 0 1px rgba(145,158,171,.12)',
                    background: custom ? value : 'conic-gradient(#fe2c55, #f5a623, #00A76F, #25f4ee, #7C3AED, #fe2c55)',
                    cursor: 'pointer',
                    display: 'grid', placeItems: 'center',
                    p: 0,
                }}
            >
                <Iconify icon="material-symbols-light:add" width={14} sx={{ color: '#fff', filter: 'drop-shadow(0 0 2px rgba(0,0,0,.5))', pointerEvents: 'none' }} />
            </Box>
            <Popover
                open={open}
                anchorEl={anchorRef.current}
                onClose={() => setOpen(false)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                PaperProps={{
                    sx: {
                        mt: 1, p: 1.5, borderRadius: '10px',
                        bgcolor: '#fff',
                        backgroundImage: 'none !important',
                        boxShadow: '0 8px 24px rgba(28,37,46,.12)',
                    },
                }}
            >
                <Box
                    sx={{
                        width: 200,
                        display: 'flex', flexDirection: 'column', gap: 1,
                    }}
                >
                    <Box
                        component="input"
                        type="color"
                        value={value}
                        onChange={(e) => onPick(e.target.value)}
                        sx={{
                            width: '100%', height: 56,
                            border: '1px solid rgba(145,158,171,.24)',
                            borderRadius: '8px',
                            padding: 0,
                            cursor: 'pointer',
                            bgcolor: 'transparent',
                            '&::-webkit-color-swatch-wrapper': { padding: 0 },
                            '&::-webkit-color-swatch': { border: 'none', borderRadius: '8px' },
                            '&::-moz-color-swatch': { border: 'none', borderRadius: '8px' },
                        }}
                    />
                </Box>
                <TextField
                    size="small"
                    value={hexInput}
                    onChange={(e) => setHexInput(e.target.value)}
                    onBlur={(e) => handleHexCommit(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleHexCommit(e.target.value); }}
                    inputProps={{ maxLength: 7 }}
                    sx={{
                        mt: 1, width: 200,
                        '& .MuiOutlinedInput-root': { fontSize: 13 },
                        '& .MuiOutlinedInput-input': { py: '6px', fontFamily: '"JetBrains Mono", monospace' },
                    }}
                />
            </Popover>
        </Box>
    );
}

const DRAFT_SNAP_KEYS = ['name', 'tpl', 'seg', 'design', 'from', 'reply', 'subject', 'pre', 'heading', 'body', 'extras', 'cta', 'url', 'when', 'atInput', 'excluded'];
const snapOf = (d) => JSON.stringify(DRAFT_SNAP_KEYS.map((k) => d?.[k]));

export function EmComposerDrawer({ open, initial, onClose, onPersist, onUnschedule, onOpenTest, onEditTemplate, onViewSettings }) {
    const { user: authUser } = useAuthContext();
    const templatesSWR = useGetEmailTemplates();
    const templates = templatesSWR.items;
    const detailSWR = useGetEmailCampaignDetail(initial?.id, open && !!initial?.id);
    const campaignDetail = detailSWR.data;
    // Email người gửi thật lấy từ BE (env ZIBU_MARKETING_MAIL_FROM_ADDRESS) qua API settings/footer.
    const footerSWR = useGetEmailFooter();
    const senderEmail = footerSWR.data?.sender_email;
    const senders = useMemo(
        () => (senderEmail ? EM_SENDERS.map((s) => ({ ...s, email: senderEmail })) : EM_SENDERS),
        [senderEmail]
    );
    const previewFooter = useMemo(() => emBeToFooter(footerSWR.data?.footer), [footerSWR.data]);

    const [draft, setDraft] = useState(BLANK_DRAFT);
    const currentSender = senders.find((s) => s.id === draft.from) || senders[0];
    const [device, setDevice] = useState('desktop');
    const [recipientIdx, setRecipientIdx] = useState(0);
    const [snap, setSnap] = useState('');
    const [confirmClose, setConfirmClose] = useState(false);
    const [mobileView, setMobileView] = useState('form');
    const [recipientsOpen, setRecipientsOpen] = useState(false);

    useEffect(() => {
        if (!open) return;
        setMobileView('form');
        const base = initial?.id ? (campaignDetail || initial) : initial;
        const resolved = beToInternal(base, templates);
        setDraft(resolved);
        setRecipientIdx(0);
        setSnap(snapOf(resolved));
        setConfirmClose(false);
    }, [open, initial, templates, campaignDetail]);

    const dirty = useMemo(() => snap && snapOf(draft) !== snap, [draft, snap]);

    const selectedTpl = useMemo(
        () => templates.find((t) => (t.id || t.key) === draft.tpl),
        [templates, draft.tpl]
    );
    const isHtml = selectedTpl?.kind === 'html' || !!selectedTpl?.content?.html || !!selectedTpl?.html;

    const fromFile = draft.seg?.src === 'file';
    const importId = draft.seg?.file?._id;
    const audienceBody = useMemo(() => ({
        source: draft.seg?.src || 'signups',
        filters: fromFile ? {} : emSanitizeFilters(draft.seg?.src || 'signups', draft.seg?.f || {}),
        import_id: fromFile ? (importId || null) : undefined,
        excluded_emails: draft.excluded || [],
        view: 'all',
        page: 1,
        limit: 50,
    }), [draft.seg, draft.excluded, fromFile, importId]);
    const detailReady = !initial?.id || !!campaignDetail;
    const audiencePreviewSWR = useGetEmailAudiencePreview(
        audienceBody,
        open && !!snap && detailReady && (!fromFile || !!importId),
    );
    const audience = useMemo(() => {
        const empty = { list: [], all: [], stats: { noEmail: 0, unsub: 0, dup: 0, manual: 0 }, total: 0 };
        if (fromFile && !importId) return empty;
        if (audiencePreviewSWR.error) return empty;
        const data = audiencePreviewSWR.data;
        if (!data) return empty;
        const rawAll = data.items || [];
        const normalize = (r) => ({
            email: r.email,
            label: r.label || r.ten || r.email,
            ten: r.ten,
            ten_cua_hang: r.ten_cua_hang,
            goi: r.goi,
            recipient_id: r.recipient_id,
            is_excluded: r.is_excluded,
        });
        const all = rawAll.map(normalize);
        const excludedLower = new Set((draft.excluded || []).map((e) => String(e).toLowerCase()));
        const list = all.filter((r) => !excludedLower.has(String(r.email || '').toLowerCase()));
        const ex = data.excluded || {};
        const counts = data.counts || {};
        return {
            list,
            all,
            stats: {
                noEmail: ex.no_email || 0,
                unsub: ex.unsubscribed || 0,
                dup: ex.duplicate || 0,
                manual: ex.manual || 0,
            },
            total: counts.all ?? data.matched ?? all.length,
        };
    }, [audiencePreviewSWR.data, audiencePreviewSWR.error, draft.excluded, fromFile, importId]);
    const audienceError = audiencePreviewSWR.error;
    const audienceErrorMsg = audienceError
        ? (Object.values(audienceError?.errors || {})[0] || audienceError?.message || 'Không tải được danh sách người nhận')
        : null;
    const recipient = audience.list[recipientIdx] || {};
    const deferredDraft = useDeferredValue(draft);
    const [beErrors, setBeErrors] = useState({});
    const errFor = (keys) => {
        for (const k of (Array.isArray(keys) ? keys : [keys])) {
            if (beErrors[k]) return beErrors[k];
        }
        return undefined;
    };
    const clearErrs = (keys) => setBeErrors((prev) => {
        if (!keys?.length) return prev;
        const rest = { ...prev };
        let changed = false;
        keys.forEach((k) => { if (rest[k]) { delete rest[k]; changed = true; } });
        return changed ? rest : prev;
    });

    const set = (patch) => {
        setDraft((prev) => ({ ...prev, ...patch }));
        const keys = Object.keys(patch).flatMap((k) => {
            if (k === 'subject') return ['subject'];
            if (k === 'pre') return ['preheader'];
            if (k === 'reply') return ['reply_to'];
            if (k === 'name') return ['name'];
            if (k === 'tpl') return ['template_id'];
            if (k === 'heading') return ['content.heading', 'heading'];
            if (k === 'body') return ['content.body_html', 'body_html'];
            if (k === 'cta') return ['content.cta.text', 'cta.text'];
            if (k === 'url') return ['content.cta.url', 'cta.url'];
            if (k === 'atInput') return ['scheduled_at'];
            return [];
        });
        clearErrs(keys);
    };
    const setSeg = (patch) => setDraft((prev) => ({ ...prev, seg: { ...prev.seg, ...patch } }));
    const setDesign = (patch) => setDraft((prev) => ({ ...prev, design: { ...prev.design, ...patch } }));

    const toggleFilter = (key, value) => {
        const curr = draft.seg.f[key] || [];
        let next;
        if (!value) next = [];
        else next = curr.includes(value) ? curr.filter((v) => v !== value) : [...curr, value];
        setSeg({ f: { ...draft.seg.f, [key]: next } });
    };

    const applyTemplate = (id) => {
        const tpl = templates.find((t) => t.id === id || t.key === id);
        if (!tpl) { set({ tpl: id }); return; }
        // Hỗ trợ cả shape BE (nested `tpl.content.*`) lẫn shape flat từ mock (`tpl.*`).
        const content = tpl.content || {};
        const design = content.design || tpl.design || {};
        const heroPart = heroBeToInternal(design);
        const extras = content.extras ?? tpl.extras ?? null;
        set({
            tpl: tpl.id || tpl.key,
            design: {
                ...heroPart,
                bg: design.bg || 'white',
                accent: design.accent || '#C9A961',
            },
            subject: tpl.subject || '',
            pre: tpl.preheader ?? tpl.pre ?? '',
            heading: content.heading ?? tpl.heading ?? '',
            body: content.body_html ?? content.html ?? tpl.body ?? '',
            extras: extras ? JSON.parse(JSON.stringify(extras)) : null,
            cta: content.cta?.text ?? tpl.cta ?? '',
            url: content.cta?.url ?? tpl.url ?? '',
        });
    };

    const sendLabel = draft.when === 'later' ? 'Lên lịch gửi' : 'Gửi ngay';

    const status = draft.status || 'draft';
    const statusMeta = EM_STATUS_META[status];

    const emitBody = () => {
        const body = internalToBe(draft);
        return draft.when === 'later' && draft.atInput
            ? { ...body, scheduled_at: Math.floor(new Date(draft.atInput).getTime() / 1000) }
            : body;
    };

    const [submitting, setSubmitting] = useState(false);

    const runWithToast = async (promise, labels) => {
        setSubmitting(true);
        toast.promise(promise, labels);
        try { await promise; setBeErrors({}); onClose?.(); }
        catch (res) { setBeErrors(res?.errors || {}); }
        finally { setSubmitting(false); }
    };

    const handleSave = () => {
        if (submitting) return;
        const promise = Promise.resolve(onPersist?.({ ...emitBody(), id: draft.id, status: 'draft' }, 'draft'));
        runWithToast(promise, {
            loading: 'Đang lưu nháp...',
            success: 'Đã lưu nháp chiến dịch',
            error: (res) => res?.message || 'Lưu nháp thất bại',
        });
    };
    const handleUnschedule = () => {
        if (submitting) return;
        if (!draft.id) { onClose?.(); return; }
        const promise = Promise.resolve(onUnschedule?.(draft.id));
        runWithToast(promise, {
            loading: 'Đang hủy lịch...',
            success: 'Đã hủy lịch gửi',
            error: (res) => res?.message || 'Hủy lịch thất bại',
        });
    };
    const handleSend = () => {
        if (submitting) return;
        if (fromFile && !draft.seg?.consent) {
            toast.error('Cần xác nhận người nhận trong file đã đồng ý nhận email');
            return;
        }
        const scheduled = draft.when === 'later';
        const promise = Promise.resolve(onPersist?.({ ...emitBody(), id: draft.id }, scheduled ? 'scheduled' : 'sending'));
        runWithToast(promise, scheduled
            ? { loading: 'Đang lên lịch...', success: 'Đã lên lịch gửi chiến dịch', error: (res) => res?.message || 'Lên lịch thất bại' }
            : { loading: 'Đang gửi chiến dịch...', success: 'Đã bắt đầu gửi chiến dịch', error: (res) => res?.message || 'Gửi chiến dịch thất bại' });
    };

    const [pendingViewSettings, setPendingViewSettings] = useState(false);
    const requestClose = () => {
        if (submitting) return;
        if (dirty) setConfirmClose(true);
        else onClose?.();
    };
    const handleDiscard = () => {
        setConfirmClose(false);
        onClose?.();
        if (pendingViewSettings) { setPendingViewSettings(false); onViewSettings?.(); }
    };
    const goSettings = () => {
        if (submitting) return;
        if (dirty) { setPendingViewSettings(true); setConfirmClose(true); return; }
        onClose?.();
        onViewSettings?.();
    };

    useEffect(() => {
        if (!open || !dirty) return undefined;
        const beforeunload = (e) => { e.preventDefault(); e.returnValue = ''; };
        window.addEventListener('beforeunload', beforeunload);
        return () => window.removeEventListener('beforeunload', beforeunload);
    }, [open, dirty]);

    return (
        <FormDrawer
            open={open}
            onClose={requestClose}
            width="calc(100vw - 320px)"
            bodyPadding={0}
            bodyBg="background.paper"
            disableBodyScrollbar
            title={draft.id ? 'Chỉnh sửa chiến dịch email' : 'Soạn chiến dịch email'}
            subtitle={
                <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                    <ZPill tone={statusMeta?.tone || 'grey'}>{draft.id ? statusMeta?.label : 'Chiến dịch mới'}</ZPill>
                    {draft.id && <Box component="span" sx={{ color: 'text.disabled' }}>#{draft.id}</Box>}
                </Box>
            }
            footer={
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ width: '100%' }}>
                    {dirty && (
                        <Box sx={{
                            width: 8, height: 8, borderRadius: '50%', bgcolor: 'warning.main',
                            animation: 'pulseDirty 1.4s infinite',
                            '@keyframes pulseDirty': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.4 } },
                        }} />
                    )}
                    <Typography variant="body2" sx={{ flex: 1, fontWeight: 500, color: dirty ? 'warning.dark' : 'text.secondary' }}>
                        {dirty
                            ? 'Có thay đổi chưa lưu'
                            : draft.id
                                ? 'Chưa có thay đổi'
                                : 'Điền thông tin rồi bấm Gửi'}
                    </Typography>
                    <Button size="small" variant="outlined" color="inherit" onClick={onOpenTest} disabled={submitting} startIcon={<Iconify icon="material-symbols-light:mail-outline" width={16} />}>
                        Gửi thử
                    </Button>
                    {status === 'scheduled' && (
                        <Button size="small" variant="outlined" color="inherit" onClick={handleUnschedule} disabled={submitting}>
                            Hủy lịch
                        </Button>
                    )}
                    <Button size="small" variant="outlined" color="inherit" onClick={handleSave} disabled={submitting}>
                        Lưu nháp
                    </Button>
                    <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        onClick={handleSend}
                        disabled={submitting}
                        startIcon={<Iconify icon="material-symbols-light:send-outline" width={16} />}
                    >
                        {sendLabel}
                    </Button>
                </Stack>
            }
        >
            {(detailSWR.loading || templatesSWR.loading) && <LinearProgress sx={{ height: 2 }} />}

            <Box sx={{ px: { xs: 2, md: 3 }, py: 2, borderBottom: `1px solid ${EM_BORDER}`, bgcolor: 'grey.50' }}>
                <TextField
                    fullWidth
                    size="small"
                    label="Tên chiến dịch (nội bộ)"
                    placeholder="Tên chiến dịch (chỉ nội bộ thấy)"
                    helperText={errFor('name') || 'Tên chỉ admin thấy, khách không nhìn thấy.'}
                    error={Boolean(errFor('name'))}
                    value={draft.name}
                    onChange={(e) => set({ name: e.target.value })}
                />
            </Box>

            <Box sx={{ display: { xs: 'flex', lg: 'none' }, borderBottom: `1px solid ${EM_BORDER}`, flexShrink: 0 }}>
                {[['form', 'Soạn chiến dịch'], ['preview', 'Xem trước']].map(([k, lbl]) => (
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

            <Box sx={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(440px, 580px) 1fr' }, gridTemplateRows: '1fr' }}>
                <Scrollbar sx={{ display: { xs: mobileView === 'form' ? 'flex' : 'none', lg: 'flex' }, borderRight: { lg: `1px solid ${EM_BORDER}` }, bgcolor: '#FBF7EC', minHeight: 0 }}>
                    <Section step="1" title="Người nhận">
                        <ZovSeg>
                            {Object.entries(EM_SOURCE_META).map(([k, m]) => (
                                <ZovSegBtn key={k} active={draft.seg.src === k} onClick={() => setSeg({ src: k, f: {}, file: k === 'file' ? (draft.seg.file || null) : null, consent: k === 'file' ? draft.seg.consent : false, consent_by: k === 'file' ? draft.seg.consent_by : null, consent_at: k === 'file' ? draft.seg.consent_at : null })}>
                                    {m.label}
                                </ZovSegBtn>
                            ))}
                        </ZovSeg>
                        {errFor(['source', 'audience.source']) && (
                            <Typography component="span" sx={{ fontSize: 11.5, color: 'error.main' }}>
                                {errFor(['source', 'audience.source'])}
                            </Typography>
                        )}
                        {draft.seg.src === 'file' ? (
                            <EmFileSource
                                file={draft.seg.file}
                                consent={draft.seg.consent}
                                onSetFile={(file) => setSeg({ file, consent: false, consent_at: null })}
                                onSetConsent={(consent) => setSeg({
                                    consent,
                                    consent_by: consent ? (authUser?.name || authUser?.full_name || null) : null,
                                    consent_at: consent ? Math.floor(Date.now() / 1000) : null,
                                })}
                            />
                        ) : (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {(EM_SEG_FILTERS[draft.seg.src] || []).map((fd) => {
                                    const sel = draft.seg.f[fd.key] || [];
                                    return (
                                        <Box key={fd.key} sx={{ display: 'grid', gridTemplateColumns: '82px 1fr', gap: '10px', alignItems: 'start' }}>
                                            <Typography component="div" sx={{ fontSize: 12, fontWeight: 500, color: 'text.disabled', pt: '6px', lineHeight: 1.4 }}>
                                                {fd.label}
                                            </Typography>
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '6px', rowGap: '8px' }}>
                                                <ZemChip active={!sel.length} onClick={() => toggleFilter(fd.key, '')}>Tất cả</ZemChip>
                                                {fd.values.map(([v, lbl]) => (
                                                    <ZemChip key={v} active={sel.includes(v)} onClick={() => toggleFilter(fd.key, v)}>{lbl}</ZemChip>
                                                ))}
                                            </Box>
                                        </Box>
                                    );
                                })}
                            </Box>
                        )}
                        {audienceErrorMsg && (
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: '8px', p: '10px 12px', borderRadius: '10px', bgcolor: '#FFE9D5', color: '#B71D18', fontSize: 12.5, lineHeight: 1.5 }}>
                                <Iconify icon="material-symbols-light:report-outline" width={16} sx={{ mt: '1px', flexShrink: 0 }} />
                                <span>{audienceErrorMsg}</span>
                            </Box>
                        )}
                        <Box sx={{ p: '12px 14px', borderRadius: '10px', bgcolor: 'grey.100' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                                <Box sx={{ fontSize: 13, fontWeight: 400, color: 'grey.700' }}>
                                    <Box component="b" sx={{ fontFamily: '"Barlow", sans-serif', fontSize: 18, fontWeight: 700, color: 'text.primary', mr: '2px' }}>
                                        {audience.list.length}
                                    </Box>
                                    người sẽ nhận email
                                </Box>
                                {audience.all.length > 0 && (
                                    <Box
                                        component="button"
                                        type="button"
                                        onClick={() => setRecipientsOpen(true)}
                                        sx={{
                                            flexShrink: 0,
                                            display: 'inline-flex', alignItems: 'center', gap: '6px',
                                            height: 30, px: '12px',
                                            border: '1px solid', borderColor: EM_BORDER,
                                            bgcolor: 'background.paper',
                                            color: 'grey.700',
                                            borderRadius: '7px',
                                            fontSize: 12.5, fontWeight: 500,
                                            fontFamily: 'inherit',
                                            cursor: 'pointer',
                                            '&:hover': { borderColor: 'rgba(145,158,171,.4)', color: 'text.primary' },
                                        }}
                                    >
                                        <Iconify icon="material-symbols-light:groups-outline" width={14} />
                                        Xem danh sách
                                    </Box>
                                )}
                            </Box>
                            {(audience.stats.unsub || audience.stats.manual || audience.stats.dup || audience.stats.noEmail) ? (
                                <Box sx={{ mt: '4px', fontSize: 12, color: 'text.disabled', lineHeight: 1.5 }}>
                                    Đã loại:{' '}
                                    {[
                                        audience.stats.unsub ? <><Box component="b" key="u" sx={{ color: 'error.dark', fontWeight: 600 }}>{audience.stats.unsub}</Box> đã hủy nhận</> : null,
                                        audience.stats.noEmail ? <><Box component="b" key="n" sx={{ color: 'error.dark', fontWeight: 600 }}>{audience.stats.noEmail}</Box> chưa có email</> : null,
                                        audience.stats.dup ? <><Box component="b" key="d" sx={{ color: 'error.dark', fontWeight: 600 }}>{audience.stats.dup}</Box> trùng email</> : null,
                                        audience.stats.manual ? <><Box component="b" key="m" sx={{ color: 'error.dark', fontWeight: 600 }}>{audience.stats.manual}</Box> do bạn bỏ ra</> : null,
                                    ].filter(Boolean).map((node, i, arr) => (
                                        <Box component="span" key={i}>
                                            {node}
                                            {i < arr.length - 1 && <Box component="span" sx={{ mx: '4px', color: 'text.disabled' }}>·</Box>}
                                        </Box>
                                    ))}
                                </Box>
                            ) : null}
                            {audience.list.length > 0 && (
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '5px', mt: '8px' }}>
                                    {audience.list.slice(0, 5).map((r) => (
                                        <Box
                                            key={r.email}
                                            component="span"
                                            title={r.email}
                                            sx={{
                                                fontSize: 11.5, fontWeight: 500,
                                                padding: '2px 8px', borderRadius: '6px',
                                                bgcolor: 'background.paper',
                                                border: '1px solid', borderColor: 'divider',
                                                color: 'grey.700',
                                                maxWidth: 180,
                                                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {r.label || r.email}
                                        </Box>
                                    ))}
                                    {audience.list.length > 5 && (
                                        <Box
                                            component="button"
                                            type="button"
                                            onClick={() => setRecipientsOpen(true)}
                                            sx={{
                                                fontSize: 11.5, fontWeight: 500,
                                                padding: '2px 8px', borderRadius: '6px',
                                                border: '1px dashed',
                                                borderColor: 'rgba(145,158,171,.4)',
                                                bgcolor: 'transparent',
                                                color: 'primary.dark',
                                                cursor: 'pointer',
                                                '&:hover': { bgcolor: 'primary.lighter', borderStyle: 'solid', borderColor: 'rgba(0,167,111,0.24)' },
                                            }}
                                        >
                                            và {audience.list.length - 5} người khác
                                        </Box>
                                    )}
                                </Box>
                            )}
                        </Box>
                    </Section>

                    <Section step="2" title="Mẫu và giao diện">
                        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }} role="listbox" aria-label="Chọn mẫu email">
                            {templates.map((t) => {
                                const id = t.id || t.key;
                                return <TemplateMini key={id} tpl={t} selected={draft.tpl === id} onClick={() => applyTemplate(id)} />;
                            })}
                        </Box>
                        {errFor('template_id') && (
                            <Typography component="span" sx={{ fontSize: 11.5, color: 'error.main' }}>
                                {errFor('template_id')}
                            </Typography>
                        )}
                        {!isHtml && (
                        <Field label="Ảnh đầu email">
                            <HeroPicker
                                value={draft.design.hero}
                                heroSrc={draft.design.heroSrc}
                                accent={draft.design.accent}
                                onPick={(k) => setDesign({ hero: k })}
                            />
                            <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                <Box
                                    component="label"
                                    sx={{
                                        display: 'inline-flex', alignItems: 'center', gap: '6px',
                                        height: 30, px: '12px',
                                        border: '1px solid', borderColor: EM_BORDER,
                                        bgcolor: 'background.paper',
                                        color: 'grey.700',
                                        borderRadius: '7px',
                                        fontSize: 12.5, fontWeight: 500,
                                        cursor: 'pointer',
                                        flexShrink: 0,
                                        whiteSpace: 'nowrap',
                                        fontFamily: 'inherit',
                                        '&:hover': { borderColor: 'rgba(145,158,171,.4)', color: 'text.primary' },
                                    }}
                                >
                                    <Iconify icon="material-symbols-light:upload" width={16} />
                                    Tải ảnh lên
                                    <Box
                                        component="input"
                                        type="file"
                                        accept="image/*"
                                        sx={{ display: 'none' }}
                                        onChange={async (e) => {
                                            const inp = e.target;
                                            const file = inp.files?.[0];
                                            if (!file) return;
                                            try {
                                                const res = await actionUploadEmailAsset(file);
                                                const url = res?.data?.data?.public_url || res?.data?.data?.url;
                                                if (url) setDesign({ heroSrc: url, hero: 'custom' });
                                            } finally {
                                                inp.value = '';
                                            }
                                        }}
                                    />
                                </Box>
                                <BaseInput
                                    type="url"
                                    placeholder="Hoặc dán link ảnh https://…"
                                    value={/^https?:\/\//i.test(draft.design.heroSrc || '') ? draft.design.heroSrc : ''}
                                    onChange={(e) => setDesign({ heroSrc: e.target.value, hero: e.target.value ? 'custom' : null })}
                                    sx={{ flex: 1, minWidth: 0 }}
                                />
                            </Box>
                            <Box component="em" sx={HINT_SX}>Nên dùng ảnh ngang tỉ lệ khoảng 600 × 260.</Box>
                        </Field>
                        )}
                        <Field label="Nền email">
                            <BgPicker value={draft.design.bg} onPick={(k) => setDesign({ bg: k })} />
                            <Box component="em" sx={HINT_SX}>
                                Một số ứng dụng mail (như Outlook) không hiện ảnh nền, khi đó sẽ dùng màu nền gần nhất.
                            </Box>
                        </Field>
                        {/* <Field label="Màu nhấn" hint="Dùng cho nút, đường kẻ và điểm nhấn">
                            <AccentPicker value={draft.design.accent} onPick={(c) => setDesign({ accent: c })} />
                        </Field> */}
                    </Section>

                    <Section step="3" title="Nội dung">
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: '12px' }}>
                            <Field label="Người gửi">
                                <Select
                                    size="small"
                                    value={draft.from}
                                    onChange={(e) => set({ from: e.target.value })}
                                    MenuProps={EM_SELECT_MENU_PROPS}
                                    sx={{
                                        fontSize: 13, fontWeight: 400,
                                        bgcolor: 'background.paper',
                                        borderRadius: '8px',
                                        transition: 'box-shadow .12s',
                                        '& .MuiOutlinedInput-notchedOutline': { borderColor: EM_BORDER },
                                        '& .MuiSelect-select': {
                                            minHeight: 'unset',
                                            py: '6.5px', pl: '11px', pr: '32px',
                                            color: 'text.primary',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                        },
                                        '&.Mui-focused': { boxShadow: '0 0 0 3px #DBF6E9' },
                                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main', borderWidth: '1px' },
                                    }}
                                >
                                    {senders.map((s) => (
                                        <MenuItem key={s.id} value={s.id} sx={{ fontSize: 13 }}>{s.name} &lt;{s.email}&gt;</MenuItem>
                                    ))}
                                </Select>
                            </Field>
                            <Field label="Người nhận trả lời về" error={errFor('reply_to')}>
                                <BaseInput type="email" value={draft.reply} onChange={(e) => set({ reply: e.target.value })} error={!!errFor('reply_to')} />
                            </Field>
                        </Box>
                        <Field label="Tiêu đề email" required error={errFor('subject')}>
                            <BaseInput value={draft.subject} onChange={(e) => set({ subject: e.target.value })} placeholder="VD: {{ten}} ơi, tài khoản PNJ của bạn đã sẵn sàng" maxLength={150} error={!!errFor('subject')} />
                        </Field>
                        <Field label="Dòng xem trước" hint="Hiện cạnh tiêu đề trong hộp thư" error={errFor('preheader')}>
                            <BaseInput value={draft.pre} onChange={(e) => set({ pre: e.target.value })} maxLength={140} error={!!errFor('preheader')} />
                        </Field>
                        {isHtml && (
                            <Box
                                sx={{
                                    display: 'flex', alignItems: 'flex-start', gap: '10px',
                                    p: '12px 14px', borderRadius: '10px',
                                    bgcolor: '#FFF5CC', color: '#B76E00',
                                    fontSize: 12.5, lineHeight: 1.55, flexWrap: 'wrap',
                                }}
                            >
                                <Iconify icon="material-symbols-light:lock-outline" width={16} sx={{ mt: '2px', flexShrink: 0 }} />
                                <Box sx={{ flex: 1, minWidth: 220 }}>
                                    <Box component="b" sx={{ fontWeight: 600 }}>
                                        Nội dung lấy từ mẫu HTML “{selectedTpl?.name || 'tuỳ chỉnh'}”.
                                    </Box>{' '}
                                    Bạn vẫn đổi được người nhận, tiêu đề và dòng xem trước. Phần thân email chỉ quản trị sửa được trong tab Mẫu email.
                                </Box>
                                {selectedTpl?.id && (
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        color="inherit"
                                        onClick={() => onEditTemplate?.(selectedTpl)}
                                        sx={{ flexShrink: 0 }}
                                    >
                                        Sửa HTML mẫu
                                    </Button>
                                )}
                            </Box>
                        )}
                        {!isHtml && (
                        <Field label="Tiêu đề lớn trong email" error={errFor(['content.heading', 'heading'])}>
                            <BaseInput value={draft.heading} onChange={(e) => set({ heading: e.target.value })} maxLength={90} error={!!errFor(['content.heading', 'heading'])} />
                        </Field>
                        )}
                        {!isHtml && (
                        <Field label="Nội dung" required error={errFor(['content.body_html', 'body_html'])}>
                            <EmRte
                                key={draft.id || 'new'}
                                value={draft.body}
                                onChange={(html) => set({ body: html })}
                                placeholder="Viết nội dung email… Dán từ Word/Google Docs sẽ tự bỏ định dạng thừa."
                                ariaLabel="Nội dung email"
                            />
                        </Field>
                        )}
                        {!isHtml && <ExtrasEditor extras={draft.extras} onChange={(ex) => set({ extras: ex })} />}
                        {!isHtml && (
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: '12px' }}>
                            <Field label="Chữ trên nút" error={errFor(['content.cta.text', 'cta.text'])}>
                                <BaseInput value={draft.cta} onChange={(e) => set({ cta: e.target.value })} placeholder="VD: Hoàn tất đăng ký" error={!!errFor(['content.cta.text', 'cta.text'])} />
                            </Field>
                            <Field label="Link của nút" error={errFor(['content.cta.url', 'cta.url'])}>
                                <BaseInput type="url" value={draft.url} onChange={(e) => set({ url: e.target.value })} placeholder="https://zibu.vn" error={!!errFor(['content.cta.url', 'cta.url'])} />
                            </Field>
                        </Box>
                        )}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', p: '9px 12px', borderRadius: '9px', bgcolor: 'grey.100', fontSize: 12, color: 'grey.700' }}>
                            <Iconify icon="material-symbols-light:tune" width={15} sx={{ color: 'text.disabled', flexShrink: 0 }} />
                            <Box component="span" sx={{ flex: 1 }}>
                                Chân email (thông tin công ty, lý do nhận email, link hủy nhận) dùng cài đặt chung.
                            </Box>
                            <Box
                                component="button"
                                type="button"
                                onClick={goSettings}
                                sx={{ border: 0, bgcolor: 'transparent', color: 'primary.dark', fontSize: 12, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', p: 0 }}
                            >
                                Xem cài đặt
                            </Box>
                        </Box>
                    </Section>

                    <Section step="4" title="Thời gian gửi">
                        <ZovSeg>
                            <ZovSegBtn active={draft.when === 'now'} onClick={() => set({ when: 'now' })}>Gửi ngay</ZovSegBtn>
                            <ZovSegBtn active={draft.when === 'later'} onClick={() => set({ when: 'later' })}>Lên lịch</ZovSegBtn>
                        </ZovSeg>
                        {draft.when === 'later' && (
                            <Field label="Gửi lúc" error={errFor('scheduled_at')}>
                                <BaseInput type="datetime-local" value={draft.atInput} onChange={(e) => set({ atInput: e.target.value })} error={!!errFor('scheduled_at')} />
                            </Field>
                        )}
                        {draft.lastTest && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', p: '8px 10px', borderRadius: '8px', bgcolor: 'primary.lighter', fontSize: 12.5, color: 'grey.700' }}>
                                <Iconify icon="material-symbols-light:mail-outline" width={15} sx={{ color: 'primary.dark', flexShrink: 0 }} />
                                <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
                                    Đã gửi thử tới <b>{(draft.lastTest.to || []).join(', ')}</b>
                                </Box>
                                <Box component="button" type="button" onClick={onOpenTest} sx={{ border: 0, bgcolor: 'transparent', color: 'primary.dark', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                                    Gửi lại
                                </Box>
                            </Box>
                        )}
                    </Section>
                </Scrollbar>

                <Box sx={{ display: { xs: mobileView === 'preview' ? 'flex' : 'none', lg: 'flex' }, flexDirection: 'column', bgcolor: 'grey.100', minWidth: 0, minHeight: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '10px 22px', borderBottom: `1px solid ${EM_BORDER}`, bgcolor: 'background.paper' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                            <Box component="span" sx={{ fontSize: 12, fontWeight: 500, color: 'text.disabled', whiteSpace: 'nowrap' }}>Xem như</Box>
                            <Select
                                size="small"
                                value={recipientIdx}
                                onChange={(e) => setRecipientIdx(Number(e.target.value))}
                                MenuProps={EM_SELECT_MENU_PROPS}
                                sx={{
                                    fontSize: 12.5,
                                    flex: '0 1 300px',
                                    borderRadius: '9px',
                                    bgcolor: 'background.paper',
                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: EM_BORDER },
                                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(145,158,171,.4)' },
                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main', borderWidth: '1px' },
                                    '& .MuiSelect-select': { py: '5px', px: '10px', color: 'text.primary' },
                                }}
                                disabled={!audience.list.length}
                            >
                                {audience.list.slice(0, 50).map((r, i) => (
                                    <MenuItem key={r.email} value={i} sx={{ fontSize: 13 }}>
                                        {r.label || r.email} <Box component="em" sx={{ color: 'text.disabled', ml: 0.5, fontStyle: 'normal' }}>· {r.email}</Box>
                                    </MenuItem>
                                ))}
                                {!audience.list.length && <MenuItem value={0}>Chưa có người nhận</MenuItem>}
                            </Select>
                        </Box>
                        <ZovSeg>
                            <ZovSegBtn active={device === 'desktop'} onClick={() => setDevice('desktop')}>Máy tính</ZovSegBtn>
                            <ZovSegBtn active={device === 'mobile'} onClick={() => setDevice('mobile')}>Điện thoại</ZovSegBtn>
                        </ZovSeg>
                    </Box>
                    <Scrollbar sx={{ flex: 1 }}>
                        <Box sx={{ p: '20px 24px 40px' }}>
                            <Box sx={{ maxWidth: device === 'mobile' ? 390 : 680, mx: 'auto', mb: '12px', bgcolor: 'background.paper', border: '1px solid', borderColor: EM_BORDER, borderRadius: '12px', p: '12px 14px' }}>
                                <Stack direction="row" spacing={1.25}>
                                    <Box sx={{ width: 34, height: 34, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: '#161823', color: '#fff', fontFamily: '"Barlow", sans-serif', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>Z</Box>
                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                        <Stack direction="row" justifyContent="space-between" sx={{ fontSize: 12, color: 'text.disabled' }}>
                                            <Box component="b" sx={{ color: 'text.primary', fontWeight: 600 }}>
                                                {currentSender.name}
                                            </Box>
                                            <span>Bây giờ</span>
                                        </Stack>
                                        <Typography component="div" sx={{ fontSize: 13.5, fontWeight: 600, color: draft.subject ? 'text.primary' : 'text.disabled', mt: 0.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {draft.subject ? emMerge(draft.subject, recipient) : '(Chưa có tiêu đề)'}
                                        </Typography>
                                        <Typography component="div" sx={{ fontSize: 12.5, color: 'text.disabled', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {emMerge(draft.pre, recipient) || 'Dòng xem trước sẽ hiện ở đây'}
                                        </Typography>
                                    </Box>
                                </Stack>
                                <Typography component="div" sx={{ mt: 1, pt: 1, borderTop: `1px dashed ${EM_BORDER}`, fontSize: 11.5, color: 'text.disabled' }}>
                                    Gửi tới {recipient.email}
                                    {draft.reply && draft.reply !== currentSender.email ? ` · trả lời về ${draft.reply}` : ''}
                                </Typography>
                            </Box>

                            <Box
                                sx={{
                                    maxWidth: device === 'mobile' ? 390 : 680,
                                    mx: 'auto',
                                    borderRadius: '12px',
                                    overflow: 'hidden',
                                    border: '1px solid',
                                    borderColor: EM_BORDER,
                                }}
                            >
                                <EmMailPreview draft={deferredDraft} recipient={recipient} footer={previewFooter} mobile={device === 'mobile'} />
                            </Box>
                        </Box>
                    </Scrollbar>
                </Box>
            </Box>

            <EmConfirmDialog
                open={confirmClose}
                title="Đóng màn soạn?"
                tone="warning"
                ok="Bỏ thay đổi"
                onConfirm={handleDiscard}
                onCancel={() => setConfirmClose(false)}
            >
                Chiến dịch có thay đổi chưa lưu. Bấm <b>Lưu nháp</b> trước nếu muốn giữ lại.
            </EmConfirmDialog>

            <EmRecipientsModal
                open={recipientsOpen}
                seg={draft.seg}
                audience={audience}
                excluded={draft.excluded || []}
                onToggleExclude={(email, keep) => {
                    const curr = draft.excluded || [];
                    const next = keep
                        ? curr.filter((e) => String(e).toLowerCase() !== String(email).toLowerCase())
                        : [...curr, email];
                    set({ excluded: next });
                }}
                onBulkExclude={(emails, keep) => {
                    const curr = draft.excluded || [];
                    const lowered = emails.map((e) => String(e).toLowerCase());
                    if (keep) {
                        const already = new Set(curr.map((e) => String(e).toLowerCase()));
                        const added = emails.filter((e) => !already.has(String(e).toLowerCase()));
                        set({ excluded: [...curr, ...added] });
                    } else {
                        set({ excluded: curr.filter((e) => !lowered.includes(String(e).toLowerCase())) });
                    }
                }}
                onReset={() => set({ excluded: [] })}
                onClose={() => setRecipientsOpen(false)}
            />
        </FormDrawer>
    );
}

export { BLANK_DRAFT };
