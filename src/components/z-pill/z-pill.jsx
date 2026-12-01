'use client';

import { forwardRef } from 'react';

import Box from '@mui/material/Box';

import { Iconify } from 'src/components/iconify';

const TONE_MAP = {
    green: { bg: '#D3FCD2', fg: '#118D57' },
    red:   { bg: '#FFE9D5', fg: '#B71D18' },
    amber: { bg: '#FFF5CC', fg: '#B76E00' },
    blue:  { bg: '#D6E4FF', fg: '#1d4ed8' },
    grey:  { bg: '#F4F6F8', fg: '#454F5B' },
    brand: { bg: '#DBF6E9', fg: '#007867' },
    pink:  { bg: '#FCE4EC', fg: '#C2255C' },
};

export const ZPill = forwardRef(function ZPill(
    { tone = 'grey', icon, startIcon, endIcon, children, sx, ...other },
    ref
) {
    const { bg, fg } = TONE_MAP[tone] || TONE_MAP.grey;
    const lead = startIcon || icon;

    return (
        <Box
            ref={ref}
            component="span"
            sx={[
                {
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    px: 1,
                    py: '2px',
                    borderRadius: '10px',
                    fontSize: 11.5,
                    fontWeight: 600,
                    lineHeight: 1.35,
                    whiteSpace: 'nowrap',
                    bgcolor: bg,
                    color: fg,
                },
                ...(Array.isArray(sx) ? sx : [sx]),
            ]}
            {...other}
        >
            {lead && (typeof lead === 'string' ? <Iconify icon={lead} width={13} /> : lead)}
            {children}
            {endIcon && (typeof endIcon === 'string' ? <Iconify icon={endIcon} width={13} /> : endIcon)}
        </Box>
    );
});
