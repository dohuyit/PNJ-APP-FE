// src/views/admin/collection/detail/tabs/content-seo-tab.jsx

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

export function ContentSeoTab({ collection }) {
  const seo = collection.seo ?? {};

  return (
    <Stack spacing={2}>
      <SectionCard
        title="Nội dung chi tiết"
        action={<Button size="small" startIcon={<EditOutlined sx={{ fontSize: 16 }} />}>Sửa nội dung</Button>}
      >
        {collection.tagline && (
          <>
            <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 600, letterSpacing: 0.3, textTransform: 'uppercase' }}>
              Slogan / Tagline
            </Typography>
            <Typography variant="body2" sx={{ fontStyle: 'italic', color: 'text.secondary', mb: 1.5 }}>&ldquo;{collection.tagline}&rdquo;</Typography>
            <Divider sx={{ mb: 1.5 }} />
          </>
        )}
        {collection.description_html ? (
          <Box
            sx={{
              '& p': { fontSize: 13, lineHeight: 1.6, mb: 1 },
              '& ul,& ol': { pl: 2.5, mb: 1 },
              '& li': { fontSize: 13, lineHeight: 1.6 },
              '& h1,& h2,& h3': { fontSize: 14, fontWeight: 600, mt: 1.5, mb: 0.5 },
            }}
            dangerouslySetInnerHTML={{ __html: collection.description_html }}
          />
        ) : (
          <Typography variant="caption" color="text.disabled">Chưa có mô tả chi tiết.</Typography>
        )}
      </SectionCard>

      <SectionCard
        title="Tối ưu hoá SEO"
        action={<Button size="small" startIcon={<EditOutlined sx={{ fontSize: 16 }} />}>Sửa SEO</Button>}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}><KV label="Meta title" value={seo.title} /></Grid>
          <Grid size={{ xs: 12, md: 6 }}><KV label="Schema" value={seo.schema_type} /></Grid>
          <Grid size={12}><KV label="Meta description" value={seo.description} /></Grid>
          <Grid size={{ xs: 12, md: 6 }}><KV label="OG image" value={seo.og_image} mono /></Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5, mt: 1 }}>
              {seo.noindex && <Chip label="noindex" size="small" variant="outlined" color="error" />}
              <Chip label={`/${collection.slug ?? '—'}`} size="small" variant="outlined" sx={{ fontFamily: 'monospace' }} />
            </Stack>
          </Grid>
        </Grid>
      </SectionCard>
    </Stack>
  );
}
