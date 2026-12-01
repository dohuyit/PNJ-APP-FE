'use client';

import { useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import Stack from '@mui/material/Stack';
import Dialog from '@mui/material/Dialog';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { SearchInput } from 'src/subs/components/search-input';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

import { emSegLabel } from './utils';
import { EM_PAPER_FLAT_SX } from './constants';
import { EmChipFilter } from './elements/em-chip-filter';

const PAGE_SIZE = 50;

function initial(label) {
    const s = String(label || '?').trim();
    return (s.charAt(0) || '?').toUpperCase();
}

export function EmRecipientsModal({ open, seg, audience, excluded, onToggleExclude, onBulkExclude, onReset, onClose }) {
    const [view, setView] = useState('all');
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(1);

    const excludedSet = useMemo(() => new Set((excluded || []).map((e) => String(e).toLowerCase())), [excluded]);
    const nIn = audience.all.filter((r) => !excludedSet.has(r.email.toLowerCase())).length;
    const nOut = audience.all.length - nIn;

    const rows = useMemo(() => {
        const q = query.trim().toLowerCase();
        return audience.all.filter((r) => {
            const out = excludedSet.has(r.email.toLowerCase());
            if (view === 'in' && out) return false;
            if (view === 'out' && !out) return false;
            if (!q) return true;
            return `${r.label} ${r.email} ${r.ten || ''} ${r.ten_cua_hang || ''}`.toLowerCase().includes(q);
        });
    }, [audience.all, excludedSet, view, query]);

    const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const curPage = Math.min(page, pages);
    const from = (curPage - 1) * PAGE_SIZE;
    const pageRows = rows.slice(from, from + PAGE_SIZE);

    const pageIn = pageRows.filter((r) => !excludedSet.has(r.email.toLowerCase())).length;
    const pageAllChecked = pageRows.length > 0 && pageIn === pageRows.length;
    const pageSomeChecked = pageIn > 0 && pageIn < pageRows.length;
    const toggleAllOnPage = () => {
        const emails = pageRows.map((r) => r.email);
        onBulkExclude?.(emails, pageAllChecked);
    };

    const viewOptions = [
        { value: 'all', label: 'Tất cả' },
        { value: 'in',  label: 'Sẽ nhận' },
        { value: 'out', label: 'Đã bỏ ra' },
    ];
    const counts = { all: audience.all.length, in: nIn, out: nOut };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{ sx: { height: 'min(680px, calc(100vh - 48px))', display: 'flex', flexDirection: 'column', ...EM_PAPER_FLAT_SX } }}
        >
            <Stack direction="row" alignItems="flex-start" spacing={1} sx={{ p: '16px 20px 12px' }}>
                <Box sx={{ flex: 1 }}>
                    <Typography component="div" sx={{ fontFamily: '"Barlow", sans-serif', fontSize: 16, fontWeight: 600 }}>
                        Người nhận chiến dịch
                    </Typography>
                    <Typography component="div" sx={{ mt: 0.25, fontSize: 11.5, color: 'text.disabled', lineHeight: 1.55 }}>
                        {emSegLabel(seg)} · <Box component="b" sx={{ color: 'text.primary' }}>{nIn}</Box> sẽ nhận
                        {nOut ? <> · {nOut} đã bỏ ra</> : null}. Bỏ chọn để loại người không nên nhận email này.
                    </Typography>
                </Box>
                <IconButton size="small" onClick={onClose}>
                    <Iconify icon="material-symbols-light:close" width={20} />
                </IconButton>
            </Stack>

            <Stack direction="row" alignItems="center" spacing={1.25} sx={{ px: '20px', pb: 1.5, borderBottom: '1px solid', borderColor: 'divider', flexWrap: 'wrap' }}>
                <SearchInput value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Tìm tên, email, cửa hàng" width={{ xs: '100%', sm: 240 }} />
                <EmChipFilter options={viewOptions} counts={counts} value={view} onChange={(v) => { setView(v); setPage(1); }} />
            </Stack>

            <Scrollbar sx={{ flex: 1 }}>
                <Table sx={{ minWidth: 600, tableLayout: 'fixed' }}>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ width: 44, p: '8px 20px', bgcolor: 'transparent' }}>
                                <Checkbox
                                    size="small"
                                    checked={pageAllChecked}
                                    indeterminate={pageSomeChecked}
                                    disabled={!pageRows.length}
                                    onChange={toggleAllOnPage}
                                    title={pageAllChecked ? 'Bỏ chọn tất cả trong trang' : 'Chọn tất cả trong trang'}
                                />
                            </TableCell>
                            <TableCell sx={{ p: '8px 14px', bgcolor: 'transparent', fontSize: 11, color: 'text.secondary', fontWeight: 600, textTransform: 'none' }}>Người nhận</TableCell>
                            <TableCell sx={{ width: '34%', p: '8px 14px', bgcolor: 'transparent', fontSize: 11, color: 'text.secondary', fontWeight: 600, textTransform: 'none' }}>Email</TableCell>
                            <TableCell sx={{ width: '22%', p: '8px 14px', bgcolor: 'transparent', fontSize: 11, color: 'text.secondary', fontWeight: 600, textTransform: 'none' }}>Cửa hàng</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {pageRows.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4} sx={{ py: 6, textAlign: 'center', color: 'text.disabled' }}>
                                    {query ? `Không có người nhận khớp "${query}"` : 'Không có người nhận nào'}
                                </TableCell>
                            </TableRow>
                        )}
                        {pageRows.map((r) => {
                            const out = excludedSet.has(r.email.toLowerCase());
                            return (
                                <TableRow key={r.email} sx={{ opacity: out ? 0.6 : 1 }}>
                                    <TableCell sx={{ p: '8px 20px' }}>
                                        <Checkbox size="small" checked={!out} onChange={(e) => onToggleExclude?.(r.email, e.target.checked)} />
                                    </TableCell>
                                    <TableCell sx={{ p: '8px 14px' }}>
                                        <Stack direction="row" alignItems="center" spacing={1} sx={{ minWidth: 0 }}>
                                            <Box sx={{ width: 26, height: 26, borderRadius: '7px', display: 'grid', placeItems: 'center', bgcolor: 'primary.lighter', color: 'primary.dark', fontFamily: '"Barlow", sans-serif', fontWeight: 700, fontSize: 11.5, flexShrink: 0 }}>
                                                {initial(r.label || r.email)}
                                            </Box>
                                            <Typography component="span" sx={{ fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textDecoration: out ? 'line-through' : 'none' }}>
                                                {r.ten || r.label || '—'}
                                            </Typography>
                                        </Stack>
                                    </TableCell>
                                    <TableCell sx={{ p: '8px 14px', fontFamily: '"JetBrains Mono", monospace', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textDecoration: out ? 'line-through' : 'none' }}>
                                        {r.email}
                                    </TableCell>
                                    <TableCell sx={{ p: '8px 14px', fontSize: 12.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textDecoration: out ? 'line-through' : 'none' }}>
                                        {r.ten_cua_hang || '—'}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </Scrollbar>

            <Divider />
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ p: '12px 20px', flexWrap: 'wrap', gap: 1 }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ fontSize: 12, color: 'text.disabled', fontVariantNumeric: 'tabular-nums' }}>
                    {rows.length ? (
                        <>
                            <span>
                                {from + 1}–{Math.min(from + PAGE_SIZE, rows.length)} / {rows.length}
                            </span>
                            <IconButton size="small" disabled={curPage <= 1} onClick={() => setPage(curPage - 1)}>
                                <Iconify icon="material-symbols-light:chevron-right" width={16} sx={{ transform: 'rotate(180deg)' }} />
                            </IconButton>
                            <span>Trang {curPage} / {pages}</span>
                            <IconButton size="small" disabled={curPage >= pages} onClick={() => setPage(curPage + 1)}>
                                <Iconify icon="material-symbols-light:chevron-right" width={16} />
                            </IconButton>
                        </>
                    ) : null}
                </Stack>
                <Stack direction="row" spacing={1}>
                    {nIn > 0 && (
                        <Button
                            size="small"
                            variant="outlined"
                            color="inherit"
                            onClick={() => onBulkExclude?.(audience.all.map((r) => r.email), true)}
                        >
                            Bỏ chọn tất cả
                        </Button>
                    )}
                    {nOut > 0 && (
                        <Button size="small" variant="outlined" color="inherit" onClick={onReset}>
                            Đưa tất cả trở lại
                        </Button>
                    )}
                    <Button size="small" variant="contained" color="primary" onClick={onClose}>
                        Xong
                    </Button>
                </Stack>
            </Stack>
        </Dialog>
    );
}
