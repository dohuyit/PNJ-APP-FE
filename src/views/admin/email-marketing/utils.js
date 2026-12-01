import { EM_TPL_CATS, EM_SOURCE_META, EM_STATUS_META, EM_PERSONAL_TAGS, EM_STATUS_SORT_ORDER } from './constants';
import { EM_CAMPAIGNS, EM_TEMPLATES, EM_UNSUB_LIST, EM_USER_LABELS, EM_MOCK_RECIPIENTS, EM_SEG_AUDIENCE_COUNT } from 'src/mock-data/email-marketing';

const SEG_FILTER_LABELS = {
    signups: {
        care:     { not_cared: 'Chưa chăm sóc', in_progress: 'Đang chăm sóc', success: 'Thành công', failed: 'Không thành công', not_answered: 'Không nghe máy' },
        progress: { onboarding_pending: 'Chờ khởi tạo', completed: 'Hoàn tất' },
        type:     { SELLER: 'Người bán', AGENCY: 'Agency', FREELANCE: 'Freelancer', NONE: 'Chưa chọn loại' },
    },
    shops: {
        plan:        { free: 'Miễn phí', growth: 'Tăng trưởng', pro: 'Chuyên nghiệp', contact: 'Doanh nghiệp' },
        shop_status: { active: 'Đang hoạt động', inactive: 'Không hoạt động', deauthorized: 'Đã huỷ uỷ quyền' },
    },
};

const SEG_FILTER_ORDER = {
    signups: ['care', 'progress', 'type'],
    shops: ['plan', 'shop_status'],
};

export function emSegLabel(seg) {
    if (!seg) return '—';
    const src = seg.source || seg.src || 'signups';
    const filters = seg.filters || seg.f || {};
    const srcLabel = EM_SOURCE_META[src]?.label ?? src;
    const map = SEG_FILTER_LABELS[src] || {};
    const parts = (SEG_FILTER_ORDER[src] || Object.keys(map)).map((key) => {
        const vals = filters?.[key];
        if (!vals?.length) return null;
        return vals.map((v) => map[key]?.[v] || v).join(', ');
    }).filter(Boolean);
    return parts.length ? `${srcLabel} · ${parts.join(' · ')}` : `${srcLabel} · Tất cả`;
}

const EM_SEG_ALL_COUNT = { signups: 18, shops: 56 };

export function emEstimateAudience(seg) {
    if (!seg) return 0;
    const src = seg.src || 'signups';
    const activeEntries = Object.entries(seg.f || {}).filter(([, v]) => (v || []).length > 0);
    if (!activeEntries.length) return EM_SEG_ALL_COUNT[src] ?? 0;
    const sorted = activeEntries.sort(([a], [b]) => a.localeCompare(b));
    for (const [, v] of sorted) {
        const vals = v.join(',');
        const hit = EM_SEG_AUDIENCE_COUNT[`${src}:${vals}`];
        if (hit) return hit;
    }
    return EM_SEG_ALL_COUNT[src] ?? 0;
}

export function emWhoLabel(by) {
    if (!by) return '—';
    return EM_USER_LABELS[by] || by;
}

export function emPct(numer, denom, digits = 1) {
    if (!denom) return '—';
    const v = (numer / denom) * 100;
    return `${v.toFixed(digits).replace(/\.0$/, '').replace('.', ',')}%`;
}

export function emTplCatLabel(tpl) {
    if (!tpl) return '—';
    const cat = tpl.category || tpl.cat || '';
    const base = EM_TPL_CATS[cat] || cat || '';
    const parts = [base];
    const html = tpl.content?.html ?? tpl.html;
    if (html && cat !== 'html') parts.push('HTML');
    if (!tpl.is_system && tpl.is_system !== undefined) parts.push('Tự tạo');
    else if (tpl.custom) parts.push('Tự tạo');
    return parts.join(' · ');
}

// Trả về mảng {text, isToken} để consumer render chip trong React.
// Token hiển thị LABEL tiếng Việt (vd "Tên cửa hàng"), fallback về key raw.
export function emParseTokens(text) {
    const str = String(text || '');
    if (!str) return [];
    const out = [];
    const re = /\{\{\s*(\w+)\s*\}\}/g;
    let last = 0;
    let m = re.exec(str);
    while (m) {
        if (m.index > last) out.push({ text: str.slice(last, m.index), isToken: false });
        const tag = EM_PERSONAL_TAGS.find((t) => t.key === m[1]);
        out.push({ text: tag ? tag.label : m[1], isToken: true });
        last = m.index + m[0].length;
        m = re.exec(str);
    }
    if (last < str.length) out.push({ text: str.slice(last), isToken: false });
    return out;
}

export function emRollup30d(campaigns) {
    const since = Math.floor(Date.now() / 1000) - 30 * 86400;
    const sum = { sent: 0, failed: 0, opened: 0, clicked: 0, unsub: 0 };
    const count = {};
    campaigns.forEach((c) => {
        count[c.status] = (count[c.status] || 0) + 1;
        if (c.stats && c.at && c.at >= since) {
            Object.keys(sum).forEach((k) => { sum[k] += c.stats[k] || 0; });
        }
    });
    const delivered = Math.max(0, sum.sent - sum.failed);
    const attention = (count.failed || 0) + (count.paused || 0);
    return { sum, delivered, count, attention };
}

export function emFilterCampaigns(campaigns, { query = '', status = '' } = {}) {
    const q = String(query || '').trim().toLowerCase();
    return campaigns
        .filter((c) => (!status || c.status === status))
        .filter((c) => !q || `${c.name} ${c.subject || ''}`.toLowerCase().includes(q))
        .sort((a, b) => (
            (EM_STATUS_SORT_ORDER[a.status] - EM_STATUS_SORT_ORDER[b.status])
            || ((b.at || 9e9) - (a.at || 9e9))
        ));
}

export function emStatusCount(campaigns) {
    const out = {};
    Object.keys(EM_STATUS_META).forEach((k) => { out[k] = 0; });
    campaigns.forEach((c) => { out[c.status] = (out[c.status] || 0) + 1; });
    out[''] = campaigns.length;
    return out;
}

export function emMerge(text, recipient) {
    const r = recipient || {};
    return String(text || '').replace(/\{\{\s*(\w+)\s*\}\}/g, (_m, k) => {
        if (r[k]) return r[k];
        const tag = { ten: 'bạn', ten_cua_hang: 'cửa hàng của bạn' }[k];
        return tag || '';
    });
}

export function emAudience(seg, excluded = []) {
    const n = emEstimateAudience(seg);
    const unsub = new Set(EM_UNSUB_LIST.map((u) => u.email.toLowerCase()));
    const exSet = new Set(excluded.map((e) => String(e).toLowerCase()));
    const base = EM_MOCK_RECIPIENTS.slice(0, Math.max(1, Math.min(EM_MOCK_RECIPIENTS.length, n)));
    const kept = [];
    const stats = { noEmail: 0, unsub: 0, dup: 0, manual: 0 };
    const seen = new Set();
    base.forEach((r) => {
        const email = (r.email || '').toLowerCase();
        if (!email) { stats.noEmail += 1; return; }
        if (unsub.has(email)) { stats.unsub += 1; return; }
        if (seen.has(email)) { stats.dup += 1; return; }
        seen.add(email);
        if (exSet.has(email)) { stats.manual += 1; return; }
        kept.push(r);
    });
    return { list: kept, all: base, stats, total: base.length };
}

export function emStatsSummary({ days = 30, src = '' } = {}) {
    const now = Math.floor(Date.now() / 1000);
    const range = days
        ? { from: now - days * 86400, to: now + 1, prevFrom: now - 2 * days * 86400, prevTo: now - days * 86400 }
        : { from: 0, to: now + 1, prevFrom: null, prevTo: null };

    const inRange = (from, to) => EM_CAMPAIGNS.filter((c) => {
        if (!c.stats || !c.stats.sent || !c.at || c.status === 'sending') return false;
        if (c.at < from || c.at >= to) return false;
        return !src || (c.seg?.src || 'signups') === src;
    });

    const sumList = (list) => {
        const s = { n: list.length, sent: 0, failed: 0, opened: 0, clicked: 0, unsub: 0 };
        list.forEach((c) => { ['sent', 'failed', 'opened', 'clicked', 'unsub'].forEach((k) => { s[k] += c.stats[k] || 0; }); });
        s.dlv = Math.max(0, s.sent - s.failed);
        s.rDlv = s.sent ? s.dlv / s.sent : 0;
        s.rOpen = s.dlv ? s.opened / s.dlv : 0;
        s.rClick = s.dlv ? s.clicked / s.dlv : 0;
        s.rCtor = s.opened ? s.clicked / s.opened : 0;
        s.rUnsub = s.dlv ? s.unsub / s.dlv : 0;
        return s;
    };

    const curList = inRange(range.from, range.to);
    const cur = sumList(curList);
    const prev = range.prevFrom ? sumList(inRange(range.prevFrom, range.prevTo)) : null;

    const groupBy = (fn) => {
        const map = {};
        curList.forEach((c) => { const k = fn(c); (map[k] = map[k] || []).push(c); });
        return Object.keys(map).map((k) => ({ key: k, s: sumList(map[k]) })).sort((a, b) => b.s.rOpen - a.s.rOpen);
    };

    const byTpl = groupBy((c) => {
        const tpl = EM_TEMPLATES.find((t) => t.id === c.tpl);
        return tpl ? (EM_TPL_CATS[tpl.cat] || tpl.name) : 'Mẫu đã xoá';
    });
    const bySrc = groupBy((c) => (c.seg?.src === 'shops' ? 'Nhà bán hàng' : 'Khách đăng ký mới'));

    const unsubIn = EM_UNSUB_LIST.filter((u) => u.at >= range.from && u.at < range.to);
    const reasons = {};
    unsubIn.forEach((u) => { const r = u.reason || 'Không ghi lý do'; reasons[r] = (reasons[r] || 0) + 1; });
    const unsubByReason = Object.keys(reasons).sort((a, b) => reasons[b] - reasons[a]).map((k) => ({ reason: k, count: reasons[k] }));
    const unsubFromLink = unsubIn.filter((u) => u.source !== 'manual').length;

    return { range, cur, prev, campaigns: curList, byTpl, bySrc, unsub: { total: unsubIn.length, fromLink: unsubFromLink, byReason: unsubByReason } };
}

// Footer BE (snake_case) → shape FE dùng cho form cài đặt + EmMailPreview (camelCase).
export const EM_EMPTY_FOOTER = {
    company: '', tax: '', address: '', email: '', website: '',
    facebook: '', tiktok: '', youtube: '', zalo: '',
    reasonSignups: '', reasonShops: '',
    hotlines: [],
    showTax: true, showCopy: true,
};

export function emBeToFooter(f) {
    if (!f) return EM_EMPTY_FOOTER;
    return {
        company: f.company || '',
        tax: f.tax || '',
        address: f.address || '',
        email: f.email || '',
        website: f.website || '',
        facebook: f.facebook || '',
        tiktok: f.tiktok || '',
        youtube: f.youtube || '',
        zalo: f.zalo || '',
        reasonSignups: f.reason_signups || '',
        reasonShops: f.reason_shops || '',
        hotlines: Array.isArray(f.hotlines) ? f.hotlines.map((h) => ({ label: h.label || '', phone: h.phone || '' })) : [],
        showTax: f.show_tax ?? true,
        showCopy: f.show_copy ?? true,
    };
}
