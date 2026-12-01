// ⚠️ MOCK MODE — module Email Marketing của admin dùng dữ liệu giả.
// Giữ nguyên signature của src/actions/zibuEmail/zibuEmail.js (zeno-crm-fe) để
// các component import không đổi; khi BE sẵn endpoint chỉ cần thay file này.
// State giữ trong module-scope (templates, campaigns, unsubs, footer); SWR key
// prefix `/mock-em/*` để `refresh*` mutate theo prefix mà không cần axios.

'use client';

import { useMemo } from 'react';
import useSWR, { mutate } from 'swr';

import {
    EM_TEMPLATES,
    EM_CAMPAIGNS,
    EM_UNSUB_LIST,
    EM_FOOTER_DEFAULT,
    EM_SEG_AUDIENCE_COUNT,
    EM_MOCK_RECIPIENTS,
    nowSec,
    DAY,
} from 'src/mock-data/email-marketing';

const BASE = '/mock-em';

// clone để state không share reference với mock-data gốc
const clone = (v) => (typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)));

const state = {
    templates: clone(EM_TEMPLATES),
    campaigns: clone(EM_CAMPAIGNS),
    unsubs: clone(EM_UNSUB_LIST),
    footer: clone(EM_FOOTER_DEFAULT),
};

const swrOptions = {
    revalidateIfStale: true,
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
};

const genId = () => `em-mock-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
const delay = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const resp = (payload) => ({ data: { data: payload } });

function qs(params = {}) {
    const clean = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    );
    const q = new URLSearchParams(clean).toString();
    return q ? `?${q}` : '';
}

const refreshByPrefix = (prefix) =>
    mutate((key) => typeof key === 'string' && key.startsWith(prefix), undefined, { revalidate: true });

// ─── Fetchers (đọc từ state) ────────────────────────────────────────────────

const fetchTemplates = () => ({ data: { items: state.templates } });

const fetchTemplateDetail = (id) => {
    const t = state.templates.find((x) => x.id === id);
    return { data: t || null };
};

const fetchCampaigns = (params = {}) => {
    let items = state.campaigns.slice();
    if (params.status) items = items.filter((c) => c.status === params.status);
    if (params.q) {
        const q = String(params.q).toLowerCase();
        items = items.filter((c) => (c.name || '').toLowerCase().includes(q) || (c.subject || '').toLowerCase().includes(q));
    }
    const statusCount = state.campaigns.reduce((acc, c) => {
        acc[c.status] = (acc[c.status] || 0) + 1;
        return acc;
    }, {});
    const page = Number(params.page) || 1;
    const perPage = Number(params.perPage) || 20;
    const total = items.length;
    const totalPage = Math.max(1, Math.ceil(total / perPage));
    const pagedItems = items.slice((page - 1) * perPage, page * perPage);
    return { data: { items: pagedItems, status_count: statusCount, meta: { page, perPage, total, totalPage } } };
};

const fetchCampaignDetail = (id) => {
    const c = state.campaigns.find((x) => x.id === id);
    return { data: c || null };
};

const fetchCampaignReport = (id) => {
    const c = state.campaigns.find((x) => x.id === id);
    if (!c) return { data: null };
    const s = c.stats || { total: 0, sent: 0, failed: 0, opened: 0, clicked: 0, unsub: 0 };
    const rate = (n, d) => (d > 0 ? Math.round((n / d) * 1000) / 10 : 0);
    return {
        data: {
            ...c,
            stats: s,
            rates: {
                delivered: rate(s.sent - s.failed, s.total),
                open: rate(s.opened, s.sent),
                click: rate(s.clicked, s.sent),
                unsub: rate(s.unsub, s.sent),
            },
        },
    };
};

const fetchCampaignSends = (id, params = {}) => {
    const c = state.campaigns.find((x) => x.id === id);
    if (!c) return { data: { items: [], meta: { page: 1, perPage: 20, total: 0, totalPage: 0 } } };
    const s = c.stats || { sent: 0, failed: 0, opened: 0, clicked: 0, unsub: 0 };
    const total = s.sent || EM_MOCK_RECIPIENTS.length;
    const items = EM_MOCK_RECIPIENTS.slice(0, total).map((r, i) => ({
        id: `${id}-send-${i}`,
        email: r.email,
        name: r.label,
        status: i < (s.failed || 0) ? 'failed' : 'delivered',
        opened: i < (s.opened || 0),
        clicked: i < (s.clicked || 0),
        unsub: i < (s.unsub || 0),
        at: (c.at || nowSec()) + i * 30,
    }));
    const page = Number(params.page) || 1;
    const perPage = Number(params.perPage) || 20;
    const totalPage = Math.max(1, Math.ceil(items.length / perPage));
    const paged = items.slice((page - 1) * perPage, page * perPage);
    return { data: { items: paged, meta: { page, perPage, total: items.length, totalPage } } };
};

const fetchCampaignKpi = () => {
    const cutoff = nowSec() - 30 * DAY;
    const recent = state.campaigns.filter((c) => c.at && c.at >= cutoff && c.stats);
    const sum = (k) => recent.reduce((a, c) => a + (c.stats?.[k] || 0), 0);
    const sent_30d = sum('sent');
    const failedSum = sum('failed');
    const delivered_30d = Math.max(0, sent_30d - failedSum);
    const opened = sum('opened');
    const clicked = sum('clicked');
    const rate = (n, d) => (d > 0 ? Math.round((n / d) * 1000) / 10 : 0);
    const failed_campaigns = state.campaigns.filter((c) => c.status === 'failed').length;
    const paused_campaigns = state.campaigns.filter((c) => c.status === 'paused').length;
    return {
        data: {
            sent_30d,
            delivered_30d,
            open_rate: rate(opened, sent_30d),
            click_rate: rate(clicked, sent_30d),
            needs_attention: failed_campaigns + paused_campaigns,
            failed_campaigns,
            paused_campaigns,
        },
    };
};

const fetchStats = () => {
    const cutoff = nowSec() - 30 * DAY;
    const recent = state.campaigns.filter((c) => c.at && c.at >= cutoff && c.stats);
    const sum = (k) => recent.reduce((a, c) => a + (c.stats?.[k] || 0), 0);
    const total_30d = sum('sent');
    const opened = sum('opened');
    const clicked = sum('clicked');
    const rate = (n, d) => (d > 0 ? Math.round((n / d) * 1000) / 10 : 0);
    // by_day: group campaigns by day
    const buckets = new Map();
    for (const c of recent) {
        const d = new Date(c.at * 1000);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const b = buckets.get(key) || { date: key, sent: 0, open: 0, click: 0 };
        b.sent += c.stats?.sent || 0;
        b.open += c.stats?.opened || 0;
        b.click += c.stats?.clicked || 0;
        buckets.set(key, b);
    }
    const by_day = Array.from(buckets.values()).sort((a, b) => a.date.localeCompare(b.date));
    const top_campaigns = recent
        .slice()
        .sort((a, b) => (b.stats?.opened || 0) - (a.stats?.opened || 0))
        .slice(0, 5)
        .map((c) => ({ id: c.id, name: c.name, subject: c.subject, stats: c.stats }));
    return {
        data: {
            total_30d,
            open_rate: rate(opened, total_30d),
            click_rate: rate(clicked, total_30d),
            by_day,
            top_campaigns,
        },
    };
};

const fetchUnsubs = (params = {}) => {
    let items = state.unsubs.slice();
    if (params.q) {
        const q = String(params.q).toLowerCase();
        items = items.filter((u) => u.email.toLowerCase().includes(q) || (u.name || '').toLowerCase().includes(q));
    }
    const page = Number(params.page) || 1;
    const perPage = Number(params.perPage) || 20;
    const total = items.length;
    const totalPage = Math.max(1, Math.ceil(total / perPage));
    const paged = items.slice((page - 1) * perPage, page * perPage);
    return { data: { items: paged, meta: { page, perPage, total, totalPage } } };
};

const fetchUnsubSummary = () => {
    const cutoff = nowSec() - 30 * DAY;
    const by_reason = state.unsubs.reduce((acc, u) => {
        const k = u.reason || 'Khác';
        acc[k] = (acc[k] || 0) + 1;
        return acc;
    }, {});
    return {
        data: {
            total: state.unsubs.length,
            last_30d: state.unsubs.filter((u) => u.at >= cutoff).length,
            by_reason,
        },
    };
};

const fetchAudiencePreview = (body = {}) => {
    const seg = body?.seg || {};
    const src = seg.src || 'signups';
    const f = seg.f || {};
    const parts = [];
    if (f.stage) parts.push(`${src}:${f.stage.join(',')}`);
    else if (f.plan) parts.push(`${src}:${f.plan.join(',')}`);
    else if (f.status) parts.push(`${src}:${f.status.join(',')}`);
    else parts.push(src);
    if (f.care) parts[0] = `${parts[0]}:${f.care.join(',')}`;
    const key = parts[0];
    const total = EM_SEG_AUDIENCE_COUNT[key] ?? EM_MOCK_RECIPIENTS.length;
    return {
        data: {
            total,
            sample: EM_MOCK_RECIPIENTS.slice(0, Math.min(5, total)),
        },
    };
};

// router cho useSWR key (string) → payload
const mockFetcher = async (key) => {
    await delay(60);
    const [path, query = ''] = key.split('?');
    const params = Object.fromEntries(new URLSearchParams(query));
    const parts = path.replace(`${BASE}/`, '').split('/');
    // templates/list
    if (parts[0] === 'templates' && parts[1] === 'list') return fetchTemplates();
    if (parts[0] === 'templates' && parts[2] === 'detail') return fetchTemplateDetail(parts[1]);
    if (parts[0] === 'campaigns' && parts[1] === 'list') return fetchCampaigns(params);
    if (parts[0] === 'campaigns' && parts[1] === 'kpi') return fetchCampaignKpi();
    if (parts[0] === 'campaigns' && parts[2] === 'detail') return fetchCampaignDetail(parts[1]);
    if (parts[0] === 'campaigns' && parts[2] === 'report') return fetchCampaignReport(parts[1]);
    if (parts[0] === 'campaigns' && parts[2] === 'sends') return fetchCampaignSends(parts[1], params);
    if (parts[0] === 'stats') return fetchStats();
    if (parts[0] === 'unsubscribes' && parts[1] === 'list') return fetchUnsubs(params);
    if (parts[0] === 'unsubscribes' && parts[1] === 'summary') return fetchUnsubSummary();
    if (parts[0] === 'settings' && parts[1] === 'footer') return { data: state.footer };
    return { data: null };
};

// ─── Templates ──────────────────────────────────────────────────────────────

export const useGetEmailTemplates = (params = {}) => {
    const url = `${BASE}/templates/list${qs(params)}`;
    const { data, isLoading, error, isValidating } = useSWR(url, mockFetcher, {
        ...swrOptions,
        keepPreviousData: true,
    });
    return useMemo(() => ({
        items: data?.data?.items || [],
        loading: isLoading,
        validating: isValidating,
        error,
    }), [data, error, isLoading, isValidating]);
};

export const refreshEmailTemplates = () => refreshByPrefix(`${BASE}/templates/list`);

export const useGetEmailTemplateDetail = (id, open = true) => {
    const shouldFetch = !!id && open;
    const url = shouldFetch ? `${BASE}/templates/${id}/detail` : null;
    const { data, isLoading, error } = useSWR(url, mockFetcher, { revalidateOnFocus: false });
    return useMemo(() => ({
        data: data?.data || null,
        loading: shouldFetch && isLoading,
        error,
    }), [data, error, isLoading, shouldFetch]);
};

export const actionCreateEmailTemplate = async (body) => {
    await delay();
    const t = { id: genId(), ...body };
    state.templates.unshift(t);
    refreshByPrefix(`${BASE}/templates/list`);
    return resp(t);
};

export const actionUpdateEmailTemplate = async (id, body) => {
    await delay();
    const i = state.templates.findIndex((x) => x.id === id);
    if (i >= 0) state.templates[i] = { ...state.templates[i], ...body };
    refreshByPrefix(`${BASE}/templates`);
    return resp(state.templates[i] || null);
};

export const actionDeleteEmailTemplate = async (id) => {
    await delay();
    state.templates = state.templates.filter((x) => x.id !== id);
    refreshByPrefix(`${BASE}/templates/list`);
    return resp({ id });
};

// ─── Imports (file-based audience) ──────────────────────────────────────────

export const actionCreateEmailImport = async (file) => {
    await delay();
    const id = genId();
    return resp({
        id,
        file: file?.name || 'import.xlsx',
        total: EM_MOCK_RECIPIENTS.length,
        valid: EM_MOCK_RECIPIENTS.length,
        rejected: 0,
        sample: EM_MOCK_RECIPIENTS.slice(0, 5),
    });
};

export const actionUpdateEmailImport = async (id, body) => {
    await delay();
    return resp({ id, ...body });
};

export const EMAIL_IMPORT_REJECTED_URL = (id) => `${BASE}/imports/${id}/rejected-csv`;
export const EMAIL_IMPORT_TEMPLATE_XLSX_URL = `${BASE}/imports/template-xlsx`;
export const EMAIL_IMPORT_TEMPLATE_CSV_URL = `${BASE}/imports/template-csv`;

// ─── Audience ───────────────────────────────────────────────────────────────

export const actionPreviewEmailAudience = async (body) => {
    await delay();
    return resp(fetchAudiencePreview(body).data);
};

export const useGetEmailAudiencePreview = (body, enabled = true) => {
    const key = enabled ? [`${BASE}/audience/preview`, JSON.stringify(body)] : null;
    const { data, isLoading, error } = useSWR(
        key,
        async () => {
            await delay(60);
            return fetchAudiencePreview(body);
        },
        {
            revalidateOnFocus: false,
            revalidateOnReconnect: false,
            revalidateIfStale: false,
            keepPreviousData: true,
            dedupingInterval: 60000,
        }
    );
    return useMemo(() => ({
        data: data?.data || null,
        loading: enabled && isLoading,
        error,
    }), [data, error, isLoading, enabled]);
};

// ─── Campaigns ──────────────────────────────────────────────────────────────

export const useGetEmailCampaigns = (params = {}) => {
    const url = `${BASE}/campaigns/list${qs(params)}`;
    const { data, isLoading, error, isValidating } = useSWR(url, mockFetcher, {
        ...swrOptions,
        keepPreviousData: true,
        refreshInterval: 5000,
    });
    return useMemo(() => ({
        items: data?.data?.items || [],
        statusCount: data?.data?.status_count || {},
        meta: data?.data?.meta || { page: 1, perPage: 20, total: 0, totalPage: 0 },
        loading: isLoading,
        validating: isValidating,
        error,
    }), [data, error, isLoading, isValidating]);
};

export const refreshEmailCampaigns = () => refreshByPrefix(`${BASE}/campaigns/list`);

export const useGetEmailCampaignKpi = () => {
    const url = `${BASE}/campaigns/kpi`;
    const { data, isLoading, error } = useSWR(url, mockFetcher, {
        revalidateOnFocus: false,
        dedupingInterval: 30000,
    });
    return useMemo(() => ({
        data: data?.data || null,
        loading: isLoading,
        error,
    }), [data, error, isLoading]);
};

export const refreshEmailKpi = () => mutate(`${BASE}/campaigns/kpi`);

export const useGetEmailCampaignDetail = (id, open = true) => {
    const shouldFetch = !!id && open;
    const url = shouldFetch ? `${BASE}/campaigns/${id}/detail` : null;
    const { data, isLoading, error } = useSWR(url, mockFetcher, { revalidateOnFocus: false });
    return useMemo(() => ({
        data: data?.data || null,
        loading: shouldFetch && isLoading,
        error,
    }), [data, error, isLoading, shouldFetch]);
};

export const useGetEmailCampaignReport = (id, open = true) => {
    const shouldFetch = !!id && open;
    const url = shouldFetch ? `${BASE}/campaigns/${id}/report` : null;
    const { data, isLoading, error } = useSWR(url, mockFetcher, { revalidateOnFocus: false });
    return useMemo(() => ({
        data: data?.data || null,
        loading: shouldFetch && isLoading,
        error,
    }), [data, error, isLoading, shouldFetch]);
};

export const useGetEmailCampaignSends = (id, params = {}, enabled = true) => {
    const shouldFetch = !!id && enabled;
    const url = shouldFetch ? `${BASE}/campaigns/${id}/sends${qs(params)}` : null;
    const { data, isLoading, error, isValidating } = useSWR(url, mockFetcher, {
        ...swrOptions,
        keepPreviousData: true,
    });
    return useMemo(() => ({
        items: data?.data?.items || [],
        meta: data?.data?.meta || { page: 1, perPage: 20, total: 0, totalPage: 0 },
        loading: shouldFetch && isLoading,
        validating: isValidating,
        error,
    }), [data, error, isLoading, isValidating, shouldFetch]);
};

const refreshCampaignScopes = (id) => {
    refreshByPrefix(`${BASE}/campaigns/list`);
    mutate(`${BASE}/campaigns/kpi`);
    if (id) {
        mutate(`${BASE}/campaigns/${id}/detail`);
        mutate(`${BASE}/campaigns/${id}/report`);
        refreshByPrefix(`${BASE}/campaigns/${id}/sends`);
    }
};

const patchCampaign = (id, patch) => {
    const i = state.campaigns.findIndex((c) => c.id === id);
    if (i >= 0) state.campaigns[i] = { ...state.campaigns[i], ...patch };
    return i >= 0 ? state.campaigns[i] : null;
};

export const actionCreateEmailCampaign = async (body) => {
    await delay();
    const c = {
        id: genId(),
        status: 'draft',
        by: 'me',
        at: nowSec(),
        ...body,
    };
    state.campaigns.unshift(c);
    refreshCampaignScopes();
    return resp(c);
};

export const actionUpdateEmailCampaign = async (id, body) => {
    await delay();
    const c = patchCampaign(id, body);
    refreshCampaignScopes(id);
    return resp(c);
};

export const actionPreviewEmailCampaign = async (body) => {
    await delay();
    return resp({ html: body?.html || '', subject: body?.subject || '', preheader: body?.pre || '' });
};

export const actionUploadEmailAsset = async (file) => {
    await delay();
    return resp({
        url: `${BASE}/assets/${genId()}-${file?.name || 'file'}`,
        name: file?.name || 'file',
        size: file?.size || 0,
    });
};

export const actionDuplicateEmailCampaign = async (id) => {
    await delay();
    const src = state.campaigns.find((c) => c.id === id);
    if (!src) return resp(null);
    const copy = { ...clone(src), id: genId(), status: 'draft', at: nowSec(), by: 'me', name: `${src.name} (bản sao)` };
    delete copy.stats;
    delete copy.pauseNote;
    delete copy.stopNote;
    delete copy.error;
    state.campaigns.unshift(copy);
    refreshCampaignScopes();
    return resp(copy);
};

export const actionValidateEmailCampaign = async (id, body) => {
    await delay(80);
    return resp({ valid: true, warnings: [], ...body });
};

export const actionTestSendEmailCampaign = async (id, body) => {
    await delay();
    return resp({ id, sent_to: body?.emails || [], at: nowSec() });
};

export const actionSendEmailCampaign = async (id) => {
    await delay();
    const c = patchCampaign(id, { status: 'sending', at: nowSec() });
    refreshCampaignScopes(id);
    return resp(c);
};

export const actionScheduleEmailCampaign = async (id, body) => {
    await delay();
    const at = Number(body?.at) || nowSec() + DAY;
    const c = patchCampaign(id, { status: 'scheduled', at });
    refreshCampaignScopes(id);
    return resp(c);
};

export const actionUnscheduleEmailCampaign = async (id) => {
    await delay();
    const c = patchCampaign(id, { status: 'draft', at: null });
    refreshCampaignScopes(id);
    return resp(c);
};

export const actionPauseEmailCampaign = async (id) => {
    await delay();
    const c = patchCampaign(id, { status: 'paused' });
    refreshCampaignScopes(id);
    return resp(c);
};

export const actionResumeEmailCampaign = async (id) => {
    await delay();
    const c = patchCampaign(id, { status: 'sending', pauseNote: undefined });
    refreshCampaignScopes(id);
    return resp(c);
};

export const actionStopEmailCampaign = async (id) => {
    await delay();
    const c = patchCampaign(id, { status: 'stopped' });
    refreshCampaignScopes(id);
    return resp(c);
};

export const actionRetryEmailCampaign = async (id) => {
    await delay();
    const c = patchCampaign(id, { status: 'sending', error: undefined, at: nowSec() });
    refreshCampaignScopes(id);
    return resp(c);
};

export const actionToDraftEmailCampaign = async (id) => {
    await delay();
    const c = patchCampaign(id, { status: 'draft', at: null });
    refreshCampaignScopes(id);
    return resp(c);
};

// ─── Stats ──────────────────────────────────────────────────────────────────

export const useGetEmailStats = (params = {}) => {
    const url = `${BASE}/stats${qs(params)}`;
    const { data, isLoading, error } = useSWR(url, mockFetcher, {
        revalidateOnFocus: false,
        keepPreviousData: true,
    });
    return useMemo(() => ({
        data: data?.data || null,
        loading: isLoading,
        error,
    }), [data, error, isLoading]);
};

// ─── Unsubscribes ───────────────────────────────────────────────────────────

export const useGetEmailUnsubscribes = (params = {}) => {
    const url = `${BASE}/unsubscribes/list${qs(params)}`;
    const { data, isLoading, error, isValidating } = useSWR(url, mockFetcher, {
        ...swrOptions,
        keepPreviousData: true,
    });
    return useMemo(() => ({
        items: data?.data?.items || [],
        meta: data?.data?.meta || { page: 1, perPage: 20, total: 0, totalPage: 0 },
        loading: isLoading,
        validating: isValidating,
        error,
    }), [data, error, isLoading, isValidating]);
};

export const refreshEmailUnsubs = () => {
    refreshByPrefix(`${BASE}/unsubscribes/list`);
    mutate(`${BASE}/unsubscribes/summary`);
};

export const useGetEmailUnsubscribeSummary = () => {
    const url = `${BASE}/unsubscribes/summary`;
    const { data, isLoading, error } = useSWR(url, mockFetcher, {
        revalidateOnFocus: false,
        dedupingInterval: 60000,
    });
    return useMemo(() => ({
        data: data?.data || null,
        loading: isLoading,
        error,
    }), [data, error, isLoading]);
};

export const actionCreateEmailUnsubscribe = async (body) => {
    await delay();
    const entry = {
        email: body?.email || '',
        name: body?.name || '',
        reason: body?.reason || 'Khác',
        source: body?.source || 'manual',
        by: body?.by || 'me',
        at: nowSec(),
        ...body,
    };
    state.unsubs.unshift(entry);
    refreshByPrefix(`${BASE}/unsubscribes/list`);
    mutate(`${BASE}/unsubscribes/summary`);
    return resp(entry);
};

export const actionRestoreEmailUnsubscribe = async (body) => {
    await delay();
    const emails = Array.isArray(body?.emails) ? body.emails : body?.email ? [body.email] : [];
    state.unsubs = state.unsubs.filter((u) => !emails.includes(u.email));
    refreshByPrefix(`${BASE}/unsubscribes/list`);
    mutate(`${BASE}/unsubscribes/summary`);
    return resp({ restored: emails });
};

// ─── Footer settings ────────────────────────────────────────────────────────

export const useGetEmailFooter = () => {
    const url = `${BASE}/settings/footer`;
    const { data, isLoading, error } = useSWR(url, mockFetcher, { revalidateOnFocus: false });
    return useMemo(() => ({
        data: data?.data || null,
        loading: isLoading,
        error,
    }), [data, error, isLoading]);
};

export const refreshEmailFooter = () => mutate(`${BASE}/settings/footer`);

export const actionUpdateEmailFooter = async (body) => {
    await delay();
    state.footer = { ...state.footer, ...body };
    mutate(`${BASE}/settings/footer`);
    return resp(state.footer);
};
