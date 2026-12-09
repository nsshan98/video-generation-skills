// Motif-inspired Explainer Infographic: 3-stage trapezoid funnel flow
import { seg, bnMoney, inkOn, fitFont, svgText } from "../renderers/helpers.js";
export const id = "motif-funnel-flow";
export const block = "dataReveal";
export function render({ t, data, design }) {
  const P = design.palette;
  const cy = design.composition.chart.cy || 960;
  const total = Math.max(1, data.total || 10000);
  const items = data.items || [];
  const sumDed = items.reduce((a, b) => a + Math.abs(b.value), 0);
  const rem = Math.max(0, total - sumDed);
  const tiers = [
    { label: items[0]?.label || "ধাপ ১", val: total, wTop: 780, wBot: 620, col: P.acc[1], k: seg(t, 0.4, 1.4) },
    { label: items[1]?.label || "ধাপ ২", val: total - Math.abs(items[0]?.value || 0), wTop: 600, wBot: 440, col: P.acc[2], k: seg(t, 4.4, 5.6) },
    { label: data.remainLabel || "আসল বাকি", val: rem, wTop: 420, wBot: 280, col: P.acc[0], k: seg(t, 6.4, 7.6) },
  ];
  return tiers.map((tr, i) => {
    const y0 = cy - 170 + i * 116;
    const h = 98;
    const op = Math.max(0.2, tr.k);
    const pts = `${540 - tr.wTop / 2},${y0} ${540 + tr.wTop / 2},${y0} ${540 + tr.wBot / 2},${y0 + h} ${540 - tr.wBot / 2},${y0 + h}`;
    return `<g opacity="${op > 0.05 ? 1 : 0}"><polygon points="${pts}" fill="${tr.col}" stroke="${P.ink}" stroke-width="${Math.max(2, design.shape.strokeWidth)}" stroke-linejoin="round"/>${svgText(540, y0 + 60, `${tr.label} · ${bnMoney(tr.val)}`, fitFont(tr.label, 30, tr.wBot - 24), inkOn(tr.col), design.typography.bodyFont)}</g>`;
  }).join("");
}
