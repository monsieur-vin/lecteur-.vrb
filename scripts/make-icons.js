/* Génère les icônes PNG de l'application sans dépendance externe.
   Dessine une pousse (🌱) sur un fond apaisé, encodage PNG via zlib. */

const zlib = require("zlib");
const fs = require("fs");
const path = require("path");

function mix(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

// Ellipse pivotée : renvoie une valeur < 1 si (x,y) est dedans.
function ellipse(x, y, cx, cy, rx, ry, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const dx = x - cx, dy = y - cy;
  const xr = dx * c + dy * s;
  const yr = -dx * s + dy * c;
  return (xr * xr) / (rx * rx) + (yr * yr) / (ry * ry);
}

function drawIcon(size, padding) {
  const data = Buffer.alloc(size * size * 4);
  const bgTop = [0x6f, 0x93, 0xa6];
  const bgBottom = [0x46, 0x63, 0x72];
  const leafLight = [0x9c, 0xbf, 0x9c];
  const leafDark = [0x6f, 0x92, 0x6f];
  const stemCol = [0x7f, 0xa0, 0x7f];

  const r = size * 0.22; // rayon des coins arrondis
  const cx = size / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;

      // Masque coins arrondis (fond plein sinon, pour icône maskable)
      let inside = true;
      const corners = [
        [r, r], [size - r, r], [r, size - r], [size - r, size - r],
      ];
      if ((x < r || x > size - r) && (y < r || y > size - r)) {
        const cxn = x < r ? r : size - r;
        const cyn = y < r ? r : size - r;
        if (Math.hypot(x - cxn, y - cyn) > r) inside = false;
      }
      if (!inside) { data[i + 3] = 0; continue; }

      // Fond dégradé
      let col = mix(bgTop, bgBottom, y / size);

      // Zone de dessin (padding pour version maskable)
      const s = size - padding * 2;
      const px = (x - padding) / s; // 0..1
      const py = (y - padding) / s;

      if (px >= 0 && px <= 1 && py >= 0 && py <= 1) {
        const ux = px * size; // coords dans l'espace icône
        const uy = py * size;

        // Tige
        const stemW = size * 0.03;
        const stemTop = size * 0.42;
        const stemBot = size * 0.78;
        if (uy > stemTop && uy < stemBot && Math.abs(ux - cx) < stemW) {
          col = stemCol;
        }

        // Feuille gauche
        if (ellipse(ux, uy, cx - size * 0.11, size * 0.44, size * 0.14, size * 0.065, -0.7) < 1) {
          col = leafDark;
        }
        // Feuille droite
        if (ellipse(ux, uy, cx + size * 0.11, size * 0.40, size * 0.15, size * 0.07, 0.7) < 1) {
          col = leafLight;
        }
        // Petite feuille centrale haute
        if (ellipse(ux, uy, cx, size * 0.30, size * 0.05, size * 0.11, 0) < 1) {
          col = leafLight;
        }
      }

      data[i] = col[0];
      data[i + 1] = col[1];
      data[i + 2] = col[2];
      data[i + 3] = 255;
    }
  }
  return data;
}

// --- Encodage PNG ---
function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (~c) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}
function encodePNG(size, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;   // bit depth
  ihdr[9] = 6;   // couleur RGBA
  // filtre 0 par ligne
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const outDir = path.join(__dirname, "..", "icons");
fs.mkdirSync(outDir, { recursive: true });

const targets = [
  { name: "icon-192.png", size: 192, pad: 0 },
  { name: "icon-512.png", size: 512, pad: 0 },
  { name: "icon-maskable-512.png", size: 512, pad: 64 },
  { name: "apple-touch-icon.png", size: 180, pad: 0 },
];
for (const t of targets) {
  const rgba = drawIcon(t.size, t.pad);
  fs.writeFileSync(path.join(outDir, t.name), encodePNG(t.size, rgba));
  console.log("écrit:", t.name);
}
