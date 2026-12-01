'use client';

import { useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Divider from '@mui/material/Divider';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { fDateTime } from 'src/utils/format-time';
import { fShortenNumber } from 'src/utils/format-number';

import { useGetEmailStats } from 'src/actions/admin/email-marketing';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

import { EmStatusPill } from '../elements/em-status-pill';
import { EmChipFilter } from '../elements/em-chip-filter';
import { EmWeeklyChart } from '../elements/em-weekly-chart';
import { EM_STATS_RANGE_OPTIONS, EM_STATS_SOURCE_OPTIONS } from '../constants';

const fmtPct = (v, digits = 1) => {
    if (v == null) return '—';
    const n = Number(v);
    if (!Number.isFinite(n)) return '—';
    return `${n.toFixed(digits).replace(/\.0+$/, '').replace('.', ',')}%`;
};

function StatsKpi({ label, value, sub, delta, title }) {
    return (
        <Box sx={{ p: '14px 18px', bgcolor: 'background.paper', minWidth: 0 }} title={title}>
            <Typography component="div" sx={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em', color: 'text.disabled' }}>
                {label}
            </Typography>
            <Typography component="div" sx={{ mt: '4px', fontFamily: '"Barlow", sans-serif', fontSize: 22, fontWeight: 700, color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}>
                {value}
            </Typography>
            {sub && (
                <Typography component="div" sx={{ fontSize: 11.5, color: 'text.disabled', mt: '1px' }}>
                    {sub}
                </Typography>
            )}
            {delta && <Box sx={{ mt: '2px' }}>{delta}</Box>}
        </Box>
    );
}

function DeltaChip({ change, hasPrev, inverse = false, suffix = '%' }) {
    if (!hasPrev || change == null) {
        return <Typography component="span" sx={{ fontSize: 11.5, color: 'text.disabled' }}>Chưa có kỳ trước để so sánh</Typography>;
    }
    const d = Number(change);
    if (!Number.isFinite(d) || Math.abs(d) < 0.05) {
        return <Typography component="span" sx={{ fontSize: 11.5, color: 'text.disabled' }}>Không đổi so với kỳ trước</Typography>;
    }
    const good = inverse ? d < 0 : d > 0;
    return (
        <Typography component="span" sx={{ fontSize: 11.5, color: good ? 'success.dark' : 'error.dark', fontWeight: 500 }}>
            {d > 0 ? '▲ ' : '▼ '}
            {Math.abs(d).toFixed(1).replace('.', ',')}{suffix}
            <Box component="span" sx={{ ml: 0.5, color: 'text.disabled', fontWeight: 400 }}>so với kỳ trước</Box>
        </Typography>
    );
}

function BarCell({ value, color }) {
    const w = Math.min(100, Number(value) || 0);
    return (
        <Box sx={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', gap: '3px', minWidth: 64 }}>
            <Box component="span">{fmtPct(value)}</Box>
            <Box sx={{ display: 'block', width: 64, height: 4, borderRadius: '2px', bgcolor: 'grey.100', overflow: 'hidden' }}>
                <Box sx={{ display: 'block', width: `${w.toFixed(0)}%`, height: '100%', borderRadius: '2px', bgcolor: color }} />
            </Box>
        </Box>
    );
}

function SortTh({ k, label, num, sortKey, sortDir, onSort }) {
    const on = sortKey === k;
    const arrow = on ? (sortDir === 'desc' ? '↓' : '↑') : '↕';
    return (
        <TableCell
            align={num ? 'right' : 'left'}
            onClick={() => onSort(k)}
            sx={{
                cursor: 'pointer', userSelect: 'none',
                fontSize: 11, color: 'text.secondary', fontWeight: 600,
                textTransform: 'none', letterSpacing: 0,
                p: '10px 14px', bgcolor: 'transparent', whiteSpace: 'nowrap',
            }}
        >
            {label}
            <Box component="span" sx={{ ml: '4px', opacity: on ? 1 : 0.35, fontSize: 10 }}>{arrow}</Box>
        </TableCell>
    );
}

function RateRow({ title, campaigns, sent, openRate, clickRate, scale }) {
    const openW = Math.round((Number(openRate || 0) / Math.max(0.01, scale)) * 100);
    const clickW = Math.round((Number(clickRate || 0) / Math.max(0.01, scale)) * 100);
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 190px', gap: 1.5, alignItems: 'center', py: '9px', borderTop: '1px solid rgba(145,158,171,.12)', '&:first-of-type': { borderTop: 0 } }}>
            <Stack sx={{ minWidth: 0 }}>
                <Typography component="div" sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary' }}>{title}</Typography>
                <Typography component="div" sx={{ fontSize: 11.5, color: 'text.disabled' }}>
                    {campaigns} chiến dịch · {fShortenNumber(sent)} email
                </Typography>
            </Stack>
            <Stack spacing={0.5}>
                <Box sx={{ display: 'grid', gridTemplateColumns: '70px 1fr', alignItems: 'center', gap: 1, fontSize: 11.5, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                    <span>Mở {fmtPct(openRate)}</span>
                    <Box sx={{ width: '100%', height: 4, borderRadius: '2px', bgcolor: 'grey.100', overflow: 'hidden' }}>
                        <Box sx={{ width: `${openW}%`, height: '100%', bgcolor: '#1877F2', borderRadius: '2px' }} />
                    </Box>
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: '70px 1fr', alignItems: 'center', gap: 1, fontSize: 11.5, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                    <span>Bấm {fmtPct(clickRate)}</span>
                    <Box sx={{ width: '100%', height: 4, borderRadius: '2px', bgcolor: 'grey.100', overflow: 'hidden' }}>
                        <Box sx={{ width: `${clickW}%`, height: '100%', bgcolor: '#FFAB00', borderRadius: '2px' }} />
                    </Box>
                </Box>
            </Stack>
        </Box>
    );
}

function CardSectionHead({ icon, title, sub, iconColor = 'primary.main', right }) {
    return (
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5, flexWrap: 'wrap' }}>
            <Iconify icon={icon} width={20} sx={{ color: iconColor }} />
            <Typography component="div" sx={{ fontSize: 14, fontWeight: 600, color: 'text.primary' }}>{title}</Typography>
            <Typography component="div" sx={{ fontSize: 12, color: 'text.disabled' }}>{sub}</Typography>
            {right && <>
                <Box sx={{ flex: 1 }} />
                {right}
            </>}
        </Stack>
    );
}

const FUNNEL_COLOR = {
    sent:      '#637381',
    delivered: '#00A76F',
    opened:    '#1877F2',
    clicked:   '#FFAB00',
};

export function EmStatsTab({ onOpen }) {
    const [days, setDays] = useState(90);
    const [src, setSrc] = useState('');
    const [sortKey, setSortKey] = useState('started_at');
    const [sortDir, setSortDir] = useState('desc');

    const statsSWR = useGetEmailStats({ days, source: src || undefined });
    const data = statsSWR.data;
    const loading = statsSWR.loading;

    const d = data || {};
    const kpis = d.kpis || {};
    const insights = Array.isArray(d.insights) ? d.insights : [];
    const funnel = Array.isArray(d.funnel) ? d.funnel : [];
    const byTemplate = Array.isArray(d.by_template) ? d.by_template : [];
    const bySource = Array.isArray(d.by_source) ? d.by_source : [];
    const unsub = d.unsubscribes || { total: 0, via_link: 0, manual: 0, reasons: [] };
    const weekdays = Array.isArray(d.weekdays?.items) ? d.weekdays.items : [];
    const bestWeekday = d.weekdays?.best || null;
    const weekly = d.weekly || { weeks: [], axis: { max: 1, step: 1 } };
    const hasPrev = !!d.has_previous;
    const campaignCount = d.campaign_count || 0;

    const scaleTpl = Math.max(0.01, ...byTemplate.map((g) => Number(g.open_rate) || 0));
    const scaleSrc = Math.max(0.01, ...bySource.map((g) => Number(g.open_rate) || 0));

    const sortedCampaigns = useMemo(() => {
        const list = Array.isArray(d.campaigns) ? [...d.campaigns] : [];
        list.sort((a, b) => {
            const va = Number(a[sortKey]) || 0;
            const vb = Number(b[sortKey]) || 0;
            return (sortDir === 'desc' ? -1 : 1) * (va - vb);
        });
        return list;
    }, [d.campaigns, sortKey, sortDir]);

    const handleSort = (k) => {
        if (sortKey === k) setSortDir(sortDir === 'desc' ? 'asc' : 'desc');
        else { setSortKey(k); setSortDir('desc'); }
    };

    return (
        <>
            <Card sx={{ borderRadius: 0, boxShadow: 'none' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', px: { xs: 2, md: '28px' }, py: '12px', bgcolor: 'background.paper', borderBottom: '1px solid rgba(145,158,171,.12)' }}>
                    <EmChipFilter options={EM_STATS_RANGE_OPTIONS} value={days} onChange={setDays} />
                    <EmChipFilter options={EM_STATS_SOURCE_OPTIONS} value={src} onChange={setSrc} />
                    <Box sx={{ ml: { md: 'auto' }, fontSize: 12, color: 'text.disabled' }}>
                        {campaignCount} chiến dịch đã gửi trong kỳ · tỷ lệ mở tính theo lượt tải ảnh theo dõi
                    </Box>
                </Box>
            </Card>

            {loading ? (
                <Card sx={{ borderRadius: 0, boxShadow: 'none' }}>
                    <Stack alignItems="center" spacing={1} sx={{ py: 8, color: 'text.disabled' }}>
                        <CircularProgress size={28} />
                        <Typography variant="body2">Đang tải thống kê...</Typography>
                    </Stack>
                </Card>
            ) : !campaignCount ? (
                <Card sx={{ borderRadius: 0, boxShadow: 'none' }}>
                    <Stack alignItems="center" spacing={1} sx={{ py: 8, color: 'text.disabled' }}>
                        <Iconify icon="material-symbols-light:info-outline" width={32} />
                        <Typography variant="body2">Chưa có chiến dịch nào đã gửi trong khoảng thời gian và nguồn đã chọn.</Typography>
                    </Stack>
                </Card>
            ) : (
                <>
                    <Card sx={{ borderRadius: 0, boxShadow: 'none' }}>
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', xl: 'repeat(6, 1fr)' }, gap: '1px', bgcolor: 'rgba(145,158,171,.12)', borderBottom: '1px solid rgba(145,158,171,.12)' }}>
                            <StatsKpi
                                label="Email đã gửi"
                                value={fShortenNumber(kpis.sent?.value || 0)}
                                sub={`${kpis.sent?.campaigns ?? 0} chiến dịch`}
                                delta={<DeltaChip change={kpis.sent?.change} hasPrev={hasPrev} />}
                            />
                            <StatsKpi
                                label="Đến hộp thư"
                                value={fmtPct(kpis.delivery_rate?.value)}
                                sub={`${fShortenNumber(kpis.delivery_rate?.failed || 0)} gửi lỗi`}
                                delta={<DeltaChip change={kpis.delivery_rate?.change} hasPrev={hasPrev} suffix=" điểm %" />}
                            />
                            <StatsKpi
                                label="Tỷ lệ mở"
                                value={fmtPct(kpis.open_rate?.value)}
                                sub={`${fShortenNumber(kpis.open_rate?.opened || 0)} / ${fShortenNumber(kpis.open_rate?.delivered || 0)} người`}
                                delta={<DeltaChip change={kpis.open_rate?.change} hasPrev={hasPrev} suffix=" điểm %" />}
                                title="Số người mở / số email đến hộp thư"
                            />
                            <StatsKpi
                                label="Tỷ lệ bấm link"
                                value={fmtPct(kpis.click_rate?.value)}
                                sub={`${fShortenNumber(kpis.click_rate?.clicked || 0)} người bấm`}
                                delta={<DeltaChip change={kpis.click_rate?.change} hasPrev={hasPrev} suffix=" điểm %" />}
                                title="Số người bấm link / số email đến hộp thư"
                            />
                            <StatsKpi
                                label="Bấm trên số đã mở"
                                value={fmtPct(kpis.click_to_open_rate?.value)}
                                sub="Nội dung có hấp dẫn không"
                                delta={<DeltaChip change={kpis.click_to_open_rate?.change} hasPrev={hasPrev} suffix=" điểm %" />}
                                title="Số người bấm link / số người đã mở"
                            />
                            <StatsKpi
                                label="Tỷ lệ hủy nhận"
                                value={fmtPct(kpis.unsubscribe_rate?.value, 2)}
                                sub={`${fShortenNumber(kpis.unsubscribe_rate?.unsub || 0)} người hủy`}
                                delta={<DeltaChip change={kpis.unsubscribe_rate?.change} hasPrev={hasPrev} inverse suffix=" điểm %" />}
                            />
                        </Box>
                    </Card>

                    {insights.length > 0 && (
                        <Card sx={{ borderRadius: 0, boxShadow: 'none', px: '22px', py: '14px', borderBottom: '1px solid rgba(145,158,171,.12)' }}>
                            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                                <Iconify icon="material-symbols-light:info-outline" width={20} sx={{ color: 'info.main' }} />
                                <Typography component="div" sx={{ fontSize: 14, fontWeight: 600, color: 'text.primary' }}>Điểm đáng chú ý</Typography>
                            </Stack>
                            <Box component="ul" sx={{ m: 0, pl: '20px', display: 'flex', flexDirection: 'column', gap: '5px', fontSize: 13, color: 'grey.700', lineHeight: 1.55 }}>
                                {insights.map((n, i) => <li key={i}>{n}</li>)}
                            </Box>
                        </Card>
                    )}

                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 2fr) minmax(0, 1fr)' }, gap: '1px', bgcolor: 'rgba(145,158,171,.12)', borderBottom: '1px solid rgba(145,158,171,.12)' }}>
                        <Card sx={{ borderRadius: 0, boxShadow: 'none', p: '18px 22px' }}>
                            <CardSectionHead
                                icon="material-symbols-light:trending-up"
                                title="Hiệu quả theo tuần"
                                sub="Cột: số email gửi · Đường: tỷ lệ mở và bấm link"
                                right={
                                    <Stack direction="row" spacing={1.5} sx={{ fontSize: 11.5, color: 'text.disabled', flexWrap: 'wrap' }}>
                                        <Stack direction="row" spacing={0.5} alignItems="center"><Box sx={{ width: 10, height: 10, borderRadius: 0.5, bgcolor: 'text.disabled' }} /> Đã gửi</Stack>
                                        <Stack direction="row" spacing={0.5} alignItems="center"><Box sx={{ width: 10, height: 3, borderRadius: 0.5, bgcolor: '#1877F2' }} /> Tỷ lệ mở</Stack>
                                        <Stack direction="row" spacing={0.5} alignItems="center"><Box sx={{ width: 10, height: 3, borderRadius: 0.5, bgcolor: '#FFAB00' }} /> Tỷ lệ bấm link</Stack>
                                    </Stack>
                                }
                            />
                            <EmWeeklyChart weeks={weekly.weeks || []} axis={weekly.axis || { max: 1, step: 1 }} />
                        </Card>

                        <Card sx={{ borderRadius: 0, boxShadow: 'none', p: '18px 22px' }}>
                            <CardSectionHead
                                icon="material-symbols-light:bar-chart"
                                title="Phễu chuyển đổi"
                                sub="Tổng các chiến dịch trong kỳ"
                            />
                            <Stack spacing={1.25}>
                                {funnel.map((f) => {
                                    const color = FUNNEL_COLOR[f.key] || '#637381';
                                    const p = Number(f.percent) || 0;
                                    return (
                                        <Box key={f.key}>
                                            <Stack direction="row" sx={{ fontSize: 12.5, mb: 0.5, color: 'grey.700' }}>
                                                <span>{f.label}</span>
                                                <Box sx={{ flex: 1 }} />
                                                <Box component="b" sx={{ color: 'text.primary', fontWeight: 600, mr: 1, fontVariantNumeric: 'tabular-nums' }}>{fShortenNumber(f.value || 0)}</Box>
                                                <Box component="em" sx={{ fontStyle: 'normal', color: 'text.disabled', fontVariantNumeric: 'tabular-nums', minWidth: 44, textAlign: 'right' }}>{fmtPct(p)}</Box>
                                            </Stack>
                                            <Box sx={{ width: '100%', height: 6, borderRadius: '3px', bgcolor: 'grey.100', overflow: 'hidden' }}>
                                                <Box sx={{ width: `${p.toFixed(1)}%`, height: '100%', bgcolor: color, borderRadius: '3px' }} />
                                            </Box>
                                        </Box>
                                    );
                                })}
                            </Stack>
                            <Typography component="div" sx={{ mt: 1, fontSize: 11.5, color: 'text.disabled' }}>
                                Phần trăm tính trên tổng số email đã gửi.
                            </Typography>
                        </Card>
                    </Box>

                    <Card sx={{ borderRadius: 0, boxShadow: 'none' }}>
                        <Box sx={{ p: '18px 22px 8px' }}>
                            <CardSectionHead
                                icon="material-symbols-light:send-outline"
                                title="So sánh chiến dịch"
                                sub="Bấm tiêu đề cột để sắp xếp, bấm dòng để xem báo cáo chi tiết"
                            />
                        </Box>
                        <Scrollbar>
                            <Table sx={{ minWidth: 980 }}>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ width: '28%', fontSize: 11, color: 'text.secondary', fontWeight: 600, textTransform: 'none', letterSpacing: 0, p: '10px 14px', bgcolor: 'transparent', whiteSpace: 'nowrap' }}>Chiến dịch</TableCell>
                                        <SortTh k="started_at"          label="Ngày gửi"     sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                                        <SortTh k="sent"                label="Đã gửi"       num sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                                        <SortTh k="delivery_rate"       label="Đến hộp thư"  num sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                                        <SortTh k="open_rate"           label="Mở"           num sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                                        <SortTh k="click_rate"          label="Bấm link"     num sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                                        <SortTh k="click_to_open_rate"  label="Bấm / mở"     num sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                                        <SortTh k="unsub"               label="Hủy nhận"     num sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {sortedCampaigns.map((c) => {
                                        const noDlv = !c.has_delivered;
                                        const dash = <Box component="span" sx={{ color: 'text.disabled' }}>—</Box>;
                                        return (
                                            <TableRow
                                                key={c.id}
                                                hover
                                                tabIndex={0}
                                                onClick={() => onOpen?.(c)}
                                                sx={{ cursor: 'pointer' }}
                                            >
                                                <TableCell sx={{ p: '12px 14px' }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                                        <Typography component="span" sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary' }}>{c.name}</Typography>
                                                        {c.status && c.status !== 'sent' && <EmStatusPill status={c.status} sx={{ fontSize: 10.5, padding: '1px 7px' }} />}
                                                        {c.is_best_open && (
                                                            <Box component="span" sx={{ fontSize: 10.5, fontWeight: 600, color: 'success.dark', bgcolor: 'success.lighter', px: '6px', py: '1px', borderRadius: '5px' }}>Mở cao nhất</Box>
                                                        )}
                                                    </Box>
                                                    <Typography component="div" sx={{ mt: 0.25, fontSize: 11.5, color: 'text.disabled' }}>
                                                        {c.template_name || 'Mẫu đã xoá'} · {c.source_label || '—'}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell sx={{ p: '12px 14px', fontSize: 12.5, whiteSpace: 'nowrap', color: 'grey.700' }}>
                                                    {c.started_at ? fDateTime(c.started_at * 1000, 'DD/MM/YYYY') : dash}
                                                </TableCell>
                                                <TableCell align="right" sx={{ p: '12px 14px', fontSize: 12.5, fontVariantNumeric: 'tabular-nums' }}>{fShortenNumber(c.sent || 0)}</TableCell>
                                                <TableCell align="right" sx={{ p: '12px 14px', fontSize: 12.5, fontVariantNumeric: 'tabular-nums' }}>{c.sent ? fmtPct(c.delivery_rate) : dash}</TableCell>
                                                <TableCell align="right" sx={{ p: '12px 14px', fontSize: 12.5, fontVariantNumeric: 'tabular-nums' }}>{noDlv ? dash : <BarCell value={c.open_rate} color="#1877F2" />}</TableCell>
                                                <TableCell align="right" sx={{ p: '12px 14px', fontSize: 12.5, fontVariantNumeric: 'tabular-nums' }}>{noDlv ? dash : <BarCell value={c.click_rate} color="#FFAB00" />}</TableCell>
                                                <TableCell align="right" sx={{ p: '12px 14px', fontSize: 12.5, fontVariantNumeric: 'tabular-nums' }}>{noDlv ? dash : fmtPct(c.click_to_open_rate)}</TableCell>
                                                <TableCell align="right" sx={{ p: '12px 14px', fontSize: 12.5, fontVariantNumeric: 'tabular-nums', color: c.unsub ? 'error.dark' : 'text.primary', fontWeight: c.unsub ? 600 : 400 }}>{c.unsub || 0}</TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </Scrollbar>
                        <Divider />
                    </Card>

                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: '1px', bgcolor: 'rgba(145,158,171,.12)', borderBottom: '1px solid rgba(145,158,171,.12)' }}>
                        <Card sx={{ borderRadius: 0, boxShadow: 'none', p: '18px 22px' }}>
                            <CardSectionHead
                                icon="material-symbols-light:description-outline"
                                title="Theo mục đích mẫu email"
                                sub="Xếp theo tỷ lệ mở"
                            />
                            {byTemplate.map((g, i) => (
                                <RateRow
                                    key={`${g.label}-${i}`}
                                    title={g.label}
                                    campaigns={g.campaigns || 0}
                                    sent={g.sent || 0}
                                    openRate={g.open_rate}
                                    clickRate={g.click_rate}
                                    scale={scaleTpl}
                                />
                            ))}
                            {!byTemplate.length && <Typography component="div" sx={{ fontSize: 12.5, color: 'text.disabled' }}>Chưa có dữ liệu.</Typography>}
                        </Card>

                        <Card sx={{ borderRadius: 0, boxShadow: 'none', p: '18px 22px' }}>
                            <CardSectionHead
                                icon="material-symbols-light:groups-outline"
                                title="Theo nguồn người nhận"
                                sub="Ai phản hồi email tốt hơn"
                            />
                            {bySource.map((g, i) => (
                                <RateRow
                                    key={`${g.label}-${i}`}
                                    title={g.label}
                                    campaigns={g.campaigns || 0}
                                    sent={g.sent || 0}
                                    openRate={g.open_rate}
                                    clickRate={g.click_rate}
                                    scale={scaleSrc}
                                />
                            ))}
                            {!bySource.length && <Typography component="div" sx={{ fontSize: 12.5, color: 'text.disabled' }}>Chưa có dữ liệu.</Typography>}
                        </Card>
                    </Box>

                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: '1px', bgcolor: 'rgba(145,158,171,.12)' }}>
                        <Card sx={{ borderRadius: 0, boxShadow: 'none', p: '18px 22px' }}>
                            <CardSectionHead
                                icon="material-symbols-light:block-outline"
                                title="Lý do hủy nhận"
                                sub={`${unsub.total || 0} người hủy trong kỳ · ${unsub.via_link || 0} qua link trong email, ${unsub.manual || 0} do sale thêm`}
                                iconColor="error.main"
                            />
                            {!unsub.reasons?.length && <Typography component="div" sx={{ fontSize: 12.5, color: 'text.disabled' }}>Không có ai hủy nhận trong kỳ.</Typography>}
                            {(unsub.reasons || []).map((r, i) => (
                                <Box key={`${r.reason}-${i}`} sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(80px, 1fr) 24px', alignItems: 'center', gap: 1.5, py: '7px' }}>
                                    <Typography component="span" sx={{ fontSize: 12.5, color: 'grey.700' }}>{r.reason}</Typography>
                                    <Box sx={{ width: '100%', height: 6, borderRadius: '3px', bgcolor: 'grey.100', overflow: 'hidden' }}>
                                        <Box sx={{ width: `${unsub.total ? Math.round((r.count / unsub.total) * 100) : 0}%`, height: '100%', bgcolor: '#FF5630', borderRadius: '3px' }} />
                                    </Box>
                                    <Typography component="span" sx={{ fontSize: 12.5, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: 'text.primary' }}>{r.count}</Typography>
                                </Box>
                            ))}
                        </Card>

                        <Card sx={{ borderRadius: 0, boxShadow: 'none', p: '18px 22px' }}>
                            <CardSectionHead
                                icon="material-symbols-light:event-outline"
                                title="Ngày gửi trong tuần"
                                sub={bestWeekday ? `Mở tốt nhất: ${bestWeekday.label} (${fmtPct(bestWeekday.open_rate)})` : 'Chưa đủ dữ liệu để kết luận'}
                            />
                            {weekdays.map((x) => (
                                <Box key={x.weekday} sx={{ display: 'grid', gridTemplateColumns: '150px minmax(80px, 1fr) 44px 92px', alignItems: 'center', gap: 1.5, py: '7px' }}>
                                    <Typography component="span" sx={{ fontSize: 12.5, color: 'grey.700', whiteSpace: 'nowrap' }}>
                                        {x.label}
                                        {x.is_low_data && (
                                            <Box component="em" sx={{ ml: '6px', fontStyle: 'normal', fontSize: 10.5, fontWeight: 500, color: 'text.disabled', bgcolor: 'grey.100', px: '6px', py: '1px', borderRadius: '5px' }}>
                                                ít dữ liệu
                                            </Box>
                                        )}
                                    </Typography>
                                    <Box sx={{ width: '100%', height: 6, borderRadius: '3px', bgcolor: 'grey.100', overflow: 'hidden' }}>
                                        <Box sx={{ width: `${Math.min(100, Number(x.open_rate) || 0).toFixed(0)}%`, height: '100%', bgcolor: '#1877F2', opacity: x.is_low_data ? 0.45 : 1, borderRadius: '3px' }} />
                                    </Box>
                                    <Typography component="span" sx={{ fontSize: 12.5, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmtPct(x.open_rate)}</Typography>
                                    <Typography component="span" sx={{ fontSize: 11.5, textAlign: 'right', color: 'text.disabled', whiteSpace: 'nowrap' }}>{x.campaigns} chiến dịch</Typography>
                                </Box>
                            ))}
                            {!weekdays.length && <Typography component="div" sx={{ fontSize: 12.5, color: 'text.disabled' }}>Chưa có dữ liệu.</Typography>}
                            <Typography component="div" sx={{ mt: 1, fontSize: 11.5, color: 'text.disabled', lineHeight: 1.55 }}>
                                Ngày có dưới 2 chiến dịch được đánh dấu &quot;ít dữ liệu&quot; và không dùng để kết luận.
                            </Typography>
                        </Card>
                    </Box>
                </>
            )}
        </>
    );
}
