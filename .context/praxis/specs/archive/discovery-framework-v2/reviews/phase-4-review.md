# Code Review: discovery-framework-v2 - Phase 4: Sweep-delete dangling concepts

## Summary

Phase 4 executed a mechanical sweep removing four v1 dangling concept tokens — `question-ledger`, `skip-log`, `skipped-frameworks`, and `multi-framework` — from six surviving discovery-framework files, plus deletion of the tracked `.context/discovery/templates/question-ledger.yaml` template. The four soon-to-be-deleted category SKILLs (`discovery-{identity,positioning,audience,messaging}`) were correctly left untouched as the documented Phase 5 df2-5-2 inheritance surface.

The sweep landed in a single implementation commit (`b42c6ab1`). The generator surfaced three deviations (two inventory-capture gaps plus one arithmetic-consistency consequence) and the evaluator adjudicated all three as non-remediation findings. Independent re-verification at this review confirms: every Phase Sw token grep is residual-bounded to the four category-SKILL directories (one documented `skipped-frameworks` field-enumeration hit in `category-retrospective/SKILL.md` line 151 surfaced explicitly by the generator as Deviation 2); init SKILL count-arithmetic is consistent across all six surfaces (Step 3 prose, eight File-N-of-M headings, Step 4b table, Step 4c parse-check, Step 5 success report, Step 5 final paragraph); both pair-symmetry surfaces are byte-identical post-sweep; and out-of-scope discipline held perfectly (zero category-SKILL or `subjects/` modifications). The deliverable is markdown/YAML only — no validation commands apply.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| .frameworks/discovery/routes/category-retrospective/SKILL.md | +1/-4 | PASS |
| .frameworks/discovery/routes/synthesise-foundation/SKILL.md | +3/-3 | PASS |
| .frameworks/discovery/routes/review-questions/SKILL.md | +0/-0 (defensive verification target — no in-scope hits) | PASS |
| .frameworks/discovery/routes/init/SKILL.md | +33/-62 | PASS |
| .context/discovery/templates/session.md | +1/-8 | PASS |
| .context/discovery/config/preferences.yaml | +0/-6 | PASS |
| .context/discovery/templates/question-ledger.yaml | DELETED (23 lines) | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown/YAML deliverable |
| Lint | N/A | markdown/YAML deliverable |
| Tests | N/A | markdown/YAML deliverable |
| Build | N/A | markdown/YAML deliverable |

The evaluator's Phase Sw (Sweep Verification) sub-checks are the load-bearing verification surface; this review's Appendix A independently re-runs the four bare-form ripgreps against the working tree.

## What's Good

- **Clean independent verification across three layers.** Generator's per-file post-edit greps, evaluator's two-pass Sw1/Sw2 full-tree greps, and this review's Appendix A re-run all produced identical per-file/per-token counts. The byte-identical contract held perfectly, and the layered independence delivered the layer-4 backstop the sweep contract was designed for.
- **Out-of-scope discipline held perfectly.** `git diff --name-status` shows zero modifications to any of the four to-be-deleted category SKILLs and zero modifications under `.context/discovery/subjects/`. The four ripgrep verification commands scope correctly to the four allowed roots and never broaden to `subjects/`, specs, or `.git/`. The race risk against Phase 5 df2-5-2 is fully avoided.
- **Init SKILL atomic-group landed cleanly.** All six count-arithmetic consistency checks pass on independent re-verification (eight File-N-of-M headings all ending `of 8`; Step 3 prose `eight`; Step 4b 10-row table; Step 4c three-named-YAML files; Step 5 `wrote 8 scaffold files`; Step 5 final paragraph names `discovery` + `discovery-framework` only). The generator's pre-handoff six-check re-verification (added during task-authoring review remediation) demonstrably caught and corrected the Deviation 3 "nine inline files" reference in the Copy seed content section header.
- **Pair-symmetry held both surfaces byte-identical.** session.md ↔ init File 2 inline write and preferences.yaml ↔ init File 8 inline write are byte-identical post-sweep. The scaffold-then-edit contract for future projects' init scaffolding is intact.
- **Surviving prose reads naturally after paragraph-level deletions.** The category-retrospective Context Loading list renumbered cleanly (step 9 → step 8); the Boundaries paragraph is a coherent standalone read about read-only paths; the synthesise-foundation Next steps paragraph stands alone on its downstream-readiness-signals substance. No orphaned connectors ("Also …", "However, …") surfaced.
- **Disciplined deviation handling.** All three generator deviations were surfaced explicitly with paragraph-level rationale (inventory capture gaps for synthesise-foundation lines 191/199 and category-retrospective line 151; arithmetic-consistency consequence in the Copy seed section). The "halt and surface" discipline correctly fired for Deviation 2, where catalogue semantics rather than memory had to adjudicate the in-scope-vs-out-of-scope boundary.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — `skipped-frameworks` field-enumeration reference at `category-retrospective/SKILL.md` line 151 (documented residual, non-blocking)**

`category-retrospective/SKILL.md` line 151 contains: "The five hyphenated keys the retrospective consumes from each artefact's appendix are `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, and `re-entry-markers`."

This hit lives outside the four to-be-deleted category-SKILL directories. The generator surfaced it as Deviation 2 and the evaluator adjudicated it as a documented residual on three grounds: (1) the frozen catalogue's rewrite semantics for `skipped-frameworks` explicitly limits in-scope rewrites to two surfaces (`session.md` and `init/SKILL.md`); this hit is outside both; (2) the prose remains semantically accurate — historical session artefacts on disk carry `skipped-frameworks: []` in their YAML appendices and the retrospective parser does encounter the key when reading them; (3) the surrounding sentence describes parser-reads behaviour, not a write-target documentation surface for a removed feature.

I concur with the evaluator's adjudication. Two follow-on observations:

1. The frozen catalogue's "limited to two surfaces" clause for `skipped-frameworks` is correct prose for the rewrite scope, but it implicitly assumes the inventory captured every occurrence on the in-scope surfaces. The capture gap surfaced here. The generator's suggestion to use `rg -c` rather than manual inspection at task-creation time (process-reflection-generator.md, suggestion 1) is the right corrective for future sweep-task inventories.
2. The `category-retrospective` Element 1 prose at line 151 will become semantically stale once Phase 6 closes the v2 artefact schema — the field will no longer appear in newly-written sessions, only in the historical record on disk. A future retrospective-cleanup task may want to refine the sentence to distinguish "keys the parser tolerates in historical artefacts" from "keys v2 sessions write". This is observation-level, not a Phase 4 finding.

No remediation required. Recording as Low for audit-trail visibility.

### Process Observations

#### Common Friction Points

Aggregated from `process-reflection-generator.md` and `process-reflection-evaluator.md`:

- **Inventory capture gaps surface as in-flight adjudication friction.** Two of three generator deviations (synthesise-foundation 3 hits vs 1 captured; category-retrospective 1 hit vs 0 captured) were inventory-capture gaps, not file modifications post-freeze. The generator surfaced both at runtime and applied the catalogue's paragraph-deletion semantics; the evaluator independently confirmed the catalogue's "limited to two surfaces" clause before adjudicating Deviation 2 as out-of-rewrite-scope. The friction is bounded by the "halt and surface" discipline but consumes evaluator budget.
- **Init SKILL sequential edit line-number drift.** Coordinated-edits line numbers captured at task-creation time shifted after the File-5-of-9 block deletion (~30 lines removed). The generator re-anchored against textual landmarks rather than trusting line numbers — this is the correct discipline but adds verification overhead. The "nine inline files" reference in the Copy seed section header was not named in coordinated-edits.md but caught by post-deletion re-read as an arithmetic-consistency consequence (Deviation 3).
- **Sw1/Sw2 verbatim-paste overhead.** The four bare-form ripgreps against the full `.frameworks/discovery/` tree return very long outputs (the four category-SKILL files each contribute many hits per token). The evaluator's process reflection notes the verbatim-paste requirement consumes significant handoff space (~270 lines for the `skipped-frameworks` and `skip-log` greps combined) but is correct per the independence contract.
- **Deviation 2 adjudication required catalogue re-read.** The evaluator had to independently re-read the frozen catalogue's "in-scope rewrites are limited to two surfaces" clause before concluding the category-retrospective line 151 hit was a documented residual rather than a real miss. Not a tool failure; a disambiguation step the catalogue text could pre-empt.

#### Effective Patterns

- **Four static-context-file structure reduced friction at the in-scope-vs-confounder boundary.** `frozen-catalogue.md` carried per-token rewrite semantics; `sweep-targets.md` carried per-file pre-sweep hit counts and rewrite plans; `out-of-scope.md` carried the three exclusion groups with rationale; `init-coordinated-edits.md` carried the eleven coordinated edits with the six end-state consistency checks. The generator credited this structure as the discipline anchor: catalogue and inventory as load-bearing source, not memory.
- **Per-file post-edit grep loop prevented end-of-sweep misses.** After each file edit, the generator ran 4 bare-form ripgreps against the edited file (24 calls total across 6 files). All ran cleanly on first attempt; no retries needed. The repetition surfaces each edit's completeness at the moment it lands, not at sweep-end where a miss would be harder to attribute.
- **Pair-symmetry pre-handoff re-verification (added at task-authoring review remediation) caught zero drift.** Both pairs (init File 2 ↔ session.md; init File 8 ↔ preferences.yaml) were byte-identical on first verification — no remedial symmetric edits needed. The discipline served as a confidence gate even though it did not catch a regression here, validating its inclusion as a permanent pre-handoff check.
- **`git rm` of the tracked template file succeeded on first attempt without sandbox denial.** The fifth-risk surface flagged in task-creation-result did not materialise.

#### Prompt Improvement Recommendations

Two prompt-improvement recommendations rooted in the aggregated reflections:

1. **Catalogue text should explicitly distinguish "key-name references in field-enumeration lists" from "documented concept surfaces".** Cited by generator suggestion 2 and the evaluator's Deviation 2 adjudication friction. The frozen-catalogue currently says "in-scope rewrites are limited to two surfaces" — true but it puts adjudication of out-of-the-two-surfaces hits in the generator's halt-and-surface path rather than a clean sweep. Adding a one-line clarification ("key-name references in field-enumeration lists that document parser-reads behaviour are documented residuals, not in-scope rewrite surfaces") would remove the ambiguity at catalogue-author time rather than re-deriving it at run time. Template touch-point: `templates/generator/mechanical-sweep.md`'s catalogue-authoring guidance, plus the sweep-task's static-context generation. Single-task evidence only (n=1); record as observation for the next sweep-shaped task to confirm or refute as a pattern.

2. **Inventory-capture should use `rg -c` count rather than manual hit-by-hit transcription.** Cited by generator suggestion 1 and Deviation 1 (synthesise-foundation 3 actual hits vs 1 inventory). The two missed hits at lines 191 and 199 both contained "question ledger" as a quoted phrase in a boundary/scope enumeration list — a pattern easy to miss when manually scanning for the first occurrence. Adding a `rg -c` count to the inventory-authoring step would catch the gap at task-creation time rather than at sweep-time. Template touch-point: `templates/generator/mechanical-sweep.md`'s inventory-authoring guidance. Single-task evidence (n=1); record forward as informational.

A third evaluator-side recommendation (allow file-level summarisation of grep outputs in Sw1/Sw2 rather than full verbatim paste) is presented in process-reflection-evaluator.md suggestion 2. I weight this lower because the verbatim-paste serves as a cheap structural audit-trail without burdening the evaluator's reasoning chain. The independence contract is preserved by the re-run itself, not the paste — but the paste produces a forensic surface a future reviewer can grep against without re-running the commands. Forward as observation; no recommended template change.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

The task's `lessons` array in `tasks/index.yaml` is `[]`. No lessons were prescribed via the array; no array-membership-level prescription-vs-application discrepancy can be evaluated.

The task-creation-result references two lessons as informing prompt design without being prescribed:

- **`sweep-table-in-handoff` (weight 3)**: the lesson prescribes that mechanical-sweep generators include a per-file candidate/decision/reason table in the handoff for auditable structure. The generator's handoff includes this table (handoff item 8 "Sweep table", 7 rows covering all six in-place edit targets plus the file deletion target, with columns for per-token pre-sweep counts, decision, and notes). The pattern surfaced in execution without prescription — effective application via the template's codified discipline rather than via the lessons array.
- **`refactors-replace` (weight 4)**: the lesson prescribes the cross-task contract-shift framing — Phase 4 sweeps the surfaces that Phase 5 df2-5-2 then deletes wholesale. The generator's handoff and commit message both name the Phase 5 deferral surface explicitly ("the four to-be-deleted category SKILLs are deferred to Phase 5 df2-5-2 as a wholesale directory removal; their residual hits on the four token shapes are Phase 4's documented confounder set"). The cross-task framing surfaced effectively without prescription.

Both lessons informed the work as the task-creation-result claimed. Neither requires a weight adjustment based on this single data point.

### Suggested Actions

**No new lessons recommended.** The sweep applied existing disciplines — sweep-table-in-handoff, refactors-replace, the mechanical-sweep template's own lesson-enumeration discipline, and the pair-symmetry pre-handoff discipline added at task-authoring review remediation — without producing new repeated patterns that warrant lesson capture. The two prompt-improvement recommendations under Section 1 (catalogue text clarification for key-name-references-in-field-enumeration-lists; inventory `rg -c` adoption) are at the template-text level, not the cross-spec-pattern level that lesson capture requires.

**No weight adjustments recommended.** Both informing lessons (`sweep-table-in-handoff` weight 3, `refactors-replace` weight 4) applied effectively without prescription. A weight increment is not warranted on n=1 evidence per the lessons-system n>=3 threshold.

**No summary rewrites, deprecations, or merge suggestions recommended.** The two lessons remain accurate one-liners that capture the patterns observed.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by the task-creation-result handoff (task author intent) compared against execution outcomes.

### Task Design Assessment

**Prompt effectiveness (df2-4-1)**: The generator produced exactly what the task-creation reasoning intended — a mechanical, paragraph-level, pair-symmetric, out-of-scope-respecting sweep across the six surviving files and the one file deletion. The generator followed the prompt faithfully on every load-bearing surface:

- Catalogue and inventory served as load-bearing source rather than memory (the generator re-read the four static-context files before any edit per the prompt's instruction).
- Per-file post-edit grep landed at every file (24 calls total, all clean first-attempt).
- Post-sweep full-tree greps confirmed the expected residual scope (non-zero hits only inside the four category-SKILL directories, plus the documented Deviation 2 hit in category-retrospective).
- Pair-symmetry pre-handoff re-verification landed at both surfaces (no remedial edits needed; both pairs byte-identical first-pass).
- Init six-check pre-handoff re-verification landed at all six surfaces (no drift).
- "Halt and surface" discipline fired correctly on Deviation 2 rather than the generator silently making an in-scope-vs-out-of-scope judgement call.

No deviations or misinterpretations of intent. The three documented deviations were two inventory-capture gaps (a task-creation-time artefact, not a generator interpretation) plus one arithmetic-consistency consequence (a natural extension of Edit 2's "nine → eight" semantics, correctly applied without scope extension).

**Prompt issues**: No generator struggles were traceable to ambiguous, missing, or conflicting instructions in the prompts. The two friction points (inventory capture gap; Deviation 2 catalogue-semantics adjudication) were both task-creation-time concerns — inventory completeness and catalogue text precision — not run-time prompt design issues. The catalogue-text clarification surfaced under Section 1's prompt-improvement recommendations is the corrective at the right layer (the static-context surface, not the run-time prompt).

**Template catalogue usage**: The task author departed from the project plan's advisory templates (`generator/refactor.md` → `generator/mechanical-sweep.md`; `evaluator/prompt.md` → `evaluator/sweep-verification.md`). Both departures are justified by the templates' own selection guidance:

- `generator/mechanical-sweep.md` requires a frozen catalogue of tokens + a frozen file inventory with per-file hit counts + per-occurrence mechanical rewrite + markdown/YAML-only deliverable. All four criteria fit verbatim. `generator/refactor.md` targets runtime-behaviour-bearing refactors with a build gate, which this task lacks.
- `evaluator/sweep-verification.md` is the dedicated pair for `generator/mechanical-sweep.md`; it codifies the five Phase Sw sub-checks (Sw1 pre-sweep grep / Sw2 post-sweep zero-hit grep / Sw3 namespaced-form parity / Sw4 confounder verification / Sw5 out-of-scope exclusion completeness) that `evaluator/prompt.md` does not carry.

The execution validated both departures. The evaluator's Phase Sw1–Sw5 ran cleanly and produced the load-bearing verification surface; Sw3 was correctly recorded as N/A-by-design with rationale (paragraph-level deletion, no namespaced form to count). Phase Po was correctly skipped with the five-element rationale (project-bound deliverable per the codified contract in evaluator/sweep-verification.md).

**Validations accuracy**: The empty `validations: []` array is correct per the project convention named in `tasks/index.yaml` `meta.rules` ("Markdown-only tasks have empty validations arrays — the evaluator template handles markdown structural review internally"). No command in `.context/praxis/config/commands.json` applies to this surface (type-check/lint/test/build target TypeScript+React; php-test targets PHP; lint:config targets `configs/` field-type YAMLs — none touch discovery-framework markdown/YAML edits). The evaluator's Phase Sw is the load-bearing verification surface and produced the expected PASS outcome; the empty array did not under-cover the task.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| df2-4-1 | templates/base/standard-pipeline.yaml | 8 customisations | generator/refactor.md → generator/mechanical-sweep.md; evaluator/prompt.md → evaluator/sweep-verification.md (both per template-selection-guidance) |
| df2-4-review | templates/base/review-pipeline.yaml | 7 customisations | adapted phase-review.md with four Phase 4-specific appendices layered after Section 3 (Sweep Completeness / Init Count-Arithmetic / Pair-Symmetry / Out-of-Scope Discipline); preserved three-section spine verbatim |

### Pattern Observations

Phase 4 has one implementation task plus this review task. Pattern observations are single-data-point — flagged as informational rather than 2+-task confirmed patterns:

- **Customisation candidates**: The mechanical-sweep + sweep-verification pair fit verbatim; no customisations to the underlying templates were required. The eight manifest customisations all sit at the task-instance authoring layer (which static-context files to include; how the working-directory placeholder is substituted; how the lessons array's emptiness is enumerated), not at the underlying template layer. No template modification candidates surfaced.
- **Context removal candidates**: All four static-context files (frozen-catalogue.md; sweep-targets.md; out-of-scope.md; init-coordinated-edits.md) were used by the generator as load-bearing source. None unused. No removal candidates.
- **Optional step candidates**: All pipeline steps (generator → evaluator → documentation) executed. Phase Sw3 was correctly recorded as N/A-by-design rather than skipped; Phase Po was correctly skipped with the codified default-skip rationale. Neither is an optional-step candidate at the pipeline level; both are within-step phase-routing decisions the templates already codify.
- **Handoff format candidates**: All handoffs (generator-result-1.md; evaluator-result-1.md; documentation-result-1.md; three process-reflections) parsed cleanly by downstream agents. No format-revision candidates.

### Specific Recommendations

**No specific template-catalogue recommendations.** The mechanical-sweep and sweep-verification templates are codified and produced the intended outcomes; the task's departure from the project plan's advisory templates was within-catalogue (both substituted templates exist in the catalogue with explicit selection guidance that fit this task verbatim). The two prompt-improvement recommendations surfaced in Section 1 (catalogue-text clarification for key-name-references-in-field-enumeration-lists; inventory `rg -c` adoption) are at the per-task static-context-authoring layer rather than the catalogue-template layer; they would inform a future sweep-task's authoring without modifying the underlying mechanical-sweep template.

The review task's four-appendix adaptation of phase-review.md (Sweep Completeness / Init Count-Arithmetic / Pair-Symmetry / Out-of-Scope Discipline, layered after Section 3 before the final Recommendation) followed the canonical adaptation pattern documented in the phase-review template's "Phase-Specific Adaptation" section. The three-section spine is preserved verbatim and the appendices do not balloon into pseudo-spine sections. No recommended changes to phase-review.md.

---

## Phase 4-Specific Analyses

### Appendix A — Sweep Completeness Verification

Independent re-run of the four bare-form ripgreps against the working tree. Each grep was executed at this review; outputs were not borrowed from generator or evaluator handoffs.

**Grep 1 — `question-ledger`** scoped to `.frameworks/discovery/`, `.context/discovery/templates/`, `.context/discovery/frameworks/`, `.context/discovery/config/`:

| File | Hit count |
|------|----------:|
| .frameworks/discovery/routes/discovery-audience/SKILL.md | 4 |
| .frameworks/discovery/routes/discovery-identity/SKILL.md | 4 |
| .frameworks/discovery/routes/discovery-messaging/SKILL.md | 4 |
| .frameworks/discovery/routes/discovery-positioning/SKILL.md | 4 |
| **Total** | **16** |

All 16 hits inside the four to-be-deleted category-SKILL directories. **Zero real misses.** Count-parity with generator's 16 and evaluator's 16: confirmed.

**Grep 2 — `skip-log`** scoped to `.frameworks/discovery/`, `.context/discovery/templates/`, `.context/discovery/frameworks/`, `.context/discovery/config/`:

| File | Hit count |
|------|----------:|
| .frameworks/discovery/routes/discovery-audience/SKILL.md | 9 |
| .frameworks/discovery/routes/discovery-identity/SKILL.md | 9 |
| .frameworks/discovery/routes/discovery-messaging/SKILL.md | 9 |
| .frameworks/discovery/routes/discovery-positioning/SKILL.md | 9 |
| **Total** | **36** |

All 36 hits inside the four to-be-deleted category-SKILL directories. **Zero real misses.** Count-parity with generator's 36 and evaluator's 36: confirmed.

**Grep 3 — `skipped-frameworks`** scoped to `.frameworks/discovery/`, `.context/discovery/templates/`, `.context/discovery/frameworks/`:

| File | Hit count |
|------|----------:|
| .frameworks/discovery/routes/category-retrospective/SKILL.md | 1 |
| .frameworks/discovery/routes/discovery-audience/SKILL.md | 4 |
| .frameworks/discovery/routes/discovery-identity/SKILL.md | 4 |
| .frameworks/discovery/routes/discovery-messaging/SKILL.md | 4 |
| .frameworks/discovery/routes/discovery-positioning/SKILL.md | 4 |
| **Total** | **17** |

16 hits inside the four to-be-deleted category-SKILL directories plus 1 hit in `category-retrospective/SKILL.md` line 151. The category-retrospective hit is the documented Deviation 2 — a key-name reference in a field-enumeration sentence ("The five hyphenated keys the retrospective consumes from each artefact's appendix are `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, and `re-entry-markers`"). The frozen catalogue's rewrite semantics explicitly limits in-scope rewrites for `skipped-frameworks` to two surfaces (session.md and init/SKILL.md); this hit is outside both. Generator surfaced as Deviation 2, evaluator adjudicated as catalogue-bounded residual, this review concurs. Recorded as Low (L1) for audit-trail visibility but not a remediation finding. Count-parity with generator's 17 and evaluator's 17: confirmed.

**Grep 4 — `multi-framework`** scoped to `.frameworks/discovery/`:

| File | Hit count |
|------|----------:|
| .frameworks/discovery/routes/discovery-audience/SKILL.md | 2 |
| .frameworks/discovery/routes/discovery-identity/SKILL.md | 2 |
| .frameworks/discovery/routes/discovery-messaging/SKILL.md | 2 |
| .frameworks/discovery/routes/discovery-positioning/SKILL.md | 2 |
| **Total** | **8** |

All 8 hits inside the four to-be-deleted category-SKILL directories. **Zero real misses.** Count-parity with generator's 8 and evaluator's 8: confirmed.

**Appendix A verdict: PASS.** Count-parity across all three layers (generator, evaluator, review) byte-identical for all four greps. No real misses outside the four soon-to-be-deleted category-SKILL directories. The one out-of-the-four-directories hit (`skipped-frameworks` at category-retrospective line 151) is the documented Deviation 2, adjudicated as a catalogue-bounded residual.

### Appendix B — Init SKILL Count-Arithmetic Consistency Audit

Six consistency checks named in `init-coordinated-edits.md`'s "Atomic-group verification at completion" section, independently re-verified at this review.

**Check 1 — Step 3 prose count says `eight`.** Confirmed at line 79: "Step 3 has two parts. First, write the **eight** inline files with the exact content shown in the code block beneath each heading; each file lives at the stated path, relative to the project root." Count word is `eight`. No `nine` reference at this surface. **PASS.**

**Check 2 — File-N-of-M headings exactly eight, all ending `of 8`.** Independent run of `rg -n '### File . of .' .frameworks/discovery/routes/init/SKILL.md` returned exactly 8 matches at lines 81, 179, 241, 283, 365, 397, 443, 490. Every heading ends with `of 8`. No `of 9` drift. **PASS.**

**Check 3 — Step 4b verification table has 10 rows, no `question-ledger.yaml`, sequential 1–10 numbering.** Confirmed at lines 587–598 (table header at 587, 10 data rows at 589–598). Row 5 names `.context/discovery/templates/questions-index.yaml` (not `question-ledger.yaml`). Row numbering 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 — sequential. **PASS.**

**Check 4 — Step 4c parse-check prose names exactly three YAML files plus the 13 copied-in framework-id index files; no `question-ledger.yaml`.** Confirmed at line 602: "Parse each YAML file (`frameworks/index.yaml`, `templates/questions-index.yaml`, `config/preferences.yaml`, and the 13 copied-in `questions/{framework-id}/index.yaml` files) as YAML." Three named YAML files plus the 13-copy reference. No `question-ledger.yaml`. **PASS.**

**Check 5 — Step 5 success report says `wrote 8 scaffold files`, list has 8 entries, no `question-ledger.yaml`.** Confirmed at line 619 ("wrote 8 scaffold files inline") and lines 626–632 (inline scaffolds list: `frameworks/index.yaml, templates/session.md, templates/category-synthesis.md, templates/brand-foundation.md, templates/questions-index.yaml, templates/question-detail.md, templates/framework-detail.md, config/preferences.yaml` — exactly 8 entries). No `templates/question-ledger.yaml` in the list. **PASS.**

**Check 6 — Step 5 final paragraph names workshop skills as `discovery` and `discovery-framework`; no category-SKILL names.** Confirmed at lines 637–640: "Next step: no further setup is required — the discovery orchestrator (`discovery`) can load the registry and dispatch the unified `discovery-framework` SKILL to run a session against any framework in the registry." No `discovery-identity`, `discovery-positioning`, `discovery-audience`, or `discovery-messaging` appears in this paragraph. **PASS.**

Bonus check beyond the six — Deviation 3 confirmation. The "Copy seed content" section header at line 525 reads "After writing the **eight** inline files above, copy the Phase 2 seed content from `.frameworks/discovery/templates/` into the context layer". The pre-sweep "nine" has been correctly updated to "eight" per Deviation 3. **PASS.**

Bonus check — code-fence integrity. `rg -c '^```' .frameworks/discovery/routes/init/SKILL.md` returned 24 — even count, every opening fence has a closing fence. **PASS.**

**Appendix B verdict: PASS.** All six prescribed consistency checks pass independently; the two bonus checks (Deviation 3 fix; code-fence integrity) also pass. The init SKILL count-arithmetic is fully consistent across all surfaces; no scaffold verification self-contradiction.

### Appendix C — Pair-Symmetry Verification

The two coordinated surface pairs both received symmetric edits during the sweep. This review independently re-verified both pairs.

**Pair 1 — init File 2 of 8 inline write (lines 179–237) ↔ `.context/discovery/templates/session.md`**

The prose-edit (drop the question-ledger-reference clause): both surfaces now read "When confidence in an answer is low, flag it here." (init line 204; session.md line 19). Sentences end identically.

The YAML-block edit (drop the `skipped-frameworks: []` field plus its comment block): both surfaces have the field plus comment block absent. Init's YAML block at lines 217–235 carries `questions-deployed`, `lenses-touched`, `session-retrospective-notes`, `re-entry-markers` — same four fields, same order. Standalone session.md at lines 32–50 carries the identical four fields in the identical order. No `skipped-frameworks` field in either.

Content between init's four-backtick fence (lines 185–237) and the standalone session.md file is byte-identical, modulo the surrounding heading + four-backtick fence that scopes the inline write inside init's larger document (an expected scope-marker difference per the pair-symmetry definition in the appendix's preamble).

**Pair 1 verdict: PASS — byte-identical post-sweep, modulo the surrounding fence.**

**Pair 2 — init File 8 of 8 inline write (lines 490–519) ↔ `.context/discovery/config/preferences.yaml`**

The auto-open-question-ledger-on-session-start comment block: both surfaces have the block absent. Init's File 8 inline write (lines 494–518) ends with the `prompt-for-session-notes-at-close` block as the last preference entry. Standalone preferences.yaml (lines 1–24) ends with the identical `prompt-for-session-notes-at-close` block as the last preference entry. No `auto-open-question-ledger-on-session-start` block in either.

Content between init's triple-backtick fence (lines 494–519) and the standalone preferences.yaml file is byte-identical, modulo the surrounding heading + triple-backtick fence that scopes the inline write inside init's larger document.

**Pair 2 verdict: PASS — byte-identical post-sweep, modulo the surrounding fence.**

**Appendix C verdict: PASS.** Both pair-symmetry surfaces are byte-identical post-sweep. The scaffold-then-edit contract that future projects' init scaffolding relies on is intact — a future project running `/discovery init` will scaffold a `session.md` template that matches this project's working `templates/session.md`, and a `preferences.yaml` config that matches this project's working `config/preferences.yaml`.

### Appendix D — Out-of-Scope Discipline Verification

Four sub-checks per the appendix preamble.

**Check 1 — The four category SKILLs untouched.** `git diff b42c6ab1~1..b42c6ab1 --name-status` shows the modified-file set in the Phase 4 commit. None of `.frameworks/discovery/routes/discovery-identity/SKILL.md`, `.../discovery-positioning/SKILL.md`, `.../discovery-audience/SKILL.md`, or `.../discovery-messaging/SKILL.md` appear in the modified set. The four category SKILLs are unmodified by the Phase 4 commit. **PASS.**

**Check 2 — Existing session artefacts under `.context/discovery/subjects/` untouched.** The Phase 4 commit's modified-file set contains zero paths under `.context/discovery/subjects/`. Historical v1 artefacts under that path retain their original content (including `skipped-frameworks: []` lines in their YAML appendices, which the spec deliberately preserves as the historical record). **PASS.**

**Check 3 — The four ripgrep verification commands scoped correctly.** The evaluator's handoff Phase Sw1 commands scope to `.frameworks/discovery/`, `.context/discovery/templates/`, `.context/discovery/frameworks/`, and `.context/discovery/config/` (the `multi-framework` grep scopes to `.frameworks/discovery/` only, per the catalogue). None of the commands scope to `.context/discovery/subjects/`, `.context/praxis/specs/`, or `.git/`. Scope-correctness verified by reading the evaluator handoff's Sw1 command lines. **PASS.**

**Check 4 — The deleted file is exactly the prescribed one.** `git diff b42c6ab1~1..b42c6ab1 --name-status` shows exactly one `D` entry: `.context/discovery/templates/question-ledger.yaml`. No other files were deleted. **PASS.**

**Appendix D verdict: PASS.** Out-of-scope discipline held perfectly. The race-risk against Phase 5 df2-5-2 is fully avoided; the historical-record preservation discipline is fully held; the verification-command scope-broadening risk did not materialise; the deletion-scope-creep risk did not materialise.

### Assumption Validation Log Check

Phase 4 does not validate any A1–A7 row in the spec's Assumption Validation Log (A1–A5 and A7 are validated at Phase 6; A6 is validated at Phase 5). The documentation step's handoff does not advance any row; the row states remain at their prior values. Confirmed correct by re-reading session-007.md (no Assumption Validation Log section is present in the session, which is the correct state for a Phase 4 implementation session).

---

## Recommendation: APPROVE

All four appendices return PASS. The three-section spine recorded zero Critical, zero High, zero Medium findings, and one Low (L1) — the `category-retrospective/SKILL.md` line 151 `skipped-frameworks` key-name reference, surfaced explicitly by the generator as Deviation 2, adjudicated by the evaluator as a catalogue-bounded documented residual, and re-confirmed at this review as out-of-rewrite-scope per the frozen catalogue's "limited to two surfaces" clause. The hit is not a remediation requirement.

The sweep delivered exactly what Phase 4's acceptance contract required: every in-scope occurrence of the four token shapes is removed from the six in-place edit targets; `question-ledger.yaml` is deleted; the four bare-form ripgreps return non-zero hits ONLY inside the four soon-to-be-deleted category-SKILL directories (modulo the documented Deviation 2 surface); the init SKILL's count arithmetic is consistent across all six surfaces; the two pair-symmetry surfaces are byte-identical; and the out-of-scope discipline held perfectly.

Two prompt-improvement recommendations are surfaced under Section 1 (catalogue-text clarification for key-name-references-in-field-enumeration-lists; inventory `rg -c` adoption) as informational observations for future sweep-shaped tasks. Neither is a remediation requirement for this phase. No new lessons are recommended; no template-catalogue modifications are recommended.

The phase is sound. Mark df2-4-1 as the implementation closure and advance to Phase 5.
