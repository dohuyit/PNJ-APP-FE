// src/views/admin/_shared/img-wire.jsx
// Placeholder "wireframe" cho mọi ảnh trong admin — khối xám + icon + caption kích thước.

import { Box, Typography } from '@mui/material';

import { Iconify } from 'src/components/iconify';

export function ImgWire({
  width = '100%',
  height = '100%',
  ratio,              // vd. '16/9', '1/1' — ưu tiên hơn height
  label,              // nếu không truyền, tự ghép từ width×height
  icon = 'solar:gallery-wide-linear',
  rounded = 1,
  showLabel = true,
  sx,
}) {
  const w = typeof width === 'number' ? `${width}px` : width;
  const h = typeof height === 'number' ? `${height}px` : height;
  const captionText =
    label ??
    (typeof width === 'number' && typeof height === 'number'
      ? `${width}×${height}`
      : 'Ảnh');

  return (
    <Box
      sx={{
        width: w,
        height: ratio ? 'auto' : h,
        aspectRatio: ratio,
        borderRadius: rounded,
        bgcolor: 'grey.200',
        color: 'grey.500',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0.5,
        flexShrink: 0,
        overflow: 'hidden',
        ...sx,
      }}
    >
      <Iconify icon={icon} width={20} />
      {showLabel && (
        <Typography
          sx={{ fontSize: 9.5, fontWeight: 600, letterSpacing: 0.3, color: 'grey.600' }}
          noWrap
        >
          {captionText}
        </Typography>
      )}
    </Box>
  );
}
