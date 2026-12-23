"use client";

import { useEffect, useRef } from "react";

/*
 * Architectural Specimen Sheet: 12 minimal line-drawn architectural fragments
 * (arches, cantilevers, plans, plinths, and apertures) in a 100 × 100 box.
 * `sticker()` renders each fragment on warm archival paper with a fine shadow
 * as an SVG data URL once, and the WebGL2 fluid only moves textures after that.
 */

const O = `stroke="#171712" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"`;
const T = `stroke="#171712" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"`;

export const art: Record<string, string> = {
  arch: `<path d="M22 86V46a28 28 0 0 1 56 0v40z" fill="#e9e2d0" ${O}/><path d="M35 86V48a15 15 0 0 1 30 0v38z" fill="#171712" opacity=".12"/><path d="M35 86V48a15 15 0 0 1 30 0v38" fill="none" ${T}/>`,
  courtyard: `<rect x="16" y="16" width="68" height="68" fill="#efe9da" ${O}/><rect x="33" y="33" width="34" height="34" fill="#2d558f" opacity=".22"/><rect x="33" y="33" width="34" height="34" fill="none" ${T}/><line x1="16" y1="50" x2="33" y2="50" ${T}/><line x1="67" y1="50" x2="84" y2="50" ${T}/>`,
  gable: `<path d="M16 82V46L50 18l34 28v36z" fill="#e6decb" ${O}/><rect x="41" y="54" width="18" height="28" fill="#c7bda6" ${T}/><line x1="50" y1="18" x2="50" y2="42" ${T}/>`,
  stair: `<rect x="16" y="20" width="68" height="60" fill="#f2ecde" ${O}/><path d="M26 70h12V58h12V46h12V34h12" fill="none" ${O}/><line x1="26" y1="32" x2="56" y2="32" stroke="#b07358" stroke-width="1.6" stroke-dasharray="3 3"/>`,
  column: `<rect x="28" y="16" width="44" height="8" fill="#dfd7c4" ${O}/><rect x="34" y="24" width="32" height="52" fill="#ede6d5" ${O}/><line x1="42" y1="24" x2="42" y2="76" ${T}/><line x1="50" y1="24" x2="50" y2="76" ${T}/><line x1="58" y1="24" x2="58" y2="76" ${T}/><rect x="26" y="76" width="48" height="8" fill="#dfd7c4" ${O}/>`,
  cantilever: `<rect x="14" y="32" width="72" height="18" fill="#d8cfba" ${O}/><rect x="44" y="50" width="26" height="32" fill="#ebe4d2" ${O}/><line x1="14" y1="41" x2="86" y2="41" ${T}/>`,
  oculus: `<rect x="18" y="18" width="64" height="64" fill="#eae3d1" ${O}/><circle cx="50" cy="50" r="19" fill="#13160b" opacity=".12"/><circle cx="50" cy="50" r="19" fill="none" ${O}/><line x1="36" y1="36" x2="64" y2="64" stroke="#b07358" stroke-width="1.5" stroke-dasharray="3 3"/>`,
  louvre: `<rect x="20" y="16" width="60" height="68" fill="#efe9da" ${O}/>${[28, 39, 50, 61, 72].map((y) => `<line x1="26" y1="${y}" x2="74" y2="${y}" ${T}/>`).join("")}`,
  compass: `<circle cx="50" cy="50" r="32" fill="#f3ede0" ${O}/><line x1="50" y1="12" x2="50" y2="88" ${T}/><line x1="12" y1="50" x2="88" y2="50" ${T}/><polygon points="50,24 56,50 50,45 44,50" fill="#171712"/>`,
  plinth: `<polygon points="24,34 54,22 78,34 48,46" fill="#f5f0e4" ${O}/><polygon points="24,34 48,46 48,80 24,68" fill="#dfd7c4" ${O}/><polygon points="48,46 78,34 78,68 48,80" fill="#c9bfa9" ${O}/>`,
  vessel: `<path d="M40 24h20l-3 12c9 7 12 20 8 34-2 6-6 12-15 12s-13-6-15-12c-4-14-1-27 8-34z" fill="#c89e7e" ${O}/><ellipse cx="50" cy="24" rx="10" ry="3" fill="#efe8d8" ${T}/>`,
  lamp: `<polygon points="26,50 36,22 64,22 74,50" fill="#e5d7b8" ${O}/><rect x="46" y="50" width="8" height="24" fill="#6d4e34" ${O}/><rect x="34" y="74" width="32" height="8" rx="2" fill="#573d28" ${O}/>`,
};

export const stickerNames = Object.keys(art);

/** One architectural fragment on archival paper with a soft shadow, as a data URL for an <img>. */
export function sticker(name: string, lift = 0.85) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 124 124" width="248" height="248"><defs><filter id="cut" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="3.2" result="edge"/><feFlood flood-color="#f6f1e4"/><feComposite in2="edge" operator="in" result="border"/><feGaussianBlur in="edge" stdDeviation="${2.8 * lift}"/><feOffset dy="${3.2 * lift}" result="blur"/><feFlood flood-color="#13160b" flood-opacity="${0.24 * lift}"/><feComposite in2="blur" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="border"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#cut)">${art[name]}</g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

type Props = {
  /** What the fluid is made of: minimal SDF architectural primitives, or architectural paper fragments. */
  look?: "shapes" | "stickers";
  /** Which architectural fragments to use, by name from the sheet; all of them by default. */
  stickers?: string[];
  /** How many pieces there are, as a share of the screen they would cover packed side by side, 0 to 1. */
  fill?: number;
  /** A fragment's size as a share of the screen's shorter side (stickers only). */
  size?: number;
  /** The architectural shapes' colour (shapes only). */
  color?: string;
  className?: string;
};

// Both looks draw instanced quads; each instance is x, y, angle and kind, positions in device pixels.
const VERT = `#version 300 es
in vec2 aCorner;
in vec4 aItem;
in float aScale;
uniform vec2 uView;
uniform float uHalf;
uniform vec2 uGrid;
out vec2 vP;
out vec2 vUv;
flat out float vKind;
void main() {
  float c = cos(aItem.z), s = sin(aItem.z);
  vec2 p = aCorner * uHalf * aScale;
  p = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
  vec2 at = aItem.xy + p;
  vP = aCorner;
  vKind = aItem.w;
  float col = mod(aItem.w, uGrid.x);
  float row = floor(aItem.w / uGrid.x);
  vUv = (vec2(col, row) + aCorner * 0.5 + 0.5) / uGrid;
  gl_Position = vec4(at.x / uView.x * 2.0 - 1.0, 1.0 - at.y / uView.y * 2.0, 0.0, 1.0);
}`;

// Minimal architectural SDF primitives: Roman arch, monolith slab, pitched gable, and drafting crosshair.
const SHAPES = `#version 300 es
precision highp float;
in vec2 vP;
in vec2 vUv;
flat in float vKind;
uniform vec3 uColor;
out vec4 o;
float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float arch(vec2 p) {
  float base = box(p - vec2(0.0, 0.2), vec2(0.46, 0.42));
  float cap = length(p - vec2(0.0, -0.22)) - 0.46;
  return min(base, cap);
}
float gable(vec2 p) {
  const float k = 1.7320508;
  p.y += 0.16;
  p.x = abs(p.x) - 0.68;
  p.y = p.y + 0.68 / k;
  if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
  p.x -= clamp(p.x, -1.36, 0.0);
  return -length(p) * sign(p.y);
}
void main() {
  float d;
  if (vKind < 0.5) d = arch(vP);
  else if (vKind < 1.5) d = box(vP, vec2(0.32, 0.68)) - 0.02;
  else if (vKind < 2.5) d = gable(vP);
  else d = min(box(vP, vec2(0.72, 0.09)), box(vP, vec2(0.09, 0.72)));
  float a = 1.0 - smoothstep(-fwidth(d), fwidth(d), d);
  o = vec4(uColor, 1.0) * a;
}`;

// The architectural fragments, sampled from one atlas.
const STICKERS = `#version 300 es
precision highp float;
in vec2 vP;
in vec2 vUv;
flat in float vKind;
uniform sampler2D uAtlas;
out vec4 o;
void main() { o = texture(uAtlas, vUv); }`;

/**
 * A screen that fills with a tactile fluid of minimal architectural pieces. As it comes into view,
 * the pieces pour from the center into a settling bed, reacting smoothly to pointer motion.
 */
export function StickerFlood({
  look = "shapes",
  stickers = stickerNames,
  fill = 0.24,
  size = 0.085,
  color = "#eee6c7",
  className = "",
}: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const names = stickers.join(",");

  useEffect(() => {
    const host = box.current!;
    const el = canvas.current!;
    const gl = el.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const useStickers = look === "stickers";
    const list = names.split(",").filter((n) => stickerNames.includes(n));
    if (useStickers && !list.length) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn("StickerFlood shader:", gl.getShaderInfoLog(s));
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, useStickers ? STICKERS : SHAPES);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, "aCorner");
    gl.bindAttribLocation(prog, 1, "aItem");
    gl.bindAttribLocation(prog, 2, "aScale");
    gl.linkProgram(prog);
    const u = Object.fromEntries(["uView", "uHalf", "uGrid", "uAtlas", "uColor"].map((k) => [k, gl.getUniformLocation(prog, k)]));
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const corners = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const itemBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, itemBuf);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 20, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 20, 16);
    gl.vertexAttribDivisor(2, 1);
    const probe = document.createElement("canvas").getContext("2d")!;
    probe.fillStyle = color;
    probe.fillRect(0, 0, 1, 1);
    const rgb = Array.from(probe.getImageData(0, 0, 1, 1).data.slice(0, 3)).map((v) => v / 255);

    const atlas = gl.createTexture()!;
    const gridCols = Math.max(1, Math.ceil(Math.sqrt(list.length)));
    const gridRows = Math.max(1, Math.ceil(list.length / gridCols));
    const images = useStickers
      ? list.map((name) => {
          const img = new Image();
          img.decoding = "async";
          img.src = sticker(name, 0.7);
          return img;
        })
      : [];
    let ready = !useStickers;
    const paintAtlas = () => {
      if (!useStickers) return;
      const cellPx = Math.ceil(half * 2 * dpr);
      const c = document.createElement("canvas");
      c.width = cellPx * gridCols;
      c.height = cellPx * gridRows;
      const g = c.getContext("2d")!;
      images.forEach((img, i) => {
        if (img.complete && img.naturalWidth) g.drawImage(img, (i % gridCols) * cellPx, Math.floor(i / gridCols) * cellPx, cellPx, cellPx);
      });
      gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ready = true;
    };

    let W = 0;
    let H = 0;
    let dpr = 1;
    let half = 6;
    let gap = 18;
    let lo = 6;
    let h = 43;
    let rest = 1;
    let n = 0;
    let x = new Float32Array(0);
    let y = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let xp = new Float32Array(0);
    let yp = new Float32Array(0);
    let ang = new Float32Array(0);
    let spin = new Float32Array(0);
    let kind = new Float32Array(0);
    let crowd = new Float32Array(0);
    let age = new Float32Array(0);
    let leaving = new Float32Array(0);
    let laneOf = new Float32Array(0);
    let bx = new Float32Array(0);
    let by = new Float32Array(0);
    let draw = new Float32Array(0);
    let poured = 0;
    let pouring = false;
    let cols = 1;
    let rows = 1;
    let count = new Int32Array(0);
    let start = new Int32Array(0);
    let sorted = new Int32Array(0);
    let home = new Int32Array(0);
    const nb = new Int32Array(256);
    const nw = new Float32Array(256);
    const nx = new Float32Array(256);
    const ny = new Float32Array(256);
    const nd = new Float32Array(256);

    const STEP = 1 / 120;
    const G = 5200 * STEP * STEP;
    const K = 0.04;
    const KN = 0.12;
    const PULL = 0.6;
    const VISC = 0.12;
    const POUR = 0.7;
    const FRESH = 0.35 / STEP;
    const GROW = 0.6 / STEP;
    const HOLD = 4;
    const LINES = 4;
    const FAN = 0.42;
    const SPOUT_V = 420;
    const LEAVE = 0.2 / STEP;

    const layout = () => {
      W = host.clientWidth;
      H = host.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.max(1, Math.round(W * dpr));
      el.height = Math.max(1, Math.round(H * dpr));
      if (useStickers) {
        const sz = Math.max(34, Math.min(W, H) * size);
        half = sz * 0.62;
        gap = sz * 0.86;
        lo = sz * 0.5;
      } else {
        gap = Math.min(24, Math.max(13, Math.min(W, H) * 0.026));
        half = gap * 0.34;
        lo = gap * 0.4;
      }
      h = gap * 2.4;
      rest = 0;
      for (let a = -4; a <= 4; a++)
        for (let b = -4; b <= 4; b++) {
          const q = Math.hypot((a + (b % 2) * 0.5) * gap, b * gap * 0.866) / h;
          if (q > 0 && q < 1) rest += (1 - q) ** 2;
        }
      n = Math.min(useStickers ? 420 : 2800, Math.floor((W * H * fill) / (gap * gap * 0.866)));
      cols = Math.ceil(W / h) + 1;
      rows = Math.ceil(H / h) + 1;
      count = new Int32Array(cols * rows);
      start = new Int32Array(cols * rows + 1);
      sorted = new Int32Array(n);
      home = new Int32Array(n);
      x = new Float32Array(n);
      y = new Float32Array(n);
      vx = new Float32Array(n);
      vy = new Float32Array(n);
      xp = new Float32Array(n);
      yp = new Float32Array(n);
      ang = new Float32Array(n);
      spin = new Float32Array(n);
      kind = new Float32Array(n);
      crowd = new Float32Array(n);
      age = new Float32Array(n).fill(1e6);
      leaving = new Float32Array(n);
      laneOf = new Float32Array(n);
      bx = new Float32Array(n);
      by = new Float32Array(n);
      draw = new Float32Array(n * 5);
      for (let i = 0; i < n; i++) {
        ang[i] = Math.random() * Math.PI * 2;
        const f = i / n;
        kind[i] = useStickers ? (i * 5) % list.length : f < 0.25 ? 3 : f < 0.5 ? 1 : f < 0.75 ? 0 : 2;
      }
      if (reduced) {
        const per = Math.max(1, Math.floor((W - gap * 0.5) / gap));
        for (let i = 0; i < n; i++) {
          const row = Math.floor(i / per);
          x[i] = xp[i] = Math.min(W - lo, lo + (i % per) * gap + (row % 2) * gap * 0.5);
          y[i] = yp[i] = H - lo - row * gap * 0.866;
        }
        poured = n;
      } else poured = 0;
      gl.bindBuffer(gl.ARRAY_BUFFER, itemBuf);
      gl.bufferData(gl.ARRAY_BUFFER, draw.byteLength, gl.DYNAMIC_DRAW);
      if (useStickers && images.every((img) => img.complete)) paintAtlas();
    };

    const pourSome = () => {
      const each = Math.max(1, Math.round(n / (POUR / STEP)));
      for (let k = 0; k < each && poured < n; k++) {
        const i = poured++;
        x[i] = xp[i] = W / 2 + (Math.random() - 0.5) * gap * 0.3;
        y[i] = yp[i] = H * 0.7 + (Math.random() - 0.5) * gap * 0.3;
        vx[i] = vy[i] = 0;
        age[i] = 0;
      }
    };

    const pointer = { x: -9999, y: -9999, lx: -9999, ly: -9999, vx: 0, vy: 0, on: false };
    let holding = false;
    let held = 0;
    const holdPour = () => {
      held++;
      for (let lane = 0; lane < LINES; lane++) {
        const every = Math.max(HOLD, Math.round((LINES / STEP) / (n * 0.25)));
        if ((held + lane * 3) % every) continue;
        let pick = -1;
        let low = -1;
        for (let t = 0; t < 40; t++) {
          const i = (Math.random() * n) | 0;
          if (leaving[i] > 0 || age[i] < GROW) continue;
          if (y[i] > low) {
            low = y[i];
            pick = i;
          }
        }
        if (pick >= 0) {
          leaving[pick] = LEAVE;
          laneOf[pick] = ((lane - (LINES - 1) / 2) / ((LINES - 1) / 2)) * FAN;
        }
      }
    };

    let pace = 0;
    const reach = () => Math.min(W, H) * (0.01 + 0.13 * Math.min(1, pace / 70)) + gap * 0.4;

    const step = () => {
      const vmax = 4000 * STEP;
      if (pouring && poured < n) pourSome();
      const m0 = poured;
      for (let i = 0; i < m0; i++) age[i]++;
      if (holding && poured === n) holdPour();
      for (let i = 0; i < m0; i++)
        if (leaving[i] > 0 && --leaving[i] <= 0) {
          leaving[i] = 0;
          const a = laneOf[i] + (Math.random() - 0.5) * 0.04;
          x[i] = xp[i] = pointer.x;
          y[i] = yp[i] = pointer.y;
          vx[i] = Math.sin(a) * SPOUT_V * STEP;
          vy[i] = Math.cos(a) * SPOUT_V * STEP;
          age[i] = 0;
        }
      for (let i = 0; i < m0; i++) {
        const slow = Math.abs(vx[i]) + Math.abs(vy[i]);
        const keep = slow < 0.6 && crowd[i] > rest * 0.85 ? 0.8 : 0.999;
        vx[i] *= keep;
        vy[i] = vy[i] * keep + G;
        const v = Math.hypot(vx[i], vy[i]);
        if (v > vmax) {
          vx[i] *= vmax / v;
          vy[i] *= vmax / v;
        }
        xp[i] = x[i];
        yp[i] = y[i];
        x[i] += vx[i];
        y[i] += vy[i];
      }
      count.fill(0);
      for (let i = 0; i < m0; i++) {
        const c = Math.min(cols - 1, Math.max(0, (x[i] / h) | 0)) + Math.min(rows - 1, Math.max(0, (y[i] / h) | 0)) * cols;
        home[i] = c;
        count[c]++;
      }
      start[0] = 0;
      for (let c = 0; c < cols * rows; c++) start[c + 1] = start[c] + count[c];
      count.fill(0);
      for (let i = 0; i < m0; i++) sorted[start[home[i]] + count[home[i]]++] = i;
      const h2 = h * h;
      const touch = gap * 0.8;
      const scale = 0.5 * h * (13 / gap);
      const cap = gap * 0.2;
      for (let i = 0; i < m0; i++) {
        const cx = home[i] % cols;
        const cy = (home[i] / cols) | 0;
        let rho = 0;
        let rhoN = 0;
        let m = 0;
        for (let yy = cy - 1; yy <= cy + 1; yy++) {
          if (yy < 0 || yy >= rows) continue;
          for (let xx = cx - 1; xx <= cx + 1; xx++) {
            if (xx < 0 || xx >= cols) continue;
            const c = xx + yy * cols;
            for (let a = start[c]; a < start[c + 1]; a++) {
              const j = sorted[a];
              if (j === i) continue;
              const dx = x[j] - x[i];
              const dy = y[j] - y[i];
              const q2 = (dx * dx + dy * dy) / h2;
              if (q2 >= 1 || q2 < 1e-9) continue;
              const q = Math.sqrt(q2);
              const w = 1 - q;
              rho += w * w;
              rhoN += w * w * w;
              if (m < 256) {
                const d = q * h;
                nb[m] = j;
                nw[m] = w;
                nx[m] = dx / d;
                ny[m] = dy / d;
                nd[m] = d;
                m++;
              }
            }
          }
        }
        crowd[i] = rho;
        const P = (rho > rest ? K : K * PULL) * (rho - rest);
        const PN = KN * rhoN;
        let sx = 0;
        let sy = 0;
        for (let k = 0; k < m; k++) {
          const w = nw[k];
          let D = (P * w + PN * w * w) * scale;
          if (nd[k] < touch) D += (touch - nd[k]) * 0.25;
          const j0 = nb[k];
          const soft = Math.min(age[i], age[j0]) / FRESH;
          if (soft < 1) {
            D *= soft * soft;
            if (D < 0) D = 0;
          }
          if (D > cap) D = cap;
          else if (D < -cap) D = -cap;
          const j = nb[k];
          const jy = ny[k] * D;
          x[j] += nx[k] * D;
          y[j] += age[j] < FRESH && jy < 0 ? 0 : jy;
          sx -= nx[k] * D;
          sy -= ny[k] * D;
        }
        if (age[i] < FRESH && sy < 0) sy = 0;
        const st = Math.hypot(sx, sy);
        if (st > gap * 0.5) {
          sx *= (gap * 0.5) / st;
          sy *= (gap * 0.5) / st;
        }
        x[i] += sx;
        y[i] += sy;
      }
      const pr = reach();
      const sxp = pointer.x - pointer.lx;
      const syp = pointer.y - pointer.ly;
      const sl = sxp * sxp + syp * syp;
      for (let i = 0; i < m0; i++) {
        if (pointer.on && !holding && age[i] > FRESH) {
          const t = sl > 0 ? Math.min(1, Math.max(0, ((x[i] - pointer.lx) * sxp + (y[i] - pointer.ly) * syp) / sl)) : 1;
          const px = pointer.lx + sxp * t;
          const py = pointer.ly + syp * t;
          const dx = x[i] - px;
          const dy = y[i] - py;
          const d = Math.hypot(dx, dy) || 1e-3;
          if (d < pr) {
            x[i] = px + (dx / d) * pr;
            y[i] = py + (dy / d) * pr;
          }
        }
        if (x[i] < lo) x[i] = lo;
        else if (x[i] > W - lo) x[i] = W - lo;
        if (y[i] < lo) y[i] = lo;
        else if (y[i] > H - lo) y[i] = H - lo;
        vx[i] = x[i] - xp[i];
        vy[i] = y[i] - yp[i];
        const sp = Math.hypot(vx[i], vy[i]);
        if (sp > vmax) {
          vx[i] *= vmax / sp;
          vy[i] *= vmax / sp;
        }
        spin[i] += (vx[i] * 0.02 - spin[i]) * 0.1;
        ang[i] += spin[i];
      }
      for (let i = 0; i < m0; i++) {
        const cx = home[i] % cols;
        const cy = (home[i] / cols) | 0;
        let ax = 0;
        let ay = 0;
        let wt = 0;
        for (let yy = cy - 1; yy <= cy + 1; yy++) {
          if (yy < 0 || yy >= rows) continue;
          for (let xx = cx - 1; xx <= cx + 1; xx++) {
            if (xx < 0 || xx >= cols) continue;
            const c = xx + yy * cols;
            for (let a = start[c]; a < start[c + 1]; a++) {
              const j = sorted[a];
              if (j === i) continue;
              const q = Math.hypot(x[j] - x[i], y[j] - y[i]) / h;
              if (q >= 1) continue;
              const w = 1 - q;
              ax += vx[j] * w;
              ay += vy[j] * w;
              wt += w;
            }
          }
        }
        if (wt > 0 && age[i] > FRESH) {
          bx[i] = vx[i] + (ax / wt - vx[i]) * VISC;
          by[i] = vy[i] + (ay / wt - vy[i]) * VISC;
        } else {
          bx[i] = vx[i];
          by[i] = vy[i];
        }
      }
      for (let i = 0; i < m0; i++) {
        vx[i] = bx[i];
        vy[i] = by[i];
      }
    };

    const show = () => {
      gl.viewport(0, 0, el.width, el.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!ready || !poured) return;
      for (let i = 0; i < poured; i++) {
        const t = Math.min(1, age[i] / GROW);
        const grow = 0.5 + 0.5 * t * t * (3 - 2 * t);
        const speed = Math.hypot(vx[i], vy[i]) / STEP;
        const swell = 1 + Math.min(0.75, speed / 2000);
        draw[i * 5] = x[i] * dpr;
        draw[i * 5 + 1] = y[i] * dpr;
        draw[i * 5 + 2] = ang[i];
        draw[i * 5 + 3] = kind[i];
        draw[i * 5 + 4] = grow * swell * (leaving[i] > 0 ? leaving[i] / LEAVE : 1);
      }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, itemBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, draw, 0, poured * 5);
      if (useStickers) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, atlas);
        gl.uniform1i(u.uAtlas, 0);
      } else gl.uniform3f(u.uColor, rgb[0], rgb[1], rgb[2]);
      gl.uniform2f(u.uView, el.width, el.height);
      gl.uniform1f(u.uHalf, half * dpr);
      gl.uniform2f(u.uGrid, gridCols, gridRows);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, poured);
    };

    let raf = 0;
    let running = false;
    let visible = false;
    let then = 0;
    let carry = 0;
    let calm = 0;
    let lastMove = 0;
    let disposed = false;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      carry += dt;
      const total = Math.max(1, Math.min(4, Math.round(carry / STEP)));
      pace += (Math.hypot(pointer.x - pointer.lx, pointer.y - pointer.ly) - pace) * 0.35;
      const fromX = pointer.lx;
      const fromY = pointer.ly;
      const toX = pointer.x;
      const toY = pointer.y;
      let steps = 0;
      while (carry >= STEP && steps < 4) {
        pointer.lx = fromX + ((toX - fromX) * steps) / total;
        pointer.ly = fromY + ((toY - fromY) * steps) / total;
        pointer.x = fromX + ((toX - fromX) * (steps + 1)) / total;
        pointer.y = fromY + ((toY - fromY) * (steps + 1)) / total;
        step();
        carry -= STEP;
        steps++;
      }
      if (steps === 4) carry = 0;
      pointer.x = pointer.lx = toX;
      pointer.y = pointer.ly = toY;
      show();
      let fast = 0;
      for (let i = 0; i < poured; i += 3) fast = Math.max(fast, Math.abs(vx[i]) + Math.abs(vy[i]));
      calm = fast < 0.3 && poured === n ? calm + dt : 0;
      if (!visible || (calm > 1 && now - lastMove > 1500 && !holding)) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (running || !visible || disposed || !ready) return;
      running = true;
      calm = 0;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      const b = host.getBoundingClientRect();
      const px = e.clientX - b.left;
      const py = e.clientY - b.top;
      if (!pointer.on) {
        pointer.lx = px;
        pointer.ly = py;
      }
      pointer.x = px;
      pointer.y = py;
      pointer.on = true;
      lastMove = performance.now();
      wake();
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      if (e.button !== 0 && e.pointerType === "mouse") return;
      holding = true;
      wake();
    };
    const onLeave = () => {
      pointer.on = false;
      holding = false;
    };
    const onUp = (e: PointerEvent) => {
      holding = false;
      if (e.pointerType === "touch") onLeave();
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerdown", onDown);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerup", onUp);

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !pouring && !reduced && ready) {
          pouring = true;
          lastMove = performance.now();
        }
        if (visible && !reduced) wake();
        else if (visible) show();
      },
      { threshold: 0.35 },
    );
    io.observe(host);
    let timer = 0;
    let first = true;
    const ro = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        layout();
        if (pouring) poured = reduced ? n : 0;
        show();
        wake();
      }, 150);
    });
    ro.observe(host);

    layout();
    show();
    if (useStickers)
      Promise.all(images.map((img) => img.decode().catch(() => undefined))).then(() => {
        if (disposed) return;
        paintAtlas();
        show();
        if (visible && !reduced) {
          pouring = true;
          lastMove = performance.now();
          wake();
        }
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerup", onUp);
      gl.deleteTexture(atlas);
      gl.deleteBuffer(corners);
      gl.deleteBuffer(itemBuf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [look, names, fill, size, color]);

  return (
    <div ref={box} className={`relative h-svh w-full touch-none overflow-hidden select-none ${className}`}>
      <canvas
        ref={canvas}
        role="img"
        aria-label="Interactive particle fluid of minimal architectural forms"
        className="absolute inset-0 size-full"
      />
    </div>
  );
}

export default StickerFlood;
