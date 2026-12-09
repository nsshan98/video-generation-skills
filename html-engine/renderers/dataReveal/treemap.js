import { seg, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "treemap";
export const block = "dataReveal";
export function render({ t, data, design }) {
  const P = design.palette;
  const sh = design.shape;
  const W = 840;
  const H = 380;
  const x0 = 120;
  const y0 = (design.composition.chart.cy || 960) - H / 2;
  const total = Math.max(1, data.total || 10000);
  const items = data.items || [];
  const f1 = Math.abs(items[0]?.value || 0) / total;
  const f2 = Math.abs(items[1]?.value || 0) / total;
  const fr = Math.max(0.08, 1 - f1 - f2);
  const wR = Math.max(120, W * fr);
  const wRest = W - wR - 12;
  const h1 = Math.max(80, H * (f1 / Math.max(0.01, f1 + f2)) - 6);
  const h2 = H - h1 - 12;
  const rx = Math.min(sh.radius, 24);
  const e1 = seg(t, 4.8, 5.8);
  const e2 = seg(t, 6.8, 7.8);
  let out = `<rect x="${x0}" y="${y0}" width="${wR.toFixed(1)}" height="${H}" rx="${rx}" fill="${P.acc[0]}" stroke="${P.ink}" stroke-width="${sh.strokeWidth}"/>`;
  out += svgText(x0 + wR / 2, y0 + H / 2, data.remainLabel || "বাকি", fitFont(data.remainLabel || "বাকি", 34, wR - 20), inkOn(P.acc[0]), design.typography.bodyFont);
  if (items[0]) {
    const f1Col = e1 > 0.5 ? P.surface : P.acc[1];
    out += `<g><rect x="${(x0 + wR + 12).toFixed(1)}" y="${y0}" width="${wRest.toFixed(1)}" height="${h1.toFixed(1)}" rx="${rx}" fill="${f1Col}" stroke="${P.ink}" stroke-width="${sh.strokeWidth}"/>${svgText(x0 + wR + 12 + wRest / 2, y0 + h1 / 2 + 8, items[0].label, fitFont(items[0].label, 30, wRest - 20), inkOn(f1Col), design.typography.bodyFont)}</g>`;
  }
  if (items[1]) {
    const f2Col = e2 > 0.5 ? P.surface : P.acc[2];
    out += `<g><rect x="${(x0 + wR + 12).toFixed(1)}" y="${(y0 + h1 + 12).toFixed(1)}" width="${wRest.toFixed(1)}" height="${h2.toFixed(1)}" rx="${rx}" fill="${f2Col}" stroke="${P.ink}" stroke-width="${sh.strokeWidth}"/>${svgText(x0 + wR + 12 + wRest / 2, y0 + h1 + 12 + h2 / 2 + 8, items[1].label, fitFont(items[1].label, 30, wRest - 20), inkOn(f2Col), design.typography.bodyFont)}</g>`;
  }
  return out;
}
