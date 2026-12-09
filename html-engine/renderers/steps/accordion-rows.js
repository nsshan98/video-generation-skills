import { seg, fitFont, svgText } from "../helpers.js";
export const id = "accordion-rows";
export const block = "steps";
export function render({ t, data, design }) {
  const P = design.palette;
  const sh = design.shape;
  const items = (data.items || []).slice(0, 3);
  const start = data.start || 0;
  return items.map((txt, i) => {
    const k = seg(t, start + i * 0.6, start + i * 0.6 + 0.4);
    const y = 560 + i * 200;
    return `<g opacity="${k > 0.05 ? 1 : 0}"><rect x="100" y="${y}" width="880" height="150" rx="${Math.min(sh.radius, 24)}" fill="${P.surface}"/><rect x="100" y="${y}" width="18" height="150" rx="9" fill="${P.acc[i % 3]}"/>${svgText(150, y + 88, txt, fitFont(txt, 40, 780), inkOn(P.surface), design.typography.bodyFont, "start")}</g>`;
  }).join("");
}
