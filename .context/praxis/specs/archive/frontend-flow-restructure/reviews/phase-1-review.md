# Code Review: frontend-flow-restructure - Phase 1: Astro Playground Foundation

## Summary

Phase 1 migrated the `playground/` render surface from a plain-Vite static-HTML model to an **Astro build-then-serve** project, and reworked the three gate scripts and their Vitest specs to the built-output model, without touching any route SKILL. This phase boundary is the spec's explicit **go/no-go gate**: if the visual gate could not be made to survive Astro's served model at acceptable cost, the spec was to stop and rethink before Phase 2.

Four tasks landed:

- **ffr-1-1** (opus, human-review) — installed `astro@6.4.8` (pinned to share the repo's Vite 7), scaffolded `playground/astro.config.mjs` + an `src/` Astro tree, preserved the token + determinism layers, rewired the `design:*` npm scripts to `astro build` → `astro preview`, and proved byte-identical determinism via two agent-browser captures.
- **ffr-1-4** (opus, human-review) — reworked `scripts/design-motion.mjs` (the spec's riskiest integration: URL→on-disk-sibling temp-write + Vite-dev CSS-fetch workaround) for the built model across four named risk surfaces, and rebuilt `design-motion.test.ts` around a `beforeAll` fresh build.
- **ffr-1-2** (sonnet) — reworked `scripts/generate-playground-nav.mjs` from a fixed three-level `target/page/variant` walk into an unbounded-depth recursive scan of the built `dist/` tree, and authored a new 14-case `generate-playground-nav.test.ts`.
- **ffr-1-3** (sonnet) — reconciled `scripts/design-floor.mjs` (comment-only: the wrapper's executable logic was already built-model-agnostic).

The phase carried a **resequencing event**: ffr-1-2's iteration-1 evaluator correctly returned `iterate` because `design-motion.test.ts` was red at HEAD (it read a fixture ffr-1-1's migration deleted) — a failure owned by sibling ffr-1-4, outside ffr-1-2's boundary. By human decision the orchestrator ran ffr-1-4 ahead to clear the blocker; ffr-1-2 passed on iteration 2. This is assessed as a process finding below (Section 2, new-lesson recommendation).

All validations are green and the go/no-go verdict is **GO** (see Appendix A). Independent live reproduction of the determinism byte-identity proof, the floor run, and the motion run (including the determinism-escape against a real animation) all confirm the gate survives Astro at low, mechanical rework cost.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `playground/astro.config.mjs` | +82 (new) | PASS — `build.format:'file'` (1:1 URL→file), `server.port:5173` pinned, `tailwindcss({optimize:false})` + `cssMinify:false` (determinism-rule preservation, load-bearing) |
| `playground/src/pages/website/placeholder-page/placeholder-variant.astro` | +54 (new) | PASS — static subset (plain `class`, one `<slot>`, no `client:*`), imports `playground.css` token/determinism chain |
| `playground/src/components/PlaceholderCard.astro` | +15 (new) | PASS — slot primitive; the swap-a-child-into-parent-slot proof |
| `playground/.gitignore` | +11 (new) | PASS — excludes `dist/`, `.astro/`, `node_modules/` |
| `playground/index.html` | −50 (deleted) | PASS — retired plain-Vite artefact; nav now generated at gitignored `dist/index.html` |
| `scripts/design-motion.mjs` | +102/−69 | PASS — four risk surfaces reworked; determinism-escape via dot-sibling temp-write under `dist/`; `?direct` removed; `rel`-anchored stylesheet match |
| `scripts/design-motion.test.ts` | +95/−69 | PASS — `beforeAll` fresh build; freshly-BUILT drift proofs |
| `scripts/generate-playground-nav.mjs` | +253/−… (full rework) | PASS — unbounded recursive `scanGroup`; prunes `_astro`; heading cap at h6 |
| `scripts/generate-playground-nav.test.ts` | +198 (new) | PASS — 14 cases incl. 5-level altitude fixture |
| `scripts/design-floor.mjs` | +31/− (comment-only) | PASS — verified 100% comment-only diff; executable logic unchanged |
| `package.json` | +5/−… | PASS — `design:build` = `astro build --root playground && npm run design:nav`; `design:dev` = build-then-preview |
| `eslint.config.js` | +1/−1 | PASS — `**/.astro/**` ignore glob for Astro cache |
| `package-lock.json` | large | PASS — Astro 6.4.8 + transitive deps, single hoisted Vite 7 |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` (`tsc -b --noEmit`) exit 0 |
| Lint | PASS | `npm run lint` (`eslint .`) exit 0 |
| Tests (scripts/) | PASS | 68/68 across 6 files (nav 14, floor 3, motion 26, + generators/lint-config) |
| Tests (full) | PASS | 135 files / **2123/2123** |
| Build (plugin) | PASS | `npm run build` (`tsc -b && vite build`) exit 0 — no regression from adding Astro |
| Build (Astro) | PASS | `rm -rf playground/dist && npm run design:build` exit 0; emits `dist/website/placeholder-page/placeholder-variant.html` + `dist/_astro/placeholder-variant.et1GF4qO.css` + generated `dist/index.html` |

Phase-specific live checks (independently reproduced this review — see Appendix A): determinism byte-identity PASS (md5 `19daed96b31056bf1a933463ea338439`, byte-identical and matching session-001's recorded hash cross-session); token layer PASS (`rgb(72,100,85)` = `#486455` at first paint); zero `<script>` tags PASS; live floor run PASS (8-element findings array, no temp leaks); live motion run PASS (well-formed manifest, dot-siblings written under `dist/` and cleaned up); live motion run against an animated probe PASS (`longestDurationMs: 1000` emergence — determinism-escape proven).

## What's Good

- **The go/no-go gate was taken seriously.** ffr-1-1 and ffr-1-4 (the two highest-risk tasks) were opus + `requires_human_review`, and every built-output fact was verified live against the real served tree before coding rather than trusting the plan's predicted shape (`handoff-runtime-read`, `bundle-rebuild-precondition-for-typescript-regressions`). ffr-1-4's generator authored a throwaway animated probe, built it, and ran the real motion script end-to-end (`durationMs:1000`) to prove the determinism-escape before declaring GO.
- **The determinism residual risk is guarded in CI.** `optimize:false` is load-bearing (the default `@tailwindcss/vite` lightningcss pass downlevels `::before`/`::after` to legacy single-colon form, leaving the rule applying but no longer matching `DETERMINISM_RULE_RE`). `design-motion.test.ts` now runs `npm run design:build` in `beforeAll` and asserts the freshly-BUILT compiled CSS still matches — so a future toolchain bump that re-collapses the pseudo-elements reddens the suite instead of silently defeating the motion gate.
- **Recursive-generic over fixed-vocabulary (ffr-1-2).** The nav scan was generalized to an unbounded-depth `scanGroup` driven by the actual on-disk tree, with structural pruning (`no *.html beneath` → drop, so `_astro/` disappears without a name-based exclusion) and a 5-level altitude fixture proving it. A clean cross-domain application of `section-callsites-must-mirror-reconciliations-recursive-descent` (born in the React sections data-layer) to a filesystem scanner.
- **Honest near-no-op (ffr-1-3).** The generator resisted pattern-matching on the plan's heavy line-refs, proved `flattenVariant` is URL-opaque and build-model-agnostic, and produced a comment-only diff with a live wrapper run as evidence (`regression-not-reproducible-is-a-valid-outcome`). Verified this review: the `design-floor.mjs` diff filtered to non-comment lines is empty.
- **The cross-task test-ownership tension was diagnosed, not papered over.** ffr-1-2's iter-1 evaluator ran a `git stash` A/B against HEAD, confirmed the `design-motion.test.ts` red was pre-existing and owned by ffr-1-4, respected the edit boundary, refused to pass with `baseline:true`, and handed the orchestrator a three-option in-pipeline blocker. Textbook `out-of-scope-validation` + `test-failures-never-out-of-scope`.
- **Subprocess discipline and cleanup rigor.** Both `.mjs` gate scripts funnel every `agent-browser` call through a single `execFile`-array helper with a uniform 32 MB `maxBuffer`, and the motion script's temp dot-siblings are removed in a `finally` (verified: no `.design-motion-capture-*` left in `dist/` after live runs).

---

## Section 1: Code Findings

Issues found in the code changes. Categorized by severity, numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — Assumption Validation Log row A1 still reads `Pending`; the GO verdict is exactly the evidence that closes it.** (`spec.md`, AVL table, A1 row.) A1 ("Astro's static output + clean routes preserve the visual gate's guarantees with acceptable rework to the nav/floor/motion scripts") is the phase's load-bearing assumption. Its `Current Status` is still `Pending` with `Validated When` marked "partial", carrying grounded partial evidence from ffr-1-1..1-4. This review's independent live go/no-go (Appendix A: byte-identical determinism, live floor + motion runs, all four motion surfaces, the animated-probe determinism-escape) is the aggregate evidence that closes A1 to **Confirmed**. Per the template's assumption-validation dimension, an unchanged `Pending` row for a now-validated assumption is a Medium finding. **Routing:** on an APPROVE/GO the review-fix step is skipped, so the **documentation step** performs the A1 closure edit (flip `Current Status` → `Confirmed`; record the go/no-go closure in the `Outcome` cell) — this is explicitly in the ffr-1-review documentation prompt's scope ("If A1 still reads `Pending` after a GO verdict, flag it … Run `git diff -- spec.md` if you edit it"). A small `spec.md` edit, not a code change.

### Low (L)

**L1 — The inline coordination marker in `generate-playground-nav.mjs` uses a non-canonical `(open, <task>)` form that the register sweep grep misses.** (`scripts/generate-playground-nav.mjs:8`.) The source-inline marker reads `COORDINATION-NOTE (open, ffr-1-2):`, whereas the canonical greppable form the carry-forward register relies on is `COORDINATION-NOTE (open):`. A canonical `rg 'COORDINATION-NOTE \(open\)'` sweep of the **source tree** (the exact sweep a future Phase 7 / ffr-7-1 or a later review would run to find what still needs reconciling) does not match this line. The note is **not lost to this review** — the session-003 and documentation-result copies use the canonical `(open):` form, so the register catches it — but the inline copy is invisible to a source-tree sweep. Fix: normalize the inline marker to `COORDINATION-NOTE (open): [ffr-1-2] …`. (Isolated to the nav script; the other infra files carry `DRIFT-GUARD` headers, not inline open markers.)

**L2 — The generated nav shell (`dist/index.html`) is unstyled and no phase currently owns re-styling it.** (`scripts/generate-playground-nav.mjs`, `renderIndexHtml`.) The stylesheet `<link>` was deliberately dropped (pre-approved deviation): Astro compiles `playground.css` into per-page content-hashed `_astro/<entry>.<hash>.css` bundles with no stable path a raw-HTML-writing generator can target. The page is fully functional for its load-bearing purpose (every variant link resolves to a correct, stable, direct route) and the drop is documented in the file's own HTML comment. This is not a gate defect. Flagged Low so a later phase (7 init-scaffold or 8 support-routes/library) can decide whether the human-browseable index deserves a stable styled shell (e.g., a committed static stylesheet the generator can link, outside Astro's hashed pipeline). Forward-routed, not a blocker.

### Process Observations

#### Common Friction Points

- **Astro-major ↔ Vite-pin coupling and npm ERESOLVE (ffr-1-1).** The generator first installed `astro@7.2.2` (Vite 8), discovered the repo pins Vite 7 for its own plugin build, then uninstalled/reinstalled `astro@6.4.8` (Vite ^7.3.2) — two full install cycles — and needed `--legacy-peer-deps` for a pre-existing `@wordpress/e2e-test-utils-playwright` (`@types/node@^20`) vs repo `^24` conflict.
- **`@tailwindcss/vite` `optimize()` / lightningcss `::before` downlevel (ffr-1-1).** The determinism-rule regex mismatch was chased through two failed config attempts before root-causing the unconditional lightningcss `optimize()` and fixing it with `tailwindcss({optimize:false})`. The default build *actively breaks* the determinism-rule matchability; the fix is a specific plugin option, not obvious from the prompt's "confirm the build does not reshape it" framing.
- **Background preview-server teardown exit codes (ffr-1-1 and ffr-1-4).** Compound `curl + pkill` teardown one-liners exited 143/144 (pkill signalling its own pipeline); both generators re-learned the MEMORY.md guidance to split the port-probe and the kill into separate statements. (This reviewer hit the same 144 during live reproduction.)
- **`Edit` old_string mismatch on em-dash/unicode comment blocks (ffr-1-4).** One `Edit` failed "string not found" because pasted em-dash bytes didn't match; resolved by re-Reading the exact region.

#### Effective Patterns

- **Upfront live verification before coding** on unfamiliar infrastructure (ffr-1-4, ffr-1-2, ffr-1-3) produced zero own-scope iteration cycles — every generator integrated on the first attempt.
- **The predecessor built-output contract table** in ffr-1-1's generator handoff was the load-bearing downstream artefact all three successors runtime-read; it made the "adapt to actual, not predicted, shape" discipline concrete.
- **Evaluator bespoke live runs** (agent-browser determinism, live `design:nav`, live motion-manifest, live wrapper run) were the acceptance signals the pure unit tests structurally cannot provide, and each was correctly specified per task.

#### Prompt Improvement Recommendations

- **Pre-pin the two Astro-scaffold hazards into the ffr-7-1 (init-route Astro scaffold) prompt.** Name (a) the Astro-major↔Vite constraint (pick an Astro major whose Vite dependency matches the host repo's pinned Vite) and (b) the `@tailwindcss/vite` `optimize:false` / lightningcss `::before`-downlevel determinism hazard, converting two discover-at-iter-1 friction points into task-author decisions. Supported by ffr-1-1's generator process reflection (both suggestions raised verbatim). ffr-7-1 is the phase that re-scaffolds the Astro project + updates the init SKILL's inline infra mirrors, so it is the natural home.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **ffr-1-1 — prescribed `bundle-rebuild-precondition-for-typescript-regressions` (w5).** Applied and code-confirmed: the determinism proof screenshotted the *built* `dist/…` page (not the `.astro` source), freshness tracked via the `_astro/<hash>.css` content-hash transition, and the test suite's `beforeAll` rebuilds before reading. Effective — this discipline shaped the entire build-then-serve approach.
- **ffr-1-2 — prescribed `section-callsites-must-mirror-reconciliations-recursive-descent` (w5).** Applied and code-confirmed: the generator rejected a fixed `target→page→section→element` walk for an unbounded recursive `scanGroup`, validated by a 5-level fixture. A notable *cross-domain* application (filesystem tree scanner, not the React/PHP section descent the lesson was authored from). Effective.
- **ffr-1-4 — prescribed `bundle-rebuild-precondition-for-typescript-regressions` (w5).** Applied and code-confirmed (live verification against a freshly-built served page; `beforeAll` build-then-read test design). Effective.
- **ffr-1-3 — prescribed `[]` (none).** The generator self-applied `regression-not-reproducible-is-a-valid-outcome` (w3) and `handoff-runtime-read` (w5); both are code-confirmed (comment-only diff + live wrapper run as evidence; predecessor handoffs read to distinguish "no constant to rework" from "forgot to rework"). No discrepancy — a non-prescribed lesson correctly applied, not violated.
- **Universal lessons across the phase** — `test-failures-never-out-of-scope` (w5), `out-of-scope-validation` (w5), `handoff-runtime-read` (w5), `fix-all-errors`, `agent-git-discipline` (w3): all confirmed by evidence. The ffr-1-2 iter-1 red was *failed* not passed despite `baseline:true`; each session edited only its own task's files with the sibling's uncommitted changes left untouched; HEAD-before/after per dispatch is consistent with the commit graph (four clean per-task commits `d0de9a91 → a7660b61 → 98dcff98 → 3f74e401`).

### Suggested Actions

- **New lesson (emerging) — "migration-deletes-a-fixture creates an implicit ordering edge among sibling tasks sharing a full-suite validation gate."** (category: process; suggested weight 2, or 1 if the human prefers to anchor at a single instance.) When a foundational task removes or relocates a fixture that a sibling task's committed test reads, and multiple sibling tasks' validations run the **shared full test suite** (not just their own file), the sibling that *owns the fix to that test* becomes an implicit predecessor of every other sibling — even though the task DAG shows them all merely depending on the foundational task and therefore parallel-eligible. `out-of-scope-validation` + `test-failures-never-out-of-scope` correctly force the blocked sibling to iterate/fail (never pass with `baseline:true`), but neither tells the task-author to add the ordering edge up front. Mitigation at task-creation: when a foundational migration deletes/relocates a fixture a sibling's test consumes, either (a) sequence the test-owning rework first, (b) scope the fixture-fix into the migration task, or (c) record the implicit edge in the DAG. **Evidence:** ffr-1-1's Astro migration deleted `playground/website/home/variant-a.html`, leaving `design-motion.test.ts` red at HEAD; ffr-1-2 and ffr-1-4 both depend only on ffr-1-1 (parallel-eligible per the DAG), but ffr-1-2's validations run the whole `scripts/` suite, so ffr-1-2 could not PASS until ffr-1-4 (the `design-motion.test.ts` owner) landed. The ffr-1-2 iter-1 evaluator's three-option framing (widen boundaries / resequence / accept the iterate-wall) is the model diagnosis; the human chose resequence. Composes with the two weight-5 lessons as the *preventive* complement to their *detective* stance. (Presented for the Decision-2 gate.)

- **Optional summary enrichment (low priority) — `section-callsites-must-mirror-reconciliations-recursive-descent` (w5).** Its summary is framed entirely around React `reconcileFields` / PHP `SectionDescent` section instances. ffr-1-2 shows the same "walk the tree, not an enumerated vocabulary" discipline generalizes cleanly to a filesystem-tree scanner over a built directory. Consider a one-clause extension noting the discipline applies to any recursive-descent consumer of a config-/structure-driven tree, not only section-instance descents. No weight change. (Presented for the Decision-2 gate; skip-eligible.)

No deprecations or merges recommended.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **ffr-1-1** — task-creation intent (build-then-serve firm under emergent unknowns; port pinned in config; determinism proof on built output; empty `context[]` with a runtime-read list) matched execution exactly. The one deviation (Astro 6 vs "latest 7", `**/.astro/**` glob) was pre-anticipated. The bespoke evaluator (plugin-build regression guard + Astro-build executable check + agent-browser determinism, type-check stripped because `tsc -b` doesn't cover `.astro`) was correctly scoped. Validations widened plan's `[build, browser]` → `[build, lint, browser]` — the lint addition caught the real `.astro`-cache ESLint failure.
- **ffr-1-4** — the prompt naming the four risk surfaces up front was load-bearing: the generator verified each live and adapted mechanically, zero own-scope iteration. The prompt explicitly authorized surfacing a genuine go/no-go blocker rather than forcing a brittle pass — correct for the gate task. Validations widened plan's `[test]` → `[type-check, lint, test]`.
- **ffr-1-2** — Predecessor-Output section + `handoff-runtime-read` framing produced the recursive generalization; the "export pure functions + guard `main()`" instruction correctly prevented a test import from writing the real `index.html`. Iter-1 `iterate` was purely the external cross-task coupling, not a design defect.
- **ffr-1-3** — the prompt explicitly authorizing a "near-no-op-with-evidence" outcome (and defining the evidence shape) prevented over-eager churn of the wrapper/detector fixtures; the honest comment-only diff is the intended outcome.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ffr-1-1 | `templates/base/standard-pipeline.yaml` | 5 (opus models; deviation doc; empty `context[]`+runtime-read; bespoke evaluator build/lint/determinism; validations widened `[build,browser]`→`[build,lint,browser]`) | none structural; generator/evaluator/documentation = general.md / prompt.md / deviation.md |
| ffr-1-4 | `templates/base/standard-pipeline.yaml` | 4-ish (deviation doc; empty `context[]`+runtime-read+Predecessor Output; bespoke live motion-manifest check; validations widened `[test]`→`[type-check,lint,test]`) | none structural |
| ffr-1-2 | `templates/base/standard-pipeline.yaml` | 4 (deviation doc; empty `context[]`+runtime-read+Predecessor Output; bespoke `design:nav` check; validations widened `[test]`→`[type-check,lint,test]`) | none structural |
| ffr-1-3 | `templates/base/standard-pipeline.yaml` | 4 (deviation doc; empty `context[]`+runtime-read+Predecessor Output; bespoke wrapper-run check; validations widened `[test]`→`[type-check,lint,test]`) | none structural |

### Pattern Observations

- **Customisation candidates:** All **4/4** tasks applied the same cluster of customisations — `documentation/deviation.md` (not standard), empty `context[]` + annotated runtime-read list + a "Predecessor Output" section pointing at the immediate predecessor's generator-result handoff (3/4; ffr-1-1 is the root), a bespoke evaluator "live run" check, and validations widened to add `type-check`+`lint`. That is a recurring, nameable shape: *rework a canonical, versioned script/config against an emergent predecessor output*.
- **Context removal candidates:** none — `context[]` was intentionally empty in all four (the "static-context-declined-for-canonical-project-files" discipline: canonical versioned files read live, not from frozen snapshots). This is correct, not a removal signal.
- **Optional step candidates:** none skipped.
- **Handoff format candidates:** the generator-result "built-output contract table" was consumed successfully by three downstream generators — a positive; no format defect.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template:** `.context/praxis/templates/generator/general.md` § add a named customisation profile block (e.g. `## Variant: canonical-file rework against an emergent predecessor handoff`), or a sibling `templates/generator/canonical-file-rework-against-predecessor.md`.
- **Change:** Codify the 4/4 recurring shape as a reusable profile: empty `context[]`; an annotated runtime-read list; a "Predecessor Output" section pointing at the immediate predecessor's `generator-result` handoff (the authoritative source over the plan's line-refs); `documentation/deviation.md`; validations widened to `[type-check, lint, test]`.
- **Evidence:** ffr-1-1..1-4 manifests each independently list this same four-item customisation set (`manifest.yaml` `customisations`), re-derived per task.
- **Rationale:** Removes the per-task re-derivation of an identical customisation cluster and gives the next such rework (ffr-6-2, ffr-8-x script touch-ups) a named precedent to mirror.

**Recommendation 2** (priority: medium)
- **Template:** `.context/praxis/templates/evaluator/prompt.md` § add a named step, e.g. `## Bespoke runtime-integration check`.
- **Change:** Codify the "bespoke live run" pattern as a named, optional evaluator step for tasks whose real risk is a live browser/served-output integration the unit suite cannot reach — with a documented Read-verify fallback when the live environment is unavailable (all four Phase-1 evaluators already carried this fallback informally).
- **Evidence:** ffr-1-1 (agent-browser byte-identical determinism), ffr-1-4 (live motion-manifest run), ffr-1-2 (live `design:nav` against the built tree), ffr-1-3 (live wrapper run) — in every case the bespoke check, not the unit suite, was the load-bearing acceptance signal.
- **Rationale:** The pure-function unit tests are necessary but structurally blind to the URL→on-disk-sibling-write, CSS-fetch, and determinism-escape integrations; naming the step keeps future served-output tasks from re-inventing it ad hoc.

---

## Phase 1-Specific Analyses

### Appendix A — Astro Playground Go/No-Go Verdict

**Verdict: GO.** The visual gate survives Astro's served build-then-serve model at low, mechanical rework cost. The evidence below was independently reproduced during this review (fresh `rm -rf playground/dist && npm run design:build`, `astro preview` on the pinned port 5173, live `agent-browser` + gate-script runs), not merely read from the task handoffs.

**Determinism byte-identity (real, per `bundle-rebuild-precondition-for-typescript-regressions`).** Two fresh agent-browser screenshots of the unchanged built page produced `md5 = 19daed96b31056bf1a933463ea338439`, **byte-identical to each other and identical to the hash session-001 recorded** — a cross-session freshness+determinism confirmation on the built artefact, not a same-run tautology. Token layer confirmed at first paint (`getComputedStyle(button).backgroundColor === "rgb(72, 100, 85)"` = `#486455` = `--sek-color-primary`); zero `<script>` tags in the built HTML (static, no HMR client, no `client:*` island). Port pinned in `astro.config.mjs` (`server.port:5173`), not by editing gate-script URL constants.

**Live floor run.** `node scripts/design-floor.mjs <built-url>` exited 0 with an 8-element findings array (matching session-004); no `.design-*`/`.sek-*` temp artefacts left in `dist/` or the working tree.

**Live motion runs.** Against the committed placeholder (no animations): a well-formed manifest, `animatedElementCount: 0`, dot-prefixed capture siblings written under `dist/…/` and cleaned up (`finally`). Against a throwaway animated probe (`spin 1000ms ease-out`, rebuilt, then removed and `dist/` rebuilt clean): `animatedElementCount: 1`, **`longestDurationMs: 1000`** — the real authored timing *emerged*, proving the determinism rule was stripped (had it not been, the 0s-duration animation would have finished during initial layout and been auto-removed → count 0). This is the definitive determinism-escape proof.

**The four motion risk surfaces — all resolved and live-evidenced:**

1. **`urlToLocalPath` base retargets the built tree.** Joins `BUILT_OUTPUT_DIR = playground/dist` (not the `.astro` source root); temp siblings land next to the real built `.html`. Confirmed: siblings written under `dist/` and served during the live probe run.
2. **Dot-prefixed sibling temp files are served (not filtered).** `astro preview` serves `.design-motion-capture-*.{css,html}`; the nav scanner's `name.startsWith('.')` filter excludes them from the target/variant tree. Confirmed by the successful capture round-trip.
3. **The Vite-dev `?direct` CSS-fetch workaround was removed for real static `text/css`.** `curl -sI` on the hashed asset returned `Content-Type: text/css`; the bare (no-`?direct`) fetch succeeded live. Confirmed.
4. **`STYLESHEET_LINK_RE`/`resolveStylesheetHref` match the built page's link, and `DETERMINISM_RULE_RE` matches the built CSS.** Verified by invoking the script's own `resolveStylesheetHref` and `stripDeterminismRule` against the real build: href resolved to `/_astro/placeholder-variant.et1GF4qO.css`; `stripDeterminismRule` succeeded (rule present as `animation-duration: 0s !important` in a `::before/::after` block).

**Gate-script coherence across tasks.** The built route shape (`dist/<target>/<page>/…/<variant>.html`, hashed `_astro/` CSS, `dist/index.html` nav shell) is consistent across the nav scan (ffr-1-2), the floor navigation (ffr-1-3), and the motion path math (ffr-1-4); each worked from ffr-1-1's actual handoff, not the plan's predicted shape.

**Residual risks (GO with named risks, routed as findings/observations, none blocking):**
- **`optimize:false` is load-bearing and must survive every CSS-toolchain bump.** *Guarded* — `design-motion.test.ts`'s `beforeAll` runs `npm run design:build` and the "freshly-BUILT" drift proof reddens if the `::before/::after` downlevel returns. (What's Good.)
- **Finite, fast, load-triggered animation capture is probabilistic** (inherent to `getAnimations()`; disclosed in the manifest `limitations`; live-verified to catch the full 250/400/1000/1500ms ladder). Not a blocker.
- **Unstyled nav shell** — L2; cosmetic, forward-routed.
- **A1 not yet closed in `spec.md`** — M1; the GO verdict is the closure evidence; routed to the documentation step.

**DRIFT-GUARD coordination note.** The open `COORDINATION-NOTE` for `.frameworks/frontend/routes/init/SKILL.md` (the four playground infra files' inline mirrors, deliberately left stale until Phase 7) is **re-carried, not resolved** — Phase 7 / ffr-7-1 owns the lockstep reconciliation. Two register copies exist (session-001 for ffr-1-1's infra migration; session-003 for ffr-1-2's nav rework), both correctly deferred. Not falsely closed. (The inline source-marker format nit is L1.)

**Go/no-go conclusion:** the migration works at acceptable cost; there is no stop-and-rethink signal. **GO.**

---

## Recommendation: APPROVE

Phase 1 is sound and the go/no-go gate is a clean **GO**. All validations are green (type-check, lint, 2123/2123 tests, plugin build, Astro build), and the visual gate's four guarantees — direct-URL addressability, `--sek-*` token injection at first paint, byte-identical determinism, flattenable static DOM — were independently reproduced live against the built output, including the definitive determinism-escape proof (`durationMs:1000` emergence) and all four motion risk surfaces. There are no Critical or High findings.

The only actionable items are minor and non-blocking:
- **M1** (close AVL A1 → `Confirmed`) — routed to the **documentation step** (review-fix is skipped on APPROVE); the GO verdict is the closure evidence, and the documentation prompt already scopes this edit.
- **L1** (normalize the non-canonical inline `COORDINATION-NOTE (open, ffr-1-2)` marker) and **L2** (unstyled nav shell, forward-routed) — cosmetic; may be addressed later or folded into Phase 7/8.

Section 2 offers one new-lesson recommendation (implicit ordering edge from a migration-deleted fixture across siblings sharing a full-suite gate) and one optional summary enrichment for the Decision-2 gate. Section 3 offers two medium template-catalogue recommendations (a "canonical-file rework against an emergent predecessor" generator profile; a named evaluator "bespoke runtime-integration check") for the Decision-3 gate.

APPROVE (GO). Phase 2 may begin.
