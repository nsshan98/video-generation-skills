import { seg, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "numbered-grid";
export const block = "steps";
export function render({ t, data, design }) {
  const P = design.palette;
  const sh = design.shape;
  const items = (data.items || []).slice(0, 3);
  const start = data.start || 0;
  return items.map((txt, i) => {
    const k = seg(t, start + i * 0.6, start + i * 0.6 + 0.4);
    const y = 520 + i * 250;
    return `<g opacity="${k > 0.05 ? 1 : 0}"><rect x="120" y="${y}" width="160" height="160" rx="${Math.min(sh.radius, 32)}" fill="${P.acc[i % 3]}"/>${svgText(200, y + 100, String(i + 1), 64, inkOn(P.acc[i % 3]), design.typography.displayFont)}<rect x="300" y="${y}" width="660" height="160" rx="${Math.min(sh.radius, 32)}" fill="${P.surface}"/>${svgText(340, y + 96, txt, fitFont(txt, 40, 580), inkOn(P.surface), design.typography.bodyFont, "start")}</g>`;
  }).join("");
}
