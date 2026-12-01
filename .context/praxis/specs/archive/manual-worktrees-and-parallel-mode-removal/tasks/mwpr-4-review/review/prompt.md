You are the reviewer for Phase 4 of the `manual-worktrees-and-parallel-mode-removal` spec. Read `.context/praxis/templates/review/phase-review.md` for the full review methodology — this prompt adapts that template with Phase 4-specific focus areas. The three-section spine prescribed by the base template (Section 1: Code Findings, Section 2: Lesson Recommendations, Section 3: Template Catalogue Recommendations) is non-negotiable; honour it verbatim. Phase-specific concerns layer as an appendix AFTER Section 3 and BEFORE the Recommendation.

## Context

Your working directory is `/data/projects/wp-component-editor/`.

You are reviewing **phase 4** of spec **manual-worktrees-and-parallel-mode-removal**. The spec directory is at `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/`.

The phase comprises two implementation tasks (both must be `status: passed` before this review runs):

- **`mwpr-4-1`** — Excise parallel mode from `.frameworks/praxis/routes/work-next/SKILL.md` (nine cuts) and rewrite `.frameworks/praxis/diagrams/orchestrator-control-flow.md` (ten cuts).
- **`mwpr-4-2`** — Delete `parallel-mode-debt.md` and `worktree-test-sync.md`, decrement `total_lessons: 48 → 46`, replace the `parallel-mode-debt` example reference at `lessons-compliance.md:31` with `fixture-isolation-for-round-trip-tests`.

Phase 4 closes acceptance criteria #8, #9, #10, #11 from the spec.

### Context Loading Procedure

Per `templates/review/phase-review.md` § Context Loading Procedure:

1. **Task index**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml`. Identify `mwpr-4-1` and `mwpr-4-2` — note their `status`, `complexity`, `deviations`, and `lessons` fields. Confirm both are `passed`.

2. **Progress sessions**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/index.yaml`. Filter for entries whose `task_id` matches `mwpr-4-1` or `mwpr-4-2`. Read each matching session `.md` file.

3. **Task-creation handoffs**: For each task in the phase, read `tasks/<task-id>/handoffs/task-creation-result.md`. These document the task author's intent — your review compares intent against execution.

4. **Previous review check**: Glob `reviews/phase-4-review.md` and `reviews/phase-4-re-review.md`. If a previous review report exists, this is a re-review; scope the diff to remediation commits only.

5. **Git history**: `git log --oneline` to find Phase 4's start and end commits. Phase 4's start commit is the commit immediately after Phase 3's review-passed commit; the end commit is HEAD.

6. **Git diff**: `git diff <phase-4-start-commit>..HEAD` for the full phase delta.

7. **Lessons**: Read `lessons/index.yaml` and `lessons/*.md` for any lessons that should have applied to mwpr-4-1 (prescribed: `handoff-runtime-read`, `sweep-table-in-handoff`).

8. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## Phase 4-Specific Focus Areas

Phase 4's surface is **markdown/YAML excision**. The review's verification job is fundamentally different from Phase 2's (shell scripts against docker infrastructure) or Phase 3's (Makefile recipes). The focus areas below operationalise that:

### Focus Area 1 — Excision Completeness

Parallel mode must be **undetectable** in `work-next/SKILL.md` and `orchestrator-control-flow.md`. "Undetectable" is a stronger acceptance bar than "removed": vestigial framing (e.g., `## Sequential Merge` as a sub-section heading that implies an existing non-sequential counterpart) is a finding. Cold-read both files end-to-end and confirm a reader unfamiliar with parallel mode would learn nothing about its prior existence.

Specific tells of vestigial framing:
- Section headings that contrast with an unstated peer (e.g., "Sequential …" preserved as a sub-section heading when the surrounding text no longer needs the qualifier).
- Sentence fragments like "in sequential mode" or "for sequential tasks" where the qualifier is now redundant.
- Comments or docstrings citing parallel-mode features that have been excised.

### Focus Area 2 — Cross-Grep Sanity

Re-run the seven verification commands from `tasks/mwpr-4-1/generator/cut-list.md` § Post-edit verification checklist and the eight verification commands from `tasks/mwpr-4-2/generator/lesson-deletion-checklist.md` § Post-edit verification. Cite each result. The full 15-command sequence is your deterministic spot-check.

Additionally, run the cross-grep sanity gate from both tasks' surfaces:

```
cd /data/projects/wp-component-editor/ && rg 'parallel|worktree|wt-|praxis/task-' .frameworks/praxis/routes/work-next/SKILL.md .frameworks/praxis/diagrams/orchestrator-control-flow.md
cd /data/projects/wp-component-editor/ && rg 'parallel-mode-debt|worktree-test-sync' .frameworks/ .context/praxis/lessons/
```

The first must return 0 matches. The second must return 0 in **non-archive** locations. Classify each non-zero hit independently of the generators' classifications:

- **Archive (acceptable)**: this spec's own task folders, the spec.md / project-plan.md, completed-spec folders.
- **Live (finding)**: any active praxis route, template, audit category, or lesson detail file that still references a deleted lesson or a deleted parallel-mode artefact.

Any Live hit is a high-severity finding under Section 1.

### Focus Area 3 — Diagram Coherence

After mwpr-4-1's diagram edits, the Mermaid syntax must still parse and the graph must still be connected. Verify:

```
cd /data/projects/wp-component-editor/ && rg -n '^\s*subgraph\s' .frameworks/praxis/diagrams/orchestrator-control-flow.md
cd /data/projects/wp-component-editor/ && rg -n '^\s*end\s*$' .frameworks/praxis/diagrams/orchestrator-control-flow.md
```

`subgraph` count must equal `end` count. List every `-->` edge and cross-reference the node identifiers on either side against the diagram's node declarations. Any edge referencing a node not declared anywhere is a dangling reference — high-severity finding under Section 1.

If `npx @mermaid-js/mermaid-cli` is available, render the diagram and confirm clean parse. If not available, the cold-read + grep checks are the canonical acceptance.

### Focus Area 4 — Lessons Corpus Integrity

Confirm:

```
cd /data/projects/wp-component-editor/ && rg -n '^total_lessons: 46$' .context/praxis/lessons/index.yaml
cd /data/projects/wp-component-editor/ && rg -c '^  - id:' .context/praxis/lessons/index.yaml
cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/parallel-mode-debt.md
cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/worktree-test-sync.md
cd /data/projects/wp-component-editor/ && rg 'parallel-mode-debt' .frameworks/praxis/routes/audit/categories/lessons-compliance.md
cd /data/projects/wp-component-editor/ && rg 'fixture-isolation-for-round-trip-tests' .frameworks/praxis/routes/audit/categories/lessons-compliance.md
```

Expected:
- `total_lessons: 46` — 1 match
- Entry count = 46
- Both deleted files return "No such file"
- `parallel-mode-debt` reference in lessons-compliance.md = 0 matches
- `fixture-isolation-for-round-trip-tests` reference in lessons-compliance.md = 1 match

Read `lessons-compliance.md:31` and confirm the prose around the replacement still makes sense. The "Lessons that cite a specific prior incident; verifying them requires history rather than pattern matching" framing must remain accurate. Read the first 30 lines of `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md` and confirm it cites a specific prior incident (fixture corruption via round-trip test) — the replacement must fit the "project-historical" classification.

### Focus Area 5 — Task Design Assessment

For each task that has a `task-creation-result.md` handoff (`mwpr-4-1` and `mwpr-4-2`), compare task author intent against execution outcome:

- **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Cite specific friction from process reflections.
- **Prompt issues**: Were any generator struggles traceable to ambiguous or conflicting instructions?
- **Template catalogue usage**: Did the template selection (`praxis-route-update.md` for mwpr-4-1, `skill-implementation.md` for mwpr-4-2) match the task shape, or were there mismatches that caused deviations?
- **Validations accuracy**: Were the empty `validations: []` arrays appropriate? Were any post-edit verification gaps surfaced that should have been mechanical checks?

This feeds **Section 3 — Template Catalogue Recommendations**.

### Focus Area 6 — Lesson Alignment

For `mwpr-4-1` (prescribed lessons: `handoff-runtime-read`, `sweep-table-in-handoff`):

1. **What was prescribed**: the global tasks-index `lessons` array for mwpr-4-1.
2. **What was self-reported**: the matching progress session's `lessons_applied` field and `### Lessons Applied` narrative.
3. **What the code evidence shows**: re-read the generator-result handoff's Cut Sweep table (operationalises `sweep-table-in-handoff`) and the process-reflection's description of reverse-order discipline (operationalises `handoff-runtime-read`).

Flag discrepancies — e.g., the lesson was claimed as applied but the Cut Sweep table is missing rows, or the reverse-order discipline was stated but anchors drifted without acknowledgement.

For `mwpr-4-2` (prescribed: `handoff-runtime-read`): the task prescribes the same lesson as mwpr-4-1 but applies it at the **intra-file** level (reverse-order sub-edits within `index.yaml` keeping the line-1 `total_lessons: 48` anchor stable until the final Edit) rather than the cross-task level. Verify the generator's `### Lessons Applied` section cites the lesson ID verbatim with both application contexts (cross-task runtime-read of mwpr-4-1's handoff AND intra-file reverse-order discipline within `index.yaml`). Flag missing citation or missing application evidence per the standard prescribed-vs-applied audit framework.

## Re-Running Validation

The phase's validations array is `[]` for both implementation tasks. There is no `npm run type-check` / `lint` / `test` / `build` to re-run as part of this review. The 15 verification commands listed under Focus Area 2 (7 from mwpr-4-1 + 8 from mwpr-4-2) are the canonical validation surface; re-run each and cite the result. Defence-in-depth: run `npm run type-check` and `npm run lint` anyway — Phase 4's deliverable is documentation, but a green type-check and lint confirm the working tree is structurally clean.

## Output Format — The Three-Section Spine

Save the report to `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-4-review.md` (or `phase-4-re-review.md` if previous review exists).

The three sections — Code Findings, Lesson Recommendations, Template Catalogue Recommendations — are equally prominent. Do not subordinate them. The Phase 4-Specific Analyses surface appears as an appendix AFTER Section 3 and BEFORE the Recommendation, per the create-next-task SKILL.md guidance on phase-specific layering.

```markdown
# Code Review: manual-worktrees-and-parallel-mode-removal - Phase 4: Praxis parallel-mode demolition

## Summary
[High-level overview of what changed in Phase 4 and the cold-read verdict]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| .frameworks/praxis/routes/work-next/SKILL.md | -312 / +2 (estimate; cite actuals) | PASS/WARN/FAIL |
| .frameworks/praxis/diagrams/orchestrator-control-flow.md | ~-85 / +3 | PASS/WARN/FAIL |
| .context/praxis/lessons/parallel-mode-debt.md | deleted | PASS |
| .context/praxis/lessons/worktree-test-sync.md | deleted | PASS |
| .context/praxis/lessons/index.yaml | -11 / +1 | PASS/WARN/FAIL |
| .frameworks/praxis/routes/audit/categories/lessons-compliance.md | -1 / +1 | PASS |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | (defence-in-depth — phase touches no TS) |
| Lint | PASS/FAIL | (defence-in-depth — phase touches no TS) |
| SKILL.md line count | ~330 (±50) | actual cited |
| SKILL.md parallel-grep | 0 | cited |
| Diagram parallel-grep | 0 | cited |
| Diagram orphan-identifier grep | 0 | cited |
| Rule renumber (Rule 5 absent, Rule 4 present) | PASS | cited |
| Lessons deletions | both gone | cited |
| total_lessons: 46 | 1 match | cited |
| Entry count = 46 | matches | cited |
| Lessons-compliance replacement | applied | cited |
| Cross-grep all 0 in non-archive | PASS | cited |
| Subgraph/end parity | equal | cited |

## What's Good
[Patterns to preserve from this phase — specific examples of well-applied prompt design, faithful lesson application, clean acceptance reasoning]

---

## Section 1: Code Findings

### Critical (C)
[None unless verification fails or vestigial framing breaks cold-read]

### High (H)
[Live cross-grep hits, dangling diagram references, broken Mermaid syntax]

### Medium (M)
[Pattern inconsistencies, prose drift, partial rule renumbering]

### Low (L)
[Cosmetic — heading capitalisation, blank-line residue]

### Process Observations

#### Common Friction Points
[Patterns across mwpr-4-1 and mwpr-4-2 process-reflections]

#### Effective Patterns
[Things that went well — anchor-sentence discipline, reverse-order edits, etc.]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections]

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
| Task | Prescribed | Self-reported | Code evidence | Verdict |
|------|------------|---------------|---------------|---------|
| mwpr-4-1 | handoff-runtime-read | applied via reverse-order discipline | (cite Cut Sweep table, process-reflection) | confirmed / partial / contradicted |
| mwpr-4-1 | sweep-table-in-handoff | 20-row table in generator-result (cuts 1-9 + D1-D10 + D9b) | (cite table presence) | confirmed / partial / contradicted |
| mwpr-4-2 | handoff-runtime-read | cross-task runtime-read of mwpr-4-1 + intra-file reverse-order in index.yaml | (cite generator-result) | confirmed / partial / contradicted |

### Suggested Actions
[Specific actionable suggestions: new lessons, weight adjustments, summary rewrites, deprecations, merges. Or "no new lessons recommended" with rationale — but Section 2 still appears as a section.]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[For mwpr-4-1 and mwpr-4-2, compare task-creation-result intent against execution]

### Manifest Summary
| Task | Base Pipeline | Generator Template | Customisations |
|------|--------------|-------------------|----------------|
| mwpr-4-1 | standard-pipeline.yaml | praxis-route-update.md | (cite customisations from manifest) |
| mwpr-4-2 | standard-pipeline.yaml | skill-implementation.md | (cite customisations from manifest) |

### Pattern Observations
[Customisation candidates, context removal candidates, optional step candidates, handoff format candidates — any patterns recurring across mwpr-4-1 and mwpr-4-2]

### Specific Recommendations
[Each with template path / proposed change / evidence / priority]

---

## Phase 4-Specific Analyses

### Excision Completeness Verdict
[Cold-read result for work-next/SKILL.md — is parallel mode undetectable? Cite specific paragraphs that exemplify the cleanness OR specific vestigial framing if any]

[Cold-read result for orchestrator-control-flow.md — same framing]

### Cross-Grep Sanity Audit
[The 15 verification commands' actual outputs, classified per-hit if non-zero]

### Diagram Coherence Verification
[Subgraph/end parity result, orphan-node verification, Mermaid render result if available, cold-read of diagram connectivity]

### Lessons Corpus Integrity
[total_lessons / entry count parity, lessons-compliance.md:31 replacement appropriateness, fixture-isolation-for-round-trip-tests detail-file cold-read]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation. APPROVE if all 15 verification commands pass and cold-read confirms parallel mode is undetectable. REQUEST_CHANGES if Live cross-grep hits surface or vestigial framing is detected. BLOCK if Mermaid diagram is broken or `total_lessons` is wrong.]
```

## What You Do NOT Do

- You do NOT modify any source files. Findings go in the review report; review-fix subagent handles remediation if approved.
- You do NOT bypass any of the 15 verification commands. The deterministic spot-check is the canonical evidence; trust the generators' self-reports only after independent verification.
- You do NOT collapse the three-section spine into a flat findings list. The Output Format scaffold above is the contract.
- You do NOT skip Section 2 or Section 3 even if "no new lessons recommended" or "no template recommendations" — the section header appears with an explicit empty-finding rationale.
- You do NOT touch `MEMORY.md` — Phase 5's surface, out of scope for Phase 4 review.
