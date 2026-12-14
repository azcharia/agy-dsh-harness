import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOOK_DIR = path.dirname(fileURLToPath(import.meta.url));

const REPO_ROOT = path.resolve(HOOK_DIR, '..', '..');

const PROFILE_PATH = path.join(REPO_ROOT, '.agents', 'project-profile.json');

const EDIT_TOOLS = new Set([
  'write_file',
  'edit_file',
  'write_to_file',
  'replace_file_content',
  'multi_replace_file_content',
]);

const DEFAULT_PROTECTED_PATTERNS = [
  'tests/acceptance/**',
  '**/*.acceptance.*',
  '**/*.spec.*',
];

const MANDATORY_SELF_PROTECTED_PATTERNS = [
  '.agents/hooks.json',
  '.agents/hooks/**',
  '.agents/project-profile.json',
  '.oxlintrc.json',
];

/** Emit single-line JSON decision to allow the tool call. */
function allow() {
  process.stdout.write('{"decision":"allow"}\n');
  process.exit(0);
}

/** Emit single-line JSON decision requiring explicit user confirmation. */
function forceAsk(reason) {
  process.stdout.write(JSON.stringify({ decision: 'force_ask', reason }) + '\n');
  process.exit(0);
}

/** Load protectedPaths from .agents/project-profile.json merged with mandatory self-protection. */
function loadProtectedPatterns() {
  const configured = [];

  try {
    const parsed = JSON.parse(fs.readFileSync(PROFILE_PATH, 'utf8'));

    if (Array.isArray(parsed?.protectedPaths)) {
      for (const entry of parsed.protectedPaths) {
        if (entry && entry.trim) {
          const trimmed = entry.trim();

          if (trimmed) configured.push(trimmed);
        }
      }
    }
  } catch {
    /** INVARIANT: malformed or unreadable profile falls back to default acceptance protection */
  }

  const basePatterns = configured.length > 0 ? configured : DEFAULT_PROTECTED_PATTERNS;

  return Array.from(new Set([...MANDATORY_SELF_PROTECTED_PATTERNS, ...basePatterns]));
}

/** Convert a glob pattern to a case-insensitive RegExp for POSIX relative paths. */
function globToRegex(globPattern) {
  const norm = globPattern.replace(/\\/g, '/').replace(/^\.\//, '');
  let regexStr = '^';

  for (let i = 0; i < norm.length; i++) {
    const ch = norm[i];

    if (ch === '*') {
      if (norm[i + 1] === '*') {
        if (norm[i + 2] === '/') {
          regexStr += '(?:.*/)?';
          i += 2;
        } else {
          regexStr += '.*';
          i += 1;
        }
      } else {
        regexStr += '[^/]*';
      }

      continue;
    }

    if (ch === '?') {
      regexStr += '[^/]';
      continue;
    }

    regexStr += ch.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }

  regexStr += '$';

  return new RegExp(regexStr, 'i');
}

/** Strip Win32 extended-length and device namespace prefixes (`\\?\`, `\\.\`, `\\?\UNC\`). */
function stripWin32ExtendedPrefix(rawPath) {
  if (/^[\\/]{2}[.?][\\/]UNC[\\/]/i.test(rawPath)) {
    return `\\\\${rawPath.slice(8)}`;
  }

  if (/^[\\/]{2}[.?][\\/]/.test(rawPath)) {
    return rawPath.slice(4);
  }

  return rawPath;
}

/** Strip Win32 trailing dots/spaces per segment before path resolution while preserving . and .. */
function normalizeWin32InputPath(rawPath) {
  const cleaned = stripWin32ExtendedPrefix(rawPath);

  if (process.platform !== 'win32') return cleaned;

  const sep = cleaned.includes('\\') ? '\\' : '/';
  const parts = cleaned.split(/[\\/]/);
  const normalizedParts = [];

  for (const seg of parts) {
    const noTrailingSpaces = seg.replace(/ +$/, '');

    if (noTrailingSpaces === '.' || noTrailingSpaces === '..') {
      normalizedParts.push(noTrailingSpaces);
    } else if (seg === '' || /^[a-z]:$/i.test(seg)) {
      normalizedParts.push(seg);
    } else {
      normalizedParts.push(seg.replace(/[. ]+$/, ''));
    }
  }

  return normalizedParts.join(sep);
}

/** Extract the first non-empty trimmed file path argument from supported tool keys. */
function extractTargetArg(args) {
  const keys = ['Path', 'TargetFile', 'path', 'file_path', 'target_file'];

  for (const key of keys) {
    const val = args[key];

    if (val && val.trim) {
      const trimmed = val.trim();

      if (trimmed) return trimmed;
    }
  }

  return '';
}

/** Determine whether a repository-relative POSIX path matches protected acceptance patterns. */
function isProtectedRelPath(relPosix, patterns) {
  for (const pattern of patterns) {
    if (globToRegex(pattern).test(relPosix)) {
      return true;
    }
  }

  return false;
}

let raw = '';

try {
  raw = fs.readFileSync(0, 'utf8');
} catch {
  allow();
}

if (!raw || !raw.trim()) allow();

let payload;

try {
  payload = JSON.parse(raw);
} catch {
  allow();
}

const toolName = payload?.toolCall?.name;

if (!EDIT_TOOLS.has(toolName)) allow();

const args = payload.toolCall.args || {};
const rawTarget = extractTargetArg(args);

if (!rawTarget) allow();

const rawCwd = String(payload.cwd || '').trim();
const baseDir = normalizeWin32InputPath(rawCwd || REPO_ROOT);
const normalizedTarget = normalizeWin32InputPath(rawTarget);
const normalizedRepoRoot = normalizeWin32InputPath(REPO_ROOT);
const resolvedTarget = path.resolve(baseDir, normalizedTarget);
const relPath = path.relative(normalizedRepoRoot, resolvedTarget).replace(/\\/g, '/');

if (!relPath || relPath === '..' || relPath.startsWith('../') || path.isAbsolute(relPath)) {
  allow();
}

const patterns = loadProtectedPatterns();

if (isProtectedRelPath(relPath, patterns)) {
  forceAsk(
    `Poteto protect-acceptance: modifying protected acceptance test/spec '${relPath}' requires explicit user approval.`,
  );
}

allow();
