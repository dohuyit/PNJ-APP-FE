// src/views/admin/product/detail/tabs/reviews-tab.jsx — đánh giá + phân phối rating

'use client';

import StarOutlined from '@mui/icons-material/StarOutlined';
import {
  Box, Stack, Rating, Divider, Typography, LinearProgress,
} from '@mui/material';

import { fToNow } from 'src/utils/format-time';
import { fNumber } from 'src/utils/format-number';

import { SectionCard } from 'src/views/admin/_shared/section-card';

export function ReviewsTab({ product, cross }) {
  const reviews = cross.reviews ?? [];
  const rating = product.rating ?? {};
  const dist = rating.dist ?? {};
  const total = reviews.length || rating.count || 0;

  return (
    <Stack spacing={2}>
      <SectionCard title="Tổng quan đánh giá">
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems="center">
          <Box sx={{ textAlign: 'center' }}>
            <Typography sx={{ fontSize: 40, fontWeight: 700, lineHeight: 1 }}>
              {(rating.avg ?? 0).toFixed(1)}
            </Typography>
            <Rating value={rating.avg ?? 0} readOnly precision={0.1} size="small" />
            <Typography variant="caption" color="text.disabled" sx={{ display: 'block' }}>
              {fNumber(total)} đánh giá
            </Typography>
          </Box>
          <Divider orientation="vertical" flexItem />
          <Stack spacing={0.5} sx={{ flex: 1, width: '100%' }}>
            {[5, 4, 3, 2, 1].map((n) => {
              const count = dist[n] ?? reviews.filter((r) => r.rating === n).length;
              const pct = total > 0 ? (count / total) * 100 : 0;
              return (
                <Stack key={n} direction="row" alignItems="center" spacing={1}>
                  <Typography variant="caption" color="text.secondary" sx={{ minWidth: 12 }}>{n}</Typography>
                  <StarOutlined sx={{ fontSize: 12, color: 'text.disabled' }} />
                  <LinearProgress variant="determinate" value={pct} sx={{ flex: 1, height: 4, borderRadius: 1 }} />
                  <Typography variant="caption" color="text.disabled" sx={{ minWidth: 32, textAlign: 'right' }}>
                    {fNumber(count)}
                  </Typography>
                </Stack>
              );
            })}
          </Stack>
        </Stack>
      </SectionCard>

      <SectionCard title={`Danh sách đánh giá (${reviews.length})`}>
        {reviews.length === 0 ? (
          <Typography variant="caption" color="text.disabled">Chưa có đánh giá cho sản phẩm này.</Typography>
        ) : (
          <Stack spacing={1.5} divider={<Divider />}>
            {reviews.slice(0, 10).map((r, k) => (
              <Box key={k}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Rating value={r.rating ?? 0} readOnly size="small" />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{r.customer_name ?? r.author ?? 'Khách'}</Typography>
                  <Typography variant="caption" color="text.disabled">· {fToNow(r.created_at ?? r.at)}</Typography>
                </Stack>
                <Typography variant="body2" sx={{ mt: 0.5 }}>{r.content ?? r.comment}</Typography>
              </Box>
            ))}
          </Stack>
        )}
      </SectionCard>
    </Stack>
  );
}
