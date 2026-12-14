// @ts-check
// Pixelcore character builders for Nova (28x28 Gray Tabby Astro-Cat) and Bit (18x18 Mini-Bot).
// Uses createFigure (2D form lighting, outlines, seams, tabby pattern) + Batch (crisp pixel-art
// forehead-M, eyes, peach collar + gem, helmet rim glint, obsidian visor + LEDs) + real r.addLight.

import { createFigure, rampFrom, buildPalette, mixRamps, makeStyle, Z } from './engine/pixelcore.js';

export const STATES = /** @type {const} */ ([
  { name: 'resting',  frames: 4, fps: 3, sheetCycles: 1 },
  { name: 'thinking', frames: 4, fps: 4, sheetCycles: 1 },
  { name: 'working',  frames: 6, fps: 8, sheetCycles: 2 },
  { name: 'happy',    frames: 4, fps: 6, sheetCycles: 2 },
  { name: 'idle',     frames: 4, fps: 2, sheetCycles: 1 },
  { name: 'error',    frames: 2, fps: 6, sheetCycles: 3 },
  { name: 'sleeping', frames: 1, fps: 0, sheetCycles: 0 },
]);

export const KEY_DIR = /** @type {[number, number]} */ ([-0.55, -0.83]);

// Material & mood ramps (dark -> light)
export const COAT_RAMP     = rampFrom([0x3b404e, 0x5c6375, 0x858c9e, 0xa8aebc, 0xc7ccd8, 0xe2e5ee], 6);
export const STRIPE_RAMP   = rampFrom([0x232630, 0x393e4b, 0x4e5463, 0x676f82], 4);
export const CREAM_RAMP    = rampFrom([0x7c8291, 0xaeb3c2, 0xd4d8e2, 0xe4e7ef, 0xf6f8fc], 5);
export const COLLAR_RAMP   = rampFrom([0x824328, 0xc26e48, 0xfab387, 0xffdac2], 4);
export const METAL_RAMP    = rampFrom([0x334155, 0x64748b, 0x94a3b8, 0xcbd5e1, 0xe2e8f0, 0xf8fafc], 6);
export const OBSIDIAN_RAMP = rampFrom([0x0b0b0e, 0x141418, 0x22232b, 0x343642], 4);
export const HELMET_RAMP   = rampFrom([0x475569, 0x7dd3fc, 0xbae6fd, 0xf0f9ff], 4);
export const EAR_PINK_RAMP = rampFrom([0x7a4b56, 0xc4828f, 0xf0b2bc], 3);
export const PAPER_RAMP    = rampFrom([0x18181b, 0x272935, 0x363948, 0x52576b, 0x94a3b8, 0xcbd5e1], 8);

// Mood accent hexes (exact brief colours)
export const MOOD_HEX = /** @type {Record<string, number>} */ ({
  resting:  0x89dceb,
  thinking: 0xb4befe,
  working:  0xfab387,
  happy:    0xa6e3a1,
  idle:     0x89dceb,
  error:    0xf38ba8,
  sleeping: 0x89dceb,
});

const MOOD_CYAN_RAMP     = rampFrom([0x1e4e5c, 0x4ca6ba, 0x89dceb, 0xd4f6fc], 4);
const MOOD_LAVENDER_RAMP = rampFrom([0x363a66, 0x7780c9, 0xb4befe, 0xe2e6ff], 4);
const MOOD_PEACH_RAMP    = rampFrom([0x663620, 0xc27147, 0xfab387, 0xffe3cf], 4);
const MOOD_MINT_RAMP     = rampFrom([0x27542b, 0x63ad64, 0xa6e3a1, 0xdcf7d9], 4);
const MOOD_ROSE_RAMP     = rampFrom([0x662235, 0xc24c6c, 0xf38ba8, 0xffd0de], 4);

const OUTLINE = 0x101118;

export function buildMascotPalette() {
  const keyCol = [0.75, 0.72, 0.68];
  const moodLights = [
    [0.35, 0.70, 0.85], // cyan
    [0.55, 0.58, 0.92], // lavender
    [0.92, 0.56, 0.36], // peach
    [0.48, 0.82, 0.48], // mint
    [0.90, 0.38, 0.52], // rose
  ];
  const lit = mixRamps([COAT_RAMP, CREAM_RAMP, METAL_RAMP, COLLAR_RAMP], [keyCol, ...moodLights], {
    steps: 4,
    fill: [0.34, 0.34, 0.36],
  });
  return buildPalette({
    ramps: [
      COAT_RAMP, STRIPE_RAMP, CREAM_RAMP, COLLAR_RAMP, METAL_RAMP,
      OBSIDIAN_RAMP, HELMET_RAMP, EAR_PINK_RAMP, PAPER_RAMP,
      MOOD_CYAN_RAMP, MOOD_LAVENDER_RAMP, MOOD_PEACH_RAMP, MOOD_MINT_RAMP, MOOD_ROSE_RAMP,
      ...lit,
    ],
    grey: 6,
  });
}

const S_RESET   = makeStyle({ z: Z.ACTOR, occ: 0, emis: 0, emisGI: null, shade: 'flat', outline: null });
const S_DETAIL  = makeStyle({ z: Z.ACTOR - 0.004, occ: 0, emis: 0, emisGI: null, shade: 'flat', outline: null });
const S_HELMET  = makeStyle({ z: Z.ACTOR - 0.006, occ: 0, emis: 0, emisGI: null, shade: 'flat', outline: null });
const S_OUTLINE = makeStyle({ z: Z.ACTOR - 0.003, occ: 0, emis: 0, emisGI: null, shade: 'flat', outline: null });

/** @param {any} b @param {number} x @param {number} y @param {number} w @param {number} h @param {number} c */
const px = (b, x, y, w, h, c) => b.rect(x, y, w, h, c);

// Keep emissive levels in 45..85 range so mood colours stay vivid without blowing out to white
const STY_EMIS = { z: Z.HERO - 0.01, occ: 0, emis: 65, emisGI: 0, shade: 'flat', outline: null };

function moodLightRGB(stateName, pulse) {
  switch (stateName) {
    case 'thinking': return [0.71 * pulse, 0.75 * pulse, 1.00 * pulse];
    case 'working':  return [0.98 * pulse, 0.70 * pulse, 0.53 * pulse];
    case 'happy':    return [0.65 * pulse, 0.89 * pulse, 0.63 * pulse];
    case 'error':    return [0.95 * pulse, 0.55 * pulse, 0.66 * pulse];
    case 'idle':
    case 'sleeping': return [0.54 * pulse, 0.86 * pulse, 0.92 * pulse];
    default:         return [0.54 * pulse, 0.86 * pulse, 0.92 * pulse];
  }
}

// =================================================================================================
// NOVA — 28x28 Gray Tabby Astro-Cat
// =================================================================================================

export function createNova() {
  const fig = createFigure({
    size: [32, 32],
    root: [16, 28],
    outline: OUTLINE,
    light: KEY_DIR,
    selout: false,
    parts: {
      tail:    { ramp: COAT_RAMP, base: 3, dim: 1, pattern: (u, v) => (((Math.round(u + v)) & 1) === 0 ? -1 : 0) },
      earFar:  { ramp: COAT_RAMP, base: 3, dim: 1 },
      body:    { ramp: COAT_RAMP, base: 3, pattern: (u, v) => (Math.abs(u) > 3 && ((Math.round(v) % 3) === 0) ? -1 : 0) },
      chest:   { ramp: CREAM_RAMP, base: 3, seam: false },
      pawFar:  { ramp: CREAM_RAMP, base: 3, dim: 1 },
      pawNear: { ramp: CREAM_RAMP, base: 3 },
      head:    { ramp: COAT_RAMP, base: 4 },
      earNear: { ramp: COAT_RAMP, base: 4 },
      muzzle:  { ramp: CREAM_RAMP, base: 3, seam: false },
    },
  });
  const P = fig.part;

  /**
   * Draw Nova inside exact 28x28 cell whose top-left is (ox, oy).
   * @param {any} r renderer
   * @param {number} ox cell top-left X (whole px)
   * @param {number} oy cell top-left Y (whole px)
   * @param {string} stateName
   * @param {number} frameIdx
   * @param {{ castLight?: boolean }} [opts]
   */
  function draw(r, ox, oy, stateName, frameIdx, opts = {}) {
    const b = r.batch;
    b.style(S_RESET);

    const castLight = opts.castLight !== false;
    const f = frameIdx;
    const isNap = stateName === 'idle' || stateName === 'sleeping';

    let dx = 0, dy = 0, headDx = 0, headDy = 0, tailTipDy = 0;
    let pawTapL = 0, pawTapR = 0, earPerked = 0;
    let pulse = 0.8;

    if (stateName === 'resting') {
      dy = f === 2 ? 1 : 0;
      tailTipDy = f === 1 ? -1 : 0;
      pulse = f === 1 ? 0.95 : 0.72;
    } else if (stateName === 'thinking') {
      headDx = (f === 1 || f === 2) ? -1 : 0;
      pawTapL = (f === 1 || f === 2) ? -1 : 0;
      pulse = [0.55, 0.95, 1.30, 0.85][f % 4];
    } else if (stateName === 'working') {
      dy = [0, -1, -2, -1, 0, 0][f % 6];
      pawTapL = [0, -2, -2, 0, 0, 0][f % 6];
      pawTapR = [0, 0, 0, -2, -2, 0][f % 6];
      tailTipDy = [0, -1, -2, -1, 0, 1][f % 6];
      pulse = [0.85, 1.15, 1.45, 1.25, 1.0, 0.85][f % 6];
    } else if (stateName === 'happy') {
      dy = [0, -2, -1, 0][f % 4];
      earPerked = (f === 1 || f === 2) ? 1 : 0;
      tailTipDy = [0, -2, -1, 0][f % 4];
      pulse = [0.85, 1.40, 1.20, 0.90][f % 4];
    } else if (stateName === 'idle') {
      dy = (f === 1 || f === 2) ? -1 : 0;
      pulse = [0.40, 0.65, 0.65, 0.40][f % 4];
    } else if (stateName === 'sleeping') {
      dy = 0;
      pulse = 0.40;
    } else if (stateName === 'error') {
      dx = f % 2 === 0 ? -1 : 1;
      earPerked = -1;
      pulse = f % 2 === 0 ? 1.45 : 0.95;
    }

    const rx = Math.round(ox + 14 + dx);
    const ry = Math.round(oy + 26);
    const moodHex = MOOD_HEX[stateName] || 0x89dceb;
    const stripeCol = 0x4e5463;
    const darkCol = 0x232630;
    const coatCol = 0xa8aebc;
    const creamCol = 0xe4e7ef;
    const collarCol = 0xfab387;
    const collarShade = 0xc26e48;

    if (isNap) {
      // ---- CURLED NAP POSE (idle / sleeping) ----
      const bodyLift = dy; // 0 or -1
      fig.begin({ dy: 0 });
      fig.capsule(2, 2, 7, 4, 1.7, 1.4, P.tail);
      fig.ellipse(1, 5 - bodyLift, 7.2, 4.4, P.body);
      fig.ellipse(-4, 6, 4.6, 4.1, P.head);
      fig.capsule(-6, 9, -7, 12, 1.6, 0.8, P.earNear);
      fig.capsule(-2, 9, -2, 12, 1.5, 0.8, P.earFar);
      fig.ellipse(-4, 2, 2.8, 1.6, P.pawNear);
      fig.finish();
      fig.draw(b, rx, ry);

      // Mackerel tabby stripes along curled back
      b.style(S_DETAIL);
      px(b, rx + 0, ry - 8 + bodyLift, 2, 1, stripeCol);
      px(b, rx + 3, ry - 8 + bodyLift, 2, 1, stripeCol);
      px(b, rx + 5, ry - 6 + bodyLift, 2, 1, stripeCol);
      px(b, rx + 6, ry - 4, 2, 1, stripeCol);
      px(b, rx - 6, ry - 11, 1, 1, 0xf0b2bc);
      px(b, rx - 5, ry - 8, 1, 1, stripeCol);
      px(b, rx - 3, ry - 8, 1, 1, stripeCol);
      // Cream muzzle & closed nap lashes
      px(b, rx - 7, ry - 5, 3, 2, creamCol);
      px(b, rx - 6, ry - 6, 2, 1, darkCol);
      px(b, rx - 3, ry - 6, 2, 1, darkCol);
      // Peach collar & dim cyan gem
      px(b, rx - 1, ry - 3, 3, 1, collarCol);
      STY_EMIS.emis = Math.round(35 + 25 * pulse);
      b.style(STY_EMIS);
      px(b, rx - 1, ry - 3, 1, 1, moodHex);

      // Subtle translucent helmet dome rim glint hugging curled Astro-Cat
      b.style(S_HELMET);
      px(b, rx - 8, ry - 11, 2, 1, 0xbae6fd);
      px(b, rx - 9, ry - 10, 1, 2, 0xf0f9ff);
      px(b, rx + 7, ry - 9, 1, 2, 0x7dd3fc);

      if (castLight) {
        const [lr, lg, lb] = moodLightRGB(stateName, pulse * 0.45);
        r.addLight({ x: rx - 1, y: ry - 4, radius: 10, color: [lr, lg, lb], intensity: 0.7, kind: 'glow' });
      }
      b.style(S_RESET);
      return;
    }

    // ---- UPRIGHT SITTING / BOUNCING POSE ----
    const topY = ry + dy;
    fig.begin({ dy: 0 });
    fig.capsule(4, 3, 8, 7 - tailTipDy, 1.5, 1.3, P.tail);
    fig.capsule(8, 7 - tailTipDy, 7, 11 - tailTipDy, 1.3, 1.1, P.tail);
    fig.ellipse(0, 5.5, 5.2, 5.0, P.body);
    fig.ellipse(-0.5, 5.0, 2.5, 2.6, P.chest);
    fig.capsule(-3, 2.5, -3, 1 - pawTapL, 1.7, 1.6, P.pawNear);
    fig.capsule(2, 2.5, 2, 1 - pawTapR, 1.7, 1.6, P.pawFar);
    const hx = headDx, hy = 15 + headDy;
    fig.ellipse(hx, hy, 6.6, 5.2, P.head);
    const earH = earPerked > 0 ? 5.2 : earPerked < 0 ? 3.5 : 4.5;
    const earSpread = earPerked < 0 ? 1 : 0;
    fig.capsule(hx - 4 - earSpread, hy + 3, hx - 5 - earSpread, hy + 3 + earH, 2.2, 0.9, P.earNear);
    fig.capsule(hx + 4 + earSpread, hy + 3, hx + 5 + earSpread, hy + 3 + earH, 2.2, 0.9, P.earFar);
    fig.ellipse(hx, hy - 3.0, 2.8, 1.5, P.muzzle);
    fig.finish();
    fig.draw(b, rx, topY);

    // ---- Crisp Pixel Details (within exact 28x28 bounds) ----
    const headCx = rx + headDx;
    const headCy = topY - 15 - headDy;

    b.style(S_DETAIL);
    // Inner ear pink accents
    px(b, headCx - 5 - earSpread, headCy - 5, 1, 2, 0xf0b2bc);
    px(b, headCx + 4 + earSpread, headCy - 5, 1, 2, 0xc4828f);

    // Silver forehead pad (#a8aebc) + Forehead "M" tabby stripes (#4e5463)
    px(b, headCx - 3, headCy - 4, 7, 3, coatCol);
    px(b, headCx - 2, headCy - 4, 1, 2, stripeCol);
    px(b, headCx + 0, headCy - 3, 1, 2, stripeCol);
    px(b, headCx + 2, headCy - 4, 1, 2, stripeCol);
    // Cheek & tail tabby stripes
    px(b, headCx - 6, headCy, 2, 1, stripeCol);
    px(b, headCx + 5, headCy, 2, 1, stripeCol);
    px(b, rx + 7, topY - 8 + tailTipDy, 2, 1, stripeCol);
    px(b, rx + 7, topY - 11 + tailTipDy, 2, 1, stripeCol);

    // Cream muzzle + tiny pink nose (strictly below eyes)
    px(b, headCx - 2, headCy + 2, 5, 2, creamCol);
    px(b, headCx, headCy + 2, 1, 1, 0xf0b2bc);

    // Peach collar (#fab387) across neck
    px(b, rx - 4, topY - 10, 8, 2, collarCol);
    px(b, rx - 4, topY - 9, 2, 1, collarShade);
    px(b, rx + 3, topY - 9, 1, 1, collarShade);

    // Expressive eyes
    const eyeY = headCy - 1;
    if (stateName === 'resting' && f === 2) {
      px(b, headCx - 4, eyeY + 1, 2, 1, darkCol);
      px(b, headCx + 2, eyeY + 1, 2, 1, darkCol);
    } else if (stateName === 'happy') {
      // Dark outline under crisp mint ^ ^ eyes so they pop cleanly
      px(b, headCx - 4, eyeY, 3, 2, 0x27542b);
      px(b, headCx + 2, eyeY, 3, 2, 0x27542b);
      STY_EMIS.emis = 65;
      b.style(STY_EMIS);
      px(b, headCx - 4, eyeY + 1, 1, 1, moodHex);
      px(b, headCx - 3, eyeY,     1, 1, moodHex);
      px(b, headCx - 2, eyeY + 1, 1, 1, moodHex);
      px(b, headCx + 2, eyeY + 1, 1, 1, moodHex);
      px(b, headCx + 3, eyeY,     1, 1, moodHex);
      px(b, headCx + 4, eyeY + 1, 1, 1, moodHex);
    } else if (stateName === 'error') {
      px(b, headCx - 4, eyeY, 2, 3, 0x662235);
      px(b, headCx + 3, eyeY, 2, 3, 0x662235);
      STY_EMIS.emis = 75;
      b.style(STY_EMIS);
      px(b, headCx - 4, eyeY,     1, 1, moodHex);
      px(b, headCx - 3, eyeY + 1, 1, 1, moodHex);
      px(b, headCx - 4, eyeY + 2, 1, 1, moodHex);
      px(b, headCx + 4, eyeY,     1, 1, moodHex);
      px(b, headCx + 3, eyeY + 1, 1, 1, moodHex);
      px(b, headCx + 4, eyeY + 2, 1, 1, moodHex);
    } else {
      const shiftX = stateName === 'thinking' ? 1 : 0;
      px(b, headCx - 4 + shiftX, eyeY, 2, 2, 0x14151e);
      px(b, headCx + 2 + shiftX, eyeY, 2, 2, 0x14151e);
      STY_EMIS.emis = stateName === 'thinking' || stateName === 'working' ? 65 : 45;
      b.style(STY_EMIS);
      const glint = stateName === 'thinking' ? moodHex : stateName === 'working' ? 0xfab387 : 0x89dceb;
      px(b, headCx - 4 + shiftX, eyeY, 1, 1, glint);
      px(b, headCx + 2 + shiftX, eyeY, 1, 1, glint);
    }

    // Emissive collar gem (2x2 center of peach collar)
    STY_EMIS.emis = Math.round(55 + 30 * pulse);
    b.style(STY_EMIS);
    px(b, rx - 1, topY - 10, 2, 2, moodHex);

    // Extra state fx pixels (strictly inside 28x28 bounds!)
    if (stateName === 'happy') {
      const spOff = (f === 1 || f === 2) ? -1 : 0;
      px(b, ox + 2, oy + 5 + spOff, 2, 1, moodHex);
      px(b, ox + 2, oy + 4 + spOff, 1, 3, moodHex);
      px(b, ox + 24, oy + 4 + spOff, 2, 1, moodHex);
      px(b, ox + 25, oy + 3 + spOff, 1, 3, moodHex);
    } else if (stateName === 'error') {
      px(b, ox + 24, oy + 3, 2, 3, moodHex);
      px(b, ox + 24, oy + 7, 2, 1, moodHex);
    } else if (stateName === 'thinking') {
      if (f >= 1) px(b, ox + 22, oy + 6, 1, 1, moodHex);
      if (f >= 2) px(b, ox + 24, oy + 4, 2, 1, moodHex);
    }

    // Subtle translucent space-helmet rim glint framing Nova's dome & ears cleanly
    b.style(S_HELMET);
    const domeTop = Math.max(oy, headCy - 8);
    px(b, headCx - 3, domeTop,     4, 1, 0xf0f9ff);
    px(b, headCx - 6, domeTop + 1, 3, 1, 0xbae6fd);
    px(b, headCx - 8, domeTop + 2, 2, 1, 0x7dd3fc);
    px(b, headCx - 9, domeTop + 3, 1, 3, 0x7dd3fc);
    px(b, headCx + 8, headCy - 3,  1, 3, 0x7dd3fc);
    px(b, headCx + 7, headCy + 0,  1, 2, 0x475569);

    if (castLight) {
      const [lr, lg, lb] = moodLightRGB(stateName, pulse);
      r.addLight({ x: rx, y: topY - 10, radius: 13, color: [lr, lg, lb], intensity: 1.05, kind: 'glow' });
    }
    b.style(S_RESET);
  }

  return { fig, draw };
}

// =================================================================================================
// BIT — 18x18 Mini-Bot
// =================================================================================================

export function createBit() {
  const fig = createFigure({
    size: [24, 24],
    root: [12, 20],
    outline: OUTLINE,
    light: KEY_DIR,
    selout: false,
    parts: {
      wingFar:  { ramp: METAL_RAMP, base: 3, dim: 1, finish: 'gloss' },
      wingNear: { ramp: METAL_RAMP, base: 4, finish: 'gloss' },
      body:     { ramp: METAL_RAMP, base: 4, finish: 'gloss' },
    },
  });
  const P = fig.part;

  /**
   * Draw Bit inside exact 18x18 cell whose top-left is (ox, oy).
   * @param {any} r renderer
   * @param {number} ox cell top-left X (whole px)
   * @param {number} oy cell top-left Y (whole px)
   * @param {string} stateName
   * @param {number} frameIdx
   * @param {{ castLight?: boolean }} [opts]
   */
  function draw(r, ox, oy, stateName, frameIdx, opts = {}) {
    const b = r.batch;
    b.style(S_RESET);

    const castLight = opts.castLight !== false;
    const f = frameIdx;

    let dx = 0, dy = 0, wingDy = 0, wingOut = 0;
    let pulse = 0.85;

    if (stateName === 'resting') {
      dy = f === 2 ? -1 : 0;
      pulse = f === 1 ? 1.05 : 0.75;
    } else if (stateName === 'thinking') {
      dx = (f === 1 || f === 2) ? -1 : 0;
      dy = f === 2 ? -1 : 0;
      pulse = [0.60, 1.0, 1.35, 0.90][f % 4];
    } else if (stateName === 'working') {
      dy = [0, -1, -2, -1, 0, 0][f % 6];
      wingDy = [0, 0, -1, 0, 0, 0][f % 6];
      pulse = [0.90, 1.25, 1.50, 1.30, 1.05, 0.90][f % 6];
    } else if (stateName === 'happy') {
      dy = [0, -2, -1, 0][f % 4];
      wingDy = -1;
      pulse = [0.90, 1.45, 1.25, 0.95][f % 4];
    } else if (stateName === 'idle') {
      dy = (f === 1 || f === 2) ? 1 : 0;
      wingDy = 1;
      pulse = [0.40, 0.65, 0.65, 0.40][f % 4];
    } else if (stateName === 'sleeping') {
      dy = 0;
      wingDy = 1;
      pulse = 0.40;
    } else if (stateName === 'error') {
      dx = f % 2 === 0 ? -1 : 1;
      wingOut = 1;
      pulse = f % 2 === 0 ? 1.50 : 1.00;
    }

    const cx = Math.round(ox + 9 + dx);
    const baseY = Math.round(oy + 15);
    const topY = baseY + dy;
    const moodHex = MOOD_HEX[stateName] || 0x89dceb;

    // 1. Metallic silver rounded chassis + symmetric thruster wings via Pixelcore createFigure
    fig.begin({ dy: 0 });
    fig.capsule(-5 - wingOut, 5 - wingDy, -6 - wingOut, 3 - wingDy, 1.4, 1.2, P.wingNear);
    fig.capsule(5 + wingOut, 5 - wingDy, 6 + wingOut, 3 - wingDy, 1.4, 1.2, P.wingFar);
    fig.ellipse(0, 5.5, 4.6, 4.0, P.body);
    fig.finish();
    fig.draw(b, cx, topY);

    // 2. Crisp pixel-art refinements (all inside 18x18!)

    b.style(S_DETAIL);
    // Wing metallic top-edge glint so both side thruster wings pop cleanly
    px(b, cx - 6 - wingOut, topY - 5 + wingDy, 1, 2, 0xcbd5e1);
    px(b, cx + 5 + wingOut, topY - 5 + wingDy, 1, 2, 0x94a3b8);

    // Metallic brow highlight + dark obsidian visor (#141418) + lower bevel
    px(b, cx - 3, topY - 9, 6, 1, 0xf8fafc);
    px(b, cx - 3, topY - 8, 6, 4, 0x141418);
    px(b, cx - 2, topY - 4, 4, 1, 0x64748b);

    // Connected spring antenna rising from chassis top
    b.style(S_OUTLINE);
    px(b, cx - 1, topY - 12, 2, 3, OUTLINE);
    b.style(S_DETAIL);
    px(b, cx,     topY - 10, 1, 1, 0x94a3b8);
    px(b, cx - 1, topY - 11, 1, 1, 0xcbd5e1);
    px(b, cx,     topY - 12, 1, 1, 0xe2e8f0);

    // Emissive antenna tip (moderate emis so mood colour stays crisp & saturated)
    const tipY = Math.max(oy, topY - 13);
    STY_EMIS.emis = Math.round(55 + 30 * pulse);
    b.style(STY_EMIS);
    px(b, cx - 1, tipY, 2, 1, moodHex);

    // Emissive LED eyes inside obsidian visor (#141418)
    const eyeY = topY - 7;
    if (stateName === 'resting') {
      if (f === 2) {
        px(b, cx - 2, eyeY + 1, 2, 1, moodHex);
        px(b, cx + 1, eyeY + 1, 2, 1, moodHex);
      } else {
        px(b, cx - 2, eyeY, 1, 2, moodHex);
        px(b, cx + 1, eyeY, 1, 2, moodHex);
      }
    } else if (stateName === 'thinking') {
      const sx = [0, 1, 2, 1][f % 4];
      px(b, cx - 2 + sx, eyeY, 1, 2, moodHex);
      px(b, cx - 3 + sx, eyeY + 1, 1, 1, 0x7780c9);
    } else if (stateName === 'working') {
      px(b, cx - 2, eyeY, 2, 2, moodHex);
      px(b, cx + 1, eyeY, 2, 2, moodHex);
      if (f % 2 === 1) {
        const thrustY = Math.min(oy + 16, topY);
        px(b, cx - 5, thrustY, 1, 2, moodHex);
        px(b, cx + 4, thrustY, 1, 2, moodHex);
      }
    } else if (stateName === 'happy') {
      px(b, cx - 3, eyeY + 1, 1, 1, moodHex);
      px(b, cx - 2, eyeY,     1, 1, moodHex);
      px(b, cx - 1, eyeY + 1, 1, 1, moodHex);
      px(b, cx + 1, eyeY + 1, 1, 1, moodHex);
      px(b, cx + 2, eyeY,     1, 1, moodHex);
      px(b, cx + 3, eyeY + 1, 1, 1, moodHex);
      if (f === 1 || f === 2) {
        px(b, ox + 1, oy + 2, 1, 2, moodHex);
        px(b, ox + 16, oy + 2, 1, 2, moodHex);
      }
    } else if (stateName === 'idle' || stateName === 'sleeping') {
      STY_EMIS.emis = Math.round(35 + 20 * pulse);
      b.style(STY_EMIS);
      px(b, cx - 2, eyeY + 1, 2, 1, moodHex);
      px(b, cx + 1, eyeY + 1, 2, 1, moodHex);
    } else if (stateName === 'error') {
      px(b, cx - 2, eyeY,     1, 1, moodHex);
      px(b, cx - 1, eyeY + 1, 1, 1, moodHex);
      px(b, cx - 2, eyeY + 2, 1, 1, moodHex);
      px(b, cx + 2, eyeY,     1, 1, moodHex);
      px(b, cx + 1, eyeY + 1, 1, 1, moodHex);
      px(b, cx + 2, eyeY + 2, 1, 1, moodHex);
    }

    if (castLight) {
      const [lr, lg, lb] = moodLightRGB(stateName, pulse);
      r.addLight({ x: cx, y: tipY, radius: 10, color: [lr, lg, lb], intensity: 0.95, kind: 'glow' });
    }
    b.style(S_RESET);
  }

  return { fig, draw };
}
