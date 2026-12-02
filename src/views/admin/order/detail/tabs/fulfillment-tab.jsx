// src/views/admin/order/detail/tabs/fulfillment-tab.jsx — địa chỉ + kho + tracking + bằng chứng + actions

'use client';

import MapOutlined from '@mui/icons-material/MapOutlined';
import { timelineItemClasses } from '@mui/lab/TimelineItem';
import EditOutlined from '@mui/icons-material/EditOutlined';
import PrintOutlined from '@mui/icons-material/PrintOutlined';
import QrCodeOutlined from '@mui/icons-material/QrCodeOutlined';
import AutorenewOutlined from '@mui/icons-material/AutorenewOutlined';
import SwapHorizOutlined from '@mui/icons-material/SwapHorizOutlined';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import {
  Box, Chip, Grid, Stack, Button, Divider, Tooltip, Typography, IconButton,
} from '@mui/material';
import {
  Timeline, TimelineDot, TimelineItem, TimelineContent,
  TimelineSeparator, TimelineConnector,
} from '@mui/lab';

import { fToNow, fDateTime } from 'src/utils/format-time';

import { SectionCard } from 'src/views/admin/_shared/section-card';

function openGoogleMaps(addr) {
  if (!addr) return;
  const q = [addr.street, addr.ward_name, addr.district_name, addr.province_name].filter(Boolean).join(', ');
  window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`, '_blank');
}

export function FulfillmentTab({ order, cross }) {
  const f = order.fulfillment ?? {};
  const isDelivery = f.method === 'delivery';
  const movements = cross.movements ?? [];
  const events = f.tracking_events ?? [];
  const proof = order.delivery_proof;

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 7 }}>
        <SectionCard
          title={isDelivery ? 'Địa chỉ giao hàng' : 'Nhận tại cửa hàng'}
          action={
            isDelivery && f.shipping_address && (
              <Stack direction="row" spacing={0.5}>
                <Tooltip title="Mở Google Maps">
                  <IconButton size="small" onClick={() => openGoogleMaps(f.shipping_address)}>
                    <MapOutlined sx={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Sao chép địa chỉ">
                  <IconButton size="small" onClick={() => navigator.clipboard?.writeText(
                    [f.shipping_address.street, f.shipping_address.ward_name, f.shipping_address.district_name, f.shipping_address.province_name].filter(Boolean).join(', '),
                  )}>
                    <ContentCopyOutlined sx={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Sửa địa chỉ giao">
                  <IconButton size="small"><EditOutlined sx={{ fontSize: 18 }} /></IconButton>
                </Tooltip>
              </Stack>
            )
          }
        >
          {isDelivery && f.shipping_address ? (
            <Stack spacing={0.5}>
              <Typography sx={{ fontWeight: 600 }}>
                {f.shipping_address.full_name ?? order.buyer?.full_name}
              </Typography>
              <Typography variant="body2">{f.shipping_address.street}</Typography>
              <Typography variant="caption" color="text.secondary">
                {[f.shipping_address.ward_name, f.shipping_address.district_name, f.shipping_address.province_name].filter(Boolean).join(', ')}
              </Typography>
              {f.express_3h && (
                <Chip variant="outlined" color="success" label="PNJ Fast 3H" size="small" sx={{ mt: 1, alignSelf: 'flex-start' }} />
              )}
            </Stack>
          ) : f.pickup_store_snapshot ? (
            <Typography sx={{ fontWeight: 600 }}>{f.pickup_store_snapshot.name}</Typography>
          ) : (
            <Typography variant="caption" color="text.disabled">Chưa xác định.</Typography>
          )}
        </SectionCard>
      </Grid>

      <Grid size={{ xs: 12, md: 5 }}>
        <SectionCard
          title="Kho xuất"
          action={
            f.source_store_name && (
              <Tooltip title="Đổi kho xuất">
                <IconButton size="small"><SwapHorizOutlined sx={{ fontSize: 18 }} /></IconButton>
              </Tooltip>
            )
          }
        >
          {f.source_store_name ? (
            <>
              <Stack direction="row" spacing={1} alignItems="center">
                <StorefrontOutlined sx={{ fontSize: 18 }} />
                <Typography sx={{ fontWeight: 600 }}>{f.source_store_name}</Typography>
              </Stack>
              {movements.length > 0 && (
                <Stack spacing={0.5} sx={{ mt: 1.5 }}>
                  <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 600, letterSpacing: 0.3, textTransform: 'uppercase' }}>
                    Lịch sử xuất nhập kho
                  </Typography>
                  {movements.map((m, k) => (
                    <Typography key={k} variant="caption" sx={{ fontSize: 11 }}>
                      • {m.type ?? 'move'} · {m.sku ?? m.variant_sku ?? '—'} · {fToNow(m.at ?? m.created_at)}
                    </Typography>
                  ))}
                </Stack>
              )}
            </>
          ) : (
            <Typography variant="caption" color="text.disabled">Chưa gán kho xuất.</Typography>
          )}
        </SectionCard>
      </Grid>

      {isDelivery && (
        <Grid size={12}>
          <SectionCard
            title="Theo dõi vận chuyển"
            action={
              <Stack direction="row" spacing={1} alignItems="center">
                {f.tracking_no && (
                  <Chip label={`${f.tracking_vendor} · ${f.tracking_no}`} size="small" variant="outlined" sx={{ fontFamily: 'monospace' }} />
                )}
                <Button size="small" color="inherit" startIcon={<AutorenewOutlined sx={{ fontSize: 16 }} />}>
                  Đồng bộ tracking
                </Button>
              </Stack>
            }
          >
            {events.length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa có sự kiện vận chuyển.</Typography>
            ) : (
              <Timeline sx={{ m: 0, p: 0, [`& .${timelineItemClasses.root}:before`]: { flex: 0, padding: 0 } }}>
                {events.map((ev, k) => {
                  const isLast = k === events.length - 1;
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
                        <TimelineDot variant={isLast ? 'filled' : 'outlined'} color={isLast ? 'primary' : 'grey'} sx={{ m: 0 }} />
                        {!isLast && <TimelineConnector />}
                      </TimelineSeparator>
                      <TimelineContent sx={{ py: 0.5 }}>
                        <Typography variant="body2" sx={{ fontWeight: 500, fontSize: 12.5 }}>
                          {ev.note} · <Typography component="span" variant="body2" color="text.secondary">{ev.location}</Typography>
                        </Typography>
                        <Typography variant="caption" color="text.disabled">{fDateTime(ev.at)}</Typography>
                      </TimelineContent>
                    </TimelineItem>
                  );
                })}
              </Timeline>
            )}
            <Divider sx={{ my: 1.5 }} />
            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
              <Button size="small" variant="outlined" color="inherit" startIcon={<LocalShippingOutlined sx={{ fontSize: 16 }} />}>
                Yêu cầu giao lại
              </Button>
              <Button size="small" variant="outlined" color="inherit">Liên hệ shipper</Button>
              <Button size="small" variant="outlined" color="inherit">Huỷ vận đơn</Button>
            </Stack>
          </SectionCard>
        </Grid>
      )}

      {proof && (
        <Grid size={12}>
          <SectionCard title="Bằng chứng giao hàng">
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 4 }}>
                <Box sx={{ width: '100%', aspectRatio: '4 / 3', bgcolor: 'grey.100', border: 1, borderColor: 'divider', borderRadius: 1, display: 'grid', placeItems: 'center' }}>
                  <Typography variant="caption" color="text.disabled">Ảnh chụp giao hàng</Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, md: 8 }}>
                <Stack spacing={1}>
                  <Box>
                    <Typography variant="caption" color="text.disabled">Người nhận</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{proof.received_by}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.disabled">Thời điểm nhận</Typography>
                    <Typography variant="body2">{fDateTime(proof.received_at)}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.disabled">Chữ ký</Typography>
                    <Typography variant="body2" color="text.secondary">{proof.signature_url ? 'Có' : 'Không có'}</Typography>
                  </Box>
                </Stack>
              </Grid>
            </Grid>
          </SectionCard>
        </Grid>
      )}

      <Grid size={12}>
        <SectionCard title="Tem / Nhãn vận chuyển">
          <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
            <Button variant="outlined" color="inherit" size="small" startIcon={<PrintOutlined sx={{ fontSize: 16 }} />}>
              In nhãn giao hàng
            </Button>
            <Button variant="outlined" color="inherit" size="small" startIcon={<PrintOutlined sx={{ fontSize: 16 }} />}>
              In phiếu đóng gói
            </Button>
            <Button variant="outlined" color="inherit" size="small" startIcon={<QrCodeOutlined sx={{ fontSize: 16 }} />}>
              Xem mã vạch
            </Button>
          </Stack>
        </SectionCard>
      </Grid>
    </Grid>
  );
}
