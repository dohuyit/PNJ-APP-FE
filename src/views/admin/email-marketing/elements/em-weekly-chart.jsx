import { useState } from 'react';

import Box from '@mui/material/Box';

const GRID    = 'rgba(145,158,171,.12)';
const AX      = '#919EAB';
const BAR     = 'rgba(145,158,171,.4)';
const BAR_HV  = '#637381';
const HV_FILL = '#F9FAFB';
const BLUE    = '#1877F2';
const AMBER   = '#FFAB00';

function fmtN(v) {
    const n = +Number(v).toFixed(1);
    return (Number.isInteger(n) ? String(n) : String(n).replace('.', ','));
}
function fmtPctLabel(v) {
    if (v == null) return '—';
    return `${Number(v).toFixed(0)}%`;
}
function fmtDate(ts) {
    const d = new Date(ts * 1000);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function EmWeeklyChart({ weeks = [], axis = { max: 1, step: 1 } }) {
    const [hover, setHover] = useState(null);
    const W = 720;
    const H = 240;
    const L = 40;
    const Rr = 44;
    const T = 14;
    const B = 34;

    const nb = Math.max(1, weeks.length);
    const niceMax = Math.max(axis?.max || 1, 1);
    const step = axis?.step || Math.max(1, Math.round(niceMax / 4));
    const ticks = Math.max(1, Math.round(niceMax / step));

    const pw = W - L - Rr;
    const ph = H - T - B;
    const bw = pw / nb;
    const x = (i) => L + bw * i + bw / 2;
    const yFromPct  = (v) => T + ph - (Math.min(100, Number(v) || 0) / 100) * ph;

    const gridLines = [];
    for (let k = 0; k <= ticks; k += 1) {
        const yy = T + (ph * k) / ticks;
        gridLines.push(
            <g key={k}>
                <line x1={L} x2={W - Rr} y1={yy} y2={yy} stroke={GRID} strokeWidth={1} />
                <text x={L - 6} y={yy + 4} fontSize={10.5} fill={AX} textAnchor="end" fontFamily="inherit">
                    {fmtN(niceMax - step * k)}
                </text>
                <text x={W - Rr + 6} y={yy + 4} fontSize={10.5} fill={AX} fontFamily="inherit">
                    {Math.round(100 - (k * 100) / ticks)}%
                </text>
            </g>
        );
    }

    const barElems = weeks.map((w, i) => {
        const sent = Number(w.sent) || 0;
        const h = (sent / niceMax) * ph;
        const lbl = fmtDate(w.week_start);
        const showLabel = i % Math.ceil(Math.max(1, nb) / 8) === 0 || i === nb - 1;
        const barW = Math.min(22, bw * 0.5);
        const isHover = hover === i;
        return (
            <g
                key={i}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover((h2) => (h2 === i ? null : h2))}
                style={{ cursor: sent ? 'default' : 'help' }}
            >
                <rect
                    x={x(i) - bw / 2}
                    y={T}
                    width={bw}
                    height={ph}
                    fill={isHover ? HV_FILL : 'transparent'}
                />
                {sent > 0 && (
                    <rect
                        x={x(i) - barW / 2}
                        y={T + ph - h}
                        width={barW}
                        height={h}
                        rx={3}
                        fill={isHover ? BAR_HV : BAR}
                    />
                )}
                {showLabel && (
                    <text x={x(i)} y={H - 12} fontSize={10.5} fill={AX} textAnchor="middle" fontFamily="inherit">{lbl}</text>
                )}
            </g>
        );
    });

    const linePts = (key) =>
        weeks.map((w, i) => (w[key] != null ? [x(i), yFromPct(w[key])] : null)).filter(Boolean);
    const polyLine = (key, color) => {
        const pts = linePts(key);
        if (pts.length < 2) return null;
        return <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />;
    };
    const dotNodes = (() => {
        const nodes = [];
        weeks.forEach((w, i) => {
            if (w.open_rate == null && w.click_rate == null) return;
            const isHover = hover === i;
            if (w.open_rate != null)  nodes.push(<circle key={`l1-${i}`} cx={x(i)} cy={yFromPct(w.open_rate)}  r={isHover ? 4.5 : 3.5} fill="#ffffff" stroke={BLUE}  strokeWidth={2} />);
            if (w.click_rate != null) nodes.push(<circle key={`l2-${i}`} cx={x(i)} cy={yFromPct(w.click_rate)} r={isHover ? 4.5 : 3.5} fill="#ffffff" stroke={AMBER} strokeWidth={2} />);
        });
        return nodes;
    })();

    const tooltip = hover !== null && weeks[hover] ? (() => {
        const w = weeks[hover];
        const leftPct = (x(hover) / W) * 100;
        const edgeLeft = leftPct < 15;
        const edgeRight = leftPct > 85;
        const sent = Number(w.sent) || 0;
        return (
            <Box
                sx={{
                    position: 'absolute',
                    top: '2%',
                    left: `${leftPct}%`,
                    transform: edgeLeft ? 'translateX(0)' : edgeRight ? 'translateX(-100%)' : 'translateX(-50%)',
                    bgcolor: '#1C252E',
                    color: '#ffffff',
                    borderRadius: '8px',
                    padding: '8px 10px',
                    fontSize: 11.5,
                    lineHeight: 1.5,
                    pointerEvents: 'none',
                    boxShadow: '0 6px 16px rgba(28,37,46,.24)',
                    whiteSpace: 'nowrap',
                    zIndex: 2,
                }}
            >
                <Box sx={{ fontWeight: 600, mb: '2px' }}>Tuần từ {fmtDate(w.week_start)}</Box>
                {sent ? (
                    <>
                        <Box sx={{ color: 'rgba(255,255,255,.72)' }}>{w.campaigns || 0} chiến dịch · {sent} email</Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px', mt: '2px' }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: BLUE, flexShrink: 0 }} />
                            Mở <b>{fmtPctLabel(w.open_rate)}</b>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: AMBER, flexShrink: 0 }} />
                            Bấm link <b>{fmtPctLabel(w.click_rate)}</b>
                        </Box>
                    </>
                ) : (
                    <Box sx={{ color: 'rgba(255,255,255,.72)' }}>Không gửi chiến dịch nào</Box>
                )}
            </Box>
        );
    })() : null;

    return (
        <Box sx={{ width: '100%', position: 'relative', '& svg': { width: '100%', height: 'auto', display: 'block', overflow: 'visible' } }}>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Biểu đồ email gửi và tỷ lệ mở, bấm link theo tuần">
                {gridLines}
                {barElems}
                {polyLine('open_rate', BLUE)}
                {polyLine('click_rate', AMBER)}
                {dotNodes}
            </svg>
            {tooltip}
        </Box>
    );
}
