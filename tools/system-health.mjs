/**
 * Dynamic Tool: System Health Inspector
 * Cordis Hot-Swappable MCP Dynamic Tool
 * Inspects Antigravity.exe memory usage and CDP debugging port connection status.
 */

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import http from 'node:http';
import { readDevToolsActivePort, inspectInstalledAsar } from '../scripts/agypulse.mjs';

const execFileAsync = promisify(execFile);

export const metadata = {
  name: 'system_health',
  description: 'Inspects Antigravity.exe process count, total RAM working set (MB), and CDP debugging port connection status.',
  inputSchema: {
    type: 'object',
    properties: {},
    required: [],
  },
};

function getCdpVersion(port) {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:${port}/json/version`, { timeout: 1500 }, (res) => {
      let data = '';
      res.on('data', (c) => { data += c; });
      res.on('end', () => {
        try {
          resolve({ ok: true, info: JSON.parse(data) });
        } catch {
          resolve({ ok: true, raw: data });
        }
      });
    });
    req.on('error', (err) => resolve({ ok: false, error: err.message }));
    req.on('timeout', () => {
      req.destroy();
      resolve({ ok: false, error: 'Connection timed out' });
    });
  });
}

export async function execute(_params = {}) {
  const timestamp = new Date().toISOString();
  let processCount = 0;
  let totalMemoryMb = 0;
  let processError = null;
  let platformUnsupported = false;

  if (process.platform !== 'win32') {
    platformUnsupported = true;
    processError = `Process inspection via tasklist is only supported on win32 (current platform: ${process.platform})`;
  } else {
    try {
      const { stdout } = await execFileAsync(
        'tasklist',
        ['/FI', 'IMAGENAME eq Antigravity.exe', '/FO', 'CSV', '/NH'],
        { encoding: 'utf8', timeout: 3000 }
      );
      const lines = (stdout || '').trim().split(/\r?\n/).filter(Boolean);
      let totalKb = 0;

      for (const line of lines) {
        if (!line.toLowerCase().includes('antigravity.exe')) continue;
        processCount++;
        const match = line.match(/"([^"]*\d[^"]*)\s*[Kk][BbOo]?"/);
        if (match) {
          const digits = match[1].replace(/[^\d]/g, '');
          const kb = parseInt(digits, 10);
          if (!Number.isNaN(kb)) totalKb += kb;
        }
      }

      totalMemoryMb = Math.round((totalKb / 1024) * 10) / 10;
    } catch (err) {
      processError = err.message || String(err);
    }
  }

  const activePortInfo = readDevToolsActivePort();
  let cdpStatus = { connected: false, port: null, browser: null };

  if (activePortInfo?.port) {
    const cdpCheck = await getCdpVersion(activePortInfo.port);
    cdpStatus = {
      connected: cdpCheck.ok,
      port: activePortInfo.port,
      path: activePortInfo.filePath,
      browser: cdpCheck.ok ? (cdpCheck.info?.Browser || 'Chromium') : null,
      error: cdpCheck.ok ? null : cdpCheck.error,
    };
  }

  const antigravityStatus = platformUnsupported
    ? 'UNSUPPORTED_PLATFORM'
    : processError
      ? 'ERROR'
      : processCount > 0
        ? 'RUNNING'
        : 'NOT_FOUND';

  const installed = inspectInstalledAsar();
  return {
    timestamp,
    installed: {
      version: installed.version || null,
      patched: Boolean(installed.patched),
      hasStaged: Boolean(installed.hasStaged),
      unpackedCount: installed.unpackedCount || 0,
    },
    antigravity: {
      processCount,
      totalWorkingSetMb: totalMemoryMb,
      status: antigravityStatus,
      platformUnsupported,
      error: processError,
    },
    cdp: cdpStatus,
    healthy: processCount > 0 && cdpStatus.connected,
  };
}
