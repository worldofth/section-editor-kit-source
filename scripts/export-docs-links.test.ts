// Tests for scripts/export-docs-links.mjs (gl-3-4): the docs-link contract
// extractor. Pure-function tests run on inline fixtures; one block runs the
// same functions over the REAL plugin files and pins the counts, so a change
// to a link source shows up here as well as in `npm run check:docs-links`.
//
// The fixtures below carry the call patterns the extractor looks for. They live
// in scripts/, outside the scanned roots (the free and Pro includes/ trees and
// the free readme.txt), so they are never extracted themselves.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  JSON_REL,
  OPTIONAL_SCAN_ROOTS_REL,
  README_REL,
  REPO_ROOT,
  buildContract,
  checkRendered,
  collectContract,
  extractAnchorCalls,
  extractReadmeLinks,
  extractRegistryPaths,
  normalizePath,
  renderContract,
  run,
  stripPhpComments,
} from './export-docs-links.mjs'

const PAGE = 'reference/field-types-catalogue'

// The committed-copy case reads the nested docs-site repo (gitignored, absent
// from a bare monorepo clone). Without it each logs the reason once and skips; `npm run check:docs-links` stays the loud guard (exit 2 without
// docs-site/).
const DOCS_SITE_PRESENT = existsSync(resolve(REPO_ROOT, 'docs-site'))
if (!DOCS_SITE_PRESENT) {
  console.log('[export-docs-links.test] docs-site/ not found: skipping the cases that read it (fresh-copy check and committed-copy byte comparison)')
}


/** A minimal DocsLinks.php: two constants, a premium docblock and the closure. */
function registryFixture(extraEntry = ''): string {
  return `<?php
class DocsLinks
{
    /**
     * The 3 registry entries.
     *
     * @return array<string, string|\\Closure>
     */
    protected static function entries(): array
    {
        return [
            // ----------------------------------------
            // Defining Sections
            // ----------------------------------------
            'sekYml' => 'defining-sections/sek-yml',
            /** Premium: global sections. */
            'globalSections' => 'core-concepts/global-sections',
${extraEntry}
            /**
             * Anchor into the catalogue. Not a constant: => appears here.
             */
            'fieldTypeAnchor' => fn (string $type): string => '${PAGE}/#' . $type,
        ];
    }
}
`
}

describe('extractRegistryPaths', () => {
  it('extracts exactly the two constants and the closure from a minimal entries()', () => {
    const { entries, closure } = extractRegistryPaths(registryFixture())
    expect(entries).toEqual([
      { key: 'sekYml', path: 'defining-sections/sek-yml' },
      { key: 'globalSections', path: 'core-concepts/global-sections' },
    ])
    expect(closure).toEqual({ key: 'fieldTypeAnchor', page: PAGE })
  })

  it('counts and extracts an entry whose key the old narrow pattern would skip', () => {
    const { entries } = extractRegistryPaths(registryFixture("            'v2Guide' => 'x/v2',"))
    expect(entries.map((e) => e.key)).toContain('v2Guide')
    expect(entries).toHaveLength(3)
  })

  it('reads a double-quoted key and value', () => {
    const { entries } = extractRegistryPaths(registryFixture('            "dq_key" => "a/b/",'))
    expect(entries).toContainEqual({ key: 'dq_key', path: 'a/b' })
  })

  it('throws on a new entry shape (a heredoc value)', () => {
    const heredoc = "            'guide' => <<<TXT\n  x/guide\nTXT,"
    expect(() => extractRegistryPaths(registryFixture(heredoc))).toThrow(/entries\(\)/)
  })

  it('throws on a new entry shape (a class constant reference)', () => {
    expect(() => extractRegistryPaths(registryFixture("            'guide' => self::GUIDE_PATH,"))).toThrow(
      /new shape|unknown shape/,
    )
  })

  it('throws when the entry count differs from the constants plus the closure', () => {
    // A second closure-like entry the closure pattern cannot read.
    const odd = "            'second' => fn (string $t): string => strtolower($t),"
    expect(() => extractRegistryPaths(registryFixture(odd))).toThrow(/new shape|exactly one anchor closure/)
  })

  it('passes the two-constant fixture: 3 entries, 4 arrow tokens', () => {
    const source = registryFixture()
    const body = source.slice(source.indexOf('return ['))
    const arrowTokens = (body.match(/=>/g) ?? []).length
    const entryLines = body.split('\n').filter((l) => /^\s*['"][^'"]+['"]\s*=>/.test(l)).length
    expect(entryLines).toBe(3)
    expect(arrowTokens).toBeGreaterThan(entryLines)
    expect(() => extractRegistryPaths(source)).not.toThrow()
  })

  it('keeps the # and // inside the closure base string (entries() is never comment-stripped)', () => {
    const source = registryFixture("            'weird' => 'a//b/#c',")
    const { entries, closure } = extractRegistryPaths(source)
    expect(entries).toContainEqual({ key: 'weird', path: 'a//b/#c' })
    expect(closure.page).toBe(PAGE)
  })

  it('throws when there is no entries() method', () => {
    expect(() => extractRegistryPaths('<?php class X {}')).toThrow(/no entries/)
  })
})

describe('stripPhpComments', () => {
  it('blanks block, // and # comments but keeps quoted strings and offsets', () => {
    const src = "$a = '#x//y'; // tail\n/* block\nmore */ $b = \"//keep\"; # hash\n#[Attr] $c;"
    const out = stripPhpComments(src)
    expect(out).toHaveLength(src.length)
    expect(out).toContain("'#x//y'")
    expect(out).toContain('"//keep"')
    expect(out).not.toContain('tail')
    expect(out).not.toContain('block')
    expect(out).not.toContain('hash')
    expect(out).toContain('#[Attr]')
  })
})

describe('extractAnchorCalls', () => {
  const src = (text: string) => [{ label: 'inc/A.php', text }]

  it('reads a literal type and attaches the page and file label', () => {
    expect(extractAnchorCalls(src("$x = DocsLinks::get('fieldTypeAnchor', 'map');"), PAGE)).toEqual([
      { path: PAGE, id: 'map', label: 'inc/A.php' },
    ])
  })

  it('reads a namespaced call and a double-quoted type', () => {
    const found = extractAnchorCalls(src('$x = \\SEKEditor\\DocsLinks::get("fieldTypeAnchor", "post-object");'), PAGE)
    expect(found.map((f) => f.id)).toEqual(['post-object'])
  })

  it('throws, naming the file, on a variable argument', () => {
    expect(() => extractAnchorCalls(src("DocsLinks::get('fieldTypeAnchor', $type);"), PAGE)).toThrow(/inc\/A\.php/)
  })

  it('throws on a call with no type argument', () => {
    expect(() => extractAnchorCalls(src("DocsLinks::get('fieldTypeAnchor');"), PAGE)).toThrow(/not a string literal/)
  })

  it('ignores a docblock and a // or # comment that mention a variable-argument call', () => {
    const text = [
      '/**',
      " * Resolve with DocsLinks::get('fieldTypeAnchor', $type) for a computed anchor.",
      ' */',
      "// DocsLinks::get('fieldTypeAnchor', $other)",
      "# DocsLinks::get('fieldTypeAnchor', $third)",
      "$real = DocsLinks::get('fieldTypeAnchor', 'map');",
    ].join('\n')
    expect(extractAnchorCalls(src(text), PAGE).map((f) => f.id)).toEqual(['map'])
  })

  it('still reads a call that follows a string literal holding # and //', () => {
    const text = "$u = '#x//y' . DocsLinks::get('fieldTypeAnchor', 'map');"
    expect(extractAnchorCalls(src(text), PAGE).map((f) => f.id)).toEqual(['map'])
  })

  it('still throws on a variable-argument call that follows a # literal', () => {
    const text = "$u = '#' . DocsLinks::get('fieldTypeAnchor', $type);"
    expect(() => extractAnchorCalls(src(text), PAGE)).toThrow(/not a string literal/)
  })

  it('reads a call whose own line has # and // after it in a string', () => {
    const text = "echo DocsLinks::get('fieldTypeAnchor', 'map') . '#x//y';"
    expect(extractAnchorCalls(src(text), PAGE).map((f) => f.id)).toEqual(['map'])
  })

  it('finds nothing in text with no call', () => {
    expect(extractAnchorCalls(src("DocsLinks::get('sekYml');"), PAGE)).toEqual([])
  })
})

describe('extractReadmeLinks', () => {
  const base = 'https://docs.sectioneditorkit.com/'

  it('normalises the trailing slash, the site root and the anchor', () => {
    const readme = [
      'See [docs](https://docs.sectioneditorkit.com/).',
      '[a](https://docs.sectioneditorkit.com/getting-started/demo-sections/)',
      '[b](https://docs.sectioneditorkit.com/getting-started/install/#plugin-only-path), and',
      '[c](https://docs.sectioneditorkit.com/reference/field-types-catalogue/#map).',
    ].join('\n')
    const { paths, anchors } = extractReadmeLinks(readme, base)
    expect(paths.map((p) => p.path)).toEqual([
      '',
      'getting-started/demo-sections',
      'getting-started/install',
      'reference/field-types-catalogue',
    ])
    expect(anchors.map((a) => `${a.path}#${a.id}`)).toEqual([
      'getting-started/install#plugin-only-path',
      'reference/field-types-catalogue#map',
    ])
  })

  it('ignores other hosts, including the website', () => {
    const { paths } = extractReadmeLinks('[w](https://www.sectioneditorkit.com) [x](https://example.com/a/)', base)
    expect(paths).toEqual([])
  })

  it('does not take a longer host that merely starts with the docs host', () => {
    const { paths } = extractReadmeLinks('https://docs.sectioneditorkit.com.evil.test/a/', base)
    expect(paths).toEqual([])
  })
})

describe('renderContract and checkRendered', () => {
  const registry = {
    entries: [
      { key: 'b', path: 'b/page' },
      { key: 'a', path: 'a/page' },
    ],
    closure: { key: 'fieldTypeAnchor', page: PAGE },
  }
  const anchorCalls = [
    { path: PAGE, id: 'zeta', label: 'inc/B.php' },
    { path: PAGE, id: 'map', label: 'inc/A.php' },
  ]
  const readme = {
    paths: [{ path: '', label: 'readme.txt' }],
    anchors: [{ path: PAGE, id: 'map', label: 'readme.txt' }],
  }
  const sources = ['z.php', 'a.php']

  it('is deterministic for shuffled input', () => {
    const one = renderContract(buildContract({ registry, anchorCalls, readme, sources }))
    const shuffled = renderContract(
      buildContract({
        registry: { entries: [...registry.entries].reverse(), closure: registry.closure },
        anchorCalls: [...anchorCalls].reverse(),
        readme: { paths: readme.paths, anchors: readme.anchors },
        sources: [...sources].reverse(),
      }),
    )
    expect(shuffled).toBe(one)
    expect(one.endsWith('\n')).toBe(true)
    expect(one).toContain('\n  "paths": [')
  })

  it('sorts paths by path then anchors by path and id, with the key order fixed', () => {
    const obj = JSON.parse(renderContract(buildContract({ registry, anchorCalls, readme, sources })))
    expect(Object.keys(obj)).toEqual(['generatedBy', 'sources', 'paths', 'anchors'])
    expect(obj.paths.map((p: { path: string }) => p.path)).toEqual(['', 'a/page', 'b/page', PAGE])
    expect(obj.anchors.map((a: { id: string }) => a.id)).toEqual(['map', 'zeta'])
  })

  it('lists a page that has only anchors in paths, and merges duplicate sources into one from list', () => {
    const obj = JSON.parse(renderContract(buildContract({ registry, anchorCalls, readme, sources })))
    const map = obj.anchors.find((a: { id: string }) => a.id === 'map')
    expect(map?.from).toEqual(['DocsLinks::get fieldTypeAnchor in inc/A.php', 'readme.txt'])
    expect(obj.paths.some((p: { path: string }) => p.path === PAGE)).toBe(true)
  })

  it('carries no line numbers in any from label', () => {
    const text = renderContract(buildContract({ registry, anchorCalls, readme, sources }))
    expect(text).not.toMatch(/\.(php|txt):\d+/)
  })

  it('reports fresh for equal strings and stale for different or missing ones', () => {
    expect(checkRendered('x\n', 'x\n')).toEqual({ fresh: true, reason: 'match' })
    expect(checkRendered('x\n', 'y\n')).toEqual({ fresh: false, reason: 'differs' })
    expect(checkRendered('x\n', null)).toEqual({ fresh: false, reason: 'missing' })
  })

  it('normalises paths', () => {
    expect(normalizePath('/a/b/')).toBe('a/b')
    expect(normalizePath('/')).toBe('')
  })
})

describe('run (CLI exit codes)', () => {
  const dirs: string[] = []
  afterEach(() => {
    while (dirs.length > 0) rmSync(dirs.pop() as string, { recursive: true, force: true })
  })
  const scratch = () => {
    const dir = mkdtempSync(join(tmpdir(), 'export-docs-links-test-'))
    dirs.push(dir)
    return dir
  }

  it.skipIf(!DOCS_SITE_PRESENT)('exits 0 for a fresh copy and 1 for a stale or missing one, on scratch files only', () => {
    const dir = scratch()
    const fresh = join(dir, 'fresh.json')
    writeFileSync(fresh, renderContract(collectContract()))
    expect(run(['--check', '--json', fresh])).toBe(0)

    const stale = join(dir, 'stale.json')
    writeFileSync(stale, readFileSync(fresh, 'utf8').replace('"getting-started/install"', '"getting-started/instal"'))
    expect(run(['--check', '--json', stale])).toBe(1)

    expect(run(['--check', '--json', join(dir, 'does-not-exist.json')])).toBe(1)
  })

  it('exits 2 when docs-site/ is missing, when a plugin file is missing, and on bad arguments', () => {
    const dir = scratch()
    expect(run(['--check'], dir)).toBe(2)
    writeFileSync(join(dir, 'docs-site'), '')
    expect(run(['--check'], dir)).toBe(2)
    expect(run(['--bogus'])).toBe(2)
    expect(run(['--json', 'x.json'])).toBe(2)
  })

  it('never writes under the committed JSON path in --check mode', () => {
    const before = existsSync(resolve(REPO_ROOT, JSON_REL)) ? readFileSync(resolve(REPO_ROOT, JSON_REL), 'utf8') : null
    run(['--check', '--json', join(scratch(), 'none.json')])
    const after = existsSync(resolve(REPO_ROOT, JSON_REL)) ? readFileSync(resolve(REPO_ROOT, JSON_REL), 'utf8') : null
    expect(after).toBe(before)
  })
})

describe('collectContract on a tree without the Pro plugin (plan decision P3)', () => {
  const FREE = 'site/web/app/plugins/section-editor-kit'
  const PRO = 'site/web/app/plugins/section-editor-kit-pro'
  const dirs: string[] = []
  afterEach(() => {
    while (dirs.length > 0) rmSync(dirs.pop() as string, { recursive: true, force: true })
  })
  function put(root: string, rel: string, text: string): void {
    mkdirSync(dirname(join(root, rel)), { recursive: true })
    writeFileSync(join(root, rel), text)
  }
  /** A scratch monorepo with the free plugin's three source files and one call site. */
  function freeTree(): string {
    const root = mkdtempSync(join(tmpdir(), 'export-docs-links-free-'))
    dirs.push(root)
    put(root, `${FREE}/includes/DocsLinks.php`, registryFixture())
    put(root, `${FREE}/includes/Settings.php`, `<?php\n$a = DocsLinks::get('fieldTypeAnchor', 'map');\n`)
    put(root, `${FREE}/section-editor-kit.php`, `<?php\ndefine('SEKEDITOR_DOCS_BASE_URL', 'https://docs.example.test/');\n`)
    put(root, `${FREE}/readme.txt`, 'See https://docs.example.test/getting-started/install/ for help.\n')
    return root
  }

  it('names only the Pro includes/ as optional', () => {
    expect(OPTIONAL_SCAN_ROOTS_REL).toEqual([`${PRO}/includes`])
  })

  it('logs one skip line for a missing Pro includes/ and reads the free tree alone', () => {
    const notes: string[] = []
    const contract = collectContract(freeTree(), (note: string) => notes.push(note))
    expect(notes).toHaveLength(1)
    expect(notes[0]).toContain(`${PRO}/includes not found`)
    expect(notes[0]).toContain('skipping the Pro call-site scan')
    expect(contract.sources).toContain(`${FREE}/includes/Settings.php`)
  })

  it('logs nothing and scans the Pro tree when its includes/ exists', () => {
    const root = freeTree()
    put(root, `${PRO}/includes/Bootstrap.php`, '<?php\n// no calls\n')
    const notes: string[] = []
    collectContract(root, (note: string) => notes.push(note))
    expect(notes).toEqual([])
  })

  it('renders the same bytes with and without a call-free Pro includes/', () => {
    const without = renderContract(collectContract(freeTree()))
    const root = freeTree()
    put(root, `${PRO}/includes/Bootstrap.php`, '<?php\n// no calls\n')
    expect(renderContract(collectContract(root))).toBe(without)
  })

  it('still throws for a missing free includes/ (exit 2 territory)', () => {
    const root = freeTree()
    // The free includes/ holds DocsLinks.php, so its loss surfaces as the missing
    // required file before the scan-root check; either way the run fails (exit 2).
    rmSync(join(root, FREE, 'includes'), { recursive: true })
    expect(() => collectContract(root)).toThrow(/required file not found|scan root not found/)
  })

  it('run() logs the skip line once and exits 0 on a free-only tree with a fresh copy', () => {
    const root = freeTree()
    mkdirSync(join(root, 'docs-site'), { recursive: true })
    const json = join(root, 'copy.json')
    const logs: string[] = []
    const realLog = console.log
    console.log = (...args: unknown[]) => logs.push(args.join(' '))
    try {
      writeFileSync(json, renderContract(collectContract(root)))
      expect(run(['--check', '--json', json], root)).toBe(0)
    } finally {
      console.log = realLog
    }
    expect(logs.filter((l) => l.includes('skipping the Pro call-site scan'))).toHaveLength(1)
  })
})

// A Pro-tree case runs only when the Pro plugin is in the checkout; a free-only
// checkout logs the reason once and skips (plan decision P3).
const PRO_INCLUDES_PRESENT = existsSync(resolve(REPO_ROOT, 'site/web/app/plugins/section-editor-kit-pro/includes'))
if (!PRO_INCLUDES_PRESENT) {
  console.log('[export-docs-links.test] Pro includes/ not found: skipping the Pro-tree fieldTypeAnchor case')
}

describe('the real plugin files', () => {
  const contract = collectContract()

  it('reads 14 constant registry paths, the map anchor from both call sites, and 8 readme links', () => {
    const registryPaths = contract.paths
      .flatMap((p) => p.from)
      .filter((f) => f.startsWith('DocsLinks:') && !f.startsWith('DocsLinks::'))
    // 14 constants plus the closure's own base page label.
    expect(registryPaths).toHaveLength(15)
    expect(registryPaths.filter((f) => f !== 'DocsLinks:fieldTypeAnchor')).toHaveLength(14)

    const map = contract.anchors.find((a) => a.id === 'map')
    expect(map?.path).toBe(PAGE)
    expect(map?.from).toEqual(
      expect.arrayContaining([
        'DocsLinks::get fieldTypeAnchor in site/web/app/plugins/section-editor-kit/includes/Settings.php',
        'DocsLinks::get fieldTypeAnchor in site/web/app/plugins/section-editor-kit/includes/DocsHelpTabs.php',
        README_REL,
      ]),
    )

    const readmeText = readFileSync(resolve(REPO_ROOT, README_REL), 'utf8')
    const links = extractReadmeLinks(readmeText, 'https://docs.sectioneditorkit.com/')
    expect(links.paths).toHaveLength(8)
    expect(links.anchors).toHaveLength(3)
  })

  it.skipIf(!PRO_INCLUDES_PRESENT)('keeps the Pro tree free of fieldTypeAnchor calls (it uses constant keys only)', () => {
    const proCalls = contract.sources.filter((s) => s.includes('section-editor-kit-pro/'))
    expect(proCalls).toEqual([])
  })

  it.skipIf(!DOCS_SITE_PRESENT)('renders the same bytes as the committed docs-site copy', () => {
    const committed = resolve(REPO_ROOT, JSON_REL)
    expect(existsSync(committed)).toBe(true)
    expect(renderContract(contract)).toBe(readFileSync(committed, 'utf8'))
  })
})
