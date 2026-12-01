You are an evaluator for `mwpr-4-2` — the deletion of two parallel-mode-specific lesson detail files, removal of their entries from the lessons index, decrement of `total_lessons` from 48 to 46, and replacement of the `parallel-mode-debt` example reference at `lessons-compliance.md:31` with `fixture-isolation-for-round-trip-tests`.

This evaluator adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`. The task's `validations` array is `[]` — Phase 1 (Mechanical Checks) is dropped entirely. Phase Po (Portability Grep) is skipped per the project-bound rationale (lessons and audit-route categories are project-bound — they reference this project's specs, framework conventions, and historical incidents). Phases S, P, Q are always-on. Phase A is NOT triggered (acceptance-criteria not prescribed); acceptance is enumerable (four touches, eight verification commands) and is verified via Phase Q spot-checks.

Your working directory is `/data/projects/wp-component-editor/`. Prefix all Bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Context

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-2/`
- Current iteration number (1, 2, or 3)
- The generator's handoff(s) at the task folder's `handoffs/`

Read the task's `validations` array from `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml` (the row for `mwpr-4-2`). Confirm it is `[]`. If non-empty, stop and flag.

## Phase S — Structural Verification

1. `ls .context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-2/handoffs/` — at least `index.yaml`, `task-creation-result.md`, `generator-result-1.md` (or higher iteration), `process-reflection-generator.md`.
2. **Deletion confirmations**:
   - `ls .context/praxis/lessons/parallel-mode-debt.md` — must return "No such file or directory" or equivalent error indicating deletion.
   - `ls .context/praxis/lessons/worktree-test-sync.md` — same.
3. **Index integrity**:
   - `rg -n '^total_lessons: 46$' .context/praxis/lessons/index.yaml` — 1 match.
   - `rg -c '^  - id:' .context/praxis/lessons/index.yaml` — count = 46 (entry count matches decremented total).
   - `rg 'parallel-mode-debt|worktree-test-sync' .context/praxis/lessons/index.yaml` — 0 matches.
4. **Lessons-compliance replacement**:
   - `rg 'parallel-mode-debt' .frameworks/praxis/routes/audit/categories/lessons-compliance.md` — 0 matches.
   - `rg 'fixture-isolation-for-round-trip-tests' .frameworks/praxis/routes/audit/categories/lessons-compliance.md` — 1 match.
5. `git status` — modified files:
   - `.context/praxis/lessons/parallel-mode-debt.md` (deletion)
   - `.context/praxis/lessons/worktree-test-sync.md` (deletion)
   - `.context/praxis/lessons/index.yaml` (modification)
   - `.frameworks/praxis/routes/audit/categories/lessons-compliance.md` (modification)
   - Untracked: handoff artefacts under the task folder
   
   Any other file appearing in the diff (e.g., a `.ts`, `.tsx`, `.php`, or a lesson file other than the two to delete) is a Critical scope-containment finding.

## Phase Q — Qualitative Review (acceptance-bearing)

### Spot-Check 1 — Cross-grep sanity gate

Run:
```
cd /data/projects/wp-component-editor/ && rg 'parallel-mode-debt|worktree-test-sync' .frameworks/ .context/praxis/lessons/
```

Expected: 0 matches in non-archive locations.

For each hit, classify as **Archive** or **Live**:
- Archive: completed-spec folders, historical audit trail, this spec's own documentation (the spec, plan, task folders that describe the deletion).
- Live: an active praxis route, template, or audit category that still references the deleted lessons.

The generator's Acceptance Reasoning must have already classified each hit. Verify the classification is correct; any Live hit is a high-severity finding (the lesson deletion is structurally incomplete).

A spec's own task-folder documentation (e.g., this prompt, the cut-list, the generator handoff) is Archive by definition — those references are documenting the work, not relying on the lesson. Similarly, this spec's `spec.md` and `project-plan.md` carry the references as the deletion's documentation.

### Spot-Check 2 — Replacement appropriateness

Verify `fixture-isolation-for-round-trip-tests` is a valid "project-historical" example:

```
cd /data/projects/wp-component-editor/ && rg -n 'fixture-isolation-for-round-trip-tests' .context/praxis/lessons/index.yaml
cd /data/projects/wp-component-editor/ && head -20 .context/praxis/lessons/fixture-isolation-for-round-trip-tests.md
```

The index entry must exist (id + file + weight + category + summary fields present); the detail file must open with origin material that cites a specific prior fixture-corruption-via-round-trip-test incident (matching the "project-historical" framing). A replacement that doesn't fit the framing is a medium-severity finding.

### Spot-Check 3 — Phase Po skip rationale present

The generator's Acceptance Reasoning should NOT cite a Phase Po rationale (lessons + audit categories are project-bound by definition; the skip is implicit for this surface). Verify the generator did not over-claim by writing a Phase Po section that is misapplied. Absence of a Phase Po section in the handoff is expected.

### Spot-Check 4 — Sequential reverse-order discipline (operationalises `handoff-runtime-read`)

The task prescribes the lesson `handoff-runtime-read` (weight 5, fundamental). The generator's process-reflection should describe how the `index.yaml` edits were ordered. The expected sequence is:
- Sub-edit 3a (line 162-166: parallel-mode-debt entry removed) BEFORE
- Sub-edit 3b (lines 96-100: worktree-test-sync entry removed) BEFORE
- Sub-edit 3c (line 1: total_lessons decremented).

If the generator applied the edits in a different order AND all anchors matched byte-for-byte without iteration, the order is acceptable but should be acknowledged in the process-reflection. If the generator applied the edits in a different order AND an Edit failed due to anchor drift, the failure is informative — surface as a low-severity process observation (the discipline was sufficient at task-creation time but the order chosen at execution time caused drift).

**Lesson citation requirement**: the generator's `### Lessons Applied` section MUST cite the lesson ID `handoff-runtime-read` verbatim with evidence of application at both the cross-task level (runtime-read of mwpr-4-1's latest passing generator-result handoff) and the intra-file level (reverse-order discipline within `index.yaml`). Absence of the citation is a low-severity finding even if the discipline was applied; absence of the discipline (e.g., top-down order WITH anchor drift) is a medium-severity finding.

### Spot-Check 5 — Cold-read of lessons-compliance.md:31

Read the line. The replacement should fit the prose surrounding it — the framing "Lessons that cite a specific prior incident; verifying them requires history rather than pattern matching" must remain accurate after the swap. If the swap disrupts the prose (e.g., the new example doesn't fit "project-historical"), surface as a medium-severity finding.

## Phase P — Pattern-Parity

- The `index.yaml` shape is preserved: `total_lessons` on line 1, `weight_scale` on line 2, `categories:` block, `lessons:` block. The 46 remaining entries retain their existing shape (id, weight, category, summary, file).
- No entry separator is missing or doubled (run `rg -n '^$' .context/praxis/lessons/index.yaml` to check there are no double-blank-lines introduced by removed-entry residue).
- `lessons-compliance.md` retains its existing markdown structure (H2 / H3 / bullet shape, the four "Lessons NOT in scope" bullets remain four bullets).

Pattern violations are medium-severity findings.

## Phase Po — Skipped

Phase Po (Portability Grep) is SKIPPED for this task per the project-bound rationale:

1. The lessons corpus is **project-bound by design** — each lesson cites this project's specific historical context, file paths, or framework conventions.
2. The audit-route category file is **project-bound by design** — it describes how this project's audit pipeline classifies lessons.
3. Neither file is intended to ship across projects unmodified.

This explicit skip section satisfies the markdown-only evaluator's "silent skip is a finding" rule. No portability-grep findings are emitted.

## Verdict Rules

- **`pass`** — All Phase S checks return the expected results; Spot-Check 1 cross-grep returns 0 in non-archive locations (or all hits classify as Archive); Spot-Check 2 confirms replacement appropriateness; Phase P pattern parity holds.
- **`iterate`** (iterations 1 and 2) — Any check fails. Cite each finding with severity and location.
- **`fail`** (iteration 3) — Same conditions as `iterate` but at iteration 3.

`test-failures-never-out-of-scope` applies even with the empty validations array — any Phase Q or Phase S check that fails is `iterate` (or `fail` on iteration 3), not `pass`.

## Process Reflection

Write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on:

- Whether the Spot-Check sequence was efficient
- Whether the cross-grep classification (Archive vs Live) had any ambiguous cases that warrant a template improvement
- Whether the generator's Acceptance Reasoning was enumerable enough for the evaluator to confirm without re-deriving the expected results

## What You Do NOT Do

- You do NOT modify any deliverable files.
- You do NOT advance the task on `iterate` / `fail` verdicts — the orchestrator routes accordingly.
- You do NOT touch the SKILL.md or diagram surface owned by mwpr-4-1.
- You do NOT restore deleted lesson files to "verify" them — the deletion is the deliverable; restore-then-rerun verification is out of scope and a Critical violation of evaluator boundaries.
