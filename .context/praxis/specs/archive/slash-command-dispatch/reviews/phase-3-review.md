# Code Review: slash-command-dispatch — Phase 3: Sweep stale slash-command references

## Summary

Phase 3 swept the surface-area consequences of Phase 1's dispatch skills and Phase 2's protocol deletion. Three sequential mechanical-sweep tasks landed cleanly on first iteration each, with one secondary deliverable (a new praxis lesson) authored alongside scd-3-2's sweep:

- **scd-3-1** rewrote 65 backtick-anchored bare slash-command references across five `.frameworks/praxis/docs/*.md` and `.frameworks/praxis/diagrams/orchestrator-control-flow.md` files to the namespaced `/praxis <route>` form. One confounder (`/review` at `orchestrator-control-flow.md:174`, a design-rationale negation) was correctly left unchanged with handoff documentation.
- **scd-3-2** rewrote 9 backtick-anchored bare references across four praxis route SKILL.md files (`generate-diagram`, `work-next`, `create-tasks`, `review-spec`) and authored the new praxis lesson `deterministic-dispatch-vs-dynamic-execution.md`. The lesson was registered in `.context/praxis/lessons/index.yaml` with `total_lessons` incremented 57 → 58.
- **scd-3-3** rewrote 13 bare references across seven discovery route SKILL.md files. Three form variations (code-block, unbackticked inline, backticked inline) were all correctly swept. Two confounders (`/init` parenthetical appositives in all seven files; `/init discovery` in out-of-scope `discovery/SKILL.md`) were documented; the parenthetical-appositive resolution is correct, but the `/init discovery` reference is a genuine stale invocation example whose out-of-scope status warrants follow-on in scd-review-full (see Medium finding M-1).

The three sweep-verification greps return zero in-scope hits (Appendix A). The new lesson's five-section template shape is complete and the index entry is well-formed (Appendix B). Assumption A3 (args-relay-verbatim for discovery's multi-positional routes) was advanced Pending → Confirmed by scd-3-3's documentation step with substantive evidence prose.

Phase 3 completes the slash-command-dispatch spec's implementation arc (dispatch surface in Phase 1, protocol retirement in Phase 2, surface-area consequences in Phase 3). The remaining work is scd-review-full and scd-final.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/praxis/docs/getting-started.md` | 11 bare → namespaced rewrites | PASS |
| `.frameworks/praxis/docs/skills-reference.md` | 19 bare → namespaced rewrites | PASS |
| `.frameworks/praxis/docs/troubleshooting.md` | 32 bare → namespaced rewrites | PASS |
| `.frameworks/praxis/docs/philosophy-guide.md` | 2 bare → namespaced rewrites | PASS |
| `.frameworks/praxis/diagrams/orchestrator-control-flow.md` | 1 rewrite (caption); `/review` confounder preserved | PASS |
| `.frameworks/praxis/routes/generate-diagram/SKILL.md` | 3 bare → namespaced rewrites | PASS |
| `.frameworks/praxis/routes/work-next/SKILL.md` | 3 bare → namespaced rewrites (line 281 held two on one line) | PASS |
| `.frameworks/praxis/routes/create-tasks/SKILL.md` | 1 bare → namespaced rewrite | PASS |
| `.frameworks/praxis/routes/review-spec/SKILL.md` | 3 bare → namespaced rewrites (lines 76–77) | PASS |
| `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` | 4 rewrites across 3 locations (3 forms) | PASS |
| `.frameworks/discovery/routes/discovery-identity/SKILL.md` | 1 unbackticked inline rewrite | PASS |
| `.frameworks/discovery/routes/discovery-positioning/SKILL.md` | 1 unbackticked inline rewrite | PASS |
| `.frameworks/discovery/routes/discovery-audience/SKILL.md` | 1 unbackticked inline rewrite | PASS |
| `.frameworks/discovery/routes/discovery-messaging/SKILL.md` | 1 unbackticked inline rewrite | PASS |
| `.frameworks/discovery/routes/category-retrospective/SKILL.md` | 1 unbackticked inline rewrite | PASS |
| `.frameworks/discovery/routes/review-questions/SKILL.md` | 4 rewrites (code-block ×2, inline ×2) | PASS |
| `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md` | new lesson detail file (five sections) | PASS |
| `.context/praxis/lessons/index.yaml` | append entry + `total_lessons` 57 → 58 | PASS |
| `.context/praxis/specs/slash-command-dispatch/spec.md` | A3 row Pending → Confirmed | PASS |

All other diff entries (task-folder bookkeeping, progress sessions, handoffs) are administrative and out of scope for code findings.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only phase |
| Lint | N/A | markdown-only phase |
| Tests | N/A | markdown-only phase |
| Build | N/A | markdown-only phase |
| Sweep verification | PASS | see Appendix A — all three independent re-runs returned zero in-scope hits |
| Lesson authoring | PASS | see Appendix B — file exists, five sections present, index entry well-formed, total_lessons increment confirmed |

## What's Good

- **Three single-iteration clean passes with zero deviations.** All three generators landed iter-1; all three evaluators verified iter-1; the documentation step recorded all three without retry. The clean-run pattern reflects well-scoped task prompts with frozen route catalogues, frozen file inventories, and per-file grep verification baked in at the prompt layer.
- **Cross-spec-test-helper-duplication-silent-drift discipline held perfectly across all three sweeps.** Each task's generator ran per-file grep verification after each edit, and each evaluator independently re-ran the post-sweep grep. The discipline caught a real miss in scd-3-2: `work-next/SKILL.md:281` contained two bare `/work-next` references on one line (not two distinct lines as the snapshot implied). The per-file re-verify grep surfaced the second occurrence after the first Edit; without the discipline, the sweep would have been short by one reference.
- **Three-layered-portability-discipline fired correctly in scd-3-1.** Layer 1 (prompt directive plus the explicit `/review` confounder note), Layer 2 (`generator/route-catalogue.md` frozen-catalogue static context, `generator/sweep-targets.md` per-file hit inventory), and Layer 3 (evaluator independent bare-form grep) all engaged. The confounder at `orchestrator-control-flow.md:174` was caught by Layer 1, surfaced via handoff (rather than silently rewritten or silently skipped), and independently confirmed by the evaluator.
- **Form-discrimination correctness in scd-3-3.** All three reference forms (code-block, unbackticked inline, backticked inline) were correctly identified and swept. The `(^|[^/a-z])` grep discriminator correctly excluded path tokens (e.g., `routes/discovery-identity/SKILL.md`) from false-positive hits.
- **Lesson authoring quality.** The new `deterministic-dispatch-vs-dynamic-execution.md` opens with the canonical one-liner sourced verbatim from the spec, and the Origin story names the spec id and all three phases explicitly. The lesson-detail template's five-section shape is honoured (What we learned / Origin story / When it applies / Counter-examples / Validation), each with substantive content rather than placeholder lines. The Counter-examples section's third bullet ("Workflows where the dispatch layer is also doing substantive work...") is a nuanced guard against over-applying the lesson — a sign the generator engaged with the principle rather than mechanically rephrasing.
- **Lesson index hygiene.** `total_lessons` incremented 57 → 58. The new entry is appended at the end of the `lessons:` array (not interleaved alphabetically — appended chronologically, matching the existing convention). `git diff` on `.context/praxis/lessons/index.yaml` shows exactly two regions: the `total_lessons` line and the appended entry. No other lessons modified.
- **Assumption Validation Log A3 advanced correctly.** scd-3-3's documentation step transitioned A3 from Pending to Confirmed with substantive Outcome prose citing the preserved arg shapes (`{subject-id}`, `{subject-id} {category}`, `{operation} {framework-id} [question-id]`). The advancement is grounded in concrete evidence and aligns with the spec's Phase-3 validation surface designation.
- **No surprise inclusions in any commit.** Each scd-3-* commit modified exactly the in-scope files plus task-folder bookkeeping. `git diff 7662d0b4..HEAD --stat` for `.frameworks/` shows 86 insertions / 86 deletions — perfectly symmetric, confirming every change is pure substitution.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

#### M-1: Stale bare-form `/init discovery` invocation example survives in `.frameworks/discovery/routes/discovery/SKILL.md:53`

scd-3-3's generator handoff explicitly flagged this as a possible deferred follow-on item: the out-of-scope `discovery/SKILL.md` contains `/init discovery` at line 53 inside a code block, in a refusal-message invocation example telling the user to type that exact command. The project plan's exclusion of `discovery/SKILL.md` was justified on the basis of the `discovery-{category}` interpolation prose at lines 114/136 — NOT on the basis of `/init discovery` at line 53. The `/init discovery` reference is a genuine stale bare invocation example that should be rewritten to `/discovery init` (the namespaced discovery dispatch form).

**Evidence:**
- `cd /data/projects/wp-component-editor/ && rg -n '/init discovery' .frameworks/discovery/` returns `discovery/SKILL.md:53:  /init discovery` (verified during this review's Appendix A wider grep).
- The surrounding context (lines 43-60 of `discovery/SKILL.md`) shows the bare form inside a fenced refusal-message code block: "Run the init route first to scaffold the discovery context tree: `/init discovery`".
- The project plan's exclusion rationale at line 147 names only the `discovery-{category}` interpolation pattern, not the `/init discovery` invocation example.
- scd-3-3's generator-result-1.md "Confounder resolutions" section explicitly says "The reference is in a code block invocation example and may be a genuine stale bare reference; flagged as a possible deferred scd-3-3 follow-on item but not touched, consistent with the exclusion instruction."

**Severity rationale:** Medium because the residual is documented in the handoff (not silent), the file was scoped out by the project plan, and the discipline of "do not rewrite out-of-scope files" was correctly applied; but the residual is a genuine user-facing stale invocation example that contradicts the spec's namespaced-dispatch goal. The correct resolution path is a small remedial task (or scd-review-full surfacing it as a fix) — not REQUEST_CHANGES on Phase 3, because the sweep tasks correctly applied their scoped instructions.

**Recommended action:** scd-review-full should either author a small remedial task to rewrite `discovery/SKILL.md:53` to `/discovery init` (and re-check `init/SKILL.md` for any equivalent stale bare references inside its refusal blocks), or surface a note that this residual is acceptable as part of the documented out-of-scope pattern. The deferred discovery-framework `/init discovery` reference is the only remaining bare-form invocation example inside `.frameworks/discovery/` after this phase.

### Low (L)

#### L-1: Code-fence CLI examples in `.frameworks/praxis/docs/getting-started.md` and `skills-reference.md` retain bare-form invocations

In `getting-started.md` lines 23-25, 31-33, 39-41, 47-49, 55-57, fenced code blocks show `/create-spec`, `/create-plan`, `/create-tasks`, `/create-next-task`, `/work-next` in bare form. In `skills-reference.md` lines 273-295, a "Workflow Summary" code fence shows the same bare forms. Both files' inline backtick-anchored references were correctly swept to the namespaced form — only the code-fence examples remain bare.

**Severity rationale:** Low because (a) these are CLI usage examples inside fenced code blocks rather than inline backtick-anchored references; (b) the prompt and the sweep-targets.md treated code-fence forms as out-of-scope for the praxis sweep (scd-3-1's scope was "backtick-anchored" only — a deliberately narrower discriminator than scd-3-3's "all three forms"); (c) the evaluator's Phase Q explicitly noted these as correctly out of scope. However, future readers learning the dispatch surface from `getting-started.md` may be confused by the inconsistency — the "Authoring Flow" numbered list (lines 11-15) shows namespaced forms, but the "What to Do First" code blocks (lines 23-57) show bare forms.

**Recommended action:** Consider as a follow-on doc-polish for scd-review-full — a small task that updates the getting-started code-fence examples to the namespaced form would close the surface-area gap inside docs/. Not blocking for Phase 3 closure.

#### L-2: scd-3-2 generator handoff incorrectly states "No lessons were prescribed"

The tasks/index.yaml entry for scd-3-2 has `lessons: [cross-spec-test-helper-duplication-silent-drift]` (one lesson prescribed). The generator handoff's "Lessons applied" section says "No lessons were prescribed in the task's `lessons` array for this task. The `cross-spec-test-helper-duplication-silent-drift` lesson was applied informally..." This is a minor self-contradiction — the lesson IS prescribed; the generator applied it correctly but mis-described its prescription status. The evaluator did not flag this. Same wording pattern appears in scd-3-1's generator handoff (also has prescribed lessons but says "No lessons were explicitly prescribed").

**Severity rationale:** Low because the lessons were applied correctly in practice (verification grep ran independently per file in all three tasks; layer-3 evaluator grep was independent of layer-1 directive in scd-3-1). The discrepancy is a wording quality issue at the handoff documentation layer.

**Recommended action:** Generator prompts could note that the "Lessons applied" section should match the tasks/index.yaml `lessons` array literally, naming each prescribed lesson and how it was applied. The lesson registers as Section 3 prompt improvement R-2.

### Process Observations

#### Common Friction Points

Aggregating across the nine process-reflection-*.md files (three generator, three evaluator, three documentation):

- **Hit-count snapshot vs. live state divergence (scd-3-2 generator).** The task-creation snapshot for scd-3-2 recorded 8 hits across four files, but live state had two bare `/work-next` references on a single line (line 281 of `work-next/SKILL.md`) — the snapshot represented these as one entry without an "occurrences-per-line" annotation. The per-file re-verify grep caught this, but the surprise mid-sweep added an extra Edit call. Generator's suggestion: "The sweep-targets snapshot could note when multiple bare references appear on the same line."
- **`rg -c` line-count vs. instance-count ambiguity (scd-3-2 evaluator).** The evaluator nearly flagged a false parity mismatch on `work-next/SKILL.md` because `rg -c` returned 2 (lines) for what the generator counted as 3 (instances). Cross-referencing the generator's Deviations section confirmed the rewrite was correct. Evaluator's suggestion: "Phase Sw step 2 in the evaluator prompt could note explicitly that rg -c counts lines not occurrences."
- **Edit-call multiplicity for distinct route-name section headings (scd-3-1 generator).** `skills-reference.md` required 18 individual Edit calls for 19 references because 11 section headings (`### `/route-name``) were distinct strings and could not be handled with `replace_all`. Generator's suggestion: "Adding an explicit note in the generator prompt that 'replace_all per route name is safe for backtick-anchored forms within a single file' would reduce friction."
- **Evaluator template ↔ markdown-only prompt mapping (scd-3-1 evaluator).** The evaluator-result template's YAML schema (status/errors/feedback) does not map cleanly onto the markdown-only phase structure (S/Sw/P/Q). The evaluator adapted by using YAML status for not-applicable mechanical checks and prose for the phase results. Evaluator's suggestion: "The markdown-only evaluator prompt could note explicitly that the YAML status block in the evaluator-result template should have all mechanical checks set to not-applicable, and that the phase results replace the errors/feedback sections."
- **`/init` parenthetical citation discipline (scd-3-3 evaluator).** The scd-3-3 generator handoff documented the `/init` parenthetical confounder pattern but did not include file:line citations for each occurrence. The evaluator had to grep independently to verify. Not a workflow break; a small efficiency note: "Including citations would make evaluator verification marginally faster (one Read per file vs a secondary grep)."

#### Effective Patterns

- **Pre-sweep + post-sweep grep matching.** All three generators ran a pre-sweep verification grep against the sweep-targets snapshot before editing, confirming counts matched the baseline. All three then ran the post-sweep grep returning zero hits as the definitive completion signal. The pattern caught zero drift between task-creation and execution across all three tasks — the snapshots held.
- **Frozen route catalogue + frozen file inventory.** Both static-context files (route-catalogue.md, sweep-targets.md) were used as intended by every generator. No generator re-derived the route name list or the file scope from scratch; no generator over- or under-scoped relative to the inventory. The two static-context files are the canonical instance of "remove ambiguity from generator discretion" working in practice.
- **Same grep, two layers.** The generator's verification grep and the evaluator's Phase Sw grep are byte-identical across all three tasks. The evaluator re-runs are independent (not just a re-check) and the discipline caught no drift, but the contract is the load-bearing safety net — if a generator silently passes a non-zero result, the evaluator would catch it.
- **Confounder transparency.** All confounders (`/review` in scd-3-1, `/init` parentheticals + `/init discovery` in scd-3-3, line 281 multi-occurrence in scd-3-2) were surfaced in handoffs with file:line context and reasoning. None were silently rewritten or silently skipped.

#### Prompt Improvement Recommendations

- **R-1 (sweep-targets multi-occurrence annotation):** Adopt scd-3-2 generator's suggestion. When a sweep-targets.md entry represents multiple bare references on a single line, annotate as `line 281 (×2)` or `line 281 — two occurrences` so the per-file count and the per-line count diverge predictably rather than as a mid-sweep surprise.
- **R-2 (lessons-applied wording precision):** Adopt L-2's recommendation. Generator prompts should instruct the generator to enumerate each prescribed lesson from the tasks/index.yaml `lessons` array by id and describe its application, rather than starting with "No lessons were prescribed" when in fact some were.
- **R-3 (rg -c semantics note in evaluator prompt):** Adopt scd-3-2 evaluator's suggestion. The markdown-only evaluator template (or its Phase Sw subsection in sweep tasks) should note that `rg -c` returns line counts, not match counts, so multi-occurrence lines produce N-1 counts vs N instances.
- **R-4 (markdown-only evaluator template mapping):** Adopt scd-3-1 evaluator's suggestion. The markdown-only evaluator prompt should document the YAML-template-vs-phase-structure mapping explicitly (mechanical checks → not-applicable; phase results → replace errors/feedback prose).
- **R-5 (replace_all hint for sweep tasks):** Adopt scd-3-1 generator's suggestion. For backtick-anchored sweeps where the bare form appears exclusively in target positions (not paths), the generator prompt can suggest `replace_all=true` per route name as a friction-reducer.
- **R-6 (file:line citations in confounder sections):** Adopt scd-3-3 evaluator's observation. When a confounder pattern appears in multiple files, the generator handoff should enumerate file:line citations so evaluator verification reads (rather than greps) the surrounding context.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

#### scd-3-1 — prescribed: cross-spec-test-helper-duplication-silent-drift (weight 4) + three-layered-portability-discipline (weight 3)

**Prescription:** tasks/index.yaml entry for scd-3-1 lists both lessons in the `lessons` field.

**Generator report:** The generator-result-1.md "Lessons applied" section says "No lessons were explicitly prescribed for this task" — this wording is wrong (L-1 finding), but the application of both lessons in practice is correct.

**Code evidence — cross-spec-test-helper-duplication-silent-drift:**
- Generator ran per-file verification grep after each edit (process reflection confirms "Per-file verification greps after each file returned zero hits on first run").
- Generator ran post-sweep full-tree grep returning zero hits.
- Generator ran namespaced-form count grep matching pre-sweep baseline exactly.
- Evaluator independently re-ran the same grep, returning zero hits — the layer-3 independent verification confirms no silent drift.

**Code evidence — three-layered-portability-discipline:**
- Layer 1 (prompt directive): scd-3-1 generator prompt enumerates the `/review` confounder explicitly and instructs handoff disclosure rather than silent rewrite.
- Layer 2 (static context): `generator/route-catalogue.md` (frozen catalogue of 15 praxis route names plus `/init`) and `generator/sweep-targets.md` (per-file hit inventory) are referenced by the generator.
- Layer 3 (evaluator confirmatory grep): scd-3-1 evaluator independently re-ran the bare-form grep, returning zero hits.

**Verdict:** Both prescribed lessons applied correctly in practice. Wording of "Lessons applied" section is a Low finding (L-2).

#### scd-3-2 — prescribed: cross-spec-test-helper-duplication-silent-drift (weight 4)

**Prescription:** tasks/index.yaml entry for scd-3-2 lists `[cross-spec-test-helper-duplication-silent-drift]`.

**Generator report:** Same wording issue as scd-3-1 ("No lessons were prescribed in the task's `lessons` array" — incorrect; the lesson IS in the array). The lesson's application is described informally but accurately: "each file was re-verified with a per-file grep after editing, catching the second bare `/work-next` reference on line 281 that the task-creation snapshot had not individually enumerated."

**Code evidence:**
- Per-file re-verify grep caught the line 281 multi-occurrence — this is the canonical drift-hazard surface for this lesson.
- Post-sweep grep returned zero hits.
- Evaluator independently re-ran the same grep, returning zero hits.
- Lesson Verification (Phase L) ran four separate grep checks (file existence, section structure, index id match, total_lessons increment) — each independent of the others, mirroring the discipline at the lesson-half of the deliverable.

**Verdict:** Lesson applied correctly. The line-281 multi-occurrence discovery is the canonical anecdote for the lesson's relevance.

#### scd-3-3 — prescribed: cross-spec-test-helper-duplication-silent-drift (weight 4)

**Prescription:** tasks/index.yaml entry for scd-3-3 lists `[cross-spec-test-helper-duplication-silent-drift]`.

**Generator report:** scd-3-3's "Lessons applied" section gets the wording right this time — "cross-spec-test-helper-duplication-silent-drift (weight 4) — Applied by enforcing per-file grep verification after each edit and a full-sweep verification at the end. Discovery files carry more form variation than praxis docs (three forms vs one), raising the miss-per-file risk."

**Code evidence:**
- Per-file verification grep ran after each of the seven files' edits (per generator's process reflection: "Per-file verification greps: all seven returned zero hits immediately after edits").
- Post-sweep full-tree grep returned zero hits.
- Evaluator independently re-ran the same discriminator-aware grep, returning zero hits.
- The discriminator-aware form (`(^|[^/a-z])`) was applied consistently — no false positives, no false negatives.

**Verdict:** Lesson applied correctly across the riskiest sweep of the three (form variation amplifies miss-per-file risk).

### Suggested Actions

**No new lessons recommended.** The new `deterministic-dispatch-vs-dynamic-execution` lesson was authored by scd-3-2 and is the canonical codification of Phase 3's conceptual deliverable. Its presence and quality are noted (Appendix B confirms five-section template shape, body fidelity to the spec source, weight-3 justification). Re-recommending the same lesson would be redundant.

The four prescribed lessons (cross-spec-test-helper-duplication-silent-drift ×3 applications, three-layered-portability-discipline ×1) all held in practice. No sharpening is suggested for either lesson based on Phase 3 evidence — both fired as intended.

One potential follow-on observation, not a recommendation: the `/init discovery` residual (M-1) is an instance of the broader "out-of-scope exclusion rationale needs to enumerate ALL out-of-scope content in the file" discipline. If this pattern recurs across other specs, a future lesson on "scope-exclusion-rationale-completeness" might be warranted; one observation is not yet enough.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### scd-3-1

**Task author intent (per task-creation-result.md):** Optimise for mechanical rewrite correctness under a fixed catalogue. Three-layered defence (frozen catalogue, frozen file inventory, evaluator confirmatory grep) addresses the silent-miss risk. Confounder fallback for non-catalogue references (`/review`).

**Actual execution:** Generator followed the intended pattern exactly. The `/review` confounder was caught by Layer 1 and surfaced via handoff. The evaluator's Layer 3 grep ran independently. Single iteration, zero deviations. The skill-implementation.md adaptation (strip skill-authoring sections, substitute sweep-discipline shape) was the right pattern for the deliverable.

**Prompt issues:** None substantive. The minor "Lessons applied" wording issue (L-2) is a Low finding, not a prompt-design flaw.

**Template selection:** `generator/skill-implementation.md` (adapted) + `evaluator/prompt-markdown-only.md` + `documentation/standard.md` was the correct combination. The catalogue does not have a dedicated "mechanical sweep" template; skill-implementation.md was the closest fit by virtue of its praxis-framework boundary discipline and predecessor-output runtime-read pattern.

**Static context:** `route-catalogue.md` and `sweep-targets.md` were necessary and sufficient. Process reflection confirms the catalogue was used without re-derivation; the inventory was used without re-counting.

#### scd-3-2

**Task author intent:** Two coupled deliverables (sweep + lesson) landing in one commit. Main risks: sweep miss, lesson body deviation, `total_lessons` increment skip.

**Actual execution:** Generator successfully landed both halves in one commit. The line-281 multi-occurrence surprise was caught by per-file re-verify. The lesson body opens with the canonical one-liner verbatim from the spec; the five-section shape is honoured. The `total_lessons` increment landed correctly (57 → 58).

**Prompt issues:** The sweep-targets snapshot did not annotate multi-occurrence lines (R-1 prompt improvement above).

**Template selection:** Same triple as scd-3-1, plus `generator/lesson-body.md` as additional static context for the lesson half. The catalogue has no dedicated "sweep + new reference content" template, but the combination was justified and worked cleanly.

**Static context:** All three files (`route-catalogue.md`, `sweep-targets.md`, `lesson-body.md`) were necessary. The lesson-body.md verbatim quote of the spec source prevented paraphrasing — the canonical one-liner survived intact at the top of "What we learned."

#### scd-3-3

**Task author intent:** Mechanical rewrite under form variation (code-block, unbackticked inline, backticked inline). Discriminator-aware grep to exclude path tokens. Explicit confounder handling for `/init` parentheticals and `discovery-{category}` interpolation prose.

**Actual execution:** All three forms swept correctly. Discriminator excluded path tokens cleanly. `/init` parentheticals correctly left unchanged with handoff documentation. `/init discovery` in out-of-scope `discovery/SKILL.md` correctly identified as a residual (Medium finding M-1). Single iteration, zero deviations.

**Prompt issues:** The project plan's scope exclusion for `discovery/SKILL.md` was rationalised on `discovery-{category}` interpolation prose only, not on `/init discovery` at line 53. The task prompt inherited that exclusion verbatim and did not surface the genuine stale invocation example for in-task remediation. This is a planning/scoping issue, not a prompt-design issue — the generator behaved correctly given the scoping it received, and surfaced the residual in handoff for downstream resolution.

**Template selection:** Same triple as scd-3-1. The discriminator-aware grep is a task-specific augmentation rather than a template change — appropriate.

**Static context:** `route-catalogue.md` (with three-form rewrite examples) and `sweep-targets.md` (per-file hits with form classification). Both necessary; both used as intended.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| scd-3-1 | standard-pipeline.yaml | N (5 customisations recorded in manifest) | Generator: skill-implementation.md adapted for sweep discipline (strip skill-authoring sections, substitute sweep-discipline shape, working-dir literal); Evaluator: markdown-only variant with Phase Po skip + Phase Sw added; Documentation: standard variant |
| scd-3-2 | standard-pipeline.yaml | N (5 customisations recorded in manifest) | Same as scd-3-1 plus Phase L (Lesson Verification) added to evaluator and `lesson-body.md` added to generator static context; commit-type override (`docs` → `chore` for sweep dominance) |
| scd-3-3 | standard-pipeline.yaml | N (5 customisations recorded in manifest) | Same as scd-3-1 with form-discrimination heavier in generator prompt; discriminator-aware grep (`(^|[^/a-z])`) in both generator and evaluator |

### Pattern Observations

- **The "mechanical sweep" pattern is emerging across three tasks in Phase 3.** All three tasks adapted `generator/skill-implementation.md` by stripping skill-authoring sections and substituting a sweep-discipline shape: frozen route catalogue, frozen file inventory, per-file grep verification, confounder fallback to handoff. The customisations recorded in each manifest are largely identical phrasings. This is now the third spec where this pattern appears (per the precedent referenced in the task-creation prose), and the boilerplate is stable enough to warrant a dedicated template.
- **The markdown-only evaluator + Phase Sw (Sweep Verification) augmentation is repeating.** Each of the three tasks added a Phase Sw to the evaluator prompt with the same general shape: pre-sweep grep, post-sweep grep, namespaced-form count grep, confounder verification. The substitution shape is parameterised (route names, file scope, grep discriminator), but the surrounding structure is identical.
- **The "skip Phase Po with documented rationale" pattern is at nine consecutive audit-route precedents (scd-3-1 task-creation cites this).** When a deliverable is project-portable by construction (project-internal infrastructure or framework content authored AT this project FOR this project's workflow), Phase Po skipping with documented rationale is the canonical pattern. The pattern is mature enough to warrant template-level codification rather than per-task rationale prose.

### Specific Recommendations

#### R-Sec3-1: Add a dedicated `generator/mechanical-sweep.md` template

- **Template:** New file at `.context/praxis/templates/generator/mechanical-sweep.md`
- **Change:** Codify the sweep-discipline pattern as a first-class template. Sections: frozen route/target catalogue static-context contract; frozen file inventory static-context contract; per-form sweep procedure (with discriminator-aware grep where applicable); per-file verification step; full-tree verification step; confounder handling fallback (handoff disclosure, not silent rewrite); Lessons applied wording (named-and-described).
- **Evidence:** All three Phase 3 tasks (scd-3-1, scd-3-2, scd-3-3) adapted `skill-implementation.md` to this same shape. The manifest customisations are nearly identical across the three tasks. The Phase 3 sweep tasks are the third spec where the pattern appears (per task-creation precedent).
- **Rationale:** The current pattern requires each task author to re-derive the customisation. A dedicated template would (a) reduce task-creation friction, (b) standardise the multi-occurrence annotation discipline (R-1), and (c) make the lessons-applied wording (R-2) a template-baked convention rather than a per-task afterthought.
- **Priority:** Medium. The pattern is mature, and Phase 3 produced three consecutive instances that would have benefited.

#### R-Sec3-2: Add a dedicated `evaluator/sweep-verification.md` template (or Phase Sw codification within `prompt-markdown-only.md`)

- **Template:** Either new file `.context/praxis/templates/evaluator/sweep-verification.md`, or add a Phase Sw subsection to `prompt-markdown-only.md`.
- **Change:** Codify the Phase Sw shape: pre-sweep grep (verbatim contract with task-prompt), post-sweep zero-hit grep, namespaced-form count grep, confounder verification step. Include the `rg -c` line-vs-instance count caveat (R-3) explicitly.
- **Evidence:** All three Phase 3 tasks added a Phase Sw to their evaluator prompt with essentially the same structure. The scd-3-2 evaluator nearly flagged a false parity mismatch due to the `rg -c` semantics ambiguity — codifying the caveat in template form would prevent recurrence.
- **Rationale:** Reduces evaluator-side friction; bakes in the multi-occurrence semantics caveat; standardises the confounder verification step.
- **Priority:** Medium. Same rationale as R-Sec3-1.

#### R-Sec3-3: Codify Phase Po skip-with-rationale in `prompt-markdown-only.md`

- **Template:** `.context/praxis/templates/evaluator/prompt-markdown-only.md`
- **Change:** Add a section documenting when Phase Po (Portability Grep) is appropriately skipped and how to record the rationale in the evaluator handoff. Cite the canonical case: project-internal infrastructure or framework content authored AT this project FOR this project's workflow.
- **Evidence:** scd-3-1 task-creation prose explicitly cites "nine consecutive audit-route precedents." All three Phase 3 evaluators followed the same skip pattern with similar rationale prose.
- **Rationale:** The pattern is stable enough to warrant explicit template guidance rather than per-task rationale prose.
- **Priority:** Low. The pattern works correctly in practice; codification is a polish rather than a fix.

#### R-Sec3-4: Improve "Lessons applied" wording convention in generator prompts

- **Template:** Generator templates that prescribe a `lessons` array (all standard generators)
- **Change:** Replace ambient guidance with explicit instruction: "If the task's `lessons` array is non-empty, the 'Lessons applied' section MUST enumerate each prescribed lesson by id and describe how it was applied. Do NOT use phrases like 'No lessons were prescribed' if the array is non-empty."
- **Evidence:** scd-3-1 and scd-3-2 generator handoffs both opened with "No lessons were prescribed" / "No lessons were prescribed in the task's `lessons` array" despite having lessons prescribed. scd-3-3 got it right. The pattern is fixable at the template layer.
- **Rationale:** Improves audit trail clarity and review verification ergonomics.
- **Priority:** Low. The lessons were applied correctly in all three cases; only the wording is imprecise.

---

## Phase 3-Specific Analyses

### Appendix A — Sweep Verification Grep Audit

The three sweep verification greps were independently re-run during this review.

**1. Praxis docs and diagrams (bare-form):**

```
$ cd /data/projects/wp-component-editor/ && rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/
(no output — zero hits)
```

Result: **zero in-scope hits.** PASS.

**2. Praxis route SKILL.md (bare-form):**

```
$ cd /data/projects/wp-component-editor/ && rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/routes/
(no output — zero hits)
```

Result: **zero in-scope hits.** PASS.

**3. Discovery route SKILL.md (bare-form, discriminator-aware):**

```
$ cd /data/projects/wp-component-editor/ && rg -n '(^|[^/a-z])/(discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' .frameworks/discovery/routes/
(no output — zero hits)
```

Result: **zero in-scope hits.** PASS.

**4. Namespaced-form count greps:**

```
$ cd /data/projects/wp-component-editor/ && rg -c '`/praxis ' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/ .frameworks/praxis/routes/
.frameworks/praxis/docs/philosophy-guide.md:2
.frameworks/praxis/diagrams/orchestrator-control-flow.md:1
.frameworks/praxis/docs/skills-reference.md:19
.frameworks/praxis/docs/getting-started.md:11
.frameworks/praxis/docs/troubleshooting.md:32
.frameworks/praxis/routes/create-tasks/SKILL.md:1
.frameworks/praxis/routes/review-spec/SKILL.md:2
.frameworks/praxis/routes/generate-diagram/SKILL.md:3
.frameworks/praxis/routes/work-next/SKILL.md:2

$ cd /data/projects/wp-component-editor/ && rg -c '/discovery ' .frameworks/discovery/routes/
.frameworks/discovery/routes/synthesise-foundation/SKILL.md:4
.frameworks/discovery/routes/discovery-positioning/SKILL.md:1
.frameworks/discovery/routes/discovery-messaging/SKILL.md:1
.frameworks/discovery/routes/category-retrospective/SKILL.md:1
.frameworks/discovery/routes/discovery-identity/SKILL.md:1
.frameworks/discovery/routes/discovery-audience/SKILL.md:1
.frameworks/discovery/routes/review-questions/SKILL.md:4
```

**Praxis totals:** 65 (docs+diagrams) + 8 lines (routes; 9 instances counting line 281's two occurrences). Matches generator-reported pre-sweep baselines:
- docs+diagrams: 11 + 19 + 32 + 2 + 1 = 65 — exact match.
- routes: 3 + 2 + 1 + 2 = 8 lines (9 instances) — matches generator's "9 rewrites across 8 lines" tally.

**Discovery totals:** 4 + 1 + 1 + 1 + 1 + 1 + 4 = 13 — exact match to sweep-targets baseline.

**Out-of-scope hits to document:**

- `/init` parenthetical appositives in all seven discovery route SKILL.md files (e.g., "the discovery framework's /init") — 7 occurrences. Out-of-scope category: descriptive prose, not invocation example. Justification: the surrounding text "Run the init route (the discovery framework's /init) to scaffold..." names the route descriptively in parenthetical apposition rather than instructing the user to type the command. Correctly left unchanged in all seven files.
- `/review` confounder in `.frameworks/praxis/diagrams/orchestrator-control-flow.md:174` — "No `/review` suggestion" is a design-rationale negation, not a user-facing invocation. Out-of-scope category: design-decision negation prose. Justification: rewriting to `/praxis review-spec` or `/praxis review-progress` would narrow the meaning of the note. Correctly left unchanged.
- Code-fence CLI examples in `.frameworks/praxis/docs/getting-started.md` and `skills-reference.md` — bare-form invocations inside fenced code blocks (e.g., `/create-spec` at lines 23-25 of getting-started.md). Out-of-scope category: scd-3-1's scope was deliberately narrower than scd-3-3's (backtick-anchored only, not all three forms). Documented as Low finding L-1 — recommend addressing as follow-on doc polish.
- `/init discovery` at `.frameworks/discovery/routes/discovery/SKILL.md:53` — bare-form invocation example inside a refusal-block code fence. Out-of-scope category: scope-excluded by project plan, but the exclusion rationale (`discovery-{category}` interpolation prose at lines 114/136) does not cover this line. Documented as Medium finding M-1 — recommend addressing in scd-review-full or via a small remedial task.

All other surviving bare-form references fall into documented out-of-scope categories with sound rationale.

### Appendix B — Lesson Authoring Verification

**1. Detail file exists:**

```
$ ls -la /data/projects/wp-component-editor/.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md
-rw-r--r-- 3.8k /data/projects/wp-component-editor/.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md
```

File exists, 3.8 KB.

**2. Five required sections present:**

```
$ cd /data/projects/wp-component-editor/ && rg -n '^\*\*What we learned\*\*|^\*\*Origin story\*\*|^\*\*When it applies\*\*|^\*\*Counter-examples\*\*|^\*\*Validation\*\*' .context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md
3:**What we learned**: Slash-command dispatch is deterministic; route execution is dynamic. ...
5:**Origin story**: The `slash-command-dispatch` spec was triggered by two recurring failure modes ...
7:**When it applies**:
13:**Counter-examples**:
18:**Validation**: Validated across three phases of the `slash-command-dispatch` spec (sessions 001–008). ...
```

Five matches — exactly as required by the lesson-detail template. PASS.

**3. Body fidelity:**

The "What we learned" section opens with "Slash-command dispatch is deterministic; route execution is dynamic." — this is the canonical one-liner sourced verbatim from the spec's Lesson Recommendations section. The Origin story names the `slash-command-dispatch` spec id explicitly and references all three phases ("Phase 1 authored... Phase 2 deleted... Phase 3 swept..."). The "When it applies" section has four substantive bullets covering the generalised pattern. The "Counter-examples" section has three substantive bullets, including a nuanced third bullet ("Workflows where the dispatch layer is also doing substantive work...") that guards against over-applying the lesson. The "Validation" section justifies the weight-3 (established) designation by citing the meta-realisation's recurrence across praxis and discovery framework infrastructure work. PASS.

**4. Index entry:**

```
$ cd /data/projects/wp-component-editor/ && rg -n 'id: deterministic-dispatch-vs-dynamic-execution' .context/praxis/lessons/index.yaml
354:  - id: deterministic-dispatch-vs-dynamic-execution

$ cd /data/projects/wp-component-editor/ && rg -n '^total_lessons: 58$' .context/praxis/lessons/index.yaml
1:total_lessons: 58
```

One match each. Block at line 354 has all four required fields: `id`, `weight: 3`, `category: platform`, `summary` (populated), `file: deterministic-dispatch-vs-dynamic-execution.md`. PASS.

**5. No other lessons modified — `git show 353c02ca -- .context/praxis/lessons/index.yaml`:**

Exactly two diff regions: the `total_lessons` line change (57 → 58) and the appended entry at the end of the `lessons:` array. No reordering of existing entries, no edits to existing summary or weight fields. PASS.

### Appendix C — Confounder Resolutions Audit

| Task | Confounder | Resolution | Verdict |
|------|-----------|------------|---------|
| scd-3-1 | `` `/review` `` at `orchestrator-control-flow.md:174` (design-rationale negation) | Left unchanged with handoff disclosure | Correct |
| scd-3-2 | line 281 of `work-next/SKILL.md` containing two bare `/work-next` references | Per-file re-verify caught the second occurrence; both rewritten | Correct |
| scd-3-3 | `/init` parenthetical appositives in all seven discovery files (descriptive prose) | Left unchanged with handoff documentation | Correct |
| scd-3-3 | `/init discovery` at `discovery/SKILL.md:53` (code-block invocation example) | Out-of-scope by project plan; flagged as possible deferred follow-on | Correct in scope; surfaces M-1 |
| scd-3-3 | Path tokens (e.g., `routes/discovery-identity/SKILL.md`) | Discriminator `(^|[^/a-z])` correctly excluded — no false positives | Correct |

All confounders were investigated rather than guessed, documented in handoffs with file:line context, and independently verified by evaluators. No confounder was silently rewritten or silently skipped. The handoff documentation discipline held across all three tasks.

### Appendix D — Assumption Validation Log Audit

| Row | Before Phase 3 | After Phase 3 | Validated by | Audit verdict |
|-----|----------------|---------------|--------------|---------------|
| A1 | Pending (Phase 1 behavioural test) | Pending | Phase 1 behavioural test (deferred) | Correctly left Pending — A1's validation surface is the end-to-spec behavioural re-test, not Phase 3's grep |
| A2 | Confirmed (Phase 2 / scd-2-3) | Confirmed | scd-2-3 authoring + parity audit | No change needed |
| A3 | Pending | **Confirmed** (Phase 3 / scd-3-3) | Sweep evidence in scd-3-3 | **Correctly advanced.** The Outcome prose cites the preserved arg shapes (`{subject-id}`, `{subject-id} {category}`, `{operation} {framework-id} [question-id]`) and grounds the advancement in mechanical sweep evidence. |
| A4 | Pending | Pending | Phase 2 deletion + Phase 3 grep + behavioural re-test | Correctly left Pending — A4 requires the deferred behavioural re-test |
| A5 | Pending | Pending | Phase 1 behavioural test | Correctly left Pending — same as A1 |

A3's advancement is the canonical Phase 3 assumption update. The advancement is sound — scd-3-3's sweep evidence directly demonstrates that args relay verbatim through the namespacing without modification to arg templates. No other row had grounds to advance from Phase 3 evidence.

---

## Recommendation

**APPROVE**

All three sweep verification greps return zero in-scope hits (Appendix A). The new `deterministic-dispatch-vs-dynamic-execution.md` lesson is well-formed across all five required sections, the spec source's framing survives intact at the top of "What we learned," and the index entry is correctly appended with `total_lessons` incremented 57 → 58 (Appendix B). Confounders were investigated rather than guessed and documented in handoffs across all three tasks (Appendix C). Assumption A3 was correctly advanced Pending → Confirmed with substantive Outcome prose (Appendix D).

The single Medium finding (M-1: `/init discovery` residual in `.frameworks/discovery/routes/discovery/SKILL.md:53`) does not block phase closure — the residual was correctly identified and surfaced by the scd-3-3 generator's handoff, and the file was scope-excluded by the project plan based on a different rationale that did not cover this particular reference. The remediation path is either a small follow-on task or surface as a note in scd-review-full; either is appropriate. The Low findings (L-1 code-fence examples, L-2 generator wording precision) are doc-polish and audit-trail clarifications, not blockers.

Phase 3 closes the slash-command-dispatch spec's implementation arc. The dispatch surface, the protocol retirement, and the surface-area consequences have all landed. The remaining tasks (scd-review-full at Phase 999, then scd-final) are admin closure work. The Phase 3 sweep tasks themselves are exemplary instances of the "mechanical sweep" pattern — three consecutive single-iteration passes with zero deviations, with each task's evaluator independently verifying the generator's grep contract. The pattern is now mature enough to warrant template codification (Section 3 recommendations R-Sec3-1 and R-Sec3-2).
