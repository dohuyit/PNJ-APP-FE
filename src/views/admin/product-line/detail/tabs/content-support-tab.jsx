// src/views/admin/product-line/detail/tabs/content-support-tab.jsx — nội dung + hỗ trợ + SEO

'use client';

import { useState } from 'react';

import EditOutlined from '@mui/icons-material/EditOutlined';
import ArrowForwardOutlined from '@mui/icons-material/ArrowForwardOutlined';
import {
  Box, Chip, Grid, List, Stack, Button, Divider, ListItem, Typography, ListItemText, ListItemButton,
} from '@mui/material';

import { SectionCard } from 'src/views/admin/_shared/section-card';

import { ProductLineDetailDrawer } from '../../product-line-detail-drawer';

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

export function ContentSupportTab({ line, cross }) {
  const seo = line.seo ?? {};
  const [viewingRelated, setViewingRelated] = useState(null);


  return (
    <Stack spacing={2}>
      <SectionCard
        title="Mô tả chi tiết"
        action={<Button size="small" startIcon={<EditOutlined sx={{ fontSize: 16 }} />}>Sửa mô tả</Button>}
      >
        {line.description_html ? (
          <Box
            sx={{
              '& p': { fontSize: 13, lineHeight: 1.6, mb: 1 },
              '& ul,& ol': { pl: 2.5, mb: 1 },
              '& li': { fontSize: 13, lineHeight: 1.6 },
              '& h1,& h2,& h3': { fontSize: 14, fontWeight: 600, mt: 1.5, mb: 0.5 },
            }}
            dangerouslySetInnerHTML={{ __html: line.description_html }}
          />
        ) : (
          <Typography variant="caption" color="text.disabled">Chưa có mô tả chi tiết.</Typography>
        )}
      </SectionCard>

      {line.heritage_story_html && (
        <SectionCard
          title="Câu chuyện xuất xứ · di sản"
          action={<Button size="small" startIcon={<EditOutlined sx={{ fontSize: 16 }} />}>Sửa câu chuyện</Button>}
        >
          <Box
            sx={{
              '& p': { fontSize: 13, lineHeight: 1.7, mb: 1, fontStyle: 'italic' },
            }}
            dangerouslySetInnerHTML={{ __html: line.heritage_story_html }}
          />
        </SectionCard>
      )}

      <SectionCard title="Tư vấn khách hàng">
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 4 }}><KV label="Hotline" value={line.hotline_number} mono /></Grid>
          <Grid size={{ xs: 12, md: 4 }}><KV label="Lịch tư vấn (URL)" value={line.consultant_calendar_url} mono /></Grid>
          <Grid size={{ xs: 12, md: 4 }}><KV label="Guide chăm sóc (URL)" value={line.care_guide_url} mono /></Grid>
        </Grid>
      </SectionCard>

      {line.hero_video_url && (
        <SectionCard title="Video hero">
          <KV label="Video URL" value={line.hero_video_url} mono />
        </SectionCard>
      )}

      {(cross.related?.length ?? 0) > 0 && (
        <SectionCard title={`Dòng hàng liên quan (${cross.related.length})`}>
          <List disablePadding>
            {cross.related.map((r) => (
              <ListItem key={r._id} disablePadding>
                <ListItemButton onClick={() => setViewingRelated(r)} sx={{ px: 1, py: 1, borderRadius: 1 }}>
                  <ListItemText
                    primary={
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Typography variant="body2" sx={{ fontWeight: 600, flex: 1 }}>{r.name}</Typography>
                        <Chip label={`${r.product_count ?? 0} SP`} size="small" variant="outlined" />
                        <ArrowForwardOutlined sx={{ fontSize: 14, color: 'text.disabled' }} />
                      </Stack>
                    }
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          <ProductLineDetailDrawer
            open={!!viewingRelated}
            line={viewingRelated}
            onClose={() => setViewingRelated(null)}
          />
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
          <Grid size={{ xs: 12, md: 6 }}><KV label="OG image" value={seo.og_image} mono /></Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5, mt: 1 }}>
              {seo.noindex && <Chip label="noindex" size="small" variant="outlined" color="error" />}
              <Chip label={`/${line.slug ?? '—'}`} size="small" variant="outlined" sx={{ fontFamily: 'monospace' }} />
            </Stack>
          </Grid>
        </Grid>
      </SectionCard>

      {line.is_co_brand && (
        <SectionCard title="Hợp tác thương hiệu quốc tế">
          <Divider sx={{ my: 1 }} />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}><KV label="Đối tác" value={line.co_brand_partner} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><KV label="Logo co-brand" value={line.co_brand_logo_url} mono /></Grid>
          </Grid>
        </SectionCard>
      )}
    </Stack>
  );
}
