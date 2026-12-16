#!/usr/bin/env node
/**
 * AGY-DSH Harness CDP Injector for Antigravity 2.0 (Windows / Multi-Platform)
 * Zero-dependency live CSS & HUD JS injector via Chrome DevTools Protocol.
 *
 * Commands:
 *   node scripts/cdp-injector.mjs apply             Build & inject DSH theme and HUD into running Antigravity
 *   node scripts/cdp-injector.mjs status            Probe active windows and report injection status
 *   node scripts/cdp-injector.mjs panic-remove      Emergency circuit breaker: remove all injected elements
 *   node scripts/cdp-injector.mjs install-native    Install zero-daemon native preload patch into app resources
 *   node scripts/cdp-injector.mjs uninstall-native  Restore stock app.asar by removing resources/app directory
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_CSS = path.resolve(ROOT_DIR, 'dist', 'custom-theme.css');
const DIST_HUD = path.resolve(ROOT_DIR, 'dist', 'hud-overlay.js');
const LOG_FILE = path.resolve(ROOT_DIR, 'logs', 'self-heal.log');
const MAX_LOG_BYTES = 65536;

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
    // Logging must never crash recovery flow
  }
}

let cachedAsarMod = undefined;
function resolveAsarModule() {
  if (cachedAsarMod !== undefined) return cachedAsarMod;
  const req = createRequire(import.meta.url);
  const localAsarDir = path.join(ROOT_DIR, 'node_modules', '@electron', 'asar');
  if (fs.existsSync(path.join(localAsarDir, 'package.json'))) {
    try {
      cachedAsarMod = req(localAsarDir);
      return cachedAsarMod;
    } catch {}
  }
  try {
    cachedAsarMod = req('@electron/asar');
    return cachedAsarMod;
  } catch {}

  const candidateRoots = [];
  if (process.platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    candidateRoots.push(path.join(localAppData, 'npm-cache', '_npx'));
    candidateRoots.push(path.join(os.homedir(), 'AppData', 'Roaming', 'npm', 'node_modules'));
  } else {
    candidateRoots.push(path.join(os.homedir(), '.npm', '_npx'));
    candidateRoots.push('/usr/local/lib/node_modules');
    candidateRoots.push('/usr/lib/node_modules');
  }

  for (const root of candidateRoots) {
    try {
      if (!fs.existsSync(root)) continue;
      if (root.endsWith('_npx')) {
        for (const entry of fs.readdirSync(root)) {
          const libPath = path.join(root, entry, 'node_modules', '@electron', 'asar', 'lib', 'asar.js');
          if (fs.existsSync(libPath)) {
            cachedAsarMod = req(libPath);
            return cachedAsarMod;
          }
        }
      } else {
        const libPath = path.join(root, '@electron', 'asar', 'lib', 'asar.js');
        if (fs.existsSync(libPath)) {
          cachedAsarMod = req(libPath);
          return cachedAsarMod;
        }
      }
    } catch {}
  }

  cachedAsarMod = null;
  return null;
}

function asarExtractAll(asarPath, destDir) {
  const asarMod = resolveAsarModule();
  if (asarMod && typeof asarMod.extractAll === 'function') {
    asarMod.extractAll(asarPath, destDir);
    return;
  }
  execSync(`npx -y @electron/asar extract "${asarPath}" "${destDir}"`, { stdio: 'pipe' });
}

function discoverUnpackedPatterns(asarPath) {
  const asarMod = resolveAsarModule();
  if (!asarMod || typeof asarMod.getRawHeader !== 'function') {
    return { unpackDir: 'node_modules/chrome-devtools-mcp', unpackedFiles: [] };
  }
  try {
    const header = asarMod.getRawHeader(asarPath)?.header;
    if (!header) return { unpackDir: 'node_modules/chrome-devtools-mcp', unpackedFiles: [] };
    const unpackedFiles = [];
    const topDirs = new Set();
    const walk = (node, prefix = '') => {
      if (!node || typeof node !== 'object') return;
      if (node.unpacked && !node.files && prefix) {
        unpackedFiles.push(prefix);
        const parts = prefix.split('/');
        if (parts[0] === 'node_modules' && parts.length >= 2) {
          topDirs.add(parts[1].startsWith('@') && parts.length >= 3 ? `node_modules/${parts[1]}/${parts[2]}` : `node_modules/${parts[1]}`);
        } else if (parts.length >= 2) {
          topDirs.add(parts[0]);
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
    const unpackDir = dirs.length === 0
      ? undefined
      : dirs.length === 1
        ? dirs[0]
        : `{${dirs.join(',')}}`;
    return { unpackDir, unpackedFiles };
  } catch {
    return { unpackDir: 'node_modules/chrome-devtools-mcp', unpackedFiles: [] };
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
    return {
      ok: false,
      skipped: true,
      reason: 'ASAR_MODULE_UNAVAILABLE',
      missingFiles: [],
      missingUnpacked: [],
    };
  }
  const stockList = asarMod.listPackage(sourceAsar).filter((f) => !f.endsWith('agy-dsh-bundle.js'));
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

async function asarPackDir(srcDir, destAsar, { silent = false, unpackDir = 'node_modules/chrome-devtools-mcp' } = {}) {
  const asarMod = resolveAsarModule();
  if (asarMod && typeof asarMod.createPackageWithOptions === 'function') {
    const opts = { dot: true };
    if (unpackDir) opts.unpackDir = unpackDir;
    await asarMod.createPackageWithOptions(srcDir, destAsar, opts);
    return;
  }
  const unpackFlag = unpackDir ? ` --unpack-dir "${unpackDir}"` : '';
  execSync(`npx -y @electron/asar pack "${srcDir}" "${destAsar}"${unpackFlag}`, {
    stdio: silent ? 'pipe' : 'inherit',
  });
}

const ACTIVE_PORT_FILES = [
  path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), 'Antigravity', 'DevToolsActivePort'),
  path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'Antigravity', 'DevToolsActivePort'),
  path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), 'Antigravity IDE', 'DevToolsActivePort'),
  path.join(os.homedir(), '.gemini', 'antigravity', 'DevToolsActivePort'),
  // Darwin / Linux fallbacks for compatibility
  path.join(os.homedir(), 'Library', 'Application Support', 'Antigravity', 'DevToolsActivePort'),
  path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), 'Antigravity', 'DevToolsActivePort'),
];

export function appResourcesDir() {
  if (process.platform === 'win32') {
    return path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'Programs', 'antigravity', 'resources');
  }
  if (process.platform === 'darwin') {
    return '/Applications/Antigravity.app/Contents/Resources';
  }
  return '/opt/Antigravity/resources';
}

// Minimal RFC 6455 WebSocket Client (Fallback when globalThis.WebSocket is unavailable)
class MiniWebSocket {
  constructor(urlString) {
    this.url = new URL(urlString);
    this.socket = null;
    this.buffer = Buffer.alloc(0);
    this.listeners = new Map();
    this.fragments = [];
    this.fragmentOpcode = null;
    this.closed = false;
  }

  on(event, fn) {
    if (!this.listeners.has(event)) this.listeners.set(event, []);
    this.listeners.get(event).push(fn);
  }

  emit(event, ...args) {
    for (const fn of this.listeners.get(event) || []) {
      fn(...args);
    }
  }

  connect(timeoutMs = 3000) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const key = crypto.randomBytes(16).toString('base64');
      const req = http.request({
        hostname: this.url.hostname || '127.0.0.1',
        port: Number(this.url.port),
        path: this.url.pathname + this.url.search,
        method: 'GET',
        headers: {
          Connection: 'Upgrade',
          Upgrade: 'websocket',
          'Sec-WebSocket-Key': key,
          'Sec-WebSocket-Version': '13',
        },
      });

      const fail = (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(connectTimer);
        reject(err);
      };

      const connectTimer = setTimeout(() => {
        const err = new Error(`WebSocket connect timeout after ${timeoutMs}ms`);
        req.destroy(err);
        fail(err);
      }, timeoutMs);
      connectTimer.unref?.();

      req.on('error', fail);
      req.on('response', (res) => {
        res.resume();
        req.destroy();
        fail(new Error(`WebSocket upgrade rejected with HTTP ${res.statusCode}`));
      });
      req.on('upgrade', (res, socket, head) => {
        if (settled) {
          socket.destroy();
          return;
        }
        if (res.statusCode && res.statusCode !== 101) {
          socket.destroy();
          fail(new Error(`WebSocket upgrade rejected with HTTP ${res.statusCode}`));
          return;
        }
        settled = true;
        clearTimeout(connectTimer);
        this.socket = socket;
        socket.on('data', (chunk) => {
          this.buffer = Buffer.concat([this.buffer, chunk]);
          this._drainFrames();
        });
        socket.on('error', (err) => this.emit('error', err));
        socket.on('close', () => {
          this.closed = true;
          this.emit('close');
        });
        if (head && head.length > 0) {
          this.buffer = Buffer.concat([this.buffer, head]);
          this._drainFrames();
        }
        resolve(this);
      });
      req.end();
    });
  }

  _drainFrames() {
    while (this.buffer.length >= 2) {
      const firstByte = this.buffer[0];
      const secondByte = this.buffer[1];
      const fin = (firstByte & 0x80) !== 0;
      const opcode = firstByte & 0x0f;
      const isMasked = (secondByte & 0x80) !== 0;
      let payloadLen = secondByte & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (this.buffer.length < 4) return;
        payloadLen = this.buffer.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (this.buffer.length < 10) return;
        const bigLen = this.buffer.readBigUInt64BE(2);
        if (bigLen > BigInt(Number.MAX_SAFE_INTEGER)) {
          this.emit('error', new Error('WebSocket frame too large'));
          this.close();
          return;
        }
        payloadLen = Number(bigLen);
        offset = 10;
      }

      const maskLen = isMasked ? 4 : 0;
      if (this.buffer.length < offset + maskLen + payloadLen) return;

      let payload = this.buffer.subarray(offset + maskLen, offset + maskLen + payloadLen);
      if (isMasked) {
        const mask = this.buffer.subarray(offset, offset + 4);
        payload = Buffer.from(payload);
        for (let i = 0; i < payload.length; i++) {
          payload[i] ^= mask[i & 3];
        }
      } else {
        payload = Buffer.from(payload);
      }

      this.buffer = this.buffer.subarray(offset + maskLen + payloadLen);

      if (opcode === 0x8) {
        this.close();
        return;
      } else if (opcode === 0x9) {
        this._sendFrame(0x0a, payload); // Pong
        continue;
      } else if (opcode === 0x0a) {
        continue; // Pong
      }

      if (opcode === 0x1 || opcode === 0x2) {
        if (fin) {
          this.fragments = [];
          this.fragmentOpcode = null;
          if (opcode === 0x1) {
            this.emit('message', payload.toString('utf8'));
          }
        } else {
          this.fragmentOpcode = opcode;
          this.fragments = [payload];
        }
      } else if (opcode === 0x0) {
        if (this.fragmentOpcode !== null) {
          this.fragments.push(payload);
          if (fin) {
            const assembled = Buffer.concat(this.fragments);
            const msgOpcode = this.fragmentOpcode;
            this.fragments = [];
            this.fragmentOpcode = null;
            if (msgOpcode === 0x1) {
              this.emit('message', assembled.toString('utf8'));
            }
          }
        }
      }
    }
  }

  send(text) {
    if (this.closed || !this.socket || this.socket.destroyed) {
      throw new Error('WebSocket is closed');
    }
    const payload = Buffer.from(text, 'utf8');
    this._sendFrame(0x01, payload);
  }

  _sendFrame(opcode, payload) {
    if (!this.socket || this.socket.destroyed) return;
    const mask = crypto.randomBytes(4);
    const len = payload.length;
    let header;

    if (len < 126) {
      header = Buffer.alloc(2);
      header[0] = 0x80 | opcode;
      header[1] = 0x80 | len;
    } else if (len < 65536) {
      header = Buffer.alloc(4);
      header[0] = 0x80 | opcode;
      header[1] = 0x80 | 126;
      header.writeUInt16BE(len, 2);
    } else {
      header = Buffer.alloc(10);
      header[0] = 0x80 | opcode;
      header[1] = 0x80 | 127;
      header.writeBigUInt64BE(BigInt(len), 2);
    }

    const masked = Buffer.alloc(len);
    for (let i = 0; i < len; i++) {
      masked[i] = payload[i] ^ mask[i & 3];
    }

    this.socket.write(Buffer.concat([header, mask, masked]));
  }

  close() {
    this.closed = true;
    if (this.socket && !this.socket.destroyed) {
      try {
        this._sendFrame(0x08, Buffer.alloc(0));
      } catch {}
      this.socket.destroy();
    }
  }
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
      } catch {}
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
        } catch {}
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
          if (ws.readyState !== globalThis.WebSocket.OPEN) {
            throw new Error('WebSocket is not open');
          }
          ws.send(text);
        },
        close() {
          try {
            if (ws.readyState === globalThis.WebSocket.OPEN || ws.readyState === globalThis.WebSocket.CONNECTING) {
              ws.close();
            }
          } catch {}
        },
      });
    });

    ws.addEventListener('message', async (ev) => {
      let text = '';
      if (typeof ev.data === 'string') {
        text = ev.data;
      } else if (ev.data instanceof ArrayBuffer) {
        text = Buffer.from(ev.data).toString('utf8');
      } else if (ev.data && typeof ev.data.arrayBuffer === 'function') {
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

// DevToolsActivePort Reader & HTTP JSON Helpers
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
      // proceed to next path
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
          } catch {}
        }
        return { port: candidate.port, wsPath, filePath: candidate.filePath, version: versionInfo };
      } catch {
        // stale or unresponsive candidate port; try next
      }
    }
  }

  if (lastCandidates.length === 0) {
    throw new Error('Antigravity DevToolsActivePort was not found. Please ensure Antigravity 2.0 is running.');
  }
  throw new Error(
    `No live Antigravity DevTools endpoint responded on candidate port(s): ${lastCandidates.map((c) => c.port).join(', ')}.`
  );
}

async function createCdpSession(wsUrl) {
  const ws = typeof globalThis.WebSocket === 'function'
    ? await connectNativeWebSocket(wsUrl, 3000)
    : await new MiniWebSocket(wsUrl).connect(3000);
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
      // Ignore malformed messages
    }
  });

  function call(method, params = {}, sessionId = undefined) {
    if (closed) {
      return Promise.reject(new Error(`CDP session closed before calling ${method}`));
    }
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
  // Antigravity Hub always serves from local loopback (127.0.0.1); never target external websites or embedded webviews
  return u.startsWith('https://127.0.0.1:') || u.startsWith('http://127.0.0.1:');
}

async function executeAcrossAntigravityPages(expression, _persistOnReload = false) {
  const active = await probeLiveDevToolsPort();
  const { port, wsPath } = active;
  const results = [];

  // Strategy 1: /json/list query
  let targets = [];
  try {
    const list = await httpGetJson(`http://127.0.0.1:${port}/json/list`);
    targets = list.filter((t) => isHubPageTarget(t) && t.webSocketDebuggerUrl);
  } catch {
    // Fall back to strategy 2
  }

  if (targets.length > 0) {
    for (const target of targets) {
      const session = await createCdpSession(target.webSocketDebuggerUrl);
      try {
        const evalRes = await session.call('Runtime.evaluate', {
          expression,
          returnByValue: true,
        });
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

  // Strategy 2: Browser WebSocket and Target.attachToTarget
  const browserWsUrl = `ws://127.0.0.1:${port}${wsPath}`;
  const browserSession = await createCdpSession(browserWsUrl);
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
        sessionId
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

// Payload Builders
function buildApplyExpression(cssText, hudJs) {
  return `(() => {
    try {
      // Strict Antigravity Hub DOM Guard (never touch user web apps or embedded browser tabs)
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

      // 0. Titlebar Native Controls Sync
      const isLightMode = Boolean(
        document.body?.classList?.contains('theme-light') ||
        document.documentElement?.classList?.contains('light-theme') ||
        document.documentElement?.getAttribute('data-theme') === 'light'
      );
      try {
        if (!isLightMode && window.electronNative && typeof window.electronNative.setTitleBarOverlay === 'function') {
          window.electronNative.setTitleBarOverlay({ color: '#0e0e10', symbolColor: '#dcdcde' });
        }
      } catch (e) {}

      // 1. Theme CSS Injection BEFORE executing HUD JS (matching native loader; respects Light Mode)
      const STYLE_ID = 'agy-dsh-theme-css';
      let styleEl = document.getElementById(STYLE_ID);
      if (!styleEl || !styleEl.isConnected) {
        if (styleEl) styleEl.remove();
        styleEl = document.createElement('style');
        styleEl.id = STYLE_ID;
        styleEl.setAttribute('data-dsh-injected', 'true');
        (document.head || document.documentElement).appendChild(styleEl);
      }
      if (!isLightMode) {
        styleEl.textContent = ${JSON.stringify(cssText)};
        if (document.documentElement?.getAttribute('data-agy-theme') !== 'dsh-matte') {
          document.documentElement?.setAttribute('data-agy-theme', 'dsh-matte');
        }
        if (document.body && document.body.getAttribute('data-agy-theme') !== 'dsh-matte') {
          document.body.setAttribute('data-agy-theme', 'dsh-matte');
        }
      } else {
        styleEl.textContent = '';
        document.documentElement?.removeAttribute('data-agy-theme');
        document.body?.removeAttribute('data-agy-theme');
      }

      // 2. HUD Overlay JS Execution
      ${hudJs}

      return {
        status: 'applied',
        title: document.title,
        theme: document.body ? document.body.getAttribute('data-agy-theme') : null,
        hud: typeof window.__AGY_DSH_HARNESS__ !== 'undefined',
      };
    } catch (err) {
      return { status: 'error', message: err.message, stack: err.stack };
    }
  })()`;
}

function buildStatusExpression() {
  return `(() => {
    const styleEl = document.getElementById('agy-dsh-theme-css');
    const bodyBg = document.body ? window.getComputedStyle(document.body).backgroundColor : '';
    const themeActive = !!styleEl || bodyBg === 'rgb(17, 17, 19)';
    const harness = window.__AGY_DSH_HARNESS__;
    const diag = harness && typeof harness.getDiagnostics === 'function' ? harness.getDiagnostics() : null;
    const injectedElements = document.querySelectorAll('[data-dsh-injected="true"]').length;
    const miniPill = !!document.getElementById('agy-mini-context-pill');
    const sealPill = !!document.getElementById('agy-seal-pill');
    const ctxRingActive = !!document.querySelector('#agy-mini-context-pill .agy-ring-svg');
    const viewUsageReady = !!document.querySelector('#agy-ctx-popover [data-pop-tab="usage"]');
    const contextCard = !!document.getElementById('agy-context-card');
    const mascotDuo = document.getElementById('agy-mascot-duo');
    const astroCat = document.getElementById('agy-astro-cat');
    const coworkBuddy = document.getElementById('agy-cowork-buddy');
    const effortBadge = document.querySelector('[data-testid="model-selector-trigger"] .agy-effort-badge');
    const tokenCounters = document.querySelectorAll('.agy-turn-tokens').length;
    const codeTools = document.querySelectorAll('.agy-code-tool').length;
    const homeGlowVal = window.getComputedStyle(document.documentElement).getPropertyValue('--home-glow').trim();
    const homeEl = document.querySelector('.agy-home') || document.querySelector('.agy-sheet:has(.agy-home)');
    const doodleActive = homeEl ? window.getComputedStyle(homeEl, '::before').backgroundImage.includes('svg') : false;

    return {
      title: document.title,
      themeApplied: themeActive,
      harnessActive: !!harness,
      harnessVersion: harness?.version || null,
      injectedCount: injectedElements,
      miniPillActive: miniPill,
      sealPillActive: sealPill,
      ctxRingActive,
      viewUsageReady,
      contextCardActive: contextCard,
      mascotDuoActive: Boolean(mascotDuo && astroCat),
      astroCatActive: !!astroCat,
      coworkBuddyActive: !!coworkBuddy,
      astroCatState: diag?.astroCatState || mascotDuo?.getAttribute('data-state') || astroCat?.getAttribute('data-state') || null,
      effortBadgeReady: !!effortBadge,
      modelName: diag?.modelName || null,
      windowSize: diag?.windowSize || null,
      effectiveLimit: diag?.effectiveLimit || null,
      quotaLoaded: Boolean(diag?.quotaLoaded),
      lastTickDurationMs: diag?.lastTickDurationMs ?? null,
      turnTokensCount: tokenCounters,
      codeToolsCount: codeTools,
      homeGlowValue: homeGlowVal,
      homeGlowNeutralized: homeGlowVal === 'transparent',
      doodlePatternActive: doodleActive,
    };
  })()`;
}

function buildPanicRemoveExpression() {
  return `(() => {
    try {
      if (window.__AGY_DSH_HARNESS__ && typeof window.__AGY_DSH_HARNESS__.disconnectAll === 'function') {
        window.__AGY_DSH_HARNESS__.disconnectAll();
      }
      document.querySelectorAll('[data-dsh-injected="true"]').forEach((el) => el.remove());
      const styleEl = document.getElementById('agy-dsh-theme-css');
      if (styleEl) styleEl.remove();
      document.documentElement?.removeAttribute('data-agy-theme');
      if (document.body) {
        document.body.removeAttribute('data-agy-theme');
      }
      document.querySelectorAll('.agy-smooth-caret-host').forEach((el) => el.classList.remove('agy-smooth-caret-host'));
      document.querySelectorAll('[data-agy-orch-badge="true"]').forEach((el) => el.remove());
      document.querySelectorAll('[data-agy-orch-orig]').forEach((el) => {
        const orig = el.dataset.agyOrchOrig;
        const tn = [...el.childNodes].reverse().find((n) => n.nodeType === 3 && (n.nodeValue || '').trim()) || el.lastChild;
        if (tn && tn.nodeType === 3 && orig) tn.nodeValue = orig;
        delete el.dataset.agyOrchOrig;
      });
      document.querySelectorAll('.agy-effort-badge').forEach((el) => el.classList.remove('agy-effort-badge'));
      document.documentElement.removeAttribute('data-agy-code-lines');
      document.documentElement.removeAttribute('data-agy-code-nowrap');
      delete window.__AGY_DSH_HARNESS__;
      return { status: 'cleared', title: document.title };
    } catch (err) {
      return { status: 'error', message: err.message };
    }
  })()`;
}

// Commands
async function cmdApply({ silent = false } = {}) {
  if (!fs.existsSync(DIST_CSS)) {
    throw new Error(`Theme file missing: ${DIST_CSS}`);
  }
  if (!fs.existsSync(DIST_HUD)) {
    throw new Error(`HUD overlay file missing: ${DIST_HUD}`);
  }

  const cssText = fs.readFileSync(DIST_CSS, 'utf8');
  const hudJs = fs.readFileSync(DIST_HUD, 'utf8');
  const expr = buildApplyExpression(cssText, hudJs);

  const results = await executeAcrossAntigravityPages(expr, true);
  const errors = [];
  for (const r of results) {
    if (r.exception) errors.push(`${r.title}: ${r.exception}`);
    else if (r.value?.status === 'error') errors.push(`${r.title}: ${r.value.message || 'apply error'}`);
  }
  if (!silent) {
    console.log(`[AGY-DSH] Applied DSH Matte Theme and HUD to ${results.length} window(s):`);
    for (const r of results) {
      const detail = r.exception ? `EXCEPTION: ${r.exception}` : (r.value?.status === 'error' ? `ERROR: ${r.value.message}` : (r.value?.status || 'ok'));
      console.log(`  * ${r.title}: ${detail}`);
    }
  }
  if (errors.length > 0) {
    throw new Error(`Live apply reported error(s): ${errors.join('; ')}`);
  }
  return results;
}

async function cmdStatus() {
  const expr = buildStatusExpression();
  const results = await executeAcrossAntigravityPages(expr, false);
  const resDir = appResourcesDir();
  const asarBackup = path.join(resDir, 'app.asar.backup');
  const hasBackup = fs.existsSync(asarBackup);
  const isNativeInstalled = isAsarPatched();

  console.log(`\n=== AGY-DSH Harness Active Status (${results.length} window(s)) ===`);
  console.log(`Native Main Process Patch: ${isNativeInstalled ? 'INSTALLED (in app.asar, Cold-Start Persistence active)' : 'NOT DETECTED (app.asar is stock/unpatched)'}`);
  console.log(`Safety Backup Status:      ${hasBackup ? 'PRESENT (app.asar.backup exists)' : 'NONE'}`);
  for (const r of results) {
    console.log(`\nWindow: "${r.title}"`);
    console.log(`  - Theme Applied:       ${r.value?.themeApplied ? 'YES' : 'NO'}`);
    console.log(`  - Harness Active:      ${r.value?.harnessActive ? `YES (v${r.value?.harnessVersion || '?'})` : 'NO'}`);
    console.log(`  - Mini Context Pill:   ${r.value?.miniPillActive ? 'ACTIVE' : 'NOT FOUND'} (ring=${r.value?.ctxRingActive ? 'YES' : 'NO'}, viewUsage=${r.value?.viewUsageReady ? 'YES' : 'NO'})`);
    console.log(`  - Seal Pill:           ${r.value?.sealPillActive ? 'ACTIVE' : 'NOT FOUND'}`);
    console.log(`  - Model & Window:      ${r.value?.modelName || 'N/A'} (window: ${r.value?.windowSize || '?'})`);
    console.log(`  - Nova Cat Mascot:     ${r.value?.astroCatActive ? `ACTIVE (${r.value?.astroCatState}, pure cat)` : 'NOT FOUND'}`);
    console.log(`  - Effort Badge Ready:  ${r.value?.effortBadgeReady ? 'YES' : 'NO'}`);
    console.log(`  - Last Tick Duration:  ${r.value?.lastTickDurationMs ?? 'N/A'} ms`);
    console.log(`  - Glow Neutralized:    ${r.value?.homeGlowNeutralized ? 'YES (transparent)' : r.value?.homeGlowValue}`);
    console.log(`  - Doodle Pattern:      ${r.value?.doodlePatternActive ? 'ACTIVE' : 'N/A'}`);
    console.log(`  - Full Context Card:   ${r.value?.contextCardActive ? 'ACTIVE' : 'NOT FOUND'}`);
    console.log(`  - Turn Token Labels:   ${r.value?.turnTokensCount || 0}`);
    console.log(`  - Code Block Tools:    ${r.value?.codeToolsCount || 0}`);
    console.log(`  - Injected Elements:   ${r.value?.injectedCount || 0}`);
  }
  return results;
}

async function cmdPanicRemove() {
  const expr = buildPanicRemoveExpression();
  const results = await executeAcrossAntigravityPages(expr, false);
  console.log(`[AGY-DSH] Emergency Circuit Breaker: Cleared DSH elements from ${results.length} window(s):`);
  for (const r of results) {
    console.log(`  * ${r.title}: ${r.value?.status || 'ok'}`);
  }
  return results;
}

// Native Main Process Installation (Zero Background Process Mode via ASAR Repacking)
const NATIVE_PATCH_MARKER = '// AGY-DSH Native Main Process Loader (Zero Background Process)';
const NATIVE_PATCH_REVISION = '// AGY-DSH Patch Revision: v3.3.1-purecat';
const CDP_SWITCH_MARKER_START = '// AGY-DSH Early CDP Port Switch (start)';
const CDP_SWITCH_MARKER_END = '// AGY-DSH Early CDP Port Switch (end)';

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

function hasAnyDshPatch(buf) {
  if (!buf) return false;
  return buf.includes(Buffer.from(NATIVE_PATCH_MARKER)) || buf.includes(Buffer.from(CDP_SWITCH_MARKER_START));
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
    } catch {}
    if (err && (err.code === 'EBUSY' || err.code === 'EPERM' || err.code === 'EACCES')) {
      return { applied: false, staged: true, code: err.code, message: err.message };
    }
    throw err;
  }
}

function injectEarlyCdpSwitch(mainContent) {
  // Remove previous Early CDP Port Switch block if present
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const stripRe = new RegExp(`${esc(CDP_SWITCH_MARKER_START)}[\\s\\S]*?${esc(CDP_SWITCH_MARKER_END)}\\r?\\n?`, 'g');
  let cleaned = mainContent.replace(stripRe, '');

  const electronRequireRe = /^((?:const|var|let)\s+(\w+)\s*=\s*require\(["']electron["']\);\r?\n)/m;
  const match = cleaned.match(electronRequireRe);
  const electronRef = match ? match[2] : null;
  const snippet = [
    CDP_SWITCH_MARKER_START,
    `try {`,
    `  const __agyApp = ${electronRef ? `${electronRef}?.app || ` : ''}require('electron')?.app;`,
    `  if (__agyApp?.commandLine && !__agyApp.commandLine.hasSwitch('remote-debugging-port')) {`,
    `    __agyApp.commandLine.appendSwitch('remote-debugging-port', '0');`,
    `  }`,
    `} catch {}`,
    CDP_SWITCH_MARKER_END,
  ].join('\n');

  if (match && typeof match.index === 'number') {
    const insertAt = match.index + match[0].length;
    return cleaned.slice(0, insertAt) + snippet + '\n' + cleaned.slice(insertAt);
  }
  // Fallback prepend right after "use strict"; or at top if compiled module shape changed
  const strictMatch = cleaned.match(/^(['"]use strict['"];\r?\n)/);
  if (strictMatch) {
    const insertAt = strictMatch[0].length;
    return cleaned.slice(0, insertAt) + snippet + '\n' + cleaned.slice(insertAt);
  }
  return snippet + '\n' + cleaned;
}

async function cmdInstallNative({ silent = false } = {}) {
  const resDir = appResourcesDir();
  const asarPath = path.join(resDir, 'app.asar');
  const stagedPath = path.join(resDir, 'app.asar.staged');
  const stagedMetaPath = `${stagedPath}.meta.json`;
  const backupPath = path.join(resDir, 'app.asar.backup');
  const tmpExtractDir = path.join(resDir, 'app-extract-tmp');
  const unpackedAppDir = path.join(resDir, 'app');

  if (!fs.existsSync(asarPath) && !fs.existsSync(backupPath)) {
    throw new Error(`Could not find Antigravity resources at ${resDir}. Is Antigravity installed?`);
  }

  // 1. Safety backup of stock app.asar:
  // Refresh app.asar.backup ONLY when app.asar has zero DSH patch markers (pristine stock update).
  const currentBuf = fs.existsSync(asarPath) ? fs.readFileSync(asarPath) : null;
  const hasExistingPatch = hasAnyDshPatch(currentBuf);
  const currentVersion = fs.existsSync(asarPath) ? readAsarAppVersion(asarPath) : null;
  const backupVersion = fs.existsSync(backupPath) ? readAsarAppVersion(backupPath) : null;

  if (!hasExistingPatch && fs.existsSync(asarPath)) {
    if (!silent) {
      console.log(`[AGY-DSH] Detected pristine stock app.asar (v${currentVersion || '?'}). Refreshed app.asar.backup.`);
    }
    fs.copyFileSync(asarPath, backupPath);
    appendHealLog(`Refreshed app.asar.backup from pristine stock app.asar (v${currentVersion || '?'}).`);
  } else if (!fs.existsSync(backupPath)) {
    if (!silent) {
      console.warn(`[AGY-DSH] Warning: app.asar already contains a DSH patch and app.asar.backup is missing. Skipping backup overwrite.`);
    }
  }

  const stagedDir = path.join(resDir, '.dsh-stage');
  const stagedArchive = path.join(stagedDir, 'app.asar');

  // 2. Clean temporary extraction & staging workspaces
  for (const dir of [tmpExtractDir, stagedDir]) {
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }

  // Always extract from asarPath so @electron/asar resolves adjacent app.asar.unpacked cleanly;
  // when re-patching the same Antigravity version, restore pristine dist/main.js & dist/utils.js from backupPath.
  const useBackupBaseline = Boolean(
    hasExistingPatch &&
    fs.existsSync(backupPath) &&
    (!currentVersion || !backupVersion || currentVersion === backupVersion)
  );
  const extractSourceAsar = fs.existsSync(asarPath) ? asarPath : backupPath;
  const baselineAsar = useBackupBaseline ? backupPath : extractSourceAsar;
  const sourceAppVersion = readAsarAppVersion(baselineAsar);
  const sourceSha256 = fs.existsSync(asarPath) ? sha256File(asarPath) : sha256File(baselineAsar);
  const sourceStat = fs.existsSync(asarPath) ? fs.statSync(asarPath) : fs.statSync(baselineAsar);
  const sourceSize = sourceStat.size;
  const sourceMtimeMs = Math.trunc(sourceStat.mtimeMs);
  const { unpackDir, unpackedFiles } = discoverUnpackedPatterns(baselineAsar);

  // 3. Extract source asar cleanly
  if (!silent) {
    console.log(`[AGY-DSH] Extracting ${path.basename(extractSourceAsar)} (v${sourceAppVersion || '?'}, unpackDir=${unpackDir || 'none'}) into temporary workspace...`);
  }

  let applyOutcome = { applied: false, staged: false };
  try {
    asarExtractAll(extractSourceAsar, tmpExtractDir);

    if (useBackupBaseline) {
      const asarMod = resolveAsarModule();
      if (asarMod && typeof asarMod.extractFile === 'function') {
        for (const rel of ['dist/main.js', 'dist/utils.js']) {
          try {
            const pristineBuf = asarMod.extractFile(backupPath, rel);
            fs.writeFileSync(path.join(tmpExtractDir, rel), pristineBuf);
          } catch {}
        }
      }
    }

    // 4. Prepare bundled fallback (used only if live workspace files are unavailable)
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
          const isLight = Boolean(
            document.body?.classList?.contains('theme-light') ||
            document.documentElement?.classList?.contains('light-theme') ||
            document.documentElement?.getAttribute('data-theme') === 'light'
          );
          if (!isLight) {
            try {
              if (window.electronNative && typeof window.electronNative.setTitleBarOverlay === 'function') {
                window.electronNative.setTitleBarOverlay({ color: '#0e0e10', symbolColor: '#dcdcde' });
              }
            } catch (e) {}
            const STYLE_ID = 'agy-dsh-theme-css';
            let styleEl = document.getElementById(STYLE_ID);
            if (!styleEl || !styleEl.isConnected) {
              if (styleEl) styleEl.remove();
              styleEl = document.createElement('style');
              styleEl.id = STYLE_ID;
              styleEl.setAttribute('data-dsh-injected', 'true');
              (document.head || document.documentElement).appendChild(styleEl);
            }
            styleEl.textContent = ${JSON.stringify(cssText)};
            document.documentElement?.setAttribute('data-agy-theme', 'dsh-matte');
            document.body?.setAttribute('data-agy-theme', 'dsh-matte');
          }
          ${hudJs}
        };
        if (document.readyState === 'loading') {
          window.addEventListener('DOMContentLoaded', inject, { once: true });
        } else {
          inject();
        }
      } catch (e) {}
    })();`;

    const bundleDest = path.join(tmpExtractDir, 'dist', 'agy-dsh-bundle.js');
    assertValidJsSyntax(bundleContent, 'dist/agy-dsh-bundle.js', { isCommonJs: false });
    fs.writeFileSync(bundleDest, bundleContent, 'utf8');

    // 5. Clean up old preload patch if present (FAIL-001 guardrail)
    const preloadPath = path.join(tmpExtractDir, 'dist', 'preload.js');
    if (fs.existsSync(preloadPath)) {
      let pContent = fs.readFileSync(preloadPath, 'utf8');
      const oldMarker = '// AGY-DSH Native Preload Loader';
      if (pContent.includes(oldMarker)) {
        pContent = pContent.split(oldMarker)[0].trimEnd() + '\n';
        fs.writeFileSync(preloadPath, pContent, 'utf8');
      }
    }

    // 6. Surgically patch dist/main.js (Early CDP Switch + Function-First Zero-Flash Main Process Loader)
    // NOTE: Never overrides native Application Menu or Zoom persistence (handled natively by Antigravity v2.36+).
    const mainPath = path.join(tmpExtractDir, 'dist', 'main.js');
    let mainContent = fs.readFileSync(mainPath, 'utf8');

    if (mainContent.includes(NATIVE_PATCH_MARKER)) {
      mainContent = mainContent.split(NATIVE_PATCH_MARKER)[0].trimEnd() + '\n';
    }
    mainContent = injectEarlyCdpSwitch(mainContent);

    const cssInjectorPrefix = "(function(){try{const isHub=Boolean(document.getElementById('root')&&(document.body?.classList?.contains('theme-standalone')||document.querySelector('.agy-sheet,.agy-home,[data-testid=\"sidebar-content\"],[data-testid=\"autoscroll-viewport\"],.surface-composer-card')));if(!isHub)return;const isLight=Boolean(document.body?.classList?.contains('theme-light')||document.documentElement?.classList?.contains('light-theme')||document.documentElement?.getAttribute('data-theme')==='light');if(isLight)return;const id='agy-dsh-theme-css';let s=document.getElementById(id);if(!s||!s.isConnected){if(s)s.remove();s=document.createElement('style');s.id=id;s.setAttribute('data-dsh-injected','true');(document.head||document.documentElement).appendChild(s);}s.textContent=";
    const cssInjectorSuffix = ";document.documentElement?.setAttribute('data-agy-theme','dsh-matte');document.body?.setAttribute('data-agy-theme','dsh-matte');}catch(e){}})();";
    assertValidJsSyntax(`${cssInjectorPrefix}""${cssInjectorSuffix}`, 'cssInjector(runtime)', { isCommonJs: false });

    const patchSnippet = `\n\n${NATIVE_PATCH_MARKER}\n${NATIVE_PATCH_REVISION}\n(function() {\n  try {\n    const electron = require('electron');\n    const fs = require('fs');\n    const path = require('path');\n    const liveCss = ${JSON.stringify(DIST_CSS)};\n    const liveHud = ${JSON.stringify(DIST_HUD)};\n    const fallbackBundle = path.join(__dirname, 'agy-dsh-bundle.js');\n\n    let cachedCssText = '';\n    let cachedHudText = '';\n    let cachedCssMtimeMs = -1;\n    let cachedHudMtimeMs = -1;\n    try {\n      if (fs.existsSync(liveCss) && fs.existsSync(liveHud)) {\n        cachedCssMtimeMs = fs.statSync(liveCss).mtimeMs;\n        cachedHudMtimeMs = fs.statSync(liveHud).mtimeMs;\n        cachedCssText = fs.readFileSync(liveCss, 'utf8');\n        cachedHudText = fs.readFileSync(liveHud, 'utf8');\n      } else if (fs.existsSync(fallbackBundle)) {\n        cachedHudText = fs.readFileSync(fallbackBundle, 'utf8');\n      }\n    } catch (e) {}\n\n    // Matte dark boot surface (respects Light Mode & skips webview popup windows)\n    electron.app.on('browser-window-created', function(_event, win) {\n      try {\n        if (win && win.__isWebviewPopupWindow) return;\n        if (!electron.nativeTheme || electron.nativeTheme.shouldUseDarkColors) {\n          win.setBackgroundColor('#111113');\n        }\n      } catch (e) {}\n    });\n\n    // Inject single idempotent <style id="agy-dsh-theme-css"> + HUD strictly on Antigravity Hub pages\n    // Never injects into embedded browser webviews, WCV guest tabs, or user localhost dev servers.\n    electron.app.on('web-contents-created', function(_event, contents) {\n      const injectIfHub = function() {\n        try {\n          if (typeof contents.getType === 'function' && contents.getType() === 'webview') return;\n          const url = contents.getURL() || '';\n          if (!(url.startsWith('https://127.0.0.1:') || url.startsWith('http://127.0.0.1:'))) {\n            return;\n          }\n          try {\n            if (fs.existsSync(liveCss) && fs.existsSync(liveHud)) {\n              const cssMtimeMs = fs.statSync(liveCss).mtimeMs;\n              const hudMtimeMs = fs.statSync(liveHud).mtimeMs;\n              if (cssMtimeMs !== cachedCssMtimeMs || !cachedCssText) {\n                cachedCssText = fs.readFileSync(liveCss, 'utf8');\n                cachedCssMtimeMs = cssMtimeMs;\n              }\n              if (hudMtimeMs !== cachedHudMtimeMs || !cachedHudText) {\n                cachedHudText = fs.readFileSync(liveHud, 'utf8');\n                cachedHudMtimeMs = hudMtimeMs;\n              }\n            }\n          } catch (e) {}\n          const css = cachedCssText;\n          const hud = cachedHudText;\n\n          if (css) {\n            const cssInjector = ${JSON.stringify(cssInjectorPrefix)} + JSON.stringify(css) + ${JSON.stringify(cssInjectorSuffix)};\n            contents.executeJavaScript(cssInjector).catch(function() {});\n          }\n          if (hud) {\n            contents.executeJavaScript(hud).catch(function() {});\n          }\n        } catch (e) {}\n      };\n      contents.on('dom-ready', injectIfHub);\n      contents.on('did-finish-load', function() {\n        try {\n          if (typeof contents.getType === 'function' && contents.getType() === 'webview') return;\n          const url = contents.getURL() || '';\n          if (!(url.startsWith('https://127.0.0.1:') || url.startsWith('http://127.0.0.1:'))) return;\n          contents.executeJavaScript("Boolean(window.__AGY_DSH_HARNESS__ && document.getElementById('agy-dsh-theme-css'))").then(function(ok) {\n            if (!ok) injectIfHub();\n          }).catch(function() {});\n        } catch (e) {}\n      });\n    });\n  } catch (e) {}\n})();\n`;

    const patchedMainContent = mainContent + patchSnippet;
    assertValidJsSyntax(patchedMainContent, 'dist/main.js', { isCommonJs: true });
    fs.writeFileSync(mainPath, patchedMainContent, 'utf8');

    // 6.1 Patch dist/utils.js inside temporary workspace (Dark branch only — Light Mode '#FAFAFA' preserved untouched)
    const utilsPath = path.join(tmpExtractDir, 'dist', 'utils.js');
    if (fs.existsSync(utilsPath)) {
      let uContent = fs.readFileSync(utilsPath, 'utf8');
      uContent = uContent.replace(/backgroundColor = isLight \? '#FAFAFA' : '#131313';/g, "backgroundColor = isLight ? '#FAFAFA' : '#111113';");
      uContent = uContent.replace(/getThemeMode\(\)\.toUpperCase\(\)\.includes\('LIGHT'\) \? '#FAFAFA' : '#131313'/g, "getThemeMode().toUpperCase().includes('LIGHT') ? '#FAFAFA' : '#111113'");
      uContent = uContent.replace(/#001B4C/gi, '#111113');
      assertValidJsSyntax(uContent, 'dist/utils.js', { isCommonJs: true });
      fs.writeFileSync(utilsPath, uContent, 'utf8');
      if (!silent) console.log('[AGY-DSH] Patched dist/utils.js dark branch for zero-flash cold boot (Light Mode preserved).');
    }

    // 6.2 Update persistent app_storage.json surface color (only when not Light Mode)
    const appDataDir = process.platform === 'darwin'
      ? path.join(os.homedir(), 'Library', 'Application Support')
      : process.platform === 'win32'
        ? (process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'))
        : (process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'));
    const appStoragePath = path.join(appDataDir, 'Antigravity', 'app_storage.json');
    if (fs.existsSync(appStoragePath)) {
      try {
        const storageData = JSON.parse(fs.readFileSync(appStoragePath, 'utf8'));
        const curBg = String(storageData.hubSurfaceBackgroundColor || '').toUpperCase();
        if (curBg !== '#FAFAFA' && curBg !== '#FFFFFF') {
          storageData.hubSurfaceBackgroundColor = '#111113';
          fs.writeFileSync(appStoragePath, JSON.stringify(storageData, null, 2), 'utf8');
          if (!silent) console.log('[AGY-DSH] Updated app_storage.json: hubSurfaceBackgroundColor = #111113');
        }
      } catch (e) {
        if (!silent) console.warn('[AGY-DSH] Warning: Could not update app_storage.json:', e.message);
      }
    }

    // 7. Pack into isolated staging directory, verify 100% file & unpacked integrity, then replace atomically
    fs.mkdirSync(stagedDir, { recursive: true });
    if (!silent) console.log(`[AGY-DSH] Repacking patched main process into staging archive...`);
    await asarPackDir(tmpExtractDir, stagedArchive, { silent, unpackDir });

    const integrity = verifyRepackedIntegrity(baselineAsar, stagedArchive, unpackedFiles);
    if (!integrity.ok) {
      throw new Error(
        `Repack integrity gate failed${integrity.reason ? ` (${integrity.reason})` : ''}! Missing stock files: ${integrity.missingFiles.length}, missing unpacked files: ${integrity.missingUnpacked.length}. Aborting swap to protect upstream Antigravity features.`
      );
    }

    const applyHelperPath = path.join(resDir, 'apply-staged-asar.cmd');
    applyOutcome = tryApplyStagedAsar(asarPath, stagedArchive, stagedMetaPath);
    if (applyOutcome.applied) {
      for (const p of [stagedPath, stagedMetaPath, applyHelperPath]) {
        if (fs.existsSync(p)) fs.rmSync(p, { force: true });
      }
      appendHealLog(`install-native applied patched app.asar (v${sourceAppVersion || '?'}, integrity=100%).`);
      if (!silent) {
        console.log(`[AGY-DSH] Successfully repacked native Main Process loader into app.asar (v${sourceAppVersion || '?'}, 100% stock integrity verified).`);
        console.log('Zero background process, zero daemons: theme, HUD, and CDP flag auto-load upon cold start.');
      }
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
        'utf8'
      );
      const applyHelper = [
        '@echo off',
        'setlocal',
        `set "RES=${resDir}"`,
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
        '  echo [AGY-DSH] Staged app.asar applied successfully.',
        ') else (',
        '  del /Q "%RES%\\app.asar.new" >nul 2>&1',
        '  echo [AGY-DSH] Failed to apply staged app.asar. Close Antigravity and retry.',
        '  exit /b 1',
        ')',
        '',
      ].join('\r\n');
      fs.writeFileSync(applyHelperPath, applyHelper, 'utf8');
      appendHealLog(`install-native staged app.asar.staged (v${sourceAppVersion || '?'}, ${applyOutcome.code || 'LOCKED'}): app.asar is in use by Antigravity.`);
      if (!silent) {
        console.warn(`[AGY-DSH] app.asar is locked by running Antigravity (${applyOutcome.code || 'EBUSY'}).`);
        console.warn(`[AGY-DSH] Patched archive staged at: ${stagedPath}`);
        console.warn(`[AGY-DSH] Close Antigravity and run "${applyHelperPath}" (or self-heal) to finalize.`);
      }
    }
  } finally {
    // 8. Always cleanup temporary extraction/staging directories and legacy unpacked app directory
    for (const dir of [tmpExtractDir, stagedDir]) {
      try {
        if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
      } catch {}
    }
    try {
      if (fs.existsSync(unpackedAppDir)) fs.rmSync(unpackedAppDir, { recursive: true, force: true });
    } catch {}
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
    if (meta.sourceMtimeMs && Math.trunc(curStat.mtimeMs) === meta.sourceMtimeMs) {
      return true;
    }
    const curVer = readAsarAppVersion(asarPath);
    if (meta.appVersion && curVer && meta.appVersion !== curVer) return false;
    if (meta.sourceSha256 && sha256File(asarPath) !== meta.sourceSha256) return false;
    return true;
  } catch {
    return false;
  }
}

async function cmdSelfHeal({ silent = false } = {}) {
  appendHealLog(`self-heal invoked (silent=${silent})`);
  if (!silent) {
    console.log('\n=== [AGY-DSH] Initiating Single-Door Self-Healing Sequence ===');
  }

  let liveResult = null;
  let hasLiveWindow = false;
  try {
    const candidatePorts = readAllDevToolsActivePorts();
    if (candidatePorts.length > 0) {
      if (!silent) {
        console.log(`[AGY-DSH] Step 1/3: Probing active Antigravity window via CDP candidate port(s) (${candidatePorts.map((p) => p.port).join(', ')})...`);
      }
      const applyResults = await cmdApply({ silent });
      hasLiveWindow = Array.isArray(applyResults) && applyResults.length > 0;
      if (!silent) {
        const statusResults = await cmdStatus();
        liveResult = statusResults[0]?.value;
      }
      appendHealLog(`Step 1/3: Live CDP apply completed (candidates=${candidatePorts.map((p) => p.port).join(',')}).`);
    } else {
      if (!silent) console.log('[AGY-DSH] Step 1/3: No active DevToolsActivePort found (Antigravity may be closed or in stock pre-CDP state).');
      appendHealLog('Step 1/3: DevToolsActivePort not found (skipped live CDP apply).');
    }
  } catch (err) {
    appendHealLog(`Step 1/3 warning: ${err.message}`);
    if (!silent) console.warn(`[AGY-DSH] Step 1/3 Warning: Live injection skipped or partial: ${err.message}`);
  }

  if (!silent) console.log('[AGY-DSH] Step 2/3: Verifying native Main Process persistence in app.asar...');
  const resDir = appResourcesDir();
  const asarPath = path.join(resDir, 'app.asar');
  const backupPath = path.join(resDir, 'app.asar.backup');
  const stagedPath = path.join(resDir, 'app.asar.staged');
  const stagedMetaPath = `${stagedPath}.meta.json`;
  const applyHelperPath = path.join(resDir, 'apply-staged-asar.cmd');

  let patched = isAsarPatched();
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
            if (!hasAnyDshPatch(currentBuf)) {
              fs.copyFileSync(asarPath, backupPath);
            }
          }
          nativeOutcome = tryApplyStagedAsar(asarPath, stagedPath, stagedMetaPath);
          patched = isAsarPatched();
          if (nativeOutcome.applied) {
            try {
              if (fs.existsSync(applyHelperPath)) fs.rmSync(applyHelperPath, { force: true });
            } catch {}
            if (!silent) {
              console.log('[AGY-DSH] Applied verified version-matched app.asar.staged cleanly.');
            }
          }
        }
      } else {
        // Stale staged archive from an older Antigravity version — discard to NEVER downgrade!
        try { fs.rmSync(stagedPath, { force: true }); } catch {}
        try { fs.rmSync(stagedMetaPath, { force: true }); } catch {}
        try { fs.rmSync(applyHelperPath, { force: true }); } catch {}
        appendHealLog('Discarded stale app.asar.staged (version/hash mismatch with installed Antigravity).');
        if (!silent) {
          console.log('[AGY-DSH] Discarded stale app.asar.staged from previous Antigravity version to protect upstream update.');
        }
      }
    }
    if (!patched && !nativeOutcome.staged) {
      if (!silent) {
        console.log('[AGY-DSH] Native patch missing, outdated, or overwritten by official Antigravity update.');
        console.log('[AGY-DSH] Running hardened cmdInstallNative() with integrity verification...');
      }
      nativeOutcome = await cmdInstallNative({ silent });
      patched = isAsarPatched();
      if (patched && !silent) {
        console.log('[AGY-DSH] Native patch successfully repaired. Cold-start persistence secured.');
      }
    }
  } else {
    for (const p of [stagedPath, stagedMetaPath, applyHelperPath]) {
      if (fs.existsSync(p)) {
        try { fs.rmSync(p, { force: true }); } catch {}
      }
    }
    if (!silent) console.log('[AGY-DSH] Native patch is active and healthy in app.asar.');
  }

  appendHealLog(`Step 2/3: native=${patched ? 'VERIFIED' : (nativeOutcome.staged ? 'STAGED_LOCKED' : 'FAILED')}`);

  // 3. Final summary
  if (!silent) {
    console.log('[AGY-DSH] Step 3/3: Self-healing integrity verification:');
    console.log(`  - Native app.asar Patch:   ${patched ? 'VERIFIED' : (nativeOutcome.staged ? `STAGED (restart/close Antigravity & run ${applyHelperPath})` : 'FAILED')}`);
    if (liveResult) {
      console.log(`  - Live Theme Applied:      ${liveResult.themeApplied ? 'YES' : 'NO'}`);
      console.log(`  - Mini Context Pill:       ${liveResult.miniPillActive ? 'ACTIVE' : 'NOT FOUND'}`);
      console.log(`  - Seal Pill:               ${liveResult.sealPillActive ? 'ACTIVE' : 'NOT FOUND'}`);
    }
    console.log('=== [AGY-DSH] Self-Healing Complete ===\n');
  }
}

async function cmdUninstallNative() {
  const resDir = appResourcesDir();
  const asarPath = path.join(resDir, 'app.asar');
  const stagedPath = path.join(resDir, 'app.asar.staged');
  const stagedMetaPath = `${stagedPath}.meta.json`;
  const stagedDir = path.join(resDir, '.dsh-stage');
  const backupPath = path.join(resDir, 'app.asar.backup');
  const appDir = path.join(resDir, 'app');
  const applyCmdPath = path.join(resDir, 'apply-staged-asar.cmd');
  const legacyApplyCmdPath = path.join(ROOT_DIR, 'scripts', 'apply-staged-asar.cmd');

  for (const p of [appDir, stagedDir]) {
    if (fs.existsSync(p)) {
      fs.rmSync(p, { recursive: true, force: true });
    }
  }
  for (const p of [stagedPath, stagedMetaPath, applyCmdPath, legacyApplyCmdPath]) {
    if (fs.existsSync(p)) {
      fs.rmSync(p, { force: true });
    }
  }

  if (fs.existsSync(backupPath)) {
    fs.copyFileSync(backupPath, asarPath);
    fs.rmSync(backupPath, { force: true });
    console.log(`[AGY-DSH] Restored stock app.asar from backup. Native patch uninstalled.`);
  } else {
    console.log(`[AGY-DSH] No app.asar.backup found. App appears to be in stock state.`);
  }
}

async function cmdBenchmark() {
  const active = await probeLiveDevToolsPort();
  const list = await httpGetJson(`http://127.0.0.1:${active.port}/json/list`);
  const targets = list.filter((t) => isHubPageTarget(t) && t.webSocketDebuggerUrl);
  const cssBytes = fs.existsSync(DIST_CSS) ? fs.statSync(DIST_CSS).size : 0;
  const hudBytes = fs.existsSync(DIST_HUD) ? fs.statSync(DIST_HUD).size : 0;
  console.log(`\n=== AGY-DSH Real-Time Device Compute Benchmark ===`);
  console.log(`Payload Size: CSS=${cssBytes} B + HUD=${hudBytes} B = ${cssBytes + hudBytes} B (${((cssBytes + hudBytes) / 1024).toFixed(1)} KB)`);

  for (const target of targets) {
    const session = await createCdpSession(target.webSocketDebuggerUrl);
    try {
      await session.call('Performance.enable').catch(() => {});
      const perf = await session.call('Performance.getMetrics');
      const diagRes = await session.call('Runtime.evaluate', {
        expression: `(() => window.__AGY_DSH_HARNESS__?.getDiagnostics?.() || null)()`,
        returnByValue: true,
      });
      const pick = ['JSHeapUsedSize', 'JSHeapTotalSize', 'Nodes', 'LayoutCount', 'RecalcStyleCount', 'TaskDuration', 'ScriptDuration'];
      const metrics = Object.fromEntries((perf.metrics || []).filter((m) => pick.includes(m.name)).map((m) => [m.name, m.value]));
      const diag = diagRes?.result?.value;
      console.log(`\nWindow: "${target.title || 'Antigravity'}"`);
      console.log(`  - JSHeapUsedSize:  ${((metrics.JSHeapUsedSize || 0) / (1024 * 1024)).toFixed(2)} MB`);
      console.log(`  - JSHeapTotalSize: ${((metrics.JSHeapTotalSize || 0) / (1024 * 1024)).toFixed(2)} MB`);
      console.log(`  - DOM Nodes:       ${metrics.Nodes ?? 'N/A'}`);
      console.log(`  - TaskDuration:    ${metrics.TaskDuration ?? 'N/A'} s`);
      console.log(`  - Diagnostics:     ${JSON.stringify(diag)}`);
    } finally {
      session.close();
    }
  }
}

// CLI Entrypoint
async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'apply';
  const silent = args.includes('--silent');

  try {
    if (command === 'apply') {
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
      await cmdInstallNative();
      process.exit(0);
    } else if (command === 'uninstall-native') {
      await cmdUninstallNative();
      process.exit(0);
    } else if (command === 'self-heal') {
      await cmdSelfHeal({ silent });
      process.exit(0);
    } else {
      console.error(`Unknown command: ${command}`);
      console.log('Usage: node scripts/cdp-injector.mjs [apply|status|benchmark|self-heal|panic-remove|install-native|uninstall-native]');
      process.exit(1);
    }
  } catch (err) {
    if (command === 'self-heal' || command === 'install-native') {
      appendHealLog(`${command} failed: ${err?.message || err}`);
    }
    if (!silent) {
      console.error(`[AGY-DSH ERROR] ${err.message}`);
    }
    process.exit(1);
  }
}

function normalizeEntryPath(p) {
  if (!p) return '';
  let resolved = path.resolve(p);
  try {
    resolved = fs.realpathSync(resolved);
  } catch {
    // keep path.resolve fallback if realpath fails
  }
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

if (process.argv[1] && normalizeEntryPath(process.argv[1]) === normalizeEntryPath(fileURLToPath(import.meta.url))) {
  const isHeavy = process.argv.includes('install-native') || process.argv.includes('uninstall-native') || process.argv.includes('self-heal');
  const watchdog = setTimeout(() => {
    if (isHeavy) {
      appendHealLog(`Watchdog expired after 90000ms (${process.argv[2] || 'unknown'}).`);
    }
    process.exit(124);
  }, isHeavy ? 90000 : 4000);
  watchdog.unref();

  main();
}

export {
  executeAcrossAntigravityPages,
  cmdApply,
  cmdStatus,
  cmdSelfHeal,
  cmdPanicRemove,
  cmdInstallNative,
  cmdUninstallNative,
  isAsarPatched,
};
