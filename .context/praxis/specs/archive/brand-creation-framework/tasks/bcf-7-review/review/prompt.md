# Review Prompt — bcf-7-review (Phase 7 review — behavioural validation outcomes)

You are conducting the Phase 7 review of the brand-creation-framework spec. Phase 7 ran bcf-7-1, which executed three main-thread conversational behavioural validation scenarios against the eight brand SKILLs and updated the spec's Assumption Validation Log. This review verifies that the recorded outcomes are grounded, the AVL transitions are substantive, the Acceptance Criteria the phase was scoped to close are met, and the spec is ready for closure (Phase 999 — full-spec review).

The working directory is `/data/projects/wp-component-editor/`.

Adapted from `.context/praxis/templates/review/phase-review.md`. **The three-section spine is non-negotiable** per the template's repeated emphasis — Section 1 (Code Findings), Section 2 (Lesson Recommendations), Section 3 (Template Catalogue Recommendations) appear in that order with equal prominence, followed by phase-specific appendices, followed by the final Recommendation. Do NOT collapse the spine into a flat numbered list of findings; do NOT subordinate Section 2 or Section 3 to Section 1; do NOT omit either Section 2 or Section 3 even when no recommendations apply (the headings must appear with "No new lessons recommended" / "No template catalogue changes recommended" rationale if nothing applies).

The phase-specific appendices come AFTER Section 3 and BEFORE the final Recommendation. They are not a fourth top-level section — they are a sub-block under a single `## Phase 7-Specific Analyses` header. This is the canonical pattern from df2-6-review (the worked example named in phase-review.md's "Worked Example: Four-Appendix Pattern for Behavioural-Validation Phases" section).

## Context

You are reviewing Phase 7 of the brand-creation-framework spec at `.context/praxis/specs/brand-creation-framework/`. Phase 7 has one implementation task (`bcf-7-1`) plus this review task (`bcf-7-review`). The phase produced:

- A behavioural-evidence deliverable at `.context/praxis/specs/brand-creation-framework/tasks/bcf-7-1/generator/validation-evidence.md`
- Up to 10 AVL row transitions in `.context/praxis/specs/brand-creation-framework/spec.md`
- A populated `.context/brand/subjects/wp-component-editor/` subject with session artefacts, foundation-impact analysis, check note, and synthesise-system bundle
- Possibly in-scope SKILL fixes per `test-failures-never-out-of-scope` (under `.frameworks/brand/routes/`)

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Identify bcf-7-1's status, complexity, deviations, lessons. Note bcf-7-review (this task) and the spec-closure tasks (bcf-review-full, bcf-final) for context.

2. **Progress sessions**: Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Filter for `task_id: bcf-7-1` entries and read each matching session `.md` file in full — decisions, deviations, retries, reflections, AVL audit outcomes.

3. **Task-creation handoffs**: Read `.context/praxis/specs/brand-creation-framework/tasks/bcf-7-1/handoffs/task-creation-result.md` for the prompt-design rationale (what the task author intended). Compare against execution outcomes from the bcf-7-1 handoffs.

4. **Generator + evaluator + documentation handoffs**: Read every iteration handoff under `.context/praxis/specs/brand-creation-framework/tasks/bcf-7-1/handoffs/`. Latest iteration is authoritative; earlier iterations inform whether iter-1 findings were addressed cleanly.

5. **Behavioural-evidence deliverable**: Read `.context/praxis/specs/brand-creation-framework/tasks/bcf-7-1/generator/validation-evidence.md` in full. This is the load-bearing artefact under review.

6. **AVL state**: Read `.context/praxis/specs/brand-creation-framework/spec.md`'s Assumption Validation Log table in full. Note which rows advanced, which carry explicit deferral notes, and whether each row's Outcome column is grounded.

7. **Eight brand SKILLs**: Read `.frameworks/brand/routes/init/SKILL.md`, `.frameworks/brand/routes/brand/SKILL.md`, `.frameworks/brand/routes/brand-framework/SKILL.md`, `.frameworks/brand/routes/category-retrospective/SKILL.md`, `.frameworks/brand/routes/review-questions/SKILL.md`, `.frameworks/brand/routes/synthesise-system/SKILL.md`, `.frameworks/brand/routes/check/SKILL.md`, `.frameworks/brand/routes/foundation-impact/SKILL.md`. These are the source files Phase Behavioural-S cross-checks against; the reviewer's Appendix A independently re-cross-checks them.

8. **Brand subject artefacts**: Read the populated wp-component-editor brand subject's artefacts under `.context/brand/subjects/wp-component-editor/` to spot-check schema compliance and prose quality.

9. **Spec + plan**: Read `.context/praxis/specs/brand-creation-framework/spec.md` (Acceptance Criteria, AVL, Architecture) and `.context/praxis/specs/brand-creation-framework/project-plan.md` (Phase 7 task description). Used for AC closure assessment in Appendix D.

10. **Previous review check**: Glob `.context/praxis/specs/brand-creation-framework/reviews/phase-7-review.md` and `.context/praxis/specs/brand-creation-framework/reviews/phase-7-re-review.md`. If a previous review exists, this is a **re-review** — read the previous report to understand findings raised. Filter `progress/index.yaml` for `type: review-fix` sessions related to Phase 7.

11. **Git history**: Run `cd /data/projects/wp-component-editor/ && git log --oneline -30` to identify the phase's commits.

12. **Git diff for phase scope**: Run `cd /data/projects/wp-component-editor/ && git diff $(git log --oneline --all --grep="bcf-6-review" | head -1 | awk '{print $1}')..HEAD` to surface all Phase 7 changes. (Or use the phase-end commit hash from the work-next manifest if available.)

13. **Lessons**: Read `.context/praxis/lessons/index.yaml` for lesson summaries. Read full detail files for `conversational-skill-validation-discipline.md` and `test-failures-never-out-of-scope.md` — they are the prescribed lessons for bcf-7-1.

14. **Config**: Read `.context/praxis/config/commands.json` for validation commands (used to confirm validations array correctness).

## How to Work

### Analysis Dimensions

Analyse Phase 7 changes across these dimensions:

- **Behavioural-evidence quality**: Is `validation-evidence.md` structured per the prescribed shape? Are recorded responses verbatim (not paraphrased)? Do observation checklists have explicit verdicts with evidence?
- **AVL transition substantiveness**: Does each advanced row have grounded Validation Method + Outcome columns? Do Refined/Invalidated outcomes carry counterexamples? Do non-advanced rows carry explicit deferral rationale?
- **Schema parity**: Do session artefacts under `sessions/*-v1.md` carry the six-key YAML appendix verbatim per brand-framework Element 3? Does the synthesise-system bundle carry all nine required files per Element 1? Do `voice.yaml`, `rules.json`, `tokens.json` match spec.md Data Models verbatim?
- **Logic-Treatment carry-through**: Do tags in session YAML appendices carry through to `rules.json` (logic → do/dont; treatment → caution)? Does the classification surface in `index.html` and/or `index.md`?
- **Visual artefact embed**: Does the Visual session artefact carry mermaid/HTML/SVG in its prose section? Does the embed carry through to `index.html`?
- **Cleanup discipline**: Is `.context/brand/subjects/test-brand-fresh/` absent? Is `.context/discovery/subjects/test-brand-fresh/` absent (if a copy was made in Setup)?
- **conversational-skill-validation-discipline manifestation**: Did the generator run main-thread (no Task tool invocations)? Was recording verbatim (per Appendix A.1)? Was the three-layer cross-check intact (generator records → evaluator Phase Behavioural-S → reviewer Appendix A)?
- **test-failures-never-out-of-scope mode classification**: Did the discipline apply in preventive mode (all scenarios PASS, no fixes), corrective mode (one+ FAIL with in-scope SKILL fix), or both?
- **Assumption validation log**: Phase 7 is the AVL-closure phase for the spec. Up to 10 rows transition to terminal states (Confirmed / Refined / Invalidated) or carry explicit deferral notes. The audit is the load-bearing closure surface.

### Severity Categories

Categorise each Section 1 Code Finding by severity:

- **Critical** (`C{n}`): An AVL row advanced to Confirmed without grounded rationale (the spec's contract is polluted). A SKILL fix landed without failure observation recorded (the audit trail is broken). The test-brand-fresh subject not cleaned up (the subjects/ tree is polluted). The validation-evidence.md fabricates a quoted excerpt that does not appear in the named source file (the entire validation chain is undermined).
- **High** (`H{n}`): A recorded SKILL response paraphrases verbatim source content (the recording is corrigible by re-reading the source). A High Phase Behavioural-S finding the evaluator surfaced but the generator did not address. A bundle file missing or misnamed.
- **Medium** (`M{n}`): A boilerplate AVL Validation Method column. A Refined or Invalidated outcome without counterexample. An observation checklist verdict that gestures rather than quotes evidence. A non-advanced AVL row missing explicit deferral rationale. A schema-parity drift between the bundle and spec.md Data Models that does not break runtime but is auditable as a finding.
- **Low** (`L{n}`): Minor whitespace, punctuation, or capitalisation variance in an otherwise-verbatim quote. Cosmetic prose improvements to validation-evidence.md.

Number findings sequentially within each severity: C1, C2, H1, H2, H3, M1, M2, M3, L1, L2.

### Re-Review Verification

When a previous review report exists, perform additional verification for each previous finding:

- **RESOLVED**: Fix confirmed in the remediation diff
- **PARTIALLY_RESOLVED**: Attempted but incomplete
- **UNRESOLVED**: Not addressed in remediation commits
- **REGRESSED**: Fix introduced new problems

Also check whether remediation introduced any new issues not present in the original review.

### Lesson Alignment Verification

For bcf-7-1's prescribed lessons (`conversational-skill-validation-discipline` and `test-failures-never-out-of-scope`), perform three-step verification:

1. **What was prescribed**: bcf-7-1's `lessons` array (two entries)
2. **What was self-reported**: The progress session's `lessons_applied` field + the `### Lessons Applied` narrative + the generator-result handoff's Lessons-applied section
3. **What the code/artefact evidence shows**: The actual changes in `git diff` + validation-evidence.md + AVL state — whether the lessons were genuinely followed in practice

Flag discrepancies where:
- A lesson was claimed as applied but the code/artefact contradicts it
- A non-prescribed lesson was clearly violated in the changes
- A lesson was prescribed but the progress session does not mention it

### Running Validation

Run validation commands from `.context/praxis/config/commands.json` and record results in the Validation Results table. For Phase 7, the deliverable is markdown + AVL edits + brand subject artefacts; no automated checks apply, so all rows are N/A. Record this explicitly rather than omitting the table.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound. Minor issues can be addressed later. Phase 7 closes; spec advances to bcf-review-full.
- **REQUEST_CHANGES**: Issues need to be fixed before phase close. User should run review-fix to address findings.
- **BLOCK**: Critical issues must be resolved immediately. Mark bcf-7-1 as `status: failed` in `tasks/index.yaml`.

## Output Format

Save the report to `.context/praxis/specs/brand-creation-framework/reviews/phase-7-review.md`. If this is a re-review, save to `phase-7-re-review.md` instead.

**The three-section spine is non-negotiable.** The pre-spine headers (Summary, Changes Overview, Validation Results, What's Good) are also non-negotiable. Skipping any of these is a format violation requiring a redo. Findings use the severity-prefix-and-number scheme (`C1`, `H1`, `M1`, `L1`), NOT a continuous `F-1, F-2, F-3...` scheme.

```markdown
# Code Review: brand-creation-framework - Phase 7: Behavioural validation

## Summary
[High-level overview of what Phase 7 ran, what it produced, and the verdict]

## Re-Review Status
[Only include this section for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| ... | ... | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | empty validations array |
| Lint | N/A | empty validations array |
| Tests | N/A | empty validations array |
| Build | N/A | empty validations array |

## What's Good
[Positive aspects — well-grounded AVL transitions, verbatim recording discipline held, clean cleanup, etc.]

---

## Section 1: Code Findings

Issues found in the code/artefact changes. Findings are categorised by severity and numbered sequentially.

### Critical (C)
[See severity descriptions above. If none, write "No Critical findings."]

### High (H)
[If none, write "No High findings."]

### Medium (M)
[If none, write "No Medium findings."]

### Low (L)
[If none, write "No Low findings."]

### Process Observations

#### Common Friction Points
[From process-reflection-*.md files]

#### Effective Patterns
[Things that consistently went well]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For bcf-7-1's two prescribed lessons (conversational-skill-validation-discipline and test-failures-never-out-of-scope): what was prescribed, what was self-reported, whether the code/artefact confirms or contradicts.]

### Suggested Actions
[Specific actionable suggestions, each with rationale. The most likely Phase 7 recommendation:
- **Weight 3 → 4 promotion of `conversational-skill-validation-discipline`**: the lesson body names this trigger explicitly ("Weight 3 → 4 promotion candidate after Phase 7 close based on three demonstrated applications across two specs"). Evaluate whether bcf-7-1's application (plus df2-6-1 first instance plus bcf-5-2 and bcf-6-1 structural-realisation instances) meets the promotion bar. Cite the application instances by ID.
Other possible recommendations: weight adjustments, summary rewrites, deprecations, merges. If none apply, write "No new lessons recommended; weight promotion of conversational-skill-validation-discipline from 3 → 4 [is/is not] recommended with rationale: ..."]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution.

### Task Design Assessment
[For bcf-7-1: prompt effectiveness, prompt issues, template catalogue usage, validations accuracy. For bcf-7-review (this task): the meta-assessment of whether the four-appendix pattern was correctly applied and whether the three-section spine was preserved.]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| bcf-7-1 | templates/base/standard-pipeline.yaml | 10 customisations (per manifest) | Conversational-vs-Autonomous departure on generator template |
| bcf-7-review | templates/base/review-pipeline.yaml | 7 customisations (per manifest) | Four-appendix pattern (canonical for behavioural-validation phases) |

### Pattern Observations
[Customisation candidates, context removal candidates, optional step candidates, handoff format candidates. Phase 7 is unlikely to produce many template recommendations because the patterns are already captured in phase-review.md's worked examples; note this explicitly if so.]

### Specific Recommendations
[For each recommendation: template path, proposed change, evidence, priority. If none apply, write "No template catalogue changes recommended."]

---

## Phase 7-Specific Analyses

### Appendix A — Behavioural-Evidence Reconciliation

Independently re-cross-check the validation-evidence.md against the eight brand SKILL source files. This is the layer-3 backstop after the generator's recording (layer 1) and the evaluator's Phase Behavioural-S audit (layer 2). Five sub-audits:

**A.1 — Quote-source verbatim.** For each quoted SKILL excerpt in validation-evidence.md (orchestrator responses, brand-framework runner Phase 1/2/3 prompts, foundation-impact verdict rationale, check three-outcome prose, synthesise-system Phase 2 draft bundle proposal), independently re-read the source SKILL file and confirm the quoted text appears VERBATIM. Whitespace, punctuation, capitalisation, emphasis-normalised-to-plain-text where the recording note declares the normalisation.

Severity: Critical (fabricated quote), High (paraphrased verbatim), Medium (paraphrase in non-quote context), Low (whitespace variance).

**A.2 — Content-surface source-artefact verbatim.** For Scenario 2A's recorded content-surface excerpt, independently determine the most-recently-modified artefact under `.context/brand/subjects/wp-component-editor/{sessions,syntheses,check,foundation-impact}/` using:

```
cd /data/projects/wp-component-editor/ && stat --format='%y %n' .context/brand/subjects/wp-component-editor/sessions/*.md .context/brand/subjects/wp-component-editor/syntheses/*.md .context/brand/subjects/wp-component-editor/check/*.md .context/brand/subjects/wp-component-editor/foundation-impact/*.md 2>/dev/null | sort -r | head -5
```

(Human-readable, nanosecond precision — required because mass-edit commits produce sub-second timestamp spreads.) Apply the orchestrator's tie-breaker priority: `sessions/` > `syntheses/` > `check/` > `foundation-impact/`; within a directory, lexicographic by filename. Read the top prose paragraph of the resolved artefact. Verify the quoted sentence is its first sentence (sentence-bound).

**A.3 — Orchestrator suggestion-sort verification.** For Scenario 2A's recorded orchestrator suggested-next-framework (likely `naming`), independently verify against `.context/brand/frameworks/index.yaml` (registry order) and `ls .context/brand/subjects/wp-component-editor/sessions/` (which frameworks are artefacted). Apply Element 1's lazy-walk priority logic and confirm the SKILL would have surfaced the recorded suggestion.

Repeat for Scenario 1's fresh-subject orchestrator suggestion (expected: `brand-architecture`).

**A.4 — Recording-vs-execution drift spot-check.** Pick the longest recorded response in validation-evidence.md (likely a brand-framework Phase 2 conversational exchange or a synthesise-system Phase 2 draft bundle proposal). Re-read the source SKILL's prose contract and verify the recorded response is consistent with the contract (no acknowledge-gates where the SKILL forbids them; no auto-dispatch where the SKILL requires explicit acceptance; no fourth outcome where the SKILL specifies three).

**A.5 — Cross-layer count parity.** Count the verdicts recorded by the generator (in validation-evidence.md observation-checklist tables) AND the verdicts surfaced by the evaluator (in Phase Behavioural-S findings). Confirm the layer counts agree — every PASS the generator recorded should produce no Phase Behavioural-S finding for that observation; every FAIL the generator recorded should either match a Phase Behavioural-S finding OR be accompanied by an in-scope SKILL fix that the evaluator's Phase Q verified. Mismatched layer counts indicate a recording-vs-audit drift the reviewer's appendix is designed to catch.

### Appendix B — Assumption Validation Log Closure Audit

Per-row audit verdict table for all 10 AVL rows. Format:

| Row | Pre-Phase-7 Status | Phase 7 Status | Validation Method | Audit Verdict | Finding |
|---|---|---|---|---|---|
| A1 | Pending (structurally realised) | Confirmed / Refined / Invalidated / Pending-with-deferral | quote verbatim | OK / THIN / WRONG / MISSING | C/H/M/L if applicable |
| ... | ... | ... | ... | ... | ... |

For each row, independently confirm:

1. The `Validation Method` cites specific scenarios and observations (not boilerplate).
2. The `Outcome` carries substantive rationale grounded in scenario evidence.
3. `Refined` or `Invalidated` outcomes carry counterexamples (quoted phrase from the SKILL's response or recorded session artefact naming what the route does vs. does not do).
4. Non-advanced rows carry explicit deferral rationale in the Outcome column.

A row marked OK confirms the transition is grounded; a row marked THIN or WRONG or MISSING is a Medium-or-higher finding per the AVL substantiveness contract.

Phase 7 is the AVL-closure phase for the spec — all 10 rows should either be at a terminal state (Confirmed / Refined / Invalidated) or carry an explicit Phase-7-deferral note for a successor-phase or first-real-workshop confirmation.

### Appendix C — SKILL-Fix Disposition

**Conditional appendix.** Vacuous when no SKILL fixes were applied (the `test-failures-never-out-of-scope` lesson applied in preventive mode and the SKILL prose held under exercise). When SKILL fixes WERE applied, the appendix carries three sub-audits:

**C.1** — The failure observation that triggered the fix is recorded in `validation-evidence.md` AND the generator-result handoff Deviations section.

**C.2** — The fix is visible in `git diff` against the SKILL file. Scope-containment: the fix is targeted (no unrelated refactor creep); the fix actually addresses the failure observation; the fix is re-runnable.

**C.3** — The failed scenario was re-run with post-fix observations recorded in validation-evidence.md. The re-run verifies the criterion now passes.

A failure recorded without the fix (or a fix without a re-run) is a High finding. A fix that exceeds the test-failures-never-out-of-scope discipline's scope (a v2-scale architectural rewrite, not a targeted SKILL prose fix) is a separate finding flagged for escalation to the human via a pause.

If no SKILL fixes were applied: write "N/A — Preventive mode. All three scenarios PASS without SKILL fixes. The conversational-skill-validation-discipline and test-failures-never-out-of-scope lessons applied in preventive mode (the SKILL prose held under exercise). This appendix is vacuous-satisfied; the audit-trail entry is the explicit N/A here."

### Appendix D — Spec-Level Acceptance Closure

Walk the spec's Acceptance Criteria block paragraph-by-paragraph (AC1 through AC13) and explicitly assess MET / UNMET status for each clause Phase 7 was scoped to close.

For each AC, name the verification source and the verdict:

| AC | Closed by | Verification source | Verdict |
|---|---|---|---|
| AC1 (one shared runner, no category-conditional branching) | Phase 7 (bcf-7-1 Scenarios 1 + 2 exercise the runner against Verbal + Visual) + Phase 5 structural (`rg "if category\|category ==\|switch.*category" .frameworks/brand/routes/brand-framework/SKILL.md` returns 0) | Behavioural + structural | MET / UNMET |
| AC2 (slash-command dispatch via /brand <route> for 8 routes) | Phase 1 (dispatch SKILL) + Phase 7 (Scenarios 1, 2, 3 dispatch via /brand commands) | Structural + behavioural | MET / UNMET |
| AC3 (pre-init refusal on missing foundation) | Phase 1 (init SKILL Branch 1) + Phase 7 (Scenario 1 Sub-scenario 1A) | Structural + behavioural | MET / UNMET |
| AC4 (per-framework commit discipline) | Phase 5 (brand-framework Element 4) + Phase 7 (Scenarios 1, 2B) | Structural + behavioural | MET / UNMET |
| AC5 (Logic-Treatment tagging in YAML appendix) | Phase 5 (brand-framework Element 3 schema) + Phase 7 (Scenarios 1, 2B YAML appendix verification) | Structural + behavioural | MET / UNMET |
| AC6 (synthesise-system nine-file bundle) | Phase 6 (synthesise-system Element 1) + Phase 7 (Scenario 3) | Structural + behavioural | MET / UNMET |
| AC7 (check route ad-hoc with optional note) | Phase 6 (check SKILL) + Phase 7 (Scenario 2D) | Structural + behavioural | MET / UNMET |
| AC8 (foundation-impact analysis report) | Phase 6 (foundation-impact SKILL) + Phase 7 (Scenario 2C) | Structural + behavioural | MET / UNMET |
| AC9 (question corpus seeded for 24 frameworks at init) | Phase 1 (init SKILL recursive copy) + Phase 7 (Scenario 1 scaffold verification) | Structural + behavioural | MET / UNMET |
| AC10 (Visual + System artefacts embed mermaid/HTML/SVG) | Phase 5 (brand-framework Element 3 + Phase 2 visual-artefact authoring permission) + Phase 7 (Scenario 2B) | Structural + behavioural | MET / UNMET |
| AC11 (lazy context loading: ≤ 3 file reads per invocation) | Phase 5 (brand orchestrator + brand-framework runner Context Loading sections) + Phase 7 (orchestrator behaviour against populated subject) | Structural + behavioural | MET / UNMET |
| AC12 (main-thread conversational behavioural validation passes for 3 scenarios) | Phase 7 (bcf-7-1 is the AC12 validation; this review is the verdict) | Behavioural | MET / UNMET |
| AC13 (framework copies cleanly to another project) | Phase 1 (.frameworks/brand/ portability) + Phase 7 (cross-spec residue check below) | Structural | MET / UNMET |

**Cross-spec residue check**: confirm that the brand framework's deliverables do not carry forward any obsolete references. Specifically:

```
cd /data/projects/wp-component-editor/ && rg -F 'wp-component-editor' .frameworks/brand/routes/ .frameworks/brand/references/ .frameworks/brand/templates/ | head -20
```

Expected: zero matches (the .frameworks/brand/ tree is portable; project-specific identifiers belong in .context/brand/, not .frameworks/brand/). Hits are findings.

```
cd /data/projects/wp-component-editor/ && rg -F 'TODO\|FIXME\|XXX' .frameworks/brand/routes/ .frameworks/brand/references/ .frameworks/brand/templates/ | head -20
```

Expected: zero matches (no in-flight markers in shipped framework prose). Hits are findings.

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation, naming the load-bearing findings if REQUEST_CHANGES or BLOCK]

- **APPROVE**: Phase 7 closes cleanly. Spec advances to bcf-review-full.
- **REQUEST_CHANGES**: Findings need addressing before phase close. Review-fix step runs.
- **BLOCK**: Critical findings must be resolved immediately. bcf-7-1 marked failed.
```

After writing the report, write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-7-review/handoffs/process-reflection-review.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while running Appendix A's five sub-audits and Appendix D's 13-criterion closure walk — particularly the `stat --format='%y %n'` artefact-resolution step in A.2 and the cross-layer count parity step in A.5.
