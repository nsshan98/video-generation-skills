import { seg, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "pills-stagger";
export const block = "steps";
export function render({ t, data, design }) {
  const P = design.palette;
  const items = (data.items || []).slice(0, 3);
  const start = data.start || 0;
  return items.map((txt, i) => {
    const k = seg(t, start + i * 0.65, start + i * 0.65 + 0.4);
    const y = 580 + i * 230;
    const dx = (1 - k) * (i % 2 ? 120 : -120);
    const c = P.acc[i % 3];
    return `<g opacity="${k > 0.05 ? 1 : 0}" transform="translate(${dx.toFixed(1)} 0)"><rect x="120" y="${y}" width="840" height="140" rx="70" fill="${c}"/>${svgText(540, y + 84, `${i + 1}. ${txt}`, fitFont(txt, 42, 740), inkOn(c), design.typography.bodyFont)}</g>`;
  }).join("");
}
