# Evaluator Prompt — mwpr-final

You are evaluating the generator's closure of the `manual-worktrees-and-parallel-mode-removal` spec — a two-file YAML edit (remove from `active.yaml`, append to `completed.yaml`). Adapted from `templates/evaluator/prompt-markdown-only.md`.

The task's `validations` array is `[]` — there are no mechanical checks (no source code, no tests). The verification surface is structural and pattern-parity-driven. Phases run: **S, P, Q** (always-on). **Phase Po skipped with documented rationale** (project-bound deliverable). **Phases C, A, R skipped** (no prescribing lessons; no reality_test flag).

## Working Directory

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Context

You receive:

- The generator's handoff at `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-final/handoffs/generator-result-{N}.md` (latest iteration).
- The current state of `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`.

Read the generator handoff first. Note any Deviations the generator recorded (e.g., `old_string` adaptation if active.yaml had been edited since prompt authoring).

## Phase S — Structural Verification

Confirm both file edits landed as the handoff claims.

### S1 — active.yaml entry removed

```bash
cd /data/projects/wp-component-editor/ && rg -n 'manual-worktrees-and-parallel-mode-removal' .context/praxis/specs/active.yaml
```

Expected: zero matches in `active.yaml`. If any match remains, the deletion did not complete — finding (iterate).

```bash
cd /data/projects/wp-component-editor/ && cat .context/praxis/specs/active.yaml
```

Verify the file's structure is still well-formed YAML: preamble comments intact, no orphan keys, no corrupted indentation on any surviving entries. If `active.yaml` previously had only this one entry (the default state for this spec), the file should now end with no spec entries — just preamble comments. If other active specs exist (a future-development case), their entries must be untouched.

### S2 — completed.yaml entry appended

```bash
cd /data/projects/wp-component-editor/ && rg -n 'manual-worktrees-and-parallel-mode-removal' .context/praxis/specs/completed.yaml
```

Expected: ≥2 matches (the `name:` line, the `path:` line) in completed.yaml. Confirm the matches are in a single contiguous entry block, not scattered.

```bash
cd /data/projects/wp-component-editor/ && rg -n '^- name: manual-worktrees-and-parallel-mode-removal' .context/praxis/specs/completed.yaml
```

Expected: exactly 1 match. The `^- name:` line anchor confirms the entry is at top-level array depth, not nested.

### S3 — git status sanity check

```bash
cd /data/projects/wp-component-editor/ && git status --short
```

Expected: only `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml` appear as modified. Anything else under `src/`, `.frameworks/`, or `tasks/` (other than the bookkeeping artefacts the orchestrator owns: handoffs/, progress/, tasks/index.yaml) is scope drift — a High finding.

The documentation step will modify `tasks/index.yaml`, the progress index, and write a session file — those appear later in the pipeline, NOT in the generator's diff. Confirm those files are untouched at this point.

## Phase P — Pattern-Parity

Confirm the new completed.yaml entry matches the recent-entry shape established by sibling entries.

### P1 — Indentation and field-order parity

Read `.context/praxis/specs/completed.yaml` around the new entry and the previous-most-recent entry (likely `audit-route`).

Diff structurally:

- Both entries should use 2-space indentation under the top-level `-`.
- Field order should be: `name`, `path`, `status`, `completed`, `summary`.
- Both `status` values should use the same casing (`completed`).
- Both `completed` values should follow ISO-date format (YYYY-MM-DD).
- The `summary` field should use the folded-block `>-` style; summary content lines should be 4-space indented under the `summary:` key.

Any divergence is a finding (iterate). The audit-route precedent is the canonical pattern.

### P2 — Entry count and ordering

```bash
cd /data/projects/wp-component-editor/ && rg -c '^- name:' .context/praxis/specs/completed.yaml
```

Expected: previous count + 1.

Confirm the new entry is the LAST entry in the file (not inserted mid-list). Entries are loosely chronological by completion date; appending preserves the order.

### P3 — Summary fidelity

Read the new entry's `summary` value. Confirm it:

- Names all five phases (Phase 1 ESLint leak, Phase 2 scripts, Phase 3 Makefile, Phase 4 praxis demolition, Phase 5 MEMORY.md).
- Names the key numerical results (SKILL.md 644 → 313 lines, diagram 289 → 183, lessons 48 → 46).
- References the docker-layout-drift retrospective (5 deviations vs ~2 expected).
- Does not paraphrase the spec name (the literal string `manual-worktrees-and-parallel-mode-removal` should appear at the entry's `name` field, and the summary should be cohesive with the spec's scope).

Paraphrase weakens auditability against the spec's stated goals; if the generator deviated from the prompt's prescribed summary content, the deviation should appear in the handoff's Deviations section. If it does, accept (the prompt allowed adaptation). If it does not, flag as a Medium finding.

## Phase Po — Skipped

**What the deliverable is**: `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml` — project-local praxis-framework state files holding this project's spec inventory.

**Why project-bound is the correct framing**: These files are project-specific audit-trail content under `.context/praxis/`. They name this project's specs (`config-editor-v2`, `frameworks-and-routes`, `discovery-framework`, etc.) and reference this project's paths (`.context/praxis/specs/<name>`). Running a portability grep against them would surface dozens of expected hits for project-bound identifiers.

**What the standard grep would surface**: Project-bound spec names, project-bound paths, project-bound completed dates. All are this project's own audit trail, not portability leakage.

**Why running the phase anyway would be worse than skipping**: Flooding the findings list with project-bound identifiers that are the file's content by design.

**The exemption claim**: This task is exempt from the `three-layered-portability-discipline` lesson; project-local audit-trail YAML is not a portable deliverable.

## Phase Q — Qualitative Review

1. Run `git diff` to see the full diff of both files:

```bash
cd /data/projects/wp-component-editor/ && git diff .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml
```

2. Read both files end-to-end (not just the diff hunks). Confirm:
   - **Scope containment**: only the two files are touched (already checked in S3; re-flag if anything drifted).
   - **Internal coherence**: surviving entries in `active.yaml` (if any) are intact; surviving entries in `completed.yaml` are intact; the new entry sits at the end of `completed.yaml` cleanly.
   - **Trailing newline discipline**: both files end with a single trailing newline (standard text-file convention; no missing newline; no double-blank-line at EOF).
   - **YAML well-formedness**: no orphan keys, no mismatched indentation, no unterminated folded blocks.

3. If the generator's handoff records a Deviation (e.g., the `old_string` was adapted because active.yaml had been edited), verify the deviation's rationale is sound — the file's current state should make the adaptation necessary, and the recorded adaptation should match what's actually in the file now.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Po-skipped-with-rationale, Q) clean, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `templates/handoff/process-reflection.md`. Focus on tool-call friction (failed greps, working-directory prefix issues, line-number drift while comparing against audit-route). Do not describe what you checked — that belongs in the evaluator result handoff.

## Boundaries

- Do not modify source code, project files, or the YAML files you are evaluating.
- Do not run git commands that modify state. `git diff` / `git status` / `git log` are allowed.
- Do not summarize error output. Paste it verbatim if any.

## Output Format

Write the evaluator result to `handoffs/evaluator-result.md` following `templates/handoff/evaluator-result.md`.
