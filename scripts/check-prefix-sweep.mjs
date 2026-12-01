// SEK prefix-rename sweep gate: report every old-prefix form left in the tree.
//
// WHY. Spec decisions D5 and D6 move every PHP and PHP-registered identifier
// to the sekeditor prefix (Pro: sekeditorp, SEKEditorPro\, SEKEDITORP_). Five
// rename slices (psl-2-2 to psl-2-6) each own one identifier class; psl-2-7
// closes the phase at zero hits. This gate reads the committed rename contract
// and reports, file by file, every old form still present, attributed to the
// mapping row and the slice that owns it (`npm run check:prefix`). The full
// sweep exits 1 until psl-2-7; each slice drives its own `--slice` count to 0.
//
// DATA (read from <root>/scripts/prefix-rename/, never written here):
//   mapping.yaml     every old form: id, old, new, class, assigned_task, match
//                    (`literal` or `regex` with `pattern`).
//   allowlist.yaml   every out-of-scope family: id, pattern, reason, example.
// This file holds no old form and no sweep token of its own: every token comes
// from the YAML (lesson detector-must-not-contain-its-own-token). The one
// prefilter below is assembled from parts, and a test scans this file whole.
//
// DOMAIN. Files come from `git ls-files` over DOMAIN_ROOTS (the tracked tree
// only; an untracked file is not read until it is added). `--include-docs` adds
// `git -C docs-site ls-files` (hits print with a `docs-site/` prefix). Every
// root must list at least one tracked file, or the run stops (exit 2), with
// one exception for a free-only checkout (the public source export, which
// excludes Pro, operations/ and release-source/; plan decisions P3 and P5,
// psl-4-1, psl-4-2): when the Pro plugin main file (PRO_PLUGIN_MAIN) is
// absent, a root in FREE_ONLY_OPTIONAL_ROOTS that lists no tracked file is
// skipped, and the run prints ONE line naming the skipped roots,
//   [check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: <roots>
// Every other root still fails closed with exit 2. With the Pro plugin
// present (the monorepo) nothing changes: a missing optional root is exit 2.
// Excluded by named rule (EXCLUDED_PATHS):
//   scripts/prefix-rename/   the data this gate reads; it holds every old form
//                            by design.
//   .context/                historic praxis records describe the past;
//                            psl-2-6 edits the live praxis files it owns by
//                            hand.
//   binary files             a NUL byte in the first 8 KB; counted and printed.
// Tracked classes the domain does not read, and why (each has a planted probe
// in scripts/check-prefix-sweep.test.ts that records "no hit"):
//   .context/                see above.
//   docs-site/               a nested repository; read only with --include-docs
//                            (the spec's domain includes it; the flag keeps the
//                            default run independent of a docs-site checkout).
//   plans/                   dated planning records, like .context/praxis/specs/
//                            (it names the old REST namespace, meta key and
//                            usage table as history).
//   .frameworks/             portable framework definitions and lessons; they
//                            cite old identifiers as dated examples.
//   .claude/                 agent settings and skills; no PHP-registered name.
//   skill-analysis/, .vscode/  dated analyses and editor settings; no form.
//   marketing-site/          a nested repository the spec's domain omits; its
//                            only swept-token text is lockfile integrity
//                            hashes; psl-2-6 rebuilds its kit ZIP from the
//                            themes, which are in the domain.
//   binary files             see above.
//
// MATCHING. Per line: every mapping row's matches (`old` as a case-sensitive
// substring for a literal row, `pattern` for a regex row). Overlapping matches
// resolve to the LONGEST (ties: the earlier start, then the earlier row), so a
// hit belongs to exactly one row and the per-slice counts sum to the total.
// Then any surviving match whose span lies inside an allowlist match on the
// same line is dropped. Comments are not exempt: a stale comment naming an old
// identifier is a hit; a deliberate history comment needs an allowlist rule.
//
// FLAGS.
//   --slice <id>     repeatable; report only rows with that assigned_task. The
//                    known ids are the mapping's distinct assigned_task values.
//   --include-docs   also scan docs-site/ (its own `git ls-files`).
//   --root <dir>     scan another repository (scratch proofs, tests).
//
// OUTPUT. One line per hit, `file:line: <old form> [<row id> <assigned_task>]`,
// then one summary line per slice, then a last line naming the total and the
// scanned and binary-skipped file counts.
//
// EXIT CODES: 0 no hits; 1 at least one hit; 2 the run could not complete (a
// missing or unparsable YAML file, a row without assigned_task or another
// schema fault, a missing domain root, a git failure, an unreadable file, an
// unknown --slice, a bad argument).
//
// SUBPROCESSES (lesson subprocess-injection-via-args-array): `git ls-files`
// only, from one call site (gitLsFiles, used for the domain and for docs-site),
// through execFileAsync with an explicit args array, no shell, no Sync
// variant, maxBuffer raised.

import { execFile } from 'node:child_process'
import { closeSync, existsSync, openSync, readFileSync, readSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import yaml from 'js-yaml'

// Subprocess discipline: execFile only (never exec, execSync or a shell), every
// argument a separate array element, the promisified form only.
const execFileAsync = promisify(execFile)
const MAX_BUFFER = 64 * 1024 * 1024

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = resolve(SCRIPT_DIR, '..')

/**
 * The sweep domain: pathspecs passed to `git ls-files`, root files included.
 * Every later slice's evaluator reads its independent-sweep roots from here.
 */
export const DOMAIN_ROOTS = [
  'site/web/app/plugins/section-editor-kit',
  'site/web/app/plugins/section-editor-kit-pro',
  'site/web/app/themes/sage',
  'site/web/app/themes/starterkit',
  'site/web/app/themes/starterkit-classic',
  'site',
  'packages',
  'src',
  'pro',
  'tests',
  'scripts',
  'operations',
  'release-source',
  'docker',
  'cli',
  'vite-plugins',
  'playground',
  'build-profiles',
  'public',
  'release-mirror',
  'wporg-assets',
  'Makefile',
  'package.json',
  'package-lock.json',
  'playwright.config.ts',
  'vite.config.ts',
  'tsconfig.json',
  'tsconfig.app.json',
  'tsconfig.node.json',
  'README.md',
  'ARCHITECTURE.md',
  'features-summary.md',
  'eslint.config.js',
  'components.json',
  '.gitignore',
  '.ignore',
  '.nvmrc',
]

/**
 * Domain roots a free-only checkout (the public export) may lack: Pro's
 * TypeScript tree, the Pro plugin, the operations handbook and release-source/
 * (the public README's private source, P5; psl-4-2). Skipped, with one logged
 * line, only when PRO_PLUGIN_MAIN is absent (see the header).
 */
export const FREE_ONLY_OPTIONAL_ROOTS = ['site/web/app/plugins/section-editor-kit-pro', 'pro', 'operations', 'release-source']

/** The Pro plugin main file: its absence marks a free-only checkout (the signal scripts/if-pro.mjs uses). */
export const PRO_PLUGIN_MAIN = 'site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php'

/** Path prefixes never read, each with its reason in the header above. */
export const EXCLUDED_PATHS = ['scripts/prefix-rename/', '.context/']

/** The nested docs repository `--include-docs` adds. */
export const DOCS_SITE_DIR = 'docs-site'

export const MAPPING_REL = 'scripts/prefix-rename/mapping.yaml'
export const ALLOWLIST_REL = 'scripts/prefix-rename/allowlist.yaml'

export const ROW_CLASSES = [
  'namespace',
  'function',
  'constant',
  'global',
  'theme-helper',
  'tooling',
  'hook',
  'meta',
  'option',
  'transient',
  'table',
  'nonce-or-field',
  'shortcode',
  'view-data',
  'rest',
  'handle',
  'slug',
  'screen-id',
  'help-tab',
  'route',
  'query-var',
  'window-global',
  'prose',
]

const BINARY_PROBE_BYTES = 8192

/** Assemble text from parts so this file never carries a swept spelling whole. */
const t = (...parts) => parts.join('')

/**
 * A line can hold a hit only if it contains one of these stems in any case.
 * Every row's `old` contains one (a test asserts it), so the prefilter is safe.
 */
export const LINE_PREFILTER = new RegExp(`${t('s', 'ek')}|${t('w', 'cp')}`, 'i')

/** A deliberate, named failure (exit 2). */
export class CheckPrefixError extends Error {}

function compileRegex(source, where) {
  try {
    return new RegExp(source, 'g')
  } catch (err) {
    throw new CheckPrefixError(`${where}: invalid pattern: ${err.message}`)
  }
}

function readYaml(rootDir, rel) {
  const abs = join(rootDir, rel)
  if (!existsSync(abs)) throw new CheckPrefixError(`missing ${rel}`)
  try {
    return yaml.load(readFileSync(abs, 'utf8'))
  } catch (err) {
    throw new CheckPrefixError(`cannot parse ${rel}: ${err.message}`)
  }
}

/**
 * Validate the mapping document and compile its rows.
 * @param {any} doc the parsed mapping.yaml
 * @returns {Array<{ id: string, old: string, new: string | null, class: string, assigned_task: string, match: string, pattern?: string, drop?: boolean, re: RegExp | null }>}
 */
export function compileMapping(doc) {
  if (!doc || !Array.isArray(doc.rows) || doc.rows.length === 0) {
    throw new CheckPrefixError('mapping.yaml: `rows` must be a non-empty list')
  }
  const seen = new Set()
  return doc.rows.map((row, k) => {
    const where = `mapping.yaml row ${k + 1}${row && row.id ? ` (${row.id})` : ''}`
    if (!row || typeof row !== 'object') throw new CheckPrefixError(`${where}: not a mapping`)
    if (typeof row.id !== 'string' || row.id === '') throw new CheckPrefixError(`${where}: no id`)
    if (seen.has(row.id)) throw new CheckPrefixError(`${where}: duplicate id`)
    seen.add(row.id)
    if (typeof row.old !== 'string' || row.old === '') throw new CheckPrefixError(`${where}: no old form`)
    if (typeof row.assigned_task !== 'string' || row.assigned_task === '') {
      throw new CheckPrefixError(`${where}: no assigned_task`)
    }
    if (!ROW_CLASSES.includes(row.class)) throw new CheckPrefixError(`${where}: unknown class ${row.class}`)
    if (row.drop === true) {
      if (row.new !== null && row.new !== undefined) throw new CheckPrefixError(`${where}: a drop row carries no new form`)
    } else if (typeof row.new !== 'string' || row.new === '') {
      throw new CheckPrefixError(`${where}: no new form`)
    }
    let re = null
    if (row.match === 'regex') {
      if (typeof row.pattern !== 'string' || row.pattern === '') throw new CheckPrefixError(`${where}: regex row without pattern`)
      re = compileRegex(row.pattern, where)
    } else if (row.match !== 'literal') {
      throw new CheckPrefixError(`${where}: match must be literal or regex`)
    }
    return { ...row, re }
  })
}

/**
 * Validate the allowlist document and compile its rules.
 * @param {any} doc the parsed allowlist.yaml
 * @returns {Array<{ id: string, pattern: string, reason: string, example: string, re: RegExp }>}
 */
export function compileAllowlist(doc) {
  if (!doc || !Array.isArray(doc.rules)) throw new CheckPrefixError('allowlist.yaml: `rules` must be a list')
  const seen = new Set()
  return doc.rules.map((rule, k) => {
    const where = `allowlist.yaml rule ${k + 1}${rule && rule.id ? ` (${rule.id})` : ''}`
    if (!rule || typeof rule !== 'object') throw new CheckPrefixError(`${where}: not a mapping`)
    if (typeof rule.id !== 'string' || rule.id === '') throw new CheckPrefixError(`${where}: no id`)
    if (seen.has(rule.id)) throw new CheckPrefixError(`${where}: duplicate id`)
    seen.add(rule.id)
    for (const field of ['pattern', 'reason', 'example']) {
      if (typeof rule[field] !== 'string' || rule[field] === '') throw new CheckPrefixError(`${where}: no ${field}`)
    }
    return { ...rule, re: compileRegex(rule.pattern, where) }
  })
}

/** Load and compile both YAML files from `rootDir`. Throws CheckPrefixError. */
export function loadContract(rootDir = REPO_ROOT) {
  const rows = compileMapping(readYaml(rootDir, MAPPING_REL))
  const rules = compileAllowlist(readYaml(rootDir, ALLOWLIST_REL))
  return { rows, rules }
}

function rowMatches(row, line) {
  const out = []
  if (row.re) {
    row.re.lastIndex = 0
    for (const m of line.matchAll(row.re)) {
      if (m[0].length > 0) out.push({ start: m.index, end: m.index + m[0].length })
    }
  } else {
    let at = line.indexOf(row.old)
    while (at !== -1) {
      out.push({ start: at, end: at + row.old.length })
      at = line.indexOf(row.old, at + 1)
    }
  }
  return out
}

/**
 * Every allowlisted span on a line.
 * @returns {Array<{ start: number, end: number, rule: string }>}
 */
export function allowSpans(line, rules) {
  const spans = []
  for (const rule of rules) {
    rule.re.lastIndex = 0
    for (const m of line.matchAll(rule.re)) {
      if (m[0].length > 0) spans.push({ start: m.index, end: m.index + m[0].length, rule: rule.id })
    }
  }
  return spans
}

/**
 * The hits on one line: longest overlapping row match wins, then allowlisted
 * spans are dropped. Pure.
 * @returns {Array<{ row: any, start: number, end: number }>}
 */
export function findLineHits(line, rows, rules) {
  if (!LINE_PREFILTER.test(line)) return []
  const candidates = []
  rows.forEach((row, order) => {
    for (const span of rowMatches(row, line)) candidates.push({ row, order, ...span })
  })
  if (candidates.length === 0) return []
  candidates.sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start || a.order - b.order)
  const accepted = []
  for (const c of candidates) {
    if (!accepted.some((a) => c.start < a.end && a.start < c.end)) accepted.push(c)
  }
  const allowed = allowSpans(line, rules)
  return accepted
    .filter((c) => !allowed.some((s) => s.start <= c.start && c.end <= s.end))
    .sort((a, b) => a.start - b.start)
    .map(({ row, start, end }) => ({ row, start, end }))
}

/** True when the file's first 8 KB hold a NUL byte. */
export function isBinaryFile(abs) {
  const fd = openSync(abs, 'r')
  try {
    const buf = Buffer.alloc(BINARY_PROBE_BYTES)
    const n = readSync(fd, buf, 0, BINARY_PROBE_BYTES, 0)
    return buf.subarray(0, n).includes(0)
  } finally {
    closeSync(fd)
  }
}

async function gitLsFiles(cwd, pathspecs) {
  try {
    const { stdout } = await execFileAsync('git', ['-C', cwd, 'ls-files', '-z', '--', ...pathspecs], { maxBuffer: MAX_BUFFER })
    return stdout.split('\0').filter((p) => p !== '')
  } catch (err) {
    throw new CheckPrefixError(`git ls-files failed in ${cwd}: ${err.message.split('\n')[0]}`)
  }
}

const isExcluded = (rel) => EXCLUDED_PATHS.some((p) => rel === p.replace(/\/$/, '') || rel.startsWith(p))

/**
 * Every file in the domain: `{ abs, display }`, display being the path a hit
 * prints. Throws CheckPrefixError on a missing root or a git failure. In a
 * free-only checkout, `onSkip(roots)` receives the optional roots skipped.
 * @param {string} [rootDir]
 * @param {{ includeDocs?: boolean, onSkip?: (roots: string[]) => void }} [options]
 * @returns {Promise<Array<{ abs: string, display: string }>>}
 */
export async function listDomainFiles(rootDir = REPO_ROOT, { includeDocs = false, onSkip = () => {} } = {}) {
  const files = await gitLsFiles(rootDir, DOMAIN_ROOTS)
  const missing = DOMAIN_ROOTS.filter((root) => !files.some((f) => f === root || f.startsWith(`${root}/`)))
  const freeOnly = !existsSync(join(rootDir, PRO_PLUGIN_MAIN))
  const skipped = freeOnly ? missing.filter((root) => FREE_ONLY_OPTIONAL_ROOTS.includes(root)) : []
  const fatal = missing.filter((root) => !skipped.includes(root))
  if (fatal.length > 0) throw new CheckPrefixError(`domain root(s) with no tracked file: ${fatal.join(', ')}`)
  if (skipped.length > 0) onSkip(skipped)
  const out = [...new Set(files)].filter((f) => !isExcluded(f)).map((f) => ({ abs: join(rootDir, f), display: f }))
  if (includeDocs) {
    const docsDir = join(rootDir, DOCS_SITE_DIR)
    if (!existsSync(docsDir) || !statSync(docsDir).isDirectory()) {
      throw new CheckPrefixError(`${DOCS_SITE_DIR}/ not found (needed by --include-docs)`)
    }
    const docs = await gitLsFiles(docsDir, [])
    if (docs.length === 0) throw new CheckPrefixError(`${DOCS_SITE_DIR}/ lists no tracked file`)
    for (const f of docs) out.push({ abs: join(docsDir, f), display: `${DOCS_SITE_DIR}/${f}` })
  }
  return out
}

/**
 * Run the sweep. Returns `{ code, lines }` without printing.
 * @param {{ root?: string, slices?: string[], includeDocs?: boolean }} [options]
 * @returns {Promise<{ code: number, lines: string[] }>}
 */
export async function runCheck({ root = REPO_ROOT, slices = [], includeDocs = false } = {}) {
  try {
    const { rows, rules } = loadContract(root)
    const known = [...new Set(rows.map((r) => r.assigned_task))].sort()
    const unknown = slices.filter((s) => !known.includes(s))
    if (unknown.length > 0) {
      throw new CheckPrefixError(`unknown --slice ${unknown.join(', ')} (known: ${known.join(', ')})`)
    }
    const selected = slices.length > 0 ? [...new Set(slices)].sort() : known
    const skipLines = []
    const onSkip = (roots) =>
      skipLines.push(`[check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: ${roots.join(', ')}`)
    const files = await listDomainFiles(root, { includeDocs, onSkip })
    const hits = []
    const hitFiles = new Set()
    let binary = 0
    let scanned = 0
    for (const file of files) {
      let text
      try {
        if (isBinaryFile(file.abs)) {
          binary++
          continue
        }
        text = readFileSync(file.abs, 'utf8')
      } catch (err) {
        throw new CheckPrefixError(`cannot read ${file.display}: ${err.message}`)
      }
      scanned++
      text.split('\n').forEach((line, idx) => {
        for (const hit of findLineHits(line, rows, rules)) {
          if (!selected.includes(hit.row.assigned_task)) continue
          hits.push({ line: `${file.display}:${idx + 1}: ${hit.row.old} [${hit.row.id} ${hit.row.assigned_task}]`, task: hit.row.assigned_task })
          hitFiles.add(file.display)
        }
      })
    }
    const lines = [...skipLines, ...hits.map((h) => h.line)]
    for (const task of selected) {
      const n = hits.filter((h) => h.task === task).length
      lines.push(`[check-prefix] ${task}: ${n} hit${n === 1 ? '' : 's'}`)
    }
    const tail = `${scanned} files scanned, ${binary} binary skipped`
    if (hits.length === 0) {
      lines.push(`[check-prefix] clean: 0 hits (${tail})`)
      return { code: 0, lines }
    }
    lines.push(`[check-prefix] FAILED: ${hits.length} hit${hits.length === 1 ? '' : 's'} in ${hitFiles.size} file${hitFiles.size === 1 ? '' : 's'} (${tail})`)
    return { code: 1, lines }
  } catch (err) {
    if (err instanceof CheckPrefixError) return { code: 2, lines: [`[check-prefix] could not run: ${err.message}`] }
    throw err
  }
}

/**
 * Parse CLI arguments. Throws CheckPrefixError on a bad argument.
 * @param {string[]} argv
 * @returns {{ root: string, slices: string[], includeDocs: boolean }}
 */
export function parseArgs(argv) {
  const opts = { root: REPO_ROOT, slices: [], includeDocs: false }
  for (let k = 0; k < argv.length; k++) {
    const arg = argv[k]
    if (arg === '--include-docs') opts.includeDocs = true
    else if ((arg === '--slice' || arg === '--root') && argv[k + 1] !== undefined && !argv[k + 1].startsWith('--')) {
      if (arg === '--slice') opts.slices.push(argv[++k])
      else opts.root = resolve(argv[++k])
    } else throw new CheckPrefixError(`bad argument ${arg}`)
  }
  return opts
}

async function main(argv) {
  let opts
  try {
    opts = parseArgs(argv)
  } catch (err) {
    console.error(`[check-prefix] could not run: ${err.message}`)
    return 2
  }
  const { code, lines } = await runCheck(opts)
  for (const line of lines) (code === 2 ? console.error : console.log)(line)
  return code
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main(process.argv.slice(2))
}
