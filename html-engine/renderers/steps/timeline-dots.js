import { seg, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "timeline-dots";
export const block = "steps";
export function render({ t, data, design }) {
  const P = design.palette;
  const items = (data.items || []).slice(0, 3);
  const start = data.start || 0;
  let out = `<line x1="180" y1="580" x2="180" y2="1180" stroke="${P.acc[0]}" stroke-width="6" opacity="0.4"/>`;
  items.forEach((txt, i) => {
    const k = seg(t, start + i * 0.7, start + i * 0.7 + 0.4);
    const y = 600 + i * 270;
    out += `<g opacity="${k > 0.05 ? 1 : 0}"><circle cx="180" cy="${y}" r="36" fill="${P.acc[i % 3]}"/>${svgText(180, y + 12, String(i + 1), 34, inkOn(P.acc[i % 3]), design.typography.displayFont)}<rect x="234" y="${y - 44}" width="750" height="88" rx="18" fill="${P.surface}"/>${svgText(260, y + 14, txt, fitFont(txt, 42, 700), inkOn(P.surface), design.typography.bodyFont, "start")}</g>`;
  });
  return out;
}
