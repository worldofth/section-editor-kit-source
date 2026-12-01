## Session 004 - 2026-08-17T16:30:00Z DEVIATION SESSION

### Task: ffr-1-3 - Rework scripts/design-floor.mjs for built Astro pages and update design-floor.test.ts
**Status**: passed
**Complexity**: 2hr (actual: 1hr)

### What was done

The generator confirmed that `scripts/design-floor.mjs` required no functional rework for the Astro-built-output model. The wrapper was already built-model-agnostic in its executable logic: it passes the variant URL opaquely through to `agent-browser open`, contains no served-root constant, has no path-join logic, and strips stylesheets generically by tag/attribute (not by matching a literal href). The test file `scripts/design-floor.test.ts` was already green at HEAD and needed zero changes — it never navigates a playground URL; it runs pre-flattened detector inputs against the live design contract.

Two prose reconciliations were made (comment-only edits):

1. **Public contract doc-comment block (lines 55–57):** Rewrote to name the built-output page path (`playground/dist/<target>/<page>/<variant>.html`) and served URL explicitly per ffr-1-1's contract, and added an explicit note that the three-segment form is a canonical example, not a depth limit — deeper altitude nesting requires no wrapper change because the wrapper never parses the URL's path.

2. **FLATTEN_SCRIPT comment block (lines 144–149):** Corrected to describe the Astro-compiled, content-hashed, root-absolute stylesheet href (`/_astro/<hash>.css`) instead of the retired plain-Vite relative `playground.css` href. The href is now correctly described as root-absolute, resolved against the served origin — which is why it still can't resolve once the flattened HTML is written to a temp file on disk (the conclusion to strip it was already correct; only the rationale's specifics were stale).

### Deviations from Plan

**Expected approach (from task prompt):**
- Potentially: rework the `flattenVariant` function if it parsed the variant URL into path components
- Potentially: update `design-floor.test.ts` fixtures if they referenced playground URLs
- Potentially: update wrapper-related markdown or inline docs

**Reality required:**
- No executable code changed; only doc-comment reconciliations for stale model references
- No test changes; `design-floor.test.ts` was already green at HEAD

**Why the deviation:**
- **Evidence from generator handoff:** `flattenVariant` never parses the URL it's handed; it passes the variant URL straight through to `agent-browser open` as an opaque string, then flattens whatever DOM renders. Unlike `design-motion.mjs` (which retargets a served URL into an on-disk sibling-write path) or `generate-playground-nav.mjs` (which scans the served tree on disk), `design-floor.mjs` has no served-root constant, no path-join logic, and no stylesheet-href regex to retarget.
- **Live proof:** Generator ran `npm run design:build` to build fresh Astro output, verified the served page's stylesheet link is `<link rel="stylesheet" href="/_astro/placeholder-variant.et1GF4qO.css">` (root-absolute, content-hashed, no `playground.css` literal), and confirmed `node scripts/design-floor.mjs <built-page-url>` exits cleanly with an 8-element findings array, matching the pre-edit run.
- **Task prompt authorization:** The task prompt explicitly authorized this outcome: "a near-no-op-with-evidence outcome is legitimate if that is what the code shows."

**What assumption was wrong:**
None. The plan correctly flagged the possibility that the wrapper might be already built-model-agnostic. Reality confirmed it was; the reconciliation was comment-only.

### Disposition Shifts

**Reinforced patterns:**
- **`regression-not-reproducible-is-a-valid-outcome`:** The core shape of this work is verbatim evidence that the wrapper's executable logic is already built-model-agnostic, the passing spec (design-floor.test.ts 3/3 green at HEAD), and a live bespoke run against a real built/served page as the user-actionable proof rather than a manufactured code change.

**Challenged patterns:**
- None. The assumption that "all three scripts need rework" was not challenged — it was validated as partially wrong (two needed substantial rework; this one didn't).

**New patterns emerged:**
- **Executable-logic-invariance across build models:** A script that never parses URLs or hardcodes served-root constants can survive build-model transitions without executable-logic changes; doc-comment reconciliations are sufficient. This is a boundary case, not the norm (ffr-1-4's motion script and ffr-1-2's nav script both needed functional rework).

### Validations

- Type-check: PASS (tsc -b --noEmit clean)
- Lint: PASS (eslint . clean)
- Tests: PASS (design-floor.test.ts 3/3, full suite 2123/2123)
- Build: PASS (astro build from scratch clean)

### Lessons Applied

- **`regression-not-reproducible-is-a-valid-outcome` (weight 5, universal):** The generator cited this lesson and applied it correctly — the handoff is grounded in verbatim evidence (the wrapper's executable logic is built-model-agnostic), the passing spec, and a live bespoke run against a real built/served page as user-actionable proof rather than a manufactured code change.

- **`handoff-runtime-read` (weight 5, universal):** The generator read ffr-1-1's, ffr-1-2's, and ffr-1-4's generator-result handoffs live to understand the sibling reference pattern (served-root constant, stylesheet-matcher rework, build-then-read test pattern) and confirmed `design-floor.mjs` had none of those same reworks to make — the comparison against those two handoffs is what let the generator distinguish "this file has no such constant/regex to rework" from "I forgot to rework it."

- **`bundle-rebuild-precondition-for-typescript-regressions` (weight 5, universal):** The live proof ran against a freshly `astro build`'d and `astro preview`'d `dist/` tree, rebuilt from scratch via `rm -rf playground/dist && npm run design:build` before both runs, never against a possibly-stale build or the `.astro` source — confirmed freshness via the content-hash filename on the served stylesheet link matching what the fresh build emitted.

- **`test-failures-never-out-of-scope` (weight 5, universal):** The full suite (not just the target file) was run both before and after the edit — 135/135 files, 2123/2123 tests, clean type-check, clean lint, both times. No red was encountered or passed through.

- **`fix-all-errors` (weight 3, universal):** Not applicable — no validation errors were encountered at any point in this task; the file was already fully green at HEAD.

### Next action

- ffr-1-3 status is `passed`; all Phase 1 task dependencies for ffr-1-review are satisfied (ffr-1-1, ffr-1-2, ffr-1-3, ffr-1-4 all passed)
- Next task is `ffr-1-review` (Phase 1 review gate)
