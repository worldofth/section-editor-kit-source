# Review Prompt — mwpr-5-review (Phase 5 Review)

You are conducting a single-phase code review for **Phase 5** of the `manual-worktrees-and-parallel-mode-removal` spec. Adapted from `templates/review/phase-review.md`.

## The Three-Section Spine — Non-Negotiable

The review report must have **three equally prominent sections, in this order**, followed by phase-specific appendices and a final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)

These three sections are the spine. They are not ornamental, they are not optional, and they must not be subordinated to one another. The output-format scaffold below preserves the spine verbatim and layers Phase 5-specific surfaces as appendices AFTER Section 3 and BEFORE the Recommendation.

## Phase 5 Context

**Phase 5: MEMORY.md cleanup** — the final implementation phase of the spec. Single implementation task `mwpr-5-1`, plus this review task.

`mwpr-5-1`'s deliverable is the removal of the "Parallel Worktree Execution Notes" section from `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md` plus a discovery-then-classify audit of the six detail files in the same memory directory. The deliverable lives OUTSIDE the project repo and is NOT git-tracked — this asymmetry is load-bearing for the review.

Phase 5 closes acceptance criterion #12 ("MEMORY.md 'Parallel Worktree Execution Notes' section is removed"). After Phase 5 passes, the only remaining tasks in the spec are `mwpr-review-full` (full-spec review) and `mwpr-final` (move from active.yaml to completed.yaml) in phase 999.

## Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml`. Identify the phase 5 entries — `mwpr-5-1` (implementation) and `mwpr-5-review` (this review task). Note their statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` is `mwpr-5-1`. Read the matching session `.md` file in full.

3. **Task-creation handoff**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-5-1/handoffs/task-creation-result.md`. This explains the task author's intentions, template selections, and expected generator behaviour.

4. **Execution handoffs**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-5-1/handoffs/generator-result-*.md` (latest iteration), `evaluator-result-*.md` (latest iteration), and `documentation-result.md`. Read the Memory Files Audit table from the generator handoff carefully — it is the contract the appendix verification will check against.

5. **Previous review check**: Glob `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-5-review.md` and `phase-5-re-review.md`. If a previous review report exists, this is a re-review (verification pass after remediation). Read the previous report and scope analysis accordingly.

6. **Git history**: Run `git log --oneline -20` to see recent commits. Identify Phase 5's start and end commits.

7. **Git diff**: Run `git diff <phase-5-start-commit>..HEAD` to see the in-repo changes. Note that MEMORY.md changes will NOT appear in the diff because the file is outside the repo — the in-repo changes are limited to task-folder handoffs and spec index updates.

8. **Lessons index**: Read `.context/praxis/lessons/index.yaml` for lesson summaries. For Phase 5's tasks no lessons were prescribed, so detailed lesson detail-file reads are not required.

9. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Security**: Not directly applicable to markdown deletions in a not-git-tracked tree, but verify no inadvertent change to in-repo security-relevant files.
- **Type safety / runtime correctness**: Not directly applicable. Verify the validation commands (type-check, lint, test, build) still pass — no regression introduced by surrounding work.
- **Logic correctness**: Confirm the section deletion matches the intended target; confirm no collateral damage to other H2 sections.
- **Pattern consistency**: Verify MEMORY.md's H2-separator convention is preserved and index entries still reference existing detail files.
- **Test coverage**: Not applicable to markdown-only work.
- **Assumption validation log**: The spec's Assumption Validation Log has rows A1–A9. None directly map to Phase 5 (which deals with memory-tree cleanup). Confirm the documentation step's audit-notes block records "rows A1–A9 considered; none updated" or equivalent. If a row that should have been updated by Phase 5 was missed, this is a Medium finding.

### Task Design Assessment

Read `task-creation-result.md` for `mwpr-5-1`. Compare the task author's intentions against the actual execution outcome:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended (single section deletion + per-detail-file classification audit)? Where did the generator follow the prompt faithfully? Where did it deviate?
2. **Prompt issues**: Were generator struggles traceable to ambiguous instructions? Cite specific friction from the process-reflection-generator.md.
3. **Template catalogue usage**: Was `general.md`'s adaptation appropriate, or would `config-file-edit.md` or another variant have fit better?
4. **Validations accuracy**: Was `validations: []` correct? Or did the work surface a check that should have been mechanical (e.g., a cross-grep validation that could have been wired into `commands.json`)?

Summarize per-task findings, then identify any cross-task patterns. Phase 5 has only one implementation task so cross-task pattern analysis is limited — but if Phase 4's two tasks and Phase 5's one task share a pattern (e.g., both use the cross-grep sanity gate; both share the memory-tree-vs-repo asymmetry concern), surface that as a Template Catalogue Recommendation.

### Process Observations

Read `process-reflection-generator.md`, `process-reflection-evaluator.md`, and `process-reflection-documentation.md` from the mwpr-5-1 task folder. Aggregate friction patterns:

1. **Common friction points**: Tool-call retries, path-confirmation friction, classification ambiguity for any borderline detail files, anchor-drift handling friction. Even if Phase 5 has only one task, friction patterns visible here can inform future markdown-deletion tasks.
2. **Effective patterns**: Things that consistently went well — capture for amplification.
3. **Prompt improvement recommendations**: Specific prompt changes based on the friction.

### Template Evolution Analysis

Load `mwpr-5-1`'s manifest.yaml. The task uses:

- Base: `templates/base/standard-pipeline.yaml`
- Generator: `templates/generator/general.md` (adapted)
- Evaluator: `templates/evaluator/prompt-markdown-only.md` (adapted)
- Documentation: `templates/documentation/standard.md` (adapted)

Compare plan vs execution: did the generator follow the template's expected structure? Were there structural deviations? Surface customisation candidates, optional step candidates, handoff format candidates — though Phase 5 is a single-task phase so cross-task pattern analysis is limited to this one task plus any cross-phase patterns.

### Severity Categories

Categorize each finding by severity:

- **Critical** (`C{n}`): Over-deletion of a detail file that contained forward-meaningful guidance unrelated to parallel mode. Unrecoverable (not git-tracked). Security/data-loss equivalent for the user's auto-memory tree.
- **High** (`H{n}`): Missed deletion (a file the generator classified as `unrelated` but the reviewer's independent re-classification finds is `parallel-worktree-exclusive`). Section heading deleted but bullets remain (partial edit). Collateral damage to other H2 sections.
- **Medium** (`M{n}`): Misclassification of a mixed file (over- or under-edit). Pattern-parity violation (H2 spacing, orphan index references). Boilerplate Acceptance Reasoning. Assumption-log row that should have been updated but was not.
- **Low** (`L{n}`): Style preferences, minor cleanups.

Number findings sequentially within each severity: C1, H1, H2, M1, M2, L1.

### Running Validation

Run the validation commands from `.context/praxis/config/commands.json` and record results:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build
```

Record exit codes and any output. Phase 5 changes do not touch source code, so all four should pass — but if a pre-existing failure surfaces, surface it as a Medium finding per the project's `test-failures-never-out-of-scope` discipline.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound. Minor issues can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before merging.
- **BLOCK**: Critical issues must be resolved immediately (over-deletion of a forward-meaningful detail file). Mark `mwpr-5-1` as `status: failed` in `tasks/index.yaml`.

## Output Format

Save the report to `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-5-review.md`. If this is a re-review, save to `phase-5-re-review.md` instead.

The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a Phase 5-Specific Analyses appendix and a final decision. Do not subordinate any section to the others.

```markdown
# Code Review: manual-worktrees-and-parallel-mode-removal - Phase 5: MEMORY.md cleanup

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include this section for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| path/to/file | +X/-Y | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | [details if failed] |
| Lint | PASS/FAIL | [details if failed] |
| Tests | PASS/FAIL | [X/Y passing] |
| Build | PASS/FAIL | [details if failed] |

## What's Good
[Positive aspects — good patterns used, clean discipline, effective borderline-case handling]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)
[Over-deletion of a detail file that contained forward-meaningful guidance; unrecoverable.]

### High (H)
[Missed deletion targets; partial edits; collateral damage to other H2 sections.]

### Medium (M)
[Mixed-file misclassification; pattern-parity violations; boilerplate reasoning.]

### Low (L)
[Style preferences. These are equally actionable — do not skip.]

### Process Observations

#### Common Friction Points
[Issues reported in process-reflection-*.md files]

#### Effective Patterns
[Things that went well]

#### Prompt Improvement Recommendations
[Specific prompt changes]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[Phase 5's mwpr-5-1 had no lessons prescribed (`lessons: []`). Confirm this was correct — did the task surface a pattern that should have been a prescribed lesson? For example, the not-git-tracked deliverable discipline could be a candidate.]

### Suggested Actions
[Specific actionable suggestions or "No new lessons recommended" with rationale.]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution.

### Task Design Assessment
[For mwpr-5-1: prompt effectiveness, prompt issues, template catalogue usage, validations accuracy.]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| mwpr-5-1 | templates/base/standard-pipeline.yaml | N customisations | brief summary |

### Pattern Observations
[Cross-phase patterns where Phase 5's experience reinforces or contradicts Phase 4's. The cross-grep sanity gate, the project-bound rationale for Phase Po skip, the markdown-only deliverable framing — all candidates for catalogue-level reinforcement.]

### Specific Recommendations
[Each recommendation: Template path, Proposed change, Evidence, Priority.]

---

## Phase 5-Specific Analyses

This appendix surfaces phase-specific verification findings. It sits AFTER Section 3 and BEFORE the Recommendation, preserving the three-section spine while exposing the load-bearing memory-tree-cleanup verifications.

### Memory-Tree Cleanup Verdict

Re-run the cross-grep sanity gate independently:

```bash
cd /data/projects/wp-component-editor/ && rg -i 'parallel.worktree|parallel mode' /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/
```

Expected: zero matches. Cite the exact result.

Re-verify MEMORY.md's H2 spine:

```bash
cd /data/projects/wp-component-editor/ && rg '^## ' /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md
```

Expected H2 sections (in order): Task & Progress Data, Validation Commands Config, Import Conventions, Agent-Browser Patterns, UX Preferences, Shell Script Patterns, Conversational Task Delegation, Lessons System, Spec Tracking. Confirm `## Parallel Worktree Execution Notes` is absent.

Acceptance criterion #12 status: MET / NOT MET.

### Detail-File Classification Audit

Independently re-classify every `.md` file in the memory directory other than `MEMORY.md` using the three-bucket framework:

- **parallel-worktree-exclusive** — content exclusively describes parallel-mode worktree execution. Should have been deleted.
- **unrelated** — content has nothing to do with parallel-mode worktrees, OR mentions parallel mode only in a way that remains forward-meaningful (e.g., sequential-execution preference framing). Should have been left alone.
- **mixed** — content mixes parallel-worktree material with other forward-meaningful guidance. Should have been surgically edited.

For each file, compare your classification against the generator's Memory Files Audit table. Flag any disagreement:

- Generator `unrelated` but reviewer `parallel-worktree-exclusive` → H finding (missed deletion).
- Generator `parallel-worktree-exclusive` but reviewer `unrelated` → **C finding (over-deletion; unrecoverable)**.
- Generator `mixed` but reviewer `unrelated` or `parallel-worktree-exclusive` → M finding (incorrect surgical-edit scope).

The borderline case is `feedback_sequential_only.md` (and any similar memory file framing sequential preference against parallel mode as the rejected alternative): correct classification is `unrelated` because the sequential-preference framing is forward-meaningful. Over-deletion of this file would be a Critical finding.

| File | Generator Classification | Reviewer Classification | Verdict |
|------|--------------------------|--------------------------|---------|

### Spec-Level Acceptance Closure

After Phase 5 lands, the spec's acceptance criteria status should be:

- #1–#11 — already met by earlier phases (lint leak, scripts, Makefile targets, praxis demolition, lessons corpus, lessons-compliance.md fix).
- **#12 (Phase 5 target) — verified above.**
- #13 — the `wt-discovery` worktree continues to function unmodified. This is a passive criterion — verify `git worktree list` shows `wt-discovery` is still present.

Run a cross-spec residue check:

```bash
cd /data/projects/wp-component-editor/ && rg -i 'parallel.worktree|parallel mode' .frameworks/ .context/praxis/lessons/ /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/ 2>&1 | rg -v '\.context/praxis/specs/'
```

Hits outside `.context/praxis/specs/<this-spec>/` (which is audit-trail) are Live residue and would indicate the demolition arc is incomplete. Cite the result.

### Not-Git-Tracked Audit Trail Verification

The Phase 5 implementation work lives outside the project repo. The audit trail relies on the progress session faithfully recording the not-git-tracked changes.

1. Read the Phase 5 progress session. Confirm the Files Changed section splits into two groups: in-repo (git-tracked) vs in user auto-memory tree (not git-tracked).
2. Confirm the Memory Files Audit table from the generator is copied verbatim into the progress session.
3. Read the in-repo git diff for the Phase 5 commits. Confirm it covers task-folder handoffs and spec index updates only — no source-code or in-repo MEMORY.md changes. (MEMORY.md is at `/home/tom/.claude/...`, not in the repo.)
4. Confirm the commit message body states "Memory-tree changes are not git-tracked" or equivalent so future readers of `git log` are not confused.

Any missing element from the audit trail is a Medium finding — the audit trail is the canonical record for not-git-tracked work.

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation, citing the appendix verdicts and findings sections.]

- **APPROVE**: Memory-tree cleanup verdict met, classification audit clean, acceptance criterion #12 closed, audit trail faithful.
- **REQUEST_CHANGES**: One or more findings need remediation. Specify which.
- **BLOCK**: Over-deletion of a forward-meaningful detail file detected (Critical finding). Mark `mwpr-5-1` as `status: failed` and require remediation before the spec can advance to mwpr-review-full.
```
