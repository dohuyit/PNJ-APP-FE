'use client';

import { forwardRef } from 'react';

import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

import { Iconify } from 'src/components/iconify';

export const SearchInput = forwardRef(function SearchInput(
    {
        value = '',
        onChange,
        placeholder = 'Tìm kiếm...',
        width,
        clearable = true,
        sx,
        ...other
    },
    ref
) {
    return (
        <TextField
            ref={ref}
            size="small"
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder={placeholder}
            sx={[
                {
                    width: width ?? { xs: '100%', md: 320 },
                    '& .MuiOutlinedInput-root': {
                        height: 34,
                        borderRadius: 1,
                        bgcolor: 'background.paper',
                        fontSize: 12.5,
                        pl: 1.25,
                        pr: value && clearable ? 0.5 : 1.25,
                    },
                    '& .MuiOutlinedInput-input': {
                        py: 0,
                        px: 0,
                        height: 34,
                        '&::placeholder': { fontSize: 12.5, opacity: 1 },
                    },
                },
                ...(Array.isArray(sx) ? sx : [sx]),
            ]}
            slotProps={{
                input: {
                    startAdornment: (
                        <InputAdornment position="start" sx={{ ml: 0, mr: 0.75 }}>
                            <Iconify
                                icon="eva:search-fill"
                                width={16}
                                sx={{ color: 'text.disabled' }}
                            />
                        </InputAdornment>
                    ),
                    endAdornment: value && clearable ? (
                        <InputAdornment position="end" sx={{ mr: 0 }}>
                            <IconButton
                                size="small"
                                onClick={() => onChange?.('')}
                                sx={{ p: 0.25, color: 'text.disabled' }}
                            >
                                <Iconify icon="eva:close-fill" width={16} />
                            </IconButton>
                        </InputAdornment>
                    ) : null,
                },
            }}
            {...other}
        />
    );
});
