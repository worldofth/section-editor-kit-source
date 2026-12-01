# Progress Session 011 — qfb-4-1: getAnimations motion-manifest script

**Timestamp**: 2026-08-08T00:00:00Z  
**Task**: qfb-4-1 (Build the getAnimations motion-manifest script)  
**Status**: passed (Iteration 2)  
**Type**: deviation

## What Was Built

`scripts/design-motion.mjs` — the getAnimations() motion-measurement pass for the frontend quality-floor spec's Phase 4, capturing a deterministic per-variant motion manifest outside the `playground/determinism.css` envelope. The script is a pure CLI and importable module (contract: `node scripts/design-motion.mjs <variant-url>` or `import { runDesignMotion } from './design-motion.mjs'; const manifest = await runDesignMotion(variantUrl)`), with session lifecycle owned by the caller.

### The Motion Manifest Shape

The script emits JSON matching the `motion-manifest-api.md` contract: `variantUrl`, `animations[]` (elementSelector, animationName, durationMs, easing, iterationCount, keyframeSummary), `animatedElementCount`, `longestDurationMs`, `infiniteCount`, `reducedMotionRespected`, `findings[]` (heuristic antipatterns with severity and snippet), `capEvaluation` (ladderDurationCeilingMs, overLadderDurations, offLadderEasings, offLadderStaggers, orchestrationCounts), `limitations[]`. The manifest is byte-stable across repeated runs (verified via fixture-driven tests and live end-to-end double-run byte-diff).

### Determinism-Envelope Escape: Iteration 1 vs. Iteration 2

**Iteration 1 approach**: Post-navigation CSSOM `deleteRule()` targeting the specific `*, ::before, ::after { animation-duration: 0s !important; }` rule from the compiled stylesheet. Evaluated this live against `playground/determinism.css`; the mechanism correctly identified and deleted the rule from the CSSOM. However, the evaluator's live reproduction revealed a structural blindness: finite, no-fill, page-load-triggered animations (the design-contract's `considered`-tier defining example of "Functional transitions — hover, focus, enter/exit") complete their single 0s-duration iteration during initial style/layout, before any post-navigation `agent-browser eval` script can run. By the time the CSSOM rule was deleted, the finished animation was already garbage-collected from `getAnimations()`. Only infinite animations survived to be re-timed; finite animations were silently invisible.

**Iteration 2 fix**: Replaced post-navigation CSSOM deletion with a pre-navigation filesystem-level swap. The script now:

1. Fetches the real variant HTML and its linked `playground.css` URL via plain `fetch()` (same-origin localhost, no browser needed)
2. Re-fetches the CSS with Vite's `?direct` query suffix (required to get raw `text/css` instead of Vite's dev-mode `text/javascript` CSS-as-module transform)
3. Strips the determinism rule from the live-fetched CSS text via regex (same rule shape the CSSOM path targeted, just as string)
4. Writes the stripped CSS and a copy of the variant HTML (href rewritten to the stripped CSS) as hidden sibling files (dot-prefixed `.design-motion-capture-<nonce>.{css,html}`)
5. Navigates `agent-browser` to the temp HTML instead of the real variant
6. Because the served CSS was never duration-zeroed for this temp page, the first paint already uses the real authored timing — no post-navigation neutralise step needed

Both files are cleaned up in a `finally` regardless of success/failure. The manifest's `variantUrl` field always reports the real variant URL (the temp capture URL is internal).

An additional speed fix was applied: reordering `set viewport` before `open` (viewport doesn't require a loaded page) and dropping the redundant `wait --load networkidle` call (the bare `open`'s default load-event wait is sufficient for these static, webfont-less fixtures). This brought the open→eval round-trip from ~1.6s to ~0.4s, which was necessary for reliably capturing fast (250-400ms) load-triggered animations.

**Live verification (both iter-2 fixes together)**: Built a throwaway fixture with both an infinite header-scoped pulsing dot (1000ms) and a finite 400ms ease-out load-triggered fade-in on `<main>` — the exact asymmetric scenario the evaluator's iteration-1 repro used. `node scripts/design-motion.mjs <url>` now returns both animations in the manifest (iter-1 returned only the infinite one). Ladder-wide spot-check: individually tested all four committed ladder rungs (250/400/1000/1500ms) across 3 consecutive runs each, zero misses.

### The Three Ported Heuristics

Ported from Impeccable's `detect-text.mjs` and `checks.mjs`, re-implemented against rendered-computed-style descriptors (not source text), with thresholds copied verbatim:

- **bounce-easing**: Fires on Tailwind `animate-bounce`, an animation name matching `/bounce|elastic|wobble|jiggle|spring/i`, or a cubic-bezier with control-point Y outside `[-0.1, 1.1]` (thresholds from source's `checkMotion`).
- **marquee**: Fires on infinite animations whose keyframes travel ≥20% horizontally (percentage `translateX`/`translate`/`translate3d` samples only), with the same single-sample-plus-scale/opacity exclusion as `collectMarqueeKeyframes`. Native `<marquee>` markup is out-of-scope (getAnimations cannot see native scroll behaviour) and already covered by the static floor detector.
- **pulsing-dot**: Fires on tiny (2-16px both axes) round elements (≥40% radius / ≥999px / ≥0.4×min(w,h)) on infinite animations varying opacity/box-shadow/scale or whose name matches `/pulse|blink|ping/i`. Severity promoted to `error` inside header/nav landmarks, mirroring the source exactly.

Live end-to-end verification beyond fixtures: a throwaway smoke fixture with an 8×8px round infinite-opacity dot in a `<header>` correctly produced a `pulsing-dot` finding with `severity: "error"` and the `"... in header/nav"` label.

### Cap Evaluation Against Live Motion Ladder

Resolves both concrete layers (never hardcoded):

- The **numeric committed motion ladder** (250/400/1000/1500ms, ease-out family, staggers 25-150ms) is scanned live from `design-contract.md` via regex over the parenthetical shape; throws a descriptive error if the shape drifts.
- The **ease-out family's literal cubic-bezier values** are resolved from the live `src/styles/tokens.generated.css` via grep and property parsing (the contract prose names the family but carries no literal curve numbers by design — the tokens file is the concrete source).
- `isEaseOutFamily()` matches the bare `ease-out` keyword, exact family-string match, or cubic-bezier control-point comparison within a 0.01 tolerance.

Emitted flags: `overLadderDurations` (any duration > ceiling), `offLadderEasings` (any easing not in the ease-out family — deliberately overlapping the bounce heuristic's overshoot check per the task's "different lenses" framing), `offLadderStaggers` (a consecutive gap between distinct delay values across the whole variant outside 25-150ms). **Never emits `restrained`/`considered`/`maxed` verdicts** — `capEvaluation` is purely a factual inventory, not a qualitative judgement.

### Reduced-Motion Probe (Optional v1)

`reducedMotionRespected` is answered by a **second**, separate navigation pass using the same prepared temp URL that neutralises determinism.css exactly as the primary pass. This second pass additionally calls `agent-browser set media reduced-motion`, the only call site where this command appears (keeping the primary pass's "must not invoke set media" rule intact). `reducedMotionRespected` is true when every reduced-pass animation's duration is ≤5ms. This is a lightweight getAnimations-timing comparison, distinct from — and deliberately skipping — the plan's optional reduced-motion screenshot-diff render-proof (adds screenshot-capture + pixel-diff cost for signal this cheaper probe already covers).

### Fixtures

`scripts/__fixtures__/design-motion/bad-animated.json` (5 descriptors tripping bounce, marquee, pulse, over-ladder duration, off-ladder easing, off-ladder stagger) and `clean.json` (3 within-ladder descriptors tripping no heuristic or cap flag) — plain JSON, not HTML, matching the raw animation-descriptor shape the browser capture produces.

### Validation Results

- **type-check**: `npx tsc -b --noEmit` clean
- **lint**: `npx eslint .` clean
- **test**: `npx vitest run` — 134 test files / 2106 tests all passing (2098 from pre-existing suite + 8 new tests for iter-2's escape-mechanism pure helpers)
- **build**: not in task's validations array
- **agent-browser smoke**: Full end-to-end motion capture verified against live playground variant fixtures (infinite and finite animations both captured post-iter-2 fix; ladder rungs 250/400/1000/1500ms all captured reliably; reduced-motion probe correctly reports true/false; manifest byte-stable across runs)

## Deviations from Plan

1. **The determinism-envelope escape mechanism is now a pre-navigation filesystem swap, not CSSOM `deleteRule()`.**  
   `pre_approved: true, budget_counted: false` — This is the task's invited genuine-unknown design judgement (the analogue of Phase 2's flatten step). The iter-1 evaluator's finding (finite animations silently invisible) is exactly the kind of live verification this escape hatch anticipates. Full mechanism + live verification transcript is in `scripts/design-motion.mjs` lines 22–153 (module doc) and 657–760 (implementation). This Deviation also records that two evaluator-suggested mechanisms were tried and found non-viable in this environment: `agent-browser network route --body` registers successfully but the custom body is never fulfilled in agent-browser 0.9.1; no pre-navigation init-script hook exists on the CLI surface. Recorded so a future iteration does not re-attempt them from scratch.

2. **`isEaseOutFamily`'s reliance on `src/styles/tokens.generated.css` as a second live source.**  
   `pre_approved: false, budget_counted: true` — A threshold-translation Deviation per the task's heuristic-port guidance. `design-contract.md`'s craft-floor prose names "ease-out family" but carries no literal cubic-bezier numbers (by design — the prose transcludes brand rules, not raw token values), so there is no way to compare a resolved `cubic-bezier(...)` easing against the family without a second live read. Both sources are read live on every call, never frozen into the script.

3. **`offLadderStaggers` compares distinct delay values across the WHOLE variant, not scoped to a single semantic animation group.**  
   `pre_approved: false, budget_counted: true` — The task names "a measured stagger outside 25-150ms is off-ladder" without specifying how to group animations into "a sequence" from raw `getAnimations()` data. Implemented the simplest defensible interpretation — distinct delay values (including 0) across the entire descriptor set, sorted, consecutive gaps outside 25-150ms flagged — and documented the known false-positive shape explicitly in the manifest's `limitations` array so a human reader at the qfb-4-2 gate is warned rather than misled.

4. **The native `<marquee>`-element branch of the marquee heuristic is out of scope for this pass.**  
   `pre_approved: false, budget_counted: true` — `getAnimations()` cannot see a browser's native `<marquee>` scroll behaviour, and the static `design-floor.mjs` detector already flags literal `<marquee>` markup. Documented in the manifest's `limitations` rather than silently dropped.

5. **`cmpDescriptor`/`cmpBySelectorThenName` sort keys use field-by-field comparison, not a delimiter-joined string.**  
   `pre_approved: false, budget_counted: true` — An early draft joined sort-key fields with a ` ` separator; a Write-tool round-trip landed the literal NUL byte in the source file itself rather than an escape sequence. Fixed by switching to a plain field-by-field comparator, which avoids the delimiter-choice problem entirely. No behavioural change to the sort order.

6. **`easing` capture prefers `getComputedStyle`'s resolved timing-function over `effect.getTiming().easing`.**  
   `pre_approved: false, budget_counted: true` — Discovered via live end-to-end smoke, not anticipated in design phase. For CSS Animations, `effect.getTiming().easing` reports the WAAPI overall-effect default (`"linear"`), not the authored per-keyframe easing. Fixed to prefer computed-style first, falling back to `timing.easing` only for hypothetical WAAPI-only effects with no CSS backing.

7. **A new, second Deviation from iter-2: reordering `set viewport` before `open` and dropping the explicit `wait --load networkidle` call for speed.**  
   `pre_approved: false, budget_counted: true` — Not anticipated in the task's design phase; discovered live while chasing the evaluator's iteration-1 finding. Justified because these playground fixtures are static, hand-authored HTML with no webfont imports (confirmed by search) — `open`'s default load-event wait is sufficient. Live-verified reliable across all four ladder rungs (250/400/1000/1500ms), 3 consecutive runs each, zero misses.

8. **The optional reduced-motion screenshot-diff render-proof was skipped in v1.**  
   `pre_approved: true, budget_counted: false` — The task explicitly scoped this as optional. The required `reducedMotionRespected` manifest field is answered by the cheaper two-pass `getAnimations()`-timing probe instead; the screenshot-diff variant adds capture + pixel-diff cost for signal this probe already reasonably covers.

## Lessons Applied

**`subprocess-injection-via-args-array`** (weight 3): Every `agent-browser` invocation funnels through the single `runAgentBrowser(args)` (line 652 in iter-2), which calls `execFileAsync('agent-browser', args, { maxBuffer: MAX_BUFFER })` — `execFile` via `promisify`, never `exec`/`execSync`/`execFileSync`/`spawn({shell:true})`. Every call site passes its subcommand + flags + payload as positional array elements; the URL, base64 eval payloads, and viewport dimensions are never string-concatenated. Fresh `rg -F` sweep after all iter-2 edits confirms zero forbidden patterns in executable code (doc-comment prose naming the forbidden patterns is the expected false-positive shape, matching the `design-floor.mjs` precedent).

**`test-failures-never-out-of-scope`** (weight 5): The tree was green at HEAD before qfb-4-1 started. Post-iter-2 fix: `npx tsc -b --noEmit` clean, `npx eslint .` clean, `npx vitest run` — all 2106 tests passing. The iter-1 evaluator's High finding (finite animations invisible) is precisely this lesson's target: a live smoke exercising the deliverable surfaced a real bug, and it was fixed in scope during iter-2 rather than documented-and-shipped. Two real bugs surfaced during live smoke and were fixed in scope (the `revert` mechanism failure in iter-1 and the easing-precedence bug).

**`handoff-runtime-read`** (weight 4): The generator re-read qfb-3-1's handoff (looking for committed motion-budget prose) and qfb-2-1's handoff (looking for pinned detector version); cross-checked both against live source to verify no drift.

**`agent-git-discipline`** (weight 3): Confirmed via `git status` before finalising that no stray `.design-motion-capture-*` temp files or throwaway fixtures remained; all cleanup happened in the `finally` blocks and post-fixture-deletion `npm run design:nav` re-ran the nav generator to restore the playground/index.html diff to clean.

## Disposition Shifts

**Reinforced patterns**: 
- The "invite genuine unknowns at plan time and resolve them via live verification" pattern (the determinism-envelope escape was pre-approved as a judgement call; iter-1's live validation revealed the initial choice was wrong; iter-2 fixed it with a better mechanism). The pre-approved flag meant this was expected to need iteration.
- The "heuristic threshold translations from source text to computed style" pattern is confirmed doable — the three ported heuristics (bounce, marquee, pulse) all ported cleanly with thresholds copied verbatim, and the live smoke confirmed they fire correctly against real animated elements.

**Challenged patterns**: 
- The assumption that "post-navigation CSSOM manipulation can neutralise pre-paint determinism rules" is challenged. The architectural timing — the zeroed duration is applied before first paint, not after — makes post-navigation fixes fundamentally incomplete for any finite, page-load-triggered animation. The fix is structural (pre-navigation), not a reordering of post-navigation commands.

**New patterns**:
- "Filesystem-level CSS swapping as the transport mechanism for pre-navigation customization" — a pattern borrowed from the `design-floor.mjs` precedent (temp file, serve/read, cleanup in finally) and adapted to browser-served artefacts.
- "Double-pass capture with the same temp URL" — the primary pass and the reduced-motion probe both navigate to the same prepared temp URL, confirming each fresh `open` call is a genuine fresh navigation (not a same-URL no-op). Verified live by checking that the primary pass's duration output changes when a real `@media (prefers-reduced-motion: reduce)` rule is added.

## Assumption Validation Log

**A6: `delight` can be budgeted meaningfully beyond motion + compositional boldness**

- **Initial Status**: Assumed (low confidence)
- **Current Status**: Pending (partial evidence recorded)
- **Validated When**: Phase 4 (qfb-4-1) — partial
- **Validation Method**: Live end-to-end evaluation showed the motion manifest captures real animations (infinite and finite, after iter-2 fix) with accurate durations (250/400/1000/1500ms ladder rungs all captured), demonstrating the concrete motion-measurement half of the delight budget can be captured and evaluated at the gate.
- **Outcome**: Motion manifest is confirmed working as the motion-measurement arm of delight. The manifest accurately captures real authored durations and iteration counts for both infinite and finite animations. Remains Pending pending live variant authoring and human/model grading in Phase 5–6 for the remaining delight dimensions (compositional boldness, moment concentration).

No other rows in the AVL are affected by this task. A1–A5 were resolved in earlier phases; A6 receives its first evidence here.

## Diagrams

**Task's diagrams array**: `[architecture/frontend-quality-floor-flow.md]`

**Assessment**: No impact. The diagram is prescriptive, authored at spec time, and already shows the motion pass in the correct position ("motion pass — OUTSIDE determinism.css: getAnimations manifest + reduced-motion render-proof"). The task's deliverable (the motion script) aligns perfectly with the diagram's flow. The mechanism details (pre-navigation filesystem swap) are internal to the script and do not alter the phase flow or gate structure. No diagram edits needed.

## Summary

qfb-4-1 delivered a complete motion-manifest capture script with full unit test coverage, live end-to-end browser validation, and robust subprocess discipline. Iteration 1 discovered a structural blindness (finite animations invisible) via live evaluation; iteration 2 fixed it at the root cause (pre-navigation CSS swap instead of post-navigation CSSOM deletion). The manifest captures real motion, evaluates it against the live motion-budget caps from the design-contract, and remains byte-stable across runs. Eight deviations were recorded (seven from iter-1, one new from iter-2, but the iter-1 determinism-envelope Deviation was superseded); six are budget-counted. The script is ready for qfb-4-2 wiring.
