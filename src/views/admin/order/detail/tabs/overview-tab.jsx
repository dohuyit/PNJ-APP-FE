// src/views/admin/order/detail/tabs/overview-tab.jsx — tổng quan + ghi chú khách + nhân sự + hoạt động

'use client';

import { timelineItemClasses } from '@mui/lab/TimelineItem';
import LoyaltyOutlined from '@mui/icons-material/LoyaltyOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import SupportAgentOutlined from '@mui/icons-material/SupportAgentOutlined';
import {
  Box, Chip, Grid, Stack, Button, Typography,
} from '@mui/material';
import {
  Timeline, TimelineDot, TimelineItem, TimelineContent,
  TimelineSeparator, TimelineConnector,
} from '@mui/lab';

import { fToNow, fDateTime } from 'src/utils/format-time';
import { fNumber, fCurrency } from 'src/utils/format-number';

import { ImgWire } from 'src/views/admin/_shared/img-wire';
import { SectionCard } from 'src/views/admin/_shared/section-card';

import { STAGES } from '../pipeline-stepper';

function KpiCell({ Icon, label, value }) {
  return (
    <Box sx={{ p: 2, borderRight: 1, borderColor: 'divider', '&:last-child': { borderRight: 0 } }}>
      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.75 }}>
        <Icon sx={{ fontSize: 16, color: 'text.disabled' }} />
        <Typography variant="caption" sx={{ fontSize: 10.5, color: 'text.disabled', fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase' }}>
          {label}
        </Typography>
      </Stack>
      <Typography sx={{ fontSize: 18, fontWeight: 600, color: 'text.primary', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {value}
      </Typography>
    </Box>
  );
}

export function OverviewTab({ order, cross, onGoTab }) {
  const items = order.items ?? [];
  const loyaltyEarned = (cross.loyalty ?? [])
    .filter((t) => t.type === 'earn' || t.direction === 'earn' || !t.type)
    .reduce((s, t) => s + (t.points ?? t.amount ?? 0), 0);
  const slaRemain = order.sla_deadline ? new Date(order.sla_deadline).getTime() - Date.now() : null;
  const slaLabel = slaRemain == null
    ? '—'
    : slaRemain > 0
      ? `Còn ${Math.floor(slaRemain / 3_600_000)}h`
      : `Trễ ${Math.floor(-slaRemain / 3_600_000)}h`;
  const recent = (order.status_history ?? []).slice(-3).reverse();

  return (
    <Grid container spacing={2}>
      <Grid size={12}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden', bgcolor: 'background.paper' }}>
          <KpiCell Icon={ReceiptLongOutlined} label="Tổng đơn"           value={fCurrency(order.amounts?.grand_total ?? order.total ?? 0)} />
          <KpiCell Icon={ScheduleOutlined}    label="Hạn giao"            value={slaLabel} />
          <KpiCell Icon={TrendingUpOutlined}  label="Chi tiêu đời khách" value={fCurrency(order.ltv_at_order ?? 0)} />
          <KpiCell Icon={LoyaltyOutlined}     label="Điểm thưởng"         value={`+${fNumber(loyaltyEarned)} điểm`} />
        </Box>
      </Grid>

      {order.customer_note && (
        <Grid size={12}>
          <SectionCard title="Ghi chú của khách khi đặt">
            <Typography variant="body2" sx={{ fontStyle: 'italic', color: 'text.secondary' }}>
              &ldquo;{order.customer_note}&rdquo;
            </Typography>
          </SectionCard>
        </Grid>
      )}

      <Grid size={{ xs: 12, md: 7 }}>
        <SectionCard
          title={`Sản phẩm trong đơn (${items.length})`}
          action={<Button size="small" onClick={() => onGoTab('products')}>Xem tất cả →</Button>}
        >
          <Stack spacing={1}>
            {items.slice(0, 3).map((it) => (
              <Stack key={it.sku} direction="row" spacing={1.25} alignItems="center">
                <ImgWire width={48} height={48} label={it.product_name} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontSize: 12.5, fontWeight: 500 }} noWrap>{it.product_name}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10.5 }}>
                    SL {it.qty} · {fCurrency(it.price)}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={0.5}>
                  {it.cert_no && <Chip label="GIA" size="small" variant="outlined" sx={{ height: 18, fontSize: 9.5 }} />}
                  {it.engraving && <Chip label="Khắc" size="small" variant="outlined" sx={{ height: 18, fontSize: 9.5 }} />}
                  {it.gifts?.length > 0 && <Chip label="Quà" size="small" variant="outlined" sx={{ height: 18, fontSize: 9.5 }} />}
                </Stack>
              </Stack>
            ))}
          </Stack>
        </SectionCard>
      </Grid>

      <Grid size={{ xs: 12, md: 5 }}>
        <SectionCard title="Nhân sự phụ trách">
          <Stack spacing={1.25}>
            {order.assigned_to?.name && (
              <Stack direction="row" spacing={1} alignItems="center">
                <SupportAgentOutlined sx={{ fontSize: 18, color: 'text.disabled' }} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontSize: 12.5, fontWeight: 600 }}>{order.assigned_to.name}</Typography>
                  <Typography variant="caption" color="text.secondary">Phụ trách · {order.assigned_to.branch}</Typography>
                </Box>
                <Button size="small" color="inherit">Chuyển người</Button>
              </Stack>
            )}
            {order.created_by?.name && (
              <Stack direction="row" spacing={1} alignItems="center">
                <SupportAgentOutlined sx={{ fontSize: 18, color: 'text.disabled' }} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontSize: 12.5, fontWeight: 600 }}>{order.created_by.name}</Typography>
                  <Typography variant="caption" color="text.secondary">Người tạo đơn · {order.created_by.branch}</Typography>
                </Box>
              </Stack>
            )}
          </Stack>
        </SectionCard>
      </Grid>

      <Grid size={12}>
        <SectionCard
          title="Hoạt động gần đây"
          action={<Button size="small" onClick={() => onGoTab('activity')}>Mở nhật ký đầy đủ →</Button>}
        >
          {recent.length === 0 ? (
            <Typography variant="caption" color="text.disabled">Chưa có sự kiện.</Typography>
          ) : (
            <Timeline sx={{ m: 0, p: 0, [`& .${timelineItemClasses.root}:before`]: { flex: 0, padding: 0 } }}>
              {recent.map((ev, k) => {
                const stage = STAGES.find((s) => s.id === ev.status);
                const isLast = k === recent.length - 1;
                return (
                  <TimelineItem
                    key={k}
                    sx={{
                      opacity: 0,
                      animation: 'tlSlideIn 0.4s ease-out forwards',
                      animationDelay: `${k * 0.08}s`,
                      '@keyframes tlSlideIn': {
                        from: { opacity: 0, transform: 'translateX(-10px)' },
                        to:   { opacity: 1, transform: 'translateX(0)' },
                      },
                    }}
                  >
                    <TimelineSeparator>
                      <TimelineDot variant="outlined" sx={{ m: 0, borderColor: 'divider' }} />
                      {!isLast && <TimelineConnector />}
                    </TimelineSeparator>
                    <TimelineContent sx={{ py: 0.5 }}>
                      <Typography variant="body2" sx={{ fontSize: 12.5 }}>{ev.label ?? stage?.label ?? ev.status}</Typography>
                      <Typography variant="caption" color="text.disabled" sx={{ fontSize: 10.5 }}>
                        {fToNow(ev.at)} · {fDateTime(ev.at)}
                      </Typography>
                    </TimelineContent>
                  </TimelineItem>
                );
              })}
            </Timeline>
          )}
        </SectionCard>
      </Grid>
    </Grid>
  );
}
