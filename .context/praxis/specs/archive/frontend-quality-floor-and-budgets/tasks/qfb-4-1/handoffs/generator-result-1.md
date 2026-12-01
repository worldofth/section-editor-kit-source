# Generator Result — qfb-4-1

## What was implemented

`scripts/design-motion.mjs` — the getAnimations() motion-measurement pass for the frontend
quality-floor spec's Phase 4. Its public contract, exactly as scoped: **one variant URL in, manifest
JSON out, the script owns navigation.**

- CLI: `node scripts/design-motion.mjs <variant-url>`
- Import: `import { runDesignMotion } from './design-motion.mjs'; const manifest = await runDesignMotion(variantUrl)`

qfb-4-2 wires this exactly as a call (`runDesignMotion(url)`) — no ambient session state, no
pre-navigation assumption. The script does not call `agent-browser close`; session lifecycle stays
the caller's responsibility, mirroring `scripts/design-floor.mjs`.

### The determinism-envelope escape (verified live, and it corrected the static-context doc)

`motion-manifest-api.md` named two candidate mechanisms to neutralise `playground/determinism.css`'s
unconditional `!important` zeroing: inject a `revert`/`initial` override style, or remove the
determinism.css node. I verified the first candidate live and it is **semantically wrong**: per the
CSS cascade spec, `revert` rolls a property back to what it would be if the current origin
contributed **no rules at all**, not just the one offending rule — since `animation-duration`'s
CSS-spec initial value is itself `0s`, a `revert !important` override resolves right back to the
zeroed state. Verified: injecting it left a probe animation absent from `getAnimations()`, identical
to the unmodified envelope.

The second candidate ("remove the node") also doesn't apply literally: Tailwind v4's Vite plugin
(`@tailwindcss/vite`) bundles `playground.css`'s `@import`ed files (determinism.css,
tokens.generated.css) into **one compiled stylesheet** served as a single `<link>`, even in dev — so
determinism.css never exists as its own removable DOM node or `CSSImportRule`.

**Mechanism landed on and verified live**: locate the specific CSSOM rule determinism.css
contributes (`*, ::before, ::after { animation-duration: 0s !important; ... }`) inside
`document.styleSheets` and delete it via `CSSStyleSheet.deleteRule()`, recursing into any
`@layer`/`@media`/`@supports` grouping rule's own `deleteRule()` for robustness (the live variant's
rule happens to sit at the stylesheet's top level, not nested). Live verification transcript
(reproduced against `playground/website/home/variant-a.html`, `design:dev` on `:5173`): an injected
2s-linear-infinite probe animation reported `duration: 0` and was **absent** from `getAnimations()`
under the unmodified envelope; after the CSSOM deletion, the same probe reported
`duration: 2000, playState: "running"`. See `scripts/design-motion.mjs` lines 22-80 for the full
narrated mechanism (including the rejected `revert` path) and lines 574-597 (`NEUTRALIZE_SCRIPT`,
`purge()`) for the implementation.

### The manifest shape

Per `motion-manifest-api.md`'s shape: `variantUrl`, `animations[]` (elementSelector, animationName,
durationMs, easing, iterationCount, keyframeSummary), `animatedElementCount`, `longestDurationMs`,
`infiniteCount`, `reducedMotionRespected`, `findings[]`, `capEvaluation`, `limitations[]`. Assembled
by the pure `buildManifest()` (lines 525-556), which sorts animations by a stable composite key
(`cmpDescriptor`, field-by-field comparison — not a delimited string join, see Deviations) so the
manifest is byte-stable regardless of `getAnimations()`'s array order or fixture-array order (proven
in the test — both a same-input-twice run and a shuffled-input run produce byte-identical JSON).

### The three ported heuristics

Ported from Impeccable's `detect-text.mjs` (bounce regexes/bezier) and `checks.mjs`
(`collectMarqueeKeyframes`, `scanCssTextForPulsingDot`), re-implemented against rendered-computed
descriptors rather than source text (lines 296-373):

- **bounce-easing** (line 300): fires on Tailwind `animate-bounce`, a resolved animation name
  matching `/bounce|elastic|wobble|jiggle|spring/i`, or an overshoot `cubic-bezier` (control-point Y
  outside `[-0.1, 1.1]`) — thresholds copied verbatim from `checks.mjs`'s `checkMotion`.
- **marquee** (line 320): fires on an infinite animation whose keyframes travel ≥20% horizontally
  (percentage `translateX`/`translate`/`translate3d` samples only), with the same
  single-sample-plus-scale/opacity exclusion `collectMarqueeKeyframes` applies (reads as pulse
  instead). **Threshold-translation note (Deviation)**: the source's sibling `<marquee>`-element
  branch is markup-level, not measurable via `getAnimations()` — the static `design-floor.mjs`
  detector already covers it, so this pass only ports the CSS-animation branch; recorded in the
  manifest's `limitations`.
- **pulsing-dot** (line 345): fires on a tiny (2-16px both axes) round element (`isRoundRadius`,
  mirroring `isRoundDotRadius`'s ≥40% / ≥999px / ≥0.4×min(w,h) gates) on an infinite animation whose
  keyframes vary opacity/box-shadow/scale, or whose name/Tailwind class matches
  `/pulse|blink|ping/i` — severity promoted to `error` inside a header/nav landmark, matching the
  source exactly.

Live-verified end-to-end (not just fixture-driven): a throwaway smoke fixture with a header-scoped
8×8px round infinite-opacity dot correctly produced a `pulsing-dot` finding with `severity: "error"`
and the `"... in header/nav"` label (see Acceptance Reasoning).

### Cap evaluation (`evaluateCaps`, lines 443-483)

Resolves **both** live layers, never hardcoded:

- The **numeric committed motion ladder** is scanned from the live `design-contract.md` body via
  `resolveMotionLadder()` (line 406) — a regex over the ladder's parenthetical shape
  (`(250/400/1000/1500ms, ease-out family, staggers 25-150ms)`), not a line number. Throws a
  descriptive error if the shape drifts, rather than silently defaulting (unit-tested).
- The **ease-out family's literal cubic-bezier values** are resolved from the live
  `src/styles/tokens.generated.css` via `resolveEaseOutFamilyValues()` (line 429) — a
  **threshold-translation Deviation** (see below): the contract prose names "ease-out family" but
  carries no literal curve numbers, so the concrete comparison values come from the tokens file.
  `isEaseOutFamily()` (line 272) matches the bare `ease-out` keyword, an exact family-string match,
  or a cubic-bezier control-point comparison within a 0.01 tolerance.

Emitted flags: `overLadderDurations` (any `durationMs > ladderCeiling`), `offLadderEasings` (any
easing not in the ease-out family — deliberately overlapping the bounce heuristic's overshoot check,
per the task's "different lenses" framing), `offLadderStaggers` (a consecutive gap between distinct
delay values, across the whole variant, outside `[25, 150]`ms — see Deviations for the
whole-variant-scope simplification), plus `orchestrationCounts`
(`animatedElementCount`/`infiniteCount`/`longestDurationMs`) as the countable qualitative-level
bridge. **No `restrained`/`considered`/`maxed` verdict is ever emitted** — `capEvaluation`'s object
keys are asserted in the test to exclude `level` and its JSON is asserted to never contain those three
words (a structural, not just prose, guarantee).

### The reduced-motion probe

`reducedMotionRespected` is answered by a **second**, separate navigation pass
(`captureAnimations()`, lines 712-717) that neutralises determinism.css exactly as the primary pass
but additionally calls `agent-browser set media reduced-motion` — the **only** call site in the file
that command appears at (line 696), keeping the primary/default-motion pass's "must not call `set
media reduced-motion`" rule intact. `reducedMotionRespected` is true when every reduced-pass
animation's duration is ≤5ms (a small tolerance above the contract's literal "collapse to 1ms"). This
is a lightweight `getAnimations()`-timing comparison, distinct from — and NOT — the plan's *optional*
reduced-motion on/off **screenshot-diff render-proof**, which I deliberately skipped in this v1 (it
adds screenshot-capture + pixel-diff cost for a signal this cheaper probe already covers). Live-verified
both directions on the same throwaway fixture: `reducedMotionRespected: false` with no
`@media (prefers-reduced-motion: reduce)` rule authored, flipping to `true` after adding one that
collapses `animation-duration` to `1ms`.

### The fixtures

`scripts/__fixtures__/design-motion/bad-animated.json` (5 descriptors: a named-bounce animation, an
infinite 100%-X-travel ticker, a header-landmark infinite pulse dot, and two same-named animations at
delays 0/400ms to trip an off-ladder stagger) and `clean.json` (3 descriptors, all within-ladder,
none tripping any heuristic) — plain JSON, no HTML, matching the RAW animation-descriptor shape
`design-motion.mjs`'s browser capture produces.

## Files changed

- `/data/projects/wp-component-editor/scripts/design-motion.mjs` — new file (763 lines): the motion
  pass — pure heuristic detectors, pure cap evaluator, pure manifest assembler, pure
  contract/tokens parsers, and the impure agent-browser-driven capture path + CLI guard.
- `/data/projects/wp-component-editor/scripts/design-motion.test.ts` — new file (257 lines): Vitest
  suite (`// @vitest-environment node` at line 1), 15 tests across ladder resolution (live-contract
  drift proof), the three heuristics (fixture-driven), cap evaluation (fixture-driven), and manifest
  determinism (idempotence + order-independence).
- `/data/projects/wp-component-editor/scripts/__fixtures__/design-motion/bad-animated.json` — new
  fixture: 5 raw animation descriptors tripping bounce, marquee, pulse, an over-ladder duration, two
  off-ladder easings, and an off-ladder stagger.
- `/data/projects/wp-component-editor/scripts/__fixtures__/design-motion/clean.json` — new fixture:
  3 within-ladder descriptors tripping no heuristic and no cap flag.

No other files were touched. `scripts/design-floor.mjs`, the playground infra
(`vite.config.ts`/`playground.css`/`determinism.css`/the nav generator), and the `design` route SKILL
are all read-only references per the task's Boundaries — confirmed untouched via `git status`.

## Deviations

1. **The determinism-envelope escape mechanism (CSSOM `deleteRule`, not `revert`/`initial`).**
   `pre_approved: true, budget_counted: false` — this is the task's invited genuine-unknown design
   judgement. Full mechanism + live verification transcript is in "What was implemented" above and
   in `scripts/design-motion.mjs` lines 22-80. Notably this Deviation also **corrects**
   `motion-manifest-api.md`'s first-listed candidate (`revert`), which live testing showed reproduces
   the zeroed state rather than escaping it — recorded here rather than silently substituted, per the
   task's "pick and justify one; verify it live before finalising" instruction.

2. **`isEaseOutFamily`'s reliance on `src/styles/tokens.generated.css` as a second live source.**
   `pre_approved: false, budget_counted: true` — a threshold-translation Deviation per the task's
   heuristic-port guidance ("if a source threshold genuinely does not translate to the computed-style
   world, record the translation"). `design-contract.md`'s craft-floor prose names "ease-out family"
   but carries no literal cubic-bezier numbers (by design — the prose transcludes brand rules, not
   raw token values), so there is no way to compare a resolved `cubic-bezier(...)` easing against the
   family without a second live read. `tokens.generated.css` is the concrete source of those numbers
   (`--sek-ease-out` / `--sek-ease-out-cubic` / `--sek-ease-out-expo`), read fresh on every
   `loadMotionLadder()` call (line 726) exactly as the contract is. This does not violate "resolve
   from the live contract, not hardcoded" — both sources are read live, never frozen into the script.

3. **`offLadderStaggers` compares distinct delay values across the WHOLE variant, not scoped to a
   single semantic animation group.** `pre_approved: false, budget_counted: true` — the task names
   "a measured stagger outside 25-150ms is off-ladder" without specifying how to group animations
   into "a sequence" from raw `getAnimations()` data (there is no DOM/authoring signal distinguishing
   "these five elements are one staggered reveal" from "five unrelated elements that happen to have
   different delays"). I implemented the simplest defensible interpretation — distinct delay values
   (including 0, the common first-item anchor) across the entire descriptor set, sorted, consecutive
   gaps outside `[25,150]`ms flagged — and documented the known false-positive shape explicitly in the
   manifest's `limitations` array (`scripts/design-motion.mjs` line ~561) so a human reader at the
   qfb-4-2 gate is warned rather than misled by an unqualified flag.

4. **The native `<marquee>`-element branch of the marquee heuristic is out of scope for this pass.**
   `pre_approved: false, budget_counted: true` — `getAnimations()` cannot see a browser's native
   `<marquee>` scroll behaviour (it isn't a CSS/WAAPI animation), and the static `design-floor.mjs`
   detector already flags literal `<marquee>` markup via its flattened-DOM scan. Documented in the
   manifest's `limitations` rather than silently dropped.

5. **The optional reduced-motion screenshot-diff render-proof was skipped in v1.**
   `pre_approved: true` (the task explicitly scoped this as optional) `, budget_counted: false` — the
   required `reducedMotionRespected` manifest field is answered by the cheaper two-pass
   `getAnimations()`-timing probe instead (see "What was implemented" above); the screenshot-diff
   variant adds capture + pixel-diff cost for signal this probe already reasonably covers. Explicitly
   named here per the task's "if you skip it, say so in the handoff" instruction.

6. **`cmpDescriptor`/`cmpBySelectorThenName` sort keys use field-by-field comparison, not a
   delimiter-joined string.** `pre_approved: false, budget_counted: true` — an early draft joined
   sort-key fields with a ` ` separator (to guarantee no field-content collision); a Write-tool
   round-trip landed the literal NUL byte in the source file itself rather than an escape sequence,
   turning the file into non-text data (caught via `file`/`rg -a`, see the process reflection). Fixed
   by switching to a plain field-by-field comparator, which avoids the delimiter-choice problem
   entirely rather than picking a different delimiter. No behavioural change to the sort order itself
   (both are total orders over the same field tuple); this Deviation exists to record that the fix
   touched the sort implementation after initial authoring.

7. **`easing` capture prefers `getComputedStyle`'s resolved timing-function over
   `effect.getTiming().easing`.** `pre_approved: false, budget_counted: true` — discovered via the
   live end-to-end smoke, not anticipated in the design phase: for CSS Animations,
   `effect.getTiming().easing` reports the WAAPI overall-effect default (`"linear"`), not the
   authored per-keyframe easing (which lives in each keyframe's own `.easing` and in
   `getComputedStyle().animationTimingFunction`). The original fallback chain
   (`timing.easing || cs.animationTimingFunction || ...`) never reached the computed-style branch
   because `"linear"` is truthy. Verified live: an authored `ease-out` resolved to
   `getTiming().easing === "linear"` while `getComputedStyle().animationTimingFunction === "ease-out"`
   and each `getKeyframes()[i].easing === "ease-out"`. Fixed to prefer the kind-appropriate computed
   style property first, falling back to `timing.easing` only for a hypothetical WAAPI-only effect
   with no CSS backing (`scripts/design-motion.mjs` lines 636-645).

## Lessons applied

**`subprocess-injection-via-args-array`** (weight 3) — every `agent-browser` invocation funnels
through the single `runAgentBrowser(args)` (line 564), which calls
`execFileAsync('agent-browser', args, { maxBuffer: MAX_BUFFER })` (line 565) — `execFile` via
`promisify`, never `exec`/`execSync`/`execFileSync`/`spawn({shell:true})`. Every one of the six call
sites (lines 690, 691, 692, 696, 699, 701) passes its subcommand + flags + payload as positional array
elements — the URL, the `--load`/`networkidle` pair, the viewport dimensions, and the base64 eval
payloads are never string-concatenated. `MAX_BUFFER = 32 * 1024 * 1024` (line 155) applies uniformly
to the single funnel, not per-call-site. The four-pattern discipline comment sits near the first
invocation site (lines 108-121). Fresh `rg -F` sweep run as the literal last step before this handoff
(see Acceptance Reasoning) confirmed zero live matches for any forbidden pattern outside comments.

**`test-failures-never-out-of-scope`** (weight 5) — the tree was green at HEAD before this task
started (verified via the qfb-3-review session record). After implementation: `npx tsc -b --noEmit`
clean, `npx eslint .` clean, `npx vitest run` — **134 test files / 2098 tests, all passing** (including
the 15 new `design-motion.test.ts` tests) — plus a live `agent-browser` smoke of the full
`runDesignMotion()` pipeline end-to-end against a throwaway playground variant (deleted before
finishing; confirmed via `git status` that no stray files remain). Two real bugs surfaced and fixed
in scope during that live smoke (the `revert` mechanism and the easing-precedence bug, both in
Deviations above) rather than shipped-and-noted — the live-smoke requirement is exactly what this
lesson is for: proving the gate actually exercises the deliverable, not just the fixtures.

### Acceptance Reasoning

**Subprocess four-pattern discipline**:
- execFile-only: `scripts/design-motion.mjs:139` (`import { execFile } from 'node:child_process'`),
  `:145` (`const execFileAsync = promisify(execFile)`), `:565` (the only `execFileAsync(...)` call).
- Args-as-array: all six call sites (`:690, :691, :692, :696, :699, :701`) pass array literals.
- No-shell: no `{ shell: true }` anywhere in executable code (confirmed by the fresh sweep below).
- No-Sync: no `execSync`/`execFileSync` anywhere in executable code (confirmed by the fresh sweep
  below).
- `maxBuffer`: `MAX_BUFFER = 32 * 1024 * 1024` at `:155`, applied at the single funnel `:565`,
  documented inline at `:150-154`.
- Fresh sweep transcript (run immediately before writing this handoff, after all code changes
  including the easing-precedence fix):
  ```
  $ rg -F "execSync" scripts/design-motion.mjs
  //      `promisify`. Never exec, never execSync/execFileSync, never
  $ rg -F "execFileSync" scripts/design-motion.mjs
  //      `promisify`. Never exec, never execSync/execFileSync, never
  $ rg -F "spawn(" scripts/design-motion.mjs
  //      spawn({ shell: true }).
  $ rg -F "shell: true" scripts/design-motion.mjs
  //      spawn({ shell: true }).
  //   3. No shell — execFileAsync is never given `{ shell: true }`.
  ```
  Every match is inside the discipline's own doc comment (prose naming the forbidden patterns to
  explain the rule), matching the expected false-positive-on-prose outcome `rg -F` cannot filter —
  the same outcome qfb-2-1's iter-2 handoff documented for `design-floor.mjs`. Zero matches in
  executable code.

**Determinism-envelope escape**: mechanism at `scripts/design-motion.mjs:574-597`
(`NEUTRALIZE_SCRIPT`, recursive `purge()`); rationale and rejected-`revert` narration at lines 22-80.
Live verification: probe-element `getAnimations()` duration `0` (absent from the array entirely)
before the CSSOM deletion, `duration: 2000, playState: "running"` after — reproduced against
`http://localhost:5173/website/home/variant-a.html` via direct `agent-browser eval` calls before the
script was finalised, then re-confirmed end-to-end via `node scripts/design-motion.mjs
<throwaway-fixture-url>` after.

**Deterministic-manifest assertion**: `scripts/design-motion.test.ts` "manifest assembly" describe
block — "is byte-stable across two runs on the same input" (`JSON.stringify` equality) and "is
order-independent — a shuffled input produces the identical manifest" (feeds `buildManifest` a
reversed+rotated copy of the same descriptor array and asserts identical JSON output). Additionally
verified live (not just fixture-driven): running `node scripts/design-motion.mjs <url>` twice against
the same live playground variant and `diff`-ing the two JSON outputs produced zero diff.

**Heuristic + cap-evaluation assertions**: `scripts/design-motion.test.ts` — bounce
(`'bounce-easing fires on the bad fixture's named-bounce animation'`), marquee (`'marquee fires on
the bad fixture's infinite 100%-X-travel ticker'`), pulse (`'pulsing-dot fires on the bad fixture's
tiny infinite header/nav dot, promoted to error severity'`), clean-fixture no-findings, and the cap
evaluation's `'flags an over-ladder duration, off-ladder easings, and an off-ladder stagger on the bad
fixture'` / `'emits no flags on the within-ladder clean fixture'` / `'never emits a
restrained/considered/maxed level verdict'` tests. Live-verified beyond the fixtures too: the
end-to-end smoke against a throwaway playground fixture produced a real `pulsing-dot` finding with
`severity: "error"` for a header-scoped tiny infinite-opacity dot, and empty `offLadderEasings`/
`overLadderDurations` for a 400ms `ease-out` fade — both matching hand-computed expectations against
the live-resolved ladder (`ceilingMs: 1500`) and ease-out family.
