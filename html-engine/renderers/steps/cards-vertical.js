import { seg, backOut, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "cards-vertical";
export const block = "steps";
export function render({ t, data, design }) {
  const P = design.palette;
  const sh = design.shape;
  const items = (data.items || []).slice(0, 3);
  const start = data.start || 0;
  return items.map((txt, i) => {
    const k = seg(t, start + i * 0.7, start + i * 0.7 + 0.45);
    const y = 540 + i * 280;
    const sc = 0.88 + 0.12 * backOut(k);
    return `<g opacity="${k > 0.05 ? 1 : 0}" transform="translate(540 ${y + 90}) scale(${sc.toFixed(3)}) translate(-540 ${-(y + 90)})"><rect x="130" y="${y}" width="820" height="180" rx="${Math.min(sh.radius, 40)}" fill="${P.surface}" stroke="${P.acc[i % 3]}" stroke-width="4"/><circle cx="220" cy="${y + 90}" r="42" fill="${P.acc[i % 3]}"/>${svgText(220, y + 104, String(i + 1), 40, inkOn(P.acc[i % 3]), design.typography.displayFont)}${svgText(290, y + 104, txt, fitFont(txt, 42, 620), inkOn(P.surface), design.typography.bodyFont, "start")}</g>`;
  }).join("");
}
