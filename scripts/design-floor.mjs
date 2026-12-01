// SEK design-floor wrapper — the flatten-and-invoke floor for the frontend
// quality-floor spec (phase 2). Pins the borrowed "Impeccable" anti-pattern
// detector, drives a real browser (via agent-browser) to inline a rendered
// playground variant's computed styles into `style=""` attributes, and runs
// the detector against that flattened DOM with the Phase-1 design-contract
// as the design-system input.
//
// impeccable pinned to 3.5.0 in package.json (`npm i --save-exact
// impeccable@3.5.0`) — the bare checkout at
// /home/tom/projects/frontend-ai-examples/impeccable/ has NO node_modules and
// must NEVER be imported directly: without its runtime deps (css-select,
// css-tree, domutils, fflate, htmlparser2, marked) the detector silently
// degrades to a 2-rule regex subset (engines/static-html/detect-html.mjs's
// try/catch around the parser imports falls back to detectText). Regression
// detection: scripts/design-floor.test.ts's known-bad-fixture test asserts a
// `low-contrast` (WCAG) finding fires — that rule only exists on the full
// dep-backed engine, so a future dependency change that silently reintroduces
// the degrade path fails that assertion before it reaches any real gate.
//
// Supply-chain note: impeccable@3.5.0 declares `optionalDependencies: {
// puppeteer: "^25.1.0" }`. This wrapper never touches impeccable's own
// browser engine (it only calls the static-html `detectHtml` path — see
// above), so puppeteer's ~10-package subtree (puppeteer, puppeteer-core,
// chromium-bidi, @puppeteer/browsers, devtools-protocol, etc.) is dead
// weight in node_modules, and puppeteer's postinstall otherwise attempts to
// download a Chromium/chrome-headless-shell binary (100s of MB) on every
// `npm install`/`npm ci` — a real risk of hangs/failures in network-
// restricted CI. Root `package.json` sets `"puppeteer": { "skipDownload":
// true }` (a config block puppeteer's own `getConfiguration()` reads via
// lilconfig against package.json's `puppeteer` key) to suppress that
// download unconditionally; verified empirically (fresh reinstall of the
// puppeteer subtree with this config present left `~/.cache/puppeteer`
// absent — no download attempted). The npm packages themselves still
// install (npm has no per-package `--omit=optional` scoping, and a
// project-wide `omit=optional` would also strip genuinely-required
// optionalDependencies like esbuild's/rollup's platform binaries), but the
// network-egress / disk-bloat / CI-hang risk is eliminated.
//
// Drift from generator/detector-api.md (recorded per that file's own
// "trust the live module" instruction): the package's public export map
// (package.json `exports`) only exposes "." and "./browser" — a deep import
// of `impeccable/cli/engine/design-system.mjs` throws
// ERR_PACKAGE_PATH_NOT_EXPORTED. The design-system helpers must be imported
// from the package root, and detect-antipatterns.mjs re-exports
// `parseFrontmatter` under the alias `parseDesignFrontmatter` (see its
// `export { parseFrontmatter as parseDesignFrontmatter, normalizeDesignSystem,
// ... } from './design-system.mjs'`) — so the root-level import name is
// `parseDesignFrontmatter`, not `parseFrontmatter`.
//
// Public contract (single-variant-in -> findings-JSON-out; qfb-2-2 wires this
// as a call, not a rewrite):
//   - CLI:      node scripts/design-floor.mjs <variant-url>
//   - Import:   import { runDesignFloor } from './design-floor.mjs'
//               const findings = await runDesignFloor(variantUrl)
// The wrapper OWNS navigation — pass the variant's direct URL: ffr-1-1's
// Astro build-then-serve model emits the variant's page at
// `playground/dist/<target>/<page>/<variant>.html` and serves it at
// `http://localhost:5173/<target>/<page>/<variant>.html` (the same direct
// route the design route's Phase 3 gate already navigates to). That
// three-segment form is the canonical example, not a hard depth limit — the
// restructure's page-type config can nest a variant at arbitrary altitude
// (e.g. `.../hero/primary-cta/variant-a.html`, per ffr-1-2's unbounded-depth
// nav scan), and this wrapper never parses the URL's path — it hands
// whatever string it is given straight to `agent-browser open`, so deeper
// nesting requires no change here. The wrapper navigates via agent-browser
// itself before flattening. Do NOT pre-navigate a shared
// session and expect the wrapper to reuse it — navigating to the URL the
// caller just navigated to is idempotent and harmless. The wrapper does NOT
// call `agent-browser close`; browser-session lifecycle (open once, close
// after the last variant) stays the caller's responsibility, matching the
// existing Phase 3 gate's per-run session shape.
//
// Subprocess discipline (non-negotiable, lesson
// subprocess-injection-via-args-array), applied uniformly at every
// subprocess call site in this file (all funnelled through runAgentBrowser
// below — open / set viewport / set media / wait / eval):
//   1. execFile only — `import { execFile } from 'node:child_process'` +
//      `promisify`. Never exec, never execSync/execFileSync, never
//      spawn({ shell: true }).
//   2. Args as an array — every value (subcommand, URL, flags, the base64
//      eval payload) is a positional element of the array passed to
//      execFileAsync. Never string-concatenated into a shell command.
//   3. No shell — `execFileAsync` is never given `{ shell: true }`.
//   4. No Sync variants.
// maxBuffer is set to 32 MB on every agent-browser call (not just eval):
// a full flattened variant's outerHTML — every element's resolved computed
// styles inlined — can exceed the 1 MB default well before hitting the eval
// call specifically, and a uniform buffer size keeps the discipline visibly
// uniform across call sites rather than special-cased per subcommand.

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { detectHtml, normalizeDesignSystem, parseDesignFrontmatter } from 'impeccable';

const execFileAsync = promisify(execFile);

const projectRoot = resolve(import.meta.dirname, '..');
const DESIGN_CONTRACT_PATH = resolve(
  projectRoot,
  '.context/frontend/subjects/wp-component-editor/design-contract.md',
);

// 32 MB: a full flattened variant's outerHTML can exceed the 1 MB
// execFile default once every element carries its resolved computed-style
// declarations inline.
const MAX_BUFFER = 32 * 1024 * 1024;

// The full property list the flatten step inlines per element, resolved via
// the real browser's getComputedStyle — chosen to cover every declaration
// the detector's static-html fundamentals rules read (cross-checked against
// cli/engine/rules/checks.mjs at authoring time): color/background family
// (including background-clip for gradient-text), typography, all four
// border sides (width/color/style) plus the border-radius SHORTHAND
// (resolveBorderRadiusPx reads `style.borderRadius`, not the four longhand
// corner properties), padding per side, box/text shadow (dark-glow),
// transition/animation identity, overflow, opacity/display/position.
const FLATTEN_PROPS = [
  'color', 'background-color', 'background-image', 'background',
  'background-clip', '-webkit-background-clip',
  'font-size', 'font-family', 'font-weight', 'font-style',
  'line-height', 'letter-spacing',
  'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
  'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
  'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style',
  'border-radius',
  'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
  'box-shadow', 'text-shadow',
  'transition-property', 'transition-timing-function',
  'animation-name', 'animation-timing-function',
  'overflow', 'overflow-x', 'overflow-y',
  'opacity', 'display', 'position',
];

// Hand-authored flatten script, run in-page via `agent-browser eval`. Walks
// every element, reads its REAL computed style (post-Tailwind, post-cascade,
// no var() left unresolved), and writes the resolved declarations back onto
// the element's inline `style` attribute — this is the mandatory flatten step
// (the A1 premise): the detector's static-html scanner only reads inline
// style / <style> text and explicitly skips any value containing `var(`, so
// a scan of the raw built file (Astro compiles playground.css +
// brand-mapped Tailwind utility classes + var(--sek-*) into an external,
// content-hashed `_astro/<entry>.<hash>.css` bundle linked via a
// root-absolute href) sees almost nothing. Also strips linked stylesheets —
// once every element carries its own fully-resolved inline style, the
// linked sheet is redundant AND its root-absolute `href` (resolved against
// the *served* origin, e.g. `/_astro/<hash>.css`) would otherwise resolve
// nowhere once the flattened HTML is written to a *temp* file on disk,
// outside that origin — the stylesheet does not live there either way.
const FLATTEN_SCRIPT = `(() => {
  const PROPS = ${JSON.stringify(FLATTEN_PROPS)};
  const els = document.querySelectorAll('*');
  for (const el of els) {
    const cs = getComputedStyle(el);
    const decls = [];
    for (const prop of PROPS) {
      const value = cs.getPropertyValue(prop);
      if (value) decls.push(\`\${prop}: \${value}\`);
    }
    if (decls.length) {
      el.setAttribute('style', decls.join('; ') + ';');
    }
  }
  document.querySelectorAll('link[rel="stylesheet"]').forEach((l) => l.remove());
  return document.documentElement.outerHTML;
})()`;

/**
 * Single funnel point for every agent-browser subcommand this wrapper
 * issues — see the subprocess-discipline comment above. `args` is always an
 * array of positional CLI arguments; never a pre-joined string.
 */
async function runAgentBrowser(args) {
  const { stdout } = await execFileAsync('agent-browser', args, { maxBuffer: MAX_BUFFER });
  return stdout;
}

/**
 * Navigates to `variantUrl` and returns the flattened (fully inline-styled,
 * no var(), no external stylesheet) outerHTML of the rendered page.
 */
async function flattenVariant(variantUrl) {
  await runAgentBrowser(['open', variantUrl]);
  await runAgentBrowser(['wait', '--load', 'networkidle']);
  // Matches the Phase 3 gate's determinism envelope (fixed viewport +
  // reduced-motion) so flattened computed values don't drift from what the
  // human-facing visual gate actually sees.
  await runAgentBrowser(['set', 'viewport', '1280', '800']);
  await runAgentBrowser(['set', 'media', 'reduced-motion']);
  const base64Script = Buffer.from(FLATTEN_SCRIPT, 'utf-8').toString('base64');
  const stdout = await runAgentBrowser(['eval', '-b', base64Script]);
  // agent-browser's `eval` prints JSON.stringify(returnValue) + a trailing
  // newline — the flatten script returns the outerHTML string directly (not
  // pre-stringified) so exactly one JSON.parse recovers it.
  return JSON.parse(stdout.trim());
}

/**
 * Builds the detector's designSystem object from the live Phase-1
 * design-contract.md. Read fresh from disk on every call — do not assume
 * its byte contents; the contract is a generated artefact that can change
 * between wrapper invocations.
 */
export async function loadDesignSystem() {
  const contractText = await readFile(DESIGN_CONTRACT_PATH, 'utf-8');
  const frontmatter = parseDesignFrontmatter(contractText);
  return normalizeDesignSystem({ frontmatter, sourcePath: DESIGN_CONTRACT_PATH });
}

/**
 * The wrapper's public contract: one variant URL in, the detector's findings
 * array out (emitted faithfully — every field the engine returns, including
 * `description`/`file` and the always-`0` `line` for static-html findings;
 * no reshaping to a hardcoded subset).
 *
 * Navigates to `variantUrl` itself (see module doc — the wrapper owns
 * navigation), flattens the rendered DOM's real computed styles into inline
 * `style=""` attributes, writes that flattened HTML to a real temp file
 * (detectHtml reads a file path, not an HTML string — it is not a browser,
 * it calls `fs.readFileSync(filePath)` itself), runs the pinned detector
 * against it with the Phase-1 design-contract injected explicitly as
 * `options.designSystem` (never the detector's own walk-up resolver, which
 * only recognises DESIGN.md/Design.md/design.md and would never find
 * design-contract.md), and cleans up the temp file before returning.
 */
export async function runDesignFloor(variantUrl) {
  const flattenedHtml = await flattenVariant(variantUrl);

  const tempDir = await mkdtemp(join(tmpdir(), 'sek-design-floor-'));
  const tempFilePath = join(tempDir, 'flattened.html');
  try {
    await writeFile(tempFilePath, flattenedHtml, 'utf-8');
    const designSystem = await loadDesignSystem();
    return await detectHtml(tempFilePath, { designSystem });
  } finally {
    // Never leave flattened-DOM artefacts in the working tree — the temp
    // file (and its containing mkdtemp directory) live entirely under the
    // OS temp dir, outside the repo, and are removed unconditionally here
    // even if detectHtml threw.
    await rm(tempDir, { recursive: true, force: true });
  }
}

function main() {
  const variantUrl = process.argv[2];
  if (!variantUrl) {
    console.error('Usage: node scripts/design-floor.mjs <variant-url>');
    process.exitCode = 1;
    return;
  }
  runDesignFloor(variantUrl)
    .then((findings) => {
      console.log(JSON.stringify(findings, null, 2));
    })
    .catch((err) => {
      console.error(err);
      process.exitCode = 1;
    });
}

const isMainModule =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (isMainModule) {
  main();
}
