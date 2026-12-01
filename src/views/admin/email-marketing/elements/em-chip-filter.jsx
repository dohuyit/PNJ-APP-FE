import { useRef, useState, useEffect } from 'react';

import Box from '@mui/material/Box';

import { Iconify } from 'src/components/iconify';

function Chevron({ side, disabled, onClick }) {
    return (
        <Box
            component="button"
            type="button"
            aria-label={side === 'left' ? 'Cuộn trái' : 'Cuộn phải'}
            onClick={onClick}
            disabled={disabled}
            sx={{
                flexShrink: 0,
                width: 28, height: 28,
                border: 0,
                borderRadius: '8px',
                bgcolor: 'transparent',
                color: disabled ? 'text.disabled' : 'grey.700',
                cursor: disabled ? 'default' : 'pointer',
                display: 'grid', placeItems: 'center',
                p: 0,
                opacity: disabled ? 0.4 : 1,
                transition: 'color .12s, background-color .12s, opacity .12s',
                '&:hover': disabled ? {} : { color: 'text.primary', bgcolor: 'grey.100' },
            }}
        >
            <Iconify icon={side === 'left' ? 'eva:chevron-left-fill' : 'eva:chevron-right-fill'} width={18} />
        </Box>
    );
}

export function EmChipFilter({ options, value, counts, onChange }) {
    const scrollRef = useRef(null);
    const [canL, setCanL] = useState(false);
    const [canR, setCanR] = useState(false);
    const [overflow, setOverflow] = useState(false);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return undefined;
        const update = () => {
            const over = el.scrollWidth > el.clientWidth + 1;
            setOverflow(over);
            setCanL(el.scrollLeft > 2);
            setCanR(over && el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
        };
        update();
        el.addEventListener('scroll', update, { passive: true });
        const ro = new ResizeObserver(update);
        ro.observe(el);
        return () => { el.removeEventListener('scroll', update); ro.disconnect(); };
    }, [options]);

    const scrollBy = (dx) => {
        scrollRef.current?.scrollBy({ left: dx, behavior: 'smooth' });
    };

    return (
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '4px', maxWidth: '100%' }}>
            {overflow && <Chevron side="left" disabled={!canL} onClick={() => scrollBy(-160)} />}
            <Box
                ref={scrollRef}
                role="tablist"
                sx={{
                    display: 'inline-flex',
                    flexWrap: 'nowrap',
                    gap: '2px',
                    p: '3px',
                    bgcolor: 'grey.100',
                    borderRadius: '10px',
                    maxWidth: '100%',
                    overflowX: 'auto',
                    scrollbarWidth: 'none',
                    '&::-webkit-scrollbar': { display: 'none' },
                }}
            >
                {options.map((o) => {
                    const active = String(value) === String(o.value);
                    const n = counts ? counts[o.value] ?? 0 : null;
                    return (
                        <Box
                            key={String(o.value)}
                            component="button"
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => onChange?.(o.value)}
                            sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                border: 0,
                                padding: '6px 12px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontSize: 13,
                                fontWeight: 500,
                                fontFamily: 'inherit',
                                lineHeight: 1,
                                color: active ? 'text.primary' : 'grey.700',
                                bgcolor: active ? 'background.paper' : 'transparent',
                                boxShadow: active ? '0 1px 2px rgba(28,37,46,.08)' : 'none',
                                userSelect: 'none',
                                whiteSpace: 'nowrap',
                                flexShrink: 0,
                                '&:hover': { color: 'text.primary' },
                            }}
                        >
                            <span>{o.label}</span>
                            {n != null && (
                                <Box component="span" sx={{ fontSize: 12.5, color: 'text.disabled', fontVariantNumeric: 'tabular-nums' }}>
                                    {n}
                                </Box>
                            )}
                        </Box>
                    );
                })}
            </Box>
            {overflow && <Chevron side="right" disabled={!canR} onClick={() => scrollBy(160)} />}
        </Box>
    );
}
