// SEK design-motion pass — the getAnimations() motion-measurement pass for
// the frontend quality-floor spec (phase 4). Navigates a rendered playground
// variant OUTSIDE the determinism envelope, triggers its default (load-time)
// motion, reads `document.getAnimations()` + resolved computed styles via
// `agent-browser eval`, ports Impeccable's bounce/marquee/pulse heuristics
// from source-text matching to rendered-computed matching, and evaluates the
// result against the committed numeric motion ladder read live from
// `design-contract.md`.
//
// Public contract (single-variant-URL-in -> manifest-JSON-out; qfb-4-2 wires
// this as a call, not a rewrite):
//   - CLI:      node scripts/design-motion.mjs <variant-url>
//   - Import:   import { runDesignMotion } from './design-motion.mjs'
//               const manifest = await runDesignMotion(variantUrl)
// The script OWNS navigation — pass the variant's direct URL (the same
// http://localhost:5173/{target}/{page}/{variant}.html form the design
// route uses) and the script navigates via agent-browser itself. Do NOT
// pre-navigate a shared session and expect the script to reuse it. The
// script does NOT call `agent-browser close` — session lifecycle stays the
// caller's responsibility, matching scripts/design-floor.mjs's shape.
//
// ---------------------------------------------------------------------------
// The determinism-envelope escape (the load-bearing design decision) —
// REVISED in iteration 2 after a REAL bug the iteration-1 evaluator pass
// found and reproduced live (see below); the mechanism below replaces
// iteration 1's CSSOM `deleteRule()` approach.
// ---------------------------------------------------------------------------
// playground/playground.css:7 imports playground/determinism.css
// unconditionally, and determinism.css zeroes animation/transition
// duration+delay (and scroll-behavior) on `*, *::before, *::after` with
// `!important` — NOT gated behind prefers-reduced-motion. design-floor.mjs
// (Phase 2) deliberately runs INSIDE that envelope (plus `set media
// reduced-motion`) because it only needs stable computed colour/size. This
// pass is the inverse: it must NOT call `set media reduced-motion` for its
// primary (default-motion) capture, and it must neutralise determinism.css
// so animations actually run and getAnimations() returns non-empty.
//
// WHY ITERATION 1's MECHANISM WAS WRONG (not just incomplete): iteration 1
// injected an `agent-browser eval` script AFTER navigation that located and
// `CSSStyleSheet.deleteRule()`'d the determinism rule from document.
// styleSheets. That worked for INFINITE animations (verified live at the
// time) but the iteration-1 evaluator reproduced, live, a silent blind spot
// for FINITE/one-shot load-triggered animations — exactly the design-
// contract's 'considered'-tier example ("Functional transitions — hover,
// focus, enter/exit"). Root cause: determinism.css's zeroed duration is
// part of the compiled stylesheet loaded via the page's initial <link>,
// active from the very first style calculation — BEFORE any eval script
// (however early it runs post-navigation) gets a chance to execute. A
// finite, no-fill CSS animation authored to fire on load therefore runs its
// single 0s-duration iteration to completion DURING initial layout and is
// auto-removed from getAnimations() (browsers drop finished, non-fill-
// retained animations from the timeline) by the time any post-navigation
// script can read it. This is architectural — no reordering of post-
// navigation commands fixes it, because the zeroed duration is applied
// before the first JS this process could inject has any chance to run.
//
// TWO ESCAPE ROUTES THE ITERATION-1 EVALUATOR SUGGESTED, BOTH TRIED AND
// FOUND NON-VIABLE IN THIS ENVIRONMENT (recorded here so a future iteration
// does not re-attempt them from scratch):
//   1. `agent-browser network route <url> --body <rewritten-css>` to
//      intercept the compiled-CSS request and serve a version with the
//      determinism rule already stripped, so the neutralised CSS is in
//      effect at first paint. VERIFIED LIVE that route REGISTRATION
//      succeeds (`{"routed":"..."}`) but the custom `--body` is never
//      actually served in this installed build (agent-browser 0.9.1) — a
//      request matching a `--body`-routed pattern still returns the real
//      network response (confirmed three ways: stripped playground.css
//      ignored — real determinism-zeroed CSS still applied; a trivial
//      `body{background:red}` mock on the same URL had no visible effect;
//      a `fetch('/data.json')` mocked with `--body '{"mock":true}'` — the
//      exact form of the tool's own --help example — returned Vite's SPA
//      index.html fallback, not the mock). `--abort` on the same URL DOES
//      work (confirmed: font-family reverts to the browser default,
//      proving the route registration itself is honoured) — so this is a
//      `--body`-fulfillment-specific gap in this build, not a routing
//      failure in general.
//   2. A pre-navigation init-script hook (Playwright's `addInitScript`
//      equivalent) to run the CSSOM purge before first paint. CONFIRMED
//      ABSENT from this agent-browser build's surface — `agent-browser
//      --help` / `eval --help` / `open --help` expose no such subcommand or
//      flag (checked all three).
//
// MECHANISM ACTUALLY USED (verified live, see the generator handoff for the
// timing transcript): a filesystem-level swap, analogous to design-floor.
// mjs's own approved "write a temp file, read/serve it, clean up in a
// `finally`" pattern, just applied to a browser-served artefact instead of a
// Node-read one. `prepareMotionCaptureHtml()` below:
//   1. Fetches the REAL built variant HTML via plain `fetch()` (no agent-
//      browser needed for this — same-origin localhost, no browser context
//      required) and locates its single Astro-injected `<link rel=
//      "stylesheet" href="/_astro/<entry>.<hash>.css">` tag (ffr-1-4 reworked
//      this from the retired plain-Vite model's `playground.css` literal —
//      the built page links a content-hashed `_astro/` asset instead).
//   2. Resolves that href to an absolute URL and fetches it DIRECTLY — no
//      `?direct` suffix. Under Astro build-then-serve the compiled stylesheet
//      is a real static `.css` asset that `astro preview` serves as
//      `Content-Type: text/css` directly (verified live via `curl -sI`). The
//      `?direct` marker was a Vite DEV-server-only workaround (dev-mode served
//      compiled CSS as `text/javascript`, `const __vite__css = "...";`, unless
//      `?direct` was appended) and is gone in the built model — it would 404
//      against the static preview server.
//   3. Strips the determinism rule from that real, live-fetched CSS text via
//      `stripDeterminismRule()` (a plain string regex over the compiled
//      stylesheet — the same rule shape iteration 1's CSSOM purge targeted,
//      just matched as text instead of as a live CSSOM rule; throws loudly,
//      matching `resolveMotionLadder()`'s convention, if the shape isn't
//      found rather than silently serving the still-zeroed CSS).
//   4. Writes the stripped CSS and a copy of the variant HTML (with only the
//      stylesheet href rewritten to point at that stripped copy) as HIDDEN,
//      dot-prefixed SIBLING files next to the real variant
//      (`.design-motion-capture-<nonce>.css`/`.html` in the SAME directory,
//      not a new one) — dot-prefixed so scripts/generate-playground-nav.mjs
//      (`isVisibleDir`/`listVariants`, both filter `name.startsWith('.')`)
//      never treats them as a real target/page/variant, and same-directory
//      so every OTHER relative reference in the variant's HTML (images,
//      etc., none exist in the current fixtures, but nothing here assumes
//      that) keeps resolving correctly — only the one href we deliberately
//      rewrite changes.
//   5. Navigates agent-browser to this temp HTML's URL instead of the real
//      variant's. Because the served CSS was NEVER duration-zeroed for this
//      temp page, first paint already uses the variant's real, authored
//      timing — there is nothing left to neutralise post-navigation, so the
//      NEUTRALIZE_SCRIPT/CSSOM-purge eval step iteration 1 used is gone.
//   6. Cleans up both temp files in a `finally` (mirroring design-floor.mjs)
//      regardless of capture success or failure.
// The manifest's `variantUrl` field always reports the REAL variant URL
// (`runDesignMotion`'s input) — the temp capture URL is purely an internal
// navigation detail, never surfaced.
//
// A SECOND, INDEPENDENT FIX WAS ALSO REQUIRED AND IS RECORDED AS PART OF THE
// SAME DEVIATION: even with the zeroing itself fixed, a naive `open → wait
// --load networkidle → set viewport → eval` sequence still lost a race
// against a fast (250ms/400ms) load-triggered animation, because each
// `agent-browser` subprocess call costs real wall-clock time (a full CDP
// round-trip) and — for a static local fixture with no additional network
// requests — `wait --load networkidle` adds a redundant few-hundred-ms
// round-trip on top of what `open`'s own default load-event wait already
// provides. Reordering `set viewport` BEFORE `open` (viewport doesn't need a
// loaded page) and dropping the extra `wait --load networkidle` call for
// this pass (no external assets/webfonts in these fixtures — confirmed no
// `@font-face`/Google-Fonts import exists anywhere the playground pulls
// from — so there is nothing networkidle protects against here) brought the
// open→eval round-trip down to ~0.4s and reliably caught even the ladder's
// shortest 250ms rung. Live-verified repeatedly (3 consecutive runs, zero
// misses) against throwaway 250ms/400ms/1000ms/1500ms fixtures spanning the
// full committed motion ladder — see the generator handoff's Acceptance
// Reasoning for the transcript. This remains a probabilistic, not
// absolute, guarantee — see the `limitations` array entry this adds.
//
// Note the header comment of determinism.css documents the tool-side half of
// the envelope (`set viewport 1280 800` + `set media reduced-motion`); this
// pass keeps the fixed viewport for stable geometry but drops the
// reduced-motion + duration-zeroing half for its primary capture.
//
// ---------------------------------------------------------------------------
// Session-media self-containment (idempotence for every caller)
// ---------------------------------------------------------------------------
// agent-browser persists its emulated media across separate CLI process
// invocations, so the shared session can already be emulating
// `prefers-reduced-motion: reduce` when this script starts — left there by a
// preceding scripts/design-floor.mjs run (its determinism-envelope
// convention) or by a prior runDesignMotion() call's own reduced-motion
// probe. To stay self-contained and idempotent regardless of prior session
// state, this script owns its media state end-to-end: captureOnce() sets the
// emulated media EXPLICITLY for every pass before navigation (`light` for the
// primary default-motion capture — it still never sets reduced-motion — and
// `reduced-motion` for the probe), and captureAnimations() resets the session
// back to `light` in a `finally` once the probe has run. No caller has to
// issue its own `set media light`; two consecutive bare runs, or a first run
// following design-floor.mjs, both report the variant's real authored timing
// rather than silently collapsing toward `durationMs: 1`.
//
// ---------------------------------------------------------------------------
// The `reducedMotionRespected` probe (secondary, NOT the optional
// screenshot-diff render-proof)
// ---------------------------------------------------------------------------
// The manifest shape names a required `reducedMotionRespected` boolean ("did
// a reduced-motion probe zero the animations?"). This is answered with a
// SECOND navigation pass, to the SAME prepared temp capture URL the primary
// pass uses (prepareMotionCaptureHtml() runs once per captureAnimations()
// call and is shared by both passes — the determinism-stripped CSS is
// identical content either way; only the browser's emulated media changes
// between passes), that additionally calls `agent-browser set media
// reduced-motion` before capture — the only place in this file that command
// runs. Serving the determinism-stripped CSS in this second pass too is
// required: without it, determinism.css's blanket zero would trivially
// report "respected" for every variant regardless of whether its own
// authored CSS implements real `prefers-reduced-motion` handling, making the
// signal meaningless. This two-pass probe is a distinct, lightweight getAnimations()
// timing comparison — it is NOT the plan's optional reduced-motion on/off
// SCREENSHOT-diff render-proof (motion-manifest-api.md's "optional" section),
// which this v1 implementation deliberately skips (see the generator
// handoff) because it adds screenshot-capture + pixel-diff cost for a signal
// this cheaper getAnimations()-based probe already covers reasonably well.
// The manifest's substantive facts (`animations`, `findings`,
// `capEvaluation`) are sourced EXCLUSIVELY from the primary (non-reduced,
// `set media reduced-motion` never called) pass, preserving the "must not
// call set media reduced-motion" rule for the pass that actually measures
// default motion.
//
// ---------------------------------------------------------------------------
// Subprocess discipline (non-negotiable, lesson
// subprocess-injection-via-args-array), applied uniformly at every
// subprocess call site in this file (all funnelled through runAgentBrowser
// below — set viewport / set media / open / eval; `prepareMotionCaptureHtml`
// uses plain `fetch()` for the compiled-CSS read, not agent-browser, so it
// is outside this funnel by design — no subprocess is involved there):
//   1. execFile only — `import { execFile } from 'node:child_process'` +
//      `promisify`. Never exec, never execSync/execFileSync, never
//      spawn({ shell: true }).
//   2. Args as an array — every value (subcommand, URL, flags, the base64
//      eval payload) is a positional element of the array passed to
//      execFileAsync. Never string-concatenated into a shell command.
//   3. No shell — execFileAsync is never given `{ shell: true }`.
//   4. No Sync variants.
// maxBuffer is set to 32 MB on every agent-browser call (mirroring
// design-floor.mjs's uniform sizing): a variant's getAnimations() dump plus
// resolved keyframe/computed-style data can exceed the 1 MB execFile default
// on a variant with many animated elements, and a uniform buffer size keeps
// the discipline visibly uniform across call sites rather than special-cased
// per subcommand.
//
// ---------------------------------------------------------------------------
// Testability contract
// ---------------------------------------------------------------------------
// The browser-driven capture path (captureAnimations / runAgentBrowser /
// prepareMotionCaptureHtml's live fetch) is exercised only by a live
// agent-browser smoke (no unit-test coverage possible without a real
// browser/dev-server). Every decision function — the three heuristic
// detectors (detectBounce/detectMarquee/detectPulse), the cap evaluator
// (evaluateCaps), the manifest assembler (buildManifest), the live-contract
// parsers (resolveMotionLadder/resolveEaseOutFamilyValues), AND the two new
// string-transform helpers the escape mechanism depends on
// (stripDeterminismRule/resolveStylesheetHref) — are PURE functions exported
// for scripts/design-motion.test.ts to exercise with fixture inputs, no live
// browser or dev-server required.

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, writeFile, rm } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const execFileAsync = promisify(execFile);

const projectRoot = resolve(import.meta.dirname, '..');
const DESIGN_CONTRACT_PATH = resolve(
  projectRoot,
  '.context/frontend/subjects/wp-component-editor/design-contract.md',
);
const TOKENS_CSS_PATH = resolve(projectRoot, 'src/styles/tokens.generated.css');
// The Astro build-then-serve output root (playground/dist, emitted by
// `astro build` and served by `astro preview` on port 5173 — see ffr-1-1).
// Every served variant URL's pathname maps 1:1 onto a file under this
// directory (via astro.config.mjs's `build.format: 'file'`), which is how
// prepareMotionCaptureHtml() below resolves a served URL to the local path it
// writes its dot-prefixed temp capture siblings to. NOTE: this is the BUILT
// tree (playground/dist), NOT the Astro source root (playground/src) — a
// served URL resolves into the compiled output, so the temp siblings land
// next to the real BUILT variant .html the preview server actually serves.
const BUILT_OUTPUT_DIR = resolve(projectRoot, 'playground/dist');

// 32 MB — see the subprocess-discipline comment above.
const MAX_BUFFER = 32 * 1024 * 1024;

// "Collapse durations to 1ms" per design-contract.md's craft-floor prose
// (sek.motion). A small tolerance above the literal 1ms accounts for
// floating-point/timing-resolution noise in the browser's reported duration.
const REDUCED_MOTION_TOLERANCE_MS = 5;

// ---------------------------------------------------------------------------
// Local antipattern registry (bounce-easing / marquee / pulsing-dot) — the
// heuristics are RE-IMPLEMENTED in this file (ported from Impeccable's
// source-text matchers to rendered-computed matching per the task), not
// imported from the `impeccable` package, so this is a small local mirror of
// the fields scripts/design-floor.mjs's imported `finding()` helper would
// have supplied, copied verbatim from
// /home/tom/projects/frontend-ai-examples/impeccable/cli/engine/registry/
// antipatterns.mjs (bounce-easing, pulsing-dot, marquee entries) so the two
// floor/motion passes' finding shapes read uniformly downstream.
// ---------------------------------------------------------------------------
const ANTIPATTERNS = {
  'bounce-easing': {
    category: 'slop',
    name: 'Bounce or elastic easing',
    description:
      'Bounce and elastic easing feel dated and tacky. Real objects decelerate smoothly — use exponential easing (ease-out-quart/quint/expo) instead.',
    severity: 'warning',
  },
  'pulsing-dot': {
    category: 'slop',
    name: 'Pulsing status dot',
    description:
      'Small pulsing status dots simulate liveness decoratively. Reserve pulse animation for indicators tied to genuinely live, changing data; a static indicator with clear labeling is honest and calmer.',
    severity: 'warning',
  },
  marquee: {
    category: 'slop',
    name: 'Auto-scrolling marquee',
    description:
      'Continuously auto-scrolling content demands attention it has not earned and hides half its content at any moment. Reserve motion for content that changes; let readers move at their own pace.',
    severity: 'warning',
  },
};

function buildFinding(antipatternId, descriptor, snippet, severityOverride) {
  const ap = ANTIPATTERNS[antipatternId];
  return {
    antipattern: antipatternId,
    name: ap.name,
    description: ap.description,
    severity: severityOverride || ap.severity,
    category: ap.category,
    elementSelector: descriptor.elementSelector,
    snippet,
  };
}

// ---------------------------------------------------------------------------
// Pure helpers — keyframe/easing/radius parsing shared by the heuristics.
// ---------------------------------------------------------------------------

function keyframesHaveProperty(keyframes, prop) {
  return (keyframes || []).some((k) => {
    if (prop === 'scale') return typeof k.transform === 'string' && /\bscale\(/i.test(k.transform);
    if (prop === 'opacity') return k.opacity !== null && k.opacity !== undefined;
    if (prop === 'boxShadow') return k.boxShadow !== null && k.boxShadow !== undefined;
    return false;
  });
}

// Mirrors Impeccable's collectMarqueeKeyframes X-travel formula: percentage
// translateX/translate/translate3d samples only (pixel travel is bespoke,
// excluded); a single sample's magnitude is the travel, multiple samples use
// max-min.
function extractXTravelSamples(keyframes) {
  const values = [];
  const re = /translate(?:X|3d)?\(\s*(-?[\d.]+)%/gi;
  for (const kf of keyframes || []) {
    if (typeof kf.transform !== 'string') continue;
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(kf.transform)) !== null) values.push(parseFloat(m[1]));
  }
  if (values.length === 0) return null;
  const travelPct = values.length > 1 ? Math.max(...values) - Math.min(...values) : Math.abs(values[0]);
  return { values, travelPct };
}

// Mirrors Impeccable's isRoundDotRadius: percentage >= 40, or a px value
// that's a pill (>= 999px) or >= 40% of the smaller dimension.
function isRoundRadius(radiusValue, w, h) {
  if (!radiusValue) return false;
  const first = String(radiusValue).trim().split(/\s+/)[0];
  const pct = first.match(/^([\d.]+)%$/);
  if (pct) return parseFloat(pct[1]) >= 40;
  const pxMatch = first.match(/^(-?[\d.]+)px$/);
  if (!pxMatch) return false;
  const px = parseFloat(pxMatch[1]);
  return px >= 999 || px >= 0.4 * Math.min(w, h);
}

function parseBezierControlPoints(value) {
  const m = String(value || '').match(
    /cubic-bezier\(\s*([\d.-]+)\s*,\s*([\d.-]+)\s*,\s*([\d.-]+)\s*,\s*([\d.-]+)\s*\)/i,
  );
  if (!m) return null;
  return [1, 2, 3, 4].map((i) => parseFloat(m[i]));
}

// Threshold-translation note (Deviation, budget_counted: true): the
// design-contract's craft-floor prose names the "ease-out family" but does
// not carry literal cubic-bezier values (that would require transcluding
// numbers the prose doesn't state) — src/styles/tokens.generated.css is
// read as the concrete source of the family's literal curve values
// (--sek-ease-out / --sek-ease-out-cubic / --sek-ease-out-expo). Compares
// the resolved easing string against those literal values (exact match) or,
// for a cubic-bezier(...) form, against each family member's control points
// within a small numeric tolerance (handles minor serialization
// differences, e.g. "0.30" vs "0.3").
export function isEaseOutFamily(easing, familyValues = []) {
  const e = String(easing || '').trim();
  if (e === 'ease-out') return true;
  if (familyValues.includes(e)) return true;
  const eb = parseBezierControlPoints(e);
  if (!eb) return false;
  return familyValues.some((f) => {
    const fb = parseBezierControlPoints(f);
    if (!fb) return false;
    return eb.every((v, i) => Math.abs(v - fb[i]) < 0.01);
  });
}

// ---------------------------------------------------------------------------
// The three ported heuristics — pure, one raw animation descriptor in,
// 0-or-1 findings out. Descriptor shape (produced by the browser capture
// script below, and by scripts/__fixtures__/design-motion/*.json for tests):
//   { elementSelector, elementClassName, elementWidthPx, elementHeightPx,
//     borderRadius, inLandmark, kind, animationName, durationMs, delayMs,
//     easing, iterationCount, keyframes: [{offset, transform, opacity,
//     boxShadow}] }
// ---------------------------------------------------------------------------

// bounce-easing — ported from detect-text.mjs's animate-bounce/animation-name
// regexes and checks.mjs's checkMotion overshoot cubic-bezier gate
// (y1/y2 outside [-0.1, 1.1]). Fires on any of: Tailwind `animate-bounce`
// class, a resolved animation name matching bounce|elastic|wobble|jiggle|
// spring, or an overshoot cubic-bezier timing function.
export function detectBounce(descriptor) {
  const classHit = /\banimate-bounce\b/.test(descriptor.elementClassName || '');
  const nameHit = /bounce|elastic|wobble|jiggle|spring/i.test(descriptor.animationName || '');
  const bezier = parseBezierControlPoints(descriptor.easing);
  const overshoot = !!bezier && (bezier[1] < -0.1 || bezier[1] > 1.1 || bezier[3] < -0.1 || bezier[3] > 1.1);
  if (!classHit && !nameHit && !overshoot) return [];
  const reason = classHit
    ? 'animate-bounce (Tailwind)'
    : nameHit
      ? `animation: ${descriptor.animationName}`
      : `cubic-bezier overshoot (${descriptor.easing})`;
  return [buildFinding('bounce-easing', descriptor, `${descriptor.elementSelector} — ${reason}`)];
}

// marquee — ported from checks.mjs's collectMarqueeKeyframes +
// scanCssTextForMarquee (the CSS-animation branch only; the sibling
// `<marquee>`-element branch is markup-level and stays the static
// design-floor detector's territory — see the `limitations` array).
// Fires on an infinite animation whose keyframes travel >= 20% horizontally;
// a single X-sample that also varies scale/opacity reads as pulse instead.
export function detectMarquee(descriptor) {
  if (descriptor.iterationCount !== 'infinite') return [];
  const samples = extractXTravelSamples(descriptor.keyframes);
  if (!samples) return [];
  if (
    samples.values.length === 1 &&
    (keyframesHaveProperty(descriptor.keyframes, 'scale') || keyframesHaveProperty(descriptor.keyframes, 'opacity'))
  ) {
    return [];
  }
  if (samples.travelPct < 20) return [];
  const name = descriptor.animationName || descriptor.elementSelector;
  return [
    buildFinding(
      'marquee',
      descriptor,
      `${descriptor.elementSelector} — infinite horizontal loop animation "${name}" (${samples.travelPct.toFixed(0)}% X-travel)`,
    ),
  ];
}

// pulsing-dot — ported from checks.mjs's scanCssTextForPulsingDot. Fires on
// a tiny (2-16px both axes) round element on an infinite animation whose
// keyframes vary opacity/box-shadow/scale, or whose name/Tailwind class
// matches pulse|blink|ping. Severity promoted to error inside header/nav.
export function detectPulse(descriptor) {
  if (descriptor.iterationCount !== 'infinite') return [];
  const w = descriptor.elementWidthPx;
  const h = descriptor.elementHeightPx;
  if (!(w >= 2 && w <= 16 && h >= 2 && h <= 16)) return [];
  if (!isRoundRadius(descriptor.borderRadius, w, h)) return [];
  const varies =
    keyframesHaveProperty(descriptor.keyframes, 'opacity') ||
    keyframesHaveProperty(descriptor.keyframes, 'boxShadow') ||
    keyframesHaveProperty(descriptor.keyframes, 'scale');
  const nameMatches =
    /pulse|blink|ping/i.test(descriptor.animationName || '') ||
    /\banimate-(?:ping|pulse)\b/.test(descriptor.elementClassName || '');
  if (!varies && !nameMatches) return [];
  const inLandmark = !!descriptor.inLandmark;
  const label = inLandmark ? ' in header/nav' : '';
  const severity = inLandmark ? 'error' : undefined;
  return [
    buildFinding(
      'pulsing-dot',
      descriptor,
      `${descriptor.elementSelector} — ${w}x${h}px dot with infinite "${descriptor.animationName || 'pulse'}" animation${label}`,
      severity,
    ),
  ];
}

function cmpBySelectorThenName(a, b) {
  const s = a.elementSelector.localeCompare(b.elementSelector);
  if (s !== 0) return s;
  return String(a.animationName || '').localeCompare(String(b.animationName || ''));
}

/** Runs all three heuristics over every descriptor; returns a deterministically-sorted findings array. */
export function runHeuristics(descriptors) {
  const findings = [];
  for (const d of descriptors) {
    findings.push(...detectBounce(d), ...detectMarquee(d), ...detectPulse(d));
  }
  return findings.sort((a, b) => {
    const ap = a.antipattern.localeCompare(b.antipattern);
    if (ap !== 0) return ap;
    return a.elementSelector.localeCompare(b.elementSelector);
  });
}

// ---------------------------------------------------------------------------
// Cap evaluation — measured facts + ladder-adherence flags vs the committed
// numeric motion ladder. Deliberately does NOT emit a restrained/considered/
// maxed level verdict (see the module doc and generator handoff) — the
// script has no access to the variant's declared budget-profile.
// ---------------------------------------------------------------------------

/**
 * Resolves the committed numeric motion ladder from the live
 * design-contract.md text — scans the body for the ladder's parenthetical
 * shape (e.g. "(250/400/1000/1500ms, ease-out family, staggers 25-150ms)")
 * rather than assuming a line number, which drifts across qfb-1-2's
 * transclusion. Throws loudly if the shape isn't found so a future contract
 * rewording surfaces as a hard failure, not a silently-wrong default.
 */
export function resolveMotionLadder(contractText) {
  const match = String(contractText || '').match(
    /\((\d+(?:\/\d+)+)ms,\s*([\w-]+)\s+family,\s*staggers\s+(\d+)-(\d+)ms\)/i,
  );
  if (!match) {
    throw new Error(
      'design-motion: could not resolve the committed motion ladder from design-contract.md — ' +
        'expected a parenthetical of the form "(250/400/1000/1500ms, ease-out family, staggers ' +
        '25-150ms)" in the craft-floor prose. The contract wording may have drifted; update the ' +
        'resolveMotionLadder() regex in scripts/design-motion.mjs to match.',
    );
  }
  const durationsMs = match[1].split('/').map(Number);
  return {
    durationsMs,
    ceilingMs: Math.max(...durationsMs),
    easingFamilyName: match[2],
    staggerMinMs: Number(match[3]),
    staggerMaxMs: Number(match[4]),
  };
}

/** Resolves the ease-out family's literal cubic-bezier values from the live tokens CSS (see isEaseOutFamily's Deviation note). */
export function resolveEaseOutFamilyValues(tokensCssText) {
  const values = [];
  const re = /--sek-ease-out[\w-]*\s*:\s*([^;]+);/g;
  let m;
  while ((m = re.exec(String(tokensCssText || ''))) !== null) values.push(m[1].trim());
  return values;
}

/**
 * Measured facts + ladder-adherence flags over a set of raw animation
 * descriptors, given an already-resolved ladder (see resolveMotionLadder /
 * resolveEaseOutFamilyValues — this function is pure and takes no live
 * reads, so it is fixture-testable).
 */
export function evaluateCaps(descriptors, ladder) {
  const overLadderDurations = descriptors
    .filter((d) => d.durationMs > ladder.ceilingMs)
    .map((d) => ({ elementSelector: d.elementSelector, animationName: d.animationName, durationMs: d.durationMs }))
    .sort(cmpBySelectorThenName);

  const offLadderEasings = descriptors
    .filter((d) => !isEaseOutFamily(d.easing, ladder.easeOutFamilyValues || []))
    .map((d) => ({ elementSelector: d.elementSelector, animationName: d.animationName, easing: d.easing }))
    .sort(cmpBySelectorThenName);

  // Stagger detection: grouped by animation IDENTITY (kind + animationName),
  // not compared across the whole variant. Animations that belong to the same
  // staggered sequence share the same keyframes/animation-name and differ
  // only in delay — the canonical shape is one `fade-in` applied to N list
  // items at 0/50/100/150ms. Within each such group the distinct delay values
  // (including 0 — the common first-item anchor) are sorted ascending, and a
  // consecutive gap outside [staggerMinMs, staggerMaxMs] is off-ladder. A
  // group with fewer than 2 distinct delays never trips this (a single
  // animation, or a group whose members all share one delay).
  //
  // This replaces an earlier whole-variant compare that took the distinct
  // delays across EVERY animation on the page, so two entirely unrelated
  // animations that merely happened to carry different delays registered a
  // spurious inter-group gap (L1). getAnimations() exposes no first-class
  // "sequence" grouping, so animation identity is the best available proxy
  // for "these animations are one staggered sequence"; the residual
  // limitation (two independent uses of the same animation name still share a
  // group; a sequence deliberately built from differently-named keyframes is
  // not grouped) is disclosed in the manifest's `limitations`. Still a
  // measured signal to review at the human gate, not an infallible
  // per-sequence violation.
  const groupsByIdentity = new Map();
  for (const d of descriptors) {
    // Composite identity key `${kind} ${name}`; the group also carries the
    // raw animationName so it never has to be reconstructed by splitting the
    // key (a transition-property list like "opacity, transform" would not
    // survive a split).
    const key = `${d.kind} ${d.animationName || ''}`;
    let group = groupsByIdentity.get(key);
    if (!group) {
      group = { animationName: d.animationName, delays: new Set() };
      groupsByIdentity.set(key, group);
    }
    group.delays.add(d.delayMs);
  }
  const offLadderStaggers = [];
  for (const [, group] of [...groupsByIdentity.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const distinctDelays = [...group.delays].sort((a, b) => a - b);
    if (distinctDelays.length < 2) continue;
    const animationName = group.animationName;
    for (let i = 1; i < distinctDelays.length; i++) {
      const diffMs = distinctDelays[i] - distinctDelays[i - 1];
      if (diffMs < ladder.staggerMinMs || diffMs > ladder.staggerMaxMs) {
        offLadderStaggers.push({
          animationName,
          fromDelayMs: distinctDelays[i - 1],
          toDelayMs: distinctDelays[i],
          diffMs,
        });
      }
    }
  }

  const animatedElementCount = new Set(descriptors.map((d) => d.elementSelector)).size;
  const infiniteCount = descriptors.filter((d) => d.iterationCount === 'infinite').length;
  const longestDurationMs = descriptors.reduce((max, d) => Math.max(max, d.durationMs), 0);

  return {
    ladderDurationCeilingMs: ladder.ceilingMs,
    overLadderDurations,
    offLadderEasings,
    offLadderStaggers,
    orchestrationCounts: { animatedElementCount, infiniteCount, longestDurationMs },
  };
}

// ---------------------------------------------------------------------------
// Manifest assembly — pure, given captured descriptors + a resolved ladder +
// the reduced-motion probe result. No live reads; fully fixture-testable.
// ---------------------------------------------------------------------------

function summarizeKeyframes(descriptor) {
  if (descriptor.kind === 'transition') {
    return `transition-property: ${descriptor.animationName || 'unknown'}`;
  }
  const props = [];
  if (keyframesHaveProperty(descriptor.keyframes, 'opacity')) props.push('opacity');
  if (keyframesHaveProperty(descriptor.keyframes, 'boxShadow')) props.push('box-shadow');
  const hasTransform = (descriptor.keyframes || []).some((k) => typeof k.transform === 'string' && k.transform);
  if (hasTransform) props.push('transform');
  return props.sort().join(', ');
}

function cmpDescriptor(a, b) {
  // Field-by-field comparison (not a delimited-string join) so no
  // separator choice can ever collide with real field content.
  const fields = ['elementSelector', 'animationName', 'kind', 'durationMs', 'delayMs'];
  for (const field of fields) {
    const av = a[field] ?? '';
    const bv = b[field] ?? '';
    if (av < bv) return -1;
    if (av > bv) return 1;
  }
  return 0;
}

/**
 * Assembles the final deterministic manifest JSON. `reducedMotionRespected`
 * is supplied by the caller (captureAnimations' secondary probe pass for the
 * live path; a fixture boolean for tests) — see the module doc's
 * `reducedMotionRespected` probe section.
 */
export function buildManifest(variantUrl, descriptors, ladder, reducedMotionRespected) {
  const sorted = [...descriptors].sort(cmpDescriptor);
  const animations = sorted.map((d) => ({
    elementSelector: d.elementSelector,
    animationName: d.animationName,
    durationMs: d.durationMs,
    easing: d.easing,
    iterationCount: d.iterationCount,
    keyframeSummary: summarizeKeyframes(d),
  }));

  return {
    variantUrl,
    animations,
    animatedElementCount: new Set(sorted.map((d) => d.elementSelector)).size,
    longestDurationMs: sorted.reduce((max, d) => Math.max(max, d.durationMs), 0),
    infiniteCount: sorted.filter((d) => d.iterationCount === 'infinite').length,
    reducedMotionRespected: !!reducedMotionRespected,
    findings: runHeuristics(sorted),
    capEvaluation: evaluateCaps(sorted, ladder),
    limitations: [
      'getAnimations() sees only active WAAPI/CSS animations; rAF/canvas motion is invisible',
      'a load-triggered, finite (non-infinite), no-fill animation that finishes before the capture read is invisible — the pass minimises this window (viewport set before navigation, no extra networkidle wait) and was live-verified to catch every rung of the committed ladder (250/400/1000/1500ms) reliably, but an animation authored notably faster than the ladder floor is not guaranteed to be caught; an empty or partial animations array does not by itself prove the variant has no motion',
      'marquee X-travel detection requires keyframe transform values to retain percentage authoring (translateX(N%)); browser-resolved matrix()/matrix3d() keyframe values are not parsed',
      'native <marquee> element detection is out of scope for this pass — the static design-floor detector (scripts/design-floor.mjs) already flags literal <marquee> markup',
      'stagger off-ladder detection groups animations by identity (kind + animation-name) and compares delay gaps only within a group, since getAnimations() exposes no first-class sequence grouping — animation-name is the best available proxy for "one staggered sequence". Two residual imperfections remain: two independent uses of the SAME animation name are still compared as one group, and a real stagger sequence deliberately built from differently-named keyframes is not grouped at all (a conservative miss). Treat off-ladder staggers as a measured signal to review at the human gate, not an infallible per-sequence violation',
    ],
  };
}

// ---------------------------------------------------------------------------
// Browser-driven capture (impure — live agent-browser only, exercised by the
// evaluator's smoke, not by scripts/design-motion.test.ts).
// ---------------------------------------------------------------------------

/**
 * Single funnel point for every agent-browser subcommand this script issues
 * — see the subprocess-discipline comment at the top of this file. `args` is
 * always an array of positional CLI arguments; never a pre-joined string.
 */
async function runAgentBrowser(args) {
  const { stdout } = await execFileAsync('agent-browser', args, { maxBuffer: MAX_BUFFER });
  return stdout;
}

// ---------------------------------------------------------------------------
// The escape mechanism's pure helpers — plain string/URL transforms, no
// agent-browser or live-page dependency, unit-testable with fixture strings.
// See the module doc's determinism-envelope-escape section for the mechanism
// these implement (a filesystem-level swap that serves a determinism-
// stripped CSS copy, replacing iteration 1's post-navigation CSSOM purge).
// ---------------------------------------------------------------------------

// Matches the determinism.css rule's selector+declaration block inside a
// compiled stylesheet as TEXT (the same rule shape iteration 1's CSSOM purge
// matched structurally: `*, ::before, ::after { animation-duration: 0s
// !important; ... }`). The declaration block has no nested braces, so a
// non-greedy `[^{}]*`/`[^}]*` match is safe without a full CSS parser.
const DETERMINISM_RULE_RE =
  /[^{}]*::before[^{}]*::after[^{}]*\{[^}]*animation-duration\s*:\s*0s\s*!important[^}]*\}/i;

/**
 * Strips the determinism.css rule from a compiled stylesheet's text. Throws
 * loudly (matching resolveMotionLadder()'s convention) if the rule shape
 * isn't found, rather than silently serving CSS that is still zeroed.
 */
export function stripDeterminismRule(cssText) {
  const text = String(cssText || '');
  if (!DETERMINISM_RULE_RE.test(text)) {
    throw new Error(
      'design-motion: could not find the determinism.css rule in the compiled stylesheet to strip — ' +
        "the Tailwind CSS bundling or playground/determinism.css's rule text may have changed; update " +
        'DETERMINISM_RULE_RE in scripts/design-motion.mjs to match.',
    );
  }
  return text.replace(
    DETERMINISM_RULE_RE,
    '/* design-motion: determinism.css rule stripped for motion capture */',
  );
}

// Under the Astro build-then-serve model (ffr-1-1) the built page links its
// compiled stylesheet as a single Astro-injected, content-hashed asset —
// `<link rel="stylesheet" href="/_astro/<entry>.<hash>.css">`, NOT the literal
// `playground.css` the retired plain-Vite model linked. The href is therefore
// no longer a stable literal to match on, so the link is now matched by its
// `rel="stylesheet"` (Astro emits exactly one such `<link>` per built page —
// the compiled token+determinism bundle). The two regexes are split so the
// href is extracted from whichever attribute order the built HTML carries
// (Astro emits `rel` before `href`, but matching the tag first keeps this
// robust to reordering).
const STYLESHEET_LINK_RE = /<link\b[^>]*\brel=["']stylesheet["'][^>]*>/i;
const STYLESHEET_HREF_RE = /\bhref=["']([^"']+)["']/i;

/** Extracts `{ linkTag, href }` for the built page's compiled stylesheet `<link rel="stylesheet">`. Throws if absent. */
export function resolveStylesheetHref(html) {
  const linkMatch = String(html || '').match(STYLESHEET_LINK_RE);
  if (!linkMatch) {
    throw new Error(
      'design-motion: could not find a <link rel="stylesheet"> tag in the built variant HTML — ' +
        'the Astro build output may have changed how it injects the compiled stylesheet; update ' +
        'STYLESHEET_LINK_RE in scripts/design-motion.mjs.',
    );
  }
  const linkTag = linkMatch[0];
  const hrefMatch = linkTag.match(STYLESHEET_HREF_RE);
  if (!hrefMatch) {
    throw new Error(
      'design-motion: found a <link rel="stylesheet"> tag with no resolvable href in the built variant ' +
        'HTML — update STYLESHEET_HREF_RE in scripts/design-motion.mjs.',
    );
  }
  return { linkTag, href: hrefMatch[1] };
}

/** Maps a served playground URL to its local filesystem path under BUILT_OUTPUT_DIR (the Astro `dist/` served root). */
export function urlToLocalPath(urlString) {
  const pathname = decodeURIComponent(new URL(urlString).pathname);
  return join(BUILT_OUTPUT_DIR, pathname);
}

/**
 * Prepares a browser-servable temp copy of the variant HTML whose stylesheet
 * link points at a determinism-stripped copy of the compiled CSS, so the
 * variant's real, authored animation timing is already in effect at the very
 * first paint (see the module doc). Fetches live via plain `fetch()` — no
 * agent-browser/browser-context needed for this step, same-origin localhost
 * only — and writes both temp files as hidden, dot-prefixed SIBLINGS of the
 * real variant file (excluded from scripts/generate-playground-nav.mjs's
 * scan by its own `name.startsWith('.')` filters; same-directory so every
 * OTHER relative reference in the variant HTML keeps resolving unchanged).
 * Returns the temp HTML's served URL plus a `cleanup()` — ALWAYS call it in
 * a `finally`, mirroring design-floor.mjs's temp-dir discipline.
 */
async function fetchTextOrThrow(url, whatFor) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`design-motion: failed to fetch ${whatFor} (${res.status} ${res.statusText}) — ${url}`);
  }
  return res.text();
}

export async function prepareMotionCaptureHtml(variantUrl) {
  const html = await fetchTextOrThrow(variantUrl, 'the variant HTML');
  const { linkTag, href } = resolveStylesheetHref(html);
  const cssAbsUrl = new URL(href, variantUrl).href;
  // NO `?direct` suffix under the Astro build-then-serve model (ffr-1-1): the
  // built stylesheet is a real static `.css` asset (dist/_astro/<entry>.<hash>
  // .css) that `astro preview` serves as `Content-Type: text/css` directly.
  // The `?direct` marker was a Vite DEV-server-only workaround (dev-mode
  // served compiled CSS as `text/javascript`, `const __vite__css = "...";`,
  // unless `?direct` was appended); against the static preview server it is
  // unnecessary and would 404 (no such asset). Verified live via `curl -sI`:
  // the bare built-CSS URL returns `text/css` with the real compiled body.
  const cssText = await fetchTextOrThrow(cssAbsUrl, 'the compiled stylesheet');
  const strippedCss = stripDeterminismRule(cssText);

  const tempBaseName = `.design-motion-capture-${randomUUID().slice(0, 8)}`;
  const tempCssUrl = new URL(`${tempBaseName}.css`, variantUrl).href;
  const tempHtmlUrl = new URL(`${tempBaseName}.html`, variantUrl).href;
  const tempHtml = html.replace(linkTag, linkTag.replace(href, `./${tempBaseName}.css`));

  const cssLocalPath = urlToLocalPath(tempCssUrl);
  const htmlLocalPath = urlToLocalPath(tempHtmlUrl);
  await writeFile(cssLocalPath, strippedCss, 'utf-8');
  await writeFile(htmlLocalPath, tempHtml, 'utf-8');

  return {
    captureUrl: tempHtmlUrl,
    async cleanup() {
      await Promise.all([rm(cssLocalPath, { force: true }), rm(htmlLocalPath, { force: true })]);
    },
  };
}

// Runs in-page via `agent-browser eval` against the prepared, determinism-
// stripped temp page. Collects RAW facts only (no heuristic/cap-evaluation
// decisions — those live in the pure Node-side functions above, per the
// testability contract) from document.getAnimations(): a stable element
// descriptor, timing (duration/delay/easing/iterations), and serialisable
// keyframe data. Converts `Infinity` iterations to the string "infinite"
// before returning, because `agent-browser eval` recovers the result via
// JSON.parse(JSON.stringify(...)) and JSON.stringify(Infinity) is `null`.
const CAPTURE_SCRIPT = `(() => {
  function describeElement(el) {
    if (el.id) return '#' + el.id;
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && node !== document.body && node !== document.documentElement) {
      let part = node.tagName.toLowerCase();
      if (typeof node.className === 'string' && node.className.trim()) {
        part += '.' + node.className.trim().split(/\\s+/).sort().join('.');
      }
      const parent = node.parentElement;
      if (parent) {
        const siblings = Array.prototype.filter.call(parent.children, (c) => c.tagName === node.tagName);
        if (siblings.length > 1) part += ':nth-of-type(' + (siblings.indexOf(node) + 1) + ')';
      }
      parts.unshift(part);
      node = node.parentElement;
    }
    return parts.join(' > ') || el.tagName.toLowerCase();
  }

  const anims = document.getAnimations();
  const out = [];
  for (const anim of anims) {
    const effect = anim.effect;
    if (!effect || !effect.target) continue;
    const el = effect.target;
    const timing = effect.getTiming ? effect.getTiming() : {};
    const cs = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const isTransition = typeof anim.transitionProperty === 'string';
    const kind = isTransition ? 'transition' : 'animation';
    const name = isTransition
      ? (anim.transitionProperty || cs.transitionProperty || 'transition')
      : (anim.animationName || cs.animationName || '');
    let duration = timing.duration;
    if (typeof duration !== 'number') duration = parseFloat(duration) || 0;
    let delay = timing.delay;
    if (typeof delay !== 'number') delay = parseFloat(delay) || 0;
    let iterations = timing.iterations;
    iterations = iterations === Infinity ? 'infinite' : (typeof iterations === 'number' ? iterations : 1);
    // getComputedStyle's resolved timing-function is preferred over
    // effect.getTiming().easing: for CSS Animations, the WAAPI overall-
    // effect \`easing\` reports the spec default ("linear") rather than
    // the authored per-keyframe easing (verified live — an authored
    // \`animation-timing-function: ease-out\` resolved to
    // getTiming().easing === "linear" while getComputedStyle(el)
    // .animationTimingFunction === "ease-out", matching each keyframe's
    // own .easing). timing.easing is kept only as a fallback for a pure
    // WAAPI-created effect with no CSS backing (computed style would
    // report the property's initial value there, not the real easing).
    const easing = (isTransition ? cs.transitionTimingFunction : cs.animationTimingFunction) || timing.easing || 'ease';
    let keyframes = [];
    try {
      keyframes = (effect.getKeyframes ? effect.getKeyframes() : []).map((k) => ({
        offset: typeof k.offset === 'number' ? k.offset : null,
        transform: typeof k.transform === 'string' ? k.transform : null,
        opacity: k.opacity !== undefined ? String(k.opacity) : null,
        boxShadow: typeof k.boxShadow === 'string' ? k.boxShadow : null,
      }));
    } catch (e) { keyframes = []; }
    out.push({
      elementSelector: describeElement(el),
      elementClassName: typeof el.className === 'string' ? el.className : '',
      elementWidthPx: Math.round(rect.width),
      elementHeightPx: Math.round(rect.height),
      borderRadius: cs.borderRadius || '0px',
      inLandmark: !!(el.closest && el.closest('header, nav')),
      kind,
      animationName: name,
      durationMs: duration,
      delayMs: delay,
      easing,
      iterationCount: iterations,
      keyframes,
    });
  }
  return out;
})()`;

/**
 * One capture pass against an already-prepared (determinism-stripped) temp
 * capture URL: set viewport, (optionally) emulate reduced-motion, navigate,
 * trigger the moment (load), read getAnimations(). Viewport is set BEFORE
 * navigation (it does not require a loaded page) and `wait --load
 * networkidle` is deliberately NOT called — see the module doc's "second,
 * independent fix" paragraph: `open`'s own default load-event wait is
 * sufficient for these asset-free static fixtures (no @font-face/webfont
 * imports anywhere in the playground), and every extra agent-browser
 * subprocess call costs real wall-clock time that erodes the window for
 * catching a fast, load-triggered animation before it finishes and is
 * auto-removed from getAnimations().
 */
async function captureOnce(captureUrl, { reducedMotion }) {
  await runAgentBrowser(['set', 'viewport', '1280', '800']);
  // Set the emulated media EXPLICITLY for every pass, before navigation, so
  // this pass never silently inherits whatever media state the shared
  // agent-browser session already carries. Two upstream sources leave the
  // session emulating `prefers-reduced-motion: reduce`: a prior
  // runDesignMotion() call's own reduced-motion probe (below), and a
  // preceding scripts/design-floor.mjs run (which sets reduced-motion as its
  // determinism-envelope convention). The primary (default-motion) pass
  // forces `light` — it still never sets reduced-motion, honouring the
  // module-doc rule; the secondary probe forces `reduced-motion`, the ONLY
  // place in this file reduced-motion is set. captureAnimations() then resets
  // the session back to `light` in a finally after the probe, so the script
  // is self-contained and idempotent for every caller regardless of prior
  // session state (a second bare run, a run after design-floor.mjs, a
  // different route) with no caller-side `set media` reset required.
  await runAgentBrowser(['set', 'media', reducedMotion ? 'reduced-motion' : 'light']);
  await runAgentBrowser(['open', captureUrl]);
  const captureB64 = Buffer.from(CAPTURE_SCRIPT, 'utf-8').toString('base64');
  const stdout = await runAgentBrowser(['eval', '-b', captureB64]);
  // agent-browser's `eval` prints JSON.stringify(returnValue) + a trailing
  // newline — exactly one JSON.parse recovers the descriptor array.
  return JSON.parse(stdout.trim());
}

/**
 * Captures the variant's default (non-reduced) animation descriptors, plus
 * the reducedMotionRespected probe (a second, reduced-motion pass — see the
 * module doc). Navigates the given URL itself, via a prepared, determinism-
 * stripped temp copy (prepareMotionCaptureHtml) shared by both passes and
 * ALWAYS cleaned up in a `finally`, mirroring design-floor.mjs's temp-dir
 * discipline, regardless of capture success or failure.
 */
export async function captureAnimations(variantUrl) {
  const prepared = await prepareMotionCaptureHtml(variantUrl);
  try {
    const descriptors = await captureOnce(prepared.captureUrl, { reducedMotion: false });
    const reducedDescriptors = await captureOnce(prepared.captureUrl, { reducedMotion: true });
    const reducedMotionRespected = reducedDescriptors.every((d) => d.durationMs <= REDUCED_MOTION_TOLERANCE_MS);
    return { descriptors, reducedMotionRespected };
  } finally {
    // Reset the emulated media back to `light` so the reduced-motion probe
    // pass above never leaks `prefers-reduced-motion: reduce` into the shared
    // agent-browser session for the next caller. Combined with the explicit
    // `set media light` at the start of the primary pass (captureOnce), this
    // makes the script self-contained: no consumer has to reset media itself
    // to get a correct, idempotent manifest. The temp-file cleanup runs
    // regardless of whether the media reset itself succeeds.
    try {
      await runAgentBrowser(['set', 'media', 'light']);
    } finally {
      await prepared.cleanup();
    }
  }
}

/** Reads both live sources the cap evaluation needs — the contract's numeric ladder and the tokens' ease-out family — fresh on every call. */
export async function loadMotionLadder() {
  const [contractText, tokensText] = await Promise.all([
    readFile(DESIGN_CONTRACT_PATH, 'utf-8'),
    readFile(TOKENS_CSS_PATH, 'utf-8'),
  ]);
  return {
    ...resolveMotionLadder(contractText),
    easeOutFamilyValues: resolveEaseOutFamilyValues(tokensText),
  };
}

/**
 * The script's public contract: one variant URL in, the manifest JSON out
 * (see the module doc). Navigates to `variantUrl` itself.
 */
export async function runDesignMotion(variantUrl) {
  const [{ descriptors, reducedMotionRespected }, ladder] = await Promise.all([
    captureAnimations(variantUrl),
    loadMotionLadder(),
  ]);
  return buildManifest(variantUrl, descriptors, ladder, reducedMotionRespected);
}

function main() {
  const variantUrl = process.argv[2];
  if (!variantUrl) {
    console.error('Usage: node scripts/design-motion.mjs <variant-url>');
    process.exitCode = 1;
    return;
  }
  runDesignMotion(variantUrl)
    .then((manifest) => {
      console.log(JSON.stringify(manifest, null, 2));
    })
    .catch((err) => {
      console.error(err);
      process.exitCode = 1;
    });
}

const isMainModule = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (isMainModule) {
  main();
}
