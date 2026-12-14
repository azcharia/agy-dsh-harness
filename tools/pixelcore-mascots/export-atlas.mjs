#!/usr/bin/env node
// @ts-check
// Export Nova (28x28) & Bit (18x18) 7-state sprite strips from Pixelcore (--view final,depth).
// Converts depth === 0 (sky) to alpha = 0 per formats.md §6, packs lossless indexed PNG8 strips,
// generates atlas-meta.json, and renders a 4x preview-sheet.png on #18181b.

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SKILL_SCRIPTS = 'C:/Users/user/.agents/skills/pixelcore/scripts';

const { decodePNG, encodePNG } = await import(pathToFileURL(path.join(SKILL_SCRIPTS, 'lib/png.mjs')).href);
const { createImage, fillRect, drawText, resizeNearest } = await import(pathToFileURL(path.join(SKILL_SCRIPTS, 'lib/image.mjs')).href);

// Ensure CHROME is discoverable on Windows
if (!process.env.CHROME && process.platform === 'win32') {
  const winChrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  if (fs.existsSync(winChrome)) process.env.CHROME = winChrome;
}

const PORT = Number(process.env.PX_PORT) || 8589;
const GPU_MODE = process.env.PX_GPU || 'swiftshader';

const STATES = [
  { name: 'resting',  row: 0, frames: 4, fps: 3 },
  { name: 'thinking', row: 1, frames: 4, fps: 4 },
  { name: 'working',  row: 2, frames: 6, fps: 8 },
  { name: 'happy',    row: 3, frames: 4, fps: 6 },
  { name: 'idle',     row: 4, frames: 4, fps: 2 },
  { name: 'error',    row: 5, frames: 2, fps: 6 },
  { name: 'sleeping', row: 6, frames: 1, fps: 0 },
];

const BATCHES = [
  ['resting', 'thinking'],
  ['working', 'happy'],
  ['idle', 'error'],
];

const CHAR_SPEC = {
  nova: { frameW: 28, frameH: 28, scale: 2, padX: 10, padY: 12, strideX: 48, strideY: 56 },
  bit:  { frameW: 18, frameH: 18, scale: 2, padX: 12, padY: 12, strideX: 40, strideY: 48 },
};

const MAX_COLS = 6;

// ---- Lossless Indexed PNG8 Encoder (PLTE + tRNS) ----
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = data.length;
  const out = Buffer.allocUnsafe(12 + len);
  out.writeUInt32BE(len, 0);
  out.write(type, 4, 4, 'ascii');
  data.copy(out, 8);
  const crc = crc32(out.subarray(4, 8 + len));
  out.writeUInt32BE(crc, 8 + len);
  return out;
}

/**
 * Encode RGBA image as lossless indexed PNG8 (if <= 256 unique RGBA entries), else RGBA PNG.
 * Index 0 is reserved for full transparency (0,0,0,0).
 * @param {{ width: number, height: number, data: Uint8Array }} img
 * @returns {Buffer}
 */
function encodeLeanPNG(img) {
  const { width, height, data } = img;
  /** @type {Map<string, number>} */
  const palMap = new Map();
  /** @type {Array<[number, number, number, number]>} */
  const pal = [[0, 0, 0, 0]];
  palMap.set('0,0,0,0', 0);

  const indices = new Uint8Array(width * height);
  let overflow = false;

  for (let i = 0; i < width * height; i++) {
    const o = i * 4;
    const a = data[o + 3];
    const r = a === 0 ? 0 : data[o];
    const g = a === 0 ? 0 : data[o + 1];
    const b = a === 0 ? 0 : data[o + 2];
    const key = `${r},${g},${b},${a}`;
    let idx = palMap.get(key);
    if (idx === undefined) {
      if (pal.length >= 256) {
        overflow = true;
        break;
      }
      idx = pal.length;
      palMap.set(key, idx);
      pal.push([r, g, b, a]);
    }
    indices[i] = idx;
  }

  if (overflow) {
    return Buffer.from(encodePNG(img));
  }

  const ihdr = Buffer.allocUnsafe(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 3;  // indexed colour
  ihdr[10] = 0; // deflate
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // non-interlaced

  const plte = Buffer.allocUnsafe(pal.length * 3);
  const trns = Buffer.allocUnsafe(pal.length);
  for (let i = 0; i < pal.length; i++) {
    plte[i * 3] = pal[i][0];
    plte[i * 3 + 1] = pal[i][1];
    plte[i * 3 + 2] = pal[i][2];
    trns[i] = pal[i][3];
  }

  const raw = Buffer.allocUnsafe(height * (1 + width));
  for (let y = 0; y < height; y++) {
    const rowOff = y * (1 + width);
    raw[rowOff] = 0; // filter None (best for tiny indexed pixel strips + deflate)
    raw.set(indices.subarray(y * width, (y + 1) * width), rowOff + 1);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('PLTE', plte),
    pngChunk('tRNS', trns),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function alphaComposite(dst, src, dx, dy) {
  for (let y = 0; y < src.height; y++) {
    const ty = dy + y;
    if (ty < 0 || ty >= dst.height) continue;
    for (let x = 0; x < src.width; x++) {
      const tx = dx + x;
      if (tx < 0 || tx >= dst.width) continue;
      const si = (y * src.width + x) * 4;
      const a = src.data[si + 3];
      if (a === 0) continue;
      const di = (ty * dst.width + tx) * 4;
      if (a === 255) {
        dst.data[di] = src.data[si];
        dst.data[di + 1] = src.data[si + 1];
        dst.data[di + 2] = src.data[si + 2];
        dst.data[di + 3] = 255;
      } else {
        const inv = 255 - a;
        dst.data[di] = (src.data[si] * a + dst.data[di] * inv) / 255;
        dst.data[di + 1] = (src.data[si + 1] * a + dst.data[di + 1] * inv) / 255;
        dst.data[di + 2] = (src.data[si + 2] * a + dst.data[di + 2] * inv) / 255;
        dst.data[di + 3] = 255;
      }
    }
  }
}

function runShot(charName, statesBatch, outBase) {
  const shotScript = path.join(SKILL_SCRIPTS, 'shot.mjs');
  const query = `export=${charName}&states=${statesBatch.join(',')}`;
  execFileSync(
    process.execPath,
    [shotScript, 'index.html', '--params', query, '--out', outBase, '--view', 'final,depth', '--gpu', GPU_MODE, '--strict'],
    {
      cwd: ROOT_DIR,
      env: { ...process.env, PX_PORT: String(PORT) },
      stdio: 'inherit',
    },
  );
  const depthFile = outBase.replace(/\.png$/i, '_depth.png');
  return {
    finalImg: decodePNG(fs.readFileSync(outBase)),
    depthImg: decodePNG(fs.readFileSync(depthFile)),
  };
}

/**
 * Extract one frame from captured (final, depth) images, converting sky (depth === 0) to alpha = 0.
 */
function cutFrame(finalImg, depthImg, sx, sy, w, h) {
  const out = createImage(w, h, [0, 0, 0, 0]);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const gx = sx + x;
      const gy = sy + y;
      if (gx < 0 || gy < 0 || gx >= finalImg.width || gy >= finalImg.height) continue;
      const si = (gy * finalImg.width + gx) * 4;
      // Pixelcore depth view encodes sky (depth === 0) as black (0, 0, 0)
      const isSky = depthImg.data[si] === 0 && depthImg.data[si + 1] === 0 && depthImg.data[si + 2] === 0;
      const di = (y * w + x) * 4;
      if (isSky) {
        out.data[di] = 0;
        out.data[di + 1] = 0;
        out.data[di + 2] = 0;
        out.data[di + 3] = 0;
      } else {
        out.data[di] = finalImg.data[si];
        out.data[di + 1] = finalImg.data[si + 1];
        out.data[di + 2] = finalImg.data[si + 2];
        out.data[di + 3] = 255;
      }
    }
  }
  return out;
}

async function main() {
  const tmpDir = path.join(ROOT_DIR, 'shots', 'export-tmp');
  fs.mkdirSync(tmpDir, { recursive: true });

  /** @type {Record<string, any>} */
  const meta = {};
  /** @type {Record<string, { width: number, height: number, data: Uint8Array }>} */
  const strips = {};

  for (const charName of /** @type {const} */ (['nova', 'bit'])) {
    const spec = CHAR_SPEC[charName];
    const stripW = MAX_COLS * spec.frameW;
    const stripH = STATES.length * spec.frameH;
    const stripImg = createImage(stripW, stripH, [0, 0, 0, 0]);

    /** @type {Record<string, { frames: any[] }>} */
    const capturedStates = {};

    for (let bIdx = 0; bIdx < BATCHES.length; bIdx++) {
      const batch = BATCHES[bIdx];
      const outBase = path.join(tmpDir, `${charName}_b${bIdx}.png`);
      const { finalImg, depthImg } = runShot(charName, batch, outBase);

      for (let row = 0; row < batch.length; row++) {
        const stName = batch[row];
        const stMeta = STATES.find((s) => s.name === stName);
        if (!stMeta) continue;
        capturedStates[stName] = { frames: [] };
        for (let f = 0; f < stMeta.frames; f++) {
          const sx = spec.padX + f * spec.strideX;
          const sy = spec.padY + row * spec.strideY;
          const frameImg = cutFrame(finalImg, depthImg, sx, sy, spec.frameW, spec.frameH);
          capturedStates[stName].frames.push(frameImg);
          alphaComposite(stripImg, frameImg, f * spec.frameW, stMeta.row * spec.frameH);
        }
      }
    }

    // sleeping = 1 static frame of curled idle frame 0
    if (capturedStates.idle?.frames?.[0]) {
      const sleepMeta = STATES.find((s) => s.name === 'sleeping');
      if (sleepMeta) {
        alphaComposite(stripImg, capturedStates.idle.frames[0], 0, sleepMeta.row * spec.frameH);
      }
    }

    const stripPath = path.join(ROOT_DIR, `${charName}-strip.png`);
    const pngBuf = encodeLeanPNG(stripImg);
    fs.writeFileSync(stripPath, pngBuf);
    const dataUri = `data:image/png;base64,${pngBuf.toString('base64')}`;

    /** @type {Record<string, { row: number, frames: number, fps: number }>} */
    const statesObj = {};
    for (const s of STATES) statesObj[s.name] = { row: s.row, frames: s.frames, fps: s.fps };

    strips[charName] = stripImg;
    meta[charName] = {
      frameW: spec.frameW,
      frameH: spec.frameH,
      displayW: spec.frameW * spec.scale,
      displayH: spec.frameH * spec.scale,
      scale: spec.scale,
      stripWidth: stripW,
      stripHeight: stripH,
      cols: MAX_COLS,
      rows: STATES.length,
      byteLength: pngBuf.length,
      states: statesObj,
      dataUri,
    };
  }

  const totalDataUriBytes = Buffer.byteLength(meta.nova.dataUri) + Buffer.byteLength(meta.bit.dataUri);
  meta.totalBase64Bytes = totalDataUriBytes;

  const metaPath = path.join(ROOT_DIR, 'atlas-meta.json');
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n');

  // ---- Build 4x Preview Sheet on #18181b ----
  const ZOOM = 4;
  const nova4W = CHAR_SPEC.nova.frameW * ZOOM; // 112
  const nova4H = CHAR_SPEC.nova.frameH * ZOOM; // 112
  const bit4W = CHAR_SPEC.bit.frameW * ZOOM;   // 72
  const bit4H = CHAR_SPEC.bit.frameH * ZOOM;   // 72

  const labelW = 92;
  const colGap = 12;
  const rowGap = 14;
  const midGap = 36;
  const margin = 20;
  const novaSectionW = MAX_COLS * nova4W + (MAX_COLS - 1) * colGap;
  const bitSectionW = MAX_COLS * bit4W + (MAX_COLS - 1) * colGap;
  const sheetW = margin * 2 + labelW + novaSectionW + midGap + bitSectionW;
  const headerH = 38;
  const rowH = Math.max(nova4H, bit4H);
  const sheetH = margin * 2 + headerH + STATES.length * rowH + (STATES.length - 1) * rowGap;

  const preview = createImage(sheetW, sheetH, '#18181b');
  drawText(preview, margin, margin, 'NOVA (28x28 -> 4x) & BIT (18x18 -> 4x) — 7 STATES (DEPTH=0 TRANSPARENT)', '#e4e7ef');
  drawText(preview, margin + labelW, margin + 16, 'NOVA (GRAY TABBY ASTRO-CAT)', '#a8aebc');
  drawText(preview, margin + labelW + novaSectionW + midGap, margin + 16, 'BIT (MINI-BOT)', '#cbd5e1');

  const novaScaled = resizeNearest(strips.nova, strips.nova.width * ZOOM, strips.nova.height * ZOOM);
  const bitScaled = resizeNearest(strips.bit, strips.bit.width * ZOOM, strips.bit.height * ZOOM);

  for (const st of STATES) {
    const ry = margin + headerH + st.row * (rowH + rowGap);
    // Subtle card baseline band per row
    fillRect(preview, margin, ry + rowH + 2, sheetW - margin * 2, 1, '#27272a');
    drawText(preview, margin, ry + Math.floor(rowH / 2) - 4, `${st.name.toUpperCase()}`, '#cbd5e1');
    drawText(preview, margin, ry + Math.floor(rowH / 2) + 6, `${st.frames}F @ ${st.fps}FPS`, '#94a3b8');

    for (let f = 0; f < st.frames; f++) {
      // Nova frame crop at 4x
      const nx = margin + labelW + f * (nova4W + colGap);
      const nCrop = createImage(nova4W, nova4H, [0, 0, 0, 0]);
      for (let py = 0; py < nova4H; py++) {
        for (let px = 0; px < nova4W; px++) {
          const sx = f * nova4W + px;
          const sy = st.row * nova4H + py;
          const si = (sy * novaScaled.width + sx) * 4;
          const di = (py * nova4W + px) * 4;
          nCrop.data[di] = novaScaled.data[si];
          nCrop.data[di + 1] = novaScaled.data[si + 1];
          nCrop.data[di + 2] = novaScaled.data[si + 2];
          nCrop.data[di + 3] = novaScaled.data[si + 3];
        }
      }
      alphaComposite(preview, nCrop, nx, ry);

      // Bit frame crop at 4x (bottom-aligned to Nova's row baseline)
      const bx = margin + labelW + novaSectionW + midGap + f * (bit4W + colGap);
      const by = ry + (nova4H - bit4H);
      const bCrop = createImage(bit4W, bit4H, [0, 0, 0, 0]);
      for (let py = 0; py < bit4H; py++) {
        for (let px = 0; px < bit4W; px++) {
          const sx = f * bit4W + px;
          const sy = st.row * bit4H + py;
          const si = (sy * bitScaled.width + sx) * 4;
          const di = (py * bit4W + px) * 4;
          bCrop.data[di] = bitScaled.data[si];
          bCrop.data[di + 1] = bitScaled.data[si + 1];
          bCrop.data[di + 2] = bitScaled.data[si + 2];
          bCrop.data[di + 3] = bitScaled.data[si + 3];
        }
      }
      alphaComposite(preview, bCrop, bx, by);
    }
  }

  const previewPath = path.join(ROOT_DIR, 'preview-sheet.png');
  fs.writeFileSync(previewPath, encodePNG(preview));

  // Optional --preview-copy <path>
  const copyIdx = process.argv.indexOf('--preview-copy');
  if (copyIdx >= 0 && process.argv[copyIdx + 1]) {
    const copyPath = path.resolve(process.argv[copyIdx + 1]);
    fs.mkdirSync(path.dirname(copyPath), { recursive: true });
    fs.copyFileSync(previewPath, copyPath);
  }

  console.log(`export-atlas: OK`);
  console.log(`  nova-strip.png: ${meta.nova.stripWidth}x${meta.nova.stripHeight} (${meta.nova.byteLength} B PNG, ${Buffer.byteLength(meta.nova.dataUri)} B dataUri)`);
  console.log(`  bit-strip.png:  ${meta.bit.stripWidth}x${meta.bit.stripHeight} (${meta.bit.byteLength} B PNG, ${Buffer.byteLength(meta.bit.dataUri)} B dataUri)`);
  console.log(`  combined dataUri: ${totalDataUriBytes} B (${(totalDataUriBytes / 1024).toFixed(2)} KB)`);
  console.log(`  preview-sheet.png: ${sheetW}x${sheetH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
