// src/views/admin/order/detail/tabs/customer-360-tab.jsx — soft tone

'use client';

import NextLink from 'next/link';

import MailOutlined from '@mui/icons-material/MailOutlined';
import ChatOutlined from '@mui/icons-material/ChatOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import AddCommentOutlined from '@mui/icons-material/AddCommentOutlined';
import ArrowForwardOutlined from '@mui/icons-material/ArrowForwardOutlined';
import {
  Box, Chip, Grid, List, Stack, Avatar, Button, Rating, Divider, Tooltip,
  ListItem, Typography, IconButton, ListItemText,
} from '@mui/material';

import { adminPaths } from 'src/routes/paths';

import { fDate, fToNow } from 'src/utils/format-time';
import { fNumber, fCurrency } from 'src/utils/format-number';

import { SectionCard } from 'src/views/admin/_shared/section-card';
import { useGetCustomerById, useGetOrdersByCustomer } from 'src/actions/admin/order';

export function Customer360Tab({ order, cross }) {
  const { data: customer } = useGetCustomerById(order.customer_id);
  const { data: recent } = useGetOrdersByCustomer(order.customer_id, { limit: 5 });
  const loyaltyThisOrder = cross.loyalty ?? [];
  const reviews = cross.reviews ?? [];
  const totalSpent = (recent ?? []).reduce((s, o) => s + (o.amounts?.grand_total ?? o.total ?? 0), 0);
  const aov = recent?.length ? totalSpent / recent.length : 0;

  return (
    <Stack spacing={2}>
      <SectionCard title="Khách hàng">
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar sx={{ width: 56, height: 56, bgcolor: 'grey.200', fontSize: 22 }}>
            {order.buyer?.full_name?.[0]}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography sx={{ fontWeight: 600, fontSize: 16 }}>{order.buyer?.full_name}</Typography>
              {customer?.tier && <Chip label={customer.tier} size="small" variant="outlined" />}
            </Stack>
            <Typography variant="caption" color="text.secondary">
              {order.buyer?.phone} · {order.buyer?.email ?? '—'}
            </Typography>
            {customer?.created_at && (
              <Typography variant="caption" color="text.disabled" sx={{ display: 'block', fontSize: 10.5 }}>
                Thành viên từ {fDate(customer.created_at)}
              </Typography>
            )}
          </Box>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <Tooltip title="Gọi điện"><IconButton size="small"><PhoneOutlined sx={{ fontSize: 18 }} /></IconButton></Tooltip>
            <Tooltip title="Nhắn tin SMS"><IconButton size="small"><ChatOutlined sx={{ fontSize: 18 }} /></IconButton></Tooltip>
            <Tooltip title="Gửi email"><IconButton size="small"><MailOutlined sx={{ fontSize: 18 }} /></IconButton></Tooltip>
            <Tooltip title="Thêm ghi chú về khách"><IconButton size="small"><AddCommentOutlined sx={{ fontSize: 18 }} /></IconButton></Tooltip>
            {order.customer_id && (
              <Button
                component={NextLink}
                href={adminPaths.customer.detail(order.customer_id)}
                variant="outlined" color="inherit" size="small"
                endIcon={<ArrowForwardOutlined sx={{ fontSize: 14 }} />}
                sx={{ ml: 1 }}
              >
                Xem hồ sơ
              </Button>
            )}
          </Stack>
        </Stack>
      </SectionCard>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title="Chi tiêu đời khách">
            <Stack direction="row" divider={<Divider orientation="vertical" flexItem />} spacing={2}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" color="text.disabled">Tổng chi tiêu</Typography>
                <Typography sx={{ fontWeight: 600, fontSize: 16 }}>{fCurrency(totalSpent)}</Typography>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" color="text.disabled">Số đơn</Typography>
                <Typography sx={{ fontWeight: 600, fontSize: 16 }}>{recent?.length ?? 0}</Typography>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" color="text.disabled">Giá trị TB/đơn</Typography>
                <Typography sx={{ fontWeight: 600, fontSize: 16 }}>{fCurrency(aov)}</Typography>
              </Box>
            </Stack>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title="Điểm thưởng đơn này">
            {loyaltyThisOrder.length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa phát sinh giao dịch điểm.</Typography>
            ) : (
              <Stack spacing={0.5}>
                {loyaltyThisOrder.map((t, k) => {
                  const isEarn = t.type === 'earn' || t.direction === 'earn' || !t.type;
                  return (
                    <Stack key={k} direction="row" justifyContent="space-between">
                      <Typography variant="body2">{isEarn ? 'Tích điểm' : 'Dùng điểm'}</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {isEarn ? '+' : '-'}{fNumber(t.points ?? t.amount ?? 0)} điểm
                      </Typography>
                    </Stack>
                  );
                })}
              </Stack>
            )}
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={`Đơn hàng gần đây (${recent?.length ?? 0})`}>
            <List disablePadding>
              {(recent ?? []).map((o) => (
                <ListItem
                  key={o._id}
                  component={NextLink}
                  href={`/admin/order/${o._id}`}
                  sx={{ px: 1, py: 0.75, borderRadius: 1, textDecoration: 'none', color: 'inherit', '&:hover': { bgcolor: 'action.hover' } }}
                >
                  <ListItemText
                    primary={
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Typography sx={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 600, flex: '0 0 90px' }}>{o.order_no}</Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>{fToNow(o.created_at)}</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{fCurrency(o.amounts?.grand_total ?? o.total)}</Typography>
                      </Stack>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={`Đánh giá đã viết (${reviews.length})`}>
            {reviews.length === 0 ? (
              <Typography variant="caption" color="text.disabled">Khách chưa viết đánh giá nào.</Typography>
            ) : (
              <Stack spacing={1}>
                {reviews.slice(0, 3).map((r, k) => (
                  <Box key={k}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Rating value={r.rating ?? 0} readOnly size="small" />
                      <Typography variant="caption" color="text.disabled" sx={{ ml: 0.5 }}>
                        {fToNow(r.created_at ?? r.at)}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ fontSize: 12.5 }} noWrap>{r.content ?? r.comment}</Typography>
                  </Box>
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>
      </Grid>
    </Stack>
  );
}
