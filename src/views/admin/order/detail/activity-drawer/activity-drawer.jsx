// src/views/admin/order/detail/activity-drawer/activity-drawer.jsx
// ActivityPanel — nhật ký (status timeline + ghi chú nội bộ) dùng làm 1 tab trong drawer detail.

'use client';

import { useState } from 'react';

import { timelineItemClasses } from '@mui/lab/TimelineItem';
import {
  Box, Tab, Tabs, Paper, Stack, Button, TextField, Typography,
} from '@mui/material';
import {
  Timeline, TimelineDot, TimelineItem, TimelineContent,
  TimelineSeparator, TimelineConnector,
} from '@mui/lab';

import { fToNow, fDateTime } from 'src/utils/format-time';

import { STAGES } from '../pipeline-stepper';

export function ActivityPanel({ order }) {
  const [tab, setTab] = useState('status');
  const [notes, setNotes] = useState([]);
  const [draft, setDraft] = useState('');
  const history = order?.status_history ?? [];

  const send = () => {
    if (!draft.trim()) return;
    setNotes((ns) => [...ns, { by: 'me', text: draft.trim(), at: new Date().toISOString() }]);
    setDraft('');
  };

  return (
    <Paper variant="outlined" sx={{ borderRadius: 1, overflow: 'hidden' }}>
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{ px: 1, borderBottom: 1, borderColor: 'divider', minHeight: 40 }}
      >
        <Tab value="status" label={`Trạng thái (${history.length})`} sx={{ minHeight: 40, textTransform: 'none', fontSize: 13 }} />
        <Tab value="notes"  label={`Ghi chú nội bộ (${notes.length})`} sx={{ minHeight: 40, textTransform: 'none', fontSize: 13 }} />
      </Tabs>

      <Box sx={{ p: 2 }}>
        {tab === 'status' && (
          history.length === 0 ? (
            <Typography variant="caption" color="text.disabled">Chưa có sự kiện trạng thái.</Typography>
          ) : (
            <Timeline
              sx={{
                m: 0, p: 0,
                [`& .${timelineItemClasses.root}:before`]: { flex: 0, padding: 0 },
              }}
            >
              {history.slice().reverse().map((ev, k, arr) => {
                const stage = STAGES.find((s) => s.id === ev.status);
                const isLast = k === arr.length - 1;
                const StageIcon = stage?.Icon;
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
                      <TimelineDot variant="outlined" sx={{ borderColor: stage?.color ?? 'grey.400', color: stage?.color ?? 'grey.600', m: 0 }}>
                        {StageIcon && <StageIcon sx={{ fontSize: 14 }} />}
                      </TimelineDot>
                      {!isLast && <TimelineConnector />}
                    </TimelineSeparator>
                    <TimelineContent sx={{ py: 0.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{ev.label ?? stage?.label ?? ev.status}</Typography>
                      <Typography variant="caption" color="text.disabled">
                        {fToNow(ev.at)} · {fDateTime(ev.at)} · {ev.actor}
                      </Typography>
                    </TimelineContent>
                  </TimelineItem>
                );
              })}
            </Timeline>
          )
        )}

        {tab === 'notes' && (
          <Stack spacing={1.5}>
            {notes.length === 0 ? (
              <Typography variant="caption" color="text.disabled">Chưa có ghi chú nội bộ. Nhập dưới đây để thêm.</Typography>
            ) : (
              <Stack spacing={1}>
                {notes.map((n, k) => (
                  <Paper key={k} variant="outlined" sx={{ p: 1.25, borderRadius: 1, bgcolor: 'grey.50' }}>
                    <Typography variant="body2">{n.text}</Typography>
                    <Typography variant="caption" color="text.disabled">{fToNow(n.at)}</Typography>
                  </Paper>
                ))}
              </Stack>
            )}

            <Stack direction="row" spacing={1}>
              <TextField
                size="small" fullWidth multiline maxRows={4}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder="Ghi chú nội bộ · Enter để gửi, Shift+Enter xuống dòng"
              />
              <Button variant="contained" onClick={send} disabled={!draft.trim()}>Gửi</Button>
            </Stack>
          </Stack>
        )}
      </Box>
    </Paper>
  );
}
