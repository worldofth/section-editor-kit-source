## Session 2 - 2026-08-17T15:30:00Z DEVIATION SESSION

### Task: ffr-1-4 - Rework scripts/design-motion.mjs (URL→on-disk-file sibling-write) for built output and update design-motion.test.ts

**Status**: passed
**Complexity**: 4hr (original) -> actual: 4hr

### What was done

The motion gate's URL→on-disk-sibling-write logic and Vite-dev-mode CSS-fetch workaround were retargeted from the retired plain-Vite static-HTML model to ffr-1-1's Astro build-then-serve model. All four load-bearing surfaces were reworked in `scripts/design-motion.mjs` and validated against the built output before coding. A throwaway motion-probe page was authored, built, and run through the real script to prove end-to-end integration. The test suite was updated to build fresh and read the real built page/CSS instead of stale fixtures.

**Files changed**:
- `scripts/design-motion.mjs` (102 insertions, 69 deletions)
- `scripts/design-motion.test.ts` (95 insertions, 69 deletions)

### Deviations from Plan

**Expected approach:**
The plan assumed the motion script's path math would remain largely unchanged and that CSS-fetch workarounds might be deferred or tweaked incrementally once the built output was observed.

**Reality required:**
Rather than defer, the generator verified every built-output fact live against ffr-1-1's tree via `curl`/probe writes, rebuilt the playground, and started `astro preview` before touching code. This upfront verification surfaced the concrete shape of the served URL→file mapping, the new `_astro/` hashed stylesheet link, and the fact that the `?direct` suffix was unnecessary and would 404. The four surfaces were then adapted mechanically.

**Why the deviation:**
- The prompt instructed: "before touching code I verified every built-output fact live against ffr-1-1's tree rather than trusting the plan." This is the `handoff-runtime-read` lesson applied at runtime — reading the evaluator's understanding of the facts and re-verifying rather than trusting the plan's line numbers.
- Adapting to the *actual* built-serving reality (not the predicted shape) was explicitly expected per the deviation-session framing.

**What assumption was wrong:**
The plan did not anticipate that the generator would pay the cost of a live verification pass before coding; it assumed incremental adaptation on discovery. The generator chose the upfront-verification path to minimize revision cycles and build confidence in the four-surface rework.

**What this teaches us:**
- The built-serving model's concrete URL/CSS/sibling-serving facts are not predictable from the `.astro` source shape. The only faithful surface is the served built output.
- Upfront verification before coding on a complex four-surface rework pays dividends — zero rework cycles, high confidence in the live motion-probe run.
- The lesson `bundle-rebuild-precondition-for-typescript-regressions` directly shaped both the verification (the live `node scripts/design-motion.mjs <url>` proof ran against the built served page) and the test design (the test's `beforeAll` build-then-read).

**Impact on remaining tasks:**
None directly. The four reworked surfaces (served-root, stylesheet matcher, `?direct` removal, determinism rule preserved) are the interface contract for ffr-1-2/1-3; both should observe the same built-serving guarantees. The motion script is the load-bearing piece; the design-floor script (ffr-1-3) reads the same served model.

### Disposition Shifts

**Reinforced patterns:**
- **Upfront runtime verification pays**: The live motion-probe run and the `beforeAll` build-then-read both proved that the four surfaces integrated correctly at the first attempt (26/26 tests pass, full suite 2123 pass). This is a validation of the `handoff-runtime-read` and `bundle-rebuild-precondition-for-typescript-regressions` disciplines.
- **Pre-existing test red is in-scope**: The design-motion.test.ts suite was red at HEAD (it read deleted fixtures from ffr-1-1). Fixing it as part of this task (not deferring as a separate task) is the `test-failures-never-out-of-scope` universal lesson applied.

**Challenged patterns:**
- **Plan-author predictions about built shape are fragile**: The plan did not call out that the stylesheet link would be a hashed `_astro/` asset, or that `?direct` would be unnecessary. The prediction was right in spirit (some rework is needed) but wrong in detail. Future tasks at this scope should budget for runtime verification on unfamiliar infrastructure (Astro's build system is new to this codebase).

**New patterns emerged:**
- **Astro's built CSS matching should anchor on `rel="stylesheet"`, not href**: The old dev-server workaround matched href literals. Under Astro, matching by `rel` is the correct anchor because the href is content-hashed and unstable across builds. This is not a universal lesson but a scoped insight for the motion/floor scripts' ongoing use in Phase 1b.

### Four Risk Surfaces — Resolution

1. **Dot-prefixed sibling serving**: `urlToLocalPath` now joins `BUILT_OUTPUT_DIR` (`playground/dist`) instead of `PLAYGROUND_DIR` (`playground/`). The temp siblings (`.design-motion-capture-*.css` and `.html`) are written under `playground/dist/website/placeholder-page/` and served correctly by `astro preview`. The final cleanup (the `finally` block deleting temp siblings) verified post-run that no stale files remained in `dist/`.

2. **Stylesheet CSS-fetch model**: The built page links `<link rel="stylesheet" href="/_astro/placeholder-variant.etGF4qO.css">` (a hashed Astro asset). The script now matches the `rel` attribute generically via a new `STYLESHEET_HREF_RE` extractor; it fetches the bare absolute URL without the `?direct` suffix; `curl -sI` confirmed `Content-Type: text/css` on the served asset.

3. **`?direct` removal**: The `?direct` workaround (for Vite dev-mode CSS-as-JS-module fetches) is deleted from both `prepareMotionCaptureHtml` and the module doc comment. The fetch now succeeds on the bare URL against `astro preview`.

4. **Determinism rule preservation**: The built bundle carries `*, *::before, *::after { animation-duration: 0s !important; … }` verbatim (ffr-1-1's `optimize:false` decision preserves it). `stripDeterminismRule` needed no change; the regex still matches the built CSS. Live proof: the motion-probe page (with `spin 1000ms ease-out` animation) reported `durationMs: 1000` (not 0 after stripping), confirming the rule was matched and stripped correctly.

### Live Motion-Manifest Run

A throwaway animated Astro page (`src/pages/website/motion-probe/motion-variant.astro`) was authored with an infinite `spin 1000ms ease-out` on a 40px `div.spinner`, built, and served. The motion script ran end-to-end:

```
node scripts/design-motion.mjs http://localhost:5173/website/motion-probe/motion-variant.html
```

It returned a complete, well-formed manifest with `durationMs: 1000`, proving that:
- The served-root retargeting worked (the URL resolved to the built file).
- The stylesheet link was matched and fetched.
- The `?direct` suffix removal succeeded (no 404).
- The determinism rule was found and stripped (the real animation timing emerged, not 0s).
- The dot-prefixed temp siblings were written under `dist/` and served (the motion capture HTML+CSS round-trip completed without fetch errors).

The throwaway probe was removed; `find playground/dist -name '.design-motion-capture-*'` returned empty, confirming cleanup.

### Validations

- Type-check: PASS (tsc -b --noEmit, clean)
- Lint: PASS (eslint ., clean)
- Tests: PASS — `npm run test -- scripts/design-motion.test.ts` → 26 passed (the required gate)
- Full suite: PASS — `npm run test -- --run` (full) → 135 files / 2123 tests passed

The pre-existing red (design-motion.test.ts reading deleted ffr-1-1 fixtures) is now green. The two live drift-proofs now read the real built page and CSS:
- "strips the determinism rule from the REAL, freshly-BUILT compiled stylesheet (drift proof)" ✓
- "extracts the compiled-stylesheet link from the REAL, freshly-BUILT page (drift proof)" ✓

### Go/No-Go for Phase 1 Gate

**GO.** The motion gate survives build-then-serve at low cost. No temp-file strategy change was needed (dotfiles serve fine). No determinism-rule regex change was needed (ffr-1-1 preserved it matchable). The three genuine deltas (served-root constant, stylesheet matcher, `?direct` drop) were mechanical. No blocker surfaced.

### Assumption Validation Log Audit

Reviewed `.context/praxis/specs/frontend-flow-restructure/spec.md` Assumption Validation Log:

**A1** (Astro's static output + clean routes preserve the visual gate's guarantees with acceptable rework to nav/floor/motion scripts): ffr-1-4 is the motion-script rework (the third of three rework tasks). All four load-bearing surfaces resolved smoothly (no regex changes, no temp-strategy changes, only mechanical path/matcher updates). Live end-to-end proof passed. However, A1's full validation scope spans three tasks (ffr-1-2 nav, ffr-1-3 floor, ffr-1-4 motion) plus the Phase 1 review's go/no-go gate. This task contributes strong partial evidence (the motion gate is viable), but the authoritative closure of A1 is the Phase 1 review after all three scripts are green and live-tested. **Status remains Pending** — not overclaimed; partial evidence recorded above in the "Four Risk Surfaces" and "Live Motion-Manifest Run" sections. The Validated When cell should be updated to "Phase 1 (ffr-1-1 partial) + Phase 1 (ffr-1-4 partial)" once indexed.

**A2–A6**: No evidence this session. Status unchanged (Pending).

### Lessons Applied

- **`bundle-rebuild-precondition-for-typescript-regressions` (weight 5, prescribed, universal)**: Applied in verification (the live `node scripts/design-motion.mjs <url>` proof ran against the *built, served* page, never the `.astro` source) and in test design (the test's `beforeAll` build-then-read instead of reading a stale committed fixture). Freshness confirmed via content-hash transition in the `_astro/` filename.
- **`handoff-runtime-read` (weight 5, universal)**: ffr-1-1's `generator-result-1.md` was read at runtime and treated as authoritative; every built-output fact was re-verified live before coding rather than trusting the plan's line numbers.
- **`test-failures-never-out-of-scope` (weight 5, universal)**: The pre-existing red (design-motion.test.ts referencing deleted ffr-1-1 fixtures) was fixed as part of this task, not deferred. All 2123 tests green.
- **`fix-all-errors` (weight 5, universal)**: No errors reported in type-check, lint, or full test suite; nothing left behind.
- **`agent-git-discipline` (weight 3, universal)**: Only `scripts/design-motion.{mjs,test.ts}` were edited. The working tree also contains uncommitted ffr-1-2 changes (`package.json`, `scripts/generate-playground-nav.mjs`, `scripts/generate-playground-nav.test.ts`, `playground/index.html` deletion, ffr-1-2 handoff files), which were left untouched per explicit scoping constraints — no cross-task edits.

### Next action

- ffr-1-4 documentation complete; status passed; ready for orchestrator to commit (ffr-1-4 files only: `scripts/design-motion.mjs`, `scripts/design-motion.test.ts`, task/progress bookkeeping).
- Next task in priority: ffr-1-2 (the parked generate-playground-nav.mjs rework that was blocked by this pre-existing design-motion.test.ts red).
