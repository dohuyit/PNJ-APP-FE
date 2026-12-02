// src/views/admin/order/detail/tabs/finance-aftersale-tab.jsx — tài chính + hậu mãi đầy đủ

'use client';

import MailOutlined from '@mui/icons-material/MailOutlined';
import ChatOutlined from '@mui/icons-material/ChatOutlined';
import PaidOutlined from '@mui/icons-material/PaidOutlined';
import ReplyOutlined from '@mui/icons-material/ReplyOutlined';
import ReceiptOutlined from '@mui/icons-material/ReceiptOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import NotificationsOutlined from '@mui/icons-material/NotificationsOutlined';
import LocalActivityOutlined from '@mui/icons-material/LocalActivityOutlined';
import AddCircleOutlineOutlined from '@mui/icons-material/AddCircleOutlineOutlined';
import VolunteerActivismOutlined from '@mui/icons-material/VolunteerActivismOutlined';
import {
  Box, Chip, Grid, Stack, Button, Rating, Divider, Tooltip, Typography,
} from '@mui/material';

import { fToNow } from 'src/utils/format-time';
import { fCurrency } from 'src/utils/format-number';

import { SectionCard } from 'src/views/admin/_shared/section-card';

function SectionHeader({ Icon, label }) {
  return (
    <Stack direction="row" spacing={1} alignItems="center" sx={{ py: 0.5 }}>
      <Icon sx={{ fontSize: 16, color: 'text.secondary' }} />
      <Typography variant="caption" sx={{ fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase', color: 'text.secondary' }}>
        {label}
      </Typography>
      <Divider sx={{ flex: 1 }} />
    </Stack>
  );
}

const NOTI_ICON = { email: MailOutlined, sms: ChatOutlined };

export function FinanceAftersaleTab({ order, cross }) {
  const a = order.amounts ?? {};
  const payments = cross.payments ?? [];
  const einvoices = cross.einvoices ?? [];
  const installments = cross.installments ?? [];
  const returns = cross.returns ?? [];
  const review = (cross.reviews ?? []).find((r) => r.order_id === (order._id ?? order.id));
  const notifications = cross.notifications ?? [];
  const promos = order.promotions_applied ?? [];
  const vatBreakdown = order.vat_breakdown ?? [];
  const invoiceInfo = order.invoice_info;
  const paymentPending = order.payment?.status === 'pending';

  return (
    <Stack spacing={2}>
      <SectionHeader Icon={PaidOutlined} label="Tài chính" />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title="Chi tiết thanh toán">
            <Stack spacing={0.75}>
              {[
                { label: 'Tạm tính', value: a.subtotal ?? 0 },
                { label: 'Giảm giá', value: -(a.discount ?? 0) },
                { label: 'Phí vận chuyển', value: a.shipping_fee ?? 0 },
                ...(vatBreakdown.length > 0
                  ? vatBreakdown.map((v) => ({ label: `Thuế GTGT ${v.rate}%`, value: v.amount }))
                  : [{ label: 'Thuế GTGT', value: a.vat ?? 0 }]),
              ].map((r) => (
                <Stack key={r.label} direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">{r.label}</Typography>
                  <Typography variant="caption">{fCurrency(r.value)}</Typography>
                </Stack>
              ))}
              <Divider />
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography sx={{ fontWeight: 600 }}>Tổng cộng</Typography>
                <Typography sx={{ fontWeight: 600, fontSize: 15 }}>
                  {fCurrency(a.grand_total ?? order.total ?? 0)}
                </Typography>
              </Stack>
            </Stack>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard
            title={`Giao dịch thanh toán (${payments.length})`}
            action={
              paymentPending && (
                <Button size="small" startIcon={<AddCircleOutlineOutlined sx={{ fontSize: 16 }} />}>
                  Ghi nhận TT thủ công
                </Button>
              )
            }
          >
            {payments.length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa có giao dịch.</Typography>
            ) : (
              <Stack spacing={0.75}>
                {payments.map((p, k) => (
                  <Stack key={k} direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body2" sx={{ fontSize: 12.5, fontWeight: 500 }}>
                        {p.gateway ?? p.method ?? 'Thanh toán'}
                      </Typography>
                      <Typography variant="caption" color="text.disabled" sx={{ fontFamily: 'monospace', fontSize: 10.5 }}>
                        {p.ref_id ?? p._id}
                      </Typography>
                    </Box>
                    <Stack alignItems="flex-end">
                      <Typography sx={{ fontWeight: 500 }}>{fCurrency(p.amount ?? 0)}</Typography>
                      <Chip label={p.status} size="small" variant="outlined" sx={{ height: 16, fontSize: 9.5 }} />
                    </Stack>
                  </Stack>
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>

        {installments.length > 0 && (
          <Grid size={{ xs: 12, md: 6 }}>
            <SectionCard title="Trả góp">
              {installments.map((p, k) => (
                <Typography key={k} variant="body2">
                  {p.name ?? `Kế hoạch ${k + 1}`} · {p.terms ?? '—'} kỳ · đã trả {p.paid_count ?? 0}/{p.total_count ?? p.terms ?? 0}
                </Typography>
              ))}
            </SectionCard>
          </Grid>
        )}

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard
            title={`Khuyến mãi áp dụng (${promos.length})`}
            action={
              <Button size="small" startIcon={<LocalActivityOutlined sx={{ fontSize: 16 }} />}>
                Áp mã khác
              </Button>
            }
          >
            {promos.length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa áp dụng mã khuyến mãi.</Typography>
            ) : (
              <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
                {promos.map((pr, k) => (
                  <Tooltip key={k} title={pr.name ?? ''}>
                    <Chip label={`${pr.code} · -${fCurrency(pr.amount)}`} size="small" variant="outlined" />
                  </Tooltip>
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>

        <Grid size={12}>
          <SectionCard
            title="Hoá đơn điện tử (VAT)"
            action={
              <Stack direction="row" spacing={1}>
                {einvoices.length === 0 ? (
                  <Button size="small" variant="outlined" color="inherit" startIcon={<DescriptionOutlined sx={{ fontSize: 16 }} />}>
                    Xuất hoá đơn
                  </Button>
                ) : (
                  <Button size="small" variant="outlined" color="inherit" startIcon={<MailOutlined sx={{ fontSize: 16 }} />}>
                    Gửi lại qua email
                  </Button>
                )}
              </Stack>
            }
          >
            {invoiceInfo ? (
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 600, letterSpacing: 0.3, textTransform: 'uppercase' }}>
                    Thông tin xuất hoá đơn
                  </Typography>
                  <Stack spacing={0.25} sx={{ mt: 0.5 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{invoiceInfo.company_name}</Typography>
                    <Typography variant="caption">MST: <b>{invoiceInfo.tax_code}</b></Typography>
                    <Typography variant="caption">Địa chỉ: {invoiceInfo.address}</Typography>
                    <Typography variant="caption">Email nhận: {invoiceInfo.email}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 600, letterSpacing: 0.3, textTransform: 'uppercase' }}>
                    Trạng thái phát hành
                  </Typography>
                  {einvoices.length === 0 ? (
                    <Chip label="Chưa phát hành" size="small" variant="outlined" sx={{ mt: 0.75 }} />
                  ) : (
                    <Stack spacing={0.5} sx={{ mt: 0.75 }}>
                      {einvoices.map((e, k) => (
                        <Stack key={k} direction="row" justifyContent="space-between" alignItems="center">
                          <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{e.invoice_no ?? e.code ?? e._id}</Typography>
                          <Button size="small" color="inherit" startIcon={<FileDownloadOutlined sx={{ fontSize: 16 }} />}>Tải PDF</Button>
                        </Stack>
                      ))}
                    </Stack>
                  )}
                </Grid>
              </Grid>
            ) : (
              <Typography variant="caption" color="text.disabled">
                Khách không yêu cầu xuất hoá đơn VAT. Có thể thêm bằng nút &ldquo;Xuất hoá đơn&rdquo; ở trên.
              </Typography>
            )}
          </SectionCard>
        </Grid>
      </Grid>

      <SectionHeader Icon={VolunteerActivismOutlined} label="Hậu mãi" />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard
            title={`Yêu cầu đổi / trả (${returns.length})`}
            action={
              <Button size="small" startIcon={<ReplyOutlined sx={{ fontSize: 16 }} />}>
                Tạo yêu cầu
              </Button>
            }
          >
            {returns.length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa có yêu cầu đổi / trả.</Typography>
            ) : (
              <Stack spacing={0.5}>
                {returns.map((r, k) => (
                  <Stack key={k} direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" sx={{ fontSize: 12.5 }}>
                      {r.code ?? r._id} · {r.reason ?? '—'}
                    </Typography>
                    <Chip label={r.status} size="small" variant="outlined" />
                  </Stack>
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard
            title="Đánh giá cho đơn"
            action={!review && (
              <Button size="small" startIcon={<ReceiptOutlined sx={{ fontSize: 16 }} />}>
                Nhắc khách đánh giá
              </Button>
            )}
          >
            {!review ? (
              <Typography variant="caption" color="text.disabled">Khách chưa viết đánh giá.</Typography>
            ) : (
              <Box>
                <Rating value={review.rating ?? 0} readOnly size="small" />
                <Typography variant="body2" sx={{ mt: 0.5 }}>{review.content ?? review.comment}</Typography>
              </Box>
            )}
          </SectionCard>
        </Grid>

        <Grid size={12}>
          <SectionCard
            title={`Lịch sử thông báo gửi khách (${notifications.length})`}
            action={
              <Stack direction="row" spacing={1}>
                <Button size="small" startIcon={<MailOutlined sx={{ fontSize: 16 }} />}>Gửi email</Button>
                <Button size="small" startIcon={<ChatOutlined sx={{ fontSize: 16 }} />}>Gửi SMS / Zalo</Button>
              </Stack>
            }
          >
            {notifications.length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa gửi thông báo nào cho khách về đơn này.</Typography>
            ) : (
              <Stack spacing={0.5}>
                {notifications.map((n, k) => {
                  const Ico = NOTI_ICON[n.channel] ?? NotificationsOutlined;
                  return (
                    <Stack key={k} direction="row" justifyContent="space-between" alignItems="center">
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Ico sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2" sx={{ fontSize: 12.5 }}>
                          {n.subject ?? n.template_name ?? n.template_code}
                        </Typography>
                      </Stack>
                      <Typography variant="caption" color="text.disabled">{fToNow(n.sent_at ?? n.created_at)}</Typography>
                    </Stack>
                  );
                })}
              </Stack>
            )}
          </SectionCard>
        </Grid>

      </Grid>
    </Stack>
  );
}
