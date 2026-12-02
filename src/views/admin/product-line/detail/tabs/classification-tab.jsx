// src/views/admin/product-line/detail/tabs/classification-tab.jsx — chủng loại · chất liệu · nhóm con · tag/USP

'use client';

import {
  Box, Chip, Grid, Stack, Typography,
} from '@mui/material';

import { SectionCard } from 'src/views/admin/_shared/section-card';

const JEWELRY_TYPE_LABEL = {
  ring: 'Nhẫn', necklace: 'Dây chuyền', pendant: 'Mặt dây', earring: 'Bông tai',
  bangle: 'Lắc', charm: 'Charm', bracelet: 'Vòng tay', neck_chain: 'Dây cổ',
  rigid_bangle: 'Kiềng', gold_coin: 'Vàng kỷ niệm',
};
const MATERIAL_LABEL = { gold: 'Vàng', silver: 'Bạc', platinum: 'Platinum' };
const AUDIENCE_LABEL = { women: 'Nữ', men: 'Nam', children: 'Trẻ em' };

export function ClassificationTab({ line }) {
  const subTypes = line.sub_types ?? [];

  return (
    <Stack spacing={2}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={`Chủng loại SP (${line.jewelry_types?.length ?? 0})`}>
            {(line.jewelry_types ?? []).length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa gắn chủng loại.</Typography>
            ) : (
              <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
                {line.jewelry_types.map((t) => (
                  <Chip key={t} label={JEWELRY_TYPE_LABEL[t] ?? t} size="small" variant="outlined" />
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={`Chất liệu (${line.materials?.length ?? 0})`}>
            {(line.materials ?? []).length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa gắn chất liệu.</Typography>
            ) : (
              <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
                {line.materials.map((m) => (
                  <Chip key={m} label={MATERIAL_LABEL[m] ?? m} size="small" variant="outlined" />
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title="Đối tượng khách hàng">
            {(line.audiences ?? []).length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa chọn đối tượng.</Typography>
            ) : (
              <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
                {line.audiences.map((a) => (
                  <Chip key={a} label={AUDIENCE_LABEL[a] ?? a} size="small" variant="outlined" />
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title="Xu hướng">
            {line.trend_tag ? (
              <Chip label={line.trend_tag} size="small" variant="outlined" />
            ) : (
              <Typography variant="caption" color="text.disabled">Không gắn xu hướng.</Typography>
            )}
          </SectionCard>
        </Grid>
      </Grid>

      <SectionCard title={`Nhóm con (${subTypes.length})`}>
        {subTypes.length === 0 ? (
          <Typography variant="caption" color="text.disabled">Chưa có nhóm con. Dòng hàng này chỉ có 1 cấp duy nhất.</Typography>
        ) : (
          <Stack spacing={1}>
            {subTypes.map((st, idx) => (
              <Box key={st.id} sx={{ p: 1.25, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
                  <Chip label={`#${idx + 1}`} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{st.name}</Typography>
                  {st.origin && <Typography variant="caption" color="text.disabled">· {st.origin}</Typography>}
                </Stack>
                {st.description && (
                  <Typography variant="body2" color="text.secondary">{st.description}</Typography>
                )}
              </Box>
            ))}
          </Stack>
        )}
      </SectionCard>

      <Grid container spacing={2}>
        {(line.hashtags?.length ?? 0) > 0 && (
          <Grid size={{ xs: 12, md: 6 }}>
            <SectionCard title={`Hashtag filter (${line.hashtags.length})`}>
              <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
                {line.hashtags.map((h, k) => <Chip key={k} label={h} size="small" variant="outlined" />)}
              </Stack>
            </SectionCard>
          </Grid>
        )}

        {(line.trust_badges?.length ?? 0) > 0 && (
          <Grid size={{ xs: 12, md: 6 }}>
            <SectionCard title={`Trust badge (${line.trust_badges.length})`}>
              <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
                {line.trust_badges.map((b, k) => <Chip key={k} label={b} size="small" variant="outlined" color="success" />)}
              </Stack>
            </SectionCard>
          </Grid>
        )}

        {(line.usp_chips?.length ?? 0) > 0 && (
          <Grid size={12}>
            <SectionCard title={`USP chips (${line.usp_chips.length})`}>
              <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
                {line.usp_chips.map((u, k) => <Chip key={k} label={u} size="small" variant="outlined" color="warning" />)}
              </Stack>
            </SectionCard>
          </Grid>
        )}

        {line.promo_override_text && (
          <Grid size={12}>
            <SectionCard title="Text khuyến mãi (override)">
              <Typography variant="body2" color="text.secondary">{line.promo_override_text}</Typography>
            </SectionCard>
          </Grid>
        )}
      </Grid>
    </Stack>
  );
}
