// @ts-check
// Pixelcore Character Sheet & Sky-Only Export Page for Nova (28x28) & Bit (18x18).
// Default mode: 320x180 character sheet (7 states x 2 characters) with T=2s seamless loop.
// Export mode (?export=nova|bit&state=<name>): sky-only backdrop (depth === 0) for --view final,depth.

import {
  createApp, setFrame, withUrlEnv, bakeScene, Z, registerPalette,
  createPoseSheet, createSheetCell, sheetCell, sheetEnv,
  actorBox, actorBoxes, createUiTheme, uiText,
} from './engine/pixelcore.js';
import {
  STATES, KEY_DIR, PAPER_RAMP, buildMascotPalette, createNova, createBit,
} from './characters.js';

const params = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
const exportChar = params.get('export'); // 'nova' | 'bit' | null
const exportStateParam = params.get('states') || params.get('state') || 'resting';
const exportStateList = exportStateParam.split(',').map((s) => s.trim()).filter(Boolean);
const isExport = exportChar === 'nova' || exportChar === 'bit';

const FRAME = isExport ? { width: 320, height: 128 } : { width: 320, height: 180 }; // px:size
const S = setFrame(FRAME.width, FRAME.height);
const W = FRAME.width, H = FRAME.height;
const T = 2; // seamless loop length (seconds) for character sheet

registerPalette('mascots', buildMascotPalette());

const BASE_ENV = sheetEnv({ key: KEY_DIR, ambient: 0.36, intensity: 0.80, warm: 0.25 });
const ENV = withUrlEnv({
  palette: 'mascots',
  ...BASE_ENV,
  lights: { enabled: true, k: 1.35, dither: 0 },
  bloom: { enabled: true, threshold: 2.0, intensity: 0.14, radius: 2, emissive: 0.30 },
  ...(isExport ? { sky: { top: [0, 0, 0], bottom: [0, 0, 0] } } : {}),
});

const SHEET = createPoseSheet({ cols: STATES.length, rows: 2, view: [W, H], pad: 4, label: 10, floor: 0.92 });
const C = createSheetCell();
const THEME = createUiTheme({ text: PAPER_RAMP[5], ink: PAPER_RAMP[0] });

// Export grid geometry (spacious stride so point lights never bleed across frames or rows)
export const EXPORT_LAYOUT = {
  nova: { frameW: 28, frameH: 28, padX: 10, padY: 12, strideX: 48, strideY: 56 },
  bit:  { frameW: 18, frameH: 18, padX: 12, padY: 12, strideX: 40, strideY: 48 },
};

const nova = createNova();
const bit = createBit();

/** @param {number} t @param {typeof STATES[number]} st */
function sheetFrameFor(t, st) {
  if (st.frames <= 1 || st.sheetCycles <= 0) return 0;
  const u = (((t % T) + T) % T) / T;
  return Math.floor(u * st.sheetCycles * st.frames + 1e-6) % st.frames;
}

/** @param {any} app */
const scene = (app) => ({
  camera: { x: 0, y: 0 },
  enter() {
    app.renderer.setEnvironment(ENV);
    app.renderer.preloadPalette('mascots');
    if (isExport) {
      // Sky-only backdrop: depth === 0 everywhere outside drawn pixels (formats.md §6)
      app.setLayers([]);
      return;
    }
    const baked = bakeScene({
      seed: 1,
      view: [W, H],
      size: [W, H],
      layers: [{ name: 'surface', z: Z.SURFACE, parallax: 1 }],
      stages: [{
        name: 'paper',
        paint(ctx) {
          const P = ctx.layers.surface;
          P.brush({ z: Z.WALL, occ: 0 });
          P.rect(0, 0, W, H, PAPER_RAMP[4]);
          P.brush({ z: Z.SURFACE, occ: 0 });
          for (let row = 0; row < SHEET.rows; row++) {
            sheetCell(SHEET, row * SHEET.cols, C);
            P.rect(0, C.floor, W, C.y0 + C.h - C.floor, PAPER_RAMP[3]);
          }
        },
      }],
    });
    app.setLayers(baked);
  },
  /** @param {any} r */
  render(r) {
    if (isExport) {
      const lay = EXPORT_LAYOUT[exportChar];
      const actor = exportChar === 'nova' ? nova : bit;
      for (let row = 0; row < exportStateList.length; row++) {
        const st = STATES.find((s) => s.name === exportStateList[row]) || STATES[0];
        for (let f = 0; f < st.frames; f++) {
          const ox = lay.padX + f * lay.strideX;
          const oy = lay.padY + row * lay.strideY;
          actor.draw(r, ox, oy, st.name, f, { castLight: true });
          const bx = actorBox(`${exportChar}:${st.name}:${f}`, ox, oy, lay.frameW, lay.frameH, r.time);
          bx.role = 'actor';
        }
      }
      return;
    }

    for (let col = 0; col < STATES.length; col++) {
      const st = STATES[col];
      const f = sheetFrameFor(r.time, st);

      // Top row: Nova (28x28)
      sheetCell(SHEET, col, C);
      const novaOx = Math.round(C.x - 14);
      const novaOy = Math.round(C.floor - 26);
      nova.draw(r, novaOx, novaOy, st.name, f, { castLight: false });
      const nb = actorBox(`nova:${st.name}`, novaOx, novaOy, 28, 28, r.time);
      nb.role = 'actor';

      // Bottom row: Bit (18x18)
      sheetCell(SHEET, STATES.length + col, C);
      const bitOx = Math.round(C.x - 9);
      const bitOy = Math.round(C.floor - 16);
      bit.draw(r, bitOx, bitOy, st.name, f, { castLight: false });
      const bb = actorBox(`bit:${st.name}`, bitOx, bitOy, 18, 18, r.time);
      bb.role = 'actor';
    }
  },
  /** @param {any} ui */
  drawUi(ui) {
    if (isExport) return;
    for (let col = 0; col < STATES.length; col++) {
      const st = STATES[col];
      sheetCell(SHEET, col, C);
      uiText(ui, `N:${st.name.slice(0, 5)}`, C.lx, C.ly, THEME);
      sheetCell(SHEET, STATES.length + col, C);
      uiText(ui, `B:${st.name.slice(0, 5)}`, C.lx, C.ly, THEME);
    }
  },
  time() {},
  inspect: () => ({
    warnings: [],
    views: STATES.length,
    cells: STATES.length * 2,
    figure: 28,
    loop: T,
    exportChar: exportChar || null,
    exportStates: exportStateList,
  }),
  boxes: () => actorBoxes(),
});

const app = await createApp({
  canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')),
  ...FRAME,
  seed: 1,
  scenes: { main: scene },
  initial: 'main',
});
app.start();
