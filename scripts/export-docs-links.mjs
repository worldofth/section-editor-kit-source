// SEK docs-link contract: export every docs URL the free plugin ships (gl-3-4).
//
// THE CONTRACT. The free plugin links into the docs site from its admin pages,
// its contextual help tabs and its readme. GitHub installs never auto-update,
// so once 1.0.0 is public, an installed copy keeps those links for as long as
// the site owner leaves it alone. Every docs page and every heading id the
// plugin links to must therefore keep existing: a rename needs a redirect,
// never a silent move. This script turns "which docs URLs does the plugin
// ship?" into a committed JSON copy inside docs-site, and docs-site's own
// test (src/lib/plugin-links/docs-links.test.ts) fails when a listed page or
// heading stops existing. The contract is permanent, not a launch checklist.
//
// THE THREE SOURCES (all read from the monorepo, relative to its root):
//   (a) the constant `'key' => 'path'` entries in the free plugin's
//       includes/DocsLinks.php entries() (the registry of docs path strings);
//   (b) every `DocsLinks::get('fieldTypeAnchor', '<type>')` call argument in
//       the free and Pro plugins' includes/ trees, as the anchor `<type>` on
//       the page the fieldTypeAnchor closure points at (read from DocsLinks.php,
//       not hard-coded);
//   (c) every URL on the docs host in the free plugin's readme.txt. The host is
//       read from SEKEDITOR_DOCS_BASE_URL in section-editor-kit.php, not a literal.
//
// READS PHP AS TEXT. This script never runs PHP and never executes the code it
// reads. The call-site scan strips comments first (outside quoted strings
// only), so a docblock that mentions a call is ignored. entries() and the
// SEKEDITOR_DOCS_BASE_URL read are never comment-stripped, because both hold `#`
// and `//` inside string literals that must survive.
//
// FAILS CLOSED. An entries() line of a shape the extractor does not know, an
// entry count that differs from the constants plus the closure found, and a
// fieldTypeAnchor call whose type is not a string literal each stop the run
// (exit 2) instead of dropping a link out of the contract silently.
//
// OUTPUT. docs-site/src/lib/plugin-links/docs-links.json, committed in the
// nested docs-site repo. This script is its only producer (lesson
// schema-generation-invariant, cross-repo copy facet): a stale copy is fixed
// by re-running `npm run generate:docs-links` and committing in docs-site,
// never by editing the JSON. `from` labels name a registry key or a file path
// relative to the monorepo root, never a line number, so a line shift does not
// make the copy stale.
//
// MODES AND EXIT CODES:
//   node scripts/export-docs-links.mjs                 write the JSON.
//   node scripts/export-docs-links.mjs --check         render in memory and
//                                                      byte-compare with the
//                                                      committed JSON.
//   node scripts/export-docs-links.mjs --check --json <path>
//                                                      compare against another
//                                                      file (a scratch copy, for
//                                                      the stale proof).
//   0 fresh (or written), 1 stale (the committed copy differs or is missing),
//   2 the run could not complete (a plugin file or docs-site/ is missing, an
//   extractor threw, bad arguments). A missing comparison file is a 1: the
//   check ran and the copy does not match, and the remedy is to generate it.
// Run: `npm run generate:docs-links` / `npm run check:docs-links`.
//
// SUBPROCESSES: none. No exec, execFile or spawn call exists in this file, so
// the args-array rule (lesson subprocess-injection-via-args-array) has no call
// site here.
//
// THIS FILE AND ITS TEST ARE OUTSIDE THE SCANNED ROOTS. The scan reads only
// the free and Pro includes/ trees and the free readme.txt. This script and
// scripts/export-docs-links.test.ts live under scripts/, so the fixtures in
// the test can carry the call patterns without being extracted (lesson
// detector-must-not-contain-its-own-token).

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = resolve(SCRIPT_DIR, '..')

const FREE_REL = 'site/web/app/plugins/section-editor-kit'
const PRO_REL = 'site/web/app/plugins/section-editor-kit-pro'
export const DOCS_LINKS_PHP_REL = `${FREE_REL}/includes/DocsLinks.php`
export const MAIN_PLUGIN_REL = `${FREE_REL}/section-editor-kit.php`
export const README_REL = `${FREE_REL}/readme.txt`
export const SCAN_ROOTS_REL = [`${FREE_REL}/includes`, `${PRO_REL}/includes`]
// The Pro root is optional (plan decision P3): a free-only checkout, with the
// Pro plugin deleted, logs one skip line and scans the free tree alone. The
// free root stays required. Pro's includes/ holds no fieldTypeAnchor call (a
// test pins it), so the contract is byte-identical with or without the Pro scan.
export const OPTIONAL_SCAN_ROOTS_REL = [`${PRO_REL}/includes`]
export const DOCS_SITE_REL = 'docs-site'
export const JSON_REL = `${DOCS_SITE_REL}/src/lib/plugin-links/docs-links.json`

export const GENERATED_BY =
  'scripts/export-docs-links.mjs (monorepo); do not edit, re-run npm run generate:docs-links'
export const ANCHOR_KEY = 'fieldTypeAnchor'

const LOG = '[export-docs-links]'

/** A deliberate, named failure. The CLI prints only its message. */
export class ExportDocsLinksError extends Error {}

/** Drop leading and trailing slashes: the site root becomes the empty path. */
export function normalizePath(path) {
  return path.replace(/^\/+/, '').replace(/\/+$/, '')
}

/** Code-point order, so the output never depends on the host locale. */
function byCodePoint(a, b) {
  return a < b ? -1 : a > b ? 1 : 0
}

/**
 * Replace every PHP comment with spaces (newlines kept, so offsets and line
 * structure survive), leaving quoted strings intact. `/* ... *\/` blocks, `//`
 * and `#` start a comment only outside `'...'` and `"..."`; `#[` is a PHP 8
 * attribute, not a comment. Heredocs are not modelled (none appear in the
 * scanned trees). Used by the call-site scan only.
 */
export function stripPhpComments(source) {
  let out = ''
  let i = 0
  const n = source.length
  while (i < n) {
    const c = source[i]
    const next = source[i + 1]
    if (c === "'" || c === '"') {
      let j = i + 1
      while (j < n && source[j] !== c) j += source[j] === '\\' ? 2 : 1
      out += source.slice(i, j + 1)
      i = j + 1
    } else if (c === '/' && next === '*') {
      const end = source.indexOf('*/', i + 2)
      const stop = end === -1 ? n : end + 2
      out += source.slice(i, stop).replace(/[^\n]/g, ' ')
      i = stop
    } else if ((c === '/' && next === '/') || (c === '#' && next !== '[')) {
      let j = i
      while (j < n && source[j] !== '\n') j++
      out += ' '.repeat(j - i)
      i = j
    } else {
      out += c
      i++
    }
  }
  return out
}

const ENTRY_KEY_RE = /^\s*['"][^'"]+['"]\s*=>/
const CONSTANT_RE = /^\s*(['"])([^'"]+)\1\s*=>\s*(['"])([^'"]*)\3\s*,\s*(?:\/\/.*)?$/
const CLOSURE_RE =
  /^\s*(['"])([^'"]+)\1\s*=>\s*(?:static\s+)?fn\s*\([^)]*\)\s*(?::\s*[\w\\?|]+)?\s*=>\s*(['"])([^'"]*)\3\s*\.\s*\$\w+\s*,?\s*(?:\/\/.*)?$/

/**
 * Read the registry from DocsLinks.php source text.
 *
 * Returns the constant `{ key, path }` entries and the one closure's `{ key,
 * page }`, where `page` is the closure's base path without its `/#`. Throws on
 * any shape it does not know: entries are the lines matching ENTRY_KEY_RE
 * (any quoted key), and the constants found plus one closure must equal that
 * count, so an entry of a new shape cannot drop out of both counts.
 */
export function extractRegistryPaths(phpSource) {
  const start = phpSource.search(/function\s+entries\s*\(\s*\)[^{]*\{/)
  if (start === -1) throw new ExportDocsLinksError('DocsLinks.php has no entries() method')
  const body = phpSource.slice(start)
  const returnAt = body.search(/return\s*\[/)
  if (returnAt === -1) throw new ExportDocsLinksError('entries() has no `return [` array')
  const lines = body.slice(returnAt).split('\n').slice(1)
  const endAt = lines.findIndex((line) => /^\s*\];\s*$/.test(line))
  if (endAt === -1) throw new ExportDocsLinksError('entries() array has no closing `];` line')
  const entryLines = lines.slice(0, endAt)

  const constants = []
  const closures = []
  let entryCount = 0
  let inBlockComment = false
  for (const line of entryLines) {
    const trimmed = line.trim()
    if (inBlockComment) {
      if (trimmed.includes('*/')) inBlockComment = false
      continue
    }
    if (trimmed.startsWith('/*')) {
      if (!trimmed.includes('*/')) inBlockComment = true
      continue
    }
    if (trimmed === '' || trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('#')) continue
    if (!ENTRY_KEY_RE.test(line)) {
      if (trimmed.includes('=>')) {
        throw new ExportDocsLinksError(`entries() has a line of an unknown shape: ${trimmed}`)
      }
      continue
    }
    entryCount++
    const constant = CONSTANT_RE.exec(line)
    if (constant) {
      constants.push({ key: constant[2], path: normalizePath(constant[4]) })
      continue
    }
    const closure = CLOSURE_RE.exec(line)
    if (closure) {
      const base = closure[4]
      if (!base.endsWith('/#')) {
        throw new ExportDocsLinksError(`closure entry '${closure[2]}' does not build 'path/#' + a variable: ${trimmed}`)
      }
      closures.push({ key: closure[2], page: normalizePath(base.slice(0, -2)) })
    }
  }
  if (closures.length !== 1) {
    throw new ExportDocsLinksError(`entries() must hold exactly one anchor closure, found ${closures.length}`)
  }
  if (closures[0].key !== ANCHOR_KEY) {
    throw new ExportDocsLinksError(`the closure entry is '${closures[0].key}', expected '${ANCHOR_KEY}'`)
  }
  if (constants.length + closures.length !== entryCount) {
    throw new ExportDocsLinksError(
      `entries() holds ${entryCount} entries but only ${constants.length} constants and ${closures.length} closure were read; an entry has a new shape`,
    )
  }
  if (new Set(constants.map((c) => c.key)).size !== constants.length) {
    throw new ExportDocsLinksError('entries() repeats a key')
  }
  return { entries: constants, closure: closures[0] }
}

const ANCHOR_CALL_RE = /DocsLinks::get\(\s*(['"])fieldTypeAnchor\1\s*/g
const ANCHOR_ARG_RE = /^\s*,\s*(['"])([^'"\\$]+)\1\s*[,)]/

/**
 * Find every `DocsLinks::get('fieldTypeAnchor', '<type>')` call in `sources`
 * (`[{ label, text }]`), skipping comments, and return `[{ path, id, label }]`
 * with `path` set to `page`. A type that is not a string literal throws,
 * naming the file: a computed anchor cannot be verified.
 */
export function extractAnchorCalls(sources, page) {
  if (typeof page !== 'string') throw new ExportDocsLinksError('extractAnchorCalls needs the anchor page path')
  const found = []
  for (const { label, text } of sources) {
    const code = stripPhpComments(text)
    ANCHOR_CALL_RE.lastIndex = 0
    let match
    while ((match = ANCHOR_CALL_RE.exec(code)) !== null) {
      const rest = code.slice(match.index + match[0].length)
      const arg = ANCHOR_ARG_RE.exec(rest)
      if (!arg) {
        throw new ExportDocsLinksError(
          `${label}: a ${ANCHOR_KEY} call has a type that is not a string literal; a computed anchor cannot be verified`,
        )
      }
      found.push({ path: page, id: arg[2], label })
    }
  }
  return found
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Read every URL on the docs host out of readme text. `docsBase` is the
 * SEKEDITOR_DOCS_BASE_URL value. Returns the pages (`{ path, label }`) and the
 * anchors (`{ path, id, label }`); the trailing slash is dropped from each
 * path, so the site root is `''`.
 */
export function extractReadmeLinks(readmeText, docsBase, label = README_REL) {
  const origin = docsBase.replace(/\/+$/, '')
  const re = new RegExp(`${escapeRegExp(origin)}(?![A-Za-z0-9.-])(/[^\\s)<>"'\\]]*)?`, 'g')
  const paths = []
  const anchors = []
  let match
  while ((match = re.exec(readmeText)) !== null) {
    const tail = (match[1] ?? '').replace(/[.,;:!?]+$/, '')
    const [beforeHash, ...hashParts] = tail.split('#')
    const path = normalizePath(beforeHash.split('?')[0])
    paths.push({ path, label })
    const id = hashParts.join('#')
    if (id !== '') anchors.push({ path, id, label })
  }
  return { paths, anchors }
}

function addFrom(map, key, entry, from) {
  const existing = map.get(key)
  if (existing) existing.from.add(from)
  else map.set(key, { ...entry, from: new Set([from]) })
}

/**
 * Merge the three sources into the contract object. A page that has only
 * anchors also appears in `paths`. `sources` lists the files read.
 */
export function buildContract({ registry, anchorCalls, readme, sources }) {
  const pages = new Map()
  const anchors = new Map()
  for (const { key, path } of registry.entries) addFrom(pages, path, { path }, `DocsLinks:${key}`)
  addFrom(pages, registry.closure.page, { path: registry.closure.page }, `DocsLinks:${registry.closure.key}`)
  for (const { path, label } of readme.paths) addFrom(pages, path, { path }, label)
  for (const { path, id, label } of readme.anchors) {
    addFrom(anchors, `${path}#${id}`, { path, id }, label)
    addFrom(pages, path, { path }, label)
  }
  for (const { path, id, label } of anchorCalls) {
    addFrom(anchors, `${path}#${id}`, { path, id }, `DocsLinks::get ${ANCHOR_KEY} in ${label}`)
    addFrom(pages, path, { path }, `DocsLinks::get ${ANCHOR_KEY} in ${label}`)
  }
  return {
    generatedBy: GENERATED_BY,
    sources: [...sources],
    paths: [...pages.values()].map((p) => ({ path: p.path, from: [...p.from] })),
    anchors: [...anchors.values()].map((a) => ({ path: a.path, id: a.id, from: [...a.from] })),
  }
}

/**
 * Render the contract deterministically: two-space JSON, keys in a fixed
 * order, every array sorted (paths and anchors by path then id), and a
 * trailing newline.
 */
export function renderContract(contract) {
  const ordered = {
    generatedBy: contract.generatedBy,
    sources: [...contract.sources].sort(byCodePoint),
    paths: contract.paths
      .map((p) => ({ path: p.path, from: [...p.from].sort(byCodePoint) }))
      .sort((a, b) => byCodePoint(a.path, b.path)),
    anchors: contract.anchors
      .map((a) => ({ path: a.path, id: a.id, from: [...a.from].sort(byCodePoint) }))
      .sort((a, b) => byCodePoint(a.path, b.path) || byCodePoint(a.id, b.id)),
  }
  return JSON.stringify(ordered, null, 2) + '\n'
}

/** Compare a freshly rendered string with the committed text (null = missing). */
export function checkRendered(rendered, committedText) {
  if (committedText === null) return { fresh: false, reason: 'missing' }
  return rendered === committedText ? { fresh: true, reason: 'match' } : { fresh: false, reason: 'differs' }
}

function readRequired(root, rel) {
  const abs = join(root, rel)
  if (!existsSync(abs)) throw new ExportDocsLinksError(`required file not found: ${rel}`)
  return readFileSync(abs, 'utf8')
}

/** Every .php file under `dir`, as sorted repo-relative forward-slash paths. */
function listPhpFiles(root, relDir) {
  const absDir = join(root, relDir)
  if (!existsSync(absDir)) throw new ExportDocsLinksError(`scan root not found: ${relDir}`)
  const out = []
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const abs = join(dir, entry.name)
      if (entry.isDirectory()) walk(abs)
      else if (entry.isFile() && entry.name.endsWith('.php')) out.push(relative(root, abs).split('\\').join('/'))
    }
  }
  walk(absDir)
  return out.sort(byCodePoint)
}

/**
 * Read the plugin files under `root` and build the contract. Impure (reads files).
 * `onSkip` receives one note per optional scan root that is missing.
 * @param {string} [root]
 * @param {(note: string) => void} [onSkip]
 */
export function collectContract(root = REPO_ROOT, onSkip = () => {}) {
  const registry = extractRegistryPaths(readRequired(root, DOCS_LINKS_PHP_REL))

  const mainText = readRequired(root, MAIN_PLUGIN_REL)
  const baseMatch = /define\(\s*'SEKEDITOR_DOCS_BASE_URL'\s*,\s*'([^']+)'\s*\)/.exec(mainText)
  if (!baseMatch) throw new ExportDocsLinksError(`SEKEDITOR_DOCS_BASE_URL not found in ${MAIN_PLUGIN_REL}`)

  const scanRoots = SCAN_ROOTS_REL.filter((dir) => {
    if (!OPTIONAL_SCAN_ROOTS_REL.includes(dir) || existsSync(join(root, dir))) return true
    onSkip(`${dir} not found: skipping the Pro call-site scan (a free-only checkout has no Pro plugin)`)
    return false
  })
  const scanned = scanRoots.flatMap((dir) => listPhpFiles(root, dir)).map((rel) => ({
    label: rel,
    text: readRequired(root, rel),
  }))
  const anchorCalls = extractAnchorCalls(scanned, registry.closure.page)
  const readme = extractReadmeLinks(readRequired(root, README_REL), baseMatch[1], README_REL)

  const callSiteFiles = [...new Set(anchorCalls.map((c) => c.label))]
  return buildContract({
    registry,
    anchorCalls,
    readme,
    sources: [DOCS_LINKS_PHP_REL, MAIN_PLUGIN_REL, README_REL, ...callSiteFiles],
  })
}

function parseArgs(argv) {
  const opts = { check: false, json: null }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--check') opts.check = true
    else if (arg === '--json') {
      opts.json = argv[++i]
      if (!opts.json) throw new ExportDocsLinksError('--json needs a path')
    } else throw new ExportDocsLinksError(`unknown argument: ${arg}`)
  }
  if (opts.json !== null && !opts.check) throw new ExportDocsLinksError('--json is only valid with --check')
  return opts
}

/** Run the CLI. Returns the exit code; prints to the console. */
export function run(argv, root = REPO_ROOT) {
  try {
    const opts = parseArgs(argv)
    if (!existsSync(join(root, DOCS_SITE_REL))) {
      throw new ExportDocsLinksError(
        `${DOCS_SITE_REL}/ not found; the docs-link contract needs the nested docs-site repo beside the plugin (a standalone monorepo checkout cannot run it)`,
      )
    }
    const rendered = renderContract(collectContract(root, (note) => console.log(`${LOG} ${note}`)))
    const target = opts.json ? resolve(opts.json) : join(root, JSON_REL)

    if (opts.check) {
      const committed = existsSync(target) ? readFileSync(target, 'utf8') : null
      const result = checkRendered(rendered, committed)
      if (result.fresh) {
        console.log(`${LOG} ${target} is up to date.`)
        return 0
      }
      console.error(
        `${LOG} STALE: ${target} ${result.reason === 'missing' ? 'does not exist' : 'differs from a fresh export'}.\n` +
          `Run "npm run generate:docs-links" in the monorepo, then commit ${JSON_REL} in docs-site. Never edit the JSON by hand.`,
      )
      return 1
    }

    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, rendered)
    console.log(`${LOG} wrote ${target}`)
    return 0
  } catch (err) {
    console.error(`${LOG} FAILED: ${err instanceof Error ? err.message : String(err)}`)
    return 2
  }
}

const isMainModule = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url
if (isMainModule) {
  process.exit(run(process.argv.slice(2)))
}
