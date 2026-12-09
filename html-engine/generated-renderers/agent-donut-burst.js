// Agent-authored dataReveal renderer: segmented burst arcs radiating from center with animated peel-out
import { seg, bnMoney, fitFont, svgText } from "../renderers/helpers.js";
export const id = "agent-donut-burst";
export const block = "dataReveal";
export function render({ t, data, design }) {
  const P = design.palette;
  const cy = design.composition.chart.cy || 960;
  const total = Math.max(1, data.total || 10000);
  const items = data.items || [];
  const sumDed = items.reduce((a, b) => a + Math.abs(b.value), 0);
  const rem = Math.max(0, total - sumDed);
  const slices = [
    { label: data.remainLabel || "বাকি", val: rem, col: P.acc[0], k: 0 },
    ...items.map((it, i) => ({ label: it.label, val: Math.abs(it.value), col: P.acc[(i + 1) % 3], k: seg(t, 4.8 + i * 1.6, 5.8 + i * 1.6) })),
  ];
  let ang = -90;
  const R = 175;
  let out = "";
  for (const s of slices) {
    const sweep = (s.val / total) * 360;
    const mid = ((ang + sweep / 2) * Math.PI) / 180;
    const shift = s.k * 65;
    const dx = Math.cos(mid) * shift;
    const dy = Math.sin(mid) * shift;
    const r0 = (ang * Math.PI) / 180;
    const r1 = ((ang + sweep - 4) * Math.PI) / 180;
    const x1 = 540 + dx + R * Math.cos(r0);
    const y1 = cy + dy + R * Math.sin(r0);
    const x2 = 540 + dx + R * Math.cos(r1);
    const y2 = cy + dy + R * Math.sin(r1);
    const large = sweep > 180 ? 1 : 0;
    out += `<path d="M${(540 + dx).toFixed(1)} ${(cy + dy).toFixed(1)} L${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${s.col}" opacity="${(1 - s.k * 0.45).toFixed(2)}"/>`;
    ang += sweep;
  }
  out += `<circle cx="540" cy="${cy}" r="88" fill="${P.bg}"/>`;
  out += svgText(540, cy + 12, bnMoney(rem), fitFont(bnMoney(rem), 38, 150), P.ink, design.typography.displayFont);
  return out;
}
