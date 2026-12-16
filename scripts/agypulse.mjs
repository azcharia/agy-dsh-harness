#!/usr/bin/env node
/**
 * agypulse CLI & Version-First ASAR Self-Heal Engine for Google Antigravity Desktop (v4.0.0)
 *
 * Commands:
 *   node scripts/agypulse.mjs inspect           Inspect installed Antigravity version, ASAR unpack patterns & CDP state
 *   node scripts/agypulse.mjs apply             Inject native-preserving agypulse CSS & inline HUD into active Hub windows
 *   node scripts/agypulse.mjs status            Probe installed patch state & active windows
 *   node scripts/agypulse.mjs benchmark         Measure payload size, JS heap, DOM nodes, and tick compute
 *   node scripts/agypulse.mjs self-heal         Version-first single-door recovery (live CDP + fail-closed ASAR stage)
 *   node scripts/agypulse.mjs install-native    Patch dist/main.js only (early CDP + Hub-only loader; zero theme hijack)
 *   node scripts/agypulse.mjs uninstall-native  Restore stock app.asar from backup
 *   node scripts/agypulse.mjs panic-remove      Circuit breaker: remove all injected DOM elements and observers
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { execSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_CSS = path.resolve(ROOT_DIR, 'dist', 'agypulse.css');
const DIST_HUD = path.resolve(ROOT_DIR, 'dist', 'agypulse.js');
const LOG_FILE = path.resolve(ROOT_DIR, 'logs', 'self-heal.log');
const MAX_LOG_BYTES = 65536;

const NATIVE_PATCH_MARKER = '// AGYPULSE Native Main Process Loader (Zero Background Process)';
const NATIVE_PATCH_REVISION = '// AGYPULSE Patch Revision: v4.0.1';
const CDP_SWITCH_MARKER_START = '// AGYPULSE Early CDP Port Switch (start)';
const CDP_SWITCH_MARKER_END = '// AGYPULSE Early CDP Port Switch (end)';

const LEGACY_DSH_MARKER = '// AGY-DSH Native Main Process Loader (Zero Background Process)';
const LEGACY_CDP_START = '// AGY-DSH Early CDP Port Switch (start)';
const LEGACY_CDP_END = '// AGY-DSH Early CDP Port Switch (end)';

function appendHealLog(message) {
  try {
    fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });
    if (fs.existsSync(LOG_FILE)) {
      const st = fs.statSync(LOG_FILE);
      if (st.size > MAX_LOG_BYTES) {
        const tail = fs.readFileSync(LOG_FILE).subarray(-32768).toString('utf8');
        const nl = tail.indexOf('\n');
        fs.writeFileSync(LOG_FILE, nl >= 0 ? tail.slice(nl + 1) : tail, 'utf8');
      }
    }
    fs.appendFileSync(LOG_FILE, `[${new Date().toISOString()}] ${message}\n`, 'utf8');
  } catch {
    /** INVARIANT: Logging must never interrupt recovery flow */
  }
}

let cachedAsarMod;
function resolveAsarModule() {
  if (cachedAsarMod !== undefined) return cachedAsarMod;
  const req = createRequire(import.meta.url);
  const localAsarDir = path.join(ROOT_DIR, 'node_modules', '@electron', 'asar');
  if (fs.existsSync(path.join(localAsarDir, 'package.json'))) {
    try {
      cachedAsarMod = req(localAsarDir);
      return cachedAsarMod;
    } catch {
      /** INVARIANT: Fall through to standard module resolution */
    }
  }
  try {
    cachedAsarMod = req('@electron/asar');
    return cachedAsarMod;
  } catch {
    cachedAsarMod = null;
    return null;
  }
}

function asarExtractAll(asarPath, destDir) {
  const asarMod = resolveAsarModule();
  if (asarMod && typeof asarMod.extractAll === 'function') {
    asarMod.extractAll(asarPath, destDir);
    return;
  }
  execSync(`npx -y @electron/asar extract "${asarPath}" "${destDir}"`, { stdio: 'pipe' });
}

/**
 * Dynamically discover BOTH unpacked directories (`unpackDir`) AND root-level unpacked files (`unpack`, e.g. `icon.ico` in v2.41.1+).
 */
function discoverUnpackedPatterns(asarPath) {
  const asarMod = resolveAsarModule();
  if (!asarMod || typeof asarMod.getRawHeader !== 'function') {
    return { unpackDir: undefined, unpack: undefined, unpackedFiles: [] };
  }
  try {
    const header = asarMod.getRawHeader(asarPath)?.header;
    if (!header) return { unpackDir: undefined, unpack: undefined, unpackedFiles: [] };
    const unpackedFiles = [];
    const topDirs = new Set();
    const rootFiles = new Set();

    const walk = (node, prefix = '') => {
      if (!node || typeof node !== 'object') return;
      if (node.unpacked && !node.files && prefix) {
        unpackedFiles.push(prefix);
        const parts = prefix.split('/');
        if (parts[0] === 'node_modules' && parts.length >= 2) {
          topDirs.add(
            parts[1].startsWith('@') && parts.length >= 3
              ? `node_modules/${parts[1]}/${parts[2]}`
              : `node_modules/${parts[1]}`,
          );
        } else if (parts.length >= 2) {
          topDirs.add(parts[0]);
        } else {
          rootFiles.add(parts[0]);
        }
      }
      if (node.files) {
        for (const [k, v] of Object.entries(node.files)) {
          walk(v, prefix ? `${prefix}/${k}` : k);
        }
      }
    };
    walk(header);

    const dirs = Array.from(topDirs);
    const files = Array.from(rootFiles);
    const unpackDir = dirs.length === 0 ? undefined : dirs.length === 1 ? dirs[0] : `{${dirs.join(',')}}`;
    const unpack = files.length === 0 ? undefined : files.length === 1 ? files[0] : `{${files.join(',')}}`;
    return { unpackDir, unpack, unpackedFiles };
  } catch {
    return { unpackDir: undefined, unpack: undefined, unpackedFiles: [] };
  }
}

function readAsarAppVersion(asarPath) {
  const asarMod = resolveAsarModule();
  if (!asarMod || typeof asarMod.extractFile !== 'function' || !fs.existsSync(asarPath)) return null;
  try {
    const pkg = JSON.parse(asarMod.extractFile(asarPath, 'package.json').toString('utf8'));
    return pkg?.version || null;
  } catch {
    return null;
  }
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

function verifyRepackedIntegrity(sourceAsar, repackedAsar, expectedUnpackedFiles = []) {
  const asarMod = resolveAsarModule();
  if (!asarMod || typeof asarMod.listPackage !== 'function') {
    return { ok: false, skipped: true, reason: 'ASAR_MODULE_UNAVAILABLE', missingFiles: [], missingUnpacked: [] };
  }
  const stockList = asarMod
    .listPackage(sourceAsar)
    .filter((f) => !f.endsWith('agypulse-bundle.js') && !f.endsWith('agy-dsh-bundle.js'));
  const repackedSet = new Set(asarMod.listPackage(repackedAsar));
  const missingFiles = stockList.filter((f) => !repackedSet.has(f));
  const repackedUnpacked = new Set(discoverUnpackedPatterns(repackedAsar).unpackedFiles);
  const missingUnpacked = expectedUnpackedFiles.filter((f) => !repackedUnpacked.has(f));
  return {
    ok: missingFiles.length === 0 && missingUnpacked.length === 0,
    missingFiles,
    missingUnpacked,
  };
}

async function asarPackDir(srcDir, destAsar, { unpackDir, unpack } = {}) {
  const asarMod = resolveAsarModule();
  if (!asarMod || typeof asarMod.createPackageWithOptions !== 'function') {
    throw new Error('@electron/asar module is required; run npm install.');
  }
  const opts = { dot: true };
  if (unpackDir) opts.unpackDir = unpackDir;
  if (unpack) opts.unpack = unpack;
  await asarMod.createPackageWithOptions(srcDir, destAsar, opts);
}

const ACTIVE_PORT_FILES = [
  path.join(os.homedir(), 'AppData', 'Roaming', 'Antigravity', 'DevToolsActivePort'),
  path.join(os.homedir(), 'AppData', 'Local', 'Antigravity', 'DevToolsActivePort'),
  path.join(os.homedir(), '.antigravity', 'DevToolsActivePort'),
  path.join(os.homedir(), 'Library', 'Application Support', 'Antigravity', 'DevToolsActivePort'),
  path.join(os.homedir(), '.config', 'Antigravity', 'DevToolsActivePort'),
];

function appResourcesDir() {
  if (process.platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    return path.join(localAppData, 'Programs', 'antigravity', 'resources');
  }
  if (process.platform === 'darwin') {
    return '/Applications/Antigravity.app/Contents/Resources';
  }
  return '/opt/Antigravity/resources';
}

function connectNativeWebSocket(wsUrl, timeoutMs = 3000) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const ws = new globalThis.WebSocket(wsUrl);
    const messageHandlers = [];
    const errorHandlers = [];
    const closeHandlers = [];

    const failConnect = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(connectTimer);
      try {
        ws.close();
      } catch {
        /** INVARIANT: Safe close on failed connect */
      }
      reject(err);
    };

    const connectTimer = setTimeout(() => {
      failConnect(new Error(`WebSocket connect timeout after ${timeoutMs}ms`));
    }, timeoutMs);
    connectTimer.unref?.();

    ws.addEventListener('open', () => {
      if (settled) {
        try {
          ws.close();
        } catch {
          /** INVARIANT: Ignore late open close errors */
        }
        return;
      }
      settled = true;
      clearTimeout(connectTimer);
      resolve({
        on(event, fn) {
          if (event === 'message') messageHandlers.push(fn);
          else if (event === 'error') errorHandlers.push(fn);
          else if (event === 'close') closeHandlers.push(fn);
        },
        send(text) {
          if (ws.readyState !== globalThis.WebSocket.OPEN) throw new Error('WebSocket is not open');
          ws.send(text);
        },
        close() {
          try {
            if (ws.readyState === globalThis.WebSocket.OPEN || ws.readyState === globalThis.WebSocket.CONNECTING) {
              ws.close();
            }
          } catch {
            /** INVARIANT: Safe socket close */
          }
        },
      });
    });

    ws.addEventListener('message', async (ev) => {
      let text = '';
      if (typeof ev.data === 'string') text = ev.data;
      else if (ev.data instanceof ArrayBuffer) text = Buffer.from(ev.data).toString('utf8');
      else if (ev.data && typeof ev.data.arrayBuffer === 'function') {
        text = Buffer.from(await ev.data.arrayBuffer()).toString('utf8');
      }
      for (const fn of messageHandlers) fn(text);
    });

    ws.addEventListener('error', (ev) => {
      const err = ev?.error instanceof Error ? ev.error : new Error(ev?.message || 'WebSocket error');
      if (!settled) {
        failConnect(err);
        return;
      }
      for (const fn of errorHandlers) fn(err);
    });

    ws.addEventListener('close', () => {
      if (!settled) {
        failConnect(new Error('WebSocket closed before opening'));
        return;
      }
      for (const fn of closeHandlers) fn();
    });
  });
}

export function readAllDevToolsActivePorts() {
  const seenPorts = new Set();
  const entries = [];
  for (const filePath of ACTIVE_PORT_FILES) {
    if (!fs.existsSync(filePath)) continue;
    try {
      const raw = fs.readFileSync(filePath, 'utf8').trim();
      const [portStr, wsPath] = raw.split(/\r?\n/);
      const port = Number(portStr);
      if (port > 0 && !seenPorts.has(port)) {
        seenPorts.add(port);
        entries.push({ port, wsPath: wsPath || '/devtools/browser', filePath });
      }
    } catch {
      /** INVARIANT: Skip unreadable candidate port file */
    }
  }
  return entries;
}

export function readDevToolsActivePort() {
  return readAllDevToolsActivePorts()[0] || null;
}

function httpGetJson(url, timeoutMs = 2500) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, { timeout: timeoutMs }, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode}`));
      }
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (err) {
          reject(err);
        }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('HTTP timeout'));
    });
  });
}

async function probeLiveDevToolsPort() {
  const retryDelays = [0, 250, 500];
  let lastCandidates = [];

  for (let attempt = 0; attempt < retryDelays.length; attempt++) {
    if (retryDelays[attempt] > 0) {
      await new Promise((r) => setTimeout(r, retryDelays[attempt]));
    }
    const candidates = readAllDevToolsActivePorts();
    lastCandidates = candidates;
    for (const candidate of candidates) {
      try {
        const versionInfo = await httpGetJson(`http://127.0.0.1:${candidate.port}/json/version`, 1000);
        let wsPath = candidate.wsPath;
        if (versionInfo?.webSocketDebuggerUrl) {
          try {
            wsPath = new URL(versionInfo.webSocketDebuggerUrl).pathname || wsPath;
          } catch {
            /** INVARIANT: Keep fallback wsPath */
          }
        }
        return { port: candidate.port, wsPath, filePath: candidate.filePath, version: versionInfo };
      } catch {
        /** INVARIANT: Try next candidate port */
      }
    }
  }

  if (lastCandidates.length === 0) {
    throw new Error('Antigravity DevToolsActivePort was not found. Apply native patch or start Antigravity with CDP.');
  }
  throw new Error(
    `No live Antigravity DevTools endpoint responded on candidate port(s): ${lastCandidates.map((c) => c.port).join(', ')}.`,
  );
}

async function createCdpSession(wsUrl) {
  if (typeof globalThis.WebSocket !== 'function') {
    throw new Error('Node.js >= 22 with native globalThis.WebSocket is required for CDP sessions.');
  }
  const ws = await connectNativeWebSocket(wsUrl, 3000);
  let nextId = 1;
  let closed = false;
  const pending = new Map();

  const rejectAllPending = (err) => {
    const error = err instanceof Error ? err : new Error(String(err || 'CDP socket closed'));
    for (const [id, entry] of pending.entries()) {
      pending.delete(id);
      entry.reject(error);
    }
  };

  ws.on('error', (err) => {
    closed = true;
    rejectAllPending(err || new Error('CDP WebSocket error'));
  });
  ws.on('close', () => {
    closed = true;
    rejectAllPending(new Error('CDP WebSocket closed'));
  });
  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    } catch {
      /** INVARIANT: Ignore malformed CDP messages */
    }
  });

  function call(method, params = {}, sessionId = undefined) {
    if (closed) return Promise.reject(new Error(`CDP session closed before calling ${method}`));
    return new Promise((resolve, reject) => {
      const id = nextId++;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP timeout calling ${method}`));
      }, 5000);

      pending.set(id, {
        resolve: (res) => {
          clearTimeout(timer);
          resolve(res);
        },
        reject: (err) => {
          clearTimeout(timer);
          reject(err);
        },
      });

      const payload = { id, method, params };
      if (sessionId) payload.sessionId = sessionId;
      try {
        ws.send(JSON.stringify(payload));
      } catch (err) {
        const entry = pending.get(id);
        if (entry) {
          pending.delete(id);
          entry.reject(err);
        }
      }
    });
  }

  return {
    ws,
    call,
    close: () => {
      closed = true;
      rejectAllPending(new Error('CDP session closed'));
      ws.close();
    },
  };
}

function isHubPageTarget(t) {
  if (!t || (t.type !== 'page' && t.type !== 'app')) return false;
  const u = String(t.url || '');
  if (!u || u.startsWith('devtools://') || u.startsWith('data:') || u.startsWith('plugin://') || u.startsWith('about:') || u.startsWith('chrome://')) {
    return false;
  }
  return u.startsWith('https://127.0.0.1:') || u.startsWith('http://127.0.0.1:');
}

async function executeAcrossAntigravityPages(expression) {
  const active = await probeLiveDevToolsPort();
  const { port, wsPath } = active;
  const results = [];

  let targets = [];
  try {
    const list = await httpGetJson(`http://127.0.0.1:${port}/json/list`);
    targets = list.filter((t) => isHubPageTarget(t) && t.webSocketDebuggerUrl);
  } catch {
    /** INVARIANT: Fall back to browser Target.attachToTarget */
  }

  if (targets.length > 0) {
    for (const target of targets) {
      const session = await createCdpSession(target.webSocketDebuggerUrl);
      try {
        const evalRes = await session.call('Runtime.evaluate', { expression, returnByValue: true });
        const exc = evalRes?.exceptionDetails;
        results.push({
          title: target.title || 'Antigravity Window',
          url: target.url,
          value: evalRes?.result?.value,
          exception: exc ? (exc.exception?.description || exc.text || 'Runtime.evaluate exception') : null,
        });
      } finally {
        session.close();
      }
    }
    return results;
  }

  const browserSession = await createCdpSession(`ws://127.0.0.1:${port}${wsPath}`);
  try {
    const { targetInfos = [] } = await browserSession.call('Target.getTargets');
    const pageTargets = targetInfos.filter((t) => isHubPageTarget(t));
    for (const target of pageTargets) {
      const { sessionId } = await browserSession.call('Target.attachToTarget', {
        targetId: target.targetId,
        flatten: true,
      });
      const evalRes = await browserSession.call(
        'Runtime.evaluate',
        { expression, returnByValue: true },
        sessionId,
      );
      const exc = evalRes?.exceptionDetails;
      results.push({
        title: target.title || 'Antigravity Window',
        url: target.url,
        value: evalRes?.result?.value,
        exception: exc ? (exc.exception?.description || exc.text || 'Runtime.evaluate exception') : null,
      });
    }
  } finally {
    browserSession.close();
  }
  return results;
}

function buildApplyExpression(cssText, hudJs) {
  return `(() => {
    try {
      const isAntigravityHub = Boolean(
        document.getElementById('root') &&
        (
          document.body?.classList?.contains('theme-standalone') ||
          document.querySelector('.agy-sheet, .agy-home, [data-testid="sidebar-content"], [data-testid="autoscroll-viewport"], .surface-composer-card')
        )
      );
      if (!isAntigravityHub) {
        return { status: 'skipped-non-hub', title: document.title };
      }

      if (window.__AGY_DSH_HARNESS__ && typeof window.__AGY_DSH_HARNESS__.disconnectAll === 'function') {
        try { window.__AGY_DSH_HARNESS__.disconnectAll(); } catch {}
      }
      document.getElementById('agy-dsh-theme-css')?.remove();
      if (document.documentElement?.getAttribute('data-agy-theme') === 'dsh-matte') {
        document.documentElement.removeAttribute('data-agy-theme');
      }
      if (document.body?.getAttribute('data-agy-theme') === 'dsh-matte') {
        document.body.removeAttribute('data-agy-theme');
      }
      if (document.body?.classList?.contains('theme-standalone') && !document.body.hasAttribute('data-agy-theme')) {
        document.body.setAttribute('data-agy-theme', '');
      }

      const STYLE_ID = 'agypulse-style';
      let styleEl = document.getElementById(STYLE_ID);
      if (!styleEl || !styleEl.isConnected) {
        if (styleEl) styleEl.remove();
        styleEl = document.createElement('style');
        styleEl.id = STYLE_ID;
        styleEl.setAttribute('data-agypulse-injected', 'true');
        (document.head || document.documentElement).appendChild(styleEl);
      }
      styleEl.textContent = ${JSON.stringify(cssText)};

      ${hudJs}

      return {
        status: 'applied',
        title: document.title,
        runtime: typeof window.__AGYPULSE__ !== 'undefined',
      };
    } catch (err) {
      return { status: 'error', message: err.message, stack: err.stack };
    }
  })()`;
}

function buildStatusExpression() {
  return `(() => {
    const styleEl = document.getElementById('agypulse-style');
    const pulse = window.__AGYPULSE__;
    const diag = pulse && typeof pulse.getDiagnostics === 'function' ? pulse.getDiagnostics() : null;
    const inlineBar = !!document.getElementById('agypulse-inline-bar');
    const ctxPill = !!document.getElementById('agypulse-ctx-pill');
    const statusSign = document.getElementById('agypulse-status-sign');
    const effortBadge = document.querySelector('[data-testid="model-selector-trigger"] .agypulse-effort-badge');
    return {
      title: document.title,
      styleApplied: !!styleEl,
      runtimeActive: !!pulse,
      version: pulse?.version || null,
      inlineBarActive: inlineBar,
      ctxPillActive: ctxPill,
      statusSignActive: !!statusSign,
      statusSignState: diag?.statusState || statusSign?.getAttribute('data-state') || null,
      effortBadgeReady: !!effortBadge,
      modelName: diag?.modelName || null,
      windowSize: diag?.windowSize || null,
      lastTickDurationMs: diag?.lastTickDurationMs ?? null,
      injectedCount: document.querySelectorAll('[data-agypulse-injected="true"]').length,
    };
  })()`;
}

function buildPanicRemoveExpression() {
  return `(() => {
    try {
      if (window.__AGYPULSE__ && typeof window.__AGYPULSE__.disconnectAll === 'function') {
        window.__AGYPULSE__.disconnectAll();
      }
      if (window.__AGY_DSH_HARNESS__ && typeof window.__AGY_DSH_HARNESS__.disconnectAll === 'function') {
        window.__AGY_DSH_HARNESS__.disconnectAll();
      }
      document.querySelectorAll('[data-agypulse-injected="true"], [data-dsh-injected="true"]').forEach((el) => el.remove());
      document.getElementById('agypulse-style')?.remove();
      document.getElementById('agy-dsh-theme-css')?.remove();
      if (document.documentElement?.getAttribute('data-agy-theme') === 'dsh-matte') {
        document.documentElement.removeAttribute('data-agy-theme');
      }
      if (document.body?.getAttribute('data-agy-theme') === 'dsh-matte') {
        document.body.removeAttribute('data-agy-theme');
      }
      document.querySelectorAll('.agypulse-smooth-caret-host, .agy-smooth-caret-host').forEach((el) => {
        el.classList.remove('agypulse-smooth-caret-host', 'agy-smooth-caret-host');
      });
      document.querySelectorAll('[data-agypulse-orch-badge="true"], [data-agy-orch-badge="true"]').forEach((el) => el.remove());
      document.querySelectorAll('[data-agypulse-orch-orig], [data-agy-orch-orig]').forEach((el) => {
        const orig = el.dataset.agypulseOrchOrig || el.dataset.agyOrchOrig;
        const tn = [...el.childNodes].reverse().find((n) => n.nodeType === 3 && (n.nodeValue || '').trim()) || el.lastChild;
        if (tn && tn.nodeType === 3 && orig) tn.nodeValue = orig;
        delete el.dataset.agypulseOrchOrig;
        delete el.dataset.agyOrchOrig;
      });
      document.querySelectorAll('.agypulse-effort-badge, .agy-effort-badge').forEach((el) => {
        el.classList.remove('agypulse-effort-badge', 'agy-effort-badge');
      });
      delete window.__AGYPULSE__;
      delete window.__AGY_DSH_HARNESS__;
      return { status: 'cleared', title: document.title };
    } catch (err) {
      return { status: 'error', message: err.message };
    }
  })()`;
}

function assertValidJsSyntax(code, filename, { isCommonJs = true } = {}) {
  const source = isCommonJs
    ? `(function (exports, require, module, __filename, __dirname) {\n${code}\n})`
    : code;
  try {
    new vm.Script(source, { filename });
  } catch (err) {
    throw new Error(`Syntax validation failed for ${filename}: ${err?.name || 'Error'}: ${err?.message || err}`);
  }
}

function hasAnyPatch(buf) {
  if (!buf) return false;
  return (
    buf.includes(Buffer.from(NATIVE_PATCH_MARKER)) ||
    buf.includes(Buffer.from(CDP_SWITCH_MARKER_START)) ||
    buf.includes(Buffer.from(LEGACY_DSH_MARKER)) ||
    buf.includes(Buffer.from(LEGACY_CDP_START))
  );
}

function isAsarPatched() {
  const resDir = appResourcesDir();
  const asarPath = path.join(resDir, 'app.asar');
  if (!fs.existsSync(asarPath)) return false;
  try {
    const buf = fs.readFileSync(asarPath);
    return (
      buf.includes(Buffer.from(NATIVE_PATCH_MARKER)) &&
      buf.includes(Buffer.from(NATIVE_PATCH_REVISION)) &&
      buf.includes(Buffer.from(CDP_SWITCH_MARKER_START))
    );
  } catch {
    return false;
  }
}

/**
 * Version-first pre-flight inspection of the currently installed Antigravity Desktop binary.
 */
function inspectInstalledAsar() {
  const resDir = appResourcesDir();
  const asarPath = path.join(resDir, 'app.asar');
  const backupPath = path.join(resDir, 'app.asar.backup');
  const stagedPath = path.join(resDir, 'app.asar.staged');
  const stagedMetaPath = `${stagedPath}.meta.json`;

  if (!fs.existsSync(asarPath)) {
    return { installed: false, resDir, asarPath };
  }

  const version = readAsarAppVersion(asarPath);
  const stat = fs.statSync(asarPath);
  const { unpackDir, unpack, unpackedFiles } = discoverUnpackedPatterns(asarPath);
  const asarMod = resolveAsarModule();
  let hasElectronRequire = false;
  let hasRemoveStalePort = false;
  if (asarMod && typeof asarMod.extractFile === 'function') {
    try {
      const mainJs = asarMod.extractFile(asarPath, 'dist/main.js').toString('utf8');
      hasElectronRequire = /require\(["']electron["']\)/.test(mainJs);
      hasRemoveStalePort = mainJs.includes('removeStaleActivePortFile');
    } catch {
      /** INVARIANT: Keep compatibility flags false when dist/main.js is unreadable */
    }
  }

  let stagedMeta = null;
  if (fs.existsSync(stagedMetaPath)) {
    try {
      stagedMeta = JSON.parse(fs.readFileSync(stagedMetaPath, 'utf8'));
    } catch {
      stagedMeta = null;
    }
  }

  return {
    installed: true,
    resDir,
    asarPath,
    version,
    sizeBytes: stat.size,
    mtimeMs: Math.trunc(stat.mtimeMs),
    patched: isAsarPatched(),
    hasBackup: fs.existsSync(backupPath),
    backupVersion: fs.existsSync(backupPath) ? readAsarAppVersion(backupPath) : null,
    hasStaged: fs.existsSync(stagedPath),
    stagedMeta,
    unpackDir: unpackDir || null,
    unpack: unpack || null,
    unpackedCount: unpackedFiles.length,
    mainCompat: {
      hasElectronRequire,
      hasRemoveStalePort,
    },
    cdpPorts: readAllDevToolsActivePorts().map((p) => p.port),
  };
}

function isPidAlive(pid) {
  const numPid = Number(pid);
  if (!Number.isInteger(numPid) || numPid <= 0) return false;
  try {
    process.kill(numPid, 0);
    return true;
  } catch (err) {
    return err?.code === 'EPERM';
  }
}

function disarmAutonomousExitSwapper(resDir) {
  const pidFile = path.join(resDir, 'app.asar.swapper.pid');
  if (!fs.existsSync(pidFile)) return;
  try {
    const pid = Number(fs.readFileSync(pidFile, 'utf8').trim());
    if (isPidAlive(pid)) {
      try { process.kill(pid); } catch { /** INVARIANT: Ignore already-exited swapper */ }
    }
    fs.rmSync(pidFile, { force: true });
  } catch {
    /** INVARIANT: Ignore swapper cleanup error */
  }
}

/**
 * Arms a single zero-CPU Windows kernel Wait-Process helper ONLY when app.asar.staged is waiting
 * on a locked running Antigravity instance. The instant Antigravity closes, it swaps app.asar
 * atomically and self-terminates (0 processes during normal patched operation).
 */
function armAutonomousExitSwapper(resDir, { silent = false } = {}) {
  if (process.platform !== 'win32') return { armed: false, reason: 'NON_WIN32' };
  const stagedPath = path.join(resDir, 'app.asar.staged');
  if (!fs.existsSync(stagedPath)) return { armed: false, reason: 'NO_STAGED' };

  const pidFile = path.join(resDir, 'app.asar.swapper.pid');
  if (fs.existsSync(pidFile)) {
    try {
      const existingPid = Number(fs.readFileSync(pidFile, 'utf8').trim());
      if (isPidAlive(existingPid)) {
        return { armed: true, alreadyArmed: true, pid: existingPid };
      }
    } catch {
      /** INVARIANT: Overwrite unreadable pidFile */
    }
  }

  const esc = (p) => String(p).replace(/'/g, "''");
  const psScript = [
    "$ErrorActionPreference = 'SilentlyContinue'",
    `$res = '${esc(resDir)}'`,
    "$pidFile = Join-Path $res 'app.asar.swapper.pid'",
    'Set-Content -Path $pidFile -Value $PID -Encoding ASCII',
    'try {',
    "  $procs = Get-Process -Name 'Antigravity'",
    '  while ($procs) {',
    '    Wait-Process -Id ($procs | Select-Object -ExpandProperty Id)',
    '    Start-Sleep -Milliseconds 350',
    "    $procs = Get-Process -Name 'Antigravity'",
    '  }',
    "  $staged = Join-Path $res 'app.asar.staged'",
    "  $target = Join-Path $res 'app.asar'",
    "  $tmp = Join-Path $res 'app.asar.new'",
    "  $meta = Join-Path $res 'app.asar.staged.meta.json'",
    "  $cmd = Join-Path $res 'apply-staged-asar.cmd'",
    '  if (Test-Path $staged) {',
    '    for ($i = 0; $i -lt 8; $i++) {',
    '      try {',
    '        Copy-Item -LiteralPath $staged -Destination $tmp -Force -ErrorAction Stop',
    '        Move-Item -LiteralPath $tmp -Destination $target -Force -ErrorAction Stop',
    '        Remove-Item -LiteralPath $staged,$meta,$cmd -Force',
    '        break',
    '      } catch {',
    '        Remove-Item -LiteralPath $tmp -Force',
    '        Start-Sleep -Milliseconds 400',
    '      }',
    '    }',
    '  }',
    '} finally {',
    '  Remove-Item -LiteralPath $pidFile -Force',
    '}',
  ].join('; ');

  try {
    const child = spawn(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-Command', psScript],
      { detached: true, stdio: 'ignore', windowsHide: true },
    );
    child.unref();
    appendHealLog(`Armed zero-CPU kernel exit-swapper (pid=${child.pid}) for automatic swap on Antigravity close.`);
    if (!silent) {
      console.log(`[agypulse] Armed autonomous exit-swapper (pid=${child.pid}): app.asar swaps automatically on next Antigravity close.`);
    }
    return { armed: true, alreadyArmed: false, pid: child.pid };
  } catch (err) {
    appendHealLog(`Failed to arm exit-swapper: ${err?.message || err}`);
    return { armed: false, error: err?.message || String(err) };
  }
}

function tryApplyStagedAsar(asarPath, stagedPath, stagedMetaPath = `${stagedPath}.meta.json`) {
  if (!fs.existsSync(stagedPath)) return { applied: false, reason: 'NO_STAGED_FILE' };
  const tempAsarPath = path.join(path.dirname(asarPath), 'app.asar.new');
  try {
    fs.copyFileSync(stagedPath, tempAsarPath);
    fs.renameSync(tempAsarPath, asarPath);
    fs.rmSync(stagedPath, { force: true });
    if (fs.existsSync(stagedMetaPath)) fs.rmSync(stagedMetaPath, { force: true });
    return { applied: true, staged: false };
  } catch (err) {
    try {
      if (fs.existsSync(tempAsarPath)) fs.rmSync(tempAsarPath, { force: true });
    } catch {
      /** INVARIANT: Ignore temp cleanup error */
    }
    if (err && (err.code === 'EBUSY' || err.code === 'EPERM' || err.code === 'EACCES')) {
      return { applied: false, staged: true, code: err.code, message: err.message };
    }
    throw err;
  }
}

function stripLegacyAndPulseMarkers(mainContent) {
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let out = mainContent;
  for (const [start, end] of [
    [CDP_SWITCH_MARKER_START, CDP_SWITCH_MARKER_END],
    [LEGACY_CDP_START, LEGACY_CDP_END],
  ]) {
    out = out.replace(new RegExp(`${esc(start)}[\\s\\S]*?${esc(end)}\\r?\\n?`, 'g'), '');
  }
  for (const marker of [NATIVE_PATCH_MARKER, LEGACY_DSH_MARKER]) {
    if (out.includes(marker)) {
      out = out.split(marker)[0].trimEnd() + '\n';
    }
  }
  return out;
}

function injectEarlyCdpSwitch(mainContent) {
  const snippet = [
    CDP_SWITCH_MARKER_START,
    'try {',
    '  const __agypulseElectron = require("electron");',
    '  if (__agypulseElectron && __agypulseElectron.app && __agypulseElectron.app.commandLine && !__agypulseElectron.app.commandLine.hasSwitch("remote-debugging-port")) {',
    '    __agypulseElectron.app.commandLine.appendSwitch("remote-debugging-port", "0");',
    '  }',
    '} catch {}',
    CDP_SWITCH_MARKER_END,
  ].join('\n');

  const elecReqRe = /^[^\n]*require\(["']electron["']\)[^\n]*\r?\n/m;
  if (elecReqRe.test(mainContent)) {
    return mainContent.replace(elecReqRe, (match) => `${match}${snippet}\n`);
  }
  const useStrictRe = /^["']use strict["'];?\r?\n/;
  if (useStrictRe.test(mainContent)) {
    return mainContent.replace(useStrictRe, (match) => `${match}${snippet}\n`);
  }
  return `${snippet}\n${mainContent}`;
}

async function cmdInspect() {
  const report = inspectInstalledAsar();
  console.log(JSON.stringify(report, null, 2));
  return report;
}

async function cmdApply({ silent = false } = {}) {
  if (!fs.existsSync(DIST_CSS)) throw new Error(`Stylesheet missing: ${DIST_CSS}`);
  if (!fs.existsSync(DIST_HUD)) throw new Error(`Runtime HUD missing: ${DIST_HUD}`);

  const cssText = fs.readFileSync(DIST_CSS, 'utf8');
  const hudJs = fs.readFileSync(DIST_HUD, 'utf8');
  const expr = buildApplyExpression(cssText, hudJs);
  const results = await executeAcrossAntigravityPages(expr);
  const errors = [];
  for (const r of results) {
    if (r.exception) errors.push(`${r.title}: ${r.exception}`);
    else if (r.value?.status === 'error') errors.push(`${r.title}: ${r.value.message || 'apply error'}`);
  }
  if (!silent) {
    console.log(`[agypulse] Applied inline telemetry HUD to ${results.length} window(s):`);
    for (const r of results) {
      const detail = r.exception ? `EXCEPTION: ${r.exception}` : (r.value?.status === 'error' ? `ERROR: ${r.value.message}` : (r.value?.status || 'ok'));
      console.log(`  * ${r.title}: ${detail}`);
    }
  }
  if (errors.length > 0) throw new Error(`Live apply reported error(s): ${errors.join('; ')}`);
  return results;
}

async function cmdStatus() {
  const info = inspectInstalledAsar();
  let results = [];
  try {
    results = await executeAcrossAntigravityPages(buildStatusExpression());
  } catch {
    results = [];
  }

  console.log(`\n=== agypulse Status (Antigravity v${info.version || '?'}, ${results.length} live window(s)) ===`);
  console.log(`Native Main Patch:   ${info.patched ? 'INSTALLED (v4.0.0, Cold-Start active)' : (info.hasStaged ? 'STAGED (close Antigravity & run apply-staged-asar.cmd)' : 'NOT INSTALLED (stock app.asar)')}`);
  console.log(`Stock Backup:        ${info.hasBackup ? `PRESENT (v${info.backupVersion || '?'})` : 'NONE'}`);
  console.log(`Unpacked Layout:     dir=${info.unpackDir || 'none'} | files=${info.unpack || 'none'} (${info.unpackedCount} entries)`);
  for (const r of results) {
    console.log(`\nWindow: "${r.title}"`);
    console.log(`  - Runtime Active:    ${r.value?.runtimeActive ? `YES (v${r.value?.version || '?'})` : 'NO'}`);
    console.log(`  - Inline Bar:        ${r.value?.inlineBarActive ? 'ACTIVE' : 'NOT FOUND'} (ctx=${r.value?.ctxPillActive ? 'YES' : 'NO'})`);
    console.log(`  - Status Sign:       ${r.value?.statusSignActive ? `ACTIVE (${r.value?.statusSignState})` : 'NOT FOUND'}`);
    console.log(`  - Effort Badge:      ${r.value?.effortBadgeReady ? 'YES' : 'NO'}`);
    console.log(`  - Model & Window:    ${r.value?.modelName || 'N/A'} (window: ${r.value?.windowSize || '?'})`);
    console.log(`  - Last Tick:         ${r.value?.lastTickDurationMs ?? 'N/A'} ms`);
    console.log(`  - Injected Nodes:    ${r.value?.injectedCount || 0}`);
  }
  return results;
}

async function cmdPanicRemove() {
  const results = await executeAcrossAntigravityPages(buildPanicRemoveExpression());
  console.log(`[agypulse] Panic-remove executed on ${results.length} window(s):`);
  for (const r of results) console.log(`  * ${r.title}: ${r.value?.status || 'done'}`);
  return results;
}

async function cmdInstallNative({ silent = false } = {}) {
  const info = inspectInstalledAsar();
  if (!info.installed) {
    throw new Error(`Antigravity app.asar not found at ${info.asarPath}`);
  }
  if (!info.mainCompat.hasElectronRequire) {
    throw new Error(`Unsupported Antigravity v${info.version || '?'} dist/main.js structure (missing require("electron")); aborting safely.`);
  }

  const { resDir, asarPath } = info;
  const backupPath = path.join(resDir, 'app.asar.backup');
  const stagedPath = path.join(resDir, 'app.asar.staged');
  const stagedMetaPath = `${stagedPath}.meta.json`;
  const stagedDir = path.join(resDir, '.agypulse-stage');
  const stagedArchive = path.join(stagedDir, 'app.asar');
  const tmpExtractDir = path.join(os.tmpdir(), `agypulse-asar-${process.pid}`);

  const currentBuf = fs.readFileSync(asarPath);
  const hasExistingPatch = hasAnyPatch(currentBuf);
  const currentVersion = info.version;
  const backupVersion = fs.existsSync(backupPath) ? readAsarAppVersion(backupPath) : null;

  if (!hasExistingPatch) {
    const needsBackupRefresh = !fs.existsSync(backupPath) || backupVersion !== currentVersion;
    if (needsBackupRefresh) {
      fs.copyFileSync(asarPath, backupPath);
      appendHealLog(`Refreshed app.asar.backup from pristine stock app.asar (v${currentVersion || '?'}).`);
      if (!silent) console.log(`[agypulse] Refreshed pristine backup (v${currentVersion || '?'}) -> ${backupPath}`);
    }
  }

  for (const dir of [tmpExtractDir, stagedDir]) {
    if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  }

  const useBackupBaseline = Boolean(
    hasExistingPatch && fs.existsSync(backupPath) && (!currentVersion || !backupVersion || currentVersion === backupVersion),
  );
  const baselineAsar = useBackupBaseline ? backupPath : asarPath;
  const sourceAppVersion = readAsarAppVersion(baselineAsar);
  const sourceStat = fs.statSync(asarPath);
  const sourceSize = sourceStat.size;
  const sourceMtimeMs = Math.trunc(sourceStat.mtimeMs);
  const sourceSha256 = sha256File(asarPath);
  const { unpackDir, unpack, unpackedFiles } = discoverUnpackedPatterns(baselineAsar);

  if (!silent) {
    console.log(
      `[agypulse] Pre-flight v${sourceAppVersion || '?'} ok (unpackDir=${unpackDir || 'none'}, unpack=${unpack || 'none'}, entries=${unpackedFiles.length}).`,
    );
  }

  let applyOutcome = { applied: false, staged: false };
  try {
    asarExtractAll(asarPath, tmpExtractDir);

    if (useBackupBaseline) {
      const asarMod = resolveAsarModule();
      if (asarMod && typeof asarMod.extractFile === 'function') {
        for (const rel of ['dist/main.js', 'dist/utils.js']) {
          try {
            const pristineBuf = asarMod.extractFile(backupPath, rel);
            fs.writeFileSync(path.join(tmpExtractDir, rel), pristineBuf);
          } catch {
            /** INVARIANT: Keep extracted file if baseline entry is absent */
          }
        }
      }
    }

    const legacyBundle = path.join(tmpExtractDir, 'dist', 'agy-dsh-bundle.js');
    if (fs.existsSync(legacyBundle)) fs.rmSync(legacyBundle, { force: true });

    const cssText = fs.existsSync(DIST_CSS) ? fs.readFileSync(DIST_CSS, 'utf8') : '';
    const hudJs = fs.existsSync(DIST_HUD) ? fs.readFileSync(DIST_HUD, 'utf8') : '';
    const bundleContent = `(() => {
      try {
        const inject = () => {
          const isHub = Boolean(
            document.getElementById('root') &&
            (
              document.body?.classList?.contains('theme-standalone') ||
              document.querySelector('.agy-sheet, .agy-home, [data-testid="sidebar-content"], [data-testid="autoscroll-viewport"], .surface-composer-card')
            )
          );
          if (!isHub) return;
          const STYLE_ID = 'agypulse-style';
          let styleEl = document.getElementById(STYLE_ID);
          if (!styleEl || !styleEl.isConnected) {
            if (styleEl) styleEl.remove();
            styleEl = document.createElement('style');
            styleEl.id = STYLE_ID;
            styleEl.setAttribute('data-agypulse-injected', 'true');
            (document.head || document.documentElement).appendChild(styleEl);
          }
          styleEl.textContent = ${JSON.stringify(cssText)};
          ${hudJs}
        };
        if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', inject, { once: true });
        else inject();
      } catch {}
    })();`;

    const bundleDest = path.join(tmpExtractDir, 'dist', 'agypulse-bundle.js');
    assertValidJsSyntax(bundleContent, 'dist/agypulse-bundle.js', { isCommonJs: false });
    fs.writeFileSync(bundleDest, bundleContent, 'utf8');

    const mainPath = path.join(tmpExtractDir, 'dist', 'main.js');
    let mainContent = stripLegacyAndPulseMarkers(fs.readFileSync(mainPath, 'utf8'));
    mainContent = injectEarlyCdpSwitch(mainContent);

    const cssInjectorPrefix = "(function(){try{const isHub=Boolean(document.getElementById('root')&&(document.body?.classList?.contains('theme-standalone')||document.querySelector('.agy-sheet,.agy-home,[data-testid=\"sidebar-content\"],[data-testid=\"autoscroll-viewport\"],.surface-composer-card')));if(!isHub)return;const id='agypulse-style';let s=document.getElementById(id);if(!s||!s.isConnected){if(s)s.remove();s=document.createElement('style');s.id=id;s.setAttribute('data-agypulse-injected','true');(document.head||document.documentElement).appendChild(s);}s.textContent=";
    const cssInjectorSuffix = ';}catch(e){}})();';
    assertValidJsSyntax(`${cssInjectorPrefix}""${cssInjectorSuffix}`, 'cssInjector(runtime)', { isCommonJs: false });

    const patchSnippet = `\n\n${NATIVE_PATCH_MARKER}\n${NATIVE_PATCH_REVISION}\n(function() {\n  try {\n    const electron = require('electron');\n    const fs = require('fs');\n    const path = require('path');\n    const liveCss = ${JSON.stringify(DIST_CSS)};\n    const liveHud = ${JSON.stringify(DIST_HUD)};\n    const fallbackBundle = path.join(__dirname, 'agypulse-bundle.js');\n\n    let cachedCssText = '';\n    let cachedHudText = '';\n    let cachedCssMtimeMs = -1;\n    let cachedHudMtimeMs = -1;\n    try {\n      if (fs.existsSync(liveCss) && fs.existsSync(liveHud)) {\n        cachedCssMtimeMs = fs.statSync(liveCss).mtimeMs;\n        cachedHudMtimeMs = fs.statSync(liveHud).mtimeMs;\n        cachedCssText = fs.readFileSync(liveCss, 'utf8');\n        cachedHudText = fs.readFileSync(liveHud, 'utf8');\n      } else if (fs.existsSync(fallbackBundle)) {\n        cachedHudText = fs.readFileSync(fallbackBundle, 'utf8');\n      }\n    } catch (e) {}\n\n    electron.app.on('web-contents-created', function(_event, contents) {\n      const injectIfHub = function() {\n        try {\n          if (typeof contents.getType === 'function' && contents.getType() === 'webview') return;\n          const url = contents.getURL() || '';\n          if (!(url.startsWith('https://127.0.0.1:') || url.startsWith('http://127.0.0.1:'))) return;\n          try {\n            if (fs.existsSync(liveCss) && fs.existsSync(liveHud)) {\n              const cssMtimeMs = fs.statSync(liveCss).mtimeMs;\n              const hudMtimeMs = fs.statSync(liveHud).mtimeMs;\n              if (cssMtimeMs !== cachedCssMtimeMs || !cachedCssText) {\n                cachedCssText = fs.readFileSync(liveCss, 'utf8');\n                cachedCssMtimeMs = cssMtimeMs;\n              }\n              if (hudMtimeMs !== cachedHudMtimeMs || !cachedHudText) {\n                cachedHudText = fs.readFileSync(liveHud, 'utf8');\n                cachedHudMtimeMs = hudMtimeMs;\n              }\n            }\n          } catch (e) {}\n          if (cachedCssText) {\n            const cssInjector = ${JSON.stringify(cssInjectorPrefix)} + JSON.stringify(cachedCssText) + ${JSON.stringify(cssInjectorSuffix)};\n            contents.executeJavaScript(cssInjector).catch(function() {});\n          }\n          if (cachedHudText) {\n            contents.executeJavaScript(cachedHudText).catch(function() {});\n          }\n        } catch (e) {}\n      };\n      contents.on('dom-ready', injectIfHub);\n      contents.on('did-finish-load', function() {\n        try {\n          if (typeof contents.getType === 'function' && contents.getType() === 'webview') return;\n          const url = contents.getURL() || '';\n          if (!(url.startsWith('https://127.0.0.1:') || url.startsWith('http://127.0.0.1:'))) return;\n          contents.executeJavaScript("Boolean(window.__AGYPULSE__ && document.getElementById('agypulse-style'))").then(function(ok) {\n            if (!ok) injectIfHub();\n          }).catch(function() {});\n        } catch (e) {}\n      });\n    });\n  } catch (e) {}\n})();\n`;

    const patchedMainContent = mainContent + patchSnippet;
    assertValidJsSyntax(patchedMainContent, 'dist/main.js', { isCommonJs: true });
    fs.writeFileSync(mainPath, patchedMainContent, 'utf8');

    fs.mkdirSync(stagedDir, { recursive: true });
    await asarPackDir(tmpExtractDir, stagedArchive, { unpackDir, unpack });

    const integrity = verifyRepackedIntegrity(baselineAsar, stagedArchive, unpackedFiles);
    if (!integrity.ok) {
      throw new Error(
        `Repack integrity gate failed${integrity.reason ? ` (${integrity.reason})` : ''}! Missing stock files: ${integrity.missingFiles.length}, missing unpacked files: ${integrity.missingUnpacked.length} (${integrity.missingUnpacked.slice(0, 5).join(', ')}). Aborting swap.`,
      );
    }

    const applyHelperPath = path.join(resDir, 'apply-staged-asar.cmd');
    applyOutcome = tryApplyStagedAsar(asarPath, stagedArchive, stagedMetaPath);
    if (applyOutcome.applied) {
      for (const p of [stagedPath, stagedMetaPath, applyHelperPath]) {
        if (fs.existsSync(p)) fs.rmSync(p, { force: true });
      }
      appendHealLog(`install-native applied patched app.asar (v${sourceAppVersion || '?'}, integrity=100%).`);
      if (!silent) console.log(`[agypulse] Patched app.asar directly (v${sourceAppVersion || '?'}, 100% stock & unpacked integrity verified).`);
    } else if (applyOutcome.staged) {
      fs.copyFileSync(stagedArchive, stagedPath);
      fs.writeFileSync(
        stagedMetaPath,
        JSON.stringify({
          appVersion: sourceAppVersion,
          sourceSha256,
          sourceSize,
          sourceMtimeMs,
          patchRevision: NATIVE_PATCH_REVISION,
          createdAt: new Date().toISOString(),
        }, null, 2),
        'utf8',
      );
      const appExePath = path.resolve(resDir, '..', 'Antigravity.exe');
      const applyHelper = [
        '@echo off',
        'setlocal',
        `set "RES=${resDir}"`,
        `set "APP_EXE=${appExePath}"`,
        'echo [agypulse] Closing Antigravity to activate native patch...',
        'taskkill /IM Antigravity.exe >nul 2>&1',
        'timeout /t 2 /nobreak >nul',
        'tasklist /FI "IMAGENAME eq Antigravity.exe" 2>nul | find /I "Antigravity.exe" >nul',
        'if %ERRORLEVEL% EQU 0 (',
        '  taskkill /F /IM Antigravity.exe >nul 2>&1',
        '  timeout /t 1 /nobreak >nul',
        ')',
        'copy /Y "%RES%\\app.asar.staged" "%RES%\\app.asar.new" >nul && move /Y "%RES%\\app.asar.new" "%RES%\\app.asar" >nul',
        'if %ERRORLEVEL% EQU 0 (',
        '  del /Q "%RES%\\app.asar.staged" >nul 2>&1',
        '  del /Q "%RES%\\app.asar.staged.meta.json" >nul 2>&1',
        '  echo [agypulse] Staged app.asar applied successfully. Relaunching Antigravity...',
        '  if exist "%APP_EXE%" start "" "%APP_EXE%"',
        ') else (',
        '  del /Q "%RES%\\app.asar.new" >nul 2>&1',
        '  echo [agypulse] Failed to apply staged app.asar. Close Antigravity and retry.',
        '  pause',
        '  exit /b 1',
        ')',
        '',
      ].join('\r\n');
      fs.writeFileSync(applyHelperPath, applyHelper, 'utf8');
      const swapper = armAutonomousExitSwapper(resDir, { silent });
      appendHealLog(`install-native staged app.asar.staged (v${sourceAppVersion || '?'}, ${applyOutcome.code || 'LOCKED'}, exitSwapper=${swapper.armed}).`);
      if (!silent) {
        console.warn(`[agypulse] app.asar is locked by running Antigravity (${applyOutcome.code || 'EBUSY'}).`);
        console.warn(`[agypulse] Staged verified v${sourceAppVersion || '?'} archive -> ${stagedPath}`);
        if (swapper.armed) {
          console.log('[agypulse] Autonomous mode active: simply close & reopen Antigravity normally (no manual .cmd needed).');
        }
        console.warn(`[agypulse] Optional immediate restart helper: "${applyHelperPath}"`);
      }
    }
  } finally {
    for (const dir of [tmpExtractDir, stagedDir]) {
      try {
        if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
      } catch {
        /** INVARIANT: Ignore temporary workspace cleanup errors */
      }
    }
  }

  return applyOutcome;
}

function isStagedArchiveValidForCurrentAsar(asarPath, stagedPath, stagedMetaPath) {
  if (!fs.existsSync(stagedPath) || !fs.existsSync(stagedMetaPath) || !fs.existsSync(asarPath)) {
    return false;
  }
  try {
    const meta = JSON.parse(fs.readFileSync(stagedMetaPath, 'utf8'));
    if (meta.patchRevision !== NATIVE_PATCH_REVISION) return false;
    const curStat = fs.statSync(asarPath);
    if (meta.sourceSize && curStat.size !== meta.sourceSize) return false;
    if (meta.sourceMtimeMs && Math.trunc(curStat.mtimeMs) === meta.sourceMtimeMs) return true;
    const curVer = readAsarAppVersion(asarPath);
    if (meta.appVersion && curVer && meta.appVersion !== curVer) return false;
    if (meta.sourceSha256 && sha256File(asarPath) !== meta.sourceSha256) return false;
    return true;
  } catch {
    return false;
  }
}

async function cmdSelfHeal({ silent = false } = {}) {
  const preflight = inspectInstalledAsar();
  appendHealLog(`self-heal invoked (silent=${silent}, installed=v${preflight.version || '?'})`);
  if (!silent) {
    console.log(`\n=== [agypulse] Version-First Self-Heal (Antigravity v${preflight.version || '?'}) ===`);
  }

  let hasLiveWindow = false;
  try {
    const candidatePorts = readAllDevToolsActivePorts();
    if (candidatePorts.length > 0) {
      const applyResults = await cmdApply({ silent });
      hasLiveWindow = Array.isArray(applyResults) && applyResults.length > 0;
      appendHealLog(`Step 1/2: Live CDP apply completed (ports=${candidatePorts.map((p) => p.port).join(',')}).`);
    } else {
      appendHealLog('Step 1/2: DevToolsActivePort not found (skipped live CDP apply).');
      if (!silent) console.log('[agypulse] Step 1/2: No active CDP port (stock launch); proceeding to native stage.');
    }
  } catch (err) {
    appendHealLog(`Step 1/2 warning: ${err.message}`);
    if (!silent) console.warn(`[agypulse] Step 1/2 warning: ${err.message}`);
  }

  const resDir = appResourcesDir();
  const asarPath = path.join(resDir, 'app.asar');
  const backupPath = path.join(resDir, 'app.asar.backup');
  const stagedPath = path.join(resDir, 'app.asar.staged');
  const stagedMetaPath = `${stagedPath}.meta.json`;
  const applyHelperPath = path.join(resDir, 'apply-staged-asar.cmd');

  let patched = preflight.patched;
  let nativeOutcome = { applied: patched, staged: false };
  if (!patched) {
    if (fs.existsSync(stagedPath)) {
      if (isStagedArchiveValidForCurrentAsar(asarPath, stagedPath, stagedMetaPath)) {
        if (hasLiveWindow && process.platform === 'win32') {
          nativeOutcome = { applied: false, staged: true, code: 'EBUSY_SKIPPED' };
        } else {
          const asarStat = fs.existsSync(asarPath) ? fs.statSync(asarPath) : null;
          const backupStat = fs.existsSync(backupPath) ? fs.statSync(backupPath) : null;
          if (asarStat && (!backupStat || backupStat.size !== asarStat.size)) {
            const currentBuf = fs.readFileSync(asarPath);
            if (!hasAnyPatch(currentBuf)) fs.copyFileSync(asarPath, backupPath);
          }
          nativeOutcome = tryApplyStagedAsar(asarPath, stagedPath, stagedMetaPath);
          patched = isAsarPatched();
          if (nativeOutcome.applied && fs.existsSync(applyHelperPath)) {
            try {
              fs.rmSync(applyHelperPath, { force: true });
            } catch {
              /** INVARIANT: Ignore helper cleanup failure */
            }
          }
        }
      } else {
        for (const p of [stagedPath, stagedMetaPath, applyHelperPath]) {
          try {
            if (fs.existsSync(p)) fs.rmSync(p, { force: true });
          } catch {
            /** INVARIANT: Ignore stale artifact cleanup failure */
          }
        }
        appendHealLog('Discarded stale app.asar.staged (version/hash mismatch with installed Antigravity).');
      }
    }
    if (!patched && !nativeOutcome.staged) {
      nativeOutcome = await cmdInstallNative({ silent });
      patched = isAsarPatched();
    } else if (!patched && nativeOutcome.staged) {
      armAutonomousExitSwapper(resDir, { silent });
    }
  } else {
    disarmAutonomousExitSwapper(resDir);
    for (const p of [stagedPath, stagedMetaPath, applyHelperPath]) {
      try {
        if (fs.existsSync(p)) fs.rmSync(p, { force: true });
      } catch {
        /** INVARIANT: Ignore residual staged cleanup failure */
      }
    }
  }

  appendHealLog(`Step 2/2: native=${patched ? 'VERIFIED' : (nativeOutcome.staged ? 'STAGED_LOCKED' : 'FAILED')}`);
  if (!silent) {
    console.log(
      `[agypulse] Step 2/2: Native ASAR = ${patched ? 'VERIFIED' : (nativeOutcome.staged ? `STAGED (${applyHelperPath})` : 'FAILED')}`,
    );
  }
}

async function cmdUninstallNative() {
  const resDir = appResourcesDir();
  disarmAutonomousExitSwapper(resDir);
  const asarPath = path.join(resDir, 'app.asar');
  const stagedPath = path.join(resDir, 'app.asar.staged');
  const stagedMetaPath = `${stagedPath}.meta.json`;
  const stagedDir = path.join(resDir, '.agypulse-stage');
  const legacyStagedDir = path.join(resDir, '.dsh-stage');
  const backupPath = path.join(resDir, 'app.asar.backup');
  const applyCmdPath = path.join(resDir, 'apply-staged-asar.cmd');

  for (const p of [stagedDir, legacyStagedDir]) {
    if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true });
  }
  for (const p of [stagedPath, stagedMetaPath, applyCmdPath]) {
    if (fs.existsSync(p)) fs.rmSync(p, { force: true });
  }
  if (fs.existsSync(backupPath)) {
    fs.copyFileSync(backupPath, asarPath);
    fs.rmSync(backupPath, { force: true });
    console.log('[agypulse] Restored stock app.asar from backup.');
  } else {
    console.log('[agypulse] No app.asar.backup found; installation appears stock.');
  }
}

async function cmdBenchmark() {
  const active = await probeLiveDevToolsPort();
  const list = await httpGetJson(`http://127.0.0.1:${active.port}/json/list`);
  const targets = list.filter((t) => isHubPageTarget(t) && t.webSocketDebuggerUrl);
  const cssBytes = fs.existsSync(DIST_CSS) ? fs.statSync(DIST_CSS).size : 0;
  const hudBytes = fs.existsSync(DIST_HUD) ? fs.statSync(DIST_HUD).size : 0;
  console.log('\n=== agypulse Real-Time Device Compute Benchmark ===');
  console.log(`Payload Size: CSS=${cssBytes} B + JS=${hudBytes} B = ${cssBytes + hudBytes} B (${((cssBytes + hudBytes) / 1024).toFixed(1)} KB)`);

  for (const target of targets) {
    const session = await createCdpSession(target.webSocketDebuggerUrl);
    try {
      await session.call('Performance.enable').catch(() => {});
      const perf = await session.call('Performance.getMetrics');
      const diagRes = await session.call('Runtime.evaluate', {
        expression: '(() => window.__AGYPULSE__?.getDiagnostics?.() || null)()',
        returnByValue: true,
      });
      const pick = ['JSHeapUsedSize', 'JSHeapTotalSize', 'Nodes', 'TaskDuration'];
      const metrics = Object.fromEntries((perf.metrics || []).filter((m) => pick.includes(m.name)).map((m) => [m.name, m.value]));
      console.log(`\nWindow: "${target.title || 'Antigravity'}"`);
      console.log(`  - JSHeapUsedSize:  ${((metrics.JSHeapUsedSize || 0) / (1024 * 1024)).toFixed(2)} MB`);
      console.log(`  - JSHeapTotalSize: ${((metrics.JSHeapTotalSize || 0) / (1024 * 1024)).toFixed(2)} MB`);
      console.log(`  - DOM Nodes:       ${metrics.Nodes ?? 'N/A'}`);
      console.log(`  - TaskDuration:    ${metrics.TaskDuration ?? 'N/A'} s`);
      console.log(`  - Diagnostics:     ${JSON.stringify(diagRes?.result?.value)}`);
    } finally {
      session.close();
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'status';
  const silent = args.includes('--silent');

  try {
    if (command === 'inspect') {
      await cmdInspect();
      process.exit(0);
    } else if (command === 'apply') {
      await cmdApply({ silent });
      process.exit(0);
    } else if (command === 'status') {
      await cmdStatus();
      process.exit(0);
    } else if (command === 'benchmark') {
      await cmdBenchmark();
      process.exit(0);
    } else if (command === 'panic-remove') {
      await cmdPanicRemove();
      process.exit(0);
    } else if (command === 'install-native') {
      await cmdInstallNative({ silent });
      process.exit(0);
    } else if (command === 'uninstall-native') {
      await cmdUninstallNative();
      process.exit(0);
    } else if (command === 'self-heal') {
      await cmdSelfHeal({ silent });
      process.exit(0);
    } else {
      console.error(`Unknown command: ${command}`);
      console.log('Usage: node scripts/agypulse.mjs [inspect|apply|status|benchmark|self-heal|panic-remove|install-native|uninstall-native]');
      process.exit(1);
    }
  } catch (err) {
    if (command === 'self-heal' || command === 'install-native') {
      appendHealLog(`${command} failed: ${err?.message || err}`);
    }
    if (!silent) console.error(`[agypulse ERROR] ${err.message}`);
    process.exit(1);
  }
}

function normalizeEntryPath(p) {
  if (!p) return '';
  let resolved = path.resolve(p);
  try {
    resolved = fs.realpathSync(resolved);
  } catch {
    /** INVARIANT: Keep path.resolve fallback */
  }
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

if (process.argv[1] && normalizeEntryPath(process.argv[1]) === normalizeEntryPath(fileURLToPath(import.meta.url))) {
  const isHeavy = process.argv.includes('install-native') || process.argv.includes('uninstall-native') || process.argv.includes('self-heal');
  const watchdog = setTimeout(() => {
    if (isHeavy) appendHealLog(`Watchdog expired after 90000ms (${process.argv[2] || 'unknown'}).`);
    process.exit(124);
  }, isHeavy ? 90000 : 4000);
  watchdog.unref();
  main();
}

export {
  discoverUnpackedPatterns,
  inspectInstalledAsar,
  executeAcrossAntigravityPages,
  cmdInspect,
  cmdApply,
  cmdStatus,
  cmdSelfHeal,
  cmdPanicRemove,
  cmdInstallNative,
  cmdUninstallNative,
  isAsarPatched,
};
