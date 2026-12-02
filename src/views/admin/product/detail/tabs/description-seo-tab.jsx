// src/views/admin/product/detail/tabs/description-seo-tab.jsx — mô tả + SEO

'use client';

import EditOutlined from '@mui/icons-material/EditOutlined';
import {
  Box, Chip, Grid, Stack, Button, Divider, Typography,
} from '@mui/material';

import { SectionCard } from 'src/views/admin/_shared/section-card';

function KV({ label, value, mono }) {
  return (
    <Box>
      <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 600, letterSpacing: 0.3, textTransform: 'uppercase', fontSize: 10.5 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontFamily: mono ? 'monospace' : undefined, fontSize: 12.5 }}>
        {value || <Box component="span" sx={{ color: 'text.disabled' }}>—</Box>}
      </Typography>
    </Box>
  );
}

export function DescriptionSeoTab({ product }) {
  const seo = product.seo ?? {};

  return (
    <Stack spacing={2}>
      <SectionCard
        title="Mô tả chi tiết"
        action={<Button size="small" startIcon={<EditOutlined sx={{ fontSize: 16 }} />}>Chỉnh sửa</Button>}
      >
        {product.short_description && (
          <>
            <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 600, letterSpacing: 0.3, textTransform: 'uppercase' }}>
              Mô tả ngắn
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>{product.short_description}</Typography>
            <Divider sx={{ mb: 1.5 }} />
          </>
        )}
        {product.description_html ? (
          <Box
            sx={{
              '& p': { fontSize: 13, lineHeight: 1.6, mb: 1 },
              '& ul,& ol': { pl: 2.5, mb: 1 },
              '& li': { fontSize: 13, lineHeight: 1.6 },
              '& h1,& h2,& h3': { fontSize: 14, fontWeight: 600, mt: 1.5, mb: 0.5 },
            }}
            dangerouslySetInnerHTML={{ __html: product.description_html }}
          />
        ) : (
          <Typography variant="caption" color="text.disabled">Chưa có mô tả chi tiết.</Typography>
        )}
      </SectionCard>

      {product.price_note && (
        <SectionCard title="Ghi chú giá">
          <Typography variant="body2" sx={{ fontStyle: 'italic', color: 'text.secondary' }}>{product.price_note}</Typography>
        </SectionCard>
      )}

      <SectionCard
        title="Tối ưu hoá SEO"
        action={<Button size="small" startIcon={<EditOutlined sx={{ fontSize: 16 }} />}>Sửa SEO</Button>}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}><KV label="Meta title" value={seo.title} /></Grid>
          <Grid size={{ xs: 12, md: 6 }}><KV label="Schema" value={seo.schema_type} /></Grid>
          <Grid size={12}><KV label="Meta description" value={seo.description} /></Grid>
          <Grid size={{ xs: 12, md: 6 }}><KV label="Canonical URL" value={seo.canonical_url} mono /></Grid>
          <Grid size={{ xs: 12, md: 6 }}><KV label="OG image" value={seo.og_image} mono /></Grid>
          <Grid size={12}>
            <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
              {seo.noindex && <Chip label="noindex" size="small" variant="outlined" color="error" />}
              <Chip label={`Slug: ${product.slug ?? '—'}`} size="small" variant="outlined" sx={{ fontFamily: 'monospace' }} />
            </Stack>
          </Grid>
        </Grid>
      </SectionCard>
    </Stack>
  );
}
