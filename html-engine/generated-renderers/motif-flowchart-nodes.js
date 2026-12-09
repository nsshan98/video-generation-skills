// Motif-inspired Explainer Steps: connected flowchart nodes with animated pulse
import { seg, inkOn, fitFont, svgText } from "../renderers/helpers.js";
export const id = "motif-flowchart-nodes";
export const block = "steps";
export function render({ t, data, design }) {
  const P = design.palette;
  const items = (data.items || []).slice(0, 3);
  const start = data.start || 0;
  return items.map((txt, i) => {
    const k = seg(t, start + i * 0.65, start + i * 0.65 + 0.45);
    const y = 520 + i * 260;
    const x = i % 2 === 0 ? 120 : 220;
    const w = 740;
    const col = P.acc[i % 3];
    const conn = i < items.length - 1
      ? `<path d="M540 ${y + 150} L540 ${y + 260}" stroke="${P.acc[0]}" stroke-width="6" stroke-dasharray="10 8" opacity="${k.toFixed(2)}"/>`
      : "";
    return `${conn}<g opacity="${k > 0.05 ? 1 : 0}"><rect x="${x}" y="${y}" width="${w}" height="150" rx="28" fill="${P.surface}" stroke="${col}" stroke-width="5"/><circle cx="${x + 64}" cy="${y + 75}" r="32" fill="${col}"/>${svgText(x + 64, y + 87, String(i + 1), 32, inkOn(col), design.typography.displayFont)}${svgText(x + 120, y + 87, txt, fitFont(txt, 38, w - 150), inkOn(P.surface), design.typography.bodyFont, "start")}</g>`;
  }).join("");
}
