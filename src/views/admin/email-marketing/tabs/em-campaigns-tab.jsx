'use client';

import { useMemo, useState } from 'react';
import { useDebounce } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import TablePagination from '@mui/material/TablePagination';

import { fDateTime } from 'src/utils/format-time';
import { fShortenNumber } from 'src/utils/format-number';

import { SearchInput } from 'src/subs/components/search-input';
import { useGetEmailCampaigns } from 'src/actions/admin/email-marketing';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { TableSkeleton } from 'src/components/table';

import { emParseTokens } from '../utils';
import { EM_STATUS_OPTIONS } from '../constants';
import { EmStatusPill } from '../elements/em-status-pill';
import { EmChipFilter } from '../elements/em-chip-filter';

const HEADERS = [
    { key: 'name',      label: 'Chiến dịch', width: '30%', align: 'left' },
    { key: 'recipient', label: 'Người nhận', width: '20%', align: 'left' },
    { key: 'status',    label: 'Trạng thái', width: '11%', align: 'left' },
    { key: 'sent',      label: 'Đã gửi',     width: '8%',  align: 'right' },
    { key: 'opened',    label: 'Mở',         width: '8%',  align: 'right', title: 'Tính theo lượt tải ảnh theo dõi trong email, có thể cao hơn thực tế với một số ứng dụng mail' },
    { key: 'clicked',   label: 'Bấm link',   width: '8%',  align: 'right' },
    { key: 'time',      label: 'Thời gian',  width: '15%', align: 'left' },
];

function fmtPct(n) {
    if (n == null) return '—';
    return `${String(n).replace('.', ',')}%`;
}

function timeLabel(c) {
    const ts = c.display_at ?? c.started_at ?? c.scheduled_at ?? c.created_at;
    if (c.status === 'draft' || !ts) return 'Chưa gửi';
    const now = new Date();
    const d = new Date(ts * 1000);
    const fmt = d.getFullYear() === now.getFullYear() ? 'DD/MM HH:mm' : 'DD/MM/YYYY HH:mm';
    const prefix = {
        sent: 'Gửi ', scheduled: 'Sẽ gửi ', sending: 'Bắt đầu ',
        paused: 'Bắt đầu ', stopped: 'Bắt đầu ', failed: 'Lỗi lúc ',
    }[c.status] || '';
    return `${prefix}${fDateTime(ts * 1000, fmt)}`;
}

function SubjectWithTokens({ text }) {
    const parts = emParseTokens(text);
    if (!parts.length) return <Box component="span" sx={{ color: 'text.disabled' }}>(chưa có tiêu đề)</Box>;
    return (
        <>
            {parts.map((p, i) => (p.isToken ? (
                <Box
                    key={i}
                    component="span"
                    sx={{ display: 'inline-block', px: '5px', mx: '1px', borderRadius: '4px', bgcolor: 'primary.lighter', color: 'primary.dark', fontWeight: 500 }}
                >
                    {p.text}
                </Box>
            ) : (
                <span key={i}>{p.text}</span>
            )))}
        </>
    );
}

function SendProgress({ campaign }) {
    const s = campaign.stats;
    if (!s?.total) return null;
    const pct = s.progress_percent ?? Math.round((s.sent / s.total) * 100);
    const color = { sending: 'info.main', paused: 'warning.main', stopped: 'text.disabled' }[campaign.status] || 'info.main';
    return (
        <Box sx={{ mt: 0.5 }}>
            <Box sx={{ width: 110, height: 4, borderRadius: 1, bgcolor: 'grey.100', overflow: 'hidden' }}>
                <Box sx={{ width: `${pct}%`, height: '100%', bgcolor: color, transition: 'width .4s' }} />
            </Box>
            <Typography component="div" sx={{ mt: 0.5, fontSize: 11.5, color: 'text.disabled' }}>
                {s.sent}/{s.total} email · {pct}%
            </Typography>
        </Box>
    );
}

export function EmCampaignsTab({ onOpen }) {
    const [query, setQuery] = useState('');
    const debouncedQuery = useDebounce(query, 400);
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);

    const campaignsSWR = useGetEmailCampaigns({
        page: page + 1,
        limit: rowsPerPage,
        status: status || undefined,
        query: debouncedQuery.trim() || undefined,
    });
    const campaigns = campaignsSWR.items;
    const statusCount = campaignsSWR.statusCount;
    const loading = campaignsSWR.loading;
    const total = campaignsSWR.meta?.total ?? campaigns.length;

    const counts = useMemo(() => {
        const sum = Object.values(statusCount).reduce((a, b) => a + (b || 0), 0);
        return { '': sum || total, ...statusCount };
    }, [statusCount, total]);

    const statusOptions = EM_STATUS_OPTIONS;

    return (
        <Card sx={{ borderRadius: 0, boxShadow: 'none' }}>
            <Box
                sx={{
                    display: 'flex',
                    gap: 1.5,
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    px: { xs: 2, md: '28px' },
                    py: '12px',
                    bgcolor: 'background.paper',
                    borderBottom: '1px solid rgba(145,158,171,.12)',
                }}
            >
                <SearchInput
                    placeholder="Tìm tên chiến dịch, tiêu đề email"
                    value={query}
                    onChange={(next) => { setQuery(next); setPage(0); }}
                    width={{ xs: '100%', md: 280 }}
                />
                <EmChipFilter
                    options={statusOptions}
                    value={status}
                    counts={counts}
                    onChange={(next) => { setStatus(next); setPage(0); }}
                />
            </Box>

            <Scrollbar>
                <Table sx={{ minWidth: 1080, tableLayout: 'fixed', '& .MuiTableCell-root': { borderBottom: 'none' } }}>
                    <TableHead>
                        <TableRow>
                            {HEADERS.map((h) => (
                                <TableCell
                                    key={h.key}
                                    align={h.align}
                                    title={h.title}
                                    sx={{
                                        width: h.width,
                                        bgcolor: 'transparent',
                                        color: 'text.secondary',
                                        fontSize: 11,
                                        fontWeight: 600,
                                        textTransform: 'none',
                                        letterSpacing: 0,
                                        p: '10px 14px',
                                        borderBottom: '1px solid rgba(145,158,171,.12)',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {h.label}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading && (
                            <TableSkeleton rowCount={8} cellCount={HEADERS.length} sx={{ height: 60 }} />
                        )}
                        {!loading && campaigns.map((c) => {
                            const s = c.stats;
                            const dlv = s ? Math.max(0, s.sent - s.failed) : 0;
                            const totalRow = s?.total ?? 0;
                            return (
                                <TableRow key={c.id} hover onClick={() => onOpen?.(c)} sx={{ cursor: 'pointer' }}>
                                    <TableCell sx={{ p: '12px 14px' }}>
                                        <Typography component="div" sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary' }}>
                                            {c.name || 'Chưa đặt tên'}
                                        </Typography>
                                        <Typography component="div" sx={{ mt: 0.25, fontSize: 11.5, color: 'text.disabled', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            <SubjectWithTokens text={c.subject} />
                                        </Typography>
                                    </TableCell>
                                    <TableCell sx={{ p: '12px 14px' }}>
                                        <Typography component="div" sx={{ fontSize: 12.5, color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}>
                                            {fShortenNumber(totalRow)} người
                                        </Typography>
                                        <Typography component="div" sx={{ mt: 0.25, fontSize: 11.5, color: 'text.disabled', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {c.audience?.label || '—'}
                                        </Typography>
                                    </TableCell>
                                    <TableCell sx={{ p: '12px 14px' }}>
                                        <EmStatusPill status={c.status} />
                                        {['sending', 'paused', 'stopped'].includes(c.status) && <SendProgress campaign={c} />}
                                        {c.status === 'failed' && c.send_note && (
                                            <Typography component="div" sx={{ mt: 0.5, fontSize: 11.5, color: 'error.dark' }}>
                                                {c.send_note}
                                            </Typography>
                                        )}
                                    </TableCell>
                                    <TableCell align="right" sx={{ p: '12px 14px', fontVariantNumeric: 'tabular-nums', fontSize: 12.5 }}>
                                        {s ? fShortenNumber(s.sent) : <Box component="span" sx={{ color: 'text.disabled' }}>—</Box>}
                                    </TableCell>
                                    <TableCell align="right" sx={{ p: '12px 14px', fontVariantNumeric: 'tabular-nums', fontSize: 12.5 }}>
                                        {s && dlv > 0 ? (
                                            <>
                                                <div>{s.opened}</div>
                                                <Typography component="div" sx={{ fontSize: 11.5, color: 'text.disabled' }}>{fmtPct(((s.opened / dlv) * 100).toFixed(1))}</Typography>
                                            </>
                                        ) : <Box component="span" sx={{ color: 'text.disabled' }}>—</Box>}
                                    </TableCell>
                                    <TableCell align="right" sx={{ p: '12px 14px', fontVariantNumeric: 'tabular-nums', fontSize: 12.5 }}>
                                        {s && dlv > 0 ? (
                                            <>
                                                <div>{s.clicked}</div>
                                                <Typography component="div" sx={{ fontSize: 11.5, color: 'text.disabled' }}>{fmtPct(((s.clicked / dlv) * 100).toFixed(1))}</Typography>
                                            </>
                                        ) : <Box component="span" sx={{ color: 'text.disabled' }}>—</Box>}
                                    </TableCell>
                                    <TableCell sx={{ p: '12px 14px' }}>
                                        <Typography component="div" sx={{ fontSize: 12.5, color: 'text.primary', whiteSpace: 'nowrap' }}>
                                            {timeLabel(c)}
                                        </Typography>
                                        <Typography component="div" sx={{ mt: 0.25, fontSize: 11.5, color: 'text.disabled' }}>
                                            {c.created_by?.name || '—'}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                        {!loading && !campaigns.length && (
                            <TableRow>
                                <TableCell colSpan={HEADERS.length}>
                                    <Stack alignItems="center" spacing={1} sx={{ py: 6 }}>
                                        <Iconify icon="eva:search-outline" sx={{ fontSize: 40, color: 'text.disabled' }} />
                                        <Typography variant="subtitle2">
                                            {status || query ? 'Không có chiến dịch nào khớp bộ lọc' : 'Chưa có chiến dịch nào. Bấm Tạo chiến dịch để bắt đầu.'}
                                        </Typography>
                                    </Stack>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </Scrollbar>

            <Divider />

            <TablePagination
                component="div"
                count={total}
                page={page}
                onPageChange={(_, p) => setPage(p)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                rowsPerPageOptions={[10, 20, 50, 100]}
                labelRowsPerPage="Hiển thị"
            />
        </Card>
    );
}
