import { seg, bnMoney, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "stacked-bar-v";
export const block = "dataReveal";
export function render({ t, data, design }) {
  const P = design.palette;
  const sh = design.shape;
  const cy = design.composition.chart.cy || 960;
  const totalH = 420;
  const y0 = cy - totalH / 2;
  const bw = 260;
  const x0 = 540 - bw / 2;
  const total = Math.max(1, data.total || 10000);
  const items = data.items || [];
  const sumDed = items.reduce((a, b) => a + Math.abs(b.value), 0);
  const rem = Math.max(0, total - sumDed);
  let curY = y0;
  let out = "";
  const remH = Math.max(88, (rem / total) * totalH);
  out += `<rect x="${x0}" y="${curY.toFixed(1)}" width="${bw}" height="${remH.toFixed(1)}" rx="${Math.min(sh.radius, 24)}" fill="${P.acc[0]}" stroke="${P.ink}" stroke-width="${sh.strokeWidth}"/>`;
  out += svgText(540, curY + remH * 0.58, data.remainLabel || "বাকি", fitFont(data.remainLabel || "বাকি", 30, bw - 36), inkOn(P.acc[0]), design.typography.bodyFont);
  curY += remH;
  items.forEach((it, idx) => {
    const ih = Math.max(76, (Math.abs(it.value) / total) * totalH);
    const col = P.acc[(idx + 1) % 3];
    const e = seg(t, 4.8 + idx * 1.8, 5.8 + idx * 1.8);
    out += `<g transform="translate(${(180 * e * (idx % 2 ? 1 : -1)).toFixed(1)} 0)"><rect x="${x0}" y="${curY.toFixed(1)}" width="${bw}" height="${ih.toFixed(1)}" rx="${Math.min(sh.radius, 24)}" fill="${col}" stroke="${P.ink}" stroke-width="${sh.strokeWidth}"/>${svgText(540, curY + ih * 0.58, `${it.label} ${bnMoney(-Math.abs(it.value))}`, fitFont(`${it.label} ${bnMoney(-Math.abs(it.value))}`, 28, bw - 36), inkOn(col), design.typography.bodyFont)}</g>`;
    curY += ih;
  });
  return out;
}
