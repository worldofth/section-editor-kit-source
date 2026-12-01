# Review Prompt — df2-6-review Phase 6 Review

You are the reviewer for Phase 6 of the discovery-framework-v2 spec. Phase 6 is the spec's behavioural validation closure — its single implementation task (df2-6-1) ran three conversational test scenarios against the discovery orchestrator and discovery-framework SKILLs, advanced six Assumption Validation Log rows (A1-A5, A7), and may have applied in-scope SKILL fixes per the `test-failures-never-out-of-scope` lesson. Your job is to verify the validation chain's integrity from end to end.

The working directory is `/data/projects/wp-component-editor/`. Run from this directory.

Adapted from `.context/praxis/templates/review/phase-review.md`. The three-section spine (Section 1: Code Findings / Section 2: Lesson Recommendations / Section 3: Template Catalogue Recommendations) is preserved verbatim. Four Phase 6-specific appendices layer after Section 3 and before the final Recommendation per the template's canonical extension shape (appendices-after-spine, never extra top-level sections that compete with the spine).

## The Three-Section Spine — Non-Negotiable

The base template names this discipline at the top. Repeating here for clarity: the three sections (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) carry the standard review outputs. Phase 6-specific verifications live in appendices, NOT as competing top-level sections.

Pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) are also non-negotiable per the base template. Sub-headers inside Section 2 (`### Prescribed vs Applied Analysis`, `### Suggested Actions`) and Section 3 (`### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`, `### Specific Recommendations`) are enforced.

## Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`. Identify Phase 6's two tasks (df2-6-1, df2-6-review). Note df2-6-1's status, complexity, deviations, and lessons array. Note this review task's own entry.

2. **Progress sessions**: Read `.context/praxis/specs/discovery-framework-v2/progress/index.yaml`. Filter `sessions` for entries whose `task_id` matches df2-6-1 or df2-6-review. Read each matching session `.md` file.

3. **Task-creation handoffs**: Read `.context/praxis/specs/discovery-framework-v2/tasks/df2-6-1/handoffs/task-creation-result.md` and (this task's own) `.context/praxis/specs/discovery-framework-v2/tasks/df2-6-review/handoffs/task-creation-result.md` if it exists. These capture the task author's intent for each task.

4. **Previous review check**: Glob `.context/praxis/specs/discovery-framework-v2/reviews/phase-6-review.md` and `phase-6-re-review.md`. If a previous review exists, this is a re-review — read the previous report and scope the diff to remediation commits only.

5. **Git history**: Run `git log --oneline` to identify Phase 6's commits. Phase 6's commit chain begins after df2-5-review's APPROVE commit and ends with df2-6-1 (and any in-scope SKILL-fix commits).

6. **Git diff**: Run `git diff <phase-6-start-commit>..HEAD` to see all Phase 6 changes. The diff should include: `validation-evidence.md` (new file under `df2-6-1/generator/`), `spec.md` (six AVL row edits), `progress/session-NNN.md` (the documentation step's session file), task-index updates, handoff artifacts. May include SKILL prose fixes at `.frameworks/discovery/routes/discovery/SKILL.md` or `.frameworks/discovery/routes/discovery-framework/SKILL.md` if any scenario triggered corrective-mode action.

7. **Lessons**: Read `.context/praxis/lessons/index.yaml`. Read the detail file for `test-failures-never-out-of-scope.md` (the only prescribed lesson for Phase 6).

8. **Config**: Read `.context/praxis/config/commands.json`. Phase 6 has empty validations; the file is read for completeness.

9. **df2-6-1 handoffs**: Read every handoff under `.context/praxis/specs/discovery-framework-v2/tasks/df2-6-1/handoffs/`:
   - `generator-result-N.md` (latest iteration)
   - `evaluator-result-N.md` (latest iteration)
   - `documentation-result.md`
   - `process-reflection-generator.md`
   - `process-reflection-evaluator.md`
   - `process-reflection-documentation.md`

10. **df2-6-1 deliverable**: Read `.context/praxis/specs/discovery-framework-v2/tasks/df2-6-1/generator/validation-evidence.md` in full. This is the load-bearing evidence Phase 6's three appendices reconcile against.

11. **Source files for Behavioural-Evidence Reconciliation**: Read these files at runtime when working Appendix A:
    - `.frameworks/discovery/routes/discovery/SKILL.md` — orchestrator
    - `.frameworks/discovery/routes/discovery-framework/SKILL.md` — framework SKILL
    - `.context/discovery/categories/identity.md` — Scenario 1's category excerpt source
    - The most-recently-modified artefact under `.context/discovery/subjects/wp-component-editor/sessions/` — Scenario 2's content-surface source
    - `.context/discovery/subjects/wp-component-editor/sessions/cx-journey-v1.md` and `cx-journey-v2.md` — Scenario 3's re-entry probe source

12. **Spec**: Read `.context/praxis/specs/discovery-framework-v2/spec.md` for the Acceptance Criteria block (load-bearing for Appendix D) and the current state of the Assumption Validation Log table (load-bearing for Appendix B).

## How to Work

### Analysis Dimensions

For Phase 6's deliverable shape (markdown + AVL edits + optional SKILL fixes), focus on:

- **Validation chain integrity**: does the recording in validation-evidence.md accurately reflect the SKILL files' actual prose contracts? Is every quoted excerpt verbatim in its named source?
- **AVL closure correctness**: does each advanced row carry grounded rationale citing specific scenario(s) and observation(s)? Are Refined/Invalidated outcomes accompanied by counterexamples?
- **Acceptance criteria closure**: does the spec's Acceptance Criteria block's behavioural-validation clauses all transition to MET? Are any UNMET?
- **In-scope-fix discipline (if applicable)**: if a SKILL fix landed, does it match the failure observation, contain itself to the failure surface, and not introduce scope creep?
- **Pattern consistency**: does df2-6-1's deliverable pattern (validation-evidence.md + AVL edits + optional SKILL fixes) reuse anywhere in the codebase, or is this a one-off pattern that warrants template catalogue surfacing?

### Task Design Assessment

df2-6-1 is the sole implementation task in Phase 6. Compare its task-creation-result intent against actual execution outcomes:

1. **Prompt effectiveness**: did the generator produce the validation-evidence.md, AVL edits, and (if needed) SKILL fixes the prompt described? Where did the generator follow the prompt faithfully, and where did it deviate?
2. **Prompt issues**: were any generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite specific friction from `process-reflection-generator.md`.
3. **Template catalogue usage**: the task used `generator/general.md` with significant conversational-vs-autonomous adaptation, plus `evaluator/prompt-markdown-only.md` with a new Phase Behavioural-S, plus `documentation/deviation.md`. Did these template selections match the task shape, or were there mismatches?
4. **Validations accuracy**: validations was empty. Did the evaluator catch what it should catch via Phase Behavioural-S?

### Process Observations

Read the three process-reflection files (`process-reflection-generator.md`, `process-reflection-evaluator.md`, `process-reflection-documentation.md`). Aggregate patterns:

1. Common friction points across the three reflections — particularly around the main-thread-generator pattern, simulating user input, recording verbatim responses, auditing recorded behaviour against source files
2. Effective patterns — what consistently went well
3. Prompt improvement recommendations — specific changes that would reduce friction

Include these in the Process Observations subsection of Section 1.

### Lesson Alignment Verification

The prescribed lesson is `test-failures-never-out-of-scope` (weight 5). Three-step verification:

1. **What was prescribed**: the lesson was assigned at the task level
2. **What was self-reported**: the generator's session and handoff describe whether the lesson applied in preventive mode (all scenarios passed cleanly), corrective mode (a scenario failed and was fixed in scope), or both
3. **What the code evidence shows**: if a SKILL fix landed, the git diff confirms the fix; if no fix landed, the validation-evidence.md confirms all three scenarios PASSed without intervention

Flag any discrepancy — for example, a recorded scenario failure with no fix in the git diff, or a fix in the git diff with no failure observation in the validation-evidence.md.

### Running Validation

Phase 6 has empty validations. Record N/A across all four rows of the Validation Results table:

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Phase 6 validations array is empty (markdown deliverable + AVL edits) |
| Lint | N/A | Phase 6 validations array is empty |
| Tests | N/A | Phase 6 validations array is empty (Phase Behavioural-S in evaluator is the load-bearing verification surface) |
| Build | N/A | Phase 6 validations array is empty |

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: validation chain is intact, AVL closure is grounded, acceptance criteria are MET, any in-scope SKILL fixes are well-contained
- **REQUEST_CHANGES**: substantive issues (boilerplate AVL Method, missing counterexamples, missing scenarios) need fixing
- **BLOCK**: validation chain is broken (misquoted source content, ungrounded AVL Confirmed, audit trail broken, subject-tree pollution)

## Phase 6-Specific Appendices

After Section 3 and before the final Recommendation, include this section:

```
## Phase 6-Specific Analyses
```

With these four appendices (in order):

### Appendix A — Behavioural-Evidence Reconciliation

Independently re-cross-check the validation-evidence.md against the SKILL source files. This is the layer-3 backstop after the generator's recording (layer 1) and the evaluator's Phase Behavioural-S (layer 2). Five sub-audits:

**A.1 Scenario 1 category-excerpt quote-source**: read the validation-evidence.md's Scenario 1 observation #4. Quote the recorded category excerpt. Open `.context/discovery/categories/identity.md`. Confirm the excerpt appears verbatim in the `## Character` section. Misquote = Critical finding.

**A.2 Scenario 2 content-surface source-artefact**: read the validation-evidence.md's Scenario 2 observation #3. Quote the recorded content-surface excerpt and the named source artefact. Independently determine the most-recently-modified artefact under `.context/discovery/subjects/wp-component-editor/sessions/` (use `stat` not `ls -lt` per project convention). Confirm the named source matches the most-recently-modified file. Open the named source artefact, read its top prose paragraph, confirm the recorded excerpt is its first sentence. Mismatched artefact = High finding; misquote = Critical finding.

**A.3 Scenario 3 re-entry sort**: read the validation-evidence.md's Scenario 3 observation. Run `ls /data/projects/wp-component-editor/.context/discovery/subjects/wp-component-editor/sessions/cx-journey-v*.md`. Confirm both v1 and v2 exist. Confirm the recorded routing options name v2 as latest and offer Continue v2 / Fresh v3 / Switch framework. Misidentification of latest = High finding; missing option = High finding.

**A.4 Recording-vs-execution drift check**: the generator recorded SKILL responses by executing the SKILL prose in the main thread. Spot-check one recorded response (typically Scenario 2's orchestrator response — it's the longest) by reading the orchestrator SKILL prose and tracing what the response should look like. If the recorded response substantively diverges from what the SKILL prose would produce (e.g., the response includes an acknowledge-gate that the SKILL prose explicitly forbids), this is a Critical finding — the generator's main-thread execution was either incorrect or recorded incorrectly.

**A.5 Cross-layer count parity**: the generator's recorded acceptance verdicts (Scenario 1 PASS/FAIL, Scenario 2 PASS/FAIL/PARTIAL, Scenario 3 PASS/FAIL) should match the evaluator's Phase Behavioural-S findings. Any divergence (generator records PASS but evaluator flagged a Critical finding in the same scenario) is a Critical finding — the verdict chain is inconsistent.

### Appendix B — Assumption Validation Log Closure Audit

Re-read the AVL table in spec.md. Audit each of the seven rows:

**A1 (one shared SKILL handles all 13 frameworks without category-conditional branching)**: verify the row is at Confirmed | Refined | Invalidated. Read the Validation Method column — does it cite specific scenarios? Read the Outcome — is the rationale grounded? Independently verify by reading `.frameworks/discovery/routes/discovery-framework/SKILL.md` and confirming zero `if category ==` patterns. If Confirmed, the verification holds. If Refined or Invalidated, the rationale should name the specific category-conditional pattern that surfaced.

**A2 (registry order plus user-deviation-by-naming preserves the facilitation signal)**: verify status and grounding. Scenarios 1 (registry-order ikigai surfaced) is the load-bearing evidence. Refined acceptable if Scenario 1 surfaced friction; Invalidated acceptable if the registry-order suggestion was rejected by the user-simulation.

**A3 (single-most-recent artefact content-surface is enough for re-entry grounding)**: verify status and grounding. Scenario 2's content-surface observation is the load-bearing evidence. Refined ("usable but awkward") requires a quoted example of the awkward prose; Invalidated requires citation of why the extract was wrong.

**A4 (v1-format artefacts remain readable under v2 without subject-side migration)**: verify status and grounding. Scenarios 2 and 3 both run against v1-format artefacts; both succeeding is the load-bearing evidence.

**A5 (per-category guidance Character + Default ordering preserves coaching value)**: verify status and grounding. Scenario 1's category excerpt in the orchestrator's suggestion text is the load-bearing evidence. Refined ("thin") requires a counterexample.

**A6 (init's only behavioural change is dropping question-ledger seed plus adding the four categories seeds)**: verify this row is at Confirmed with the Phase 5 evidence (df2-5-1 + df2-4-1 jointly). If still at Pending or wrongly modified by Phase 6, this is a finding — Phase 6 should not re-edit A6.

**A7 (lazy context loading at each layer's bounded read scope produces a working orchestrator-to-framework-SKILL handoff)**: verify status and grounding. Scenarios 1 and 2 both exercising the orchestrator's bounded read scope (no full framework corpus preloads observed) is the load-bearing evidence.

For each row, classify the audit verdict as:
- **OK**: status appropriate, rationale grounded with specific evidence
- **THIN**: status appropriate but rationale is gestural rather than evidence-quoted (Medium finding)
- **WRONG**: status is wrong given the evidence (Critical finding for Confirmed-without-grounding; High for Refined-as-Confirmed)

Record the audit verdicts in a table at the appendix's close (row | status | Validation Method | audit verdict | finding ref).

### Appendix C — SKILL-Fix Disposition (Conditional)

Run this appendix only if the generator-result handoff recorded an in-scope SKILL fix (per `test-failures-never-out-of-scope` corrective mode). Three sub-audits:

**C.1 Failure-observation alignment**: the SKILL fix should be paired with a recorded failure observation in the validation-evidence.md. Read both — does the fix address what the observation flagged? A fix without a failure observation is Critical (the audit trail is broken).

**C.2 Scope containment**: the fix should be contained to the failure surface. A SKILL prose edit to address an acknowledge-gate re-introduction should edit one paragraph, not restructure the SKILL. If the fix expanded scope beyond what the failure flagged, this is High (scope creep).

**C.3 Re-run verdict**: after the fix landed, the failed scenario was re-run with post-fix observations recorded. Verify the re-run is recorded and that the post-fix verdict is PASS. A fix without a re-run is High (the fix may have introduced its own bug). A re-run with FAIL is High (the fix did not address the underlying issue).

If no SKILL fix landed (all three scenarios PASSed in iteration 1), record this appendix as "N/A — no SKILL fixes applied; the prescribed `test-failures-never-out-of-scope` lesson applied in preventive mode."

### Appendix D — Spec-Level Acceptance Closure

Walk the spec.md Acceptance Criteria block paragraph-by-paragraph. For each clause, explicitly assess MET / UNMET status. Phase 6 closes specifically these acceptance criteria:

1. "Phase 6 behavioural validation produces these outcomes: fresh-subject orchestrator invocation reaches the first ikigai question with at most one user-input gate when the user accepts the suggestion" — assess against Scenario 1's verdict
2. "wp-component-editor orchestrator invocation surfaces the three-options shape and successful content-surface extraction from at least one real v1 artefact" — assess against Scenario 2's verdict
3. "framework SKILL re-entry probe against cx-journey correctly identifies the two existing versions and presents routing options" — assess against Scenario 3's verdict
4. "All seven Assumption Validation Log rows transition Pending → Confirmed, Refined, or Invalidated by spec close based on Phase 5 and Phase 6 outcomes" — assess against the AVL closure audit (Appendix B)

For criteria already closed by Phases 1-5, cite the closing phase and the relevant phase review confirmation. Include a brief cross-spec residue check: `rg -F "question-ledger" .frameworks/discovery/` and `rg -F "discovery-identity" .frameworks/discovery/` should return zero hits outside historical surfaces. If residue surfaces, classify as Archive (pre-approved historical narrative) or Live (a real residue requiring a fix).

Phase 6 closure verdict (the final aggregate): all four Phase-6 criteria MET → APPROVE-eligible for Appendix D; any UNMET → REQUEST_CHANGES or BLOCK.

## Output Format

Save the report to `.context/praxis/specs/discovery-framework-v2/reviews/phase-6-review.md`. If this is a re-review, save to `phase-6-re-review.md` instead.

Use this structure (the base template's structure with the four Phase 6-specific appendices appended):

```markdown
# Code Review: discovery-framework-v2 - Phase 6: End-to-end behavioural validation

## Summary
[High-level overview of the Phase 6 outcome — were all scenarios PASS, did any SKILL fix land, did the AVL close cleanly, what does Phase 6 conclude for the spec]

## Re-Review Status
[Only for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Phase 6 validations array is empty |
| Lint | N/A | Phase 6 validations array is empty |
| Tests | N/A | Phase 6 validations array is empty (Phase Behavioural-S is load-bearing) |
| Build | N/A | Phase 6 validations array is empty |

## What's Good
[Positive aspects]

---

## Section 1: Code Findings

### Critical (C)
### High (H)
### Medium (M)
### Low (L)

### Process Observations

#### Common Friction Points
#### Effective Patterns
#### Prompt Improvement Recommendations

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[`test-failures-never-out-of-scope`: prescribed, applied in {preventive | corrective | both} mode per evidence]

### Suggested Actions
[Phase 6 novel patterns may warrant new lessons. Candidates to consider:
- Conversational-skill validation pattern (main-thread generator, recording verbatim responses, cross-checking against source files)
- Simulating-user-input discipline (canonical short-affirmative, decline-all path, stop-at-routing for probe scenarios)
- AVL closure-audit pattern (Refined/Invalidated require counterexamples; Confirmed requires specific scenario citation)
Reviewer judges whether any of these warrants codification.]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| df2-6-1 | base/standard-pipeline.yaml | 9 customisations | Conversational-vs-autonomous departure in generator; Phase Behavioural-S added to evaluator |
| df2-6-review | base/review-pipeline.yaml | 7 customisations | Four Phase 6-specific appendices |

### Pattern Observations
### Specific Recommendations
[Phase 6 novel patterns may warrant template catalogue additions. Candidates:
- generator/conversational-validation.md — for tasks whose deliverable is conversational-skill validation evidence (or a Conversational-vs-Autonomous Validation section in general.md)
- evaluator/behavioural-evidence-audit.md — for tasks whose verification surface is recording-vs-source cross-checking (or an extension to prompt-markdown-only.md)
- Phase-Specific-Adaptation reuse-guidance: add Phase 6 as a worked example of the four-appendix pattern applied to behavioural-validation phases
Reviewer judges.]

---

## Phase 6-Specific Analyses

### Appendix A: Behavioural-Evidence Reconciliation
[A.1, A.2, A.3, A.4, A.5 sub-audits with findings]

### Appendix B: Assumption Validation Log Closure Audit
[Per-row audit verdicts, table at close]

### Appendix C: SKILL-Fix Disposition
[Conditional — N/A if no SKILL fixes; C.1, C.2, C.3 sub-audits if applied]

### Appendix D: Spec-Level Acceptance Closure
[Per-criterion MET/UNMET assessment; cross-spec residue check]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale]
```
