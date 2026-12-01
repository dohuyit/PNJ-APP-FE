'use client';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { fDateTime } from 'src/utils/format-time';

import {
    useGetEmailCampaignDetail,
    useGetEmailCampaignReport,
} from 'src/actions/admin/email-marketing';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

import { emPct, emSegLabel } from './utils';
import { EM_PAPER_FLAT_SX } from './constants';
import { EmStatusPill } from './elements/em-status-pill';
import { EmMailPreview } from './elements/em-mail-preview';
import { EmConfirmDialog } from './elements/em-confirm-dialog';

// Action nào cần hỏi lại trước khi thực thi + nội dung dialog.
const CONFIRM_META = {
    pause: {
        title: 'Tạm dừng chiến dịch?',
        buildMsg: (c) => {
            const left = Math.max(0, (c.stats?.total || 0) - (c.stats?.sent || 0));
            return <>Còn <b>{left} người</b> chưa nhận email. Bạn có thể tiếp tục gửi lại sau.</>;
        },
        ok: 'Tạm dừng',
        tone: 'warning',
    },
    stop: {
        title: 'Dừng hẳn chiến dịch?',
        buildMsg: (c) => {
            const left = Math.max(0, (c.stats?.total || 0) - (c.stats?.sent || 0));
            return <><b>{left} người</b> còn lại sẽ không nhận email này. Không thể tiếp tục sau khi dừng.</>;
        },
        ok: 'Dừng hẳn',
        tone: 'error',
    },
};

const BANNER_META = {
    sending: { icon: 'material-symbols-light:send-outline',       bg: '#D6E4FF', fg: '#1d4ed8' },
    paused:  { icon: 'material-symbols-light:hourglass-outline',  bg: '#FFF5CC', fg: '#B76E00' },
    stopped: { icon: 'material-symbols-light:block-outline',      bg: '#F9FAFB', fg: '#454F5B' },
    failed:  { icon: 'material-symbols-light:report-outline',     bg: '#FFE9D5', fg: '#B71D18' },
};

function StatusBanner({ campaign }) {
    const { status, stats = {}, send_note: sendNote } = campaign;
    const meta = BANNER_META[status];
    if (!meta) return null;
    const remaining = Math.max(0, (stats.total || 0) - (stats.sent || 0));
    const texts = {
        sending: { title: `Đang gửi ${stats.sent}/${stats.total} email.`, body: 'Hệ thống gửi theo từng đợt để tránh bị đánh dấu thư rác.' },
        paused:  { title: `Đã tạm dừng ở ${stats.sent}/${stats.total} email.`, body: `${sendNote || ''} Có thể sửa nội dung rồi tiếp tục gửi cho ${remaining} người còn lại.` },
        stopped: { title: `Đã dừng hẳn sau ${stats.sent}/${stats.total} email.`, body: `${sendNote || ''} ${remaining} người còn lại không nhận được email này.` },
        failed:  { title: `Gửi lỗi ${stats.failed}/${stats.total} email.`, body: sendNote || '' },
    }[status];
    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: '10px', p: '12px 14px', borderRadius: '10px', mt: '14px', fontSize: 12.5, lineHeight: 1.55, bgcolor: meta.bg, color: meta.fg }}>
            <Iconify icon={meta.icon} width={18} sx={{ mt: '1px', flexShrink: 0 }} />
            <Box>
                <Box component="b" sx={{ fontWeight: 600 }}>{texts.title}</Box> {texts.body}
            </Box>
        </Box>
    );
}

function HeroStat({ label, value, unit, sub }) {
    return (
        <Box sx={{ bgcolor: 'background.paper', p: '14px 22px', textAlign: 'left' }}>
            <Typography
                component="div"
                sx={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', color: 'text.disabled', mb: '4px' }}
            >
                {label}
            </Typography>
            <Typography
                component="div"
                sx={{
                    fontFamily: '"Barlow", sans-serif', fontSize: 18, fontWeight: 600,
                    color: 'text.primary', letterSpacing: '-.01em', fontVariantNumeric: 'tabular-nums',
                    lineHeight: 1.3,
                }}
            >
                {value}
                {unit && (
                    <Box component="span" sx={{ fontSize: 13, fontWeight: 500, color: 'text.disabled', ml: '3px' }}>
                        {unit}
                    </Box>
                )}
            </Typography>
            {sub && (
                <Typography
                    component="div"
                    sx={{ mt: '2px', fontSize: 11.5, fontWeight: 500, color: '#637381', fontVariantNumeric: 'tabular-nums' }}
                >
                    {sub}
                </Typography>
            )}
        </Box>
    );
}

function Funnel({ label, n, base, color }) {
    const pct = base ? (n / base) * 100 : 0;
    return (
        <Box sx={{ mb: '10px' }}>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: '8px', mb: '5px' }}>
                <Box component="span" sx={{ flex: 1, fontSize: 12.5, color: 'grey.700' }}>{label}</Box>
                <Box component="b" sx={{ fontSize: 12.5, color: 'text.primary', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{n}</Box>
                <Box component="em" sx={{ fontSize: 12.5, fontStyle: 'normal', color: 'text.disabled', fontVariantNumeric: 'tabular-nums', minWidth: 44, textAlign: 'right' }}>
                    {emPct(n, base)}
                </Box>
            </Box>
            <Box sx={{ height: 6, borderRadius: '3px', bgcolor: 'grey.100', overflow: 'hidden' }}>
                <Box sx={{ width: `${pct.toFixed(1)}%`, height: '100%', borderRadius: '3px', bgcolor: color, transition: 'width .4s' }} />
            </Box>
        </Box>
    );
}

function RepSection({ title, divider = true, children }) {
    return (
        <Box
            sx={{
                py: '16px',
                borderBottom: divider ? '1px solid' : 0,
                borderColor: 'divider',
                fontSize: 13, color: 'grey.700',
            }}
        >
            <Typography component="div" sx={{ fontSize: 12, fontWeight: 600, color: 'text.disabled', mb: '10px' }}>
                {title}
            </Typography>
            {children}
        </Box>
    );
}

export function EmReportDrawer({ open, campaign: initialCampaign, onClose, onAction }) {
    const [confirmAct, setConfirmAct] = useState(null);
    const detailSWR = useGetEmailCampaignDetail(initialCampaign?.id, open && !!initialCampaign?.id);
    const reportSWR = useGetEmailCampaignReport(initialCampaign?.id, open && !!initialCampaign?.id);
    const campaign = detailSWR.data || initialCampaign;
    const report = reportSWR.data;

    if (!campaign) {
        return (
            <Drawer open={open} onClose={onClose} anchor="right" PaperProps={{ sx: { width: 780, ...EM_PAPER_FLAT_SX } }} />
        );
    }

    const requestAction = (key) => {
        if (CONFIRM_META[key]) setConfirmAct(key);
        else onAction?.(key, campaign);
    };
    const confirmMeta = confirmAct ? CONFIRM_META[confirmAct] : null;

    const s = report?.stats || campaign.stats || { total: 0, sent: 0, failed: 0, opened: 0, clicked: 0, unsub: 0 };
    const dlv = Math.max(0, s.sent - s.failed);
    const timeTs = campaign.display_at ?? campaign.started_at ?? campaign.scheduled_at ?? campaign.created_at;

    const actions = (() => {
        const list = [];
        if (campaign.status === 'sending') {
            list.push({ key: 'pause', label: 'Tạm dừng', icon: 'material-symbols-light:hourglass-outline', variant: 'outlined' });
        }
        if (campaign.status === 'paused') {
            list.push({ key: 'resume', label: 'Tiếp tục gửi', icon: 'material-symbols-light:send-outline', variant: 'contained' });
            list.push({ key: 'edit',   label: 'Sửa nội dung',  icon: 'material-symbols-light:edit-outline', variant: 'outlined' });
            list.push({ key: 'stop',   label: 'Dừng hẳn',       icon: 'material-symbols-light:block-outline', variant: 'outlined' });
        }
        if (campaign.status === 'failed') {
            list.push({ key: 'retry', label: 'Thử gửi lại',           icon: 'material-symbols-light:refresh', variant: 'contained' });
            list.push({ key: 'edit',  label: 'Chuyển về nháp để sửa', icon: 'material-symbols-light:edit-outline', variant: 'outlined' });
        }
        list.push({ key: 'duplicate', label: 'Nhân bản', icon: 'material-symbols-light:content-copy-outline', variant: 'outlined' });
        return list;
    })();

    return (
        <Drawer
            open={open}
            onClose={onClose}
            anchor="right"
            disableAutoFocus
            disableEnforceFocus
            disableRestoreFocus
            PaperProps={{
                sx: {
                    width: { xs: '100vw', sm: '92vw', md: 780, xl: 880 },
                    display: 'flex',
                    flexDirection: 'column',
                    ...EM_PAPER_FLAT_SX,
                },
            }}
        >
            {(detailSWR.loading || reportSWR.loading) && <LinearProgress sx={{ height: 2 }} />}
            <Box
                sx={{
                    display: 'flex', alignItems: 'flex-start', gap: '12px',
                    p: '18px 22px',
                    borderBottom: '1px solid', borderColor: 'divider',
                    flexShrink: 0,
                }}
            >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                        component="div"
                        sx={{
                            fontFamily: '"Barlow", sans-serif',
                            fontSize: 17, fontWeight: 700, letterSpacing: '-.01em',
                            lineHeight: 1.3, color: 'text.primary',
                        }}
                    >
                        {campaign.name}
                    </Typography>
                    <Box
                        sx={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            mt: '5px', fontSize: 12.5, color: 'text.disabled', flexWrap: 'wrap',
                        }}
                    >
                        <EmStatusPill status={campaign.status} />
                        <Box component="span" sx={{ color: '#637381', opacity: 0.6 }}>·</Box>
                        <span>{timeTs ? fDateTime(timeTs * 1000, 'DD/MM/YYYY HH:mm') : '—'}</span>
                        <Box component="span" sx={{ color: '#637381', opacity: 0.6 }}>·</Box>
                        <span>{campaign.created_by?.name || '—'}</span>
                    </Box>
                </Box>
                <Box
                    component="button"
                    type="button"
                    onClick={onClose}
                    title="Đóng (Esc)"
                    sx={{
                        width: 32, height: 32, borderRadius: '8px', border: 0, cursor: 'pointer',
                        bgcolor: '#F4F6F8', color: 'grey.700',
                        display: 'grid', placeItems: 'center', flexShrink: 0,
                        '&:hover': { bgcolor: '#FFE9D5', color: '#B71D18' },
                    }}
                >
                    <Iconify icon="material-symbols-light:close" width={18} />
                </Box>
            </Box>

            <Scrollbar sx={{ flex: 1 }}>
                <Box sx={{ padding: '20px 22px' }}>
                    <StatusBanner campaign={campaign} />

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '8px', py: '14px' }}>
                        {actions.map((a) => (
                            <Button
                                key={a.key}
                                size="small"
                                variant={a.variant}
                                color={a.variant === 'contained' ? 'primary' : 'inherit'}
                                onClick={() => requestAction(a.key)}
                                startIcon={<Iconify icon={a.icon} width={16} />}
                            >
                                {a.label}
                            </Button>
                        ))}
                    </Box>

                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(4, 1fr)',
                            gap: '1px',
                            bgcolor: 'divider',
                            mx: '-22px',
                            borderTop: '1px solid',
                            borderBottom: '1px solid',
                            borderColor: 'divider',
                        }}
                    >
                        <HeroStat label="Đã gửi" value={s.sent} unit={`/${s.total}`} sub={s.failed ? `${s.failed} gửi lỗi` : 'Không lỗi'} />
                        <HeroStat label="Mở" value={dlv > 0 ? emPct(s.opened, dlv) : '—'} sub={`${s.opened} người`} />
                        <HeroStat label="Bấm link" value={dlv > 0 ? emPct(s.clicked, dlv) : '—'} sub={`${s.clicked} người`} />
                        <HeroStat label="Hủy nhận" value={s.unsub} sub="sau chiến dịch" />
                    </Box>

                    <RepSection title="Tiến trình">
                        <Funnel label="Đã gửi đi"    n={s.sent}    base={s.total} color="#637381" />
                        <Funnel label="Đến hộp thư"  n={dlv}       base={s.sent}  color="#00A76F" />
                        <Funnel label="Đã mở"        n={s.opened}  base={dlv}     color="#1877F2" />
                        <Funnel label="Bấm link"     n={s.clicked} base={dlv}     color="#FFAB00" />
                        <Typography component="div" sx={{ mt: '8px', fontSize: 11.5, color: 'text.disabled', lineHeight: 1.55, whiteSpace: 'normal' }}>
                            Tỷ lệ mở tính theo lượt tải ảnh theo dõi, có thể cao hơn thực tế với một số ứng dụng mail.
                        </Typography>
                    </RepSection>

                    <RepSection title="Người nhận">
                        <Box sx={{ fontSize: 13, color: 'grey.700' }}>
                            {campaign.audience?.label || emSegLabel(campaign.audience)}
                        </Box>
                    </RepSection>

                    <RepSection title="Email đã gửi" divider={false}>
                        <Box
                            sx={{
                                maxWidth: 420,
                                borderRadius: '12px',
                                overflow: 'hidden',
                                border: '1px solid',
                                borderColor: 'divider',
                            }}
                        >
                            <EmMailPreview draft={campaign} mobile />
                        </Box>
                    </RepSection>
                </Box>
            </Scrollbar>

            <EmConfirmDialog
                open={!!confirmAct}
                title={confirmMeta?.title}
                tone={confirmMeta?.tone}
                ok={confirmMeta?.ok}
                onConfirm={() => { const k = confirmAct; setConfirmAct(null); onAction?.(k, campaign); }}
                onCancel={() => setConfirmAct(null)}
            >
                {confirmMeta?.buildMsg(campaign)}
            </EmConfirmDialog>
        </Drawer>
    );
}
