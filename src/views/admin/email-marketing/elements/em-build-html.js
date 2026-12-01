import prettier from 'prettier/standalone';
import prettierHtml from 'prettier/plugins/html';

import { emHeroSvg } from './em-hero-svg';

const INK = '#161823';
const MUTE = '#6b6d75';

function emOnAccent(hex) {
    const m = String(hex || '').replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
    if (!m) return '#fff';
    const l = [m[1], m[2], m[3]].map((h) => {
        const v = parseInt(h, 16) / 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return (0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]) > 0.45 ? '#161823' : '#ffffff';
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function stepsHtml(ex, accent, onAcc) {
    const items = (ex.items || []).filter((i) => i.t);
    if (!items.length) return '';
    const rows = items.map((it, i) => {
        const badge = ex.type === 'steps' ? i + 1 : '&#10003;';
        return `    <tr>
      <td style="width:36px;padding:6px 0;vertical-align:top">
        <span style="display:block;width:24px;height:24px;border-radius:12px;background:${accent};color:${onAcc};font:700 12px/24px Arial,Helvetica,sans-serif;text-align:center">${badge}</span>
      </td>
      <td style="padding:7px 0 6px;vertical-align:top;font:400 14.5px/1.5 Arial,Helvetica,sans-serif;color:${INK}">${esc(it.t)}</td>
    </tr>`;
    }).join('\n');
    return `  <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin:2px 0 18px">
${rows}
  </table>`;
}

function couponHtml(ex, accent) {
    return `  <div style="margin:4px 0 18px;padding:16px 20px;border:2px dashed ${accent};border-radius:12px;text-align:center;background:#fafafb">
    <div style="font:600 12px Arial,Helvetica,sans-serif;color:${MUTE};letter-spacing:.06em">MÃ ƯU ĐÃI</div>
    <div style="font:800 26px/1.3 'Courier New',monospace;color:${INK};letter-spacing:.08em;margin:6px 0">${esc(ex.code || '')}</div>
    ${ex.note ? `<div style="font:400 12.5px/1.5 Arial,Helvetica,sans-serif;color:${MUTE}">${esc(ex.note)}</div>` : ''}
  </div>`;
}

function eventHtml(ex, accent) {
    const row = (lbl, v) => (v
        ? `      <tr>
        <td style="padding:5px 12px 5px 0;width:92px;vertical-align:baseline;font:600 12.5px/21px Arial,Helvetica,sans-serif;color:${MUTE}">${lbl}</td>
        <td style="padding:5px 0;vertical-align:baseline;font:700 14px/21px Arial,Helvetica,sans-serif;color:${INK}">${esc(v)}</td>
      </tr>`
        : '');
    const rows = [row('Thời gian', ex.date), row('Giờ', ex.time), row('Hình thức', ex.place)].filter(Boolean).join('\n');
    return `  <div style="margin:4px 0 18px;padding:10px 16px;border-left:4px solid ${accent};border-radius:0 10px 10px 0;background:#f6f7f9">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">
${rows}
    </table>
  </div>`;
}

function newsHtml(ex, accent) {
    const items = (ex.items || []).filter((i) => i.t);
    if (!items.length) return '';
    return items.map((it) => `  <div style="margin:0 0 14px;border:1px solid #e6e7eb;border-radius:12px;overflow:hidden;background:#fff">
    <img src="${emHeroSvg(it.img || 'news1', accent)}" alt="" style="display:block;width:100%;height:auto">
    <div style="padding:12px 14px 14px">
      <div style="font:700 15px/1.35 Arial,Helvetica,sans-serif;color:${INK};margin:0 0 4px">${esc(it.t)}</div>
      <div style="font:400 13.5px/1.55 Arial,Helvetica,sans-serif;color:${MUTE}">${esc(it.d || '')}</div>
    </div>
  </div>`).join('\n');
}

function productGridHtml(ex, accent) {
    const items = (ex.items || []).filter((i) => i.name);
    if (!items.length) return '';
    const cellW = `${(100 / items.length).toFixed(4)}%`;
    const cells = items.map((it, i) => {
        const pads = `padding:0 ${i < items.length - 1 ? 8 : 0}px 0 ${i > 0 ? 8 : 0}px`;
        const badgeBg = it.badge === 'Bán chạy' ? '#B8294C' : accent;
        const badge = it.badge
            ? `<div style="position:absolute;top:8px;right:8px;background:${badgeBg};color:#fff;font:700 10.5px/1 Arial,Helvetica,sans-serif;letter-spacing:.04em;padding:5px 8px;border-radius:6px">${esc(it.badge)}</div>`
            : '';
        return `      <td width="${cellW}" style="width:${cellW};vertical-align:top;${pads}">
        <div style="border:1px solid #ece8dc;border-radius:10px;overflow:hidden;background:#fff">
          <div style="position:relative;width:100%;line-height:0">
            <img src="${emHeroSvg(it.imgKey || 'diamond', accent)}" alt="" style="display:block;width:100%;height:auto">
            ${badge}
          </div>
          <div style="padding:10px 12px 12px">
            <div style="font:700 14px/1.35 Arial,Helvetica,sans-serif;color:${INK};margin:0 0 4px">${esc(it.name)}</div>
            <div style="font:700 15px/1.3 Arial,Helvetica,sans-serif;color:${accent}">${esc(it.price || '')}</div>
          </div>
        </div>
      </td>`;
    }).join('\n');
    return `  <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:separate;border-spacing:0;margin:4px 0 18px">
    <tr>
${cells}
    </tr>
  </table>`;
}

function testimonialHtml(ex, accent) {
    const rating = Math.max(0, Math.min(5, Number(ex.rating) || 0));
    const stars = rating > 0
        ? `    <div style="padding-left:26px;font:400 14px/1 Arial,Helvetica,sans-serif;color:${accent};letter-spacing:.08em;margin:0 0 6px">${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}</div>`
        : '';
    return `  <div style="position:relative;margin:4px 0 18px;padding:16px;background:#FBF7EC;border-left:4px solid ${accent};border-radius:8px">
    <div style="position:absolute;top:-4px;left:10px;font:700 32px/1 Georgia,'Times New Roman',serif;color:${accent}">&laquo;</div>
    <div style="padding-left:26px;font:italic 400 15px/1.55 Georgia,'Times New Roman',serif;color:${INK};margin:0 0 10px">${esc(ex.quote || '')}</div>
${stars}
    ${ex.author ? `<div style="padding-left:26px;font:700 13px/1.4 Arial,Helvetica,sans-serif;color:${INK}">${esc(ex.author)}</div>` : ''}
    ${ex.role ? `<div style="padding-left:26px;font:400 11.5px/1.4 Arial,Helvetica,sans-serif;color:${MUTE}">${esc(ex.role)}</div>` : ''}
  </div>`;
}

function statsHtml(ex, accent) {
    const items = (ex.items || []).filter((i) => i.value || i.label);
    if (!items.length) return '';
    const cellW = `${(100 / items.length).toFixed(4)}%`;
    const cells = items.map((it, i) => {
        const br = i < items.length - 1 ? 'border-right:1px solid #e8e8e8' : '';
        return `        <td width="${cellW}" style="width:${cellW};padding:0 12px;text-align:center;vertical-align:middle;${br}">
          <div style="font:700 32px/1.1 Georgia,'Times New Roman',serif;color:${accent};margin:0 0 6px">${esc(it.value || '')}</div>
          <div style="font:400 11px/1.4 Arial,Helvetica,sans-serif;color:${MUTE};text-transform:uppercase;letter-spacing:.1em">${esc(it.label || '')}</div>
        </td>`;
    }).join('\n');
    return `  <div style="margin:4px 0 18px;padding:20px;background:#fff;border:1px solid #ece8dc;border-radius:10px">
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">
      <tr>
${cells}
      </tr>
    </table>
  </div>`;
}

function extrasHtml(ex, accent, onAcc) {
    if (!ex) return '';
    if (ex.type === 'steps' || ex.type === 'benefits') return stepsHtml(ex, accent, onAcc);
    if (ex.type === 'coupon') return couponHtml(ex, accent);
    if (ex.type === 'event')  return eventHtml(ex, accent);
    if (ex.type === 'news')   return newsHtml(ex, accent);
    if (ex.type === 'product_grid') return productGridHtml(ex, accent);
    if (ex.type === 'testimonial')  return testimonialHtml(ex, accent);
    if (ex.type === 'stats')        return statsHtml(ex, accent);
    return '';
}

function normBody(body) {
    const s = String(body || '').trim();
    if (!s) return '';
    if (/<[a-z][\s\S]*>/i.test(s)) return s;
    return s.split(/\n{2,}/).map((p) => `<p style="margin:0 0 14px;font:400 15px/1.65 Arial,Helvetica,sans-serif;color:#2b2d33">${esc(p).replace(/\n/g, '<br>')}</p>`).join('\n  ');
}

function fallbackFormat(html) {
    return String(html || '')
        .replace(/>\s*</g, '>\n<')
        .replace(/\n{2,}/g, '\n')
        .trim();
}

export async function emFormatHtml(html) {
    const src = String(html || '');
    if (!src.trim()) return '';
    try {
        const out = await prettier.format(src, {
            parser: 'html',
            plugins: [prettierHtml],
            printWidth: 120,
            tabWidth: 2,
            htmlWhitespaceSensitivity: 'css',
            bracketSameLine: true,
            singleAttributePerLine: false,
        });
        return out.replace(/\n+$/, '');
    } catch {
        return fallbackFormat(src);
    }
}

export function emBuildInnerHtml(d) {
    if (!d) return '';
    const content = d.content || {};
    const html = content.html ?? d.html;
    if (html) return String(html);
    const design = content.design || d.design || {};
    const accent = design.accent || '#fe2c55';
    const onAcc = emOnAccent(accent);
    const heroRaw = design.hero;
    let heroSrc = null;
    if (heroRaw && typeof heroRaw === 'object') {
        heroSrc = heroRaw.type === 'custom' ? heroRaw.url : emHeroSvg(heroRaw.key, accent);
    } else if (typeof heroRaw === 'string') {
        heroSrc = heroRaw === 'custom' ? (design.heroSrc || design.hero_src) : emHeroSvg(heroRaw, accent);
    }
    const heading = content.heading ?? d.heading;
    const bodyHtml = content.body_html ?? d.body;
    const extras = content.extras ?? d.extras;
    const ctaText = content.cta?.text ?? d.cta;
    const ctaUrl = content.cta?.url ?? d.url;

    const parts = [];
    if (heroSrc) parts.push(`<img src="${heroSrc}" alt="" style="display:block;width:100%;height:auto">`);
    parts.push('<div style="padding:26px 28px 22px">');
    if (heading) parts.push(`  <h1 style="margin:0 0 14px;font:800 24px/1.3 Arial,Helvetica,sans-serif;color:${INK}">${esc(heading)}</h1>`);
    const body = normBody(bodyHtml);
    if (body) parts.push(`  ${body}`);
    const ex = extrasHtml(extras, accent, onAcc);
    if (ex) parts.push(ex);
    if (ctaText) {
        parts.push(`  <div style="margin:6px 0 4px"><a href="${esc(ctaUrl || '#')}" style="display:inline-block;background:${accent};color:${onAcc};text-decoration:none;font:700 15px/1.2 Arial,Helvetica,sans-serif;padding:13px 24px;border-radius:10px">${esc(ctaText)}</a></div>`);
    }
    parts.push('</div>');
    return parts.join('\n');
}
