import { seg, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "bubbles";
export const block = "dataReveal";
export function render({ t, data, design }) {
  const P = design.palette;
  const sh = design.shape;
  const cy = design.composition.chart.cy || 960;
  const total = Math.max(1, data.total || 10000);
  const items = data.items || [];
  const f1 = Math.abs(items[0]?.value || 0) / total;
  const f2 = Math.abs(items[1]?.value || 0) / total;
  const fr = Math.max(0.08, 1 - f1 - f2);
  const R0 = 190;
  const e1 = seg(t, 4.8, 6.0);
  const e2 = seg(t, 6.8, 8.0);
  const rr = R0 * Math.sqrt(fr);
  const r1 = R0 * Math.sqrt(Math.max(0.05, f1));
  const r2 = R0 * Math.sqrt(Math.max(0.05, f2));
  const sw = Math.max(2, sh.strokeWidth);
  const curR = R0 + (rr - R0) * e1;
  let out = `<circle cx="540" cy="${(cy - 60 * e1).toFixed(1)}" r="${curR.toFixed(1)}" fill="${P.acc[0]}" stroke="${P.ink}" stroke-width="${sw}"/>`;
  out += svgText(540, cy - 60 * e1 + 10, data.remainLabel || "বাকি", fitFont(data.remainLabel || "বাকি", 28, curR * 1.15), inkOn(P.acc[0]), design.typography.bodyFont);
  if (e1 > 0.05 && items[0]) {
    const x1 = 540 - 230 * e1;
    const y1 = cy + 160 * e1;
    out += `<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="${(r1 * e1).toFixed(1)}" fill="${P.acc[1]}" stroke="${P.ink}" stroke-width="${sw}"/>`;
    if (e1 > 0.75) out += svgText(x1, y1 + 8, items[0].label, fitFont(items[0].label, 28, r1 * 1.25), inkOn(P.acc[1]), design.typography.bodyFont);
  }
  if (e2 > 0.05 && items[1]) {
    const x2 = 540 + 240 * e2;
    const y2 = cy + 165 * e2;
    out += `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${(r2 * e2).toFixed(1)}" fill="${P.acc[2]}" stroke="${P.ink}" stroke-width="${sw}"/>`;
    if (e2 > 0.75) out += svgText(x2, y2 + 8, items[1].label, fitFont(items[1].label, 28, r2 * 1.25), inkOn(P.acc[2]), design.typography.bodyFont);
  }
  return out;
}
