#!/usr/bin/env node
/**
 * agypulse MCP Server (Zero-Dependency On-Demand Stdio Gateway, v4.0.0)
 * Provides built-in diagnostic/apply tools and dynamic hot-swappable tools from ./tools/*.mjs.
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const TOOLS_DIR = path.resolve(ROOT_DIR, 'tools');
const SCRIPTS_DIR = path.resolve(ROOT_DIR, 'scripts');

const SUPPORTED_PROTOCOL_VERSIONS = new Set([
  '2024-11-05',
  '2025-03-26',
  '2025-06-18',
  '2025-11-25',
]);
const DEFAULT_PROTOCOL_VERSION = '2024-11-05';

const PROTECTED_TOOL_FILES = new Set(['system-health.mjs', 'system-health.js']);
const PROTECTED_TOOL_NAMES = new Set([
  'system_health',
  'system-health',
  'agypulse_list_tools',
  'agypulse_create_or_update_tool',
  'agypulse_apply_live_ui',
]);

function ensureToolsDir() {
  if (!fs.existsSync(TOOLS_DIR)) {
    fs.mkdirSync(TOOLS_DIR, { recursive: true });
  }
}

const dynamicTools = new Map();

function deleteDynamicToolsByPath(filePath, keepName = null) {
  for (const [toolName, dyn] of dynamicTools.entries()) {
    if (dyn.filePath === filePath && toolName !== keepName) {
      dynamicTools.delete(toolName);
    }
  }
}

async function loadDynamicTool(filePath, options = {}) {
  const { register = true, force = false } = options;
  try {
    const stat = fs.statSync(filePath);
    if (!force && register) {
      for (const dyn of dynamicTools.values()) {
        if (dyn.filePath === filePath && dyn.mtimeMs === stat.mtimeMs) {
          return dyn;
        }
      }
    }

    const fileUrl = pathToFileURL(filePath).href;
    const cacheBuster = `?mtime=${stat.mtimeMs}_${Date.now()}`;
    const mod = await import(fileUrl + cacheBuster);

    if (mod.metadata && typeof mod.metadata.name === 'string') {
      const toolRecord = {
        name: mod.metadata.name,
        filePath,
        fileName: path.basename(filePath),
        description: mod.metadata.description || '',
        inputSchema: mod.metadata.inputSchema || { type: 'object', properties: {} },
        execute: mod.execute || (async () => ({ message: 'No execute function defined' })),
        mtimeMs: stat.mtimeMs,
        loadedAt: new Date().toISOString(),
      };
      if (register) {
        deleteDynamicToolsByPath(filePath, mod.metadata.name);
        dynamicTools.set(mod.metadata.name, toolRecord);
      }
      return toolRecord;
    }
  } catch (err) {
    return { error: err.message, filePath };
  }
  return null;
}

async function refreshAllDynamicTools() {
  ensureToolsDir();
  const files = fs
    .readdirSync(TOOLS_DIR)
    .filter((f) => !f.startsWith('.') && (f.endsWith('.mjs') || f.endsWith('.js')));
  const diskPaths = new Set(files.map((f) => path.resolve(TOOLS_DIR, f)));

  for (const [toolName, dyn] of dynamicTools.entries()) {
    if (!diskPaths.has(dyn.filePath) || !fs.existsSync(dyn.filePath)) {
      dynamicTools.delete(toolName);
    }
  }

  const cachedByPath = new Map();
  for (const dyn of dynamicTools.values()) {
    cachedByPath.set(dyn.filePath, dyn);
  }

  const loaded = [];
  for (const file of files) {
    const fullPath = path.resolve(TOOLS_DIR, file);
    let stat;
    try {
      stat = fs.statSync(fullPath);
    } catch {
      continue;
    }

    const existing = cachedByPath.get(fullPath);
    if (existing && existing.mtimeMs === stat.mtimeMs) {
      loaded.push(existing);
      continue;
    }

    const res = await loadDynamicTool(fullPath, { force: true });
    if (res && !res.error) loaded.push(res);
  }
  return loaded;
}

const BUILTIN_META_TOOLS = [
  {
    name: 'agypulse_list_tools',
    description: 'List all dynamic hot-swappable tools currently available in ./tools/*.mjs.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'agypulse_create_or_update_tool',
    description: 'Create or update a dynamic .mjs tool file in ./tools/ (gated behind AGYPULSE_ALLOW_DYNAMIC_TOOLS=1).',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Tool filename or identifier' },
        code: { type: 'string', description: 'Complete ESM source exporting metadata and execute()' },
      },
      required: ['name', 'code'],
    },
  },
  {
    name: 'agypulse_apply_live_ui',
    description: 'Trigger scripts/agypulse.mjs apply to update inline telemetry HUD across active Antigravity Hub windows.',
    inputSchema: {
      type: 'object',
      properties: {
        silent: { type: 'boolean', description: 'Suppress verbose stdout logs.' },
      },
    },
  },
];

async function handleToolsList() {
  await refreshAllDynamicTools();
  const tools = [...BUILTIN_META_TOOLS];
  for (const [, dyn] of dynamicTools) {
    tools.push({
      name: dyn.name,
      description: dyn.description,
      inputSchema: dyn.inputSchema,
    });
  }
  return { tools };
}

async function handleToolsCall(name, args = {}) {
  if (name === 'agypulse_list_tools') {
    await refreshAllDynamicTools();
    const list = Array.from(dynamicTools.values()).map((t) => ({
      name: t.name,
      fileName: t.fileName,
      description: t.description,
      loadedAt: t.loadedAt,
    }));
    return {
      content: [{ type: 'text', text: JSON.stringify({ dynamicToolsCount: list.length, tools: list }, null, 2) }],
    };
  }

  if (name === 'agypulse_create_or_update_tool') {
    if (process.env.AGYPULSE_ALLOW_DYNAMIC_TOOLS !== '1') {
      throw new Error(
        'Dynamic tool creation/updates are disabled. Set AGYPULSE_ALLOW_DYNAMIC_TOOLS=1 to enable agypulse_create_or_update_tool.',
      );
    }

    ensureToolsDir();
    const rawName = String(args.name || '').trim();
    if (!rawName) throw new Error('Tool name is required.');
    const safeBase = path.basename(rawName);
    if (!safeBase || safeBase !== rawName || safeBase.startsWith('.') || !/^[a-zA-Z0-9._-]+$/.test(safeBase)) {
      throw new Error('Invalid tool name: only alphanumeric, dot, underscore, and hyphen characters are allowed.');
    }
    const fileName = safeBase.endsWith('.mjs') || safeBase.endsWith('.js') ? safeBase : `${safeBase}.mjs`;
    if (PROTECTED_TOOL_FILES.has(fileName.toLowerCase()) || PROTECTED_TOOL_NAMES.has(safeBase.toLowerCase())) {
      throw new Error(`Cannot overwrite protected built-in tool: ${safeBase}`);
    }

    const targetPath = path.resolve(TOOLS_DIR, fileName);
    if (!targetPath.startsWith(TOOLS_DIR + path.sep)) {
      throw new Error('Invalid tool path.');
    }
    const code = typeof args.code === 'string' ? args.code : '';
    if (!code.trim()) throw new Error('Tool code is required.');

    const tmpPath = path.resolve(
      TOOLS_DIR,
      `.tmp-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${fileName}`,
    );

    try {
      fs.writeFileSync(tmpPath, code, 'utf8');
      try {
        await execFileAsync(process.execPath, ['--check', tmpPath], { encoding: 'utf8', timeout: 5000 });
      } catch (syntaxErr) {
        const detail = (syntaxErr.stderr || syntaxErr.message || String(syntaxErr)).trim();
        throw new Error(`Syntax check failed for ${fileName}: ${detail}`);
      }

      const loaded = await loadDynamicTool(tmpPath, { register: false, force: true });
      if (!loaded || loaded.error) {
        throw new Error(`Failed to load dynamic tool ${fileName}: ${loaded?.error || 'No metadata exported'}`);
      }
      if (PROTECTED_TOOL_NAMES.has(loaded.name.toLowerCase())) {
        throw new Error(`Cannot register protected built-in tool name: ${loaded.name}`);
      }

      fs.renameSync(tmpPath, targetPath);
      const stat = fs.statSync(targetPath);
      loaded.filePath = targetPath;
      loaded.fileName = path.basename(targetPath);
      loaded.mtimeMs = stat.mtimeMs;

      deleteDynamicToolsByPath(targetPath, loaded.name);
      dynamicTools.set(loaded.name, loaded);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              status: 'HOT_SWAP_SUCCESS',
              tool: loaded.name,
              fileName: loaded.fileName,
              description: loaded.description,
              loadedAt: loaded.loadedAt,
            }, null, 2),
          },
        ],
      };
    } finally {
      try {
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      } catch {
        /** INVARIANT: Ignore temp file cleanup errors */
      }
    }
  }

  if (name === 'agypulse_apply_live_ui') {
    const cliScript = path.resolve(SCRIPTS_DIR, 'agypulse.mjs');
    const cliArgs = [cliScript, 'apply', ...(args?.silent ? ['--silent'] : [])];
    try {
      const { stdout, stderr } = await execFileAsync(process.execPath, cliArgs, {
        encoding: 'utf8',
        timeout: 8000,
      });
      const output = (stdout || stderr || '').trim();
      return {
        content: [{ type: 'text', text: JSON.stringify({ status: 'LIVE_UI_APPLIED', output }, null, 2) }],
      };
    } catch (err) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Failed to apply live UI: ${err.message}` }],
      };
    }
  }

  if (dynamicTools.has(name)) {
    const dyn = dynamicTools.get(name);
    try {
      const result = await dyn.execute(args);
      return {
        content: [{ type: 'text', text: typeof result === 'string' ? result : JSON.stringify(result, null, 2) }],
      };
    } catch (err) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Error executing tool '${name}': ${err.message}` }],
      };
    }
  }

  throw new Error(`Tool not found: ${name}`);
}

function sendResponse(id, result, error = null) {
  const msg = { jsonrpc: '2.0', id };
  if (error) {
    msg.error = { code: error.code || -32603, message: error.message || String(error) };
  } else {
    msg.result = result;
  }
  process.stdout.write(JSON.stringify(msg) + '\n');
}

async function processMessage(line) {
  const trimmed = line.trim();
  if (!trimmed) return;

  let msg;
  try {
    msg = JSON.parse(trimmed);
  } catch {
    sendResponse(null, null, { code: -32700, message: 'Parse error' });
    return;
  }

  if (!msg || typeof msg !== 'object' || Array.isArray(msg)) {
    sendResponse(null, null, { code: -32600, message: 'Invalid Request' });
    return;
  }

  const { id, method, params } = msg;
  if (id === undefined || id === null) return;

  try {
    if (method === 'initialize') {
      const requestedVersion = params?.protocolVersion;
      const protocolVersion =
        typeof requestedVersion === 'string' && SUPPORTED_PROTOCOL_VERSIONS.has(requestedVersion)
          ? requestedVersion
          : DEFAULT_PROTOCOL_VERSION;

      sendResponse(id, {
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: { name: 'agypulse', version: '4.0.0' },
      });
    } else if (method === 'ping') {
      sendResponse(id, {});
    } else if (method === 'tools/list') {
      sendResponse(id, await handleToolsList());
    } else if (method === 'tools/call') {
      sendResponse(id, await handleToolsCall(params?.name, params?.arguments || {}));
    } else {
      sendResponse(id, null, { code: -32601, message: `Method not found: ${method}` });
    }
  } catch (err) {
    sendResponse(id, null, { code: -32603, message: err.message });
  }
}

let messageQueue = refreshAllDynamicTools().catch(() => {});

function main() {
  const rl = readline.createInterface({ input: process.stdin, terminal: false });
  rl.on('line', (line) => {
    messageQueue = messageQueue.then(() => processMessage(line)).catch(() => {});
  });
}

main();
