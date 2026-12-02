// src/views/admin/product/detail/tabs/orders-tab.jsx — đơn hàng chứa SP + checkbox + bulk action bar

'use client';

import NextLink from 'next/link';
import { useMemo, useState } from 'react';

import PrintOutlined from '@mui/icons-material/PrintOutlined';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import MailOutlineOutlined from '@mui/icons-material/MailOutlineOutlined';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import {
  Box, Chip, Paper, Table, Stack, Button, Checkbox, TableRow, TableBody, TableCell, TableHead,
  Typography, TableContainer,
} from '@mui/material';

import { fCurrency } from 'src/utils/format-number';
import { fToNow, fDateTime } from 'src/utils/format-time';

import { SectionCard } from 'src/views/admin/_shared/section-card';

const STATUS_LABEL = {
  pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận', processing: 'Đang chuẩn bị',
  shipping: 'Đang giao', delivered: 'Đã giao', completed: 'Hoàn tất',
  cancelled: 'Đã huỷ', canceled: 'Đã huỷ', returned: 'Đã trả',
};

export function OrdersTab({ cross }) {
  const orders = useMemo(() => cross.recentOrders ?? [], [cross.recentOrders]);
  const [selected, setSelected] = useState(new Set());

  const allIds = useMemo(() => orders.map((o) => o._id), [orders]);
  const allChecked = selected.size > 0 && selected.size === allIds.length;
  const indeterminate = selected.size > 0 && selected.size < allIds.length;

  const toggleAll = () => {
    if (allChecked) setSelected(new Set());
    else setSelected(new Set(allIds));
  };
  const toggleOne = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const clearSelection = () => setSelected(new Set());

  const selectedOrders = useMemo(() => orders.filter((o) => selected.has(o._id)), [orders, selected]);
  const totalSelected = selectedOrders.reduce((s, o) => s + (o.amounts?.grand_total ?? o.total ?? 0), 0);

  return (
    <SectionCard title={`Đơn hàng gần đây chứa sản phẩm (${orders.length})`}>
      {orders.length === 0 ? (
        <Typography variant="caption" color="text.disabled">Chưa có đơn hàng nào chứa sản phẩm này.</Typography>
      ) : (
        <Box sx={{ position: 'relative' }}>
          {/* Bulk action bar — fixed top of table when có selection */}
          {selected.size > 0 && (
            <Paper
              variant="outlined"
              sx={{
                position: 'sticky', top: 0, zIndex: 2,
                mb: 1, p: 1,
                borderRadius: 1,
                bgcolor: 'primary.lighter',
                borderColor: 'primary.light',
                display: 'flex', alignItems: 'center', gap: 1,
                opacity: 0,
                animation: 'barSlideDown 0.25s ease-out forwards',
                '@keyframes barSlideDown': {
                  from: { opacity: 0, transform: 'translateY(-6px)' },
                  to:   { opacity: 1, transform: 'translateY(0)' },
                },
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.darker' }}>
                Đã chọn {selected.size} đơn · Tổng {fCurrency(totalSelected)}
              </Typography>
              <Box sx={{ flex: 1 }} />
              <Button size="small" color="inherit" startIcon={<PrintOutlined sx={{ fontSize: 16 }} />}>
                In phiếu
              </Button>
              <Button size="small" color="inherit" startIcon={<MailOutlineOutlined sx={{ fontSize: 16 }} />}>
                Gửi email xác nhận
              </Button>
              <Button size="small" color="inherit" startIcon={<LocalShippingOutlined sx={{ fontSize: 16 }} />}>
                Tạo vận đơn hàng loạt
              </Button>
              <Button size="small" color="inherit" startIcon={<FileDownloadOutlined sx={{ fontSize: 16 }} />}>
                Xuất CSV
              </Button>
              <Button size="small" color="inherit" onClick={clearSelection} startIcon={<CloseOutlined sx={{ fontSize: 16 }} />}>
                Bỏ chọn
              </Button>
            </Paper>
          )}

          <TableContainer sx={{ '& .MuiTableBody-root .MuiTableCell-root': { borderBottom: 'none' } }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      size="small"
                      checked={allChecked}
                      indeterminate={indeterminate}
                      onChange={toggleAll}
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Mã đơn</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Khách hàng</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Trạng thái</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Thời gian</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, fontSize: 12 }}>Giá trị</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((o) => {
                  const isSelected = selected.has(o._id);
                  return (
                    <TableRow
                      key={o._id}
                      hover
                      selected={isSelected}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox size="small" checked={isSelected} onChange={() => toggleOne(o._id)} />
                      </TableCell>
                      <TableCell
                        component={NextLink}
                        href={`/admin/order/${o._id}`}
                        sx={{ fontFamily: 'monospace', fontSize: 12.5, fontWeight: 600, color: 'inherit', textDecoration: 'none' }}
                      >
                        {o.order_no}
                      </TableCell>
                      <TableCell sx={{ fontSize: 12.5 }}>{o.buyer?.full_name ?? o.customer_name ?? '—'}</TableCell>
                      <TableCell>
                        <Chip label={STATUS_LABEL[o.status] ?? o.status} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell sx={{ fontSize: 12 }}>
                        <Stack spacing={0.25}>
                          <Box component="span">{fToNow(o.created_at)}</Box>
                          <Typography component="span" variant="caption" color="text.disabled">{fDateTime(o.created_at)}</Typography>
                        </Stack>
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                        {fCurrency(o.amounts?.grand_total ?? o.total)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
    </SectionCard>
  );
}
