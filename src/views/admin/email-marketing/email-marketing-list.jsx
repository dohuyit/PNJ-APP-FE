'use client';

import { toast } from 'sonner';
import { useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { fShortenNumber } from 'src/utils/format-number';

import {
    refreshEmailKpi,
    refreshEmailUnsubs,
    refreshEmailCampaigns,
    refreshEmailTemplates,
    useGetEmailCampaignKpi,
    actionSendEmailCampaign,
    actionStopEmailCampaign,
    actionPauseEmailCampaign,
    actionRetryEmailCampaign,
    actionCreateEmailCampaign,
    actionResumeEmailCampaign,
    actionUpdateEmailCampaign,
    actionDeleteEmailTemplate,
    actionCreateEmailTemplate,
    actionUpdateEmailTemplate,
    actionToDraftEmailCampaign,
    actionScheduleEmailCampaign,
    actionDuplicateEmailCampaign,
    actionCreateEmailUnsubscribe,
    actionRestoreEmailUnsubscribe,
    actionUnscheduleEmailCampaign,
} from 'src/actions/admin/email-marketing';

import { Iconify } from 'src/components/iconify';

import { MAIN_TABS } from './constants';
import { EmStatsTab } from './tabs/em-stats-tab';
import { EmUnsubTab } from './tabs/em-unsub-tab';
import { EmReportDrawer } from './em-report-drawer';
import { EmSettingsTab } from './tabs/em-settings-tab';
import { EmComposerDrawer } from './em-composer-drawer';
import { EmCampaignsTab } from './tabs/em-campaigns-tab';
import { EmTemplatesTab } from './tabs/em-templates-tab';
import { EmTestSendDrawer } from './em-test-send-drawer';
import { EmUnsubAddDrawer } from './em-unsub-add-drawer';
import { EmUnsubDemoDialog } from './em-unsub-demo-dialog';
import { EmHtmlEditorDrawer } from './em-html-editor-drawer';
import { EmConfirmDialog } from './elements/em-confirm-dialog';

function StatItem({ label, value, sub, title }) {
    return (
        <Box sx={{ p: '14px 22px', bgcolor: 'background.paper', minWidth: 0 }} title={title}>
            <Typography component="div" sx={{ fontSize: 11, fontWeight: 600, lineHeight: 1.5, textTransform: 'uppercase', letterSpacing: '.06em', color: 'text.disabled' }}>
                {label}
            </Typography>
            <Typography component="div" sx={{ mt: '2px', fontFamily: '"Barlow", sans-serif', fontSize: 22, fontWeight: 700, lineHeight: 1.2, letterSpacing: '-.01em', fontVariantNumeric: 'tabular-nums', color: 'text.primary' }}>
                {value}
            </Typography>
            {sub && (
                <Typography component="div" sx={{ mt: '2px', fontSize: 11.5, lineHeight: 1.4, color: 'text.secondary' }}>
                    {sub}
                </Typography>
            )}
        </Box>
    );
}

export function EmailMarketingList() {
    const [tab, setTab] = useState('campaigns');
    const [settingsDirty, setSettingsDirty] = useState(false);
    const [pendingTab, setPendingTab] = useState(null);
    const [composer, setComposer] = useState({ open: false, initial: null });
    const [report, setReport] = useState({ open: false, campaign: null });
    const [testDrawer, setTestDrawer] = useState({ open: false });
    const [unsubAdd, setUnsubAdd] = useState({ open: false });
    const [unsubDemo, setUnsubDemo] = useState({ open: false });
    const [htmlEditor, setHtmlEditor] = useState({ open: false, initial: null });

    const handleTabChange = (next) => {
        if (next === tab) return;
        if (tab === 'settings' && settingsDirty) { setPendingTab(next); return; }
        setTab(next);
    };

    const kpiSWR = useGetEmailCampaignKpi();

    const kpi = kpiSWR.data || {};
    const sent30d = kpi.sent_30d ?? 0;
    const openPct = kpi.open_rate != null ? String(kpi.open_rate).replace('.', ',') : null;
    const clickPct = kpi.click_rate != null ? String(kpi.click_rate).replace('.', ',') : null;
    const delivered = kpi.delivered_30d ?? 0;
    const attention = kpi.needs_attention ?? 0;
    const count = { failed: kpi.failed_campaigns ?? 0, paused: kpi.paused_campaigns ?? 0 };

    const handleCreate = () => setComposer({ open: true, initial: null });
    const handleTemplateUse = (tpl) => setComposer({ open: true, initial: { template_id: tpl.id, name: `Chiến dịch từ "${tpl.name}"` } });

    const handleCampaignClick = useCallback((campaign) => {
        if (campaign.status === 'draft' || campaign.status === 'scheduled') {
            setComposer({ open: true, initial: { ...campaign, when: campaign.status === 'scheduled' ? 'later' : 'now' } });
        } else {
            setReport({ open: true, campaign });
        }
    }, []);

    const handlePersist = async (body, status) => {
        const { id, scheduled_at, ...rest } = body || {};
        try {
            const res = id
                ? await actionUpdateEmailCampaign(id, rest)
                : await actionCreateEmailCampaign(rest);
            const saved = res?.data?.data;
            const cid = saved?.id || id;
            if (cid && status === 'sending') await actionSendEmailCampaign(cid);
            if (cid && status === 'scheduled' && scheduled_at) await actionScheduleEmailCampaign(cid, { scheduled_at });
        } finally {
            refreshEmailCampaigns();
            refreshEmailKpi();
        }
    };

    const handleReportAction = async (action, campaign) => {
        if (action === 'edit') {
            setReport({ open: false, campaign: null });
            try { await actionToDraftEmailCampaign(campaign.id); } finally { refreshEmailCampaigns(); }
            setComposer({ open: true, initial: { ...campaign, when: 'now', status: 'draft' } });
            return;
        }
        if (action === 'duplicate') {
            setReport({ open: false, campaign: null });
            try {
                const res = await actionDuplicateEmailCampaign(campaign.id);
                const dup = res?.data?.data;
                if (dup) setComposer({ open: true, initial: dup });
            } finally { refreshEmailCampaigns(); }
            return;
        }
        try {
            if (action === 'pause')  await actionPauseEmailCampaign(campaign.id);
            if (action === 'resume') await actionResumeEmailCampaign(campaign.id);
            if (action === 'stop')   await actionStopEmailCampaign(campaign.id);
            if (action === 'retry')  await actionRetryEmailCampaign(campaign.id);
        } finally {
            refreshEmailCampaigns();
            refreshEmailKpi();
            setReport({ open: false, campaign: null });
        }
    };

    const handleUnsubAdd = async ({ email, reason }) => {
        try { await actionCreateEmailUnsubscribe({ email, reason }); } finally { refreshEmailUnsubs(); }
    };

    const handleUnsubDemo = async ({ email, reason }) => {
        try { await actionCreateEmailUnsubscribe({ email, reason }); } finally { refreshEmailUnsubs(); }
    };

    const handleUnsubResub = (email) => {
        const promise = (async () => {
            try { await actionRestoreEmailUnsubscribe({ email }); } finally { refreshEmailUnsubs(); }
        })();
        toast.promise(promise, {
            loading: 'Đang gỡ khỏi danh sách hủy nhận...',
            success: 'Đã cho phép nhận email lại',
            error: 'Gỡ khỏi danh sách thất bại',
        });
        return promise;
    };

    const handleHtmlSave = (tpl) => {
        const body = {
            name: tpl.name,
            desc: tpl.desc,
            category: tpl.category || tpl.cat,
            html: tpl.html,
            subject: tpl.subject,
            preheader: tpl.preheader || tpl.pre,
        };
        const promise = (async () => {
            try {
                if (tpl.id) await actionUpdateEmailTemplate(tpl.id, body);
                else await actionCreateEmailTemplate(body);
            } finally { refreshEmailTemplates(); }
        })();
        toast.promise(promise, {
            loading: tpl.id ? 'Đang lưu mẫu...' : 'Đang tạo mẫu...',
            success: tpl.id ? 'Đã lưu mẫu email' : 'Đã tạo mẫu email',
            error: (res) => res?.message || (tpl.id ? 'Lưu mẫu thất bại' : 'Tạo mẫu thất bại'),
        });
        return promise;
    };

    const handleHtmlDelete = (tpl) => {
        if (!tpl.id) { setHtmlEditor({ open: false, initial: null }); return Promise.resolve(); }
        const promise = (async () => {
            try { await actionDeleteEmailTemplate(tpl.id); } finally { refreshEmailTemplates(); }
        })();
        toast.promise(promise, {
            loading: 'Đang xoá mẫu...',
            success: 'Đã xoá mẫu email',
            error: (res) => res?.message || 'Xoá mẫu thất bại',
        });
        promise.then(() => setHtmlEditor({ open: false, initial: null })).catch(() => {});
        return promise;
    };

    const handleUnschedule = async (id) => {
        try { await actionUnscheduleEmailCampaign(id); } finally { refreshEmailCampaigns(); }
    };

    return (
        <>
            <Card sx={{ borderRadius: 0, p: '22px 28px 14px', borderBottom: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
                <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2} flexWrap="wrap">
                    <Box>
                        <Typography
                            component="h1"
                            sx={{ fontFamily: '"Barlow", sans-serif', fontSize: '22px !important', fontWeight: 700, letterSpacing: '-.02em', color: 'text.primary', m: 0 }}
                        >
                            Email marketing
                        </Typography>
                        <Box sx={{ mt: 0.5, fontSize: 13.5, color: 'text.primary', lineHeight: 1.5 }}>
                            Gửi email hàng loạt tới khách đăng ký và nhà bán hàng qua hệ thống gửi mail của PNJ.
                        </Box>
                    </Box>
                    <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        onClick={handleCreate}
                        startIcon={<Iconify icon="material-symbols-light:add" width={16} />}
                    >
                        Tạo chiến dịch
                    </Button>
                </Stack>
            </Card>

            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
                    gap: '1px',
                    bgcolor: 'divider',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <StatItem
                    label="EMAIL ĐÃ GỬI 30 NGÀY"
                    value={fShortenNumber(sent30d)}
                    sub={delivered ? `${fShortenNumber(delivered)} đến hộp thư` : 'Không có dữ liệu'}
                />
                <StatItem
                    label="TỶ LỆ MỞ"
                    value={openPct ? `${openPct}%` : '—'}
                    title="Tính theo lượt tải ảnh theo dõi, có thể cao hơn thực tế với một số ứng dụng mail"
                />
                <StatItem
                    label="TỶ LỆ BẤM LINK"
                    value={clickPct ? `${clickPct}%` : '—'}
                />
                <StatItem
                    label="CẦN XỬ LÝ"
                    value={attention}
                    sub={
                        attention ? (
                            <>
                                {count.failed ? <Box component="span" sx={{ color: 'error.dark', fontWeight: 600 }}>{count.failed} gửi lỗi</Box> : null}
                                {count.failed && count.paused ? ' · ' : ''}
                                {count.paused ? `${count.paused} tạm dừng` : ''}
                            </>
                        ) : 'Không có chiến dịch lỗi'
                    }
                />
            </Box>

            <Card sx={{ borderRadius: 0, boxShadow: 'none' }}>
                <Tabs
                    value={tab}
                    onChange={(_, v) => handleTabChange(v)}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{
                        px: { xs: 1, md: 2 },
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        '& .MuiTabs-indicator': { bgcolor: 'primary.main' },
                        '& .MuiTab-root': {
                            minHeight: 48,
                            fontSize: 13.5,
                            fontWeight: 600,
                            textTransform: 'none',
                            color: 'text.secondary',
                            '&.Mui-selected': { color: 'primary.dark' },
                            '&.Mui-selected .iconify': { color: 'primary.main' },
                        },
                    }}
                >
                    {MAIN_TABS.map((t) => (
                        <Tab
                            key={t.value}
                            value={t.value}
                            iconPosition="start"
                            icon={<Iconify icon={t.icon} width={20} />}
                            label={t.label}
                            sx={{ gap: 0.75 }}
                        />
                    ))}
                </Tabs>
            </Card>

            {tab === 'campaigns' && <EmCampaignsTab onOpen={handleCampaignClick} />}
            {tab === 'stats' && <EmStatsTab onOpen={handleCampaignClick} />}
            {tab === 'templates' && (
                <EmTemplatesTab
                    onUse={handleTemplateUse}
                    onEditHtml={(tpl) => setHtmlEditor({ open: true, initial: tpl })}
                    onCreateHtml={() => setHtmlEditor({ open: true, initial: null })}
                    onDelete={handleHtmlDelete}
                />
            )}
            {tab === 'unsub' && (
                <EmUnsubTab
                    onViewDemo={() => setUnsubDemo({ open: true })}
                    onAddManual={() => setUnsubAdd({ open: true })}
                    onResub={handleUnsubResub}
                />
            )}
            {tab === 'settings' && <EmSettingsTab onDirtyChange={setSettingsDirty} />}

            <EmComposerDrawer
                open={composer.open}
                initial={composer.initial}
                onClose={() => setComposer({ open: false, initial: null })}
                onPersist={handlePersist}
                onUnschedule={handleUnschedule}
                onOpenTest={() => setTestDrawer({ open: true })}
                onEditTemplate={(tpl) => setHtmlEditor({ open: true, initial: tpl })}
                onViewSettings={() => setTab('settings')}
            />

            <EmReportDrawer
                open={report.open}
                campaign={report.campaign}
                onClose={() => setReport({ open: false, campaign: null })}
                onAction={handleReportAction}
            />

            <EmTestSendDrawer
                open={testDrawer.open}
                draft={composer.initial || { subject: '', from: 'sales', lastTest: null }}
                audienceCount={0}
                onClose={() => setTestDrawer({ open: false })}
                onSent={() => setTestDrawer({ open: false })}
            />

            <EmUnsubAddDrawer
                open={unsubAdd.open}
                onClose={() => setUnsubAdd({ open: false })}
                onAdd={handleUnsubAdd}
            />

            <EmUnsubDemoDialog
                open={unsubDemo.open}
                onClose={() => setUnsubDemo({ open: false })}
                onConfirm={handleUnsubDemo}
            />

            <EmHtmlEditorDrawer
                open={htmlEditor.open}
                initial={htmlEditor.initial}
                onClose={() => setHtmlEditor({ open: false, initial: null })}
                onSave={handleHtmlSave}
                onDelete={handleHtmlDelete}
            />

            <EmConfirmDialog
                open={!!pendingTab}
                title="Bỏ thay đổi chưa lưu?"
                tone="warning"
                ok="Bỏ thay đổi"
                cancel="Ở lại tab"
                onCancel={() => setPendingTab(null)}
                onConfirm={() => { const next = pendingTab; setPendingTab(null); setSettingsDirty(false); setTab(next); }}
            >
                Cài đặt chân email có thay đổi chưa lưu. Chuyển sang tab khác sẽ mất các thay đổi này.
            </EmConfirmDialog>
        </>
    );
}
