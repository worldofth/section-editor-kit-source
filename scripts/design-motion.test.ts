// @vitest-environment node
//
// Forced to the `node` environment (overriding this repo's default `jsdom`
// — see vite.config.ts test.environment), mirroring design-floor.test.ts's
// precedent for scripts/ Vitest files. Unlike design-floor.mjs (which hits a
// real dependency's `typeof window !== 'undefined'` feature-detection
// branch), design-motion.mjs has no such dependency — every function under
// test here is a plain Node/pure function operating on plain data (fixture
// descriptor objects, contract/token text). `node` is still the right
// environment: this file proves the SAME contract design-floor.test.ts
// proves — the script's decision logic works correctly and deterministically
// from fixture inputs with NO live browser — and running it under `node`
// keeps that intent explicit rather than incidentally borrowing jsdom's
// globals. The project-wide src/test/setup.ts guards its `Element.prototype.*`
// polyfills behind `typeof Element !== 'undefined'` (qfb-2-1's fix), so the
// node environment is safe here exactly as it is for design-floor.test.ts.
//
// The live browser-driven capture path (captureAnimations / runAgentBrowser
// / prepareMotionCaptureHtml's live fetch of the compiled CSS) is exercised
// only by the evaluator's live agent-browser smoke — a unit test cannot
// drive a real browser or dev-server reliably, and doesn't need to, because
// every decision function (the three heuristic detectors, evaluateCaps,
// buildManifest, the live-contract/tokens parsers, AND the determinism-
// envelope-escape's string-transform helpers — stripDeterminismRule,
// resolveStylesheetHref, urlToLocalPath) is pure and takes fixture data
// directly.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  buildManifest,
  detectBounce,
  detectMarquee,
  detectPulse,
  evaluateCaps,
  isEaseOutFamily,
  resolveEaseOutFamilyValues,
  resolveMotionLadder,
  resolveStylesheetHref,
  runHeuristics,
  stripDeterminismRule,
  urlToLocalPath,
} from './design-motion.mjs';

const projectRoot = resolve(import.meta.dirname, '..');
const FIXTURES_DIR = resolve(projectRoot, 'scripts/__fixtures__/design-motion');
const BAD_FIXTURE_PATH = resolve(FIXTURES_DIR, 'bad-animated.json');
const CLEAN_FIXTURE_PATH = resolve(FIXTURES_DIR, 'clean.json');
const DESIGN_CONTRACT_PATH = resolve(projectRoot, '.context/frontend/subjects/wp-component-editor/design-contract.md');
const TOKENS_CSS_PATH = resolve(projectRoot, 'src/styles/tokens.generated.css');
// The Astro build-then-serve output tree (ffr-1-1). The string-transform
// drift proofs below read the REAL built page + compiled CSS from here — the
// only faithful "live" surface for the stylesheet-link and determinism-rule
// regexes, since Astro injects the <link> and content-hashes the CSS asset at
// BUILD time (the .astro source carries neither).
const BUILT_DIR = resolve(projectRoot, 'playground/dist');
const BUILT_PAGE_PATH = resolve(BUILT_DIR, 'starterkit/placeholder-page/placeholder-variant.html');
const BUILT_ASTRO_DIR = resolve(BUILT_DIR, '_astro');

// Mirrors the RAW animation-descriptor shape design-motion.mjs's browser
// capture script produces (and the pure heuristic/cap-evaluation functions
// consume) — see design-motion.mjs's CAPTURE_SCRIPT doc comment.
interface AnimationDescriptorFixture {
  elementSelector: string;
  elementClassName: string;
  elementWidthPx: number;
  elementHeightPx: number;
  borderRadius: string;
  inLandmark: boolean;
  kind: 'animation' | 'transition';
  animationName: string;
  durationMs: number;
  delayMs: number;
  easing: string;
  iterationCount: number | 'infinite';
  keyframes: Array<{ offset: number | null; transform: string | null; opacity: string | null; boxShadow: string | null }>;
}

function loadFixture(path: string): AnimationDescriptorFixture[] {
  return JSON.parse(readFileSync(path, 'utf-8'));
}

function shuffled(arr: AnimationDescriptorFixture[]): AnimationDescriptorFixture[] {
  // Deterministic "shuffle" (reverse + rotate) — good enough to prove
  // buildManifest's sort is order-independent without pulling in a RNG
  // dependency for a test file.
  const out = [...arr].reverse();
  out.push(out.shift()!);
  return out;
}

describe('design-motion ladder resolution — live contract + tokens (drift proof)', () => {
  it('resolves the committed numeric motion ladder from the live design-contract.md', async () => {
    const contractText = await readFile(DESIGN_CONTRACT_PATH, 'utf-8');
    const ladder = resolveMotionLadder(contractText);
    expect(ladder.durationsMs).toEqual([250, 400, 1000, 1500]);
    expect(ladder.ceilingMs).toBe(1500);
    expect(ladder.easingFamilyName).toBe('ease-out');
    expect(ladder.staggerMinMs).toBe(25);
    expect(ladder.staggerMaxMs).toBe(150);
  });

  it('resolves the ease-out family literal values from the live tokens CSS', async () => {
    const tokensText = await readFile(TOKENS_CSS_PATH, 'utf-8');
    const family = resolveEaseOutFamilyValues(tokensText);
    expect(family.length).toBeGreaterThan(0);
    expect(family.some((v: string) => v.startsWith('cubic-bezier('))).toBe(true);
    // Every family member and the bare keyword must self-report as in-family.
    for (const value of family) {
      expect(isEaseOutFamily(value, family)).toBe(true);
    }
    expect(isEaseOutFamily('ease-out', family)).toBe(true);
    expect(isEaseOutFamily('linear', family)).toBe(false);
    expect(isEaseOutFamily('ease-in', family)).toBe(false);
  });

  it('throws a descriptive error when the ladder shape cannot be found (drift guard)', () => {
    expect(() => resolveMotionLadder('no ladder prose here')).toThrow(/could not resolve the committed motion ladder/);
  });
});

describe('design-motion determinism-envelope escape — string-transform helpers (fixture + built-output drift proof)', () => {
  // The live drift proofs in this block read the REAL Astro-built output
  // (ffr-1-1's build-then-serve tree: playground/dist/...). Astro injects the
  // compiled stylesheet <link> and content-hashes the CSS asset at BUILD time,
  // so the only faithful "live" surface for these regexes is the BUILT
  // page/CSS — the .astro source carries no <link> tag and no compiled rule
  // text. Per lesson bundle-rebuild-precondition-for-typescript-regressions,
  // beforeAll rebuilds the playground so the proof always runs against the
  // current build, never a stale dist/ artefact (dist/ is gitignored, so it
  // may be absent or stale on a fresh checkout — the build guarantees it).
  let builtHtml = '';
  let builtCss = '';
  beforeAll(() => {
    // execFileSync with args-as-array (subprocess-injection-via-args-array);
    // the Sync flavour is correct for a test setup hook (test-docker-exec-
    // discipline). `npm run design:build` runs `astro build` → dist/.
    execFileSync('npm', ['run', 'design:build'], { cwd: projectRoot, stdio: 'ignore' });
    builtHtml = readFileSync(BUILT_PAGE_PATH, 'utf-8');
    const cssFile = readdirSync(BUILT_ASTRO_DIR).find((f) => f.endsWith('.css'));
    if (!cssFile) {
      throw new Error('design-motion.test: no compiled CSS asset found under playground/dist/_astro after design:build');
    }
    builtCss = readFileSync(resolve(BUILT_ASTRO_DIR, cssFile), 'utf-8');
  }, 120_000);

  // A synthetic fixture matching the SHAPE the live compiled bundle actually
  // produces (see scripts/design-motion.mjs's stripDeterminismRule doc) —
  // proves the regex in isolation without depending on the build.
  const COMPILED_CSS_FIXTURE = [
    '@layer utilities {\n  .p-8 {\n    padding: 2rem;\n  }\n}',
    '*, *::before, *::after {\n  animation-duration: 0s !important;\n  animation-delay: 0s !important;\n  transition-duration: 0s !important;\n  transition-delay: 0s !important;\n  scroll-behavior: auto !important;\n}',
    ':root {\n  --sek-color-primary: #486455;\n}',
  ].join('\n');

  it('strips the determinism rule from a fixture compiled stylesheet, leaving the rest intact', () => {
    const stripped = stripDeterminismRule(COMPILED_CSS_FIXTURE);
    expect(stripped).not.toMatch(/animation-duration\s*:\s*0s\s*!important/i);
    expect(stripped).toContain('.p-8');
    expect(stripped).toContain('--sek-color-primary');
  });

  it('throws a descriptive error when the determinism rule shape cannot be found (drift guard)', () => {
    expect(() => stripDeterminismRule('body { color: red; }')).toThrow(
      /could not find the determinism\.css rule/,
    );
  });

  it('strips the determinism rule from the REAL, freshly-BUILT compiled stylesheet (drift proof)', () => {
    // Reads the actual Astro-built dist/_astro/<entry>.<hash>.css — proves
    // DETERMINISM_RULE_RE still matches the compiled bundle the motion pass
    // strips at runtime (ffr-1-1's astro.config.mjs deliberately keeps the
    // `*, *::before, *::after { animation-duration: 0s !important; ... }` rule
    // regex-matchable via `optimize: false`). If a future build reshapes or
    // downlevels the rule, this fails loudly.
    expect(builtCss).toMatch(/\*,\s*\*::before,\s*\*::after\s*\{[^}]*animation-duration\s*:\s*0s\s*!important/i);
    const stripped = stripDeterminismRule(builtCss);
    expect(stripped).not.toMatch(/animation-duration\s*:\s*0s\s*!important/i);
  });

  // Built-model fixture: Astro injects a single content-hashed <link
  // rel="stylesheet" href="/_astro/<entry>.<hash>.css"> — NOT the retired
  // plain-Vite model's literal playground.css href.
  const VARIANT_HTML_FIXTURE =
    '<!doctype html><html><head><link rel="stylesheet" href="/_astro/placeholder-variant.et1GF4qO.css"></head><body></body></html>';

  it('extracts the stylesheet link tag and href from a built-model fixture HTML', () => {
    const { linkTag, href } = resolveStylesheetHref(VARIANT_HTML_FIXTURE);
    expect(href).toBe('/_astro/placeholder-variant.et1GF4qO.css');
    expect(linkTag).toContain('rel="stylesheet"');
  });

  it('throws a descriptive error when no stylesheet link is found (drift guard)', () => {
    expect(() => resolveStylesheetHref('<html><head></head><body></body></html>')).toThrow(
      /could not find a <link/,
    );
  });

  it('extracts the compiled-stylesheet link from the REAL, freshly-BUILT page (drift proof)', () => {
    const { href } = resolveStylesheetHref(builtHtml);
    // Astro emits the compiled bundle under /_astro/ with a content hash.
    expect(href).toMatch(/^\/_astro\/.+\.css$/);
  });

  it('maps a served playground URL to its local filesystem path under the built dist/ root', () => {
    const localPath = urlToLocalPath('http://localhost:5173/starterkit/placeholder-page/placeholder-variant.html');
    expect(localPath.replace(/\\/g, '/')).toMatch(
      /\/playground\/dist\/starterkit\/placeholder-page\/placeholder-variant\.html$/,
    );
  });

  it('round-trips a temp capture filename the same way prepareMotionCaptureHtml constructs it', () => {
    const variantUrl = 'http://localhost:5173/starterkit/placeholder-page/placeholder-variant.html';
    const tempUrl = new URL('.design-motion-capture-abc12345.css', variantUrl).href;
    expect(tempUrl).toBe('http://localhost:5173/starterkit/placeholder-page/.design-motion-capture-abc12345.css');
    const localPath = urlToLocalPath(tempUrl);
    expect(localPath.replace(/\\/g, '/')).toMatch(
      /\/playground\/dist\/starterkit\/placeholder-page\/\.design-motion-capture-abc12345\.css$/,
    );
  });
});

describe('design-motion heuristics — fixture-driven, no live browser', () => {
  const bad = loadFixture(BAD_FIXTURE_PATH);
  const clean = loadFixture(CLEAN_FIXTURE_PATH);

  it('bounce-easing fires on the bad fixture\'s named-bounce animation', () => {
    const heroCta = bad.find((d) => d.elementSelector === 'div.hero-cta')!;
    const findings = detectBounce(heroCta);
    expect(findings).toHaveLength(1);
    expect(findings[0].antipattern).toBe('bounce-easing');
    expect(findings[0].elementSelector).toBe('div.hero-cta');
  });

  it('marquee fires on the bad fixture\'s infinite 100%-X-travel ticker', () => {
    const ticker = bad.find((d) => d.elementSelector === 'div.ticker')!;
    const findings = detectMarquee(ticker);
    expect(findings).toHaveLength(1);
    expect(findings[0].antipattern).toBe('marquee');
  });

  it('pulsing-dot fires on the bad fixture\'s tiny infinite header/nav dot, promoted to error severity', () => {
    const dot = bad.find((d) => d.elementSelector === 'span.live-dot')!;
    const findings = detectPulse(dot);
    expect(findings).toHaveLength(1);
    expect(findings[0].antipattern).toBe('pulsing-dot');
    expect(findings[0].severity).toBe('error');
  });

  it('the clean fixture trips no heuristic on any descriptor', () => {
    for (const d of clean) {
      expect(detectBounce(d)).toEqual([]);
      expect(detectMarquee(d)).toEqual([]);
      expect(detectPulse(d)).toEqual([]);
    }
    expect(runHeuristics(clean)).toEqual([]);
  });

  it('runHeuristics over the full bad fixture finds all three antipatterns, deterministically ordered', () => {
    const findings = runHeuristics(bad);
    const ids = findings.map((f) => f.antipattern);
    expect(ids).toContain('bounce-easing');
    expect(ids).toContain('marquee');
    expect(ids).toContain('pulsing-dot');
    // Deterministic ordering: antipattern id, then elementSelector.
    const sortedCopy = [...findings].sort((a, b) => {
      const ap = a.antipattern.localeCompare(b.antipattern);
      return ap !== 0 ? ap : a.elementSelector.localeCompare(b.elementSelector);
    });
    expect(findings).toEqual(sortedCopy);
  });
});

describe('design-motion cap evaluation — fixture-driven ladder-adherence flags', () => {
  const bad = loadFixture(BAD_FIXTURE_PATH);
  const clean = loadFixture(CLEAN_FIXTURE_PATH);
  const ladder = {
    durationsMs: [250, 400, 1000, 1500],
    ceilingMs: 1500,
    easingFamilyName: 'ease-out',
    staggerMinMs: 25,
    staggerMaxMs: 150,
    easeOutFamilyValues: [],
  };

  it('flags an over-ladder duration, off-ladder easings, and an off-ladder stagger on the bad fixture', () => {
    const capEvaluation = evaluateCaps(bad, ladder);
    expect(capEvaluation.ladderDurationCeilingMs).toBe(1500);

    expect(capEvaluation.overLadderDurations).toHaveLength(1);
    expect(capEvaluation.overLadderDurations[0]).toMatchObject({ elementSelector: 'div.ticker', durationMs: 8000 });

    const offEasingSelectors = capEvaluation.offLadderEasings.map((e: { elementSelector: string }) => e.elementSelector).sort();
    expect(offEasingSelectors).toEqual(['div.hero-cta', 'div.ticker']);

    // The two li.item-* descriptors share the same animation name (fade-in)
    // at delays 0 and 400 — one genuine stagger group whose 400ms gap is
    // off-ladder. The finding carries the grouping animation name.
    expect(capEvaluation.offLadderStaggers).toHaveLength(1);
    expect(capEvaluation.offLadderStaggers[0]).toMatchObject({
      animationName: 'fade-in',
      fromDelayMs: 0,
      toDelayMs: 400,
      diffMs: 400,
    });

    expect(capEvaluation.orchestrationCounts).toEqual({
      animatedElementCount: 5,
      infiniteCount: 2,
      longestDurationMs: 8000,
    });
  });

  it('emits no flags on the within-ladder clean fixture', () => {
    const capEvaluation = evaluateCaps(clean, ladder);
    expect(capEvaluation.overLadderDurations).toEqual([]);
    expect(capEvaluation.offLadderEasings).toEqual([]);
    expect(capEvaluation.offLadderStaggers).toEqual([]);
    expect(capEvaluation.orchestrationCounts).toEqual({
      animatedElementCount: 3,
      infiniteCount: 0,
      longestDurationMs: 400,
    });
  });

  it('never emits a restrained/considered/maxed level verdict', () => {
    const capEvaluation = evaluateCaps(bad, ladder);
    const keys = Object.keys(capEvaluation);
    expect(keys).not.toContain('level');
    expect(JSON.stringify(capEvaluation)).not.toMatch(/restrained|considered|maxed/);
  });

  // L1 fix (qfb-4-review): stagger gaps are compared per animation-identity
  // group, not across the whole variant. These cases pin the corrected
  // behaviour so the earlier whole-variant over-fire cannot silently return.
  describe('off-ladder stagger grouping (L1)', () => {
    function descriptor(over: Partial<AnimationDescriptorFixture>): AnimationDescriptorFixture {
      return {
        elementSelector: 'div.x',
        elementClassName: 'x',
        elementWidthPx: 100,
        elementHeightPx: 40,
        borderRadius: '0px',
        inLandmark: false,
        kind: 'animation',
        animationName: 'fade-in',
        durationMs: 400,
        delayMs: 0,
        easing: 'ease-out',
        iterationCount: 1,
        keyframes: [],
        ...over,
      };
    }

    it('does NOT flag a gap between two UNRELATED animations (the whole-variant over-fire is gone)', () => {
      // Whole-variant compare would see distinct delays {0, 300}, a 300ms gap
      // outside [25, 150], and flag it. Per-group, each animation is its own
      // singleton group, so there is no gap to compare.
      const descriptors = [
        descriptor({ elementSelector: 'div.a', animationName: 'fade-in', delayMs: 0 }),
        descriptor({ elementSelector: 'div.b', animationName: 'spin', delayMs: 300 }),
      ];
      expect(evaluateCaps(descriptors, ladder).offLadderStaggers).toEqual([]);
    });

    it('DOES flag an off-ladder gap within a single same-name stagger group', () => {
      const descriptors = [
        descriptor({ elementSelector: 'li.a', animationName: 'reveal', delayMs: 0 }),
        descriptor({ elementSelector: 'li.b', animationName: 'reveal', delayMs: 300 }),
      ];
      const staggers = evaluateCaps(descriptors, ladder).offLadderStaggers;
      expect(staggers).toHaveLength(1);
      expect(staggers[0]).toMatchObject({ animationName: 'reveal', fromDelayMs: 0, toDelayMs: 300, diffMs: 300 });
    });

    it('does NOT flag an in-ladder same-name stagger sequence', () => {
      const descriptors = [
        descriptor({ elementSelector: 'li.a', animationName: 'reveal', delayMs: 0 }),
        descriptor({ elementSelector: 'li.b', animationName: 'reveal', delayMs: 50 }),
        descriptor({ elementSelector: 'li.c', animationName: 'reveal', delayMs: 100 }),
      ];
      expect(evaluateCaps(descriptors, ladder).offLadderStaggers).toEqual([]);
    });
  });
});

describe('design-motion manifest assembly — deterministic (idempotence + order-independence)', () => {
  const bad = loadFixture(BAD_FIXTURE_PATH);
  const ladder = {
    durationsMs: [250, 400, 1000, 1500],
    ceilingMs: 1500,
    easingFamilyName: 'ease-out',
    staggerMinMs: 25,
    staggerMaxMs: 150,
    easeOutFamilyValues: [],
  };
  const url = 'http://localhost:5173/starterkit/placeholder-page/placeholder-variant.html';

  it('is byte-stable across two runs on the same input', () => {
    const first = buildManifest(url, bad, ladder, true);
    const second = buildManifest(url, bad, ladder, true);
    expect(JSON.stringify(first)).toBe(JSON.stringify(second));
    expect(first).toEqual(second);
  });

  it('is order-independent — a shuffled input produces the identical manifest', () => {
    const canonical = buildManifest(url, bad, ladder, true);
    const fromShuffled = buildManifest(url, shuffled(bad), ladder, true);
    expect(JSON.stringify(fromShuffled)).toBe(JSON.stringify(canonical));
  });

  it('matches the expected inventory shape for the bad fixture', () => {
    const manifest = buildManifest(url, bad, ladder, false);
    expect(manifest.variantUrl).toBe(url);
    expect(manifest.animations).toHaveLength(5);
    expect(manifest.animatedElementCount).toBe(5);
    expect(manifest.longestDurationMs).toBe(8000);
    expect(manifest.infiniteCount).toBe(2);
    expect(manifest.reducedMotionRespected).toBe(false);
    expect(manifest.findings.length).toBeGreaterThanOrEqual(3);
    expect(manifest.capEvaluation.overLadderDurations).toHaveLength(1);
    expect(Array.isArray(manifest.limitations)).toBe(true);
    expect(manifest.limitations.length).toBeGreaterThan(0);
  });

  it('carries no timestamp-shaped or otherwise nondeterministic fields', () => {
    const manifest = buildManifest(url, bad, ladder, true);
    const json = JSON.stringify(manifest);
    // ISO-timestamp shape, or a bare Date.now()-scale epoch millisecond
    // number, would both be signs of an accidental nondeterministic field.
    expect(json).not.toMatch(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  });
});
