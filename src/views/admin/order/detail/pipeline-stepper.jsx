// src/views/admin/order/detail/pipeline-stepper.jsx — horizontal stepper (outlined, soft colors)

'use client';

import { Box, Stack, Typography } from '@mui/material';
import DoneAllOutlined from '@mui/icons-material/DoneAllOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import EmojiEventsOutlined from '@mui/icons-material/EmojiEventsOutlined';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import HourglassEmptyOutlined from '@mui/icons-material/HourglassEmptyOutlined';

import { m } from 'src/views/admin/_shared/motion';

export const STAGES = [
  { id: 'pending',    label: 'Chờ xác nhận', Icon: HourglassEmptyOutlined, color: '#F59E0B' },
  { id: 'confirmed',  label: 'Đã xác nhận',  Icon: CheckCircleOutlined,    color: '#3B82F6' },
  { id: 'processing', label: 'Đang chuẩn bị', Icon: Inventory2Outlined,    color: '#8B5CF6' },
  { id: 'shipping',   label: 'Đang giao',    Icon: LocalShippingOutlined,  color: '#06B6D4' },
  { id: 'delivered',  label: 'Đã giao',       Icon: DoneAllOutlined,       color: '#10B981' },
  { id: 'completed',  label: 'Hoàn tất',     Icon: EmojiEventsOutlined,    color: '#059669' },
];

export function PipelineStepper({ currentStatus, sticky = false }) {
  const currentIdx = STAGES.findIndex((s) => s.id === currentStatus);
  const percent = Math.max(0, (currentIdx / (STAGES.length - 1)) * 100);

  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        border: 1, borderColor: 'divider',
        borderRadius: 1,
        p: { xs: 1.5, md: 2 },
        position: sticky ? 'sticky' : 'relative',
        top: sticky ? 0 : undefined,
        zIndex: sticky ? 10 : undefined,
        boxShadow: '0 1px 0 rgba(145, 158, 171, 0.04)',
      }}
    >
      <Box sx={{ position: 'relative' }}>
        {/* Base track */}
        <Box
          sx={{
            position: 'absolute', top: 15, left: 18, right: 18,
            height: 2,
            bgcolor: 'grey.200',
          }}
        />
        {/* Progress line — lighter tint of latest stage color */}
        <m.div
          initial={{ width: '0%' }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            top: 15, left: 18,
            height: 2,
            background: `${STAGES[Math.max(0, Math.min(currentIdx, STAGES.length - 1))].color}66`,
            zIndex: 1,
          }}
        />

        <Stack direction="row" justifyContent="space-between" sx={{ position: 'relative' }}>
          {STAGES.map((s, i) => {
            const isDone    = i < currentIdx;
            const isCurrent = i === currentIdx;
            const isActive  = isDone || isCurrent;
            const Icon = s.Icon;
            const color = isActive ? s.color : undefined;
            return (
              <Stack key={s.id} alignItems="center" sx={{ flex: 1, position: 'relative', zIndex: 2 }}>
                <Box
                  sx={{
                    width: 32, height: 32, borderRadius: '50%',
                    display: 'grid', placeItems: 'center',
                    bgcolor: 'background.paper',
                    color: isActive ? color : 'text.disabled',
                    border: `${isCurrent ? 2 : 1}px solid ${isActive ? color : '#E5E7EB'}`,
                    opacity: 0,
                    animation: 'stepDotIn 0.4s ease-out forwards',
                    animationDelay: `${i * 0.08}s`,
                    '@keyframes stepDotIn': {
                      from: { opacity: 0, transform: 'scale(0.6)' },
                      to:   { opacity: 1, transform: 'scale(1)' },
                    },
                  }}
                >
                  <Icon sx={{ fontSize: 16 }} />
                </Box>
                <Typography
                  variant="caption"
                  sx={{
                    mt: 0.5, fontSize: 10.5,
                    fontWeight: isCurrent ? 600 : 400,
                    color: isActive ? 'text.primary' : 'text.disabled',
                    textAlign: 'center',
                  }}
                >
                  {s.label}
                </Typography>
              </Stack>
            );
          })}
        </Stack>
      </Box>
    </Box>
  );
}
