import { seg, fitFont, svgText, inkOn, ensureContrastHex } from "../helpers.js";
export const id = "chevron-flow";
export const block = "steps";
export function render({ t, data, design }) {
  const P = design.palette;
  const items = (data.items || []).slice(0, 3);
  const start = data.start || 0;
  const arCol = ensureContrastHex(P.acc[0], P.bg, 5.2);
  return items.map((txt, i) => {
    const k = seg(t, start + i * 0.7, start + i * 0.7 + 0.45);
    const y = 540 + i * 270;
    const arrow = i < items.length - 1 ? svgText(540, y + 215, "↓", 56, arCol, design.typography.displayFont) : "";
    return `<g opacity="${k > 0.05 ? 1 : 0}"><rect x="140" y="${y}" width="800" height="150" rx="28" fill="${P.surface}" stroke="${P.ink}" stroke-width="${Math.max(2, design.shape.strokeWidth)}"/>${svgText(540, y + 90, txt, fitFont(txt, 42, 720), inkOn(P.surface), design.typography.bodyFont)}${arrow}</g>`;
  }).join("");
}
