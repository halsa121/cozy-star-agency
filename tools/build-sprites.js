#!/usr/bin/env node
/* ==========================================================
 * build-sprites.js — đọc các file Piskel trong art/ và sinh
 * js/core/sprites.js cho game (chạy: npm run build:sprites).
 *
 *  - art/chibi-*.piskel : các bộ phận nhân vật 32×48. Màu trong
 *    Piskel là "màu mẫu"; mỗi màu ứng với một ô bảng màu (da, tóc,
 *    áo…) để game tô lại theo từng nghệ sĩ. Mỗi chất liệu có 4 tông
 *    (sáng / nền / bóng / viền) nên viền mềm theo màu chứ không đen.
 *  - art/icons.piskel   : icon 16×16 thay emoji.
 *  - art/rooms.piskel   : nền phòng & phố 200×140.
 *    Hai file này giữ màu gốc, riêng nét viền màu mực được đổi thành
 *    tông đậm của mảng màu bên cạnh (softOutline) cho mềm hơn.
 *  Tên từng frame ghi trong phần Description của file Piskel:
 *    "frames: ten1,ten2,…"  (thứ tự = thứ tự frame).
 * ========================================================== */
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

const ROOT = path.join(__dirname, '..');
const ART = path.join(ROOT, 'art');
const OUT = path.join(ROOT, 'js', 'core', 'sprites.js');

/* Màu mẫu → ký hiệu bảng màu (phải khớp với AG.Avatar) */
const KEY = {
  // da: sáng / nền / bóng / viền      tóc: l h H q        áo: u t T V        màu nhấn: i a A j
  k: '#FFF3ED', s: '#FFE9DE', S: '#F2CAC1', Z: '#AD7C77', l: '#BF9785', h: '#8A4A32', H: '#864A41', q: '#5E342C',
  u: '#DCBFA4', t: '#C9A27E', T: '#B48B79', V: '#705349', i: '#DB8483', a: '#C8464C', A: '#B44754', j: '#7A3238',
  // quần/váy: r p P y      giày: g f F d      phụ kiện: n c C D
  r: '#AF9789', p: '#6E4A3A', P: '#714A46', y: '#513430', g: '#A48B7E', f: '#5A3426', F: '#623A38', d: '#482A27',
  n: '#93827E', c: '#3A2426', C: '#4B2E38', D: '#3A2327',
  // mắt: E mi/đồng tử, e mống mắt, v mống mắt sáng, w trắng, W trắng bóng | miệng m M | má hồng b | nét tối o
  E: '#2D3131', e: '#4E9A7A', v: '#8CBDA9', w: '#FFFFFF', W: '#E4DCE0', m: '#D85F6E', M: '#B67C7F', b: '#FFBCB9', o: '#4A3038',
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const KEYS = Object.entries(KEY).map(([k, h]) => [k, rgb(h)]);
const warned = new Set();
function letter(r, g, b, a, where) {
  if (a < 8) return '.';
  if (a < 200) return 'x'; // bóng đổ bán trong suốt
  let best = null, bd = Infinity;
  for (const [k, [R, G, B]] of KEYS) {
    const d = (R - r) ** 2 + (G - g) ** 2 + (B - b) ** 2;
    if (d < bd) { bd = d; best = k; }
  }
  if (bd > 0) {
    const hex = '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
    if (!warned.has(hex)) { warned.add(hex); console.warn(`  ! ${where}: màu ${hex} không có trong bảng mẫu → dùng "${best}" (${KEY[best]})`); }
  }
  return best;
}

/** Đọc file .piskel → { names, w, h, frames: [Uint8 RGBA] } (gộp mọi layer) */
function readPiskel(file) {
  const doc = JSON.parse(fs.readFileSync(file, 'utf8')).piskel;
  const { width: w, height: h } = doc;
  const names = (doc.description.match(/frames:\s*([^\n]*)/) || [, ''])[1].split(',').map((s) => s.trim()).filter(Boolean);
  let frames = null;
  doc.layers.forEach((ls, li) => {
    const layer = typeof ls === 'string' ? JSON.parse(ls) : ls;
    if (doc.hiddenLayers && doc.hiddenLayers.includes(li)) return;
    const op = layer.opacity == null ? 1 : layer.opacity;
    if (!frames) frames = Array.from({ length: layer.frameCount }, () => new Uint8ClampedArray(w * h * 4));
    for (const chunk of layer.chunks) {
      const png = PNG.sync.read(Buffer.from(chunk.base64PNG.split(',')[1], 'base64'));
      chunk.layout.forEach((col, cx) => col.forEach((fi, cy) => {
        const dst = frames[fi];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const si = ((cy * h + y) * png.width + cx * w + x) * 4, di = (y * w + x) * 4;
          const a = (png.data[si + 3] / 255) * op;
          if (a <= 0) continue;
          for (let c = 0; c < 3; c++) dst[di + c] = Math.round(png.data[si + c] * a + dst[di + c] * (1 - a));
          dst[di + 3] = Math.round(255 * (a + (dst[di + 3] / 255) * (1 - a)));
        }
      }));
    }
  });
  if (names.length !== frames.length) console.warn(`  ! ${path.basename(file)}: ${frames.length} frame nhưng ${names.length} tên`);
  return { names, w, h, frames };
}

/** Frame → { x, y, r: [hàng ký hiệu] } (cắt theo khung bao) */
function toRows(buf, w, h, where) {
  const g = [];
  for (let y = 0; y < h; y++) {
    let row = '';
    for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; row += letter(buf[i], buf[i + 1], buf[i + 2], buf[i + 3], where); }
    g.push(row);
  }
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }));
  if (x1 < 0) return { x: 0, y: 0, r: [] };
  return { x: x0, y: y0, r: g.slice(y0, y1 + 1).map((row) => row.slice(x0, x1 + 1)) };
}

/* Viền mềm cho icon & nền phòng: mỗi điểm viền màu mực (#5C4B51) đổi thành
 * tông đậm của mảng màu nằm cạnh nó, giống cách nhân vật được tô. */
const INK = [0x5c, 0x4b, 0x51];
const DEEP = [0x3a, 0x22, 0x28];
function softOutline(src, w, h) {
  const buf = Uint8ClampedArray.from(src);
  const isInk = (i) => src[i + 3] > 200 && Math.abs(src[i] - INK[0]) + Math.abs(src[i + 1] - INK[1]) + Math.abs(src[i + 2] - INK[2]) < 6;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (!isInk(i)) continue;
    const seen = new Map();
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const X = x + dx, Y = y + dy;
      if ((!dx && !dy) || X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const j = (Y * w + X) * 4;
      if (src[j + 3] < 200 || isInk(j)) continue;
      const k = (src[j] << 16) | (src[j + 1] << 8) | src[j + 2];
      seen.set(k, (seen.get(k) || 0) + (dx && dy ? 1 : 2));
    }
    let best = null, n = 0;
    for (const [k, c] of seen) if (c > n) { n = c; best = k; }
    const base = best == null ? [0x8a, 0x6e, 0x76] : [best >> 16, (best >> 8) & 255, best & 255];
    const lum = (0.3 * base[0] + 0.59 * base[1] + 0.11 * base[2]) / 255;
    const t = best == null ? 0.3 : lum > 0.55 ? 0.62 : 0.55;
    for (let c = 0; c < 3; c++) buf[i + c] = Math.round(base[c] * (1 - t) + DEEP[c] * t);
  }
  return buf;
}

function toDataURL(buf, w, h) {
  const png = new PNG({ width: w, height: h });
  png.data = Buffer.from(buf);
  return 'data:image/png;base64,' + PNG.sync.write(png).toString('base64');
}

const chibi = {};
const images = {};
let size = null;
for (const f of fs.readdirSync(ART).filter((n) => n.endsWith('.piskel')).sort()) {
  const p = readPiskel(path.join(ART, f));
  const base = f.replace(/\.piskel$/, '');
  console.log(`- ${f}: ${p.frames.length} frame (${p.w}×${p.h})`);
  if (!base.startsWith('chibi-')) {
    images[base] = {};
    p.names.forEach((n, i) => { images[base][n] = toDataURL(softOutline(p.frames[i], p.w, p.h), p.w, p.h); });
  } else {
    size = [p.w, p.h];
    const part = base.slice(6).replace(/-([a-z])/g, (_, c) => c.toUpperCase()); // hair-front → hairFront
    chibi[part] = {};
    p.names.forEach((n, i) => { chibi[part][n] = toRows(p.frames[i], p.w, p.h, `${f}#${n}`); });
  }
}

const out = `/* Tự sinh bởi tools/build-sprites.js từ art/*.piskel — đừng sửa tay, hãy sửa file Piskel rồi chạy: npm run build:sprites */
AG.SPR = ${JSON.stringify({ size, chibi, ...images })};
`;
fs.writeFileSync(OUT, out);
console.log(`→ ${path.relative(ROOT, OUT)} (${(out.length / 1024).toFixed(1)} KB)`);
