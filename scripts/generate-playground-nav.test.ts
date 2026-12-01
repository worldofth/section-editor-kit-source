// @vitest-environment node
//
// Forced to the `node` environment (overriding this repo's default `jsdom`
// — see vite.config.ts test.environment), mirroring design-floor.test.ts /
// design-motion.test.ts's precedent for scripts/ Vitest files: every function
// under test here is a plain Node fs-walking / string-building function, no
// browser globals needed.
//
// scanTargets() now scans the ffr-1-1 Astro build-then-serve output
// (playground/dist/<target>/<page>/[...altitude/]<variant>.html), not the
// retired plain-Vite `playground/<target>/<page>/<variant>.html` source
// tree. Per the task prompt, fixture trees are built in a throwaway temp
// directory (never the real playground/dist/) so these tests never scan or
// write into the real built output.
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { renderNav, scanTargets } from './generate-playground-nav.mjs'

// generate-playground-nav.mjs is untyped (.mjs, no JSDoc types), so
// scanTargets()'s return would otherwise widen to `any` and trip
// `noImplicitAny` on every callback parameter below. Mirrors this project's
// scan-node shape explicitly (scanGroup's `{ groups, variants }` node, with
// `target` added at the top level by scanTargets) so the test body gets real
// parameter typing; `scan()` is the single cast point.
interface ScanVariant {
  name: string
  href: string
}
interface ScanGroup {
  name: string
  groups: ScanGroup[]
  variants: ScanVariant[]
}
interface ScanTarget {
  target: string
  groups: ScanGroup[]
  variants: ScanVariant[]
}
function scan(distDir: string): ScanTarget[] {
  return scanTargets(distDir) as ScanTarget[]
}

let fixtureRoot: string

beforeEach(() => {
  fixtureRoot = mkdtempSync(join(tmpdir(), 'sek-playground-nav-'))
})

afterEach(() => {
  rmSync(fixtureRoot, { recursive: true, force: true })
})

/** Writes an empty file at `relativePath` (joined segments) under fixtureRoot, creating parent dirs. */
function touch(...segments: string[]) {
  const path = join(fixtureRoot, ...segments)
  mkdirSync(join(path, '..'), { recursive: true })
  writeFileSync(path, '<!doctype html><html></html>')
}

describe('scanTargets — built-tree scan (dist/ model)', () => {
  it('scans a target/page/variant built tree into the expected structure', () => {
    touch('website', 'home', 'variant-a.html')
    touch('website', 'home', 'variant-b.html')
    touch('website', 'placeholder-page', 'placeholder-variant.html')

    const targets = scan(fixtureRoot)

    expect(targets).toHaveLength(1)
    expect(targets[0].target).toBe('website')
    expect(targets[0].groups.map((g) => g.name)).toEqual(['home', 'placeholder-page'])

    const home = targets[0].groups.find((g) => g.name === 'home')!
    expect(home.variants.map((v) => v.name)).toEqual(['variant-a', 'variant-b'])

    const page = targets[0].groups.find((g) => g.name === 'placeholder-page')!
    expect(page.variants.map((v) => v.name)).toEqual(['placeholder-variant'])
  });

  it('scans multiple targets, each sorted alphabetically', () => {
    touch('website', 'home', 'variant-a.html')
    touch('starter-kit', 'landing', 'variant-a.html')

    const targets = scan(fixtureRoot)
    expect(targets.map((t) => t.target)).toEqual(['starter-kit', 'website'])
  });

  it('href construction matches the built-output direct-route shape (./<target>/<page>/<variant>.html)', () => {
    touch('website', 'home', 'variant-a.html')
    const targets = scan(fixtureRoot)
    const variant = targets[0].groups[0].variants[0]
    expect(variant.href).toBe('./website/home/variant-a.html')
  });

  it('handles altitude nesting deeper than the retired three-level target/page/variant shape', () => {
    // target/page/section/element/variant.html — five levels, two deeper
    // than the retired model.
    touch('website', 'home', 'hero', 'primary-cta', 'variant-a.html')

    const targets = scan(fixtureRoot)
    expect(targets).toHaveLength(1)
    const page = targets[0].groups[0]
    expect(page.name).toBe('home')
    const section = page.groups[0]
    expect(section.name).toBe('hero')
    const element = section.groups[0]
    expect(element.name).toBe('primary-cta')
    expect(element.variants.map((v) => v.name)).toEqual(['variant-a'])
    expect(element.variants[0].href).toBe('./website/home/hero/primary-cta/variant-a.html')
  });

  it('supports a variant directly under a page with no deeper altitude nesting alongside a deeper sibling', () => {
    touch('website', 'home', 'variant-a.html')
    touch('website', 'home', 'hero', 'variant-b.html')

    const targets = scan(fixtureRoot)
    const home = targets[0].groups[0]
    expect(home.variants.map((v) => v.name)).toEqual(['variant-a'])
    expect(home.groups.map((g) => g.name)).toEqual(['hero'])
  });

  it('prunes directories that contain no *.html anywhere beneath them (e.g. Astro-style asset dirs)', () => {
    touch('website', 'home', 'variant-a.html')
    // Simulate Astro's compiled-assets directory (only non-html output).
    mkdirSync(join(fixtureRoot, '_astro'), { recursive: true })
    writeFileSync(join(fixtureRoot, '_astro', 'entry.abc123.css'), 'body{}')

    const targets = scan(fixtureRoot)
    expect(targets.map((t) => t.target)).toEqual(['website'])
  });

  it('ignores hidden (dot-prefixed) directories and files', () => {
    touch('website', 'home', 'variant-a.html')
    mkdirSync(join(fixtureRoot, 'website', '.hidden-dir'), { recursive: true })
    writeFileSync(join(fixtureRoot, 'website', '.hidden-dir', 'variant-x.html'), '<html></html>')
    writeFileSync(join(fixtureRoot, 'website', '.DS_Store'), '')

    const targets = scan(fixtureRoot)
    expect(targets[0].groups.map((g) => g.name)).toEqual(['home'])
  });

  it('ignores non-.html files sitting alongside variant directories', () => {
    touch('website', 'home', 'variant-a.html')
    writeFileSync(join(fixtureRoot, 'website', 'readme.txt'), 'not a variant')

    const targets = scan(fixtureRoot)
    expect(targets[0].groups.map((g) => g.name)).toEqual(['home'])
  });

  it('returns [] when the built directory does not exist yet (no build has run)', () => {
    const missingDir = join(fixtureRoot, 'does-not-exist')
    expect(scan(missingDir)).toEqual([])
  });

  it('returns [] for an existing but empty built directory', () => {
    expect(scan(fixtureRoot)).toEqual([])
  });
});

describe('renderNav — the empty-tree case', () => {
  it('renders the "no targets found" message when scanTargets found nothing', () => {
    const html = renderNav([])
    expect(html).toContain('No design targets found')
    expect(html).toContain('playground/dist/')
    expect(html).toContain('npm run design:build')
    expect(html).toContain('npm run design:nav')
  });

  it('does not render the empty-tree message when at least one target/variant exists', () => {
    touch('website', 'home', 'variant-a.html')
    const targets = scan(fixtureRoot)
    const html = renderNav(targets)
    expect(html).not.toContain('No design targets found')
    expect(html).toContain('./website/home/variant-a.html')
  });
});

describe('renderNav — rendered structure over a scanned fixture tree', () => {
  it('renders nested headings and hrefs for a three-level tree', () => {
    touch('website', 'home', 'variant-a.html')
    const html = renderNav(scan(fixtureRoot))

    expect(html).toContain('<h2 class="font-medium">website</h2>')
    expect(html).toContain('<h3 class="font-medium">home</h3>')
    expect(html).toContain('href="./website/home/variant-a.html"')
    expect(html).toContain('>variant-a<')
  });

  it('renders a deeper heading level for altitude nesting beyond page (h4 for a section level)', () => {
    touch('website', 'home', 'hero', 'variant-a.html')
    const html = renderNav(scan(fixtureRoot))

    expect(html).toContain('<h2 class="font-medium">website</h2>')
    expect(html).toContain('<h3 class="font-medium">home</h3>')
    expect(html).toContain('<h4 class="font-medium">hero</h4>')
    expect(html).toContain('href="./website/home/hero/variant-a.html"')
  });
});
