import { seg, bnMoney, inkOn, fitFont, svgText, surfaceContrastHex } from "../helpers.js";
export const id = "stacked-bar-h";
export const block = "dataReveal";
export function render({ t, data, design }) {
  const P = design.palette;
  const sh = design.shape;
  const cy = design.composition.chart.cy || 1000;
  const w = Math.min(920, design.composition.chart.width || 880);
  const x0 = (1080 - w) / 2;
  const h = 110;
  const total = Math.max(1, data.total || 10000);
  const items = data.items || [];
  const sumDed = items.reduce((a, b) => a + Math.abs(b.value), 0);
  const rem = Math.max(0, total - sumDed);
  const rx = Math.min(sh.radius, h / 2);
  let out = "";
  let cx = x0;
  const remW = Math.max(80, (rem / total) * w);
  const c0 = surfaceContrastHex(P.acc[0], 5.6);
  out += `<rect x="${cx.toFixed(1)}" y="${cy}" width="${remW.toFixed(1)}" height="${h}" rx="${rx}" fill="${c0}" stroke="${P.ink}" stroke-width="${sh.strokeWidth}"/>`;
  if (remW > 110) out += svgText(cx + remW / 2, cy + h * 0.62, data.remainLabel || "বাকি", fitFont(data.remainLabel || "বাকি", 34, remW - 20), inkOn(c0), design.typography.bodyFont);
  cx += remW;
  items.forEach((it, idx) => {
    const iw = Math.max(60, (Math.abs(it.value) / total) * w);
    const col = surfaceContrastHex(P.acc[(idx + 1) % 3], 5.6);
    const drop = seg(t, 4.8 + idx * 1.8, 5.8 + idx * 1.8);
    const dx = (x0 - cx + idx * 30) * drop;
    const dy = (170 + idx * 140) * drop;
    out += `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})"><rect x="${cx.toFixed(1)}" y="${cy}" width="${iw.toFixed(1)}" height="${h}" rx="${rx}" fill="${col}" stroke="${P.ink}" stroke-width="${sh.strokeWidth}"/>${iw > 100 ? svgText(cx + iw / 2, cy + h * 0.62, it.label, fitFont(it.label, 30, iw - 20), inkOn(col), design.typography.bodyFont) : ""}</g>`;
    cx += iw;
  });
  return out;
}
