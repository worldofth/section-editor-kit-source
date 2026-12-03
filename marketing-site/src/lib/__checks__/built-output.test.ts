// Built-output checks for marketing-site. The suite rebuilds the site first (the
// built output is the unit under test, and dist/ may be absent or stale), so it
// never judges an old build. This file is extended by gl-3-2, gl-3-3 and Phase 4
// (gl-4-1: product-state copy, plugin links, analytics inertness; gl-4-2: the
// contact form, the success page, the sitemap, no mailto, the privacy notice).
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

// marketing-site/src/lib/__checks__/built-output.test.ts -> marketing-site.
const siteRoot = resolve(import.meta.dirname, '..', '..', '..');
const distDir = join(siteRoot, 'dist');
const SITE_HOST = 'www.sectioneditorkit.com';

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
        // The keyless build, set explicitly so the result never depends on the
        // caller's shell (an exported key would bundle the analytics code).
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
  const HOST_RULE = 'https://sek-marketing-site.netlify.app/* https://www.sectioneditorkit.com/:splat 301!';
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

describe('every built page links the source repository from the footer', () => {
  // The expected URL is a literal on purpose: importing sourceRepoUrl would mirror the code.
  const SOURCE_URL = 'https://github.com/worldofth/section-editor-kit-source';
  const pageFiles = () => walk(distDir).filter((f) => f.endsWith('.html'));
  const relOf = (file: string) => file.slice(distDir.length + 1).replace(/\\/g, '/');
  const stripComments = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '');
  const footerOf = (html: string) => stripComments(html).match(/<footer\b[\s\S]*?<\/footer>/g) ?? [];

  it('has exactly one footer element per page', () => {
    for (const file of pageFiles()) {
      expect(footerOf(readFileSync(file, 'utf8')), relOf(file)).toHaveLength(1);
    }
  });

  it('has one anchor in the footer whose href is the source repo URL and whose text is "Source on GitHub"', () => {
    for (const file of pageFiles()) {
      const footer = footerOf(readFileSync(file, 'utf8'))[0] ?? '';
      const anchors = [...footer.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].filter(
        (m) => /\shref="([^"]*)"/.exec(` ${m[1]}`)?.[1] === SOURCE_URL,
      );
      expect(anchors, `${relOf(file)}: footer source link count`).toHaveLength(1);
      expect(anchors[0][2].replace(/\s+/g, ' ').trim(), `${relOf(file)}: footer source link text`).toBe('Source on GitHub');
    }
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
      expect(tags.some((t) => /rel="icon"/.test(t) && /href="\/favicon-32x32\.png"/.test(t)), `${rel}: 32x32 icon link`).toBe(true);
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

  it('finds no placeholder host anywhere in dist/ (gl-4-2 removed the contact-email host, the last one)', () => {
    expect([...collectHosts()].sort()).toEqual([]);
  });
});

// gl-4-1: the product state is GitHub-sourced and Pro is "coming soon". The
// expected URL is written out as a literal on purpose: importing
// pluginDownloadUrl would make these tests mirror the code instead of checking it.
describe('product state in the built pages (PLUGIN_SOURCE github, PRO_AVAILABLE false)', () => {
  const PLUGIN_URL = 'https://github.com/worldofth/section-editor-kit/releases/latest/download/section-editor-kit.zip';
  // Written as a literal for the same reason as PLUGIN_URL: importing sourceRepoUrl would mirror the code.
  const SOURCE_REPO_URL = 'https://github.com/worldofth/section-editor-kit-source';
  const pageFiles = () => walk(distDir).filter((f) => f.endsWith('.html'));
  const relOf = (file: string) => file.slice(distDir.length + 1).replace(/\\/g, '/');
  const stripComments = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '');
  /** Markup without comments, scripts and styles: what a reader (or a crawler) sees. */
  const visibleMarkup = (html: string) =>
    stripComments(html).replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/<style\b[\s\S]*?<\/style>/g, '');
  const textOf = (html: string) => html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  /** Anchors whose href points at the plugin's download door (any source or placeholder). */
  const pluginAnchors = (html: string) =>
    [...stripComments(html).matchAll(/<a\b[^>]*\shref="([^"]*)"[^>]*>/g)]
      .map((m) => m[1])
      .filter((href) => /github\.com|wordpress\.org|wordpress-org|section-editor-kit|freemium/i.test(href))
      // The footer's "Source on GitHub" link points at the source repo, not the plugin
      // download. Excluded by whole-href equality, so a link to the plugin repo
      // (section-editor-kit, no -source) or any other lookalike still has to be the asset URL.
      .filter((href) => href !== SOURCE_REPO_URL);

  it('carries no outbound_wporg_click and no data-wporg-host on any page', () => {
    for (const file of pageFiles()) {
      const html = readFileSync(file, 'utf8');
      expect(html.includes('outbound_wporg_click'), `${relOf(file)}: outbound_wporg_click`).toBe(false);
      expect(html.includes('data-wporg-host'), `${relOf(file)}: data-wporg-host`).toBe(false);
    }
  });

  it('carries the plugin host and source config on every page', () => {
    for (const file of pageFiles()) {
      expect(readFileSync(file, 'utf8'), relOf(file)).toMatch(
        /<div id="sek-analytics-config" data-plugin-host="github\.com" data-plugin-source="github" hidden/,
      );
    }
  });

  it('never says the kit installs the plugin (visible text and attributes, comments aside)', () => {
    for (const file of pageFiles()) {
      expect(visibleMarkup(readFileSync(file, 'utf8')), relOf(file)).not.toMatch(/installs (the plugin|SEK)/i);
    }
  });

  it('points every plugin download link at the GitHub release asset, and drops none', () => {
    // Lower bounds are the counts at gl-4-1: /compare/ has the two "Free plugin"
    // buttons plus the footer link, /starter-kit/ the hero link plus the "Just want
    // the plugin?" link, /terms/ the licence paragraph's link.
    const minimum: Record<string, number> = { 'compare/index.html': 3, 'starter-kit/index.html': 2, 'terms/index.html': 1 };
    let total = 0;
    for (const file of pageFiles()) {
      const hrefs = pluginAnchors(readFileSync(file, 'utf8'));
      for (const href of hrefs) expect(href, `${relOf(file)}: plugin link`).toBe(PLUGIN_URL);
      total += hrefs.length;
      expect(hrefs.length, `${relOf(file)}: plugin link count`).toBeGreaterThanOrEqual(minimum[relOf(file)] ?? 0);
    }
    expect(total).toBeGreaterThanOrEqual(6);
  });

  describe('/compare/ matrix', () => {
    const html = () => stripComments(readDist('compare/index.html'));
    // A tier header cell: label, the action (button or label), and the caption.
    const cells = (tier: string) =>
      [...html().matchAll(new RegExp(`<div[^>]*data-tier-cell="${tier}"[^>]*>\\s*<p[^>]*>[^<]*</p>\\s*<div[^>]*>[\\s\\S]*?</div>\\s*<p[^>]*>[^<]*</p>\\s*</div>`, 'g'))].map((m) => m[0]);
    const actionOf = (cell: string) => /<\/p>\s*<div[^>]*>([\s\S]*?)<\/div>/.exec(cell)?.[1] ?? '';

    it('shows "Coming soon" twice in the paid column, as non-link elements', () => {
      const paid = cells('paid');
      expect(paid, 'paid header cells (top and bottom)').toHaveLength(2);
      for (const cell of paid) {
        const action = actionOf(cell);
        expect(textOf(action), 'paid action text').toBe('Coming soon');
        expect(action, 'paid action element').toMatch(/^\s*<span\b/);
        expect(cell, 'paid cell has no anchor').not.toMatch(/<a\b/);
        expect(cell, 'paid cell has no href').not.toMatch(/\shref=/);
        expect(cell, 'paid cell has no role').not.toMatch(/\srole=/);
      }
    });

    it('keeps both "Free plugin" buttons on the GitHub asset', () => {
      const free = cells('free');
      expect(free, 'free header cells (top and bottom)').toHaveLength(2);
      for (const cell of free) {
        expect(actionOf(cell), 'free action').toMatch(new RegExp(`^\\s*<a [^>]*href="${PLUGIN_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>Free plugin</a>\\s*$`));
      }
    });

    it('has no checkout link anywhere on the page', () => {
      expect(html()).not.toMatch(/freemium/i);
    });

    // phase-4-review M1: the free plugin enables global sections only when Pro is active
    // (MetaBox.php), so no Free-checked row may name them; they have one paid-only row.
    // A feature row is three sibling cells: a text-only label, the Free cell and the Paid
    // cell, where a check is the Icon element's <svg> and an absent tier is a dash.
    const featureRows = () =>
      [...html().matchAll(/<div\b[^>]*>([^<]+)<\/div>\s*<div\b[^>]*>((?:\s*<svg\b[\s\S]*?<\/svg>\s*)|[^<]*)<\/div>\s*<div\b[^>]*>((?:\s*<svg\b[\s\S]*?<\/svg>\s*)|[^<]*)<\/div>/g)]
        .map((m) => ({ label: m[1].trim(), free: /<svg\b/.test(m[2]), paid: /<svg\b/.test(m[3]) }));

    it('names global sections in no Free-checked row, and in exactly one paid-only row', () => {
      const rows = featureRows();
      expect(rows.length, 'feature rows parsed').toBeGreaterThanOrEqual(14);
      for (const row of rows.filter((r) => r.free)) expect(row.label, 'Free-checked row').not.toMatch(/global/i);
      const global = rows.filter((r) => /global sections/i.test(r.label));
      expect(global, 'global sections rows').toHaveLength(1);
      expect(global[0], 'global sections row').toMatchObject({ free: false, paid: true });
    });

    // gl-7.5-1: the paid group names what Pro adds. Mass Migration and Section Usage are
    // Pro admin pages (AdminPages.php registerMenu()), so each is exactly one paid-only row.
    it('has exactly one Mass Migration row, paid-only', () => {
      const rows = featureRows().filter((r) => /mass migration/i.test(r.label));
      expect(rows, 'Mass Migration rows').toHaveLength(1);
      expect(rows[0], 'Mass Migration row').toMatchObject({ free: false, paid: true });
    });

    it('has exactly one Section Usage row, paid-only', () => {
      const rows = featureRows().filter((r) => /section usage/i.test(r.label));
      expect(rows, 'Section Usage rows').toHaveLength(1);
      expect(rows[0], 'Section Usage row').toMatchObject({ free: false, paid: true });
    });

    // The plugin does nothing for teams, multi-site or scale. The ban covers the whole
    // visible page: the header, footer and hero carry none of these words today.
    // gl-7.55-1 (M2) adds the antonyms of the removed axis, "solo" and "first project":
    // the free card's old title framed Free as for one person, which made Pro read as for
    // more. A word ban cannot see framing by contrast (lesson
    // remove-a-framing-sweep-its-counterpart), so this pins only the line that did; the
    // paired lines are shown to the maker at the copy gate.
    it('frames Pro as none of teams, multi-site or scale, and Free as neither solo nor a first project', () => {
      const text = textOf(html().replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/<style\b[\s\S]*?<\/style>/g, ''));
      expect(text, 'page text').not.toMatch(/\bteams?\b|\bmulti-?site\b|\bscale\b|\bsolo\b|\bfirst project\b/i);
    });

    // gl-7.55-1 (M1): at phone width the old panel (grid-cols-[1fr_9rem_9rem], no narrow
    // variant) pushed the Paid column past overflow-hidden. A class-level check stands in
    // for a browser here; the geometry (every paid cell inside the panel at 390 and 320 px)
    // is the evaluator's agent-browser measurement. It asserts what the fix relies on: the
    // panel's unprefixed template has a shrinkable label track and narrow tier tracks, and
    // the 9rem desktop template only applies from sm.
    it('narrows the matrix panel grid below sm and keeps the 9rem desktop template from sm', () => {
      const panel = /<div class="([^"]*\bgrid\b[^"]*\boverflow-hidden\b[^"]*)"/.exec(html())?.[1] ?? '';
      const classes = panel.split(/\s+/);
      const base = classes.find((c) => c.startsWith('grid-cols-['));
      expect(base, 'unprefixed grid template').toBeDefined();
      const tracks = (base ?? '').slice('grid-cols-['.length, -1).split('_');
      expect(tracks[0], 'label track can shrink').toBe('minmax(0,1fr)');
      for (const t of tracks.slice(1)) {
        expect(t, 'tier track').toMatch(/^\d+(\.\d+)?rem$/);
        expect(parseFloat(t), 'tier track is narrow (at most 6rem)').toBeLessThanOrEqual(6);
      }
      expect(classes, 'desktop template from sm').toContain('sm:grid-cols-[1fr_9rem_9rem]');
    });
  });
});

// gl-4-2: the contact form. The assertions are scoped to the <form> element (not the
// page), because the header, footer and privacy link elsewhere on the page can carry
// the same words. Attributes are read from the element's own tag, so a mutant that
// moves an attribute to a neighbouring element fails the assertion for it.
describe('/contact/ (Netlify Forms)', () => {
  const stripComments = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '');
  const tagAttrs = (tag: string): Record<string, string> => {
    const attrs: Record<string, string> = {};
    for (const m of tag.matchAll(/\s([a-zA-Z][\w:-]*)(?:="([^"]*)")?/g)) attrs[m[1]] = m[2] ?? '';
    return attrs;
  };
  const formHtml = () => {
    const m = /<form\b[\s\S]*?<\/form>/.exec(stripComments(readDist('contact/index.html')));
    expect(m, 'a <form> in dist/contact/index.html').not.toBeNull();
    return m?.[0] ?? '';
  };
  const openTag = (html: string) => /^<form\b[^>]*>/.exec(html)?.[0] ?? '';
  const controls = (html: string, tag: string) => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'g'))].map((m) => tagAttrs(m[0]));
  const named = (html: string, tag: string, name: string) => controls(html, tag).find((a) => a.name === name);

  it('has exactly one form, named contact, posting to /contact/thanks/ with Netlify detection and the bot-field honeypot', () => {
    expect((stripComments(readDist('contact/index.html')).match(/<form\b/g) ?? []).length).toBe(1);
    const attrs = tagAttrs(openTag(formHtml()));
    expect(attrs.name, 'form name').toBe('contact');
    expect(attrs.method, 'form method').toBe('POST');
    expect(attrs.action, 'form action').toBe('/contact/thanks/');
    expect(attrs['data-netlify'], 'data-netlify').toBe('true');
    expect(attrs['netlify-honeypot'], 'netlify-honeypot').toBe('bot-field');
  });

  it('carries the hidden form-name and subject inputs', () => {
    const html = formHtml();
    expect(named(html, 'input', 'form-name'), 'form-name input').toMatchObject({ type: 'hidden', value: 'contact' });
    expect(named(html, 'input', 'subject'), 'subject input').toMatchObject({ type: 'hidden', value: 'SEK contact (%{submissionId})' });
  });

  it('has the name, email and message fields, each required, each with a visible label tied by for/id', () => {
    const html = formHtml();
    const name = named(html, 'input', 'name');
    const email = named(html, 'input', 'email');
    const message = named(html, 'textarea', 'message');
    expect(name, 'name input').toMatchObject({ type: 'text', maxlength: '200', autocomplete: 'name' });
    expect(name, 'name required').toHaveProperty('required');
    expect(email, 'email input').toMatchObject({ type: 'email', autocomplete: 'email' });
    expect(email, 'email required').toHaveProperty('required');
    expect(message, 'message textarea').toMatchObject({ maxlength: '5000' });
    expect(message, 'message required').toHaveProperty('required');
    for (const control of [name, email, message]) {
      const id = control?.id ?? '';
      expect(id, 'control id').not.toBe('');
      expect(html, `label for="${id}"`).toMatch(new RegExp(`<label\\b[^>]*\\sfor="${id}"[^>]*>[^<]*\\S[^<]*</label>`));
    }
  });

  it('has the bot-field honeypot with tabindex -1 and autocomplete off, inside an aria-hidden wrapper', () => {
    const html = formHtml();
    const honeypot = named(html, 'input', 'bot-field');
    expect(honeypot, 'bot-field input').toMatchObject({ type: 'text', tabindex: '-1', autocomplete: 'off' });
    const wrapped = /<div\b[^>]*\saria-hidden="true"[^>]*>(?:(?!<\/div>)[\s\S])*?name="bot-field"/.test(html);
    expect(wrapped, 'bot-field sits inside an aria-hidden="true" div').toBe(true);
    expect(honeypot?.id, 'honeypot id').toBeTruthy();
    expect(html, 'honeypot label').toMatch(new RegExp(`<label\\b[^>]*\\sfor="${honeypot?.id}"`));
  });

  it('has a submit button and a link to /privacy/ inside the form, and no reCAPTCHA or file upload', () => {
    const html = formHtml();
    expect(controls(html, 'button').some((a) => a.type === 'submit'), 'submit button').toBe(true);
    expect(html, 'privacy link in the form').toMatch(/<a\b[^>]*\shref="\/privacy\/"/);
    expect(html).not.toMatch(/g-recaptcha|data-netlify-recaptcha|type="file"/i);
  });
});

describe('/contact/thanks/ and the sitemap', () => {
  it('is noindex', () => {
    expect(readDist('contact/thanks/index.html')).toMatch(/<meta name="robots" content="noindex"/);
  });

  it('keeps /contact/ in the sitemap and leaves /contact/thanks/ out', () => {
    const sitemap = readDist('sitemap-0.xml');
    expect(sitemap).toContain(`https://${SITE_HOST}/contact/</loc>`);
    expect(sitemap).not.toContain('/contact/thanks/');
  });

  it('lets /contact/ itself be indexed', () => {
    expect(readDist('contact/index.html')).not.toMatch(/<meta name="robots" content="noindex"/);
  });
});

describe('no email address is published (spec D12)', () => {
  it('has no mailto: in any built .html file', () => {
    const offenders = walk(distDir)
      .filter((f) => f.endsWith('.html'))
      .filter((f) => /mailto:/i.test(readFileSync(f, 'utf8')))
      .map((f) => f.slice(distDir.length + 1));
    expect(offenders).toEqual([]);
  });
});

describe('/privacy/ states the launch configuration', () => {
  const text = () => readDist('privacy/index.html').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');

  it('no longer describes a Cloudflare cookie', () => {
    expect(text()).not.toMatch(/__cf_bm/);
    expect(text()).not.toMatch(/Cloudflare sits in front/i);
  });

  // Scoped to the h2 section each claim belongs to, because the processor names recur
  // elsewhere on the page (transfers, rights) and a whole-page search passes on a copy.
  const sectionText = (heading: string) => {
    const html = readDist('privacy/index.html').replace(/<!--[\s\S]*?-->/g, '');
    const start = html.indexOf(`>${heading}</h2>`);
    expect(start, `h2 "${heading}"`).toBeGreaterThan(-1);
    const rest = html.slice(start + heading.length);
    const end = rest.indexOf('<h2');
    return rest.slice(0, end === -1 ? undefined : end).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  };

  it('names Netlify, Akismet and Fastmail in the contact-form section and states the 180-day deletion for both stores', () => {
    const form = sectionText('The contact form');
    expect(form, 'Netlify stores and screens with Akismet').toMatch(/Netlify stores each submission, and screens every submission for spam with Akismet/);
    expect(form, 'Fastmail hosts the mailbox').toMatch(/mailbox, which is hosted by Fastmail/);
    expect(form, 'Netlify submissions deleted after 180 days').toMatch(/deleted from Netlify after 180 days/);
    expect(form, 'mailbox mail deleted after 180 days').toMatch(/deleted from the mailbox after 180 days/);
  });

  it('names PostHog Cloud EU, cookieless, and the 1-year retention in the analytics section', () => {
    const analytics = sectionText('Analytics, without cookies');
    expect(analytics).toContain('PostHog');
    expect(analytics).toContain('Frankfurt');
    expect(analytics).toMatch(/cookieless mode/);
    expect(analytics).toMatch(/keeps events for 1 year/);
  });

  // phase-4-review H1: docs-site mounts the same click listener (PLUGIN_HOST github.com),
  // so the GitHub-click sentence covers both sites; only the starter-kit download
  // (`kit_download`, a /downloads/ href) is marketing-only.
  it('scopes the GitHub-link click event to both sites and the starter-kit download to the marketing site', () => {
    const analytics = sectionText('Analytics, without cookies');
    expect(analytics, 'GitHub click on both sites').toContain('On both sites, an event records a click on a link to GitHub, where the plugin is downloaded;');
    expect(analytics, 'kit download on the marketing site').toContain('on the marketing site, an event also records a click on the starter-kit download.');
    expect(analytics, 'no marketing-only GitHub click').not.toMatch(/marketing site[^.]*link to GitHub/);
  });

  // gl-8-3a: the gl-8-3 trace rows 22, 28, 36 and 16.
  it('states the corrected log retention, spam-screened mail, UK transfer basis and event properties', () => {
    const hosting = sectionText('Hosting and logs');
    expect(hosting, 'row 22: security and abuse log retention').toMatch(/security and abuse logs kept online for 365 days/);
    expect(hosting, 'row 22: the old 90-day security-log figure is gone').not.toContain('security logs kept online for up to 90 days');

    const form = sectionText('The contact form');
    expect(form, 'row 28: only submissions that pass spam screening are emailed').toMatch(/emails each submission that passes its spam screening/);
    expect(form, 'row 28: spam-flagged submissions are kept in Netlify and covered by the 180-day deletion').toMatch(/flags as spam in its own store, where the 180-day deletion also applies/);
    expect(form, 'row 28: the bare every-submission claim is gone').not.toContain("Netlify emails each submission to the site's mailbox");

    const transfers = sectionText('Transfers outside the UK');
    expect(transfers, 'row 36: the IDTA is named').toMatch(/\bIDTA\b/);
    expect(transfers, 'row 36: the Data Privacy Framework is named').toMatch(/Data Privacy Framework as the basis/);
    expect(transfers, 'row 36: no UK Extension').not.toContain('UK Extension');

    const analytics = sectionText('Analytics, without cookies');
    expect(analytics, 'row 16: time zone').toMatch(/your time zone/);
    expect(analytics, 'row 16: window size').toMatch(/size of your browser window/);
    expect(analytics, 'row 16: page-view ID made in browser memory').toMatch(/three identifiers: a page-view ID that your browser makes up in memory;/);
    expect(analytics, 'row 16: device ID derived on PostHog servers from the hash and changing daily').toMatch(/a device ID that PostHog derives on its own servers from that same hash, so it changes every day;/);
    expect(analytics, 'row 16: session ID assigned on PostHog servers, new after 30 minutes idle and each day').toMatch(/a session ID that PostHog assigns on its servers to visits from that hash, which starts again after 30 minutes without activity and each day\./);
    expect(analytics, 'row 16: none of the identifiers is written to the browser').toMatch(/None of them is written to your browser/);
    expect(analytics, 'row 16: the old unevidenced "adds on its own servers" wording is gone').not.toContain('adds on its own servers');
  });

  // gl-8.5-1: the S1 to S5 additions from the gl-8-3 trace
  it('states the mail carrier, the PostHog transfer basis, the Trash and restore periods, the Fastmail country and the GitHub cookies', () => {
    const cookies = sectionText('Cookies');
    expect(cookies, 'S5: the download link leads to github.com').toContain("Following the plugin's download link takes you to github.com");
    expect(cookies, 'S5: GitHub sets its own cookies under its own privacy statement').toContain("which sets its own cookies under GitHub's own privacy statement.");
    expect(cookies, 'S5: the no-cookie sentence is unchanged').toContain('Neither site sets any cookie.');

    const form = sectionText('The contact form');
    expect(form, 'S1: the notification email goes through Amazon SES, run by Amazon Web Services').toContain('Netlify sends the notification email through Amazon SES, an email service that Amazon Web Services runs.');
    expect(form, 'S1: AWS is a listed sub-processor, SES is not named in the list').toContain('does not list Amazon SES by name');
    expect(form, 'S1: the AWS purposes are the list\'s, not email').toContain('for hosting, compute, storage, and backup');
    expect(form, 'S4: Fastmail Pty Ltd is an Australian company').toContain('Fastmail Pty Ltd is an Australian company.');
    expect(form, 'S3: mail removed by the 180-day deletion is permanently deleted and restorable for about 7 days after that').toContain('Mail that the 180-day deletion removes is permanently deleted, and Fastmail can restore it for about 7 days after that.');
    expect(form, 'S3: mail deleted by hand stays in Trash for 31 days, then is restorable for about 7 days').toContain('Mail deleted by hand goes to the Trash folder, where it stays for 31 days; after that, Fastmail can restore it for about 7 days.');
    expect(form, 'S3: the retired single 7-day sentence is gone').not.toContain('Fastmail can restore deleted mail for about 7 days after deletion.');

    const transfers = sectionText('Transfers outside the UK');
    expect(transfers, 'S2: PostHog takes part in the Data Privacy Framework and its UK extension').toContain("PostHog's data processing agreement says PostHog takes part in the EU-US Data Privacy Framework and its extension to the UK");
    expect(transfers, 'S2: PostHog incorporates the EU standard contractual clauses and the IDTA').toContain('incorporates the EU standard contractual clauses and the IDTA.');
  });
});

// phase-4-review L4: the kit copy says what the kit's own README says. The Sage theme
// (starterkit/) fatals without `composer install`, and the ZIP holds two themes.
describe('the kit copy matches the kit README', () => {
  const textOf = (rel: string) =>
    readDist(rel)
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<script\b[\s\S]*?<\/script>/g, '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ');

  it("names the Sage theme's composer install step in both /starter-kit/ install steps", () => {
    const clauses = textOf('starter-kit/index.html').match(/activate it \(the Sage theme needs composer install first; the README has the steps\)/g) ?? [];
    expect(clauses, 'the hero step 2 and the "Add a kit theme" card').toHaveLength(2);
  });

  it('says on /terms/ that the starter kit is a ZIP of two themes', () => {
    const text = textOf('terms/index.html');
    expect(text).toContain('The starter kit is a ZIP of two WordPress themes.');
    expect(text).not.toMatch(/starter kit is a WordPress theme/i);
  });
});

// gl-4-1: with no PUBLIC_POSTHOG_KEY (the production default until the key is set), Vite
// inlines `undefined` and the minifier drops the whole initAnalytics body, so the built
// scripts carry no PostHog code and no event name. This asserts inertness, not presence.
// Scope: script content only. Prose (the privacy page) names PostHog and must not trip it.
describe('analytics is inert in the keyless build', () => {
  const scriptBodies = (html: string) => [...html.matchAll(/<script\b(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);

  it('has no PostHog code and no outbound event name in any built .js file or inline script', () => {
    const offenders: string[] = [];
    const bad = /posthog|outbound_wporg_click|outbound_plugin_click/i;
    for (const file of walk(distDir)) {
      const rel = file.slice(distDir.length + 1).replace(/\\/g, '/');
      if (file.endsWith('.js') && bad.test(readFileSync(file, 'utf8'))) offenders.push(rel);
      if (file.endsWith('.html')) {
        scriptBodies(readFileSync(file, 'utf8')).forEach((body) => {
          if (bad.test(body)) offenders.push(`${rel} (inline script)`);
        });
      }
    }
    expect(offenders).toEqual([]);
  });
});

// gl-3-2: marketing checklist gaps, asserted on every built .html file (404.html
// included, which is not an index.html).
describe('every built page', () => {
  const pageFiles = () => walk(distDir).filter((f) => f.endsWith('.html'));
  const relOf = (file: string) => file.slice(distDir.length + 1);
  // Counts elements, not prose: page source comments such as "carries the page's
  // one <h1>" are emitted as HTML comments, so they are stripped first.
  const count = (html: string, re: RegExp) => (html.replace(/<!--[\s\S]*?-->/g, '').match(re) ?? []).length;
  // Page URL ('/', '/starter-kit/') for an emitted file.
  const routeOf = (file: string) => {
    const rel = relOf(file).replace(/\\/g, '/');
    if (rel === '404.html') return '/404.html';
    return rel === 'index.html' ? '/' : `/${rel.replace(/index\.html$/, '')}`;
  };

  function ldBlocks(html: string): unknown[] {
    return [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  }

  function typesOf(blocks: unknown[]): Set<string> {
    const types = new Set<string>();
    const visit = (node: unknown) => {
      if (Array.isArray(node)) node.forEach(visit);
      else if (node && typeof node === 'object') {
        const obj = node as Record<string, unknown>;
        if (typeof obj['@type'] === 'string') types.add(obj['@type']);
        Object.values(obj).forEach(visit);
      }
    };
    blocks.forEach(visit);
    return types;
  }

  /** Every JSON-LD node (at any depth) whose `@type` is `type`. */
  function nodesOfType(blocks: unknown[], type: string): Record<string, unknown>[] {
    const nodes: Record<string, unknown>[] = [];
    const visit = (node: unknown) => {
      if (Array.isArray(node)) node.forEach(visit);
      else if (node && typeof node === 'object') {
        const obj = node as Record<string, unknown>;
        if (obj['@type'] === type) nodes.push(obj);
        Object.values(obj).forEach(visit);
      }
    };
    blocks.forEach(visit);
    return nodes;
  }

  function urlStrings(node: unknown, key = ''): { key: string; value: string }[] {
    if (Array.isArray(node)) return node.flatMap((n) => urlStrings(n, key));
    if (node && typeof node === 'object') return Object.entries(node).flatMap(([k, v]) => urlStrings(v, k));
    return typeof node === 'string' && /^https?:\/\//.test(node) && key !== '@context' ? [{ key, value: node }] : [];
  }

  it('finds the expected pages, including 404.html', () => {
    expect(pageFiles().map(relOf).sort()).toContain('404.html');
    // 8 pages at gl-4-1 (home, compare, how-it-works, starter-kit, article, privacy,
    // terms, 404); gl-4-2 adds /contact/ and /contact/thanks/, so the walk must reach 10.
    expect(pageFiles().length).toBeGreaterThanOrEqual(10);
  });

  it('has exactly one h1 and one main#main', () => {
    for (const file of pageFiles()) {
      const html = readFileSync(file, 'utf8');
      expect(count(html, /<h1[\s>]/g), `${relOf(file)}: <h1`).toBe(1);
      expect(count(html, /<main id="main"/g), `${relOf(file)}: <main id="main"`).toBe(1);
    }
  });

  it('starts <body> with a skip link to #main (comments aside, it is the first element)', () => {
    for (const file of pageFiles()) {
      const html = readFileSync(file, 'utf8');
      expect(html, relOf(file)).toMatch(/<body[^>]*>(?:\s|<!--[\s\S]*?-->)*<a href="#main"[^>]*>Skip to content<\/a>/);
    }
  });

  it('carries twitter:card, og:site_name and og:locale', () => {
    for (const file of pageFiles()) {
      const html = readFileSync(file, 'utf8');
      expect(html, relOf(file)).toMatch(/<meta name="twitter:card" content="summary_large_image"/);
      expect(html, relOf(file)).toMatch(/<meta property="og:site_name" content="Section Editor Kit"/);
      expect(html, relOf(file)).toMatch(/<meta property="og:locale" content="en_GB"/);
    }
  });

  it('carries og:image width, height and alt whenever og:image is present', () => {
    let withImage = 0;
    for (const file of pageFiles()) {
      const html = readFileSync(file, 'utf8');
      if (!/<meta property="og:image" /.test(html)) continue;
      withImage += 1;
      expect(html, relOf(file)).toMatch(/<meta property="og:image:width" content="1200"/);
      expect(html, relOf(file)).toMatch(/<meta property="og:image:height" content="630"/);
      expect(html, relOf(file)).toMatch(/<meta property="og:image:alt" content="[^"]+"/);
    }
    expect(withImage).toBeGreaterThan(0);
  });

  it('emits parseable JSON-LD: WebSite + Organization everywhere, SoftwareApplication on / and /starter-kit/ only', () => {
    for (const file of pageFiles()) {
      const html = readFileSync(file, 'utf8');
      const blocks = ldBlocks(html);
      expect(blocks.length, `${relOf(file)}: ld+json blocks`).toBeGreaterThanOrEqual(1);
      const types = typesOf(blocks);
      expect(types.has('WebSite'), `${relOf(file)}: WebSite`).toBe(true);
      expect(types.has('Organization'), `${relOf(file)}: Organization`).toBe(true);
      const wantsApp = ['/', '/starter-kit/'].includes(routeOf(file));
      expect(types.has('SoftwareApplication'), `${relOf(file)}: SoftwareApplication`).toBe(wantsApp);
      const raw = JSON.stringify(blocks);
      // The decided exclusions (no rating, no reviews, no postal or contact details).
      for (const banned of ['aggregateRating', 'review', 'address', 'email', 'telephone']) {
        expect(raw.includes(`"${banned}"`), `${relOf(file)}: ${banned}`).toBe(false);
      }
      for (const { key, value } of urlStrings(blocks)) {
        expect(value.startsWith(`https://${SITE_HOST}/`), `${relOf(file)}: ${key}=${value}`).toBe(true);
      }
    }
  });

  it('prices every SoftwareApplication at "0" GBP (the spec\'s "price 0")', () => {
    let apps = 0;
    for (const file of pageFiles()) {
      for (const app of nodesOfType(ldBlocks(readFileSync(file, 'utf8')), 'SoftwareApplication')) {
        apps += 1;
        const offers = app.offers as Record<string, unknown> | undefined;
        expect(offers?.price, `${relOf(file)}: offers.price`).toBe('0');
        expect(offers?.priceCurrency, `${relOf(file)}: offers.priceCurrency`).toBe('GBP');
      }
    }
    expect(apps).toBeGreaterThan(0);
  });

  it('points every Organization logo at the built apple-touch-icon.png', () => {
    let orgs = 0;
    for (const file of pageFiles()) {
      for (const org of nodesOfType(ldBlocks(readFileSync(file, 'utf8')), 'Organization')) {
        orgs += 1;
        const logo = String(org.logo ?? '');
        expect(logo, `${relOf(file)}: Organization logo`).toBe(`https://${SITE_HOST}/apple-touch-icon.png`);
        const logoPath = new URL(logo).pathname.slice(1);
        expect(existsSync(join(distDir, logoPath)), `${relOf(file)}: dist/${logoPath} exists`).toBe(true);
      }
    }
    expect(orgs).toBeGreaterThan(0);
  });

  it('has no internal href="/..." without a trailing slash', () => {
    // Excluded classes: "/" itself; "#" fragments (not root-relative paths);
    // protocol-relative "//" hosts; paths whose last segment has a file extension
    // (.zip, .svg, .png, .xml, ...), including ones with a ?query or #fragment.
    for (const file of pageFiles()) {
      const html = readFileSync(file, 'utf8');
      for (const [, href] of html.matchAll(/\shref="(\/[^"]*)"/g)) {
        if (href === '/' || href.startsWith('//')) continue;
        const path = href.split(/[?#]/)[0];
        if (/\.[A-Za-z0-9]+$/.test(path.split('/').pop() ?? '')) continue;
        expect(path.endsWith('/'), `${relOf(file)}: href="${href}"`).toBe(true);
      }
    }
  });

  it('marks the current nav item with aria-current="page"', () => {
    const html = readDist('compare/index.html');
    expect(html).toMatch(/<a href="\/compare\/" aria-current="page"/);
    expect(readDist('how-it-works/index.html')).toMatch(/<a href="\/how-it-works\/" aria-current="page"/);
  });
});

describe('dist/404.html', () => {
  it('is noindex and absent from the sitemap', () => {
    expect(readDist('404.html')).toMatch(/<meta name="robots" content="noindex"/);
    const sitemap = readDist('sitemap-0.xml');
    expect(sitemap).not.toMatch(/404/);
    expect(sitemap).toContain(`https://${SITE_HOST}/starter-kit/`);
  });
});

describe('home hero image', () => {
  it('is the one eager, high-priority img', () => {
    const imgs = readDist('index.html').match(/<img\b[^>]*>/g) ?? [];
    const hero = imgs.filter((t) => /alt="The SEK editor/.test(t));
    expect(hero).toHaveLength(1);
    expect(hero[0]).toMatch(/loading="eager"/);
    expect(hero[0]).toMatch(/fetchpriority="high"/);
    expect(imgs.filter((t) => /fetchpriority="high"/.test(t))).toHaveLength(1);
    expect(imgs.filter((t) => /loading="eager"/.test(t))).toHaveLength(1);
  });
});
