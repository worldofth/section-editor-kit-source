# Evaluator Result: qfb-4-1

# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: not-applicable
  browser: passed
  overall: failed

## Phase 1 — Mechanical Checks

- **type-check** (`npm run type-check`): exit 0, clean.
- **lint** (`npm run lint`): exit 0, clean.
- **test** (`npm run test --`): exit 0. `134 test files / 2098 tests` all passing, including
  `scripts/design-motion.test.ts (15 tests)`. Matches the generator's claimed count exactly.
- **build** / **php-test**: not in this task's `validations` array — `not-applicable` per the task
  scoping (TS/node-only deliverable).

# Browser Checkpoints

browser_checkpoints:
  - description: "design:dev playground server up, throwaway animated variant (playground/website/home/variant-motion-smoke.html, deleted before handoff close) reachable at http://localhost:5173/website/home/variant-motion-smoke.html"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-4-1/handoffs/screenshots/checkpoint-01-motion-smoke-variant.png"
  - description: "node scripts/design-motion.mjs <variant-url> run end-to-end against the live variant: returns a non-empty animations inventory (the header-scoped infinite pulsing dot), with duration/easing/iterationCount surfaced, heuristics fired (pulsing-dot, severity error, 'in header/nav'), and capEvaluation populated against the live-resolved ladder (ceilingMs 1500, no flags tripped)"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-4-1/handoffs/screenshots/checkpoint-01-motion-smoke-variant.png"
  - description: "Determinism-envelope escape spot-check: primary pass never invokes 'set media reduced-motion' (confirmed by source read); manual replay of open→wait→set-viewport→CSSOM-neutralize→getAnimations() on the live page reproduces the script's own claimed transition (absent/duration-0 before neutralize, duration:1000/playState:running after) for the infinite element"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-4-1/handoffs/screenshots/checkpoint-01-motion-smoke-variant.png"
  - description: "Manifest determinism live spot-check: ran the script twice against the same live URL, diffed the two JSON outputs"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-4-1/handoffs/screenshots/checkpoint-01-motion-smoke-variant.png"
  - description: "Cleanup: throwaway variant deleted, playground/index.html nav regenerated back to a clean diff (npm run design:nav is auto-invoked by design:dev and had recorded the throwaway page — restored via re-running the nav generator after deletion), dev server confirmed stopped by port probe (curl → exit 7 / connection refused, not by pgrep)"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-4-1/handoffs/screenshots/checkpoint-01-motion-smoke-variant.png"

All Phase 2 mechanics passed and the manifest captured is reproduced below for the record:

```json
{
  "variantUrl": "http://localhost:5173/website/home/variant-motion-smoke.html",
  "animations": [
    {
      "elementSelector": "header > span.eval-live-dot",
      "animationName": "eval-pulse",
      "durationMs": 1000,
      "easing": "ease-out",
      "iterationCount": "infinite",
      "keyframeSummary": "opacity"
    }
  ],
  "animatedElementCount": 1,
  "longestDurationMs": 1000,
  "infiniteCount": 1,
  "reducedMotionRespected": false,
  "findings": [
    {
      "antipattern": "pulsing-dot",
      "severity": "error",
      "elementSelector": "header > span.eval-live-dot",
      "snippet": "header > span.eval-live-dot — 8x8px dot with infinite \"eval-pulse\" animation in header/nav"
    }
  ],
  "capEvaluation": {
    "ladderDurationCeilingMs": 1500,
    "overLadderDurations": [],
    "offLadderEasings": [],
    "offLadderStaggers": [],
    "orchestrationCounts": { "animatedElementCount": 1, "infiniteCount": 1, "longestDurationMs": 1000 }
  }
}
```

Note the throwaway fixture I authored (`variant-motion-smoke.html`) contained **two** motion sources
deliberately: an infinite header-scoped pulsing dot AND a finite 400ms `ease-out` fade-in on the `<main>`
container. Only the infinite dot appears in the manifest above. That asymmetry is the seed of the High
finding below — it is not an artefact of my fixture, it reproduces deterministically and is explained in
Feedback item 1.

# Qualitative Feedback

feedback:
  - issue: "The determinism-envelope escape only works for infinite/looping animations. Any finite, page-load-triggered CSS animation (the idiomatic way to author a one-shot entrance/exit transition — exactly the design-contract's 'considered' tier example: 'Functional transitions — hover, focus, enter/exit — using token durations and easings') is silently invisible to this pass, indistinguishable in the output from a variant with no motion at all."
    why: |
      Root cause, confirmed live (not by inference): `determinism.css`'s `animation-duration: 0s
      !important` rule is part of the compiled `playground.css` bundle loaded via the page's `<head>
      <link>` — it is active from the very first paint, before any `agent-browser eval` can run. A
      finite CSS animation authored to fire automatically on load (no JS re-trigger) therefore runs its
      single iteration to completion at 0ms *during initial layout*, i.e. before the script's
      `NEUTRALIZE_SCRIPT` deletes the offending CSSOM rule. By the time `CAPTURE_SCRIPT` runs,
      `getAnimations()` has already auto-removed the finished animation (browsers drop finished,
      non-fill-retained CSS Animations from `getAnimations()`), and the element's computed style has
      already settled to the animation's final keyframe.

      I reproduced this directly, isolating it from my own fixture's specifics:
      1. `getComputedStyle(mainEl).opacity` read `"1"` (the fade-in's *final* keyframe value) immediately
         after `open` + `wait --load networkidle`, i.e. **before** `NEUTRALIZE_SCRIPT` ever ran — the
         animation had already completed under the still-zeroed envelope.
      2. Replaying the script's own sequence by hand (`open` → `wait --load networkidle` → `set viewport`
         → the exact `NEUTRALIZE_SCRIPT` payload → `getAnimations()`) returned only the infinite
         `eval-pulse` animation (`duration: 1000, playState: "running"`) — the finite `eval-fade-in`
         animation was absent, even measured *immediately* post-neutralize with no additional delay.
      3. Contrast: the infinite dot survives specifically because an `iteration-count: infinite`
         animation never reaches a "finished" state under any duration, so it is still live (with
         `duration: 0` initially) when the CSSOM rule is deleted, and the browser recomputes its timing
         from the newly-resolved style in place — WAAPI mid-flight duration updates apply to still-
         running animations but cannot resurrect one that has already finished and been GC'd from
         `document.getAnimations()`.

      This is architectural, not a race that a longer `wait` or reordered calls would fix: the browser
      applies the zeroed duration and completes the finite animation synchronously with initial style/
      layout, which happens before *any* JS the script could inject gets a chance to run, no matter how
      early `NEUTRALIZE_SCRIPT` fires after `open` resolves. A one-shot entrance transition is the exact
      motion shape the design-contract names as the 'considered' tier's defining example, so this is not
      an edge case — it is a blind spot in the pass's primary use case. It is also silent: nothing in the
      manifest signals "a finite animation may have already completed by capture time" the way the
      `limitations` array flags the rAF/canvas blind spot.
    suggestion: |
      The escape needs to happen before first paint, not after navigation settles. Two viable directions,
      both consistent with `agent-browser`'s existing surface (`agent-browser --help` lists `network
      route <url> [--abort|--body <json>]`): (a) intercept the compiled CSS response via `network route`
      and serve a rewritten body with the determinism rule already stripped, so the real
      `animation-duration` is in effect at the very first style calculation; or (b) if agent-browser
      exposes (or can be asked to expose) a pre-navigation/init-script hook (Playwright's
      `addInitScript` equivalent), inject the CSSOM-deletion logic there instead of post-`open`. At
      minimum, until the escape is fixed, add an explicit `limitations` bullet naming this: finite,
      page-load-triggered animations that complete before the neutralize step runs are invisible to this
      pass, so an empty (or partial) `animations` array does not prove the variant has no motion — only
      that no *currently-live* animation was found at capture time.
    files: ["scripts/design-motion.mjs"]

# Verdict
verdict: iterate
iteration: 1
next_step: generator

## Four Task-Specific Audits (Phase 3)

### 1. Subprocess-Injection Audit — PASS

Bundled sweep (`rg -F` for `exec(`, `execSync(`, `execFileSync(`, `spawnSync(`, `shell: true`,
`shell:true`, `;`-chained with a completion marker):

```
$ rg -F 'exec(' scripts/design-motion.mjs        → (no output; only re.exec( matches on the string
                                                     iterator, not child_process.exec)
$ rg -F 'execSync(' scripts/design-motion.mjs    → (no output)
$ rg -F 'execFileSync(' scripts/design-motion.mjs → (no output)
$ rg -F 'spawnSync(' scripts/design-motion.mjs   → (no output)
$ rg -F 'shell: true' scripts/design-motion.mjs  → 2 hits, both inside the file's own doc-comment
                                                     prose naming the forbidden pattern
$ rg -F 'shell:true' scripts/design-motion.mjs   → (no output)
SWEEP_DONE exit=1
```

Structural read confirms: every subprocess call funnels through the single `runAgentBrowser(args)`
(line 564) → `execFileAsync('agent-browser', args, { maxBuffer: MAX_BUFFER })` (line 565), `execFile`
via `promisify` — never `exec`/`execSync`/`execFileSync`/`spawn({shell:true})`. All six call sites
(lines 690–701: `open`, `wait`, `set viewport`, `set media reduced-motion`, the two `eval -b` calls) pass
their subcommand + flags + base64 payload as positional array elements, never string-concatenated.
`MAX_BUFFER = 32 * 1024 * 1024` (line 155) applies uniformly at the single funnel. No partial
application — no adjacent call site uses a forbidden form. Clean.

### 2. Determinism-Envelope-Escape Audit — CONFIRMED finding (see Feedback item 1)

- **(a) No `set media reduced-motion` in the primary capture path**: confirmed. The only call site
  (`scripts/design-motion.mjs:696`) is gated behind `if (reducedMotion)` inside `captureOnce`, and
  `captureAnimations` (line 712–717) calls `captureOnce(variantUrl, { reducedMotion: false })` first for
  the descriptors that feed the manifest's substantive facts, and only sets `reducedMotion: true` for the
  *second*, separate `reducedMotionRespected`-probe pass. The `rg -F 'reduced-motion'` sweep (10 hits) is
  entirely doc-comment prose plus this one correctly-gated call site.
- **(b) determinism.css neutralisation mechanism matches the handoff's stated choice**: confirmed by
  reading `NEUTRALIZE_SCRIPT` (lines 574–598) — CSSOM `deleteRule()` targeting the specific
  `*, ::before, ::after { animation-duration: 0s !important; ... }` rule, recursing into grouping rules.
  Read `playground/determinism.css` directly and confirmed the live selector text (`*, *::before,
  *::after`) and declaration block match what the purge regex targets (`/::before/` + `/::after/` in
  `selectorText` + `/animation-duration\s*:\s*0s\s*!important/i` in `cssText`). Matches the handoff's
  narrated mechanism exactly, including the correctly-reasoned rejection of the `revert` alternative.
  The script does **not** edit `playground/determinism.css` or `playground.css` on disk — confirmed via
  `git status` showing no modification to either file after the live smoke.
- **(c) Behavioural proof — non-empty inventory for animated variant**: satisfied for the infinite
  animation in my fixture (see Phase 2 checkpoints), but the audit also asks to confirm the manifest
  "surfaces the real inventory rather than a misleading hardcoded subset" — my supplementary live
  reproduction (Feedback item 1) shows the inventory is real but **incomplete by architecture** for
  finite/one-shot animations, which is the substantive finding driving the `iterate` verdict.

### 3. Heuristic-Port-Fidelity Audit — PASS

Cross-checked `scripts/design-motion.mjs`'s three detectors against
`/home/tom/projects/frontend-ai-examples/impeccable/cli/engine/rules/checks.mjs` (the canonical
`checkMotion`/`collectMarqueeKeyframes`/`scanCssTextForPulsingDot`/`isRoundDotRadius` source) and
`detect-text.mjs` (the markup-corpus regex mirror):

- **bounce-easing**: source overshoot gate is `y1 < -0.1 || y1 > 1.1 || y2 < -0.1 || y2 > 1.1`
  (`checks.mjs:496-497`) over a `cubic-bezier(x1,y1,x2,y2)` match; the port's `detectBounce` (line 300)
  checks `bezier[1] < -0.1 || bezier[1] > 1.1 || bezier[3] < -0.1 || bezier[3] > 1.1` over the same
  4-tuple parse (index 1 = y1, index 3 = y2) — identical thresholds. Name regex
  `/bounce|elastic|wobble|jiggle|spring/i` and the `animate-bounce` Tailwind class check both match the
  source verbatim.
- **marquee**: source's `collectMarqueeKeyframes` (`checks.mjs:1027-1059`) requires `travelPct >= 20`
  from percentage `translateX`/`translate3d` samples only, with a single-sample exclusion when the body
  also contains `scale(` or `opacity:`. The port's `detectMarquee` (line 320) + `extractXTravelSamples`
  (line 227) reproduce both the `>= 20` threshold and the single-sample + scale/opacity exclusion
  (via `keyframesHaveProperty`), correctly translated from source-text matching to keyframe-object
  matching. Infinite-only gating matches (`iterationCount !== 'infinite'` early return).
- **pulsing-dot**: source's `isRoundDotRadius` (`checks.mjs:1147-1155`) — `>=40%`, or px `>=999` or
  `>=0.4*min(w,h)` — is reproduced verbatim in the port's `isRoundRadius` (line 243). The 2-16px
  both-axes gate, the opacity/box-shadow/scale-varies-OR-name-matches-`/pulse|blink|ping/i`-OR-Tailwind-
  class disjunction, and the `severity: 'error'` + `' in header/nav'` label promotion inside a landmark
  (`scanCssTextForPulsingDot:1304-1310`) all match the port's `detectPulse` (line 345) structurally,
  adapted correctly from a multi-candidate-per-selector CSS-text scan to a single resolved
  `getAnimations()` descriptor per finding.
- The documented Deviation (native `<marquee>` markup branch out of scope, ported CSS-animation branch
  only, recorded in `limitations`) is a reasonable, explicitly-recorded translation — `getAnimations()`
  genuinely cannot see native `<marquee>` scroll behaviour, and the static `design-floor.mjs` detector
  already covers that branch. No silent divergence found.

### 4. Deterministic-Manifest + Cap-Evaluation Audit — PASS

- **(a) Byte-stability**: `design-motion.test.ts`'s "manifest assembly" describe block passes
  (`npm run test -- scripts/design-motion.test.ts` included in the full green run). I additionally
  re-verified live: ran `node scripts/design-motion.mjs <same-url>` twice and `diff`'d the two JSON
  outputs — zero diff, confirming idempotence beyond the fixture-driven proof.
- **(b) Heuristics fire on tripping fixture, silent on clean**: confirmed by the passing test suite
  (bounce/marquee/pulse each assert on `bad-animated.json`'s named descriptors; `clean.json` asserts
  `runHeuristics(clean)` is `[]`).
- **(c) Cap-evaluation reads the live numeric ladder, not a frozen/qualitative source**: read
  `resolveMotionLadder`'s regex (line 406-409) and confirmed against a direct read of
  `.context/frontend/subjects/wp-component-editor/design-contract.md:73`, which contains the literal
  prose `"(250/400/1000/1500ms, ease-out family, staggers 25-150ms)"` — the regex's expected shape
  matches exactly, and the qualitative `### motion` budget-axis block (lines 307-313, the
  restrained/considered/maxed prose) is a *separate* section the script never reads for numeric caps.
  `resolveEaseOutFamilyValues` reads `src/styles/tokens.generated.css`, and I confirmed the three
  `--sek-ease-out*` custom properties exist there with literal `cubic-bezier(...)` values, matching the
  Deviation's stated rationale. `evaluateCaps`'s returned object (confirmed both via the test suite and
  my live manifest above) has no `level` key and its JSON contains none of `restrained`/`considered`/
  `maxed` — verified structurally by the test and observationally in my live capture's `capEvaluation`.
