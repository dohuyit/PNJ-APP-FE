'use client';

import { useState, useMemo } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { useGetEmailTemplates } from 'src/actions/admin/email-marketing';

import { Iconify } from 'src/components/iconify';

import { EM_SOURCE_META, EM_TPL_CAT_OPTIONS, EM_TPL_CATS } from '../constants';
import { EmChipFilter } from '../elements/em-chip-filter';
import { EmConfirmDialog } from '../elements/em-confirm-dialog';

const PNJ_GOLD = '#C9A961';
const PNJ_BLUE = '#1A3C5A';

const DEFAULT_TPL_IDS = new Set([
    'welcome', 'finish', 'upgrade', 'promo', 'newsletter', 'event', 'koc', 'blank',
    'valentine', 'womens_day', 'mothers_day', 'gold_day', 'diamond_launch', 'pearl_collection',
    'jade_collection', 'vip_upgrade', 'gia_certificate', 'installment', 'buyback',
    'new_store', 'anniversary', 'year_end', 'wedding_couple', 'blackfriday',
]);

const CAT_ICON = {
    welcome: 'solar:confetti-linear',
    remind:  'solar:bell-linear',
    sales:   'solar:tag-price-linear',
    news:    'solar:document-text-linear',
    event:   'solar:calendar-linear',
    guide:   'solar:book-linear',
    blank:   'solar:document-add-linear',
    html:    'solar:code-linear',
};

// Nền hero cho preview. Lấy template.design.bg key — map sang gradient style storefront PNJ (gold/blue/burgundy).
const BG_GRADIENT = {
    blush: 'linear-gradient(135deg,#FBF5E6 0%,#F3E7C5 100%)',
    mist:  'linear-gradient(135deg,#EAF0F6 0%,#D6E0EB 100%)',
    ice:   'linear-gradient(135deg,#F2EFE4 0%,#E1D7B8 100%)',
    ink:   'linear-gradient(135deg,#1A3C5A 0%,#0E2538 100%)',
    brand: 'linear-gradient(135deg,#B8294C 0%,#7A1A33 100%)',
    dots:  'linear-gradient(135deg,#FAF6EC 0%,#EDE2C3 100%)',
    grid:  'linear-gradient(135deg,#EEF2F6 0%,#DAE2EB 100%)',
    white: 'linear-gradient(135deg,#F7F3E8 0%,#E8DCB8 100%)',
};

function bgGradientFor(design) {
    return BG_GRADIENT[design?.bg] || BG_GRADIENT.blush;
}

function accentFor(design) {
    return design?.accent || PNJ_GOLD;
}

function TemplateCard({ tpl, onUse, onEditHtml, onDelete }) {
    const cat = tpl.cat || tpl.category || '';
    const accent = accentFor(tpl.design);
    const isDarkHero = tpl.design?.bg === 'ink' || tpl.design?.bg === 'brand';
    const srcLabel = EM_SOURCE_META[tpl.seg?.src]?.label || 'Không gắn tệp';
    const catLabel = EM_TPL_CATS[cat] || 'Mẫu';
    const canDelete = !DEFAULT_TPL_IDS.has(tpl.id);
    const isHtml = cat === 'html';

    return (
        <Card
            sx={{
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: 'none',
                overflow: 'hidden',
                transition: 'transform .18s ease, box-shadow .18s ease, border-color .18s ease',
                '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: `0 6px 20px ${accent}22`,
                    borderColor: `${accent}66`,
                },
            }}
        >
            <Box
                sx={{
                    position: 'relative',
                    aspectRatio: '16 / 9',
                    background: bgGradientFor(tpl.design),
                    display: 'grid',
                    placeItems: 'center',
                }}
            >
                <Box
                    sx={{
                        width: 56,
                        height: 56,
                        borderRadius: 2,
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: isDarkHero ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.78)',
                        border: '1px solid',
                        borderColor: isDarkHero ? 'rgba(255,255,255,0.25)' : `${accent}55`,
                        color: isDarkHero ? '#fff' : accent,
                        backdropFilter: 'blur(4px)',
                    }}
                >
                    <Iconify icon={CAT_ICON[cat] || 'solar:letter-linear'} width={28} />
                </Box>
                <Box
                    sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        px: '8px',
                        py: '3px',
                        borderRadius: '999px',
                        bgcolor: 'rgba(17,24,39,0.72)',
                        color: '#fff',
                        fontSize: 10.5,
                        fontWeight: 600,
                        letterSpacing: 0.2,
                    }}
                >
                    {catLabel}
                </Box>
            </Box>

            <Stack sx={{ p: '12px', gap: '4px', flex: 1 }}>
                <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: 'text.primary', lineHeight: 1.3 }}>
                    {tpl.name}
                </Typography>
                <Typography
                    sx={{
                        fontSize: 11.5,
                        color: 'text.secondary',
                        fontStyle: tpl.subject ? 'normal' : 'italic',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {tpl.subject || 'Chưa có tiêu đề'}
                </Typography>
                {tpl.desc && (
                    <Typography
                        sx={{
                            fontSize: 11,
                            color: 'text.disabled',
                            lineHeight: 1.45,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                        }}
                    >
                        {tpl.desc}
                    </Typography>
                )}
                <Box
                    sx={{
                        alignSelf: 'flex-start',
                        mt: '6px',
                        px: '8px',
                        py: '2px',
                        borderRadius: '999px',
                        fontSize: 10.5,
                        fontWeight: 600,
                        color: 'grey.700',
                        bgcolor: 'grey.100',
                    }}
                >
                    {srcLabel}
                </Box>

                <Stack
                    direction="row"
                    alignItems="center"
                    spacing={0.5}
                    sx={{ mt: 'auto', pt: '10px' }}
                >
                    <Button
                        size="small"
                        variant="contained"
                        onClick={() => onUse?.(tpl)}
                        sx={{
                            bgcolor: PNJ_BLUE,
                            color: '#fff',
                            fontSize: 12,
                            fontWeight: 600,
                            boxShadow: 'none',
                            textTransform: 'none',
                            '&:hover': { bgcolor: '#15314A', boxShadow: 'none' },
                        }}
                    >
                        Dùng mẫu này
                    </Button>
                    <Box sx={{ flex: 1 }} />
                    {isHtml && (
                        <IconButton
                            size="small"
                            onClick={() => onEditHtml?.(tpl)}
                            title="Sửa HTML"
                            sx={{ color: 'grey.700', '&:hover': { color: PNJ_BLUE, bgcolor: `${PNJ_BLUE}0F` } }}
                        >
                            <Iconify icon="solar:pen-linear" width={16} />
                        </IconButton>
                    )}
                    {canDelete && (
                        <IconButton
                            size="small"
                            onClick={() => onDelete?.(tpl)}
                            title="Xoá mẫu"
                            sx={{ color: 'grey.600', '&:hover': { color: 'error.main', bgcolor: 'error.lighter' } }}
                        >
                            <Iconify icon="solar:trash-bin-trash-linear" width={16} />
                        </IconButton>
                    )}
                </Stack>
            </Stack>
        </Card>
    );
}

export function EmTemplatesTab({ onUse, onEditHtml, onCreateHtml, onDelete }) {
    const [cat, setCat] = useState('');
    const [confirmDel, setConfirmDel] = useState(null);

    const templatesSWR = useGetEmailTemplates();
    const items = templatesSWR.items;
    const loading = templatesSWR.loading;

    const filtered = useMemo(() => {
        if (!cat) return items;
        return items.filter((t) => (t.cat || t.category) === cat);
    }, [items, cat]);

    return (
        <Card sx={{ borderRadius: 0, boxShadow: 'none', bgcolor: 'background.paper' }}>
            <Box
                sx={{
                    display: 'flex',
                    gap: 1.5,
                    alignItems: { xs: 'stretch', md: 'flex-end' },
                    flexDirection: { xs: 'column', md: 'row' },
                    px: { xs: 2, md: '28px' },
                    py: '18px',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <Stack spacing={0.5} sx={{ flex: 1 }}>
                    <Typography sx={{ fontSize: 18, fontWeight: 700, color: 'text.primary', letterSpacing: -0.2 }}>
                        Thư viện mẫu email
                    </Typography>
                    <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>
                        {`${items.length} mẫu sẵn sàng · PNJ Storefront`}
                    </Typography>
                </Stack>
                <Button
                    size="small"
                    variant="outlined"
                    onClick={onCreateHtml}
                    startIcon={<Iconify icon="solar:code-linear" width={16} />}
                    sx={{
                        alignSelf: { xs: 'flex-start', md: 'auto' },
                        borderColor: PNJ_GOLD,
                        color: PNJ_BLUE,
                        textTransform: 'none',
                        fontWeight: 600,
                        '&:hover': { borderColor: PNJ_GOLD, bgcolor: `${PNJ_GOLD}14` },
                    }}
                >
                    Tạo HTML mới
                </Button>
            </Box>

            <Box
                sx={{
                    px: { xs: 2, md: '28px' },
                    py: '12px',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <EmChipFilter options={EM_TPL_CAT_OPTIONS} value={cat} onChange={setCat} />
            </Box>

            <Box
                sx={{
                    px: { xs: 2, md: '28px' },
                    py: '20px',
                    display: 'grid',
                    gap: '16px',
                    gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, 1fr)',
                        md: 'repeat(3, 1fr)',
                        lg: 'repeat(4, 1fr)',
                    },
                }}
            >
                {loading && Array.from({ length: 8 }).map((_, i) => (
                    <Card key={`sk-${i}`} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider', boxShadow: 'none', overflow: 'hidden' }}>
                        <Skeleton variant="rectangular" sx={{ aspectRatio: '16 / 9' }} />
                        <Stack sx={{ p: '12px', gap: '6px' }}>
                            <Skeleton variant="text" width="80%" height={18} />
                            <Skeleton variant="text" width="60%" height={14} />
                            <Skeleton variant="text" width="90%" height={12} />
                            <Skeleton variant="rectangular" width={110} height={28} sx={{ mt: 1, borderRadius: 1 }} />
                        </Stack>
                    </Card>
                ))}
                {!loading && filtered.map((tpl) => (
                    <TemplateCard
                        key={tpl.id}
                        tpl={tpl}
                        onUse={onUse}
                        onEditHtml={onEditHtml}
                        onDelete={(t) => setConfirmDel(t)}
                    />
                ))}
            </Box>

            {!loading && filtered.length === 0 && (
                <Stack alignItems="center" spacing={1} sx={{ py: '48px', color: 'text.disabled' }}>
                    <Iconify icon="solar:document-add-linear" width={36} />
                    <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                        Không có mẫu nào khớp bộ lọc
                    </Typography>
                </Stack>
            )}

            <EmConfirmDialog
                open={!!confirmDel}
                title="Xoá mẫu email này?"
                tone="error"
                ok="Xoá mẫu"
                onCancel={() => setConfirmDel(null)}
                onConfirm={() => { const t = confirmDel; setConfirmDel(null); if (t) onDelete?.(t); }}
            >
                Mẫu <b>{confirmDel?.name}</b> sẽ bị xoá vĩnh viễn. Các chiến dịch đã dùng mẫu này vẫn giữ nội dung đã gửi.
            </EmConfirmDialog>
        </Card>
    );
}
