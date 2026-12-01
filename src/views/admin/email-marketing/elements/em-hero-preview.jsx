// src/views/admin/email-marketing/elements/em-hero-preview.jsx
// React component thay cho emHeroSvg data URI — dễ render, dễ chỉnh.
// Dùng ở: mini card picker · hero picker (chọn style) · hero trong email preview.
// `emHeroSvg` string version vẫn giữ cho `em-build-html.js` (HTML export email).

import Box from '@mui/material/Box';

import { Iconify } from 'src/components/iconify';

// Map hero key → preset: gradient, icon Iconify, màu chữ brand chip (ink).
const PRESETS = {
    welcome:     { a: '#FBF3E0', b: '#F5EDD6', ink: '#1A3C5A', icon: 'solar:gift-linear',                  iconColor: '#1A3C5A', sparkle: '#C9A961' },
    diamond:     { a: '#EEF3F8', b: '#C8D4E0', ink: '#1A3C5A', icon: 'solar:diamond-linear',               iconColor: '#1A3C5A', sparkle: '#1A3C5A' },
    gold:        { a: '#FBF3E0', b: '#D4AF37', ink: '#1A1A1A', icon: 'solar:crown-linear',                 iconColor: '#1A1A1A', sparkle: '#ffffff' },
    pearl:       { a: '#FBEAE2', b: '#F5E6D6', ink: '#1A3C5A', icon: 'solar:leaf-linear',                  iconColor: '#C9A961', sparkle: '#C9A961' },
    sapphire:    { a: '#1A3C5A', b: '#2B5878', ink: '#F5F5F2', icon: 'solar:diamond-linear',               iconColor: '#6BA6CC', sparkle: '#ffffff' },
    ruby:        { a: '#9B2C4C', b: '#C73E5F', ink: '#FBF3E0', icon: 'solar:heart-linear',                 iconColor: '#ffffff', sparkle: '#ffffff' },
    jade:        { a: '#E8F0EC', b: '#A8C5B5', ink: '#1A3C5A', icon: 'solar:flower-linear',                iconColor: '#2D5F3F', sparkle: '#2D5F3F' },
    tet:         { a: '#B8294C', b: '#9B2C4C', ink: '#FBF3E0', icon: 'solar:letter-linear',                iconColor: '#C9A961', sparkle: '#C9A961' },
    wedding:     { a: '#FBEAE2', b: '#D4A373', ink: '#1A3C5A', icon: 'solar:hearts-linear',                iconColor: '#9B2C4C', sparkle: '#C9A961' },
    valentine:   { a: '#FEE8EE', b: '#C73E5F', ink: '#1A1A1A', icon: 'solar:heart-angle-linear',            iconColor: '#E63E70', sparkle: '#ffffff' },
    anniversary: { a: '#FBF3E0', b: '#C9A961', ink: '#1A3C5A', icon: 'solar:confetti-linear',               iconColor: '#1A3C5A', sparkle: '#9B2C4C' },
    care:        { a: '#F5F5F2', b: '#E8F0EC', ink: '#1A3C5A', icon: 'solar:magic-stick-3-linear',          iconColor: '#C9A961', sparkle: '#C9A961' },
    // Legacy zibu keys mapped sang jewelry context.
    event:       { a: '#1A3C5A', b: '#2B5878', ink: '#F5F5F2', icon: 'solar:calendar-mark-linear',          iconColor: '#C9A961', sparkle: '#ffffff' },
    sale:        { a: '#B8294C', b: '#C73E5F', ink: '#FBF3E0', icon: 'solar:tag-price-linear',               iconColor: '#ffffff', sparkle: '#C9A961' },
    growth:      { a: '#E8F0EC', b: '#A8C5B5', ink: '#1A3C5A', icon: 'solar:graph-up-linear',               iconColor: '#2D5F3F', sparkle: '#2D5F3F' },
    guide:       { a: '#F5F5F2', b: '#E8F0EC', ink: '#1A3C5A', icon: 'solar:book-bookmark-linear',          iconColor: '#C9A961', sparkle: '#C9A961' },
    koc:         { a: '#FBF3E0', b: '#F5E6D6', ink: '#1A3C5A', icon: 'solar:megaphone-linear',               iconColor: '#C9A961', sparkle: '#C9A961' },
};

const NEWS_PRESETS = {
    news1:       { a: '#FBF3E0', b: '#F5EDD6', icon: 'solar:star-linear',          iconColor: '#C9A961' },
    news2:       { a: '#E8F0EC', b: '#A8C5B5', icon: 'solar:flower-linear',        iconColor: '#2D5F3F' },
    news3:       { a: '#FBEAE2', b: '#D4A373', icon: 'solar:gift-linear',          iconColor: '#9B2C4C' },
    akoya:       { a: '#FBEAE2', b: '#F5E6D6', icon: 'solar:leaf-linear',          iconColor: '#C9A961' },
    tahitian:    { a: '#1A3C5A', b: '#2B2B3F', icon: 'solar:leaf-linear',          iconColor: '#88A592' },
    'south-sea': { a: '#F5F5F2', b: '#E6E6DF', icon: 'solar:leaf-linear',          iconColor: '#C9A961' },
    pearl:       { a: '#FBEAE2', b: '#F5E6D6', icon: 'solar:leaf-linear',          iconColor: '#C9A961' },
    gold:        { a: '#FBF3E0', b: '#D4AF37', icon: 'solar:crown-linear',         iconColor: '#1A1A1A' },
    diamond:     { a: '#EEF3F8', b: '#C8D4E0', icon: 'solar:diamond-linear',       iconColor: '#1A3C5A' },
    collections: { a: '#FBF3E0', b: '#C9A961', icon: 'solar:stars-linear',         iconColor: '#1A3C5A' },
    million:     { a: '#FBF3E0', b: '#C9A961', icon: 'solar:confetti-linear',      iconColor: '#1A3C5A' },
    tet:         { a: '#B8294C', b: '#9B2C4C', icon: 'solar:letter-linear',        iconColor: '#C9A961' },
};

/**
 * HeroPreview — React render hero jewelry style.
 *
 * @param {string}  heroKey        Preset key (xem PRESETS). Mặc định 'welcome'.
 * @param {string}  accent         Accent color override (brand chip underline). Mặc định '#C9A961'.
 * @param {number|string} size     Base font-size cho icon scaling (optional).
 * @param {boolean} compact        Bỏ brand chip + sparkle phụ (dùng cho mini card).
 * @param {object}  sx             Override sx cho container.
 */
export function HeroPreview({ heroKey = 'welcome', accent = '#C9A961', compact = false, sx }) {
    const p = PRESETS[heroKey] || PRESETS.welcome;
    const bg = `linear-gradient(135deg, ${p.a} 0%, ${p.b} 100%)`;

    return (
        <Box
            sx={{
                position: 'relative',
                width: '100%',
                aspectRatio: '600 / 260',
                background: bg,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                ...sx,
            }}
        >
            {/* Halo trắng mờ bọc icon */}
            <Box
                sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '45%',
                    aspectRatio: '1',
                    borderRadius: '50%',
                    bgcolor: 'rgba(255, 255, 255, 0.35)',
                    filter: 'blur(1px)',
                }}
            />

            {/* Icon trung tâm */}
            <Iconify
                icon={p.icon}
                sx={{
                    position: 'relative',
                    width: compact ? '38%' : '34%',
                    height: compact ? '38%' : '34%',
                    color: p.iconColor,
                    filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1))',
                }}
            />

            {/* Sparkle 4 góc — chỉ hiện khi không compact */}
            {!compact && (
                <>
                    <Iconify icon="solar:stars-linear" sx={{ position: 'absolute', top: '15%', left: '10%',  width: '8%', height: '8%', color: p.sparkle, opacity: 0.85 }} />
                    <Iconify icon="solar:stars-linear" sx={{ position: 'absolute', top: '15%', right: '10%', width: '6%', height: '6%', color: p.sparkle, opacity: 0.7 }} />
                    <Iconify icon="solar:stars-linear" sx={{ position: 'absolute', bottom: '18%', left: '12%',  width: '6%', height: '6%', color: p.sparkle, opacity: 0.7 }} />
                    <Iconify icon="solar:stars-linear" sx={{ position: 'absolute', bottom: '18%', right: '12%', width: '8%', height: '8%', color: p.sparkle, opacity: 0.85 }} />
                </>
            )}

            {/* Accent line trên */}
            {!compact && (
                <Box sx={{
                    position: 'absolute',
                    top: '7%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '24%',
                    height: 3,
                    borderRadius: 1,
                    bgcolor: accent,
                    opacity: 0.85,
                }} />
            )}

            {/* Brand chip PNJ */}
            {!compact && (
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: '8%',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        px: 1.5, py: 0.25,
                        borderRadius: 1.5,
                        bgcolor: p.ink,
                        opacity: 0.92,
                        fontFamily: 'Georgia, "Times New Roman", serif',
                        fontWeight: 700,
                        fontSize: 11,
                        letterSpacing: '0.25em',
                        color: p.a,
                    }}
                >
                    PNJ
                </Box>
            )}
        </Box>
    );
}

/**
 * NewsPreview — React render ô preview nhỏ cho news card.
 * Ratio 7:4 (280×160).
 */
export function NewsPreview({ newsKey = 'news1', accent = '#C9A961', sx }) {
    const p = NEWS_PRESETS[newsKey] || NEWS_PRESETS.news1;
    const bg = `linear-gradient(135deg, ${p.a} 0%, ${p.b} 100%)`;
    return (
        <Box
            sx={{
                position: 'relative',
                width: '100%',
                aspectRatio: '7 / 4',
                background: bg,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                ...sx,
            }}
        >
            <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '50%', aspectRatio: '1', borderRadius: '50%', bgcolor: 'rgba(255, 255, 255, 0.45)' }} />
            <Iconify icon={p.icon} sx={{ position: 'relative', width: '40%', height: '40%', color: p.iconColor }} />
            <Box sx={{ position: 'absolute', bottom: '12%', left: '50%', transform: 'translateX(-50%)', width: '28%', height: 3, borderRadius: 1, bgcolor: accent, opacity: 0.9 }} />
        </Box>
    );
}
