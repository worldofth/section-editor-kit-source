// Built-output checks for docs-site. The suite rebuilds the site first (the
// built output is the unit under test, and dist/ may be absent or stale), so it
// never judges an old build. This file is extended by gl-3-2, gl-3-3 and Phase 4.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

// docs-site/src/lib/__checks__/built-output.test.ts -> docs-site.
const siteRoot = resolve(import.meta.dirname, '..', '..', '..');
const distDir = join(siteRoot, 'dist');
const SITE_HOST = 'docs.sectioneditorkit.com';

function readDist(relPath: string): string {
  return readFileSync(join(distDir, relPath), 'utf8');
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

/** Header lines of one `_headers` block, found by its column-0 path line. */
function blockLines(headers: string, path: string): string[] {
  const lines = headers.split('\n');
  const start = lines.indexOf(path);
  if (start === -1) throw new Error(`dist/_headers has no ${path} block`);
  const block: string[] = [];
  for (const line of lines.slice(start + 1)) {
    if (!/^[ \t]/.test(line)) break;
    block.push(line);
  }
  return block;
}

function htmlPages(): string[] {
  return walk(distDir).filter((f) => f.endsWith('.html'));
}

/** Count of `<meta>` tags whose `attr` (property or name) equals `value` exactly. */
function metaCount(html: string, attr: 'property' | 'name', value: string): number {
  return (html.match(/<meta\b[^>]*>/g) ?? []).filter((t) => new RegExp(`\\b${attr}="${value}"`).test(t)).length;
}

function metaContent(html: string, attr: 'property' | 'name', value: string): string | undefined {
  const tag = (html.match(/<meta\b[^>]*>/g) ?? []).find((t) => new RegExp(`\\b${attr}="${value}"`).test(t));
  return tag ? /\bcontent="([^"]*)"/.exec(tag)?.[1] : undefined;
}

function linkTags(html: string): string[] {
  return html.match(/<link\b[^>]*>/g) ?? [];
}

beforeAll(() => {
  // execFileSync with an args array and no shell (subprocess-injection-via-args-array);
  // the Sync form is correct in a test setup hook, as in scripts/design-motion.test.ts.
  // stdio is piped so a failed rebuild can report why instead of a bare exit code.
  try {
    execFileSync('npm', ['run', 'build'], {
      cwd: siteRoot,
      env: {
        ...process.env,
        SITE_NOINDEX: 'true',
        SITE_URL: 'https://www.sectioneditorkit.com',
        DOCS_URL: 'https://docs.sectioneditorkit.com',
        // Explicitly empty so the result never depends on the caller's shell: the
        // analytics checks below judge the keyless (inert) build.
        PUBLIC_POSTHOG_KEY: '',
      },
      stdio: 'pipe',
    });
  } catch (error) {
    const e = error as { stderr?: Buffer; stdout?: Buffer; message: string };
    const tail = (b?: Buffer) => (b ? b.toString('utf8').split('\n').slice(-30).join('\n') : '');
    throw new Error(`built-output.test: npm run build failed: ${e.message}\n--- stderr\n${tail(e.stderr)}\n--- stdout\n${tail(e.stdout)}`);
  }
}, 180_000);

describe('dist/_headers', () => {
  it('puts the noindex line first in the /* block when SITE_NOINDEX=true', () => {
    expect(blockLines(readDist('_headers'), '/*')[0]).toBe('  X-Robots-Tag: noindex');
  });

  it('carries the five security headers with their exact values', () => {
    const block = blockLines(readDist('_headers'), '/*');
    for (const line of [
      '  X-Content-Type-Options: nosniff',
      '  Referrer-Policy: strict-origin-when-cross-origin',
      '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
      '  X-Frame-Options: DENY',
      "  Content-Security-Policy: frame-ancestors 'none'",
    ]) {
      expect(block).toContain(line);
    }
  });

  it('caches /_astro/* as immutable', () => {
    expect(blockLines(readDist('_headers'), '/_astro/*')).toContain('  Cache-Control: public, max-age=31536000, immutable');
  });

  it('has exactly one robots header line (header-line form only, so comments never count)', () => {
    expect(readDist('_headers').split('\n').filter((line) => /^\s+X-Robots-Tag:/.test(line))).toHaveLength(1);
  });
});

describe('dist/_redirects', () => {
  // The platform host redirect (go-live follow-up L-1). The redirect itself is host
  // behaviour and is read from the live host after the deploy; this proves the rule ships.
  // No docs page slug changed with the rename (psl-5-1), so there are no slug lines.
  const HOST_RULE = 'https://sek-docs-site.netlify.app/* https://docs.sectioneditorkit.com/:splat 301!';
  const ruleLines = () =>
    readDist('_redirects')
      .split('\n')
      .filter((line) => line.trim() !== '' && !line.startsWith('#'));

  it('carries the platform-host rule, in full, as its first rule line', () => {
    expect(ruleLines()[0]).toBe(HOST_RULE);
  });

  it('carries no other rule line', () => {
    expect(ruleLines()).toEqual([HOST_RULE]);
  });
});

describe('dist/.well-known/security.txt', () => {
  const text = () => readDist('.well-known/security.txt');

  it('has Contact, Policy, Canonical (this site) and Expires lines', () => {
    expect(text()).toMatch(/^Contact: https:\/\/\S+$/m);
    expect(text()).toMatch(/^Policy: https:\/\/\S+$/m);
    expect(text()).toContain(`\nCanonical: https://${SITE_HOST}/.well-known/security.txt\n`);
    expect(text()).toMatch(/^Expires: \S+$/m);
  });

  // Fails only when Expires is missing, malformed or already past. The yearly
  // renewal (RFC 9116 recommends a date under a year ahead) is the operations
  // handbook's job, not this test's: bump Expires in public/.well-known/security.txt
  // in BOTH sites (identical apart from Canonical) and redeploy.
  it('has a well-formed Expires date that has not passed', () => {
    const value = /^Expires: (\S+)$/m.exec(text())?.[1];
    expect(value, 'Expires line').toBeDefined();
    expect(value).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/);
    const ms = Date.parse(value ?? '');
    expect(Number.isNaN(ms)).toBe(false);
    expect(ms).toBeGreaterThan(Date.now());
  });
});

describe('favicons', () => {
  it('emits both PNGs', () => {
    expect(existsSync(join(distDir, 'favicon-32x32.png'))).toBe(true);
    expect(existsSync(join(distDir, 'apple-touch-icon.png'))).toBe(true);
  });

  it('links both icons from every built html file', () => {
    const pages = walk(distDir).filter((f) => f.endsWith('.html'));
    expect(pages.length).toBeGreaterThan(0);
    for (const page of pages) {
      const tags = linkTags(readFileSync(page, 'utf8'));
      const rel = page.slice(distDir.length + 1);
      expect(tags.some((t) => /rel="shortcut icon"/.test(t) && /href="\/favicon-32x32\.png"/.test(t)), `${rel}: 32x32 icon link`).toBe(true);
      expect(tags.some((t) => /rel="apple-touch-icon"/.test(t) && /href="\/apple-touch-icon\.png"/.test(t)), `${rel}: apple-touch-icon link`).toBe(true);
    }
  });
});

describe('placeholder hosts in dist/', () => {
  // Skipped classes (everything else under dist/ is scanned):
  // - images and fonts (.png .jpg .jpeg .webp .avif .gif .ico .woff .woff2 .ttf): binary, no text hosts;
  // - archives (.zip): the starter-kit download, compressed binary;
  // - pagefind's .pf_fragment/.pf_index/.pf_meta: gzip index files derived from the scanned HTML;
  // - pagefind's .pagefind files: gzipped WASM (pagefind_web_bg.*), library code with no site URLs.
  const SKIPPED = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.ico', '.woff', '.woff2', '.ttf', '.zip', '.pf_fragment', '.pf_index', '.pf_meta', '.pagefind']);
  // Built from parts so this file never contains the token it hunts for.
  const TLD = ['inval', 'id'].join('');
  const LOCAL = ['local', 'host'].join('');
  const HOST_RE = new RegExp(`[a-z0-9-]+(?:\\.[a-z0-9-]+)*\\.${TLD}\\b|\\b${LOCAL}\\b`, 'gi');

  function collectHosts(): Set<string> {
    const hosts = new Set<string>();
    for (const file of walk(distDir)) {
      if (SKIPPED.has(extname(file).toLowerCase())) continue;
      for (const match of readFileSync(file, 'utf8').matchAll(HOST_RE)) hosts.add(match[0].toLowerCase());
    }
    return hosts;
  }

  it('finds no placeholder hosts', () => {
    expect([...collectHosts()].sort()).toEqual([]);
  });
});

describe('docs SEO, share image, fonts and footer links (every built page)', () => {
  const DOCS_ORIGIN = `https://${SITE_HOST}`;
  const OG_IMAGE = `${DOCS_ORIGIN}/og/default.png`;
  // Each key is a whole attribute value; counted exactly once so a duplicate
  // (config head entry plus a raw tag in Head.astro, say) fails.
  const ONCE: Array<['property' | 'name', string]> = [
    ['property', 'og:image'],
    ['property', 'og:image:width'],
    ['property', 'og:image:height'],
    ['property', 'og:image:alt'],
    ['name', 'twitter:image'],
    ['property', 'og:site_name'],
    ['property', 'og:locale'],
    ['property', 'og:url'],
    ['property', 'og:title'],
    ['name', 'twitter:card'],
  ];
  const FOOTER_HREFS = [
    'https://www.sectioneditorkit.com/',
    'https://www.sectioneditorkit.com/contact/',
    'https://www.sectioneditorkit.com/privacy/',
  ];
  // The footer links live in the one <nav aria-label="Section Editor Kit sites"> that
  // components/Footer.astro adds. Scoped to it, because Starlight repeats links in the
  // sidebar and the body, and a whole-page search would pass on a copy.
  const stripComments = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '');
  const footerNavs = (html: string) => stripComments(html).match(/<nav aria-label="Section Editor Kit sites"[\s\S]*?<\/nav>/g) ?? [];
  const footerLinks = (html: string) =>
    footerNavs(html).flatMap((nav) =>
      [...nav.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({
        href: /\shref="([^"]*)"/.exec(` ${m[1]}`)?.[1] ?? '',
        text: m[2].replace(/\s+/g, ' ').trim(),
      })),
    );
  // A literal on purpose: importing SOURCE_REPO_URL would make the test mirror the code.
  const SOURCE_URL = 'https://github.com/worldofth/section-editor-kit-source';

  it('walks the expected set of pages (404.html and index.html included)', () => {
    const rels = htmlPages().map((f) => f.slice(distDir.length + 1));
    expect(rels).toContain('404.html');
    expect(rels).toContain('index.html');
    expect(rels.length).toBeGreaterThan(30);
  });

  it('has one canonical on this host, one of each meta tag, the share image and the footer links', () => {
    for (const page of htmlPages()) {
      const html = readFileSync(page, 'utf8');
      const rel = page.slice(distDir.length + 1);
      const canonicals = linkTags(html).filter((t) => /\brel="canonical"/.test(t));
      expect(canonicals, `${rel}: canonical count`).toHaveLength(1);
      expect(/\bhref="([^"]*)"/.exec(canonicals[0])?.[1] ?? '', `${rel}: canonical href`).toMatch(new RegExp(`^${DOCS_ORIGIN}/`));
      for (const [attr, value] of ONCE) {
        expect(metaCount(html, attr, value), `${rel}: ${attr}="${value}" count`).toBe(1);
      }
      expect(metaContent(html, 'property', 'og:image'), `${rel}: og:image`).toBe(OG_IMAGE);
      expect(metaContent(html, 'name', 'twitter:image'), `${rel}: twitter:image`).toBe(OG_IMAGE);
      expect(metaContent(html, 'property', 'og:image:width'), `${rel}: og:image:width`).toBe('1200');
      expect(metaContent(html, 'property', 'og:image:height'), `${rel}: og:image:height`).toBe('630');
      expect(metaContent(html, 'property', 'og:image:alt'), `${rel}: og:image:alt`).toBeTruthy();
      const navHrefs = footerLinks(html).map((a) => a.href);
      for (const href of FOOTER_HREFS) {
        expect(navHrefs.includes(href), `${rel}: footer link ${href}`).toBe(true);
      }
    }
  });

  it('has exactly one footer nav per page, holding one "Source on GitHub" link to the source repo', () => {
    for (const page of htmlPages()) {
      const html = readFileSync(page, 'utf8');
      const rel = page.slice(distDir.length + 1);
      expect(footerNavs(html), `${rel}: footer nav count`).toHaveLength(1);
      const source = footerLinks(html).filter((a) => a.href === SOURCE_URL);
      expect(source, `${rel}: footer source link count`).toHaveLength(1);
      expect(source[0].text, `${rel}: footer source link text`).toBe('Source on GitHub');
    }
  });

  it('inlines a Bitter and a Manrope @font-face on every page, each url() resolving to a woff2 under dist/', () => {
    for (const page of htmlPages()) {
      const html = readFileSync(page, 'utf8');
      const rel = page.slice(distDir.length + 1);
      const faces = html.match(/@font-face\{[^}]*\}/g) ?? [];
      for (const family of ['Bitter-', 'Manrope-']) {
        const own = faces.filter((f) => new RegExp(`font-family:${family}`).test(f));
        expect(own.length, `${rel}: ${family} @font-face count`).toBeGreaterThan(0);
        for (const face of own) {
          const urls = [...face.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]);
          expect(urls.length, `${rel}: ${family} url() count`).toBeGreaterThan(0);
          for (const url of urls) {
            expect(url, `${rel}: ${family} url ext`).toMatch(/\.woff2$/);
            expect(existsSync(join(distDir, url)), `${rel}: ${url} exists in dist/`).toBe(true);
          }
        }
      }
    }
  });
});

describe('docs home title, sitemap, robots.txt and share image file', () => {
  it('gives the home page a non-duplicated title', () => {
    expect(/<title>\s*([^<]*?)\s*<\/title>/.exec(readDist('index.html'))?.[1]).toBe('Documentation - Section Editor Kit');
  });

  it('gives the home page an og:title that matches its title, exactly once', () => {
    const html = readDist('index.html');
    expect(metaCount(html, 'property', 'og:title')).toBe(1);
    expect(metaContent(html, 'property', 'og:title')).toBe('Documentation - Section Editor Kit');
  });

  it('writes an inner page title as "<page> - Section Editor Kit"', () => {
    expect(/<title>\s*([^<]*?)\s*<\/title>/.exec(readDist('getting-started/install/index.html'))?.[1]).toBe('Install - Section Editor Kit');
  });

  it('emits a sitemap index whose URLs are on this host', () => {
    expect(existsSync(join(distDir, 'sitemap-index.xml'))).toBe(true);
    const locs = [...readDist('sitemap-index.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs.length).toBeGreaterThan(0);
    for (const loc of locs) expect(loc.startsWith(`https://${SITE_HOST}/`), loc).toBe(true);
    const urls = [...readDist('sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) expect(url.startsWith(`https://${SITE_HOST}/`), url).toBe(true);
  });

  it('opens robots.txt and names the sitemap', () => {
    const robots = readDist('robots.txt');
    expect(robots).toMatch(/^Allow: \/$/m);
    expect(robots).toContain(`Sitemap: https://${SITE_HOST}/sitemap-index.xml`);
  });

  it('ships the default share image', () => {
    expect(existsSync(join(distDir, 'og', 'default.png'))).toBe(true);
  });
});

describe('the Get Pro page and its link-ins', () => {
  it('builds getting-started/pro with one h1, lists it with the Premium badge right after Download in the sidebar, and links to it from install', () => {
    expect(existsSync(join(distDir, 'getting-started', 'pro', 'index.html'))).toBe(true);
    const pro = readDist('getting-started/pro/index.html');
    expect(pro.match(/<h1\b/g) ?? []).toHaveLength(1);

    // Judge the sidebar alone: the Download page's own body now links to Get Pro too,
    // so a whole-page search would pass with the sidebar entry removed.
    const download = readDist('getting-started/download/index.html');
    const sidebar = /<nav class="sidebar[^>]*aria-label="Main">[\s\S]*?<\/nav>/.exec(download)?.[0] ?? '';
    expect(sidebar, 'sidebar nav').not.toBe('');
    const downloadAt = sidebar.indexOf('href="/getting-started/download/"');
    const proAt = sidebar.indexOf('href="/getting-started/pro/"');
    const installAt = sidebar.indexOf('href="/getting-started/install/"');
    expect(downloadAt, 'sidebar Download link').toBeGreaterThan(-1);
    expect(proAt, 'sidebar Get Pro link').toBeGreaterThan(-1);
    expect(installAt, 'sidebar Install link').toBeGreaterThan(-1);
    // Adjacency: Download, then Get Pro, then Install, with no other sidebar link between
    // Download and Get Pro.
    expect(downloadAt, 'Download comes before Get Pro').toBeLessThan(proAt);
    expect(proAt, 'Get Pro comes before Install').toBeLessThan(installAt);
    expect(sidebar.slice(downloadAt, proAt).match(/href="/g) ?? [], 'links from Download up to Get Pro').toHaveLength(1);

    // The badge: Starlight renders an entry's `badge` as <span class="sl-badge …">text</span>
    // inside that entry's <a> (SidebarSublist.astro, user-components/Badge.astro).
    const proLink = /<a href="\/getting-started\/pro\/"[^>]*>([\s\S]*?)<\/a>/.exec(sidebar)?.[1] ?? '';
    expect(proLink, 'sidebar Get Pro link element').not.toBe('');
    expect(proLink, 'Get Pro carries the Premium badge').toMatch(/<span class="sl-badge\b[^"]*"[^>]*>Premium<\/span>/);

    // The install page's body alone: its sidebar and prev/next links point at Get Pro too.
    const install = readDist('getting-started/install/index.html');
    const body = /class="sl-markdown-content">([\s\S]*?)<\/div><footer/.exec(install)?.[1] ?? '';
    expect(body, 'install page body').not.toBe('');
    expect(body).toContain('<a href="/getting-started/pro/">premium</a>');
  });
});

describe('the analytics mount (keyless build)', () => {
  const stripComments = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '');
  const headOf = (html: string) => /<head\b[^>]*>([\s\S]*?)<\/head>/.exec(stripComments(html))?.[1] ?? '';
  /** Inline and external script tags: attribute string and body. */
  const scriptsOf = (html: string) =>
    [...stripComments(html).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].map((m) => ({ attrs: m[1], body: m[2] }));
  // The mount's built form (read from a built page): an inline module script that
  // calls initAnalytics with { pluginHost, pluginSource }. Both property names
  // survive minification because they are object keys at the call site.
  const isMount = (s: { attrs: string; body: string }) =>
    /\btype="module"/.test(s.attrs) && !/\bsrc=/.test(s.attrs) && /pluginHost:/.test(s.body) && /pluginSource:/.test(s.body);

  it('carries exactly one mount module script on every built page (404 included)', () => {
    for (const page of htmlPages()) {
      const rel = page.slice(distDir.length + 1);
      const mounts = scriptsOf(readFileSync(page, 'utf8')).filter(isMount);
      expect(mounts, `${rel}: mount script count`).toHaveLength(1);
    }
  });

  it('stays inert without a key: no script file or inline script body names posthog, array.js or outbound_plugin_click', () => {
    const INERT_RE = /posthog|array\.js|outbound_plugin_click/i;
    for (const file of walk(distDir).filter((f) => f.endsWith('.js'))) {
      expect(INERT_RE.test(readFileSync(file, 'utf8')), `${file.slice(distDir.length + 1)}: keyless .js`).toBe(false);
    }
    for (const page of htmlPages()) {
      const rel = page.slice(distDir.length + 1);
      for (const script of scriptsOf(readFileSync(page, 'utf8'))) {
        if (/application\/ld\+json/.test(script.attrs)) continue;
        expect(INERT_RE.test(script.body), `${rel}: keyless inline script`).toBe(false);
      }
    }
  });

  it('keeps both Font outputs inside the head and no div in it', () => {
    for (const page of htmlPages()) {
      const rel = page.slice(distDir.length + 1);
      const head = headOf(readFileSync(page, 'utf8'));
      expect(head, `${rel}: head element`).not.toBe('');
      const faces = head.match(/@font-face\{[^}]*\}/g) ?? [];
      for (const family of ['Bitter-', 'Manrope-']) {
        expect(faces.filter((f) => new RegExp(`font-family:${family}`).test(f)).length, `${rel}: ${family} @font-face in head`).toBeGreaterThan(0);
      }
      const preloads = linkTags(head).filter((t) => /\brel="preload"/.test(t) && /\bas="font"/.test(t) && /\.woff2"/.test(t));
      expect(preloads.length, `${rel}: woff2 preload links in head`).toBeGreaterThanOrEqual(2);
      expect(/<div\b/.test(head), `${rel}: <div inside head`).toBe(false);
    }
  });
});
