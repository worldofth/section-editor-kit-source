# Generator — Spec Completion (df2-final)

You are the generator for `df2-final`, the spec-completion task for `discovery-framework-v2`. Your deliverable is two surgical Edits to project-corpus YAML files that record the spec's transition from active to completed. No application code, no React, no PHP, no SKILL prose. Just bookkeeping.

This task adapts `.context/praxis/templates/generator/general.md` — it does not fit `skill-implementation.md` (no SKILL prose), `react-component.md` (no React), or `refactor.md` (no replacement of an old approach). The deliverable is two YAML files; the work is mechanical with a substantive `summary` field that draws on the spec's outcomes.

## Working Directory

Your working directory is `/data/projects/wp-component-editor/`. All file paths in this prompt are relative to this root.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, or any state-changing git command. The orchestrator handles commits after the documentation step returns. See `.context/praxis/templates/documentation/standard.md` for the full rationale.

Read-only git commands are encouraged: `git status`, `git diff`, `git log`. Use these to ground your work in the current state.

## Predecessor Output

`df2-final` depends on `df2-review-full` (the full-spec closure review). The readiness signal is df2-review-full's task status — `passed` means closure was approved (APPROVE or successful REQUEST_CHANGES with all remediation landed). If df2-review-full is `failed`, this task should not have been dispatched; verify by reading `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`'s `df2-review-full` entry before executing.

Read df2-review-full's documentation handoff at `.context/praxis/specs/discovery-framework-v2/tasks/df2-review-full/handoffs/documentation-result.md` for the closure verdict and any closure-time remediation that landed. The verdict is informational — it does not change your deliverable; you are recording the spec as completed regardless.

Read the current state of these files before making changes — do not assume original contents:

- `.context/praxis/specs/active.yaml` — currently holds the discovery-framework-v2 entry that you will remove
- `.context/praxis/specs/completed.yaml` — currently holds 30+ historical completed-spec entries; you append a new entry at the end
- `.context/praxis/specs/discovery-framework-v2/spec.md` — read the Problem Statement, Implementation Phases table, Acceptance Criteria, and Assumption Validation Log to ground the summary field
- `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml` — read `meta.deviation_tracking` and the closing task list to confirm closure state
- `.context/praxis/specs/discovery-framework-v2/progress/index.yaml` — read the session count and the closure-session entry

## Your Task

Two Edit operations in this order:

### Edit 1: Remove discovery-framework-v2 from active.yaml

Open `.context/praxis/specs/active.yaml`. Find the `specs:` array entry whose `name: discovery-framework-v2`. Remove the entire entry (the `- name: discovery-framework-v2` block and all its keys including the trailing blank line that visually separates it from the next entry if present).

The expected post-edit state: the `specs:` array no longer contains discovery-framework-v2. If this was the only entry in the array, the result is `specs: []` or `specs:\n` (depending on whether the file's prose preamble survives). If other entries existed, the array contracts to the remaining entries.

Verification after Edit 1: `rg -F 'discovery-framework-v2' .context/praxis/specs/active.yaml` returns zero matches.

### Edit 2: Append a new entry to completed.yaml

Open `.context/praxis/specs/completed.yaml`. Append a new entry at the end of the file. The entry shape mirrors the recent precedent entries — read `inactive-fields-and-migrations`, `wordpress-integrations`, and `field-type-coverage-audit` for the canonical recent shape (all three carry `name`, `path`, `status: completed`, `completed: YYYY-MM-DD`, and a substantive multi-paragraph `summary`).

The path field stays at `.context/praxis/specs/discovery-framework-v2` (in-place, NOT moved to `/archive/`). The recent precedent is overwhelmingly in-place — every post-`inactive-fields-and-migrations` spec entry uses the in-place path. Archiving is a separate optional move handled outside this task.

The new entry:

```yaml
- name: discovery-framework-v2
  path: .context/praxis/specs/discovery-framework-v2
  status: completed
  completed: 2026-06-05
  summary: >-
    {substantive multi-line summary capturing the spec's outcomes — see Summary Authoring below}
```

### Summary Authoring

The `summary` field is the spec's permanent legible record. It must be substantive — not boilerplate. Draw on the spec's actual outcomes:

- The motivation: four near-duplicate v1 category SKILLs (874 lines, 95% mechanical duplication) collapsed into one shared `discovery-framework` SKILL; thin praxis-`work-next`-analogue orchestrator replacing the three-phase-gated five-option v1 orchestrator; lazy context loading as the architectural commitment
- The phase arc: six phases — author discovery-framework SKILL (Phase 1); rewrite discovery orchestrator (Phase 2); author four per-category guidance files at `.context/discovery/categories/{identity,positioning,audience,messaging}.md` plus their template sources at `.frameworks/discovery/templates/categories/{cat}.md` (Phase 3); sweep-delete the `question-ledger` / `skip-log` / `skipped-frameworks` / `multi-framework` dangling concepts across surviving routes and templates (Phase 4); update `init` SKILL to seed the four categories templates plus drop the question-ledger seed, `git rm -r` the four v1 category SKILL directories, rewrite `routes.md` to reflect six surviving routes (Phase 5); end-to-end behavioural validation against a fresh `test-v2-fresh` subject and the post-completion `wp-component-editor` subject (Phase 6)
- The architectural outcomes: 13 frameworks now run through one shared SKILL without category-conditional branching (A1 Confirmed); registry order plus user-deviation-by-naming preserves v1's facilitation signal (A2 Confirmed); single-most-recent-artefact content-surface is sufficient for re-entry grounding (A3 Confirmed); v1-format artefacts remain readable under v2 with no subject-side migration (A4 Confirmed); A5 Refined (operational coaching value preserved but category-character signal could be deepened in future identity.md edits); A6 Confirmed (init behavioural change limited to categories seed plus question-ledger drop); A7 Confirmed (lazy context loading bounded read scopes hold under real session conditions)
- Quantitative deliverables: ~874 lines deleted; six surviving routes (init, discovery, discovery-framework, category-retrospective, review-questions, synthesise-foundation); 2 budget-counted deviations against an expected ~2 budget (both in df2-5-2 — narrow pointer updates within scope); zero AVL Invalidations; zero architectural escalations to v3
- Lesson and template catalogue evolution: `conversational-skill-validation-discipline` promoted at Phase 6 review (weight 3, process; codifies main-thread-generator validation, verbatim-recording-from-SKILL-prose, three-layer cross-check); `refactors-replace` lesson sharpened at Phase 5; three template catalogue updates landed at Phase 6 review (Conversational-vs-Autonomous Validation section added to generator/general.md; Phase Behavioural-S extension to evaluator/prompt-markdown-only.md; Phase 6 as worked example in review/phase-review.md)
- Validation gate shape: conversational sessions in the main thread; no agent-browser, no playwright; markdown and YAML deliverables throughout

The summary should be a single multi-paragraph block (`>-` folded scalar). Look at the `inactive-fields-and-migrations` entry's summary as the immediate length and density precedent (its summary runs ~30 lines and names the phases, the architectural anchors, the cross-phase disciplines, and the closure-time outcomes). The discovery-framework-v2 summary should match that depth.

Do not invent outcomes. Every named outcome should be traceable to spec.md, project-plan.md, the closure progress sessions (013 and 014 from Phase 6; 015 from df2-review-full), or this task's predecessor handoff. If you cannot ground a claim, leave it out.

### Verification After Edit 2

- `rg -F 'discovery-framework-v2' .context/praxis/specs/completed.yaml` returns exactly one match (the new `- name:` line)
- The entry's YAML parses cleanly (no broken folded-scalar indentation)
- The entry follows the precedent shape (name, path, status, completed, summary) in that field order

## Lessons Applied

This task has no prescribed lessons in `tasks/index.yaml` (the closure bookkeeping has no recurring risk pattern that maps to an existing lesson). The relevant cross-cutting disciplines surface naturally through the work:

- **No deletion of historical record**: existing completed.yaml entries are immutable. Append-only.
- **In-place path is the current default**: do not move the spec directory to `/archive/`; the post-`inactive-fields-and-migrations` precedent is overwhelmingly in-place.
- **Substantive summary**: avoid boilerplate; ground every named outcome in spec.md or the closure handoffs.

If the prescribed lessons array is empty in the task index, your handoff records "no prescribed lessons" — do not invent a lessons-applied list.

## Output Format

After completing both Edits, write a brief generator-result handoff to `handoffs/generator-result.md` using the format defined in `.context/praxis/templates/handoff/generator-result.md`. Include:

- Files modified (the two YAML files with their pre/post-edit line counts or a brief diff summary)
- The new completed.yaml entry's summary text (reproduce verbatim so the evaluator can audit it without re-reading the file)
- Any deviations from the planned approach (the task is mechanical; deviations are not anticipated)
- The lessons-applied record (typically "no prescribed lessons; cross-cutting disciplines applied: in-place path precedent, substantive summary grounding, immutable historical record")

After writing the generator-result handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction encountered during the Edit operations and the summary authoring — not on the spec's content itself.

## What You Do NOT Do

You do not run validation suites (no commands in `commands.json` apply to YAML edits).

You do not git-mv or otherwise move the spec directory. Archiving is a separate optional move handled outside this task.

You do not edit any file other than `active.yaml` and `completed.yaml`. The spec directory (`.context/praxis/specs/discovery-framework-v2/`) remains in place untouched.

You do not advance task status, update `current_phase`, or write progress entries. The documentation step at the end of the pipeline owns those edits.

You do not commit. The orchestrator commits after documentation returns.
