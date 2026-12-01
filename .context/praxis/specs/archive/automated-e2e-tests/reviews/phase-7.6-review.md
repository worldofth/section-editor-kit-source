# Code Review: automated-e2e-tests — Phase 7.6: Bundle-rebuild + Chain 4.4 (close C3+C4 from Phase 7.5 review; achieve A10 CAUGHT)

## Summary

Phase 7.6 was a tight three-task carve-out designed to close the two structural gaps surfaced by the Phase 7.5 review (C3 = Chain 4.3 fixture provides resolvable section handles, so the regressed `else` branch is structurally unreachable; C4 = no test-lifecycle step rebuilds the JS bundle, so the surgical TypeScript Edit was inert in the browser). The hoped-for outcome was that closing both gaps would let the third pa-8.5-2 audit attempt produce a CAUGHT verdict and validate A10.

Three tasks landed cleanly:

- **e2e-7.6-1** added a `## Preconditions` section + Step 2.5 bundle-rebuild step to `playwright-deliberate-regression-audit.md` (closes C4) and swept all eight orphan `--output test-results-{name}` sites across three template files to the `test-results/{name}` form. Single-iteration convergence; evaluator clean.
- **e2e-7.6-2** authored Chain 4.4 in both kitchen-sink spec files using `unresolvable-section-handle` as the seeded handle (closes C3 by intent). The chain reuses Chain 4.3's helpers (`postJson`, `readNonce`, `CreatedPost` interface), container names, REST routes, field handle (`content`), hidden-input selector, and form-submit mechanism without duplication. All three Chain 4.3 predecessor corrections were applied directly without rediscovery — single-iteration convergence; evaluator clean.
- **e2e-7.6-3** ran the third pa-8.5-2 audit using the updated procedure (Step 2.5 verified executed; bundle hash transition confirmed regressed source reached the bundle) against Chain 4.4. **Verdict: MISSED (third consecutive).** A new structural finding **C5** surfaced: PHP `ConfigLoader::assemblePostType()` → `resolveField()` → `resolveHandles()` resolves all section-handle strings to inline `SectionConfig` objects before the post-type config JSON is emitted to the browser. At React mount time, `field.sections` is always an array of inline objects; `resolveSections(field.sections, sectionLists)` returns `length >= 1` for any non-empty sections-field config. The `else` branch where the pa-8.5-2 regression lives is **architecturally unreachable from browser tests**. Chain 4.4's seeded `unresolvable-section-handle` lives in `_wce_data` (the runtime `currentValue`), not in the post-type config's `field.sections` list — so it has no bearing on the `resolveSections(field.sections, ...)` call.

Per the Phase 7.5 review's "third MISSED → surface, don't auto-extend" rule, e2e-7.6-3 honourably surfaced the C5 finding with rigorous root-cause analysis and a Phase 8 architectural review recommendation. **A10 remains `Invalidated`.** Both Phase 7.5 implementation work (C3, C4 closures) is structurally sound; the gap C5 reveals is one architectural layer deeper than C3/C4.

## Re-Review Status

Not applicable — this is the first review of Phase 7.6. No prior `phase-7.6-review.md` exists; no `progress/index.yaml` sessions of `type: review-fix` for Phase 7.6 exist.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` | +31/-1 lines (Preconditions section + Step 2.5 + 1 `--output` fix) | PASS — Preconditions is well-placed (between `## Your Task` and `## The Four-Step Procedure`); Step 2.5 (decimal sub-step) is well-justified (Steps 3 and 4 are cross-referenced elsewhere); discriminator clause mechanically checkable (TypeScript regression → rebuild required; PHP regression → skip). |
| `.context/praxis/templates/evaluator/prompt.md` | +4/-4 lines (4 `--output` fixes) | PASS — all four sites converted from `test-results-{name}` (sibling) to `test-results/{name}` (subdirectory) form; equals-form preserved. |
| `.context/praxis/templates/composition-diagram.md` | +3/-3 lines (3 `--output` fixes) | PASS — all three sites converted; equals-form preserved. |
| `tests/e2e/free/kitchen-sink.spec.ts` | +198/-0 lines (Chain 4.4 added; chain-list comment updated) | PASS — purely additive; no other chains touched; reuses existing helpers (`postJson`, `readNonce`, `CreatedPost`); no duplicate `import { execFileSync }` (already added by Chain 4.3); load-bearing assertion `toHaveLength(1)` is correctly shaped to fail on the `[]` regression. |
| `tests/e2e/premium/kitchen-sink.spec.ts` | +200/-0 lines (Chain 4.4 added; chain-list comment updated) | PASS — same shape parity as free; differences are only in container name (`wce_premium_php_cli`), title prefix, and per-environment `sectionValues` (compound `cta_link` vs free's `button_label`). Chain shape identical. |
| `tests/e2e/shared/regression-test-evidence-rerun-2.md` | new (+376 lines) | PASS — eight required sections present; MISSED verdict honestly recorded with C5 root cause; comparison to e2e-7-2 + e2e-7.5-6 explicit; Phase 8 recommendations precise (four sub-items); restoration verified clean; preserves the Phase 7.5 deliverable (`regression-test-evidence-rerun.md`) byte-identical. |
| `.context/praxis/specs/automated-e2e-tests/spec.md` | A10 row updated (Validated When + Notes/Outcome appended) | PASS — Status correctly recorded as `Invalidated`; Validated When extended to `Phase 7.5 (e2e-7.5-6) + Phase 7.6 (e2e-7.6-3)`; Notes column appends C5 finding, root-cause analysis, references `tests/e2e/shared/regression-test-evidence-rerun-2.md`, and routes to Phase 8. The edit preserves the prior Phase 7.5 audit history (no destructive overwrite). |

Bookkeeping (out of code-review scope): `tasks/index.yaml` Phase 7.6 entries (3 implementation + 1 review), three task folders (handoffs, manifests, prompts, static context files), three progress sessions (session-027 through session-029).

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean. |
| Lint | PASS | `eslint .` clean. |
| Test (Vitest) | PASS | 1777 passed across 112 test files, 19.00s. No regression vs Phase 7.5 baseline. |
| Build:free | PASS | `WCE_BUILD_PROFILE=build-profiles/free.yaml vite build` 2.44s. |
| Build:premium | PASS | `WCE_BUILD_PROFILE=build-profiles/premium.yaml vite build` 2.57s. |
| Kitchen-sink free | PASS | **13 passed + 2 skipped** (17.8s). Matches expected (Chain 4.4 added one passing test from Phase 7.5's 12+2 baseline). Chain 3 + Chain 5 are scope-skipped on free per design. |
| Kitchen-sink premium | PASS | **15 passed + 0 skipped** (20.6s). Matches expected (Chain 4.4 added one passing test from Phase 7.5's 14+0 baseline). All chains active including Chain 4.4. |

`git status` post-validation: working tree clean.

## What's Good

- **Single-iteration convergence on all three implementation tasks.** Each Phase 7.6 implementation task landed clean on iteration 1 — no retries, no scope expansions, no out-of-scope blockers. The Phase 7.5 review's three lessons applied here: (a) the static-context briefings for e2e-7.6-2 quoted the e2e-7.5-4 generator's three context corrections verbatim (WP-CLI shell-out, envelope keyed by field handle `content`, `form#post.submit()`); (b) e2e-7.6-1's sweep was authored as an explicit five-site list with site-by-site counts; (c) e2e-7.6-3 read the predecessor handoffs first and verified preconditions before starting the audit. This is the design success case the Phase 7.5 review's "static context inaccuracy budget" recommendation was structured for.
- **Predecessor-pattern reuse is exemplary in Chain 4.4.** Chain 4.4 reuses Chain 4.3's `postJson<CreatedPost>(...)`, `readNonce(page)`, the `CreatedPost` interface, the per-environment container names (`wce_free_php_cli` / `wce_premium_php_cli`), the REST route (`/wp/v2/wce_e2e_test`), the field handle (`content`), the hidden-input selector (`input[name="wce_data"][type="hidden"]`), and the form-submit mechanism (`form#post.submit()`) without duplication. The only per-environment differences are the `sectionValues` literal (free uses `button_label`; premium uses compound `cta_link`), the post title prefix, and the container name argument. Chain shape is identical at the assertion level. The `import { execFileSync } from 'node:child_process'` was correctly verified-not-duplicated (already added by Chain 4.3).
- **All three Chain 4.3 predecessor corrections applied directly without rediscovery.** Per the e2e-7.6-2 process reflection: the static-context briefing's verbatim quotes plus a runtime Read of Chain 4.3 produced one-iteration convergence. No iter-1 → iter-2 boundary was traversed for static-context corrections. This is the discipline the Phase 7.5 review recommended in its "Add a 'static context inaccuracy budget' note" prompt-improvement suggestion, and it worked cleanly here.
- **The five-site `--output` sweep is empirically clean.** `rg -n "--output[ =]test-results-" .context/praxis/templates/ .frameworks/praxis/` returned **zero matches** (independently verified by this review). All eight orphan sites (1 in audit-procedure, 4 in evaluator/prompt, 3 in composition-diagram) converted to `test-results/{name}` form with equals-form preserved. The sweep was the load-bearing acceptance criterion for e2e-7.6-1 and it converged.
- **The bundle-rebuild Step 2.5 is empirically load-bearing (C4 confirmed closed).** The e2e-7.6-3 generator captured asset hash transitions: free `main-BnAbqtw8.js` (baseline) → `main-40TRw900.js` (regressed); post-restore returned to a different hash again confirming the rebuild ran with restored source. The Step 2.5 procedure works; if Chain 4.4 had targeted a reachable code path, the regression would have been caught. C4 is procedurally closed.
- **C5 root-cause analysis is rigorously empirical, not speculative.** The e2e-7.6-3 generator traced the execution path through `ConfigLoader::assemblePostType()` → `resolveField()` → `resolveHandles()` (PHP) → `data-config` JSON → `main.tsx` → `reconcileValues()` → `resolveSections(field.sections, sectionLists)` (TypeScript). I independently verified by reading `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php:160–161` (the `resolveHandles` call site for `field.sections`) and `src/lib/sectionsDataLayer.ts:265` (the call to `resolveSections(field.sections, sectionLists)`). The C5 finding is correct: `field.sections` arrives at the browser as inline objects, not strings; the seeded `unresolvable-section-handle` in `_wce_data` cannot trigger the `else` branch.
- **The "third MISSED → surface, don't auto-extend" rule was honoured.** No Phase 7.7 carve-out, no Chain 4.5 / 4.6 chain proliferation, no procedure modification within the audit task. The verdict is surfaced as a discrete finding with a Phase 8 architectural review recommendation. The temptation to "fix one more thing" was real (each prior MISSED produced a Phase 7.5/7.6 carve-out) and was correctly resisted. This is the `acceptance-criteria` lesson + `out-of-scope-validation` lesson applied at audit-task scale.
- **Audit cleanup invariant held end-to-end.** `git diff src/lib/sectionsDataLayer.ts` empty post-restore; `git status site/web/app/mu-plugins/` clean; `git diff site/web/app/themes/` empty; `git diff tests/e2e/fixtures/` empty. The surgical Edit was applied and reverted via `git checkout --`; bundle was rebuilt after restore (asset hashes returned to non-regressed values); both environments green at re-run-after-restore. The `tests-never-commit` invariant held.
- **Wall-clock budget headroom intact.** Free 17.8s (Chain 4.4 added 2.2s); premium 20.6s (Chain 4.4 added 2.4s). Both at ~6–7% of the 300,000ms per-environment ceiling, with ~14× headroom. Adding Chain 4.4 was empirically negligible vs. budget.
- **Process reflections are precise and actionable.** All three implementation tasks recorded their tool friction (or lack thereof) in lightweight YAML form with concrete suggestions. e2e-7.6-3's process reflection explicitly suggests adding a "Hypothesis 5 (PHP-layer config transformation)" template to the audit-procedure investigation section — this is a concrete, downstream-actionable suggestion that would have shortened the C5 discovery path.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially within severity (C1, H1, M1, L1, etc.). All severities are equally actionable.

### Critical (C)

**C1 — A10 remains `Invalidated` after the third consecutive MISSED verdict; C5 surfaces a deeper architectural gap than C3/C4.**

The spec's load-bearing acceptance criterion #10 reads: "Deliberately introducing a known PHP-WP-React-PHP regression and confirming the kitchen-sink catches it within one run validates the suite's regression-net function." Phase 7's audit verdict was MISSED with structural root causes C1+C2 (closed in Phase 7.5). Phase 7.5's audit verdict was MISSED with structural root causes C3+C4 (closed in Phase 7.6). Phase 7.6's audit verdict is **MISSED a third time** with new structural root cause C5: PHP pre-resolves all section-handle strings to inline `SectionConfig` objects before sending the post-type config JSON to the browser, so the TypeScript `else` branch in `reconcileFields` (where the pa-8.5-2 regression lives) is architecturally unreachable from browser tests when the post-type config declares any non-empty `sections` list.

The C5 finding is empirically grounded (verified independently in this review by reading `ConfigLoader.php:160–161` and `sectionsDataLayer.ts:265`). It identifies a load-bearing architectural fact about the data flow: `field.sections` arrives at the browser as inline objects, not strings; Chain 4.4's seeded `unresolvable-section-handle` lives in `_wce_data` (which feeds `currentValue`), not in `field.sections` (which feeds `resolveSections`). The seed-data approach cannot trigger `resolvedSections.length === 0`.

**Implications**:
- The pa-8.5-2 TypeScript safety-net layer's `else` branch may be dead code in the current architecture, not just unreachable from tests. The PHP layer's pre-resolution behaviour means string handles cannot reach the browser under any normal post-type configuration.
- The kitchen-sink's regression-net function is unvalidated for the pa-8.5-2 candidate. A different candidate selection or a different audit approach is required.
- The "third MISSED" pattern itself is data: the audit procedure works (C4 closed; bundle rebuild verified); the chain-coverage strategy works (C3 closed; Chain 4.4 was authored correctly per its design assumption); but the regression candidate's TypeScript layer is architecturally unreachable from the test entry points the audit uses.

Per the prompt's verdict rubric: "REQUEST_CHANGES: ... A10 is `Invalidated` (third MISSED) with a rigorous deliverable + Phase 8 recommendation (the 'third MISSED' rule allows this verdict)." The deliverable is rigorous; the Phase 8 recommendation is precise (four sub-items: verify dead-code hypothesis, evaluate pa-8.5-2's TypeScript layer, select a different regression candidate, audit the discriminator). This finding routes to REQUEST_CHANGES, not BLOCK — see Recommendation section.

The C5 finding does NOT route to a per-task `failed` status: e2e-7.6-1 (template + sweep) and e2e-7.6-2 (Chain 4.4 authoring) both delivered their stated scope cleanly; the gap is in what the regression candidate's TypeScript layer can validate, not in any single Phase 7.6 task's deliverable. e2e-7.6-3 honourably reported MISSED with rigorous root cause; that is also a successful deliverable (the audit's job is to report verdict and root cause faithfully, not to fabricate CAUGHT).

### High (H)

**H1 — `regression-test-evidence-rerun-2.md` Recommendations section places C5 inside an `### Architectural review (addressing C5)` heading, but the Findings section's `### Critical — C5` is the structural source of truth. Cross-reference is implicit; no explicit "see Findings/C5" anchor.**

The deliverable's structure is sound (Findings → Recommendations is the natural flow), but the Recommendations section reads as if it could stand alone — a Phase 8 reader entering at "Architectural review (addressing C5)" without the Findings context would have to scroll up to find C5's mechanism. This is borderline (H, not C, because the deliverable is otherwise structurally complete and the Findings section is correctly elevated as `### Critical — C5`), but the cross-reference would be load-bearing if the deliverable is later quoted in isolation (e.g., a Phase 8 spec or full-spec review that excerpts the Recommendations).

**Suggested fix**: Add an explicit "see § Findings — Critical C5 above for mechanism" anchor at the start of the Recommendations section (or at the start of the "Architectural review" subsection). Routes to Phase 7.6 review-fix or Phase 8 documentation as a documentation-precision improvement. Severity High because the deliverable is the load-bearing closure artefact that downstream consumers (Phase 8 architectural review, Phase 9 full-spec review) will quote.

### Medium (M)

**M1 — e2e-7.6-2's Chain 4.4 was authored against a design assumption (unresolvable handle in `_wce_data` triggers `resolvedSections.length === 0`) that turns out to be incorrect. The static-context briefing for e2e-7.6-2 did not cross-reference the PHP `resolveHandles` flow.**

Per the e2e-7.6-3 generator's process reflection: "The Chain 4.4 design assumption flaw (unresolvable handle in currentValue vs. in field.sections config) could have been caught during e2e-7.6-2 authoring if the chain's design had been validated against the PHP config-resolution path before dispatch." The static-context briefing for e2e-7.6-2 (`c3-context-and-chain-4.4-spec.md`) named the TypeScript code path (`resolvedSections.length === 0` is the trigger) but did not cross-reference the PHP `ConfigLoader::resolveHandles()` step that pre-converts string handles to inline objects. A pre-authoring check — "does the post-type config's `field.sections` ever contain string handles at runtime, or does PHP always resolve them first?" — would have surfaced C5 before Chain 4.4 was authored.

**Suggested fix**: This is not a defect in e2e-7.6-2's deliverable — the chain works correctly per its stated assumption — but it is a Phase 8 lesson candidate worth capturing. The pattern: "When authoring a regression-net chain for a TypeScript-layer regression where the trigger condition involves data flowing from a PHP config, validate the data flow path end-to-end (PHP transform steps included) before authoring the chain." Routes to Phase 8 lessons capture (e2e-8-1 task). Severity Medium because the gap was systemic to the static-context briefing, not specific to e2e-7.6-2's execution.

**M2 — The e2e-7.6-3 generator's "Hypothesis 5 (PHP-layer config transformation)" template suggestion is concrete and load-bearing for future TypeScript-layer audits.**

The e2e-7.6-3 process reflection explicitly suggests: "The briefing's Step 3 investigation section listed four hypotheses, but C5 (PHP pre-resolution) is not a natural extension of any of them. A fifth hypothesis template like 'Hypothesis 5 (PHP-layer config transformation): verify that field.sections arrives at the browser as inline objects (not strings) by inspecting ConfigLoader.php assemblePostType + resolveHandles' would have accelerated the C5 discovery." This is precise and downstream-actionable.

**Suggested fix**: Phase 8 documentation (or a Phase 7.6 review-fix) should add Hypothesis 5 to the `playwright-deliberate-regression-audit.md` template's investigation section. The hypothesis would generalise to any TypeScript-layer regression where the trigger involves data emitted from PHP transforms. Severity Medium because the hypothesis is concrete and immediately useful, but its absence did not block this audit (C5 was discovered through code analysis after the MISSED verdict).

**M3 — The Phase 7-review M4/M5 + Phase 7.5-review M2 carry-forward set (A2 `pwtrace` sufficiency + A8 scope-change-vs-regression heuristic) is still not actioned.**

Phase 7-review and Phase 7.5-review both flagged the omission of A2 and A8 from the carry-forward audit. Phase 7.6 had no opportunity to exercise either (the audit was a clean dispatch with no failure-classification ambiguity), but the recommended Phase 8 documentation pass remains pending. Phase 7.6 review surfaces this again as a reminder; the omission is not a Phase 7.6 defect.

**Suggested fix**: Phase 8 (e2e-8-1) documentation pass should explicitly add a "Phase 9 carry-forward audit" subsection naming A2 + A8 + A10's Phase 8 closure status (post-architectural-review) as the three load-bearing carry-forwards. Severity Medium because the omission is recurring across reviews.

**M4 — The Phase 7.6 closure pattern (carve-out from Phase 8 to address review findings) is now used twice (Phase 7.5 from Phase 8; Phase 7.6 from Phase 7.5). This is structurally fine but worth lesson-capturing.**

Both Phase 7.5 and Phase 7.6 are review-driven carve-outs that responded to specific structural findings (C1+C2 for 7.5; C3+C4 for 7.6). The pattern works — each carve-out is small (3–6 tasks), tightly scoped, and converges in single iterations per task. But the pattern's existence is implicit in the project history; no lesson captures "when a phase review surfaces structural gaps that block a load-bearing assumption, a phase-N.5 carve-out is the appropriate vehicle (vs. authoring a new phase or deferring to Phase 8 lessons)."

**Suggested fix**: Phase 8 (e2e-8-1) lessons capture should document this pattern as a candidate lesson (`review-driven-phase-carve-out` or similar). Severity Medium because the pattern is empirically sound but un-captured.

### Low (L)

**L1 — The e2e-7.6-2 generator-result-1.md notes a difference between the briefing's pseudo-code (`_handle`) and the actual TypeScript property name (`handle`). Chain 4.4 correctly uses `.handle`. The briefing should be updated to reflect the actual property name to prevent future generator confusion.**

Per the e2e-7.6-2 evaluator (Phase 3.5 in `evaluator-result-1.md`): "The briefing's assertion spec says `expect(sections[0]).toMatchObject({ _handle: 'unresolvable-section-handle' })`, but the actual data structure stores the property as `handle` (not `_handle`)." The generator correctly used `.handle` (matching Chain 4.3 and the `Section` type definition), but the briefing's pseudo-code uses `_handle` — this is harmless inconsistency that could mislead a future re-author of Chain 4.4 or a sibling chain. Suggested follow-up: edit `c3-context-and-chain-4.4-spec.md` to use `handle` consistently. Cosmetic; documentation precision.

**L2 — Chain 4.4's `templatePath: blocks.${sectionHandle}` value in the seeded JSON is informational metadata that has no functional effect for an unresolvable handle (no `blocks.unresolvable-section-handle` Blade view exists). The value is included for shape parity with Chain 4.3 but its presence is documented in the generator's "Decisions" section, not in the chain code itself.**

Per the e2e-7.6-2 generator-result-1.md "Decisions" section: "the section's resolution at React-mount time uses the `handle` key, not `templatePath`. Including it preserves shape parity with Chain 4.3 even though it has no functional effect for an unresolvable handle." The decision is sound (parity over minimalism), but the chain code itself has no inline comment explaining why `templatePath` is set to a value that cannot resolve. A future maintainer reading Chain 4.4 in isolation might be confused. Suggested follow-up: defer; the comment in the generator handoff is sufficient for now. Cosmetic.

**L3 — The e2e-7.6-3 deliverable's "Comparison to prior audits" subsection (lines 265–283) is a per-audit-cycle table that is repeated near-verbatim across the three audit deliverables (`regression-test-evidence.md`, `regression-test-evidence-rerun.md`, `regression-test-evidence-rerun-2.md`). Phase 8 documentation could consolidate this into a single multi-cycle audit history table to reduce duplication.**

The duplication is not harmful (each deliverable is self-contained, which is the right discipline for audit artifacts), but the consolidated history would be useful for the Phase 9 full-spec review's regression-net retrospective. Suggested follow-up: defer to Phase 8 documentation. Cosmetic.

**L4 — The Chain 4.4 chain-list comment update in both spec files (line 15) reads `Chain 4.4 — React reconciliation null-config-path (regression-net for pa-8.5-2 else branch)`. Given the C5 finding, the `else branch` reference is now slightly misleading — the chain technically targets the else branch by design, but the C5 finding shows the else branch is architecturally unreachable. The comment is accurate as a description of intent but misleading as a description of effect.**

Suggested follow-up: defer. Updating the comment now would prematurely close the C5 question (Phase 8 may decide to keep Chain 4.4 as a defensive guard, in which case the current comment is still accurate; or Phase 8 may decide to remove Chain 4.4, in which case the comment goes with it). Better to leave it until Phase 8's architectural decision lands. Cosmetic; deferred.

### Process Observations

#### Common Friction Points

Aggregated from 9 process-reflection files across e2e-7.6-1 / 7.6-2 / 7.6-3 (3 generator + 3 evaluator + 3 documentation):

- **Bash `rg --output` confusion in e2e-7.6-1 generator** (count: 2). The generator called `rg --output ...` from Bash, where `--output` was interpreted as an `rg` CLI flag rather than a search pattern. Switched to the Grep tool. The friction is local (one task) but worth capturing: when sweeping for orphan CLI flags, the search pattern itself can collide with the search tool's flags. Suggested mitigation: use the Grep tool (which routes the pattern as a positional argument) rather than Bash `rg` for any pattern starting with `-`. Already noted in the e2e-7.6-1 process reflection's suggestions.
- **Multi-file code-read for C5 root-cause discovery** (count: 5, e2e-7.6-3 generator). After Chain 4.4 passed on the regressed tree, the generator reasoned through `ConfigLoader.php`, `sectionLists.ts`, `main.tsx`, and `HiddenInput.tsx` in sequence to derive C5. The investigation was correct but cost five sequential Read calls. The friction point is that the audit briefing's Hypothesis 1–4 templates did not anticipate C5; a fifth hypothesis covering "PHP-layer config transformation" would have shortened the path. (M2 captures this as a concrete fix.)
- **Hypothesis-templating gap for cross-layer regression candidates** (cross-cutting, e2e-7.6-3). The audit-procedure's investigation section is well-structured for TypeScript-internal hypotheses (Edit incomplete, bundle not rebuilt, assertion shape) but lacks a template for cross-layer hypotheses (PHP transforms data before TypeScript receives it). This is the same friction pattern Phase 7.5 review identified as "static context inaccuracy budget" but applied at the audit-procedure layer rather than the chain-authoring layer.

#### Effective Patterns

- **Predecessor-pattern reuse via verbatim briefing quotes** (e2e-7.6-2). The static-context briefing for e2e-7.6-2 quoted the e2e-7.5-4 generator's three corrections (WP-CLI shell-out, envelope keyed by field handle, `form#post.submit()`) verbatim, plus a directive to read Chain 4.3 at runtime. Result: one-iteration convergence with no rediscovery cycles. This is the design success case the Phase 7.5 review's prompt-improvement recommendations were structured for, and it worked here cleanly. The pattern is durable for sibling-chain authoring.
- **Iter-N+1 generator reads predecessor handoffs first** (e2e-7.6-3 — read e2e-7.6-1 + e2e-7.6-2 generator handoffs; e2e-7.6-2 — read e2e-7.5-4 generator handoff). Each Phase 7.6 task's generator pre-loaded the predecessor's deliverable before starting work. The pattern eliminates "what was the predecessor's actual output?" rediscovery cycles.
- **"Third MISSED → surface, don't auto-extend" rule applied cleanly** (e2e-7.6-3). The rule was stated twice (briefing + prompt) with explicit prohibitions on Phase 7.7 carve-outs, Chain 4.5 authoring, and procedure modification within the audit task. The generator reflection notes: "The rule's presence prevented the pattern of 'each MISSED surfaces a fix for the next attempt' from recurring a fourth time." This is the `acceptance-criteria` lesson + `out-of-scope-validation` lesson applied at audit-task scale.
- **Empirical asset-hash verification for bundle rebuild** (e2e-7.6-3). The generator captured asset hashes before Edit, after Edit + rebuild, and after restore + rebuild. The hash transitions are evidence that Step 2.5 ran correctly with the regressed source in the bundle (and that restore + rebuild returned the bundle to a non-regressed state). This is the audit-procedure's "show your work" discipline applied empirically.
- **Single-iteration convergence on all three implementation tasks** (cross-cutting). No retries; no scope expansions; no out-of-scope blockers. This is the cleanest Phase delivery in the spec's history (Phase 7.5 had three multi-iteration tasks; Phase 6 had eight iterations on e2e-6-1).

#### Prompt Improvement Recommendations

Based on aggregated reflections:

1. **Add Hypothesis 5 (PHP-layer config transformation) to `playwright-deliberate-regression-audit.md`'s investigation section.** The hypothesis would generalise to any TypeScript-layer regression where the trigger condition involves data emitted from PHP transforms. Suggested wording: "Hypothesis 5: The TypeScript code path's trigger condition depends on data emitted from a PHP transform; verify the PHP transform's output shape before assuming the TypeScript condition can be triggered from the browser." Cite specific PHP code paths the regression candidate's TypeScript layer reads from. (Closes M2; aligns with the Phase 7.5 review's "fixture trigger condition pre-flight" recommendation but at one layer up.)
2. **Add a "static-context cross-layer-validation pre-check" to chain-authoring task templates.** When a chain is authored as a regression-net for a TypeScript-layer condition, the static context briefing should explicitly cross-reference the data flow path from PHP through to the TypeScript condition trigger. (Closes M1; would have surfaced the Chain 4.4 design-assumption flaw before authoring.)
3. **Document the Bash `rg --output` collision in the generator template's "Tool friction" section.** When sweeping for CLI patterns starting with `-`, prefer the Grep tool over Bash `rg`. (Already noted in e2e-7.6-1 process reflection; should be promoted to template-level.)
4. **Capture "review-driven phase carve-out" as a Phase 8 lesson candidate.** Phases 7.5 and 7.6 are both review-driven carve-outs that responded to specific structural findings; the pattern works (small, tightly scoped, single-iteration convergence per task) but is implicit in the project history. (Closes M4.)

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application during Phase 7.6, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

**e2e-7.6-1** — Prescribed: `acceptance-criteria` (weight 5), `cross-source-schema-parity` (weight 3).
- `acceptance-criteria`: Applied — generator explicitly verified each of the 5 acceptance criteria before completing (sweep returned zero, Preconditions section present, Step 2.5 inserted, all 8 sites converted, no source/spec/fixture files modified). Code evidence confirms.
- `cross-source-schema-parity`: Applied — sweep was authored as a five-site list with site-by-site counts and equals-form preservation across three different files. Pattern parity preserved at all three spot-check sites verified by evaluator. Code evidence confirms.
Both lessons effective. No discrepancies.

**e2e-7.6-2** — Prescribed: `data-layer-context-flow` (weight 5), `playwright-spec-multi-layer-assertion-shape` (weight 4), `fixture-isolation-for-round-trip-tests` (weight 5), `wp-apifetch-parse-false-rejects` (weight 2).
- `data-layer-context-flow`: Applied — informed the placement of the load-bearing assertion at the post-save hidden-input readback boundary, matching the data-flow path described in the lesson. Code evidence confirms (`expect(sections).toHaveLength(1)` is on the persisted-back-to-DOM read, not on a pre-save state).
- `playwright-spec-multi-layer-assertion-shape`: Applied — Layer 1 (UI redirect + notice) + Layer 2 (DOM hidden-input readback) split. Code evidence confirms.
- `fixture-isolation-for-round-trip-tests`: Applied — `afterAll` REST DELETE pattern with captured `createdPostId` and `nonce` ensures no orphan posts. Code evidence confirms.
- `wp-apifetch-parse-false-rejects`: Not directly applicable — Chain 4.4 uses `page.request.post` (not `wp.apiFetch`). Self-reported as not applicable in the generator handoff; consistent.
Three of four lessons applied; one self-reported as not applicable (correctly). No discrepancies.

**e2e-7.6-3** — Prescribed: `acceptance-criteria` (weight 5), `fixture-isolation-for-round-trip-tests` (weight 5), `browser-crash-fallback-via-analysis` (weight 3).
- `acceptance-criteria`: Applied — generator verified all 10 acceptance criteria before writing the handoff; the MISSED verdict is a Critical finding, not a silent pass. Code evidence confirms.
- `fixture-isolation-for-round-trip-tests`: Applied — restore verified via `git checkout --` and empty `git diff`; cleanup invariant confirmed all four checks clean. Code evidence confirms.
- `browser-crash-fallback-via-analysis`: Applied — no dispatch crashes occurred, but the lesson's "analysis fallback" was applied at the MISSED-verdict root-cause investigation: code analysis (ConfigLoader.php, sectionLists.ts, main.tsx, HiddenInput.tsx) traced C5 once empirical dispatch returned MISSED. Code evidence confirms.
All three lessons effective. No discrepancies.

### Suggested Actions

**New lesson candidates** (Phase 7.6 surfaced three patterns worth lesson-capturing):

1. **`audit-procedure-as-template-deliverable`** (proposed, weight 4): The Phase 7.6 audit's deliverable structure (header / summary / step-by-step procedure / findings / recommendations / cleanup invariant / git status confirmation) is now consistent across three audit cycles (`regression-test-evidence.md`, `regression-test-evidence-rerun.md`, `regression-test-evidence-rerun-2.md`). The eight-section structure has proven its discipline value (each section is load-bearing for downstream consumers). The lesson would codify "an audit's deliverable IS the audit's primary output, not an afterthought; the structure is the discipline that prevents fabricated catch claims." Routes to Phase 8 lessons capture.

2. **`chain-as-codepath-pair-not-single-coverage`** (proposed, weight 4): Chain 4.3 + Chain 4.4 form a pair (happy-path / null-config-path) that exercises both branches of a conditional. The chain-pair pattern is structurally meaningful: a single chain catches one code path, but a pair catches a branch decision. The lesson would codify "for regression-net chains targeting a conditional, author the chain as a pair (one for each branch); a single chain that exercises only the if-branch leaves the else-branch as a structural gap." Routes to Phase 8 lessons capture. Note: even though Chain 4.4 turned out to target an architecturally unreachable branch (C5), the pair-design pattern is still load-bearing — it's the pattern that *would* have caught the regression if the else branch were reachable.

3. **`bundle-rebuild-precondition-for-typescript-regressions`** (proposed, weight 5): The C4 finding was structural — the JS bundle is a pre-built untracked artifact; no test-lifecycle step rebuilds it. The Step 2.5 fix is the canonical mitigation. The lesson would codify "TypeScript-layer regressions REQUIRE a bundle rebuild between source Edit and dispatch; the kitchen-sink browser executes the compiled bundle, not the source." Routes to Phase 8 lessons capture; weight 5 because the pattern has bitten the audit twice already (Phase 7 and Phase 7.5) and is now structurally closed.

**Existing lesson observations**:

- `acceptance-criteria` (current weight 5) — applied effectively in all three Phase 7.6 tasks. Maintain weight; no change recommended.
- `out-of-scope-validation` (not prescribed in Phase 7.6 but cited by the "third MISSED → surface" rule application) — the lesson's discipline is honoured at the audit-task level. Maintain.
- `cross-source-schema-parity` (prescribed in e2e-7.6-1, weight 3) — applied effectively for the five-site sweep. Could plausibly increase to weight 4 given consistent application across Phase 6, Phase 7, Phase 7.5, and Phase 7.6 (4 phases now). Suggested action: defer; weight increases benefit from one more phase of evidence to confirm the pattern is durable rather than phase-specific.

**No deprecation suggestions, no merge suggestions, no lesson summary rewrites.** All currently-prescribed lessons applied cleanly with no discrepancies between prescription, self-report, and code evidence.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by `task-creation-result.md` handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

**e2e-7.6-1** (Preconditions section + Step 2.5 + 5-site `--output` sweep)
- **Prompt effectiveness**: High. The prompt was authored as a tightly-scoped single-deliverable task (template edit + sweep) with explicit pre-edit grep verification, site-by-site counts, and load-bearing acceptance criteria (zero matches in the post-edit sweep). The generator produced exactly the output the prompt prescribed in one iteration.
- **Prompt issues**: One minor friction (Bash `rg --output` collision; documented in generator process reflection). Otherwise, the prompt's structure was load-bearing and effective.
- **Template catalogue usage**: `generator/skill-implementation.md` was the advisory template (markdown-only deliverable; no source code). Appropriate selection.
- **Validations accuracy**: The five-site sweep verification command (`rg -n "--output[ =]test-results-" .context/praxis/templates/ .frameworks/praxis/`) is the load-bearing post-edit check. The validation array was minimal (no type-check / lint / test / build because it's a markdown-only edit) — correct for the deliverable shape.

**e2e-7.6-2** (Chain 4.4 authoring with predecessor-pattern reuse)
- **Prompt effectiveness**: High. The prompt quoted the e2e-7.5-4 generator's three corrections verbatim + directed runtime read of Chain 4.3 + specified the load-bearing assertion shape (`toHaveLength(1)`). The generator produced one-iteration convergence with no rediscovery cycles. This is the design success case the Phase 7.5 review's recommendations were structured for.
- **Prompt issues**: One minor inconsistency (`_handle` in the briefing's pseudo-code vs. `handle` in the actual data structure; the generator correctly used `.handle`). Captured in L1 finding.
- **Template catalogue usage**: `generator/playwright-kitchen-sink.md` was the advisory template. Appropriate selection.
- **Validations accuracy**: The full validation set (type-check, lint, test, build, browser) was run. Browser validation included a targeted `--grep "Chain 4.4"` run plus the full kitchen-sink-free / kitchen-sink-premium dispatches. Correct for the deliverable shape.

**e2e-7.6-3** (Third pa-8.5-2 audit attempt with updated procedure)
- **Prompt effectiveness**: High for procedure execution, but the task's hoped-for outcome (CAUGHT) was not achieved. The MISSED verdict was honourably surfaced with rigorous root-cause analysis per the "third MISSED → surface" rule. The prompt's load-bearing instruction was the rule itself ("If MISSED a third time, the spec's testing strategy needs deeper architectural review per Phase 7.5 review's caveat — surface that as a discrete finding, do NOT auto-extend further") — and the generator honoured it cleanly.
- **Prompt issues**: One template-level gap (Hypothesis 5 (PHP-layer config transformation) absent from the audit-procedure investigation section; documented in M2 + Prompt Improvement Recommendation #1).
- **Template catalogue usage**: `generator/playwright-deliberate-regression-audit.md` was the advisory template. Appropriate selection.
- **Validations accuracy**: The audit's validation set (type-check, lint, browser) is correct for an audit-task shape. The browser validation was the full kitchen-sink dispatch on both environments at baseline, regressed-tree, and restored-tree — correct for the deliverable shape.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| e2e-7.6-1 | templates/base/standard-pipeline.yaml | None recorded | None |
| e2e-7.6-2 | templates/base/standard-pipeline.yaml | None recorded | None |
| e2e-7.6-3 | templates/base/standard-pipeline.yaml | None recorded | None |

All three tasks used the standard pipeline cleanly. No customisations recorded across any of the three manifests, which is consistent with the single-iteration convergence pattern.

### Pattern Observations

- **Customisation candidates**: None — the three Phase 7.6 tasks ran on the standard pipeline without customisation.
- **Context removal candidates**: None — all context files were referenced and used.
- **Optional step candidates**: None — the standard-pipeline steps fired in sequence per task.
- **Handoff format candidates**: None — all handoffs (generator-result, evaluator-result, documentation-result, process-reflection) followed their template formats. The audit deliverable's eight-section structure proved durable across three audit cycles.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md`
- **Change**: Add a "Hypothesis 5 — PHP-layer config transformation" subsection to the investigation guidance, with template wording suggesting verification of PHP transform output shape before assuming a TypeScript condition can be triggered from the browser. Cite the specific PHP code path the regression candidate's TypeScript layer reads from (e.g., for sections-field reconciliation: `ConfigLoader::resolveHandles()` is the load-bearing transform).
- **Evidence**: e2e-7.6-3 generator's process reflection explicitly suggests this addition; C5 was discovered through five sequential code-reads after the MISSED verdict; the hypothesis would have shortened the path.
- **Rationale**: The audit-procedure's existing four hypotheses are TypeScript-internal (Edit incomplete, bundle not rebuilt, assertion shape, deeper code-path issue). For TypeScript-layer regressions where the trigger involves data emitted from PHP transforms, a cross-layer hypothesis is needed. Future TypeScript-layer audits will benefit; the absence cost ~5 sequential reads in e2e-7.6-3.

**Recommendation 2** (priority: medium)
- **Template**: Static-context briefing template for chain-authoring tasks (e.g., the `c3-context-and-chain-4.4-spec.md` shape used by e2e-7.6-2)
- **Change**: Add a "Cross-layer data-flow validation" subsection that, for chains targeting a TypeScript-layer condition, explicitly walks the data flow path from PHP through to the TypeScript trigger condition. The subsection should name each transform step (e.g., `ConfigLoader::assemblePostType()` → `resolveField()` → `resolveHandles()`) and confirm that the chain's seed data reaches the trigger condition via the named path.
- **Evidence**: M1 (the Chain 4.4 design-assumption flaw could have been caught at e2e-7.6-2 authoring time if the briefing had cross-referenced the PHP `resolveHandles` flow). The pattern would have surfaced C5 before Chain 4.4 was authored.
- **Rationale**: Chain-authoring tasks for regression-nets currently focus on the test-side (assertion shape, fixture configuration). For cross-layer trigger conditions, validating the data flow end-to-end before authoring is load-bearing.

**Recommendation 3** (priority: medium)
- **Template**: `.context/praxis/templates/generator/general.md` (or a new "Tool friction notes" appendix)
- **Change**: Document the Bash `rg --output` collision pattern: when sweeping for CLI patterns that start with `-`, prefer the Grep tool over Bash `rg`. Bash interprets `--output` as an `rg` CLI flag rather than a search pattern.
- **Evidence**: e2e-7.6-1 generator's process reflection (count: 2). Pattern is local but durable.
- **Rationale**: The pattern is reproducible and the mitigation is simple; capturing it once at the template level prevents per-agent rediscovery.

**Recommendation 4** (priority: low)
- **Template**: Phase 8 lessons capture (e2e-8-1) — new lessons proposed in Section 2 above (`audit-procedure-as-template-deliverable`, `chain-as-codepath-pair-not-single-coverage`, `bundle-rebuild-precondition-for-typescript-regressions`)
- **Change**: Author the three lesson detail files + add to `lessons/index.yaml` per the lesson-capture protocol.
- **Evidence**: All three patterns are observed in Phase 7.6 with empirical evidence (audit deliverable structure across three cycles; Chain 4.3/4.4 pair design; C4 closure via Step 2.5).
- **Rationale**: Lesson capture is the appropriate vehicle for codifying these patterns; the Phase 7.6 review surfaces them but defers the actual capture to Phase 8 per the spec's structure.

---

## Phase 7.6-Specific Analyses

### A10 closure verification

**Outcome: A10 status remains `Invalidated` after the third MISSED verdict.**

The `spec.md` row A10 (line 72) was updated by e2e-7.6-3 generator with:
- **Status**: `Invalidated` (correct for MISSED verdict)
- **Validated When**: `Phase 7.5 (e2e-7.5-6) + Phase 7.6 (e2e-7.6-3)` (correctly extended)
- **Notes (Outcome column)**: Appended C5 finding ("PHP ConfigLoader resolves all section-handle strings to inline SectionConfig objects before emitting the data-config JSON to the browser. At React mount time, field.sections is an array of inline objects (never string handles), so resolveSections() always returns resolvedSections.length >= 1 (all configured handles are resolvable from PHP) and the else branch (resolvedSections.length === 0) is architecturally unreachable from the browser"), references `tests/e2e/shared/regression-test-evidence-rerun-2.md`, and routes to Phase 8.

I independently verified the C5 finding by reading:
- `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php:160–161` — `if (($type === 'sections' || ...) && isset($field['sections']) && is_array($field['sections'])) { $field['sections'] = $this->resolveHandles($field['sections']); }` confirms PHP transforms string handles to inline objects.
- `src/lib/sectionsDataLayer.ts:265` — `const resolvedSections = resolveSections(field.sections, sectionLists)` confirms the TypeScript reads `field.sections` (which is the PHP-transformed array) for the condition trigger.

The C5 finding is empirically grounded.

The deliverable references are consistent: A10's Notes column references `regression-test-evidence-rerun-2.md`; the deliverable's header references e2e-7.6-3; the deliverable preserves `regression-test-evidence-rerun.md` (Phase 7.5) byte-identical.

This is the **third MISSED verdict** for A10. Per the prompt's verdict criteria: "REQUEST_CHANGES: ... A10 is `Invalidated` (third MISSED) with a rigorous deliverable + Phase 8 recommendation (the 'third MISSED' rule allows this verdict)." The deliverable is rigorous (eight-section structure, empirically-grounded C5 derivation, four-item Phase 8 recommendation); the Phase 8 recommendation is precise (verify dead-code hypothesis, evaluate pa-8.5-2's TypeScript layer, select a different regression candidate, audit the discriminator). Routes to REQUEST_CHANGES.

### C3 + C4 closure verification

**C3 closure (Chain 4.4 exists in both spec files and exercises the regressed `else` branch by design)**:

```
$ rg -n "Chain 4.4" tests/e2e/free/kitchen-sink.spec.ts tests/e2e/premium/kitchen-sink.spec.ts
tests/e2e/free/kitchen-sink.spec.ts:15: *   Chain 4.4 — React reconciliation null-config-path (regression-net for pa-8.5-2 else branch)
tests/e2e/free/kitchen-sink.spec.ts:666:test.describe('Chain 4.4 — React reconciliation null-config-path (regression-net for pa-8.5-2 else branch)', () => {
tests/e2e/premium/kitchen-sink.spec.ts:15: *   Chain 4.4 — React reconciliation null-config-path (regression-net for pa-8.5-2 else branch)
tests/e2e/premium/kitchen-sink.spec.ts:801:test.describe('Chain 4.4 — React reconciliation null-config-path (regression-net for pa-8.5-2 else branch)', () => {
```

Chain 4.4 exists in both spec files. The chain seeds a post with `unresolvable-section-handle` (verified absent from `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`'s sections list and absent from `tests/e2e/fixtures/sections/`). C3 is procedurally closed. The C5 finding shows the closure does not produce a CAUGHT verdict (the seeded handle affects `currentValue`, not `field.sections`), but the chain's authoring honoured C3's letter and intent — the design assumption was correct per the briefing, and the C5 architectural fact was not knowable until the audit ran.

**C4 closure (Preconditions section + bundle-rebuild step in audit-procedure template)**:

```
$ rg -n "## Preconditions" .context/praxis/templates/generator/playwright-deliberate-regression-audit.md
15:## Preconditions

$ rg -n "npm run build:free && npm run build:premium" .context/praxis/templates/generator/playwright-deliberate-regression-audit.md
70:cd /data/projects/wp-component-editor && npm run build:free && npm run build:premium
```

Preconditions section present at line 15; bundle-rebuild command present at line 70 (within Step 2.5). The Step 2.5 step opens with the PHP-skip directive ("Skip this step if the regression target is a PHP file") and back-references the Preconditions section. C4 is procedurally closed.

Empirical confirmation in e2e-7.6-3: the asset-hash transition (free `main-BnAbqtw8.js` → `main-40TRw900.js` after Edit + rebuild → `main-CLR9Tp-U.js` after restore + rebuild) confirms Step 2.5 ran with the regressed source in the bundle. C4 is empirically closed.

**Both C3 and C4 closures are structurally complete and verified empirically.**

### `--output` sweep verification

```
$ cd /data/projects/wp-component-editor && rg -n "--output[ =]test-results-" .context/praxis/templates/ .frameworks/praxis/
(no output — zero matches)
```

**Result: zero matches across both directories.** The five-site sweep (1 in audit-procedure, 4 in evaluator/prompt, 3 in composition-diagram) is empirically clean. e2e-7.6-1's load-bearing acceptance criterion is satisfied. No high finding.

### Predecessor-pattern reuse

Chain 4.4 reuses Chain 4.3's helpers and surfaces directly. I read both chains and confirmed:

- **`postJson<CreatedPost>(...)` helper**: Reused. Free Chain 4.4 line 718 calls `postJson<CreatedPost>(page, '/wp-json/wp/v2/wce_e2e_test', nonce, {...}, 'POST /wp/v2/wce_e2e_test (Chain 4.4 setup)')`. The helper is defined at line 105 (free) — single definition, multiple call sites.
- **`readNonce(page)` helper**: Reused. Free Chain 4.4 line 716 calls `readNonce(page)`. The helper is defined at line 90 (free) — single definition, multiple call sites.
- **`CreatedPost` interface**: Reused. Defined at line 78 (free) — single definition; used as the type parameter in Chain 4.3 (line 315), Chain 4.4 (line 718), and other chains. No duplication.
- **Container names**: Reused. Free Chain 4.4 line 752 uses `wce_free_php_cli`; premium Chain 4.4 uses `wce_premium_php_cli`. Same per-environment naming as Chain 4.3.
- **REST routes**: Reused. Both Chain 4.3 and Chain 4.4 use `/wp-json/wp/v2/wce_e2e_test` (POST) and `/wp-json/wp/v2/wce_e2e_test/{id}?force=true` (DELETE in `afterAll`). No duplication.
- **Field handle**: Reused. Both chains use `const fieldHandle = 'content'`. Chain 4.4's envelope is keyed by `[fieldHandle]: [...]`, matching Chain 4.3's pattern.
- **Hidden-input selector**: Reused. Both chains use `page.locator('input[name="wce_data"][type="hidden"]').first().getAttribute('value')`. Identical selector.
- **Form-submit mechanism**: Reused. Both chains use `page.locator('form#post').evaluate((form: HTMLFormElement) => form.submit())` wrapped in `Promise.all` with `page.waitForURL`. The `page.on('dialog', (dialog) => dialog.accept().catch(() => {}))` pre-emptive handler is also present in both.
- **`import { execFileSync } from 'node:child_process'`**: Reused. Already added to both spec files by Chain 4.3 (line 53 premium, line 59 free); Chain 4.4 verified non-duplication before authoring.

**No duplication of any of the predecessor surfaces. Chain 4.4 is purely additive (398 insertions, 0 deletions across both spec files).**

### Predecessor-correction reuse

Per the e2e-7.5-4 generator's predecessor-output discipline, Chain 4.4 should have applied Chain 4.3's three context corrections directly:

1. **WP-CLI shell-out for `_wce_data` seeding** (NOT REST meta): Applied. Free Chain 4.4 lines 746–763 use `execFileSync('docker', ['exec', '-w', '/var/www/html', 'wce_free_php_cli', 'wp', '--allow-root', 'post', 'meta', 'update', String(createdPostId), '_wce_data', wceDataJson], { stdio: 'pipe' })`. The REST POST body does NOT include `meta: { _wce_data: ... }`. Correction applied directly without rediscovery.

2. **Envelope keyed by field handle `content`** (NOT literal `sections`): Applied. The seeded JSON is `{ [fieldHandle]: [...] }` where `fieldHandle = 'content'`. The literal string `"sections"` does not appear as an envelope key in Chain 4.4. Layer 2 readback parses `wceData[fieldHandle]`. Correction applied directly without rediscovery.

3. **`form#post.submit()` for publish** (NOT `page.click('#publish')`): Applied. Free Chain 4.4 lines 784–792 use `Promise.all([page.waitForURL(...), page.locator('form#post').evaluate((form: HTMLFormElement) => { form.submit(); })])`. No `page.click('#publish')` in Chain 4.4. Correction applied directly without rediscovery.

**All three predecessor corrections applied directly. No iter-1 → iter-2 boundary was traversed for static-context correction.** This is the single-iteration convergence the Phase 7.5 review's prompt-improvement recommendations were structured for, and it worked here cleanly. **No friction signal to capture for Phase 8 lessons** — this is the clean case.

---

## Recommendation: REQUEST_CHANGES

Per the prompt's verdict rubric:

> - **APPROVE**: all Phase 7.6 implementation work delivered cleanly; A10 is `Confirmed`; sweep returned zero matches; no critical or high findings.
> - **REQUEST_CHANGES**: A10 is `Confirmed` BUT one or more high/medium findings need remediation before Phase 7.6 closes; OR A10 is `Invalidated` (third MISSED) with a rigorous deliverable + Phase 8 recommendation (the "third MISSED" rule allows this verdict).
> - **BLOCK**: A10 is `Invalidated` AND the third-MISSED finding is weakly-grounded (speculation rather than rigorous root cause); OR Phase 7.5 findings (C3, C4) regressed during Phase 7.6 work; OR critical sweep gaps remain.

**A10 is `Invalidated` (third MISSED). The C5 root-cause finding is rigorously grounded** (independently verified via PHP + TypeScript code reads), the deliverable structure is sound (eight required sections present), and the Phase 8 recommendation is precise (four sub-items: verify dead-code hypothesis, evaluate pa-8.5-2's TypeScript layer, select a different regression candidate, audit the discriminator).

Phase 7.5 findings did NOT regress during Phase 7.6 work:
- C3 procedurally closed (Chain 4.4 authored; verified by `rg -n "Chain 4.4"`).
- C4 procedurally and empirically closed (Preconditions + Step 2.5 in audit-procedure template; asset-hash transition confirmed).
- The five-site `--output` sweep is empirically clean (zero matches).

Critical sweep gaps did NOT remain:
- All 8 orphan `--output test-results-{name}` sites converted to `test-results/{name}` form across all three template files.

The Phase 7.6 implementation work itself is **the cleanest delivery in the spec's history** (single-iteration convergence on all three tasks; no retries; no scope expansions; no out-of-scope blockers). The `acceptance-criteria` lesson and `out-of-scope-validation` lesson were applied at audit-task scale: the MISSED verdict was honourably reported with rigorous root cause; the "third MISSED → surface, don't auto-extend" rule was honoured.

**The verdict lands at REQUEST_CHANGES because A10 remains Invalidated and the H1 finding (cross-reference improvement in the Recommendations section of `regression-test-evidence-rerun-2.md`) + the M1/M2/M3/M4 findings (Chain 4.4 design-assumption flaw + Hypothesis 5 template addition + carry-forward set + review-driven-carve-out lesson) warrant remediation before the spec progresses to Phase 8.** None of the findings are blocking; all are addressable in a small review-fix commit and a Phase 8 documentation pass.

**Recommended remediation sequence** (low-risk, high-value):

1. Phase 7.6 review-fix:
   - Add explicit "see § Findings — Critical C5 above for mechanism" cross-reference at the start of the Recommendations section in `regression-test-evidence-rerun-2.md` (closes H1).
   - Optionally update the static-context briefing for Chain 4.4 (`c3-context-and-chain-4.4-spec.md`) to use `handle` consistently (closes L1).
2. Phase 8 documentation pass (e2e-8-1):
   - Add Hypothesis 5 (PHP-layer config transformation) to `playwright-deliberate-regression-audit.md`'s investigation section (closes M2).
   - Add a "Cross-layer data-flow validation" subsection to chain-authoring static-context briefing template (closes M1).
   - Add A2 + A8 + A10 (post-Phase-8) to a "Phase 9 carry-forward audit" subsection (closes M3 / Phase 7.5-review M2 / Phase 7-review M4/M5).
   - Document the Bash `rg --output` collision pattern (closes Recommendation 3).
   - Author three new lesson candidates: `audit-procedure-as-template-deliverable`, `chain-as-codepath-pair-not-single-coverage`, `bundle-rebuild-precondition-for-typescript-regressions` (closes Recommendation 4).
   - Capture the "review-driven phase carve-out" pattern as a lesson candidate (closes M4).
3. Phase 8 architectural review (separate scope, per the C5 deliverable's recommendation):
   - Verify the dead-code hypothesis for the pa-8.5-2 TypeScript safety-net `else` branch.
   - Evaluate pa-8.5-2's TypeScript layer (remove vs. retain as defence-in-depth).
   - Select a different regression candidate for catch-verdict validation.
   - Audit the audit-procedure's discriminator for cross-layer regression candidates.

Phase 7.6 itself is closed cleanly by this review. The unresolved A10 status routes to Phase 8 architectural review per the C5 deliverable's recommendation, not to a Phase 7.7 carve-out.
