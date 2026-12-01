// Hero illustrations — marketing email style, pure SVG shapes (reliable trong <img src>).
// Mỗi hero = full gradient + white halo circle + 1 big shape trung tâm + sparkle dots.

const FONT_TEXT = 'Georgia, "Times New Roman", serif';

// ─── SVG shape primitives ───────────────────────────────────────────────────

// Kim cương (viên brilliant cut) — centered at (cx, cy), width = size.
const diamond = (cx, cy, size, fill, stroke = '#ffffff', sw = 3) => {
    const h = size * 1.15;
    const top = cy - h * 0.45;
    const belt = cy - h * 0.1;
    const bot = cy + h * 0.55;
    const half = size * 0.5;
    const quarter = size * 0.28;
    return `
        <polygon points="${cx - half},${belt} ${cx - quarter},${top} ${cx + quarter},${top} ${cx + half},${belt} ${cx},${bot}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
        <line x1="${cx - half}" y1="${belt}" x2="${cx + half}" y2="${belt}" stroke="${stroke}" stroke-width="${sw * 0.6}" opacity="0.9"/>
        <line x1="${cx - quarter}" y1="${top}" x2="${cx}" y2="${belt}" stroke="${stroke}" stroke-width="${sw * 0.5}" opacity="0.7"/>
        <line x1="${cx + quarter}" y1="${top}" x2="${cx}" y2="${belt}" stroke="${stroke}" stroke-width="${sw * 0.5}" opacity="0.7"/>
        <line x1="${cx - half}" y1="${belt}" x2="${cx}" y2="${bot}" stroke="${stroke}" stroke-width="${sw * 0.5}" opacity="0.7"/>
        <line x1="${cx + half}" y1="${belt}" x2="${cx}" y2="${bot}" stroke="${stroke}" stroke-width="${sw * 0.5}" opacity="0.7"/>`;
};

// Ngôi sao 5 cánh — centered at (cx, cy), radius r.
const star = (cx, cy, r, fill) => {
    const pts = [];
    for (let i = 0; i < 10; i += 1) {
        const ang = (Math.PI / 5) * i - Math.PI / 2;
        const rr = i % 2 === 0 ? r : r * 0.45;
        pts.push(`${(cx + Math.cos(ang) * rr).toFixed(1)},${(cy + Math.sin(ang) * rr).toFixed(1)}`);
    }
    return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
};

// Trái tim — centered at (cx, cy), width = size.
const heart = (cx, cy, size, fill) => {
    const s = size / 2;
    return `<path d="M ${cx} ${cy + s * 0.9}
        C ${cx - s * 1.4} ${cy + s * 0.1}, ${cx - s * 1.4} ${cy - s * 0.9}, ${cx - s * 0.5} ${cy - s * 0.5}
        C ${cx - s * 0.2} ${cy - s * 0.9}, ${cx + s * 0.2} ${cy - s * 0.9}, ${cx} ${cy - s * 0.25}
        C ${cx - s * 0.2} ${cy - s * 0.9}, ${cx + s * 0.2} ${cy - s * 0.9}, ${cx + s * 0.5} ${cy - s * 0.5}
        C ${cx + s * 1.4} ${cy - s * 0.9}, ${cx + s * 1.4} ${cy + s * 0.1}, ${cx} ${cy + s * 0.9} Z" fill="${fill}"/>`;
};

// Vương miện — centered at (cx, cy), width = size.
const crown = (cx, cy, size, fill, stroke = '#ffffff') => {
    const w = size;
    const h = size * 0.75;
    const left = cx - w / 2;
    const top = cy - h / 2;
    return `
        <path d="M ${left} ${top + h * 0.85}
            L ${left + w * 0.05} ${top + h * 0.25}
            L ${left + w * 0.25} ${top + h * 0.6}
            L ${left + w * 0.5} ${top}
            L ${left + w * 0.75} ${top + h * 0.6}
            L ${left + w * 0.95} ${top + h * 0.25}
            L ${left + w} ${top + h * 0.85} Z"
            fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <rect x="${left + w * 0.05}" y="${top + h * 0.85}" width="${w * 0.9}" height="${h * 0.15}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <circle cx="${left + w * 0.05}" cy="${top + h * 0.22}" r="${size * 0.05}" fill="#ffffff"/>
        <circle cx="${left + w * 0.5}" cy="${top - h * 0.05}" r="${size * 0.06}" fill="#ffffff"/>
        <circle cx="${left + w * 0.95}" cy="${top + h * 0.22}" r="${size * 0.05}" fill="#ffffff"/>`;
};

// 2 nhẫn cưới giao nhau — centered at (cx, cy).
const rings = (cx, cy, size, c1, c2) => {
    const r = size * 0.45;
    const offset = size * 0.3;
    return `
        <circle cx="${cx - offset}" cy="${cy}" r="${r}" fill="none" stroke="${c1}" stroke-width="${size * 0.1}"/>
        <circle cx="${cx + offset}" cy="${cy}" r="${r}" fill="none" stroke="${c2}" stroke-width="${size * 0.1}"/>
        <circle cx="${cx - offset + r * 0.35}" cy="${cy - r * 0.9}" r="${size * 0.08}" fill="#ffffff"/>`;
};

// Hoa 6 cánh (lotus) — centered at (cx, cy).
const lotus = (cx, cy, size, fill) => {
    const r = size * 0.4;
    const petals = [];
    for (let i = 0; i < 6; i += 1) {
        const ang = (Math.PI / 3) * i;
        const x = cx + Math.cos(ang) * r * 0.3;
        const y = cy + Math.sin(ang) * r * 0.3;
        petals.push(`<ellipse cx="${x}" cy="${y}" rx="${r * 0.55}" ry="${r * 0.28}" fill="${fill}" opacity="0.88" transform="rotate(${(ang * 180) / Math.PI} ${x} ${y})"/>`);
    }
    return petals.join('') + `<circle cx="${cx}" cy="${cy}" r="${r * 0.2}" fill="#ffffff"/>`;
};

// Hộp quà — centered at (cx, cy).
const gift = (cx, cy, size, fillBox, fillBow) => {
    const w = size;
    const h = size * 0.95;
    const left = cx - w / 2;
    const top = cy - h / 2;
    return `
        <rect x="${left}" y="${top + h * 0.3}" width="${w}" height="${h * 0.7}" rx="${size * 0.04}" fill="${fillBox}"/>
        <rect x="${left}" y="${top + h * 0.3}" width="${w}" height="${h * 0.18}" fill="${fillBow}" opacity="0.95"/>
        <rect x="${cx - w * 0.08}" y="${top + h * 0.3}" width="${w * 0.16}" height="${h * 0.7}" fill="${fillBow}"/>
        <ellipse cx="${cx - w * 0.2}" cy="${top + h * 0.22}" rx="${w * 0.18}" ry="${h * 0.14}" fill="${fillBow}"/>
        <ellipse cx="${cx + w * 0.2}" cy="${top + h * 0.22}" rx="${w * 0.18}" ry="${h * 0.14}" fill="${fillBow}"/>
        <circle cx="${cx}" cy="${top + h * 0.22}" r="${size * 0.07}" fill="${fillBow}"/>`;
};

// Phong bao lì xì — centered at (cx, cy).
const redEnvelope = (cx, cy, size, fillBase, fillCoin) => {
    const w = size * 0.9;
    const h = size;
    const left = cx - w / 2;
    const top = cy - h / 2;
    return `
        <rect x="${left}" y="${top}" width="${w}" height="${h}" rx="${size * 0.05}" fill="${fillBase}"/>
        <path d="M ${left} ${top} L ${cx} ${top + h * 0.45} L ${left + w} ${top}" stroke="${fillCoin}" stroke-width="2" fill="none" opacity="0.7"/>
        <circle cx="${cx}" cy="${cy + h * 0.1}" r="${size * 0.18}" fill="${fillCoin}"/>
        <circle cx="${cx}" cy="${cy + h * 0.1}" r="${size * 0.12}" fill="none" stroke="${fillBase}" stroke-width="1.5"/>`;
};

// Confetti pháo giấy (cho anniversary) — fills background.
const confetti = (ink) => Array.from({ length: 18 }, (_, i) => {
    const x = 60 + (i * 34) % 480;
    const y = 30 + ((i * 47) % 190);
    const rot = (i * 37) % 360;
    const palette = ['#C9A961', '#E63E70', '#1A3C5A', '#88A592', '#D4A373'];
    const c = palette[i % palette.length];
    return `<rect x="${x}" y="${y}" width="8" height="3" rx="1.5" fill="${c}" opacity="0.85" transform="rotate(${rot} ${x + 4} ${y + 1.5})"/>`;
}).join('') + `<text x="300" y="155" text-anchor="middle" font-family="${FONT_TEXT}" font-weight="800" font-size="72" fill="${ink}">PNJ</text>`;

// Sparkle 4 cánh — mini decoration.
const sparkle = (cx, cy, r, fill) =>
    `<path d="M${cx} ${cy - r}L${cx + r * 0.32} ${cy - r * 0.32}L${cx + r} ${cy}L${cx + r * 0.32} ${cy + r * 0.32}L${cx} ${cy + r}L${cx - r * 0.32} ${cy + r * 0.32}L${cx - r} ${cy}L${cx - r * 0.32} ${cy - r * 0.32}Z" fill="${fill}"/>`;

// ─── Hero presets ───────────────────────────────────────────────────────────

const HERO_PRESETS = {
    welcome: {
        a: '#FBF3E0', b: '#F5EDD6', ink: '#1A3C5A',
        center: (accent) => gift(300, 130, 110, '#1A3C5A', accent),
        sparkleFill: '#C9A961',
    },
    diamond: {
        a: '#EEF3F8', b: '#C8D4E0', ink: '#1A3C5A',
        center: () => diamond(300, 130, 110, '#6BA6CC', '#ffffff', 3),
        sparkleFill: '#ffffff',
    },
    gold: {
        a: '#FBF3E0', b: '#D4AF37', ink: '#1A1A1A',
        center: () => crown(300, 130, 120, '#C9A961', '#ffffff'),
        sparkleFill: '#ffffff',
    },
    pearl: {
        a: '#FBEAE2', b: '#F5E6D6', ink: '#1A3C5A',
        center: () => Array.from({ length: 7 }, (_, i) => {
            const cx = 180 + i * 40;
            return `<circle cx="${cx}" cy="130" r="${22 + (i % 2) * 5}" fill="#ffffff" stroke="#C9A961" stroke-width="1.5"/>` +
                `<circle cx="${cx - 6}" cy="124" r="6" fill="#ffffff" opacity="0.8"/>`;
        }).join(''),
        sparkleFill: '#C9A961',
    },
    sapphire: {
        a: '#1A3C5A', b: '#2B5878', ink: '#F5F5F2',
        center: () => diamond(300, 130, 110, '#6BA6CC', '#ffffff', 3),
        sparkleFill: '#ffffff',
    },
    ruby: {
        a: '#9B2C4C', b: '#C73E5F', ink: '#FBF3E0',
        center: () => diamond(300, 130, 110, '#E63E70', '#ffffff', 3),
        sparkleFill: '#ffffff',
    },
    jade: {
        a: '#E8F0EC', b: '#A8C5B5', ink: '#1A3C5A',
        center: () => lotus(300, 130, 140, '#2D5F3F'),
        sparkleFill: '#2D5F3F',
    },
    tet: {
        a: '#B8294C', b: '#9B2C4C', ink: '#FBF3E0',
        center: (accent) => redEnvelope(300, 130, 120, '#C9A961', accent) +
            star(130, 70, 18, '#C9A961') + star(470, 80, 14, '#C9A961') +
            star(140, 200, 14, '#C9A961') + star(460, 210, 16, '#C9A961'),
        sparkleFill: '#C9A961',
    },
    wedding: {
        a: '#FBEAE2', b: '#D4A373', ink: '#1A3C5A',
        center: () => rings(300, 130, 100, '#C9A961', '#1A3C5A'),
        sparkleFill: '#C9A961',
    },
    valentine: {
        a: '#FEE8EE', b: '#C73E5F', ink: '#1A1A1A',
        center: () => heart(300, 130, 110, '#E63E70'),
        sparkleFill: '#ffffff',
    },
    anniversary: {
        a: '#FBF3E0', b: '#C9A961', ink: '#1A3C5A',
        center: () => confetti('#1A3C5A'),
        sparkleFill: 'transparent',
    },
    care: {
        a: '#F5F5F2', b: '#E8F0EC', ink: '#1A3C5A',
        center: (accent) => `
            <circle cx="300" cy="130" r="70" fill="#ffffff" stroke="${accent}" stroke-width="5"/>
            <path d="M265 128 L290 153 L340 100" stroke="${accent}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
        sparkleFill: '#C9A961',
    },

    // Legacy zibu keys — remap jewelry.
    event: {
        a: '#1A3C5A', b: '#2B5878', ink: '#F5F5F2',
        center: (accent) => `
            <rect x="220" y="55" width="160" height="150" rx="12" fill="#ffffff"/>
            <rect x="220" y="55" width="160" height="38" rx="12" fill="${accent}"/>
            <rect x="220" y="82" width="160" height="12" fill="${accent}"/>
            <text x="300" y="150" text-anchor="middle" font-family="${FONT_TEXT}" font-weight="800" font-size="52" fill="#1A3C5A">14</text>
            <text x="300" y="185" text-anchor="middle" font-family="${FONT_TEXT}" font-weight="600" font-size="15" fill="#1A3C5A">THÁNG 3</text>`,
        sparkleFill: '#ffffff',
    },
    sale: {
        a: '#B8294C', b: '#C73E5F', ink: '#FBF3E0',
        center: (accent) => `
            <circle cx="300" cy="130" r="80" fill="#ffffff"/>
            <text x="300" y="115" text-anchor="middle" font-family="${FONT_TEXT}" font-weight="800" font-size="54" fill="${accent}">30%</text>
            <text x="300" y="150" text-anchor="middle" font-family="${FONT_TEXT}" font-weight="700" font-size="16" fill="#9B2C4C" letter-spacing="0.08em">GIẢM GIÁ</text>`,
        sparkleFill: '#C9A961',
    },
    growth: {
        a: '#E8F0EC', b: '#A8C5B5', ink: '#1A3C5A',
        center: () => `
            <polyline points="130,200 210,170 290,140 370,100 450,55" stroke="#2D5F3F" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="450" cy="55" r="12" fill="#C9A961"/>
            <rect x="140" y="200" width="30" height="10" fill="#2D5F3F" opacity="0.3"/>
            <rect x="200" y="175" width="30" height="35" fill="#2D5F3F" opacity="0.4"/>
            <rect x="260" y="145" width="30" height="65" fill="#2D5F3F" opacity="0.5"/>
            <rect x="320" y="110" width="30" height="100" fill="#2D5F3F" opacity="0.6"/>
            <rect x="380" y="70" width="30" height="140" fill="#2D5F3F" opacity="0.8"/>`,
        sparkleFill: '#2D5F3F',
    },
    guide: {
        a: '#F5F5F2', b: '#E8F0EC', ink: '#1A3C5A',
        center: () => `
            <rect x="200" y="50" width="200" height="160" rx="8" fill="#ffffff" stroke="#C9A961" stroke-width="3"/>
            <line x1="300" y1="50" x2="300" y2="210" stroke="#C9A961" stroke-width="2"/>
            ${[75, 110, 145, 180].map((y) => `<line x1="220" y1="${y}" x2="285" y2="${y}" stroke="#1A3C5A" stroke-width="2"/><line x1="315" y1="${y}" x2="380" y2="${y}" stroke="#1A3C5A" stroke-width="2"/>`).join('')}`,
        sparkleFill: '#C9A961',
    },
    koc: {
        a: '#FBF3E0', b: '#F5E6D6', ink: '#1A3C5A',
        center: (accent) => `
            <path d="M 230 100 L 230 160 L 280 160 L 310 190 L 310 70 L 280 100 Z" fill="${accent}"/>
            <path d="M 320 95 Q 345 110 345 130 Q 345 150 320 165" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
            <path d="M 340 80 Q 375 105 375 130 Q 375 155 340 180" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round" opacity="0.6"/>`,
        sparkleFill: '#C9A961',
    },
};

// News card 280×160 — gradient + 1 icon trung tâm 70px + accent line.
const NEWS_PRESETS = {
    news1:        { a: '#FBF3E0', b: '#F5EDD6', shape: (acc) => star(140, 80, 40, acc) },
    news2:        { a: '#E8F0EC', b: '#A8C5B5', shape: () => lotus(140, 80, 90, '#2D5F3F') },
    news3:        { a: '#FBEAE2', b: '#D4A373', shape: (acc) => gift(140, 80, 70, '#1A3C5A', acc) },
    akoya:        { a: '#FBEAE2', b: '#F5E6D6', shape: () => `<circle cx="140" cy="85" r="34" fill="#ffffff" stroke="#C9A961" stroke-width="2"/><circle cx="130" cy="75" r="8" fill="#ffffff" opacity="0.8"/>` },
    tahitian:     { a: '#1A3C5A', b: '#2B2B3F', shape: () => `<circle cx="140" cy="85" r="34" fill="#4A4C55" stroke="#88A592" stroke-width="2"/><circle cx="130" cy="75" r="8" fill="#ffffff" opacity="0.3"/>` },
    'south-sea':  { a: '#F5F5F2', b: '#E6E6DF', shape: () => `<circle cx="140" cy="85" r="36" fill="#ffffff" stroke="#C9A961" stroke-width="2"/><circle cx="130" cy="75" r="10" fill="#ffffff" opacity="0.7"/>` },
    pearl:        { a: '#FBEAE2', b: '#F5E6D6', shape: () => `<circle cx="140" cy="85" r="34" fill="#ffffff" stroke="#C9A961" stroke-width="2"/>` },
    gold:         { a: '#FBF3E0', b: '#D4AF37', shape: () => crown(140, 85, 70, '#C9A961', '#ffffff') },
    diamond:      { a: '#EEF3F8', b: '#C8D4E0', shape: () => diamond(140, 85, 60, '#6BA6CC', '#ffffff', 2) },
    collections:  { a: '#FBF3E0', b: '#C9A961', shape: (acc) => star(140, 85, 40, acc) },
    million:      { a: '#FBF3E0', b: '#C9A961', shape: (acc) => `<text x="140" y="100" text-anchor="middle" font-family="${FONT_TEXT}" font-weight="800" font-size="40" fill="${acc}">1M</text>` },
    tet:          { a: '#B8294C', b: '#9B2C4C', shape: (acc) => redEnvelope(140, 85, 80, '#C9A961', acc) },
};

function toDataUri(svg) {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function makeHero(preset, accent) {
    const W = 600;
    const H = 260;
    const { a, b, ink, center, sparkleFill } = preset;
    const spk = sparkleFill || accent;
    const sparkles = spk === 'transparent' ? '' : [
        sparkle(90, 60, 14, spk),
        sparkle(510, 70, 12, spk),
        sparkle(110, 210, 10, spk),
        sparkle(500, 200, 14, spk),
        sparkle(60, 130, 8, spk),
        sparkle(540, 140, 8, spk),
    ].join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/>${center(accent)}${sparkles}<rect x="248" y="226" width="104" height="24" rx="12" fill="${ink}" opacity="0.92"/><text x="300" y="243" text-anchor="middle" font-family="${FONT_TEXT}" font-weight="700" font-size="14" letter-spacing="0.25em" fill="${a}">PNJ</text><rect x="230" y="18" width="140" height="3" rx="1.5" fill="${accent}" opacity="0.9"/></svg>`;
}

function makeNews(preset, accent) {
    const W = 280;
    const H = 160;
    const { a, b, shape } = preset;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><linearGradient id="gn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#gn)"/><circle cx="140" cy="85" r="52" fill="#ffffff" opacity="0.5"/>${shape(accent)}<rect x="100" y="140" width="80" height="4" rx="2" fill="${accent}" opacity="0.9"/>${sparkle(245, 30, 9, accent)}${sparkle(35, 140, 9, accent)}</svg>`;
}

export function emHeroSvg(key, accentHex) {
    const accent = accentHex || '#C9A961';
    if (NEWS_PRESETS[key]) return toDataUri(makeNews(NEWS_PRESETS[key], accent));
    const preset = HERO_PRESETS[key] || HERO_PRESETS.welcome;
    return toDataUri(makeHero(preset, accent));
}

export function emBgPatternCss(key) {
    const pat = (svg) =>
        `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg).replace(/'/g, '%27')}")`;
    if (key === 'dots') {
        return `${pat('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="6" cy="6" r="1.5" fill="#C9A961" opacity=".35"/><circle cx="18" cy="18" r="1.5" fill="#1A3C5A" opacity=".2"/></svg>')} #FBEAE2`;
    }
    if (key === 'grid') {
        return `${pat('<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><path d="M28 0H0v28" fill="none" stroke="#C9A961" stroke-opacity=".12"/></svg>')} #F5F5F2`;
    }
    return null;
}
