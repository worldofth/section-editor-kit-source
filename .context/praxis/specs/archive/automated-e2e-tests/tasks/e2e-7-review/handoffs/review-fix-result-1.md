# Review Fix: Phase 7 — Kitchen-Sink Scenario v1 (iter-1)

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: `.gitignore` `test-results-*/` glob undocumented | Medium | Fixed | Added comment block above the glob in `.gitignore` lines 35–38 explaining the per-project `--output` dirs from kitchen-sink/spot-check evaluator dispatches. Future maintainers adding a new per-project naming scheme now have the rationale at the line. |
| M2: Premium SectionEditor "Container 0: Missing required elements" warning | Medium | Investigated, NOT fixed (escalated to Phase 7.5 candidate) | See "M2 Investigation Notes" below — the warning fires from `src/main.tsx:38` and `src/main.tsx:46` when a `.cf-section-editor` container exists but lacks the hidden input, root element, or `data-config` script. The PHP source files (premium `AdminPages.php:365–375`, free `AdminPages.php:304–399`, free `MetaBox.php:41–78`) all emit the required elements. The warning must be coming from some other page on premium where a partial / unexpected `.cf-section-editor` markup is present (e.g., a list page where the container is half-mounted or another script is injecting partial markup). No trivial single-line guard exists — diagnosing the actual call site requires investigating which premium admin page is producing the malformed container, which is substantive work. Per the human-decision directive, NOT applied; surfaced as a Phase 7.5 candidate. |
| M3: Audit deliverable Recommendations does not explicitly enumerate C1+C2 fixes | Medium | Fixed | Added "Phase 8 follow-up tasks (cross-references to C1 + C2)" subsection at the top of the Recommendations section in `tests/e2e/shared/regression-test-evidence.md`. Lists four candidate tasks: C1 fix (author `tests/e2e/fixtures/post-types/global.yaml`), C2 fix premium (mu-plugin view-finder singleton binding), C2 fix free (switch site to Sage-based theme OR pure-PHP `_wce_data` assertion path), re-run e2e-7-2 audit after C1+C2 land. A downstream task-creation agent reading only the Recommendations section now sees the C1+C2 fixes alongside the new-lesson and template recommendations. |
| M4: Spec assumption A2 stuck Pending | Medium | Fixed | Updated `spec.md` A2 row to record "Pending — carry forward to Phase 9" with rationale: Phase 7's MISSED catch verdict produced no kitchen-sink failure (no failing tests = no `trace.zip` artefact). Phase 9 will either consume a real failure trace produced by an earlier phase or, if no such trace surfaces naturally, add a minimal deliberate-failure injection to validate pwtrace integration end-to-end. |
| M5: Spec assumption A8 stuck Pending | Medium | Fixed | Updated `spec.md` A8 row to record "Pending — carry forward to Phase 9" with rationale: Phase 7 did not exercise this assumption (no failure was attributed to the heuristic; the catch verdict MISSED, but the miss was structural — chain-coverage gap — not heuristic-classification ambiguity). Phase 9 will assess the heuristic against cumulative phase history; if no naturally-occurring ambiguous failure surfaces, Phase 9 may opt to inject a deliberate ambiguous-shape failure to validate. |
| L1: Free spec chain numbers non-contiguous (c1, c2, c4, c5, c6) | Low | Fixed | Added `Chain 3 — Live preview (free)` describe block at `tests/e2e/free/kitchen-sink.spec.ts:233–256` with single `test.skip(true, ...)` placeholder + `scope-skip` annotation. Verified via `npx playwright test --project=kitchen-sink-free --list` — Chain 3 free now appears in the test listing as `3.1 live preview chain is premium-only (skip)`, providing the cross-environment chain-number correspondence (Chain N free ↔ Chain N premium). The pre-existing top-of-file Chain 3 omission comment is now redundant with the placeholder and the spec body's annotation; left in place rather than re-edited because the surrounding Chain 4 introductory commentary references the comment block's structure. |
| L2: Cleanup invariant documented in three places | Low | Fixed | Authored new shared file `tests/e2e/shared/cleanup-invariant.md` (49 lines) with the three checks (`git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/`, `ls site/web/app/mu-plugins/`), per-check rationale, and a "Where this is cited" section pointing to the future-citing surfaces. Updated audit deliverable's restoration cleanup-invariant block to cite the shared reference (`tests/e2e/shared/regression-test-evidence.md` line 130). Also referenced the shared file from the new `playwright-kitchen-sink.md` template's Per-Chain Cleanup section. Per the human-decision directive, prior phase handoff documents (historical records) were NOT modified — only the audit deliverable + new template citations point to the shared file going forward. |
| L3: Chain 6b + Chain 6c share Layer 2 readback pattern | Low | Fixed (defer-with-marker comment) | Added a "Helper-extraction marker (Phase 7-review L3)" comment block in `tests/e2e/free/kitchen-sink.spec.ts` Chain 6b body explaining the pattern: inline retained per premature-abstraction discipline (only two concrete usages today); if a third Chain 6 variant lands in Phase 7.5 or later, revisit and extract `findClipboardEntryById(page, nonce, id)` to a shared helper. |
| L4: Chain 1+2 cleanup uses sync `fs.unlinkSync` | Low | Fixed | Switched all four occurrences (free Chain 1, free Chain 2, premium Chain 1, premium Chain 2) to `await fs.promises.unlink(...)` and changed each `afterAll(() => ...)` callback to `afterAll(async () => ...)`. Idiomatic async-safe cleanup. Type-check + lint + test + build all pass. |

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| H1: Free site has no Acorn — distinct fix from premium singleton | High | Per human-decision directive: deferred to Phase 7.5. The human's chosen approach (switch the free Docker site from `twentytwentyfive` to Sage) closes H1 architecturally as part of the Phase 7.5 free→Sage migration; no review-fix code change. |
| H2: Chain 4.1 REST POST bypasses React reconciliation | High | Per human-decision directive: deferred to Phase 7.5. Chain 4.3 / new Chain 7 authoring (drives React reconciliation path with existing data — the path that produced pa-8.5-2's silent data loss) is a structural addition that belongs in the Phase 7.5 chain-coverage closure work. |
| C1 (in audit deliverable): Chain 5 globals skip — missing `global.yaml` | Critical | Per human-decision directive: deferred to Phase 7.5. Structural fix; needs fixture authoring + premium-PHPUnit compat verification. The M3 cross-reference (above) ensures C1 is enumerated in the audit deliverable's Recommendations for the downstream Phase 7.5 task-creation agent. |
| C2 (in audit deliverable): Chain 4.2 Layer 3 skip — Acorn singleton bug + free theme | Critical | Per human-decision directive: deferred to Phase 7.5. Premium needs mu-plugin singleton-binding fix; free needs Sage migration (or pure-PHP `_wce_data` assertion path). The M3 cross-reference (above) ensures C2 is enumerated in the audit deliverable's Recommendations. |

## M2 Investigation Notes

The `[SectionEditor] Container 0: Missing required elements` console warning fires from two distinct call sites in `src/main.tsx`:

- Line 38: `if (!hiddenInput || !rootElement) { console.error(...); return; }` — triggered when a `.cf-section-editor` container exists but lacks an `input[type="hidden"]` child OR a `.cf-section-editor__root` child.
- Line 46: `if (!configScript) { console.error(...); return; }` — triggered when the container lacks a `script[type="application/json"][data-config]` child.

Verified PHP source emits all required elements:
- Premium `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php:365–375`: emits `.cf-section-editor` div containing `data-config` script, hidden input `wce_global_section_data`, and `.cf-section-editor__root` div.
- Free `site/web/app/plugins/wp-component-editor/includes/AdminPages.php:304–399`: emits the same canonical shape including `wce_config_data` hidden input and `.cf-section-editor__root` div.
- Free `site/web/app/plugins/wp-component-editor/includes/MetaBox.php:41–78`: emits the canonical shape with `wce_data` hidden input and `.cf-section-editor__root` div.

The warning therefore originates from a premium-only call site that produces a partial / malformed `.cf-section-editor` markup. The audit's Out-of-scope observations note that the warning appears between `setup-premium` and the Chain 1 premium tests, and recurs across both regressed and restored dispatches — suggesting the warning fires during a premium admin page that the kitchen-sink navigates near (or as a side effect of `wp.apiFetch` admin nav, or another script emitting partial markup).

A trivial single-line guard would be to silently `return` when `configScript` is absent (treating the absence of `data-config` as the canonical signal that this container is not meant to be a real editor) — but applying that guard without first identifying the actual page producing the malformed container would mask any real malformed editor mounts. Per the human-decision directive ("if the investigation reveals it requires substantive code changes, surface as a Phase 7.5 candidate"), the warning is NOT silenced in this review-fix.

**Phase 7.5 candidate task**: Investigate which premium admin page produces a `.cf-section-editor` container without the required elements. Likely candidates: a section-list page that mounts the canonical container shell as a row template; or a page where another script injects partial markup. Once the source is identified, either fix the source (preferred — emit the full canonical shape or omit the container class entirely) OR add a guarded `return` in `src/main.tsx` that distinguishes "container intentionally lacks editor" from "container malformed".

## Lesson Changes Applied

- `data-layer-context-flow`: weight 4 → 5 (`.context/praxis/lessons/index.yaml` line 38).
- `playwright-spec-multi-layer-assertion-shape`: weight 3 → 4 (`.context/praxis/lessons/index.yaml` line 272). Summary text also extended to record the Phase 7 reinforcement evidence ("Phase 7 reinforced at scale: 11 chain × env runs, each Layer 2 catching a distinct failure mode Layer 1 alone could not see").

Per human-decision directive, all four new-lesson recommendations were SKIPPED:
- `playwright-serial-chain-discipline`: skipped.
- `regression-test-evidence-shape`: skipped.
- `regression-audit-partial-revert-discipline`: skipped.
- `kitchen-sink-chain-coverage-gap-as-audit-finding`: skipped.

`total_lessons` field unchanged (no new lessons added).

## Template Catalogue Changes Applied

- **NEW**: `.context/praxis/templates/generator/playwright-kitchen-sink.md` (high priority): Authored 138-line template inheriting from `playwright-spec-multi-layer.md`. Sections: Serial-Chain Discipline (overrides parent's Independent-Spec Discipline at chain granularity); Wall-Clock Budget heuristic with 60s chain-split threshold; Per-Chain afterAll Cleanup pattern with `fs.promises.unlink` + REST cleanup pattern; Environmental Omit-vs-Skip Decision discipline; three latitudinal decision points to record as deviations; inherited Multi-Layer Assertion Shape + Cross-Source Schema Parity; six-point mechanical verification; lessons that apply; what this template does NOT cover; output format. Cites the shared `tests/e2e/shared/cleanup-invariant.md` rather than re-stating the three checks.

- **NEW**: `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` (medium priority): Authored 116-line template inheriting from `audit.md`. Sections: The Four-Step Procedure (Step 1 candidate selection with PHP-WP-React-PHP-cycle-vs-PHP-only discriminator; Step 2 introduce regression with `git apply -R` and surgical-Edit conflict-handling fallbacks; Step 3 dispatch with sequential-artefact-preservation; Step 4 restore with re-run-after-restore verification); Default Deliverable Structure adapted from `audit.md` (Per-unit table → Regression Catch Verdict block; Recommendations-for-successor → Recommendations-for-Phase-N+1); structured-block format for downstream consumers; Miss-Verdict Integrity Rules (5 rules); inherited Boundaries; lessons that apply; what this template does NOT cover; output format.

- **MODIFIED**: `.context/praxis/templates/generator/playwright-spec-multi-layer.md` selection guidance — added "When to Use Kitchen-Sink Variant Instead" section near the top of the file with trigger conditions and cross-reference to `playwright-kitchen-sink.md`. Updated the introductory paragraph's "kitchen-sink" mention to clarify scope (independent specs / spot-checks vs serial-chain at scale).

- **MODIFIED**: `.context/praxis/templates/evaluator/prompt.md` Phase 2 Playwright-Dispatch Variant — added "Flavour Detection: Spot-Check vs Kitchen-Sink" subsection under the Playwright-Dispatch Variant header. Distinguishes spot-check flavour (independent specs, 120,000 ms budget per project, no per-test cleanup invariant beyond the spec's own afterEach) from kitchen-sink flavour (serial chains, 300,000 ms budget per project, per-chain afterAll cleanup invariant, per-chain wall-clock against 60s split heuristic). Names indicators for detecting each flavour from file path, presence of `test.describe.configure({ mode: 'serial' })`, and chain-number correspondence properties.

- **MODIFIED**: `.context/praxis/templates/documentation/deviation.md` Step 4 (Record the Deviation) — added the canonical per-task deviation entry shape as a copy-paste YAML snippet with field semantics (`description`, `pre_approved`, `budget_counted`, `notes`, `rationale`). Reduces transcription friction for documentation agents authoring the deviations array.

### Composition diagram sync

Updated `.context/praxis/templates/composition-diagram.md` in three places:

1. Updated `playwright-spec-multi-layer.md`'s selection guidance paragraph (line 286) to add the kitchen-sink variant routing rule and clarify "independent specs / spot-checks" vs "serial-chain scenario at scale".
2. Added new `### generator/playwright-kitchen-sink.md` subsection (after the playwright-spec-multi-layer subsection) with what-it-contains paragraph, suited-for list, examples, and selection-guidance footer.
3. Updated `audit.md`'s selection guidance paragraph to add the deliberate-regression-audit variant routing rule.
4. Added new `### generator/playwright-deliberate-regression-audit.md` subsection (after the audit.md subsection) with what-it-contains paragraph, suited-for list, examples, and selection-guidance footer.
5. Updated the Template Reference list at the bottom of the file to include both new templates with their summary descriptions, and updated the `playwright-spec-multi-layer.md` reference entry to clarify its scope (independent specs) and cross-reference the kitchen-sink descendant.

Verified by reading: every new file under `templates/generator/` has a subsection in `composition-diagram.md` AND is named in the Template Reference list at the bottom. The catalogue and the on-disk template tree agree.

## Validation

| Check | Result |
|---|---|
| Type-check (`npm run type-check`) | PASS — `tsc -b --noEmit` clean. |
| Lint (`npm run lint`) | PASS — `eslint .` clean. |
| Tests (`npm run test --`) | PASS — 1777 passed across 112 test files. 19.04s. |
| Build (`npm run build`) | PASS — `vite build` 2.45s. |
| Playwright list (`npx playwright test --project=kitchen-sink-free --list`) | PASS — Chain 3 free now appears as `3.1 live preview chain is premium-only (skip)`, confirming the L1 spec-symmetry change is well-formed. |

`git status` post-validation: working tree shows only the intended changes plus the two new untracked files (`playwright-kitchen-sink.md`, `playwright-deliberate-regression-audit.md`, `cleanup-invariant.md`) and the three pipeline handoff files (`review-result-1.md`, `human-decision-result-1.md`, `phase-7-review.md`) created by prior pipeline steps.

The IDE diagnostics PostToolUse hook reported "Cannot find name 'node:fs'" / "Cannot find name 'process'" warnings on `tests/e2e/free/kitchen-sink.spec.ts` after the edits — these are the known false positives documented in the Phase 7 review's process observations and project memory; `tsc -b --noEmit` confirmed type-check is clean.

Per the review-fix prompt's directive, kitchen-sink Playwright dispatches were NOT re-run (M1–M5 + L1–L4 are non-runtime changes; L1 spec-symmetry change verified by `--list` only).

## Sub-Phase / Task Creation (if applicable)

None created in this review-fix. The Phase 7.5 sub-phase containing the deferred work (C1, C2, H1, H2 + the M2 SectionEditor warning investigation) is being created conversationally by the human outside `/work-next`, per the human-decision routing.

## Recommendation for Re-Review

No re-review needed for this review-fix. The applied changes are mechanical (M1, M3, M4, M5, L1, L3, L4) or new-template authoring (template catalogue + composition-diagram sync) — none introduce code-correctness risk, all four mechanical validation gates are green, and the Playwright `--list` confirms the L1 spec change is well-formed.

The Phase 7.5 work that closes C1, C2, H1, H2 (and re-runs the e2e-7-2 audit to validate the catch verdict) is the natural next-cycle review surface — it should produce its own review and review-fix at the end of Phase 7.5.
