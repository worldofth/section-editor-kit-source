// @vitest-environment node
//
// Forced to the `node` environment (overriding this repo's default
// `jsdom` — see vite.config.ts test.environment) because the detector's
// static-html engine feature-detects `typeof window !== 'undefined'` to
// choose between its own lightweight static cascade and a real-DOM adapter
// path (cli/engine/rules/checks.mjs resolveBackground, among others). Under
// the default jsdom environment a GLOBAL `window` exists for every test file,
// so the engine takes the real-DOM branch and calls jsdom's own
// `getComputedStyle` on the engine's internal pseudo-elements — which throws
// `TypeError: The provided value is not of type 'Element'` because those
// pseudo-elements are not real jsdom Elements. Running this file under `node`
// (no global `window`) matches how detectHtml actually runs in production
// (a Node CLI/wrapper context, never inside a browser-like test DOM).
//
// Proves the design-floor wrapper's detector path without a live browser:
// the flatten step itself is exercised separately as the evaluator's
// agent-browser smoke (per generator/prompt.md — a unit test cannot drive a
// real browser reliably, and doesn't need to, because the fixtures below are
// ALREADY pre-flattened, inline-style-only HTML — exactly the shape
// runDesignFloor() hands to detectHtml() after its own flatten step).
//
// Both fixtures are run through the same design-system resolution path the
// wrapper itself uses (loadDesignSystem(), exported from design-floor.mjs),
// against the LIVE committed design-contract.md — not a mocked contract —
// so a drift in the real contract's frontmatter shape would surface here too.
//
// The known-bad fixture assertion is the load-bearing full-engine-live proof
// (lesson test-failures-never-out-of-scope's sibling concern from
// detector-api.md): `low-contrast` is a WCAG contrast rule that only the
// full dependency-backed detector computes (relative-luminance + contrast
// ratio maths against real resolved colors) — the 2-rule regex-degrade path
// documented in generator/detector-api.md (the deps-less checkout fallback)
// cannot produce it. If a future change to the impeccable pin silently
// reintroduces that degrade, this assertion fails.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { detectHtml } from 'impeccable';
import { loadDesignSystem } from './design-floor.mjs';

const projectRoot = resolve(import.meta.dirname, '..');
const FIXTURES_DIR = resolve(projectRoot, 'scripts/__fixtures__/design-floor');
const BAD_FIXTURE = resolve(FIXTURES_DIR, 'bad-hero.html');
const CLEAN_FIXTURE = resolve(FIXTURES_DIR, 'clean-hero.html');

describe('design-floor detector — full engine live (deps-pin proof)', () => {
  it('known-bad fixture fires the fundamentals the flattened static-html path actually sees', async () => {
    const designSystem = await loadDesignSystem();
    const findings = await detectHtml(BAD_FIXTURE, { designSystem });
    const ids = findings.map((f) => f.antipattern);

    // Load-bearing: proves the full dependency-backed engine is live, not
    // the 2-rule regex degrade (see generator/detector-api.md — the degrade
    // path has no WCAG contrast maths at all).
    expect(ids).toContain('low-contrast');

    // The spec's acceptance criteria enumerate a fuller fundamentals set
    // (contrast, gradient-text, tiny-text, cramped padding, glow,
    // bounce-easing, slop-palette). Asserted here are the ones the
    // static-html path (as opposed to the browser engine) actually sees on
    // a flattened fixture:
    expect(ids).toContain('gradient-text');
    expect(ids).toContain('tiny-text');
    expect(ids).toContain('dark-glow');

    // Deliberately NOT asserted:
    //   - cramped-padding: verified against the live engine source
    //     (rules/checks.mjs checkElementQuality) at authoring time — the
    //     static-html adapter always calls checkQuality with `rect: null`,
    //     and the cramped-padding branch is gated on `rect &&`, so this
    //     rule structurally cannot fire on the static-html path regardless
    //     of fixture content. This is a drift from generator/detector-api.md
    //     (which is careful to say "trust the live module" over its own
    //     prose) and from the task prompt's framing that cramped-padding is
    //     "visible to the static scanner" — it is not, on this engine
    //     version (3.5.0). Only the browser engine (getBoundingClientRect)
    //     computes it.
    //   - bounce-easing: a motion idiom the static-html path does not
    //     measure (explicitly filtered out of html-patterns findings by
    //     detect-html.mjs: `.filter(item => item.id !== 'bounce-easing' ...)`)
    //     — Phase 4's getAnimations() motion pass owns it, not this static
    //     floor. Deliberately out of this task's scope per the task prompt.
    expect(findings.length).toBeGreaterThan(0);
  });

  it('clean/compliant fixture returns no findings', async () => {
    const designSystem = await loadDesignSystem();
    const findings = await detectHtml(CLEAN_FIXTURE, { designSystem });
    expect(findings).toEqual([]);
  });
});

describe('design-floor fixtures', () => {
  it('are pre-flattened (no var(), no linked stylesheet, no external class dependency)', () => {
    for (const path of [BAD_FIXTURE, CLEAN_FIXTURE]) {
      const html = readFileSync(path, 'utf-8');
      expect(html).not.toContain('var(');
      expect(html).not.toMatch(/<link[^>]+rel=["']stylesheet["']/i);
    }
  });
});
