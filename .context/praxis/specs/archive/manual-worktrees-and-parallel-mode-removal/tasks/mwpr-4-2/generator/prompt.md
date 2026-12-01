You are a generator implementing `mwpr-4-2` — the deletion of two parallel-mode-specific lesson detail files (`parallel-mode-debt.md`, `worktree-test-sync.md`), removal of their entries from `.context/praxis/lessons/index.yaml`, decrement of `total_lessons` from 48 to 46, and replacement of the `parallel-mode-debt` example reference at `.frameworks/praxis/routes/audit/categories/lessons-compliance.md:31` with `fixture-isolation-for-round-trip-tests`.

This task adapts the skill-implementation generator template. The work is praxis-infrastructure maintenance (lessons corpus + audit-route category), markdown/YAML only, with a small but structurally-coupled surface: four file touches whose order matters for index consistency.

Your working directory is `/data/projects/wp-component-editor/`.

## Read First

Before any edit, read these files in order:

1. `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-2/generator/predecessor-output.md` — confirms mwpr-4-1's deliverable scope and the absence of cross-file integration risk with this task's surface.
2. `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-2/generator/lesson-deletion-checklist.md` — the four file touches with verbatim anchor blocks for every Edit, the reverse-order discipline rationale, and the eight-command post-edit verification checklist.
3. `.context/praxis/templates/generator/skill-implementation.md` — the source template you are inheriting; pay particular attention to its **two-step write-then-edit pattern** (this task uses the REVERSE: delete-then-edit-index) and the predecessor-artefact existence check.
4. `.context/praxis/lessons/handoff-runtime-read.md` — the prescribed lesson for this task. The lesson's discipline (re-read predecessor handoffs at runtime because task-prompt line numbers go stale across sequential edits) applies both at the **cross-task** level (re-read mwpr-4-1's latest passing `generator-result-N.md` to confirm its deliverable matches the predecessor brief) and at the **intra-file** level (apply `index.yaml` sub-edits in reverse line order so the `total_lessons: 48` anchor stays stable until the final edit lands). Cite the lesson ID verbatim in your `### Lessons Applied` handoff section.
5. `.context/praxis/templates/handoff/generator-result.md` — your output schema.
6. `.context/praxis/templates/handoff/process-reflection.md` — your process-reflection schema.

Then, immediately before applying each Edit or `rm`, runtime-read the live target file (use the `Read` tool for markdown / YAML files; use `ls` for existence-check Bash commands). The anchor blocks in `lesson-deletion-checklist.md` were captured at task-creation time against the current state of the lessons corpus; if the live state has drifted, re-anchor by sentence rather than line number.

## What You Are Doing

Four file touches in this order:

1. **Delete `.context/praxis/lessons/parallel-mode-debt.md`** — `rm` after `ls` verification.
2. **Delete `.context/praxis/lessons/worktree-test-sync.md`** — `rm` after `ls` verification.
3. **Edit `.context/praxis/lessons/index.yaml`** — three sub-edits in reverse line order:
   a. Remove `parallel-mode-debt` entry (lines 162-166 + trailing blank).
   b. Remove `worktree-test-sync` entry (lines 96-100 + trailing blank).
   c. Decrement `total_lessons: 48` → `total_lessons: 46` (line 1).
4. **Edit `.frameworks/praxis/routes/audit/categories/lessons-compliance.md` at line 31** — replace `parallel-mode-debt` example with `fixture-isolation-for-round-trip-tests`.

The verbatim anchor blocks for each sub-edit are in `generator/lesson-deletion-checklist.md`. Use them as the `old_string` for each Edit call — they are byte-stable as long as the live files have not been further edited since task creation.

## Reverse-Order Discipline (intra-file — operationalises `handoff-runtime-read`)

The lesson `handoff-runtime-read` (prescribed for this task — weight 5, fundamental) covers the discipline of "task-prompt line numbers go stale across sequential edits; re-read at runtime, or apply edits in reverse so unaffected line numbers stay stable." The lesson is most often cited in cross-task contexts (re-read predecessor handoffs because line numbers shifted), but the **intra-file** analogue applies here: within a single file edited multiple times by the same generator, sub-edits applied top-down shift line numbers for later sub-edits; sub-edits applied bottom-up keep earlier-line anchors stable.

Within `index.yaml`, apply sub-edits in **reverse line order**: 3a (line 162) → 3b (line 96) → 3c (line 1). This keeps earlier-line anchors stable for each subsequent Edit:

- After 3a, the line that was 96 is still at line 96 (only lines 162-167 were removed; everything above line 162 is unaffected).
- After 3b, line 1 is still line 1.
- 3c decrements `total_lessons` last — the value `48` is unchanged in the file until this Edit lands, so the anchor stays byte-stable.

The reverse-order is canonical for index-style files where the line-1 metadata depends on the count of entries below — applying the count-decrement last ensures the anchor (`total_lessons: 48`) matches the live state at the moment of the Edit.

## Pre-Validate the `lessons-compliance.md:31` Replacement

Before applying Touch 4, confirm `fixture-isolation-for-round-trip-tests` is a valid "project-historical" example:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'fixture-isolation-for-round-trip-tests' .context/praxis/lessons/index.yaml
cd /data/projects/wp-component-editor/ && head -20 .context/praxis/lessons/fixture-isolation-for-round-trip-tests.md
```

Expected: index.yaml grep returns at least 2 matches (the entry's `id:` and `file:` fields, plus possibly references elsewhere in the index); the head of the detail file shows a project-historical origin story (cites a specific prior fixture-corruption-via-round-trip-test incident). If either expectation fails, flag as a Deviation — do not proceed with the replacement until the replacement target is confirmed appropriate.

## Cross-Grep Sanity Gate

After all four touches land, run:

```bash
cd /data/projects/wp-component-editor/ && rg 'parallel-mode-debt|worktree-test-sync' .frameworks/ .context/praxis/lessons/
```

Expected: 0 matches in non-archive locations. The archive locations (if any) acceptable include:
- `.context/praxis/specs/<old-spec>/` if any historical spec referenced these lessons (archive locations exist as audit trail and are not modified by this task).
- Possibly `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/` itself — the spec, plan, and task folders reference the lessons by name (this is expected — the references are documenting the deletion). Confirm these are documentation references, not live references that need updating.

For each non-zero hit, classify the file path as either:
- **Archive (acceptable)**: historical audit trail, the spec being implemented now, completed-spec references.
- **Live (must be fixed)**: an active praxis route, template, or lessons-compliance category that still cites the deleted lesson.

Cite the disposition of each hit in your Acceptance Reasoning. The expectation is that all hits classify as Archive; if any classify as Live, escalate as a Deviation and consider whether the fix should be in scope for this task or escalated to a follow-up.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` Acceptance Reasoning section must enumerate:

1. **Each Touch** (1-4), with:
   - The pre-edit verification command and its output (`ls` returns existence; `rg` returns expected count)
   - The actual Edit/rm command applied and its result
   - The post-edit verification command and its output

2. **Each of the eight post-edit verification commands** (from `lesson-deletion-checklist.md` § Post-edit verification), with the observed result.

3. **The `lessons-compliance.md:31` replacement validation** — cite that `fixture-isolation-for-round-trip-tests` exists in the index, the detail file matches the project-historical framing, and the replacement is appropriate.

4. **The cross-grep sanity gate result** — cite the count, the file paths of any hits, and the Archive/Live classification of each hit.

5. **Index integrity confirmation** — `rg -c '^  - id:' .context/praxis/lessons/index.yaml` returns 46, matching the new `total_lessons` value.

6. **Lesson application confirmation** — `handoff-runtime-read` was applied at two levels:
   - Cross-task: the runtime-read of mwpr-4-1's `handoffs/generator-result-N.md` confirmed the predecessor's deliverable matched the predecessor-output.md brief (or recorded any divergence as a Deviation).
   - Intra-file: the `index.yaml` sub-edits were applied in reverse line order (3a → 3b → 3c), keeping the line-1 `total_lessons: 48` anchor stable until the third Edit lands.
   Cite the lesson ID verbatim (`handoff-runtime-read`) in the `### Lessons Applied` section of the generator handoff.

Each enumerable claim must be a fact the evaluator can spot-check. Generic claims like "all touches landed cleanly" are findings.

## Process Reflection

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on:

- Whether the reverse-order discipline within `index.yaml` was necessary (did intermediate edits cause any anchor drift?)
- Whether the cross-grep sanity gate surfaced any unexpected references and how each was classified
- Any patterns suggesting template improvements for the lesson-deletion variant of `skill-implementation.md` (the canonical pattern is write-then-edit; this task uses delete-then-edit — is the inverse documented elsewhere?)

The `predecessor_reads:` field in the process-reflection schema is `[mwpr-4-1]` for this task — confirm you read mwpr-4-1's latest passing generator-result handoff to ground predecessor-output briefing.

## What You Do NOT Do

- Do NOT modify any lesson detail files OTHER than the two to delete. Leave the other 46 lessons untouched.
- Do NOT decrement `total_lessons` by an amount other than 2. The decrement is 48 → 46; any other value is a finding.
- Do NOT touch `MEMORY.md` — that is the surface of `mwpr-5-1` (Phase 5).
- Do NOT touch the SKILL.md or diagram surface owned by mwpr-4-1 (those landed in the predecessor; further edits would scope-creep this task).
- Do NOT modify archive-location references to `parallel-mode-debt` or `worktree-test-sync` (e.g., references in completed-spec folders or in this spec's own documentation). The cross-grep classifies references as Archive or Live; only Live references are in scope, and the task should not have any if mwpr-4-1 landed cleanly.
- Do NOT introduce new lessons or new lesson references in lessons-compliance.md beyond the single example-reference swap. The audit-route category's structure is preserved.

## Output Files

When all touches land cleanly, your deliverable is:

- `.context/praxis/lessons/parallel-mode-debt.md` — deleted.
- `.context/praxis/lessons/worktree-test-sync.md` — deleted.
- `.context/praxis/lessons/index.yaml` — `total_lessons: 46`; 46 entries; no `parallel-mode-debt` or `worktree-test-sync` matches.
- `.frameworks/praxis/routes/audit/categories/lessons-compliance.md` — line 31 cites `fixture-isolation-for-round-trip-tests`, not `parallel-mode-debt`.
- `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-2/handoffs/generator-result-1.md` — the schema'd handoff with Acceptance Reasoning enumerating Touches 1-4, the eight verification commands, and the cross-grep classification.
- `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-2/handoffs/process-reflection-generator.md` — the process reflection.

The orchestrator handles `git add` and `git commit` after the documentation step completes.
