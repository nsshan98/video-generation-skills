// Deterministic HTML Scene Engine Core (no bundler, pure f(t))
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
export const bnFloat = (n) =>
  (Math.round(n * 10) / 10).toFixed(1).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

export function mixColor(cA, cB, k) {
  const u = clamp(k, 0, 1);
  const a = parseColorRgb(cA);
  const b = parseColorRgb(cB);
  return "rgb(" + a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(",") + ")";
}

export function parseColorRgb(c) {
  if (!c || typeof c !== "string") return [0, 0, 0];
  const s = c.trim();
  if (s.startsWith("#")) {
    const h = s.slice(1);
    if (h.length === 3) {
      return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
    }
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const m = s.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return [0, 0, 0];
}

export function relLumRgb(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const x = clamp(v / 255, 0, 1);
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastOf(cA, cB) {
  const lA = relLumRgb(parseColorRgb(cA));
  const lB = relLumRgb(parseColorRgb(cB));
  return (Math.max(lA, lB) + 0.05) / (Math.min(lA, lB) + 0.05);
}

export function inkFor(bg) {
  const dark = "rgb(5,8,10)";
  const light = "rgb(255,255,255)";
  return contrastOf(bg, light) >= contrastOf(bg, dark) ? light : dark;
}

export function surfaceContrastBg(bg, minRatio = 5.6) {
  const dark = "rgb(5,8,10)";
  const light = "rgb(255,255,255)";
  if (Math.max(contrastOf(bg, light), contrastOf(bg, dark)) >= minRatio) return bg;
  const rgb = parseColorRgb(bg);
  const towardDark = contrastOf(bg, light) >= contrastOf(bg, dark);
  const target = towardDark ? [5, 8, 10] : [255, 255, 255];
  for (let i = 1; i <= 20; i++) {
    const k = i / 20;
    const cand = `rgb(${Math.round(rgb[0] + (target[0] - rgb[0]) * k)},${Math.round(rgb[1] + (target[1] - rgb[1]) * k)},${Math.round(rgb[2] + (target[2] - rgb[2]) * k)})`;
    if (Math.max(contrastOf(cand, light), contrastOf(cand, dark)) >= minRatio) return cand;
  }
  return towardDark ? dark : light;
}

export function ensureContrast(fg, bg, minRatio = 5.0) {
  if (contrastOf(fg, bg) >= minRatio) return fg;
  const fgRgb = parseColorRgb(fg);
  const dark = [5, 8, 10];
  const light = [255, 255, 255];
  const target = contrastOf(bg, "rgb(255,255,255)") >= contrastOf(bg, "rgb(5,8,10)") ? light : dark;
  for (let i = 1; i <= 20; i++) {
    const k = i / 20;
    const cand = `rgb(${Math.round(fgRgb[0] + (target[0] - fgRgb[0]) * k)},${Math.round(fgRgb[1] + (target[1] - fgRgb[1]) * k)},${Math.round(fgRgb[2] + (target[2] - fgRgb[2]) * k)})`;
    if (contrastOf(cand, bg) >= minRatio) return cand;
  }
  return `rgb(${target[0]},${target[1]},${target[2]})`;
}

export function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function cameraAt(t, keyframes) {
  if (!keyframes || keyframes.length === 0) return { cx: 540, cy: 960, scale: 1 };
  if (t <= keyframes[0][0]) return { cx: keyframes[0][1], cy: keyframes[0][2], scale: keyframes[0][3] };
  for (let i = 0; i < keyframes.length - 1; i++) {
    const [t0, x0, y0, s0] = keyframes[i];
    const [t1, x1, y1, s1] = keyframes[i + 1];
    if (t >= t0 && t <= t1) {
      const u = seg(t, t0, t1);
      return {
        cx: x0 + (x1 - x0) * u,
        cy: y0 + (y1 - y0) * u,
        scale: s0 + (s1 - s0) * u,
      };
    }
  }
  const last = keyframes[keyframes.length - 1];
  return { cx: last[1], cy: last[2], scale: last[3] };
}

export function countUpAt(t, from, to, start, dur) {
  const u = seg(t, start, start + dur);
  return from + (to - from) * (1 - Math.pow(1 - u, 3));
}

export function designTime(t, design) {
  const m = design && design.motion;
  if (!m) return t;
  const spd = m.speed || 1;
  const scaled = t * spd;
  if (m.easing && m.easing.type === "stepped") {
    const fps = m.easing.fps || 12;
    return Math.floor(scaled * fps) / fps;
  }
  return scaled;
}

export function designEase(u, design) {
  const x = clamp(u, 0, 1);
  const m = design && design.motion && design.motion.easing;
  if (!m) return smooth(x);
  if (m.type === "spring") {
    const o = m.overshoot ?? 1.7;
    const y = x - 1;
    return 1 + (o + 1) * y * y * y + o * y * y;
  }
  if (m.type === "cubic-bezier" && Array.isArray(m.bezier)) {
    const [a, b, c, d] = m.bezier;
    let tt = x;
    for (let i = 0; i < 6; i++) {
      const xt = 3 * (1 - tt) * (1 - tt) * tt * a + 3 * (1 - tt) * tt * tt * c + tt * tt * tt;
      const dx = 3 * (1 - tt) * (1 - tt) * a + 6 * (1 - tt) * tt * (c - a) + 3 * tt * tt * (1 - c);
      if (Math.abs(dx) < 1e-4) break;
      tt = clamp(tt - (xt - x) / dx, 0, 1);
    }
    return 3 * (1 - tt) * (1 - tt) * tt * b + 3 * (1 - tt) * tt * tt * d + tt * tt * tt;
  }
  return smooth(x);
}

export function renderDesignBgSvg(design, t) {
  if (!design || !design.background || !design.palette) return "";
  const b = design.background;
  const P = design.palette;
  const sz = b.scale || 70;
  const off = (t * (b.speed || 20)) % sz;
  const op = b.opacity || 0.1;
  let pat = "";
  if (b.kind === "dots") pat = `<circle cx="${sz / 2}" cy="${sz / 2}" r="${sz / 10}" fill="${P.ink}" opacity="${(op * 1.8).toFixed(3)}"/>`;
  else if (b.kind === "lines") pat = `<line x1="0" y1="${sz / 2}" x2="${sz}" y2="${sz / 2}" stroke="${P.ink}" stroke-width="2" opacity="${(op * 1.5).toFixed(3)}"/>`;
  else if (b.kind === "grid") pat = `<path d="M${sz} 0H0V${sz}" fill="none" stroke="${P.ink}" stroke-width="1.5" opacity="${(op * 1.5).toFixed(3)}"/>`;
  else if (b.kind === "tri") pat = `<path d="M0 ${sz}L${sz / 2} 0L${sz} ${sz}Z" fill="${P.acc[1]}" opacity="${op.toFixed(3)}"/>`;
  let out = `<defs><linearGradient id="dbg" gradientTransform="rotate(${b.angle || 30} .5 .5)"><stop offset="0" stop-color="${P.bg}"/><stop offset="1" stop-color="${mixColor(P.bg, P.acc[0], 0.22)}"/></linearGradient><pattern id="dpat" width="${sz}" height="${sz}" patternUnits="userSpaceOnUse" patternTransform="translate(${off.toFixed(1)} ${(off * 0.6).toFixed(1)})">${pat}</pattern></defs><rect width="1080" height="1920" fill="url(#dbg)"/>`;
  if (b.kind !== "grad" && b.kind !== "blobs") out += `<rect width="1080" height="1920" fill="url(#dpat)"/>`;
  if (b.kind === "blobs") {
    const cnt = b.count || 7;
    for (let i = 0; i < cnt; i++) {
      const cx = ((i * 193 + t * (b.speed || 20) * (1 + (i % 3))) % 1280) - 100;
      const cy = (i * 311) % 1920;
      const r = 80 + ((i * 97) % 160);
      out += `<circle cx="${cx.toFixed(1)}" cy="${cy}" r="${r}" fill="${P.acc[i % 3]}" opacity="${(op * 1.3).toFixed(3)}"/>`;
    }
  }
  return out;
}

export function splitWords(text, start, end) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const totalWeight = words.reduce((acc, w) => acc + w.length + 1, 0);
  let cur = start;
  return words.map((w) => {
    const dur = ((end - start) * (w.length + 1)) / Math.max(1, totalWeight);
    const out = [cur, cur + dur, w];
    cur += dur;
    return out;
  });
}

export function renderWordSpans(words, t) {
  return words
    .map(([a, b, w]) => {
      const cls = t >= a && t < b ? "h" : t >= b ? "d" : "";
      return `<i class="${cls}">${w}</i>`;
    })
    .join(" ");
}

export function bezierCursorAt(t, waypoints, tapTimes = [], fadeIn = 0.25, fadeOut = 0.25) {
  if (!waypoints || waypoints.length < 2) return { visible: false, x: 0, y: 0, scale: 1, opacity: 0 };
  const tStart = waypoints[0][0];
  const tEnd = waypoints[waypoints.length - 1][0];
  let idx = -1;
  for (let i = 0; i < waypoints.length - 1; i++) {
    if (t >= waypoints[i][0] && t < waypoints[i + 1][0]) {
      idx = i;
      break;
    }
  }
  if (idx < 0) return { visible: false, x: 0, y: 0, scale: 1, opacity: 0 };
  const p0 = waypoints[idx];
  const p1 = waypoints[idx + 1];
  const u = seg(t, p0[0], p1[0]);
  const mx = (p0[1] + p1[1]) / 2 - (p1[2] - p0[2]) * 0.18;
  const my = (p0[2] + p1[2]) / 2 + (p1[1] - p0[1]) * 0.18;
  const x = (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * mx + u * u * p1[1];
  const y = (1 - u) * (1 - u) * p0[2] + 2 * (1 - u) * u * my + u * u * p1[2];
  const pressing = tapTimes.some((tp) => t > tp && t < tp + 0.15);
  const opacity = seg(t, tStart, tStart + fadeIn) * (1 - seg(t, tEnd - fadeOut, tEnd));
  return { visible: opacity > 0.01, x, y, scale: pressing ? 0.8 : 1, opacity };
}

export function spotlightAt(t, spots) {
  if (!spots || spots.length === 0) return { opacity: 0, rect: [0, 0, 0, 0] };
  let best = 0;
  let rect = spots[0][2];
  for (const [a, b, r] of spots) {
    const w = seg(t, a, a + 0.25) * (1 - seg(t, b - 0.25, b));
    if (w > best) {
      best = w;
      rect = r;
    }
  }
  return { opacity: best, rect };
}

const PARTICLE_COLORS = ["#fbbf24", "#34d399", "#60a5fa", "#f472b6", "#ffffff"];
export function buildParticlesHtml(count = 28, prefix = "pt") {
  let html = "";
  for (let i = 0; i < count; i++) {
    html += `<div class="a p" id="${prefix}${i}" style="background:${PARTICLE_COLORS[i % PARTICLE_COLORS.length]}"></div>`;
  }
  return html;
}

export function updateParticles(prefix, count, t, triggerT, ox, oy, enabled = true) {
  const tau = t - triggerT;
  const ok = enabled && tau > 0 && tau < 1.35;
  for (let i = 0; i < count; i++) {
    const el = document.getElementById(`${prefix}${i}`);
    if (!el) continue;
    if (!ok) {
      el.style.opacity = "0";
      continue;
    }
    const ang = i * 2.399;
    const vel = 260 + ((i * 37) % 280);
    el.style.opacity = String(1 - tau / 1.35);
    el.style.left = ox + Math.cos(ang) * vel * tau + "px";
    el.style.top = oy + Math.sin(ang) * vel * tau + 520 * tau * tau + "px";
    el.style.transform = `rotate(${i * 40 + tau * 400}deg)`;
  }
}

// Deterministic Web Audio SFX for live browser preview
let _ac = null;
let _noiseBuf = null;
function ensureAudio() {
  if (!_ac && typeof window !== "undefined") {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    _ac = new Ctx();
    _noiseBuf = _ac.createBuffer(1, _ac.sampleRate / 2, _ac.sampleRate);
    const d = _noiseBuf.getChannelData(0);
    const rnd = seededRand(1337);
    for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
  }
  if (_ac && _ac.state === "suspended") _ac.resume();
  return _ac;
}

const getSnd = () => (typeof window !== "undefined" && window.__DESIGN && window.__DESIGN.sound) || {};

function scheduleSfxOnContext(ctx, noiseBuf, when, kind, sd) {
  const oscAt = (f, v, d, delay = 0, wave = "sine") => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(f, when + delay);
    o.connect(g).connect(ctx.destination);
    const t0 = when + delay;
    g.gain.setValueAtTime(v, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + d);
    o.start(t0);
    o.stop(t0 + d + 0.02);
  };
  const noiseAt = (f0, f1, v, d) => {
    const s = ctx.createBufferSource();
    const b = ctx.createBiquadFilter();
    const g = ctx.createGain();
    s.buffer = noiseBuf;
    b.type = "bandpass";
    b.Q.value = 1.2;
    b.frequency.setValueAtTime(f0, when);
    b.frequency.exponentialRampToValueAtTime(f1, when + d);
    s.connect(b).connect(g).connect(ctx.destination);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(v, when + d * 0.4);
    g.gain.exponentialRampToValueAtTime(0.001, when + d);
    s.start(when);
    s.stop(when + d + 0.05);
  };
  const wv = sd.waveform || "sine";
  const bp = sd.basePitch || 680;
  const cr = sd.chimeRatio || 1.5;
  const dec = Math.max(0.25, sd.decay || 0.45);
  if (kind === "click") {
    noiseAt(sd.filterSweep?.[1] || 3000, 5000, 0.45, 0.05);
    oscAt(sd.clickFreq || 1100, 0.15, 0.05, 0, sd.waveform || "triangle");
  } else if (kind === "tick") {
    oscAt(sd.tickFreq || 1600, 0.06, 0.03, 0, sd.waveform || "square");
  } else if (kind === "whoosh") {
    noiseAt(sd.filterSweep?.[0] || 300, sd.filterSweep?.[1] || 2600, 0.35, 0.38);
  } else if (kind === "pop") {
    oscAt(bp, 0.12, 0.09, 0, wv);
    oscAt(bp * cr, 0.1, 0.09, 0.05, wv);
  } else if (kind === "chime") {
    oscAt(bp, 0.16, dec, 0, wv);
    oscAt(bp * cr, 0.14, dec + 0.1, 0.08, wv);
  } else if (kind === "bell") {
    oscAt(bp * 2, 0.14, 0.45, 0, "sine");
    oscAt(bp * 1.5, 0.12, 0.65, 0.12, "sine");
  }
}

export async function renderOfflineAudio(duration, events = []) {
  const sr = 44100;
  const len = Math.max(sr, Math.ceil(duration * sr));
  const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const ctx = new Off(1, len, sr);
  const nb = ctx.createBuffer(1, sr / 2, sr);
  const d = nb.getChannelData(0);
  const rnd = seededRand(1337);
  for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
  const sd = getSnd();
  for (const ev of events) {
    scheduleSfxOnContext(ctx, nb, Math.max(0.01, ev.t || 0), ev.k, sd);
  }
  const rendered = await ctx.startRendering();
  return Array.from(rendered.getChannelData(0));
}

export const sfx = {
  click() { const c = ensureAudio(); if (c) scheduleSfxOnContext(c, _noiseBuf, c.currentTime, "click", getSnd()); },
  tick() { const c = ensureAudio(); if (c) scheduleSfxOnContext(c, _noiseBuf, c.currentTime, "tick", getSnd()); },
  whoosh() { const c = ensureAudio(); if (c) scheduleSfxOnContext(c, _noiseBuf, c.currentTime, "whoosh", getSnd()); },
  pop() { const c = ensureAudio(); if (c) scheduleSfxOnContext(c, _noiseBuf, c.currentTime, "pop", getSnd()); },
  chime() { const c = ensureAudio(); if (c) scheduleSfxOnContext(c, _noiseBuf, c.currentTime, "chime", getSnd()); },
  bell() { const c = ensureAudio(); if (c) scheduleSfxOnContext(c, _noiseBuf, c.currentTime, "bell", getSnd()); },
};

export function mountEngine({ duration, events = [], onRender, initialT = 0 }) {
  const params = new URLSearchParams(location.search);
  const isExport = params.get("export") === "1";
  const initT = params.has("t") ? parseFloat(params.get("t") || "0") || 0 : initialT;

  let curT = clamp(initT, 0, duration);
  let prevT = curT;
  let playing = false;
  let speed = 1;
  let lastNow = 0;

  const setTime = (t) => {
    curT = clamp(t, 0, duration);
    onRender(curT, isExport);
  };

  window.__engine = {
    setTime,
    duration,
    events,
    ready: true,
    renderOfflineAudio: () => renderOfflineAudio(duration, events),
  };

  if (isExport) {
    document.body.classList.add("export-mode");
    setTime(initT);
    return { setTime, isExport, startPlayback: () => { } };
  }

  // Interactive preview mode
  const wrap = document.getElementById("wrap");
  const stage = document.getElementById("stage");
  const fit = () => {
    if (wrap && stage) {
      stage.style.transform = `scale(${wrap.clientWidth / 1080})`;
    }
  };
  if (wrap && typeof ResizeObserver !== "undefined") {
    new ResizeObserver(fit).observe(wrap);
    fit();
  }

  const plBtn = document.getElementById("pl");
  const goBtn = document.getElementById("go");
  const rpBtn = document.getElementById("rp");
  const scEl = document.getElementById("sc");
  const spEl = document.getElementById("sp");
  const taEl = document.getElementById("ta");
  let first = true;

  const syncUi = () => {
    if (plBtn) plBtn.textContent = playing ? "❚❚ থামান" : "▶ চালান";
    if (goBtn) goBtn.style.display = playing || !first ? "none" : "flex";
  };

  const start = () => {
    if (curT >= duration - 0.01) curT = 0;
    playing = true;
    first = false;
    if (!taEl || taEl.checked) ensureAudio();
    prevT = curT;
    syncUi();
  };

  if (plBtn) plBtn.onclick = () => (playing ? ((playing = false), syncUi()) : start());
  if (goBtn) goBtn.onclick = start;
  if (rpBtn) rpBtn.onclick = () => { curT = 0; prevT = 0; start(); };
  if (scEl) {
    scEl.max = String(duration);
    scEl.oninput = () => {
      curT = parseFloat(scEl.value) || 0;
      prevT = curT;
      first = false;
      syncUi();
    };
  }
  if (spEl) spEl.onchange = (e) => { speed = parseFloat(e.target.value) || 1; };

  const tick = (now) => {
    const dt = lastNow ? Math.min(0.1, (now - lastNow) / 1000) : 0;
    lastNow = now;
    if (playing) {
      prevT = curT;
      curT += dt * speed;
      if (curT >= duration) {
        curT = duration;
        playing = false;
        syncUi();
      }
      if (!taEl || taEl.checked) {
        for (const ev of events) {
          if (ev.t > prevT && ev.t <= curT && sfx[ev.k]) sfx[ev.k]();
        }
      }
    }
    setTime(curT);
    if (scEl) scEl.value = String(curT);
    requestAnimationFrame(tick);
  };

  syncUi();
  setTime(curT);
  requestAnimationFrame(tick);
  return { setTime, isExport, jumpTo: (t) => { curT = clamp(t, 0, duration); prevT = curT; first = false; playing = false; start(); } };
}
