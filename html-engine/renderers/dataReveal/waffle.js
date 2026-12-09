import { clamp, seg } from "../helpers.js";
export const id = "waffle";
export const block = "dataReveal";
export function render({ t, data, design }) {
  const P = design.palette;
  const sh = design.shape;
  const cfg = design.blocks.dataReveal;
  const cols = cfg.cols || 10;
  const rows = Math.round(100 / cols);
  const cell = Math.min(760 / cols, 420 / rows);
  const gx = 540 - (cols * cell) / 2;
  const gy = (design.composition.chart.cy || 960) - (rows * cell) / 2;
  const total = Math.max(1, data.total || 10000);
  const items = data.items || [];
  const f1 = Math.abs(items[0]?.value || 0) / total;
  const f2 = Math.abs(items[1]?.value || 0) / total;
  const nr = Math.max(1, Math.round((1 - f1 - f2) * 100));
  const nb = Math.round(f2 * 100);
  let out = "";
  for (let i = 0; i < 100; i++) {
    const c = i % cols;
    const r = rows - 1 - Math.floor(i / cols);
    const cat = i < nr ? 0 : i < nr + nb ? 1 : 2;
    const col = P.acc[cat];
    const u = cat === 2 ? seg(t, 4.8, 6.2) : cat === 1 ? seg(t, 6.8, 8.2) : 0;
    const x = gx + c * cell + cell / 2;
    const y = gy + r * cell + cell / 2 - 80 * u;
    const sz = cell * 0.82 * (1 - 0.35 * u);
    const op = clamp(1 - u, 0.08, 1);
    out += cfg.round
      ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(sz / 2).toFixed(1)}" fill="${col}" opacity="${op.toFixed(2)}" stroke="${P.ink}" stroke-width="${sh.strokeWidth / 2}"/>`
      : `<rect x="${(x - sz / 2).toFixed(1)}" y="${(y - sz / 2).toFixed(1)}" width="${sz.toFixed(1)}" height="${sz.toFixed(1)}" rx="${Math.min(sh.radius, sz / 2).toFixed(1)}" fill="${col}" opacity="${op.toFixed(2)}" stroke="${P.ink}" stroke-width="${sh.strokeWidth / 2}"/>`;
  }
  return out;
}
