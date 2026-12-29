// Generates Vapz app assets: icon.png, splash.png, adaptive-icon.png, favicon.png
// Pure Node.js (zlib) — no external deps. Vaporwave/party aesthetic: coral (#FF6B6B),
// teal (#4ECDC4), indigo (#6C5CE7), berry (#FF5C8A) on warm background (#FFF7F2).
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';

const OUT = path.resolve('assets');
fs.mkdirSync(OUT, { recursive: true });

const CORAL = [0xff, 0x6b, 0x6b];
const TEAL = [0x4e, 0xcd, 0xc4];
const INDIGO = [0x6c, 0x5c, 0xe7];
const BERRY = [0xff, 0x5c, 0x8a];
const BG = [0xff, 0xf7, 0xf2];
const WHITE = [0xff, 0xff, 0xff];

function computeCrc(table, crc, buf, off, len) {
  let c = crc ^ -1;
  for (let i = off; i < off + len; i++) c = (c >>> 8) ^ table[(c ^ buf[i]) & 0xff];
  return c ^ -1;
}

function makeCrcTable() {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
}

const CRC_TAB = makeCrcTable();

function chunk(type, data) {
  const len = data.length;
  const buf = Buffer.alloc(len + 12);
  buf.writeUInt32BE(len, 0);
  buf.write(type, 4, 4, 'ascii');
  data.copy(buf, 8);
  const crc = computeCrc(CRC_TAB, 0, buf, 4, len + 4);
  buf.writeUInt32BE(crc >>> 0, len + 8);
  return buf;
}

function png({ width, height, px }) {
  // px: function(x, y) -> [r,g,b,a]
  const rowBytes = width * 4 + 1;
  const rawLen = rowBytes * height;
  const raw = Buffer.alloc(rawLen);
  let off = 0;
  for (let y = 0; y < height; y++) {
    raw[off++] = 0; // filter none
    for (let x = 0; x < width; x++) {
      const [r, g, b, a = 255] = px(x, y);
      raw[off++] = r;
      raw[off++] = g;
      raw[off++] = b;
      raw[off++] = a;
    }
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

function gradientFill({ w, h, stops, cx = 0.5, cy = 0.5 }) {
  const maxR = Math.sqrt(cx * cx + cy * cy) * w;
  return (x, y) => {
    const dx = (x / w) - cx;
    const dy = (y / h) - cy;
    const d = Math.sqrt(dx * dx + dy * dy) / maxR;
    const t = Math.min(Math.max(d, 0), 1);
    // find segment
    let seg = stops[stops.length - 1];
    for (let i = 0; i < stops.length - 1; i++) {
      if (t >= stops[i][0] && t <= stops[i + 1][0]) {
        seg = [stops[i], stops[i + 1]];
        break;
      }
    }
    const [a, b] = seg;
    const s = (t - a[0]) / (b[0] - a[0] || 1);
    const c = s * s * (3 - 2 * s); // smoothstep
    return a[1].map((v, i) => Math.round(v + (b[1][i] - v) * c)).concat([255]);
  };
}

function circle({ cx, cy, r, color }) {
  return (x, y) => {
    const dx = x - cx;
    const dy = y - cy;
    return dx * dx + dy * dy <= r * r ? color.concat([255]) : null;
  };
}

function roundedRect({ w, h, r, fill, stroke, strokeW = 0 }) {
  return (x, y) => {
    const inside = x >= r && x < w - r && y >= r && y < h - r ||
      (x - r) * (x - r) + (y - r) * (y - r) <= r * r ||
      (x - (w - r)) * (x - (w - r)) + (y - r) * (y - r) <= r * r ||
      (x - r) * (x - r) + (y - (h - r)) * (y - (h - r)) <= r * r ||
      (x - (w - r)) * (x - (w - r)) + (y - (h - r)) * (y - (h - r)) <= r * r;
    if (!inside) return null;
    if (stroke && x >= r && x < w - r && y >= r && y < h - r) {
      const nearEdge =
        Math.min(y, h - 1 - y, x, w - 1 - x) < strokeW / 2;
      if (nearEdge) return stroke.concat([255]);
    }
    return fill.concat([255]);
  };
}

function textGlyph({ cx, cy, size, char, color }) {
  // Simple dot-matrix font for a few chars used as fallback emoji-ish marks
  const font = {
    'V': [[1,0,0,0,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,1,0,1],[0,1,0,1,0],[0,1,0,1,0],[0,0,1,0,0]],
    'a': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[0,0,0,0,0]],
    'p': [[1,1,1,1,0],[1,0,0,0,1],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[0,0,0,0,0]],
    'z': [[1,1,1,1,1],[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,1,0,0,0],[1,1,1,1,1],[0,0,0,0,0]],
  };
  const grid = font[char];
  if (!grid) return null;
  const cell = size / 7;
  const ox = cx - (grid[0].length * cell) / 2;
  const oy = cy - (grid.length * cell) / 2;
  return (x, y) => {
    const gx = Math.floor((x - ox) / cell);
    const gy = Math.floor((y - oy) / cell);
    if (gx >= 0 && gx < grid[0].length && gy >= 0 && gy < grid.length && grid[gy][gx]) {
      return color.concat([255]);
    }
    return null;
  };
}

function compose(ps) {
  return (x, y) => {
    let out = BG.concat([255]);
    for (const p of ps) {
      const c = p(x, y);
      if (c) out = c;
    }
    return out;
  };
}

// ---------- icon.png (1024x1024 app icon) ----------
const ICON = 1024;
const iconBg = gradientFill({ w: ICON, h: ICON, stops: [[0, BG], [0.35, [0xff, 0xec, 0xe3]], [1, [0xff, 0xf7, 0xf2]]] });
const icon = compose([
  (_x, _y) => iconBg(_x, _y),
  circle({ cx: ICON * 0.5, cy: ICON * 0.5, r: ICON * 0.42, color: INDIGO }),
  circle({ cx: ICON * 0.5, cy: ICON * 0.5, r: ICON * 0.34, color: BERRY }),
  circle({ cx: ICON * 0.46, cy: ICON * 0.46, r: ICON * 0.26, color: CORAL }),
  circle({ cx: ICON * 0.54, cy: ICON * 0.54, r: ICON * 0.26, color: TEAL }),
  textGlyph({ cx: ICON * 0.5, cy: ICON * 0.52, size: ICON * 0.5, char: 'V', color: WHITE }),
]);
fs.writeFileSync(path.join(OUT, 'icon.png'), png({ width: ICON, height: ICON, px: icon }));

// ---------- adaptive-icon.png (1024x1024 foreground) ----------
const ADAPT = 1024;
const adaptive = compose([
  circle({ cx: ADAPT * 0.5, cy: ADAPT * 0.5, r: ADAPT * 0.42, color: INDIGO }),
  circle({ cx: ADAPT * 0.46, cy: ADAPT * 0.46, r: ADAPT * 0.27, color: CORAL }),
  circle({ cx: ADAPT * 0.54, cy: ADAPT * 0.54, r: ADAPT * 0.27, color: TEAL }),
  textGlyph({ cx: ADAPT * 0.5, cy: ADAPT * 0.52, size: ADAPT * 0.55, char: 'V', color: WHITE }),
]);
fs.writeFileSync(path.join(OUT, 'adaptive-icon.png'), png({ width: ADAPT, height: ADAPT, px: adaptive }));

// ---------- splash.png (1242x2208 launch screen) ----------
const SPLASH_W = 1242, SPLASH_H = 2208;
const splashBg = gradientFill({ w: SPLASH_W, h: SPLASH_H, stops: [[0, BG], [1, [0xff, 0xf0, 0xe6]]] });
const splash = compose([
  (_x, _y) => splashBg(_x, _y),
  circle({ cx: SPLASH_W * 0.5, cy: SPLASH_H * 0.38, r: SPLASH_H * 0.18, color: INDIGO }),
  circle({ cx: SPLASH_W * 0.5, cy: SPLASH_H * 0.38, r: SPLASH_H * 0.12, color: BERRY }),
  circle({ cx: SPLASH_W * 0.55, cy: SPLASH_H * 0.34, r: SPLASH_H * 0.10, color: CORAL }),
  circle({ cx: SPLASH_W * 0.45, cy: SPLASH_H * 0.42, r: SPLASH_H * 0.10, color: TEAL }),
  textGlyph({ cx: SPLASH_W * 0.5, cy: SPLASH_H * 0.50, size: SPLASH_H * 0.12, char: 'V', color: WHITE }),
  textGlyph({ cx: SPLASH_W * 0.5, cy: SPLASH_H * 0.62, size: SPLASH_H * 0.035, char: 'V', color: [0x99,0x88,0xaa] }),
  textGlyph({ cx: SPLASH_W * 0.5 + SPLASH_H * 0.012, cy: SPLASH_H * 0.62, size: SPLASH_H * 0.035, char: 'a', color: [0x99,0x88,0xaa] }),
  textGlyph({ cx: SPLASH_W * 0.5 + SPLASH_H * 0.024, cy: SPLASH_H * 0.62, size: SPLASH_H * 0.035, char: 'p', color: [0x99,0x88,0xaa] }),
  textGlyph({ cx: SPLASH_W * 0.5 + SPLASH_H * 0.034, cy: SPLASH_H * 0.62, size: SPLASH_H * 0.035, char: 'z', color: [0x99,0x88,0xaa] }),
]);
fs.writeFileSync(path.join(OUT, 'splash.png'), png({ width: SPLASH_W, height: SPLASH_H, px: splash }));

// ---------- favicon.png (32x32) ----------
const FAV = 32;
const favicon = compose([
  (_x, _y) => (_x < FAV && _y < FAV) ? CORAL.concat([255]) : null,
  circle({ cx: FAV / 2, cy: FAV / 2, r: FAV / 3, color: WHITE }),
]);
fs.writeFileSync(path.join(OUT, 'favicon.png'), png({ width: FAV, height: FAV, px: favicon }));

console.log('Generated assets:');
fs.readdirSync(OUT).forEach((f) => {
  const stat = fs.statSync(path.join(OUT, f));
  console.log(`  ${f} — ${(stat.size / 1024).toFixed(1)} KB`);
});
