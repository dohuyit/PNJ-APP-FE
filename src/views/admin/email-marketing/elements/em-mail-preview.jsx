import Box from '@mui/material/Box';

import { emMerge } from '../utils';
import { EM_BGS } from '../constants';
import { emHeroSvg, emBgPatternCss } from './em-hero-svg';
import { HeroPreview, NewsPreview } from './em-hero-preview';

const EMPTY_FOOTER = {
    company: '', tax: '', address: '', email: '', website: '',
    facebook: '', tiktok: '', youtube: '', zalo: '',
    reasonSignups: '', reasonShops: '',
    hotlines: [], showTax: false, showCopy: false,
};

function emOnAccent(hex) {
    const m = String(hex || '').replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
    if (!m) return '#fff';
    const l = [m[1], m[2], m[3]].map((h) => {
        const v = parseInt(h, 16) / 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return (0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]) > 0.45 ? '#161823' : '#ffffff';
}

function resolveDraft(draft) {
    if (!draft) return {};
    const content = draft.content || {};
    const design = content.design || draft.design || {};
    const heroRaw = design.hero;
    let heroKey = null;
    let heroCustomUrl = null;
    if (heroRaw && typeof heroRaw === 'object') {
        if (heroRaw.type === 'custom') heroCustomUrl = heroRaw.url;
        else heroKey = heroRaw.key;
    } else if (typeof heroRaw === 'string') {
        if (heroRaw === 'custom') heroCustomUrl = design.heroSrc || design.hero_src;
        else heroKey = heroRaw;
    }
    return {
        bg: design.bg || 'white',
        accent: design.accent || '#fe2c55',
        heroKey,
        heroCustomUrl,
        heading: content.heading ?? draft.heading ?? '',
        body: content.body_html ?? draft.body ?? '',
        extras: content.extras ?? draft.extras ?? null,
        ctaText: content.cta?.text ?? draft.cta ?? '',
        ctaUrl: content.cta?.url ?? draft.url ?? '',
        html: content.html ?? draft.html ?? null,
        audience: draft.audience || draft.suggested_audience || null,
    };
}

function StepsBenefits({ ex, accent, onAcc, recipient, ink }) {
    const items = (ex.items || []).filter((i) => i.t);
    if (!items.length) return null;
    return (
        <Box component="table" cellPadding={0} cellSpacing={0} sx={{ width: '100%', borderCollapse: 'collapse', m: '2px 0 18px' }}>
            <tbody>
                {items.map((it, i) => (
                    <tr key={i}>
                        <Box component="td" sx={{ width: 36, p: '6px 0', verticalAlign: 'top' }}>
                            <Box
                                component="span"
                                sx={{
                                    display: 'block', width: 24, height: 24, borderRadius: '12px',
                                    bgcolor: accent, color: onAcc,
                                    font: '700 12px/24px Arial, Helvetica, sans-serif',
                                    textAlign: 'center',
                                }}
                            >
                                {ex.type === 'steps' ? i + 1 : '✓'}
                            </Box>
                        </Box>
                        <Box
                            component="td"
                            sx={{
                                p: '7px 0 6px',
                                verticalAlign: 'top',
                                font: '400 14.5px/1.5 Arial, Helvetica, sans-serif',
                                color: ink,
                            }}
                        >
                            {emMerge(it.t, recipient)}
                        </Box>
                    </tr>
                ))}
            </tbody>
        </Box>
    );
}

function NewsCards({ ex, accent, onAcc, recipient, ink, mobile }) {
    const linkClr = onAcc === '#161823' ? ink : accent;
    const items = (ex.items || []).filter((i) => i.t);
    if (!items.length) return null;
    return (
        <>
            {items.map((it, i) => {
                const img = <NewsPreview newsKey={it.img || 'news1'} accent={accent} />;
                const txt = (
                    <>
                        <Box sx={{ font: '700 15px/1.35 Arial, Helvetica, sans-serif', color: ink, m: '0 0 4px' }}>{emMerge(it.t, recipient)}</Box>
                        <Box sx={{ font: '400 13.5px/1.55 Arial, Helvetica, sans-serif', color: '#6b6d75' }}>{emMerge(it.d, recipient)}</Box>
                        <Box sx={{ mt: '8px', font: '700 13px Arial, Helvetica, sans-serif', color: linkClr }}>Đọc thêm →</Box>
                    </>
                );
                return (
                    <Box
                        key={i}
                        sx={{ m: '0 0 14px', border: '1px solid #e6e7eb', borderRadius: '12px', overflow: 'hidden', bgcolor: '#fff' }}
                    >
                        {mobile ? (
                            <>
                                {img}
                                <Box sx={{ p: '12px 14px 14px' }}>{txt}</Box>
                            </>
                        ) : (
                            <Box component="table" cellPadding={0} cellSpacing={0} sx={{ width: '100%', borderCollapse: 'collapse' }}>
                                <tbody>
                                    <tr>
                                        <Box component="td" sx={{ width: '40%', verticalAlign: 'top', p: 0 }}>{img}</Box>
                                        <Box component="td" sx={{ p: '14px 16px', verticalAlign: 'top' }}>{txt}</Box>
                                    </tr>
                                </tbody>
                            </Box>
                        )}
                    </Box>
                );
            })}
        </>
    );
}

function Coupon({ ex, accent, recipient, ink, mobile }) {
    const code = ex.code || '';
    const note = emMerge(ex.note || '', recipient);
    return (
        <Box
            sx={{
                m: '4px 0 18px',
                p: `16px ${mobile ? 14 : 20}px`,
                border: `2px dashed ${accent}`,
                borderRadius: '12px',
                textAlign: 'center',
                bgcolor: '#fafafb',
            }}
        >
            <Box sx={{ font: '600 12px Arial, Helvetica, sans-serif', color: '#6b6d75', letterSpacing: '.06em' }}>
                MÃ ƯU ĐÃI
            </Box>
            <Box sx={{ font: '800 26px/1.3 "Courier New", monospace', color: ink, letterSpacing: '.08em', m: '6px 0' }}>
                {code}
            </Box>
            {note && (
                <Box sx={{ font: '400 12.5px/1.5 Arial, Helvetica, sans-serif', color: '#6b6d75' }}>{note}</Box>
            )}
        </Box>
    );
}

function EventBlock({ ex, accent, ink, mobile }) {
    const rows = [
        ['Thời gian', ex.date],
        ['Giờ', ex.time],
        ['Hình thức', ex.place],
    ].filter((r) => r[1]);
    if (!rows.length) return null;
    return (
        <Box
            sx={{
                m: '4px 0 18px',
                p: '10px 16px',
                borderLeft: `4px solid ${accent}`,
                borderRadius: '0 10px 10px 0',
                bgcolor: '#f6f7f9',
            }}
        >
            <Box component="table" cellPadding={0} cellSpacing={0} sx={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                    {rows.map(([l, v]) => (
                        <tr key={l}>
                            <Box
                                component="td"
                                sx={{
                                    p: '5px 12px 5px 0',
                                    width: mobile ? 76 : 92,
                                    verticalAlign: 'baseline',
                                    font: '600 12.5px/21px Arial, Helvetica, sans-serif',
                                    color: '#6b6d75',
                                }}
                            >
                                {l}
                            </Box>
                            <Box
                                component="td"
                                sx={{
                                    p: '5px 0',
                                    verticalAlign: 'baseline',
                                    font: '700 14px/21px Arial, Helvetica, sans-serif',
                                    color: ink,
                                }}
                            >
                                {v}
                            </Box>
                        </tr>
                    ))}
                </tbody>
            </Box>
        </Box>
    );
}

function ProductGrid({ ex, accent, recipient, ink, mobile }) {
    const items = (ex.items || []).filter((i) => i.name);
    if (!items.length) return null;
    const cell = (it, i) => (
        <Box
            component="td"
            key={i}
            sx={{
                verticalAlign: 'top',
                width: mobile ? '100%' : `${100 / items.length}%`,
                p: mobile ? '0 0 10px' : `0 ${i < items.length - 1 ? 8 : 0}px 0 ${i > 0 ? 8 : 0}px`,
                display: mobile ? 'block' : 'table-cell',
            }}
        >
            <Box sx={{ position: 'relative', border: '1px solid #ece8dc', borderRadius: '10px', overflow: 'hidden', bgcolor: '#fff' }}>
                <Box sx={{ position: 'relative', width: '100%', aspectRatio: '1 / 1', overflow: 'hidden' }}>
                    <NewsPreview newsKey={it.imgKey || 'diamond'} accent={accent} sx={{ aspectRatio: '1 / 1' }} />
                    {it.badge && (
                        <Box
                            sx={{
                                position: 'absolute', top: 8, right: 8,
                                bgcolor: it.badge === 'Bán chạy' ? '#B8294C' : accent,
                                color: '#fff',
                                font: '700 10.5px/1 Arial, Helvetica, sans-serif',
                                letterSpacing: '.04em',
                                padding: '5px 8px',
                                borderRadius: '6px',
                            }}
                        >
                            {it.badge}
                        </Box>
                    )}
                </Box>
                <Box sx={{ p: '10px 12px 12px' }}>
                    <Box sx={{ font: '700 14px/1.35 Arial, Helvetica, sans-serif', color: ink, m: '0 0 4px' }}>{emMerge(it.name, recipient)}</Box>
                    <Box sx={{ font: '700 15px/1.3 Arial, Helvetica, sans-serif', color: accent }}>{it.price}</Box>
                </Box>
            </Box>
        </Box>
    );
    return (
        <Box component="table" cellPadding={0} cellSpacing={0} sx={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, m: '4px 0 18px' }}>
            <tbody>
                {mobile ? items.map((it, i) => <tr key={i}>{cell(it, i)}</tr>) : <tr>{items.map(cell)}</tr>}
            </tbody>
        </Box>
    );
}

function Testimonial({ ex, accent, recipient, ink }) {
    const quote = emMerge(ex.quote || '', recipient);
    const rating = Math.max(0, Math.min(5, Number(ex.rating) || 0));
    return (
        <Box
            sx={{
                position: 'relative',
                m: '4px 0 18px',
                p: '16px',
                bgcolor: '#FBF7EC',
                borderLeft: `4px solid ${accent}`,
                borderRadius: '8px',
            }}
        >
            <Box sx={{ position: 'absolute', top: -4, left: 10, font: '700 32px/1 Georgia, "Times New Roman", serif', color: accent }}>«</Box>
            <Box sx={{ pl: '26px', font: 'italic 400 15px/1.55 Georgia, "Times New Roman", serif', color: ink, m: '0 0 10px' }}>{quote}</Box>
            {rating > 0 && (
                <Box sx={{ pl: '26px', font: '400 14px/1 Arial, Helvetica, sans-serif', color: accent, letterSpacing: '.08em', m: '0 0 6px' }}>
                    {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
                </Box>
            )}
            {ex.author && (
                <Box sx={{ pl: '26px', font: '700 13px/1.4 Arial, Helvetica, sans-serif', color: ink }}>{emMerge(ex.author, recipient)}</Box>
            )}
            {ex.role && (
                <Box sx={{ pl: '26px', font: '400 11.5px/1.4 Arial, Helvetica, sans-serif', color: '#6b6d75' }}>{emMerge(ex.role, recipient)}</Box>
            )}
        </Box>
    );
}

function Stats({ ex, accent, mobile }) {
    const items = (ex.items || []).filter((i) => i.value || i.label);
    if (!items.length) return null;
    return (
        <Box
            sx={{
                m: '4px 0 18px',
                p: '20px',
                bgcolor: '#fff',
                border: '1px solid #ece8dc',
                borderRadius: '10px',
            }}
        >
            <Box component="table" cellPadding={0} cellSpacing={0} sx={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                    {mobile ? items.map((it, i) => (
                        <tr key={i}>
                            <Box component="td" sx={{ p: '10px 0', textAlign: 'center', borderBottom: i < items.length - 1 ? '1px solid #e8e8e8' : 'none' }}>
                                <Box sx={{ font: '700 32px/1.1 Georgia, "Times New Roman", serif', color: accent, m: '0 0 4px' }}>{it.value}</Box>
                                <Box sx={{ font: '400 11px/1.4 Arial, Helvetica, sans-serif', color: '#6b6d75', textTransform: 'uppercase', letterSpacing: '.1em' }}>{it.label}</Box>
                            </Box>
                        </tr>
                    )) : (
                        <tr>
                            {items.map((it, i) => (
                                <Box
                                    component="td"
                                    key={i}
                                    sx={{
                                        p: '0 12px',
                                        textAlign: 'center',
                                        verticalAlign: 'middle',
                                        width: `${100 / items.length}%`,
                                        borderRight: i < items.length - 1 ? '1px solid #e8e8e8' : 'none',
                                    }}
                                >
                                    <Box sx={{ font: '700 32px/1.1 Georgia, "Times New Roman", serif', color: accent, m: '0 0 6px' }}>{it.value}</Box>
                                    <Box sx={{ font: '400 11px/1.4 Arial, Helvetica, sans-serif', color: '#6b6d75', textTransform: 'uppercase', letterSpacing: '.1em' }}>{it.label}</Box>
                                </Box>
                            ))}
                        </tr>
                    )}
                </tbody>
            </Box>
        </Box>
    );
}

function ExtrasBlock({ ex, accent, onAcc, recipient, ink, mobile }) {
    if (!ex) return null;
    if (ex.type === 'steps' || ex.type === 'benefits') return <StepsBenefits ex={ex} accent={accent} onAcc={onAcc} recipient={recipient} ink={ink} />;
    if (ex.type === 'news')   return <NewsCards ex={ex} accent={accent} onAcc={onAcc} recipient={recipient} ink={ink} mobile={mobile} />;
    if (ex.type === 'coupon') return <Coupon ex={ex} accent={accent} recipient={recipient} ink={ink} mobile={mobile} />;
    if (ex.type === 'event')  return <EventBlock ex={ex} accent={accent} ink={ink} mobile={mobile} />;
    if (ex.type === 'product_grid') return <ProductGrid ex={ex} accent={accent} recipient={recipient} ink={ink} mobile={mobile} />;
    if (ex.type === 'testimonial')  return <Testimonial ex={ex} accent={accent} recipient={recipient} ink={ink} />;
    if (ex.type === 'stats')        return <Stats ex={ex} accent={accent} mobile={mobile} />;
    return null;
}

export function EmMailPreview({ draft, recipient = {}, footer = EMPTY_FOOTER, mobile = false }) {
    const d = resolveDraft(draft);
    const bg = EM_BGS.find((b) => b.key === d.bg) || EM_BGS[0];
    const bgCss = emBgPatternCss(d.bg) || bg.css;
    const hero = d.heroKey;
    const heroSrc = d.heroCustomUrl;
    const accent = d.accent || '#fe2c55';
    const onAcc = emOnAccent(accent);
    const ink = '#161823';
    const P = mobile ? 18 : 28;
    const canvasPad = mobile ? '16px 12px' : '28px 24px';
    const innerPadTop = mobile ? 20 : 26;
    const innerPadBot = mobile ? 18 : 22;
    const linkClr = onAcc === '#161823' ? ink : accent;

    const heading = emMerge(d.heading || '', recipient);
    const body = emMerge(d.body || '', recipient);
    const cta = (d.ctaText || '').trim();
    const src = d.audience?.source === 'shops' ? 'shops' : 'signups';
    const reason = src === 'shops' ? footer.reasonShops : footer.reasonSignups;

    const rawHtml = d.html;
    const useRawHtml = !!rawHtml && !heading && !body && !d.extras && !cta;

    return (
        <Box sx={{ background: bgCss, padding: canvasPad }}>
            <Box
                sx={{
                    maxWidth: 600,
                    mx: 'auto',
                    bgcolor: '#ffffff',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    fontFamily: 'Arial, Helvetica, sans-serif',
                    color: ink,
                    boxShadow: '0 1px 3px rgba(22,24,35,.06)',
                }}
            >
                <Box sx={{ padding: `18px ${P}px 16px`, borderBottom: `3px solid ${accent}` }}>
                    <Box
                        component="span"
                        sx={{
                            font: '800 20px/1 Arial, Helvetica, sans-serif',
                            letterSpacing: '-.02em',
                            color: ink,
                        }}
                    >
                        PNJ
                    </Box>
                </Box>

                {hero && <HeroPreview heroKey={hero} accent={accent} />}
                {!hero && heroSrc && (
                    <Box component="img" src={heroSrc} alt="" sx={{ display: 'block', width: '100%', height: 'auto' }} />
                )}

                {useRawHtml ? (
                    <Box
                        sx={{
                            '& *': { maxWidth: '100%' },
                            '& img': { maxWidth: '100%', height: 'auto' },
                            '& table': { maxWidth: '100%' },
                        }}
                        dangerouslySetInnerHTML={{ __html: emMerge(rawHtml, recipient) }}
                    />
                ) : (
                <Box sx={{ padding: `${innerPadTop}px ${P}px ${innerPadBot}px` }}>
                    {heading && (
                        <Box
                            component="h1"
                            sx={{
                                m: '0 0 14px',
                                font: `800 ${mobile ? 21 : 24}px/1.3 Arial, Helvetica, sans-serif`,
                                color: ink,
                            }}
                        >
                            {heading}
                        </Box>
                    )}
                    {body ? (
                        /<[a-z][\s\S]*>/i.test(body) ? (
                            <Box
                                sx={{
                                    m: '0 0 14px',
                                    font: '400 15px/1.65 Arial, Helvetica, sans-serif',
                                    color: '#2b2d33',
                                    '& p': { m: '0 0 10px' },
                                    '& ul, & ol': { m: '0 0 10px', pl: '22px' },
                                    '& li': { m: '0 0 4px' },
                                    '& a': { color: linkClr, textDecoration: 'underline' },
                                }}
                                dangerouslySetInnerHTML={{ __html: body }}
                            />
                        ) : (
                            <Box
                                sx={{
                                    m: '0 0 14px',
                                    font: '400 15px/1.65 Arial, Helvetica, sans-serif',
                                    color: '#2b2d33',
                                    whiteSpace: 'pre-wrap',
                                }}
                            >
                                {body}
                            </Box>
                        )
                    ) : (
                        <Box sx={{ m: '0 0 14px', color: '#9a9ba1', font: '400 15px/1.65 Arial, Helvetica, sans-serif' }}>
                            Nội dung email sẽ hiển thị ở đây.
                        </Box>
                    )}

                    <ExtrasBlock ex={d.extras} accent={accent} onAcc={onAcc} recipient={recipient} ink={ink} mobile={mobile} />

                    {cta && (
                        <Box sx={{ m: '6px 0 4px' }}>
                            <Box
                                component="a"
                                href={d.ctaUrl || '#'}
                                sx={{
                                    display: 'inline-block',
                                    bgcolor: accent,
                                    color: onAcc,
                                    textDecoration: 'none',
                                    font: '700 15px/1.2 Arial, Helvetica, sans-serif',
                                    padding: '13px 24px',
                                    borderRadius: '10px',
                                }}
                            >
                                {cta}
                            </Box>
                        </Box>
                    )}
                </Box>
                )}

                <Box
                    sx={{
                        padding: `16px ${P}px 20px`,
                        borderTop: '1px solid #ececef',
                        font: '400 12px/1.65 Arial, Helvetica, sans-serif',
                        color: '#8a8b91',
                    }}
                >
                    {[['facebook', 'Facebook'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['zalo', 'Zalo']].some(([k]) => footer[k]) && (
                        <Box sx={{ mb: '8px' }}>
                            {[['facebook', 'Facebook'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['zalo', 'Zalo']].filter(([k]) => footer[k]).map(([k, lbl], i, arr) => (
                                <Box key={k} component="span">
                                    <Box component="a" href={footer[k]} target="_blank" rel="noreferrer" sx={{ color: '#4a4c55', textDecoration: 'none', fontWeight: 700 }}>{lbl}</Box>
                                    {i < arr.length - 1 && <Box component="span" sx={{ mx: '6px', color: '#c9cad0' }}>·</Box>}
                                </Box>
                            ))}
                        </Box>
                    )}
                    <Box sx={{ color: '#4a4c55', fontWeight: 700 }}>
                        {footer.company}
                        {footer.showTax && footer.tax ? ` · MST ${footer.tax}` : ''}
                    </Box>
                    {footer.address && <Box>{footer.address}</Box>}
                    <Box>
                        {[
                            footer.hotlines.filter((h) => h.phone).length
                                ? `Hotline ${footer.hotlines.filter((h) => h.phone).map((h) => `${h.phone}${h.label ? ` (${h.label})` : ''}`).join(' · ')}`
                                : '',
                            footer.email,
                            footer.website,
                        ].filter(Boolean).join(' · ')}
                    </Box>
                    <Box sx={{ mt: '10px' }}>
                        {reason}{' '}
                        <Box component="a" sx={{ color: '#8a8b91', textDecoration: 'underline', cursor: 'pointer' }}>Hủy nhận email</Box>
                    </Box>
                    {footer.showCopy && (
                        <Box sx={{ mt: '2px' }}>© {new Date().getFullYear()} {footer.company}</Box>
                    )}
                </Box>
            </Box>
        </Box>
    );
}
