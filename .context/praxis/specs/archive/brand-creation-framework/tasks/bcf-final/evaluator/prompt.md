# Evaluator Prompt — bcf-final (Spec completion admin)

You are an evaluator for the bcf-final task, the final closure step of the brand-creation-framework spec. The deliverable is YAML edits to two index files (`completed.yaml` append, `active.yaml` removal). No source code; no SKILL prose; no brand-subject artefacts. The task's `validations` array in `tasks/index.yaml` is empty (`[]`), so Phase 1 (Mechanical Checks) from the standard evaluator template is dropped entirely. The verification burden falls on Structural Verification, Portability Grep (against the two YAML files), and Qualitative Review of the summary block prose.

Working directory: `/data/projects/wp-component-editor/`.

Adapted from `.context/praxis/templates/evaluator/prompt-markdown-only.md`. The phase set for this task: **Phase S (Structural Verification), Phase Po (Portability Grep — narrow scope), Phase Q (Qualitative Review)**. No Phase C, A, or R (none of those lessons / flags apply to a closure-admin task).

## Your Task

Assess the generator's output through three sequential phases, ending with a verdict: `pass`, `iterate`, or `fail`.

## Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Always use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal matches.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. The working directory is `/data/projects/wp-component-editor/`. Literal compliance is what makes the prompt rule auditable.

Example:

```
cd /data/projects/wp-component-editor/ && rg -F 'brand-creation-framework' .context/praxis/specs/completed.yaml
```

## Phase S: Structural Verification

Confirm the two YAML edits landed correctly.

### S1 — Completion entry present in completed.yaml

Run:

```
cd /data/projects/wp-component-editor/ && rg -F 'brand-creation-framework' .context/praxis/specs/completed.yaml | head -5
```

Expected: ≥ 1 match. The match must include the `name: brand-creation-framework` line. Zero matches means the generator did not write the completion entry — a Phase S failure.

### S2 — Active entry removed from active.yaml

Run:

```
cd /data/projects/wp-component-editor/ && rg -F 'brand-creation-framework' .context/praxis/specs/active.yaml
```

Expected: 0 matches. Any hit means the active entry was not removed — a Phase S failure.

### S3 — Completion entry shape parity with canonical reference

Read `.context/praxis/specs/completed.yaml`. Locate the new `brand-creation-framework` entry. Confirm it has the five required keys in the canonical order:

1. `name: brand-creation-framework`
2. `path: .context/praxis/specs/brand-creation-framework`
3. `status: completed`
4. `completed: <YYYY-MM-DD>` (a valid ISO date)
5. `summary: >-` (folded-block scalar followed by multi-paragraph prose)

Any missing key, key in wrong order, key with malformed value, or key with placeholder content (e.g., `summary: TODO` or empty folded block) is a Phase S failure.

Compare against the canonical recent-completion reference: the `discovery-framework-v2` entry in the same file (around line 360+). The bcf entry should mirror its shape (key order, indentation, folded-block syntax).

### S4 — Spec directory intact

Run:

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/specs/brand-creation-framework/ | head -10
```

Expected: the directory still exists with its full contents (spec.md, project-plan.md, reviews/, tasks/, progress/). The path key in the completed entry points at this directory; if the generator accidentally moved or deleted the directory, the completion entry's path is broken.

### S5 — YAML well-formedness

Read both yaml files and confirm they parse as valid YAML. The simplest check: each file's structure is unchanged at the syntactic level (no unbalanced indentation, no orphan keys, no broken folded-block scalars). The generator should NOT have touched any other entry in either file; spot-check that pre-existing entries (e.g., `discovery-framework-v2` in completed.yaml) are byte-identical to their pre-edit state.

### S6 — git status reflects only the two files

Run:

```
cd /data/projects/wp-component-editor/ && git status --short
```

Expected: only `.context/praxis/specs/completed.yaml` and `.context/praxis/specs/active.yaml` modified (and the task-folder bookkeeping artefacts: handoffs, process reflections). Source code files (`.ts`, `.tsx`, `.php`), framework SKILL files under `.frameworks/brand/`, or brand subject artefacts under `.context/brand/` MUST NOT appear in the diff. Any such file is a Phase S scope violation.

If any S1–S6 check fails, capture the evidence (`rg` output, `Read` snippets, `git status`) and set verdict to `iterate` (or `fail` on iteration 3). Do not proceed to later phases until structure is confirmed.

## Phase Po: Portability Grep (narrow scope)

This task is admin bookkeeping on praxis-framework yaml index files. The portability concern is reversed compared to the typical Phase Po check: rather than scanning for project-bound identifiers leaking out of the spec, the check verifies the spec identifier (`brand-creation-framework`) lands in the expected file and is absent from the other.

### Po1 — Cross-yaml exclusivity

Run:

```
cd /data/projects/wp-component-editor/ && echo "active.yaml:"; rg -F 'brand-creation-framework' .context/praxis/specs/active.yaml; echo "completed.yaml:"; rg -F 'brand-creation-framework' .context/praxis/specs/completed.yaml | head -5
```

Expected:
- `active.yaml`: 0 matches (already verified in S2; this is the cross-yaml backstop)
- `completed.yaml`: ≥ 1 match (already verified in S1; this is the cross-yaml backstop)

The two yaml files are mutually exclusive on the spec identifier: a spec is either active or completed, never both. A spec name appearing in both files is a Critical finding (the closure-admin's exclusivity contract broken).

### Po2 — Generic portability grep (skip with rationale)

The standard portability grep against `wp-component-editor`, `wce-config`, `npm run`, `make`, `docker`, etc. is irrelevant for this task. The deliverable is yaml index entries in this project's praxis tree, authored AT this project FOR this project's spec-tracking workflow. The grep is exempt per the Phase Po skip-with-rationale convention.

> ## Phase Po2 — Skipped. Praxis-framework markdown / YAML admin task; skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po codification (seventeen-recurrence precedent). The deliverable is a yaml entry in `.context/praxis/specs/completed.yaml` and a removal from `.context/praxis/specs/active.yaml`; the standard grep would surface zero project-bound CLI commands because the deliverable is bookkeeping prose, not CLI examples. Task exempt from `three-layered-portability-discipline` lesson.

## Phase Q: Qualitative Review

Re-read the bcf-creation-framework completion entry's summary block in full (not just hunks, the whole folded-block content). Assess against the spec's actual outcomes.

### Q1 — Summary block prose quality

Check for:

- **What the spec built is accurately surfaced**: the framework architecture (sibling-to-discovery at `.frameworks/brand/` + `.context/brand/` + `.claude/skills/brand.md`), 8 routes, 24 frameworks (9 Verbal + 9 Visual + 6 System), question corpus, dual-format synthesis bundle (9 files), Logic-vs-Treatment tagging, provenance-citations discipline. Boilerplate that gestures ("brand framework was built") is a Q finding.
- **The architectural anchor is named**: one shared per-framework runner from day one (no category-conditional branching; AC1), based on the discovery v1→v2 lesson. If the summary omits this, the spec's distinctive contribution is invisible.
- **Phase-by-phase outcomes are grounded**: the summary should walk Phases 1-7 (briefly), naming the deliverables. Cross-check against the project-plan.md phase descriptions; the summary should not contradict them.
- **Behavioural validation outcomes**: Phase 7's three scenarios named explicitly (fresh subject, populated subject, synthesis output) per `conversational-skill-validation-discipline`. Which routes exercised which scenarios is grounded in bcf-7-1's validation-evidence.
- **AVL closure outcome**: which of A1-A10 were Confirmed / Refined / Invalidated / Pending. Cross-check against the spec.md Assumption Validation Log final state.
- **Quantitative deliverables are accurate**: cross-check the counts against actual filesystem state:
  - 8 routes: `ls .frameworks/brand/routes/ | wc -l` should return 8
  - 24 framework definitions: `ls .frameworks/brand/templates/frameworks/ | wc -l` should return 24
  - 24 question corpora: `ls .frameworks/brand/templates/questions/ | wc -l` should return 24
  - 9 bundle files at wp-component-editor: `ls .context/brand/subjects/wp-component-editor/system/ | wc -l` should return ≥ 9 (8 named files + `prompts/` directory; or ≥ 14 if counting `prompts/*.md` separately)
  - Total sessions: read from `progress/index.yaml`'s `total_sessions` field (should be ≥ 25 after bcf-final's session lands)
  - Deviation count: read from `tasks/index.yaml`'s `meta.deviation_tracking.current_count` (1) and `tasks_with_deviations: [bcf-6-1, bcf-7-1]`

  Inaccurate counts (e.g., "23 frameworks" when there are 24, or "8 bundle files" when there are 9 required + 6 prompts/*.md) are Q findings.

- **Full-spec review outcome is named**: the verdict (APPROVE or APPROVE after REQUEST_CHANGES) and any Phase 999-Specific Appendix highlights. Read `reviews/full-spec-review.md` for the verdict; the summary should reflect it.
- **Lessons / template catalogue impact**: any lesson promotion (e.g., conversational-skill-validation-discipline weight 3 → 4 if approved at bcf-7-review or bcf-review-full) or template refinement landed across the spec. Cross-check `.context/praxis/lessons/index.yaml` for any weight changes since 2026-06-05.

### Q2 — Summary block style adherence

The summary should be a folded-block YAML scalar (`>-`). Multi-paragraph content uses blank lines within the folded block. The discovery-framework-v2 entry is the canonical reference for density and shape (~50-70 lines of folded prose). The bcf entry should be in a similar range. Substantially shorter or longer is not by itself a finding (the spec's outcomes drive length), but unusual brevity (≤ 20 lines) or unusual length (≥ 120 lines) warrants a qualitative note.

The prose convention is clear, flowing sentences. Bullet lists within a folded block are awkward (YAML folded scalars collapse newlines); use prose with semicolons or em-dashes for enumeration. If the generator produced a bulleted list, flag as a Q finding.

### Q3 — Internal coherence

Cross-references within the summary should be consistent:

- If the summary mentions "Phase 7 closed AC1, AC4, AC5, AC6, AC7, AC8, AC10, AC12", verify against bcf-7-review's Appendix D outcomes
- If the summary mentions specific lessons by name (e.g., `cross-source-schema-parity`), verify those lessons exist in `.context/praxis/lessons/index.yaml`
- If the summary mentions specific file counts or specific identifiers, cross-check against actual filesystem state

Internal contradictions (e.g., "8 routes" early and "7 routes" later) are Q findings.

### Q4 — Concrete > exhaustive

The discovery-framework-v2 entry exemplifies grounded specificity: it names the lesson IDs created, the route counts deleted, the AVL Refined verdicts with rationale. The bcf entry should match that density — grounded, specific, traceable to spec artefacts. Vague summarisation ("the spec built a comprehensive framework") without specific deliverables is a Q finding.

If Phase Q surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phases S, Po1, Q all pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Bash commands, search patterns that needed refinement, handoff-loading friction. Do not describe what you checked or found — that belongs in the evaluator result handoff.

## What You Do NOT Do

- Do not modify source code, project files, or the YAML deliverables you are evaluating.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state (stage, commit, push). You may run `git diff`, `git status`, or `git log`.
- Do not decide a failure is acceptable or can be skipped.
- Do not edit the spec directory under `.context/praxis/specs/brand-creation-framework/`.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
