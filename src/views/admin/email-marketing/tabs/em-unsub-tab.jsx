'use client';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';

import { fDateTime } from 'src/utils/format-time';

import { useGetEmailUnsubscribes } from 'src/actions/admin/email-marketing';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { TableSkeleton } from 'src/components/table';

import { EmConfirmDialog } from '../elements/em-confirm-dialog';

const HEADERS = [
    { key: 'email',    label: 'Email',       width: '24%' },
    { key: 'name',     label: 'Tên',         width: '13%' },
    { key: 'reason',   label: 'Lý do',       width: '21%' },
    { key: 'source',   label: 'Nguồn',       width: '22%' },
    { key: 'time',     label: 'Thời gian',   width: '12%' },
    { key: 'action',   label: '',            width: '8%' },
];

const TH_SX = {
    bgcolor: 'transparent',
    color: 'text.secondary',
    fontSize: 11,
    fontWeight: 600,
    textTransform: 'none',
    letterSpacing: 0,
    p: '10px 14px',
    borderBottom: '1px solid',
    borderColor: 'divider',
    whiteSpace: 'nowrap',
};
const TD_SX = {
    p: '12px 14px',
    fontSize: 12.5,
    verticalAlign: 'middle',
    fontVariantNumeric: 'tabular-nums',
};

export function EmUnsubTab({ onViewDemo, onAddManual, onResub }) {
    const unsubsSWR = useGetEmailUnsubscribes({ page: 1, limit: 20 });
    const unsubList = unsubsSWR.items;
    const loading = unsubsSWR.loading;

    const [confirmEmail, setConfirmEmail] = useState(null);
    const sorted = [...unsubList].sort((a, b) => (b.created_at || 0) - (a.created_at || 0));

    return (
        <>
            {/* .zem-how — hướng dẫn người nhận hủy nhận */}
            <Card sx={{ borderRadius: 0, boxShadow: 'none', p: '16px 22px', borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
                <Typography
                    component="div"
                    sx={{ fontFamily: '"Barlow", sans-serif', fontSize: 14, fontWeight: 600, color: 'text.primary', mb: '8px' }}
                >
                    Người nhận hủy nhận email như thế nào?
                </Typography>
                <Box
                    component="ol"
                    sx={{
                        m: '0 0 12px',
                        pl: '20px',
                        display: 'flex', flexDirection: 'column', gap: '4px',
                        fontSize: 12.5, fontWeight: 400, color: 'grey.700', lineHeight: 1.55,
                        '& b': { color: 'text.primary', fontWeight: 600 },
                    }}
                >
                    <li><b>Cuối mỗi email marketing</b> luôn có link “Hủy nhận email”, sale không xoá được link này.</li>
                    <li>Người nhận bấm link, mở <b>trang hủy nhận của PNJ</b>, chọn lý do và xác nhận. Không cần đăng nhập.</li>
                    <li>Email được thêm vào danh sách bên dưới và <b>tự loại khỏi mọi chiến dịch sau đó</b>. Email về tài khoản, OTP và hoá đơn vẫn gửi bình thường.</li>
                </Box>
                <Stack direction="row" spacing={1} sx={{ gap: '8px', flexWrap: 'wrap' }}>
                    <Button size="small" variant="outlined" color="inherit" onClick={onViewDemo} startIcon={<Iconify icon="material-symbols-light:visibility-outline" width={16} />}>
                        Xem trang người nhận thấy
                    </Button>
                    <Button size="small" variant="outlined" color="inherit" onClick={onAddManual} startIcon={<Iconify icon="material-symbols-light:add" width={16} />}>
                        Thêm thủ công
                    </Button>
                </Stack>
            </Card>

            <Card sx={{ borderRadius: 0, boxShadow: 'none' }}>
                <Scrollbar>
                    <Table sx={{ minWidth: 1000, tableLayout: 'fixed', '& .MuiTableCell-root': { borderBottom: 'none' } }}>
                        <TableHead>
                            <TableRow>
                                {HEADERS.map((h) => (
                                    <TableCell key={h.key} sx={{ width: h.width, ...TH_SX }}>{h.label}</TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading && (
                                <TableSkeleton rowCount={8} cellCount={HEADERS.length} sx={{ height: 60 }} />
                            )}
                            {!loading && !sorted.length && (
                                <TableRow>
                                    <TableCell colSpan={HEADERS.length} sx={{ p: '48px 22px', textAlign: 'center', color: 'text.disabled', fontSize: 13 }}>
                                        Chưa có ai hủy nhận email.
                                    </TableCell>
                                </TableRow>
                            )}
                            {!loading && sorted.map((u) => (
                                    <TableRow key={u.email + (u.created_at || '')} hover>
                                        <TableCell
                                            sx={{
                                                ...TD_SX,
                                                fontFamily: '"JetBrains Mono", ui-monospace, Menlo, monospace',
                                                fontSize: 12,
                                                color: 'text.primary',
                                                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {u.email}
                                        </TableCell>
                                        <TableCell sx={{ ...TD_SX, color: 'text.primary' }}>
                                            {u.name || '—'}
                                        </TableCell>
                                        <TableCell sx={{ ...TD_SX, color: 'text.primary' }}>
                                            {u.reason || '—'}
                                        </TableCell>
                                        <TableCell sx={TD_SX}>
                                            <Typography component="div" sx={{ fontSize: 12.5, fontWeight: 400, color: 'text.primary', whiteSpace: 'nowrap' }}>
                                                {u.source === 'manual' ? 'Sale thêm thủ công' : 'Bấm link trong email'}
                                            </Typography>
                                            <Typography
                                                component="div"
                                                sx={{
                                                    mt: '2px', fontSize: 11.5, fontWeight: 400, color: 'text.disabled',
                                                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                                                }}
                                            >
                                                {u.source === 'manual' ? (u.added_by?.name || '—') : (u.campaign?.name || 'Chiến dịch đã xoá')}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{ ...TD_SX, color: 'text.primary', whiteSpace: 'nowrap' }}>
                                            {u.created_at ? fDateTime(u.created_at * 1000, 'DD/MM/YYYY HH:mm') : '—'}
                                        </TableCell>
                                        <TableCell align="right" sx={{ ...TD_SX }}>
                                            <Box
                                                component="button"
                                                type="button"
                                                onClick={() => setConfirmEmail(u.email)}
                                                title="Chỉ dùng khi khách đồng ý nhận lại email"
                                                sx={{
                                                    border: '1px solid', borderColor: 'divider',
                                                    bgcolor: 'background.paper',
                                                    borderRadius: '6px',
                                                    padding: '3px 9px',
                                                    fontSize: 11.5, fontWeight: 500,
                                                    color: 'grey.700',
                                                    cursor: 'pointer',
                                                    fontFamily: 'inherit',
                                                    '&:hover': { borderColor: 'rgba(145,158,171,.4)', color: 'text.primary' },
                                                }}
                                            >
                                                Nhận lại
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))}
                        </TableBody>
                    </Table>
                </Scrollbar>
            </Card>

            <EmConfirmDialog
                open={!!confirmEmail}
                title="Cho phép nhận lại email?"
                tone="warning"
                ok="Khách đã đồng ý"
                onConfirm={() => { const em = confirmEmail; setConfirmEmail(null); onResub?.(em); }}
                onCancel={() => setConfirmEmail(null)}
            >
                Chỉ gỡ <b>{confirmEmail}</b> khi khách đã đồng ý nhận lại email marketing. Gửi cho người đã hủy nhận là vi phạm quy định chống thư rác.
            </EmConfirmDialog>
        </>
    );
}
