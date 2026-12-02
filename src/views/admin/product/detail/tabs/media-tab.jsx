// src/views/admin/product/detail/tabs/media-tab.jsx — gallery ảnh / video

'use client';

import {
  Box, Chip, Grid, Stack, Button, Typography,
} from '@mui/material';
import AddPhotoAlternateOutlined from '@mui/icons-material/AddPhotoAlternateOutlined';

import { ImgWire } from 'src/views/admin/_shared/img-wire';
import { SectionCard } from 'src/views/admin/_shared/section-card';

export function MediaTab({ product }) {
  const media = product.gallery_image_urls ?? [];
  const primary = product.primary_image_url;

  return (
    <SectionCard
      title={`Thư viện ảnh (${media.length}${primary ? ' + ảnh chính' : ''})`}
      action={
        <Button size="small" startIcon={<AddPhotoAlternateOutlined sx={{ fontSize: 16 }} />}>
          Tải ảnh lên
        </Button>
      }
    >
      {media.length === 0 && !primary ? (
        <Typography variant="caption" color="text.disabled">Chưa có media.</Typography>
      ) : (
        <Grid container spacing={1}>
          {primary && (
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Box sx={{ position: 'relative' }}>
                <ImgWire ratio="1/1" label="Ảnh chính" />
                <Chip
                  label="Ảnh chính" size="small" variant="outlined"
                  sx={{ position: 'absolute', top: 6, left: 6, bgcolor: 'background.paper' }}
                />
              </Box>
            </Grid>
          )}
          {media.map((url, i) => (
            <Grid key={i} size={{ xs: 6, sm: 4, md: 3 }}>
              <Stack spacing={0.5}>
                <ImgWire ratio="1/1" label={`ảnh ${i + 1}`} />
                <Stack direction="row" spacing={0.5}>
                  <Button size="small" color="inherit" sx={{ minWidth: 0, px: 1, fontSize: 11 }}>Đặt chính</Button>
                  <Button size="small" color="inherit" sx={{ minWidth: 0, px: 1, fontSize: 11 }}>Xoá</Button>
                </Stack>
              </Stack>
            </Grid>
          ))}
        </Grid>
      )}
    </SectionCard>
  );
}
