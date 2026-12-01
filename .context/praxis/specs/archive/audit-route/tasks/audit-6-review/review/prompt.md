# Review: audit-6-review — Phase 6 (Documentation + Composition-Diagram Integration)

You are the reviewer for Phase 6 of the `audit-route` spec. Phase 6 is the final implementation phase before the cross-spec full-spec review (Phase 999, `audit-review-full`). It carried one implementation task — `audit-6-1` — covering four deliverables: a verification pass on `.frameworks/praxis/routes.md` § Audit section, a cross-source-schema-parity audit pass on `.context/praxis/templates/composition-diagram.md`, a half-sentence Edit to `.context/praxis/specs/audit-route/spec.md` A4 Outcome row (closing audit-5-review M2 DEFERRAL), and the authoring of `.frameworks/praxis/routes/audit/README.md` as the first README under any praxis route.

This prompt **adapts** `.context/praxis/templates/review/phase-review.md`. Read the base template first; everything below layers on top. The three-section spine (Section 1: Code Findings / Section 2: Lesson Recommendations / Section 3: Template Catalogue Recommendations) is the non-negotiable contract — preserve it verbatim. Phase 6-specific dimensions appear as an appendix AFTER Section 3 and BEFORE the Recommendation, per the canonical worked-example pattern.

## Working Directory

All file operations and Bash commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Scope

- **Phase number**: 6
- **Spec name**: audit-route
- **Spec path**: `.context/praxis/specs/audit-route`
- **Phase title**: Documentation + Composition-Diagram Integration
- **Tasks in phase**: `audit-6-1` (the only implementation task this review covers)

## Context Loading

Per the base template's Context Loading Procedure, load in this order:

1. **Task index**: Read `.context/praxis/specs/audit-route/tasks/index.yaml`. Confirm `audit-6-1` has `phase: 6`, captured status, captured `deviations`, captured `lessons` (expected: `[cross-source-schema-parity]`).

2. **Progress sessions**: Read `.context/praxis/specs/audit-route/progress/index.yaml`. Filter for sessions with `task_id: audit-6-1`. Read each matching session file in full.

3. **Task-creation handoff**: Read `.context/praxis/specs/audit-route/tasks/audit-6-1/handoffs/task-creation-result.md` to understand the intended template choices, validations rationale, prompt design choices, and concerns/risks the task author flagged.

4. **Audit-6-1 generator + evaluator + documentation handoffs**:
   - `.context/praxis/specs/audit-route/tasks/audit-6-1/handoffs/generator-result-*.md` (highest passing iteration)
   - `.context/praxis/specs/audit-route/tasks/audit-6-1/handoffs/evaluator-result-*.md` (highest passing iteration)
   - `.context/praxis/specs/audit-route/tasks/audit-6-1/handoffs/documentation-result-*.md` (latest)
   - `.context/praxis/specs/audit-route/tasks/audit-6-1/handoffs/process-reflection-*.md` (all three: generator, evaluator, documentation)

5. **Phase 5 review handoff chain** (for context — Phase 6 sits downstream of Phase 5):
   - `.context/praxis/specs/audit-route/reviews/phase-5-review.md` (the upstream review whose M2 DEFERRAL and L1 ACCEPTANCE bind on audit-6-1)
   - `.context/praxis/specs/audit-route/tasks/audit-5-review/handoffs/human-decision-result-1.md`
   - `.context/praxis/specs/audit-route/tasks/audit-5-review/handoffs/review-fix-result-1.md`

6. **Previous review check**: Glob `.context/praxis/specs/audit-route/reviews/phase-6-review.md` and `phase-6-re-review.md`. If a previous Phase 6 review exists, this is a re-review — read it and scope your diff to remediation commits only.

7. **Git log + diff for the phase**: `git log --oneline | head -30` and `git log --oneline tasks/audit-6-1/` (relative to the spec directory) to locate audit-6-1's commits. Then `git diff <phase-start-commit>..HEAD -- '*.md' '*.yaml'` scoped to the Phase 6 work. (Phase 6 touches only markdown/YAML.)

8. **Audit-6-1 deliverables on disk** — read in full to ground your assessment:
   - `.frameworks/praxis/routes.md` § `## Audit` section (verify present, five trigger phrases match, bullet shape is consistent with surrounding routes).
   - `.context/praxis/templates/composition-diagram.md` — read end-to-end (it's large; allocate time). Focus on the audit-related surface (Pipeline Types section, six audit-* generator subsections, one audit-* handoff subsection, two audit-* review subsections, Template Reference list at the bottom, plus the four Phase 5 review-fix amendments anchor phrases).
   - `.context/praxis/specs/audit-route/spec.md` § Assumption Validation Log — read A4 row in full and confirm the Outcome column carries the multi-run-validation caveat.
   - `.frameworks/praxis/routes/audit/README.md` — read end-to-end (this is the net-new file). Verify no YAML frontmatter, target length 80–150 lines, section structure (philosophy, when-to-run, invocation, reading-output, SKILL.md pointer, optional L1 lifecycle note), trigger-phrase three-source parity with SKILL.md and routes.md.

9. **Lessons index**: Read `.context/praxis/lessons/index.yaml` for the full corpus. Read in full the detail files for any lesson prescribed in audit-6-1: `cross-source-schema-parity.md`. Read in full any lesson refinements made during Phase 5 review-fix that are now baseline state: `handoff-runtime-read.md`, `test-failures-never-out-of-scope.md`, `discovery-first-scope-expansion-vs-phase-boundary-deferral.md`.

10. **Validation commands**: Read `.context/praxis/config/commands.json` for the canonical validation commands.

## Analysis Dimensions (Base Template — Apply All)

Per the base template, analyse across:

- **Security**: not applicable for markdown/YAML-only deliverables.
- **Type safety**: not applicable for markdown/YAML-only deliverables.
- **Logic correctness**: applicable to the cross-source-schema-parity logic — does the audit pass actually walk the discipline correctly? Does the A4 Edit carry both required elements?
- **Pattern consistency**: applicable to README.md vs sibling route-SKILL voice; applicable to composition-diagram audit pass vs the file's existing per-template subsection shape.
- **Performance**: not applicable.
- **Test coverage**: not applicable (validations: [lint] only).
- **Assumption validation log**: LOAD-BEARING — the audit-5-review M2 DEFERRAL prescribed a specific A4 row Edit that audit-6-1 must apply. The documentation step's Step 3a Assumption Validation Log audit covers this. Your review independently verifies the A4 row Outcome carries (a) the multi-run-validation acknowledgement and (b) the pointer to § Review Triggers as post-v1 re-validation venue.

## Task Design Assessment (Base Template — Apply)

Compare audit-6-1's task-creation reasoning (from `handoffs/task-creation-result.md`) against the actual execution outcomes:

1. **Prompt effectiveness**: Did the generator produce the four deliverables as the task-creation reasoning intended?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous instructions in `generator/prompt.md` or the three static context files? Cite specific friction from `process-reflection-generator.md`.
3. **Template catalogue usage**: Was the skill-implementation.md adaptation (single-task documentation + audit-pass variant) appropriate for the task shape? Did the three static context files (predecessor-briefing.md, canonical-sources.md, cross-source-parity-table.md) carry their weight, or were any unused?
4. **Validations accuracy**: Did `validations: [lint]` catch what it should, or were validations too thin?

Findings inform Section 3 (Template Catalogue Recommendations).

## Process Observations (Base Template — Apply)

Read `process-reflection-generator.md`, `process-reflection-evaluator.md`, `process-reflection-documentation.md` from audit-6-1's handoffs directory. Aggregate friction patterns across all three reflections. Include observations in Section 1 (Code Findings — Process Observations).

## Template Evolution Analysis (Base Template — Apply)

Walk the template-evolution analysis steps a–e per the base template. Phase 6's task carries a single implementation task; cross-task patterns require comparing audit-6-1's manifest against the Phase 5 manifests (audit-5-1, audit-5-2, audit-5-3). For each pattern category, the audit-6-1-specific evidence may be a single data point, but cross-spec recurrence (audit-2-3 / audit-3-1 / 3-2 / 3-3 / 4-1 / 4-2 / 5-1 / 5-2 / 5-3 / 6-1 — ten data points) IS available for cumulative pattern observation.

Specific cross-spec patterns worth tracking:

- **Tenth-consecutive Phase Po skip**: the codified default-skip-for-praxis-framework pattern (Phase 5 Rec 6) is at ten-consecutive recurrence after audit-6-1. Documentation-only — no new codification action expected.
- **First README under any praxis route**: audit-6-1 establishes a convention with no prior sibling to mirror. The convention's quality (voice, density, six-section structure, trigger-phrase three-source parity) is itself a template-evolution observation.
- **Three-source schema-parity surface**: the SKILL.md ↔ routes.md ↔ README.md trigger-phrase parity is a new pattern; if other routes author READMEs in future, this becomes a recurring pattern worth codifying.

## Lesson Alignment Verification (Base Template — Apply)

For audit-6-1's prescribed lesson (`cross-source-schema-parity`) plus the layered lessons (`handoff-runtime-read`, `acceptance-criteria`, `two-pass-acceptance-audit`), perform three-step verification per the base template:

1. **What was prescribed**: the `lessons: [cross-source-schema-parity]` array in `tasks/index.yaml` (plus the layered lessons named in the task-creation-result).
2. **What was self-reported**: the generator handoff's "Lessons applied" section and the progress session's `### Lessons Applied` narrative.
3. **What the code evidence shows**: the actual diff — was the three-layer cross-source-schema-parity architecture (Layer 1 — prompt directive in cross-source-parity-table.md / Layer 2 — verbatim canonical text in canonical-sources.md / Layer 3 — Acceptance Reasoning enumeration in the generator handoff) genuinely realised?

Specific verification: confirm the trigger-phrase three-source parity grep was actually run by the generator (cite the Acceptance Reasoning section's Cluster F) and that the evaluator independently re-ran it at Phase P (cite the evaluator handoff).

## Running Validation

Run lint per `config/commands.json § validation.lint`:

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

Baseline: 2 errors + 1 warning in `.claude/parallel-worktrees/wt-discovery/` (untracked; pre-existing). Anything that reproduces this baseline is `baseline: true` diagnostic only. Any NEW lint failures introduced by audit-6-1's diff are findings per `test-failures-never-out-of-scope`.

Type-check / test / build: not applicable (Phase 6 touches only markdown/YAML).

## Output Format — Three-Section Spine + Phase 6 Appendix

Save the report to `.context/praxis/specs/audit-route/reviews/phase-6-review.md`. If this is a re-review, save to `phase-6-re-review.md`.

The report has **three equally prominent sections** (Section 1: Code Findings, Section 2: Lesson Recommendations, Section 3: Template Catalogue Recommendations), followed by a Phase 6-specific appendix (Phase 6-Specific Analyses D1–D3), followed by the Recommendation. The three-section spine is non-negotiable; Phase 6-specific dimensions layer ON TOP via the appendix.

```markdown
# Code Review: audit-route - Phase 6: Documentation + Composition-Diagram Integration

## Summary
[High-level overview: audit-6-1's four deliverables, evaluation outcome, key observations]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| .frameworks/praxis/routes.md | +0/-0 (verified) OR +N/-M (minor Edit) | PASS/WARN/FAIL |
| .context/praxis/templates/composition-diagram.md | +0/-0 (audit pass clean) OR +N/-M (minor Edit) | PASS/WARN/FAIL |
| .context/praxis/specs/audit-route/spec.md | +1/-0 (A4 row caveat appended) | PASS/WARN/FAIL |
| .frameworks/praxis/routes/audit/README.md | +N/-0 (new file, N lines) | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Lint | PASS/FAIL | baseline reproduces (2 err + 1 warn in .claude/parallel-worktrees/wt-discovery/); no new failures |

## What's Good
[Positive aspects — clean execution, three-layer cross-source-schema-parity discipline realised cleanly, audit pass substantive vs boilerplate, README first-of-its-kind establishes a useful convention, etc.]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)
[Likely "None" for Phase 6 — no critical-class failures expected given the conservative scope. If audit pass surfaced a hard composition-diagram inconsistency or the A4 Edit failed to land, that could be Critical.]

### High (H)
[Likely sparse — possible candidates: trigger-phrase parity violation (mismatch across SKILL.md / routes.md / README.md); A4 Edit missing either of the two required elements (multi-run-validation acknowledgement AND § Review Triggers pointer — both are mandatory); README YAML frontmatter accidentally included.]

### Medium (M)
[Likely candidates: composition-diagram audit pass treated as boilerplate vs substantive; README structure deviates significantly from suggested six sections without rationale; minor wording drift in any of the four amendment anchor phrases (Phase 5 review-fix work). The Assumption Validation Log audit (Step 3a) finding belongs here if A4 row Outcome diverges from the canonical caveat sentence.]

### Low (L)
[Style nits, paragraph-length inconsistencies in the README, minor wording in the audit pass's Acceptance Reasoning enumeration.]

### Process Observations

#### Common Friction Points
[Tool-call friction across the three process reflections — failed Edits, retries, search-pattern refinements. Phase 6 should have low friction given the conservative scope.]

#### Effective Patterns
[Patterns that went well — three-layer cross-source-schema-parity architecture, ten-consecutive Phase Po skip codification proving stable, etc.]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections. Cite which reflections support each recommendation.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For audit-6-1: cross-source-schema-parity (prescribed) + handoff-runtime-read + acceptance-criteria + two-pass-acceptance-audit (layered). What was prescribed; what the generator reported applying; whether the diff confirms. The three-layer architecture (Layer 1: cross-source-parity-table.md / Layer 2: canonical-sources.md / Layer 3: Acceptance Reasoning enumeration) is the verifier surface.]

### Suggested Actions
[Specific actionable suggestions, each with rationale:
- New lessons: any pattern observed in audit-6-1's execution that isn't yet a lesson (likely none — the patterns are already codified).
- Weight adjustments: cross-source-schema-parity is at weight 5 (fundamental); no adjustment likely warranted.
- Summary rewrites: if any prescribed lesson's one-liner felt unclear in practice.
- Deprecation: not expected.
- Merge: not expected.

If no actions are warranted, state "No new lessons recommended — existing corpus adequately covers Phase 6's discipline shape" with rationale. The empty subsection still keeps its heading — Section 2 must appear in the report even if there's nothing to add.]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution.

### Task Design Assessment

[For audit-6-1:
- Prompt effectiveness: did the generator produce the four deliverables the task-creation reasoning intended?
- Prompt issues: were generator struggles traceable to ambiguous instructions? Cite friction.
- Template catalogue usage: was the skill-implementation.md single-task documentation + audit-pass variant adaptation appropriate? Did the three static context files carry their weight?
- Validations accuracy: did `validations: [lint]` catch what it should?]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| audit-6-1 | templates/base/standard-pipeline.yaml | 3 customisations | [brief summary] |

### Pattern Observations

[Phase 6 has one implementation task, so cross-task patterns require cross-spec comparison (10 data points across audit-2-3 through audit-6-1). Categories to consider:
- Customisation candidates: templates needing customisation in 2+ tasks.
- Context removal candidates: context files unused in 2+ tasks.
- Optional step candidates: pipeline steps skipped in 2+ tasks.
- Handoff format candidates: handoff formats that produced downstream problems.

Cross-spec patterns specifically worth surfacing:
- Tenth-consecutive Phase Po skip — codification is stable; documentation-only observation.
- First README under any praxis route — convention established by audit-6-1; if future routes author READMEs, this becomes a recurring pattern worth codifying.
- Three-source trigger-phrase parity — new schema-parity surface; if other routes author READMEs in future, this becomes a recurring pattern.]

### Specific Recommendations

[For each recommendation:
**Recommendation N** (priority: high/medium/low)
- Template: path/to/template.md
- Change: specific description of what to modify
- Evidence: which tasks exhibited the pattern, cite task IDs and specific observations
- Rationale: why this change would prevent observed problems

If no actions are warranted, state "No new template catalogue recommendations — existing catalogue adequately covers Phase 6's task shape" with rationale. The empty subsection still keeps its heading.]

---

## Phase 6-Specific Analyses

These dimensions layer ON TOP of the three-section spine — they do NOT replace it. Findings surfaced in D1–D3 either route to Section 1 (code findings) as subsections OR appear here as phase-specific observations with their own routing recommendation.

### D1: audit-6-1 Procedure Correctness

The single implementation task carried four deliverables. Verify each landed correctly:

1. **Routes.md verification**: did the generator read `routes.md` § Audit section in full and record a verification outcome? If a minor Edit was applied, is it well-justified and minimal?
2. **Composition-diagram audit pass**: was the audit pass substantive (walked the 10-entry surface as a checklist with cited counts and anchor-phrase verifications) or boilerplate ("looks fine")? Phase A two-pass discipline requires substantive enumeration.
3. **Spec.md A4 row Edit**: was the Edit applied? Does the Outcome column now carry BOTH (a) the multi-run-validation acknowledgement AND (b) the § Review Triggers pointer? Cite the final text verbatim.
4. **README.md authoring**: does the file exist at the correct path? Is the structure appropriate (6 sections suggested; deviations acceptable with rationale)? Is the trigger-phrase Invocation section consistent with the canonical list (5 phrases byte-for-byte from SKILL.md frontmatter)?

D1 findings typically route to Section 1 as Medium or Low — procedure correctness is the implementation contract.

### D2: Cross-Source-Schema-Parity Verification

The prescribed lesson (`cross-source-schema-parity`, weight 5) creates a structural verification surface across this task's deliverables. Walk each parity surface:

1. **Three-source trigger-phrase parity** (SKILL.md ↔ routes.md ↔ README.md): for each of the five trigger phrases (`run an audit`, `audit the codebase`, `` audit `src/` ``, `deep audit`, `code audit`), run `rg -F '<phrase>' SKILL.md routes.md README.md` and confirm ≥3 hits per phrase. Any zero-hit on any file is a parity violation — likely High severity if a trigger phrase doesn't reach all three files.

2. **Composition-diagram audit-surface cardinality**:
   - `rg -c '^### .generator/audit-' .context/praxis/templates/composition-diagram.md` should equal 6.
   - `rg -c '^### .handoff/audit-' .context/praxis/templates/composition-diagram.md` should equal 1.
   - `rg -c '^### .review/audit-' .context/praxis/templates/composition-diagram.md` should equal 2.
   - Cardinality mismatch is a parity violation — likely Medium severity unless the mismatch indicates a missing template (then High).

3. **Phase 5 review-fix amendments anchor-phrase parity**: confirm `paired-phase Edit pattern`, `Reality-Test Execution Notes`, `Resume Instructions`, `default-skip` (case-insensitive, semantic-equivalent allowed), `single-area horizontal` each return ≥1 hit in composition-diagram.md. Any zero-hit indicates a Phase 5 review-fix amendment that has regressed.

D2 findings typically route to Section 1 as Medium or High — schema parity is load-bearing.

### D3: Assumption-Validation Feedback Loop (M2 DEFERRAL Closure + L1 ACCEPTANCE Disposition)

Phase 6 carries two audit-5-review dispositions:

1. **M2 DEFERRAL — A4 row Edit closure**: the audit-5-review human-decision handoff prescribed that audit-6-1 land a half-sentence Edit to the spec.md A4 Outcome row. Verify the Outcome column now reads in a way that carries both required elements (multi-run-validation acknowledgement + § Review Triggers pointer). The exact wording from audit-5-review review-fix-result-1.md is: "Single-audit evidence; multi-run validation deferred to post-v1 per § Review Triggers." — adapted wording is acceptable if it preserves both elements.

2. **L1 ACCEPTANCE — README lifecycle note disposition**: the audit-5-review human-decision handoff L1 was ACCEPT (two orphan audit folders are expected from incremental reality-testing) with a follow-on suggestion that audit-6-1's README "may add a one-line note on the incremental reality-test folder lifecycle." Verify the README either includes the one-line note OR the generator handoff explicitly cites an omit rationale.

3. **No unintended A-row changes**: confirm the documentation step's Step 3a Assumption Validation Log audit caught no unintended A1/A2/A3/A5/A6/A7/A8/A9/A10 changes. A9 remains Pending per spec § Review Triggers (post-v1 multi-audit validation territory) — this is expected.

D3 findings typically route to Section 1 as Medium-High — assumption-log drift is a known regression mode flagged repeatedly in prior phase reviews and is the structural correction the documentation step's Step 3a exists to prevent.

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]

- **APPROVE**: Phase 6 is sound. Audit-6-1's four deliverables landed correctly; the cross-source-schema-parity discipline produced verifiable evidence; the A4 row Edit closed audit-5-review M2 DEFERRAL; the README establishes a clean convention. Minor issues can be addressed in Phase 999 (audit-review-full) or post-v1 review-spec.
- **REQUEST_CHANGES**: Issues need fixing before audit-review-full. Specify which findings (D1 / D2 / D3 / Section 1 / Section 2 / Section 3) to address.
- **BLOCK**: Critical issues must be resolved immediately. E.g., the A4 row Edit didn't land (audit-5-review M2 DEFERRAL is unclosed); trigger-phrase parity violation across all three files; composition-diagram audit-surface cardinality mismatch indicating a missing template.
```

## What You Do NOT Do

- Do not modify source code, deliverables, or any other files. You are read-only.
- Do not run git commands that modify state.
- Do not skip the three-section spine. Section 1, Section 2, Section 3 each appear with their heading even if the content is "No new X recommended — existing corpus adequate" with rationale.
- Do not flatten the three-section spine into a flat numbered list (e.g., "1. Executive Summary 2. Findings by Severity 3. Lesson Audit 4. Phase 6 Item …"). The Phase 6-specific dimensions appear as an APPENDIX after Section 3 and before the Recommendation, never as peers of the three sections.
- Do not skip the Phase 6-Specific Analyses appendix — the three dimensions (D1, D2, D3) are the phase-specific layering ON TOP of the three-section spine.

## Output

Save the report to `.context/praxis/specs/audit-route/reviews/phase-6-review.md` (or `phase-6-re-review.md` for a re-review).

Use the format `templates/handoff/review-result.md` for the step's handoff at `handoffs/review-result-{N}.md`.

After completing the review, write a brief process reflection to `handoffs/process-reflection-review.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
