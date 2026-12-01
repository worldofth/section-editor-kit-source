// SEK free-source guard: keep Pro identifiers out of the free TypeScript source.
//
// WHY. Phase 4 exports the free source publicly. psl-1-5 moved Pro's code to
// pro/src/, so free's tree must never name a Pro module again. This guard
// turns "free source stays Pro-free" into a gate (`npm run check:free-source`).
// The package-level denylist (scripts/check-package.mjs) judges a built ZIP;
// this one judges the source a contributor reads.
//
// SCOPE (what the free build reads, lesson build-input-set-is-what-the-toolchain-reads):
//   src/                     the whole free tree, tests included
//   vite.config.ts           the free Vite entry
//   vite-plugins/            the shared Vite module and the feature-flags plugin
//   build-profiles/          the one build profile the plugin reads
//   tsconfig*.json           tsconfig.json, tsconfig.app.json, tsconfig.node.json
// Never pro/. A missing scan root is a hard error (exit 2), not a clean pass.
//
// TOKENS.
//   Tier A    TIER_A_IDENTIFIERS from scripts/check-package.mjs (imported, not
//             copied), matched as whole identifiers like the packager does.
//   Added     the saved-wrapper handle, the flag constant and the module names
//             psl-1-5 moved to Pro, plus the Pro module stems from its move
//             table, matched as substrings. A match inside a Tier A match is
//             one hit, not two.
//   EXCLUDED_TOKENS lists the Tier A words that are ordinary free code, each
//             with a reason and the hit evidence measured over the post-psl-1-5
//             tree. Everything not excluded fails closed.
//
// COMMENT RULE (decision D4: comments may name Pro history). A token that sits
// only inside a comment is allowed. stripComments() blanks comments per syntax
// before matching: `//`, block comments (docblock lines are inside a block) in
// TypeScript, JavaScript and JSONC files, block comments in CSS, and `#` in
// YAML. A comment marker inside a quoted string is not a comment. A file with
// another extension is matched whole. The comment rule covers source only; a
// token that a comment carries into dist/ is a packaging-gate matter.
//
// SELF-CONTAINMENT (lesson detector-must-not-contain-its-own-token). This file
// lives under scripts/, outside the scan scope. The Added tokens are assembled
// from parts below, so this file's own text cannot match them even if the scope
// is ever widened; the Tier A words come from the import. A test scans this
// file's own text and expects no hit.
//
// EXIT CODES: 0 clean; 1 at least one hit (`file:line: token` lines, then a
// last line naming the count); 2 the run could not complete (a missing scan
// root, an unreadable file, a bad argument).
// Run: `npm run check:free-source` (optionally `-- --root <dir>` for a copy).
//
// SUBPROCESSES: none. No exec, execFile or spawn call exists in this file.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { TIER_A_IDENTIFIERS } from './check-package.mjs'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = resolve(SCRIPT_DIR, '..')

/** Scan directories, relative to the repo root. Each is required. */
export const SCAN_DIRS_REL = ['src', 'vite-plugins', 'build-profiles']
/** Scan files, relative to the repo root. Each is required. */
export const SCAN_FILES_REL = ['vite.config.ts', 'tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json']
/** Further root tsconfig variants are scanned when present. */
const TSCONFIG_EXTRA_RE = /^tsconfig[\w.-]*\.json$/

/** Assemble a token from parts so this file's text never carries it whole. */
const t = (...parts) => parts.join('')

/**
 * Added tokens, matched as substrings (case-sensitive). Each group names where
 * it comes from.
 */
export const ADDED_TOKENS = [
  // The saved-wrapper section handle and the moved module names.
  t('__glob', 'al_wrapper__'),
  t('global', 'Section'),
  t('Global', 'Section'),
  t('global', '-section'),
  // The two build-flag constants psl-1-5 deleted.
  t('GLOBAL', '_SECTION'),
  // The Pro import alias and the Pro plugin's folder name (free comments name
  // it twice, in the migrations parity notes: allowed by the comment rule).
  t('@p', 'ro/'),
  t('section-editor-kit', '-pro'),
  // Pro admin-island module stems from the move table.
  t('mass', 'Migration'),
  t('Mass', 'Migration'),
  t('mass', '-migration'),
  t('section', 'Usage'),
  t('Section', 'Usage'),
  t('section', '-usage-list'),
  t('sections', 'List'),
  t('Sections', 'List'),
  t('sections', '-list'),
  // The deleted call-to-action tab and its feature-flag consumer.
  t('ups', 'ell'),
  t('isPremium', 'Active'),
  t('Greyed', 'Out'),
]

/**
 * Tier A words that are ordinary free code. One entry per token. `evidence` is
 * the measured free-source hit count (whole-identifier match over the scan
 * scope, taken 2026-11-24 after psl-1-5).
 */
export const EXCLUDED_TOKENS = [
  {
    token: 'orphaned',
    reason:
      'Free reconciliation and the lostValues recovery path use the ordinary word for a field or section whose handle has no config (types, sectionsDataLayer, migrations, InactiveFieldsPanel, ClipboardCard). Pro only borrows it for its own orphan-reconciliation hook.',
    evidence:
      '22 whole-identifier hits in 14 free files (src/App.tsx, src/components/ClipboardCard.tsx, ClipboardCard.test.tsx, HiddenInput.test.tsx, InactiveFieldsPanel.tsx, InactiveFieldsPanel.test.tsx, src/contexts/EditorStateContext.tsx, src/editor/bootstrap.tsx, src/lib/sectionsDataLayer.ts, sectionsDataLayer.test.ts, src/lib/migrations/{migrateSections,runner,runner.test}.ts, src/types/index.ts); every one is generic free reconciliation code, none names a Pro module.',
  },
]

const EXCLUDED_SET = new Set(EXCLUDED_TOKENS.map((e) => e.token))

/** Tier A identifiers that remain checked. */
export const CHECKED_TIER_A = TIER_A_IDENTIFIERS.filter((id) => !EXCLUDED_SET.has(id))

function escapeRe(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const TIER_A_RE = new RegExp(`(?<![A-Za-z0-9_$])(${CHECKED_TIER_A.map(escapeRe).join('|')})(?![A-Za-z0-9_$])`, 'g')
const ADDED_RE = new RegExp(`(${ADDED_TOKENS.map(escapeRe).join('|')})`, 'g')

/** Which comment syntax a file uses, from its extension. */
export function syntaxFor(file) {
  switch (extname(file).toLowerCase()) {
    case '.ts':
    case '.tsx':
    case '.mts':
    case '.cts':
    case '.js':
    case '.jsx':
    case '.mjs':
    case '.cjs':
    case '.json':
      return 'c'
    case '.css':
      return 'css'
    case '.yaml':
    case '.yml':
      return 'yaml'
    default:
      return 'none'
  }
}

const blank = (text) => text.replace(/[^\n]/g, ' ')

/**
 * Replace every comment with spaces (newlines kept, so line numbers survive).
 * `syntax` is 'c' (// and block comments, strings and templates respected),
 * 'css' (block comments only), 'yaml' (# outside quotes, at a line start or
 * after whitespace) or 'none' (text returned unchanged).
 */
export function stripComments(text, syntax) {
  if (syntax === 'none') return text
  if (syntax === 'yaml') {
    const kept = []
    for (const line of text.split('\n')) {
      let quote = null
      let cut = -1
      for (let k = 0; k < line.length; k++) {
        const c = line[k]
        if (quote) {
          if (c === '\\' && quote === '"') k++
          else if (c === quote) quote = null
        } else if (c === '"' || c === "'") quote = c
        else if (c === '#' && (k === 0 || /\s/.test(line[k - 1]))) {
          cut = k
          break
        }
      }
      kept.push(cut === -1 ? line : line.slice(0, cut) + ' '.repeat(line.length - cut))
    }
    return kept.join('\n')
  }
  let out = ''
  let i = 0
  const n = text.length
  while (i < n) {
    const c = text[i]
    const next = text[i + 1]
    if (syntax === 'c' && (c === "'" || c === '"' || c === '`')) {
      let j = i + 1
      while (j < n && text[j] !== c) {
        if (text[j] === '\\') j++
        else if (text[j] === '\n' && c !== '`') break
        j++
      }
      out += text.slice(i, j + 1)
      i = j + 1
    } else if (c === '/' && next === '*') {
      const end = text.indexOf('*/', i + 2)
      const stop = end === -1 ? n : end + 2
      out += blank(text.slice(i, stop))
      i = stop
    } else if (syntax === 'c' && c === '/' && next === '/') {
      let j = i
      while (j < n && text[j] !== '\n') j++
      out += ' '.repeat(j - i)
      i = j
    } else if (syntax === 'c' && c === '\\') {
      out += text.slice(i, i + 2)
      i += 2
    } else {
      out += c
      i++
    }
  }
  return out
}

/** Find the token hits in one file's text: `[{ line, token }]`. Impure-free. */
export function findHits(text, file) {
  const code = stripComments(text, syntaxFor(file))
  const hits = []
  code.split('\n').forEach((line, idx) => {
    const seen = new Set()
    const spans = []
    for (const re of [TIER_A_RE, ADDED_RE]) {
      for (const m of line.matchAll(re)) {
        const start = m.index
        const end = start + m[1].length
        // An added match inside a Tier A match is the same finding.
        if (re === ADDED_RE && spans.some(([a, b]) => start >= a && end <= b)) continue
        if (re === TIER_A_RE) spans.push([start, end])
        if (seen.has(m[1])) continue
        seen.add(m[1])
        hits.push({ line: idx + 1, token: m[1] })
      }
    }
  })
  return hits
}

/** A deliberate, named failure (exit 2). */
export class CheckFreeSourceError extends Error {}

function listFiles(rootDir, relDir) {
  const abs = join(rootDir, relDir)
  if (!existsSync(abs) || !statSync(abs).isDirectory()) {
    throw new CheckFreeSourceError(`scan root not found: ${relDir}`)
  }
  const out = []
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, entry.name)
      if (entry.isDirectory()) walk(p)
      else if (entry.isFile()) out.push(relative(rootDir, p).split('\\').join('/'))
    }
  }
  walk(abs)
  return out.sort()
}

/** Every file in scope, as sorted repo-relative paths. Throws on a missing root. */
export function listScanFiles(rootDir = REPO_ROOT) {
  const files = new Set()
  for (const dir of SCAN_DIRS_REL) for (const f of listFiles(rootDir, dir)) files.add(f)
  for (const rel of SCAN_FILES_REL) {
    const abs = join(rootDir, rel)
    if (!existsSync(abs) || !statSync(abs).isFile()) throw new CheckFreeSourceError(`scan root not found: ${rel}`)
    files.add(rel)
  }
  for (const entry of readdirSync(rootDir, { withFileTypes: true })) {
    if (entry.isFile() && TSCONFIG_EXTRA_RE.test(entry.name)) files.add(entry.name)
  }
  return [...files].sort()
}

/** Scan the tree under `rootDir`. Returns `{ files, hits: ['file:line: token'] }`; throws CheckFreeSourceError. */
export function scanFreeSource(rootDir = REPO_ROOT) {
  const files = listScanFiles(rootDir)
  const hits = []
  for (const rel of files) {
    let text
    try {
      text = readFileSync(join(rootDir, rel), 'utf8')
    } catch (err) {
      throw new CheckFreeSourceError(`cannot read ${rel}: ${err.message}`)
    }
    for (const h of findHits(text, rel)) hits.push(`${rel}:${h.line}: ${h.token}`)
  }
  return { files, hits }
}

/** Run the check; returns `{ code, lines }` without printing. */
export function runCheck(rootDir = REPO_ROOT) {
  try {
    const { files, hits } = scanFreeSource(rootDir)
    if (hits.length === 0) {
      return { code: 0, lines: [`[check-free-source] clean: ${files.length} files scanned, 0 hits`] }
    }
    return { code: 1, lines: [...hits, `[check-free-source] FAILED: ${hits.length} hit${hits.length === 1 ? '' : 's'} in ${files.length} files scanned`] }
  } catch (err) {
    if (err instanceof CheckFreeSourceError) return { code: 2, lines: [`[check-free-source] could not run: ${err.message}`] }
    throw err
  }
}

function main(argv) {
  let rootDir = REPO_ROOT
  for (let k = 0; k < argv.length; k++) {
    if (argv[k] === '--root' && argv[k + 1]) rootDir = resolve(argv[++k])
    else {
      console.error(`[check-free-source] could not run: unknown argument ${argv[k]}`)
      return 2
    }
  }
  const { code, lines } = runCheck(rootDir)
  for (const line of lines) (code === 2 ? console.error : console.log)(line)
  return code
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2))
}
