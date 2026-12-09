// Pure deterministic SVG/math helpers for block renderers
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (u) => {
  const x = clamp(u, 0, 1);
  return x * x * (3 - 2 * x);
};
export const seg = (t, a, b) => smooth((t - a) / Math.max(0.0001, b - a));
export const backOut = (u) => {
  const x = clamp(u, 0, 1) - 1;
  return 1 + 2.70158 * x * x * x + 1.70158 * x * x;
};

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
export const bnNum = (n) =>
  String(Math.round(n)).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
export const bnMoney = (n, prefix = "৳") => {
  const abs = Math.abs(Math.round(n));
  const s = abs.toLocaleString("en-IN").replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
  return (n < 0 ? "−" : "") + prefix + s;
};

export function inkOn(hex) {
  const h = hex.replace("#", "");
  const lum = [0, 2, 4]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  const L = 0.2126 * lum[0] + 0.7152 * lum[1] + 0.0722 * lum[2];
  return (1.05 / (L + 0.05)) >= ((L + 0.05) / 0.05) ? "#ffffff" : "#05080a";
}

function hexToRgbArr(hex) {
  const h = (hex || "#000000").replace("#", "");
  const full = h.length === 3 ? h[0] + h[0] + h[1] + h[1] + h[2] + h[2] : h;
  return [parseInt(full.slice(0, 2), 16) || 0, parseInt(full.slice(2, 4), 16) || 0, parseInt(full.slice(4, 6), 16) || 0];
}

function relLumHex(hex) {
  const c = hexToRgbArr(hex).map((v) => {
    const x = clamp(v / 255, 0, 1);
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

export function contrastHex(a, b) {
  const la = relLumHex(a);
  const lb = relLumHex(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function ensureContrastHex(fg, bg, minRatio = 4.8) {
  if (contrastHex(fg, bg) >= minRatio) return fg;
  const a = hexToRgbArr(fg);
  const targetHex = contrastHex("#ffffff", bg) >= contrastHex("#05080a", bg) ? "#ffffff" : "#05080a";
  const b = hexToRgbArr(targetHex);
  for (let i = 1; i <= 20; i++) {
    const k = i / 20;
    const hex = "#" + [0, 1, 2].map((j) => Math.round(a[j] + (b[j] - a[j]) * k).toString(16).padStart(2, "0")).join("");
    if (contrastHex(hex, bg) >= minRatio) return hex;
  }
  return targetHex;
}

export function surfaceContrastHex(bg, minRatio = 5.2) {
  if (Math.max(contrastHex("#ffffff", bg), contrastHex("#05080a", bg)) >= minRatio) return bg;
  const a = hexToRgbArr(bg);
  const towardDark = contrastHex("#ffffff", bg) >= contrastHex("#05080a", bg);
  const targetHex = towardDark ? "#05080a" : "#ffffff";
  const b = hexToRgbArr(targetHex);
  for (let i = 1; i <= 20; i++) {
    const k = i / 20;
    const hex = "#" + [0, 1, 2].map((j) => Math.round(a[j] + (b[j] - a[j]) * k).toString(16).padStart(2, "0")).join("");
    if (Math.max(contrastHex(hex, "#ffffff"), contrastHex(hex, "#05080a")) >= minRatio) return hex;
  }
  return targetHex;
}

export function fitFont(text, maxSize, maxWidth) {
  const len = Math.max(1, String(text || "").length);
  return Math.max(20, Math.min(maxSize, maxWidth / (len * 0.6)));
}

export function svgText(x, y, text, size, fill, font, anchor = "middle", extra = "") {
  const esc = String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size.toFixed(1)}" fill="${fill}" font-family="'${font}','Hind Siliguri',sans-serif" font-weight="700" text-anchor="${anchor}" ${extra}>${esc}</text>`;
}
