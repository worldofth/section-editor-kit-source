# Generator — far-final: Spec completion (active → completed)

You are a generator performing the closure bookkeeping for the `frameworks-and-routes` spec. Two surgical YAML edits: remove the spec's entry from `context/praxis/specs/active.yaml`, append a new entry to `context/praxis/specs/completed.yaml` matching the schema of the most-recent completed entries.

This is the final implementation task of the spec. All prior work has landed — `far-review-full` (this task's dependency) has passed, meaning the full-spec review recommended APPROVE and any review-fix remediation has applied. You do not re-audit the spec; you perform the index move.

## Working Directory

`/data/projects/wp-component-editor/`. The deliverables are the modified `context/praxis/specs/active.yaml` (entry removed) and `context/praxis/specs/completed.yaml` (entry appended).

## Context — Read at Runtime

Read these files at runtime before making edits:

1. **`context/praxis/specs/active.yaml`** — the active-specs index. Currently lists a single entry for `frameworks-and-routes`. Read the full file to confirm current state (other specs may have been added since task-creation time, though this is unlikely).

2. **`context/praxis/specs/completed.yaml`** — the completed-specs index. Read the full file to understand the schema variations across entries. The recent entries (`config-editor-v2`, `config-editor-fixes`) follow the modern shape: `name`, `path`, `status: completed`, `completed: YYYY-MM-DD`, `summary`. Older archive entries use a shorter shape (`name`, `path`) with an optional `summary`. Match the modern shape — the new entry is a newly-completed spec, not an archived one.

3. **`.claude/specs/frameworks-and-routes/spec.md`** — the spec itself. Read the opening sections (Problem Statement, Architecture Overview) to source the summary text. The summary in `active.yaml` is also a reference but is longer than the target shape — distil to 1–2 sentences capturing the architectural migration.

4. **`.claude/specs/frameworks-and-routes/reviews/full-spec-review.md`** — the full-spec review report produced by `far-review-full`. Read the Executive Summary and recommendation. Your summary text should align with how the review characterised the spec's outcome — not verbatim, but not contradicting.

### Sequencing pre-check

This task depends on `far-review-full` having passed. The orchestrator runs in dependency order, but confirm before proceeding:

- If `far-review-full`'s status in `.claude/specs/frameworks-and-routes/tasks/index.yaml` is not `passed`, halt and report the missing predecessor verdict in your handoff. Do not perform closure bookkeeping against an unresolved review.
- If `.claude/specs/frameworks-and-routes/reviews/full-spec-review.md` does not exist, halt and report. The review report is the authoritative signal that closure was approved.

Both halt cases are out-of-scope blockers — surface them; do not work around them.

## What to Change

### Edit 1 — Remove frameworks-and-routes from active.yaml

Find the `frameworks-and-routes` entry in `context/praxis/specs/active.yaml`. It currently looks approximately like:

```yaml
- name: frameworks-and-routes
  path: context/praxis/specs/frameworks-and-routes
  status: draft
  summary: Extract praxis from .claude/ into a portable frameworks/praxis/ tree with matching context/praxis/ for project-specific state, replace skill auto-discovery with lazy-loaded natural-language routes indexed by frameworks/README.md and routes.md, build a polished init route for bootstrapping context/praxis/ in new projects, and establish the structure to host multiple frameworks beside praxis.
```

Remove the entire entry — including the leading hyphen, all nested fields, and the trailing blank line that separates it from any adjacent entry (if one exists). If `frameworks-and-routes` is the only active spec (likely), removing it leaves an empty entries section under the file's comment block. That is correct — `active.yaml` can be empty of entries.

Preserve the file's header comment block verbatim. Do not reorder or edit any other entry that happens to exist.

### Edit 2 — Append frameworks-and-routes to completed.yaml

Append a new entry to the end of `context/praxis/specs/completed.yaml`. Match the shape of the most recent completed entries (`config-editor-v2`, `config-editor-fixes`). The new entry:

```yaml
- name: frameworks-and-routes
  path: context/praxis/specs/frameworks-and-routes
  status: completed
  completed: 2026-04-23
  summary: <one or two sentences capturing the architectural outcome>
```

**Field guidance**:

- `name`: `frameworks-and-routes` (matches the spec directory name).
- `path`: `context/praxis/specs/frameworks-and-routes` (the spec's folder lives in `context/praxis/specs/`; this follows the convention the two recent completed entries use, not the `.claude/specs/archive/` shape used by older archives).
- `status: completed`.
- `completed`: the date the spec closes. Use today's date — confirm via `date -I` or the equivalent to get the ISO date. Do not hardcode 2026-04-23 if you are running this task on a different date.
- `summary`: a one-to-two-sentence distillation. The active.yaml summary is authoritative scope but too long for the completed shape. Target shape: capture the architectural migration (three-tree split: `.claude/` harness, `frameworks/praxis/` portable framework, `context/praxis/` project state), the routing protocol (natural-language routes replacing slash-command auto-discovery, chained through CLAUDE.md → frameworks/README.md → routes.md), and the init bootstrap capability.

Example distilled summary (calibrate length against `config-editor-fixes` which is one sentence and `config-editor-v2` which is one sentence):

> Extract praxis into a portable `frameworks/praxis/` tree with matching `context/praxis/` for project state, replace skill auto-discovery with lazy-loaded natural-language routes indexed by `frameworks/README.md` and `routes.md`, and build a polished `init` route for bootstrapping context in new projects.

Write it in your own words — do not copy the example verbatim. The summary should read naturally alongside the adjacent entries.

**Placement and formatting**:

- Append at the end of the file (after the `config-editor-fixes` entry).
- Precede the new entry with exactly one blank line to match the separation pattern between adjacent entries.
- Do not modify any existing entry.
- Do not reorder entries (the file is chronological by completion, not alphabetical).
- Ensure the file ends with a newline character after the new entry (standard YAML/text convention).

## What NOT to Change

- Do not modify any file outside `context/praxis/specs/active.yaml` and `context/praxis/specs/completed.yaml`.
- Do not update `tasks/index.yaml` — the documentation agent handles task status closure.
- Do not write to `progress/` — the documentation agent handles session authoring.
- Do not commit — the orchestrator commits after all agents complete.
- Do not re-order or modify archive entries in `completed.yaml`. The historical shape of those entries is preserved.
- Do not edit `.claude/specs/frameworks-and-routes/spec.md` or `project-plan.md`. They remain as authored.

## Predecessor Output

`far-review-full` produced `.claude/specs/frameworks-and-routes/reviews/full-spec-review.md` (the closure review report) and a progress session entry in `.claude/specs/frameworks-and-routes/progress/`. Its verdict is APPROVE (otherwise this task would not run). The review's Executive Summary and Recommendation sections characterise what the spec accomplished — align your summary text with that characterisation.

The review may have deferred items to a follow-on spec. Those deferrals are documented in the closing session narrative. Do not reference deferrals in your `completed.yaml` summary — the summary reflects what the spec built, not what was carried forward. Post-spec follow-ons live in a successor spec's own active.yaml entry, not in this spec's closure record.

## Predecessor Handoff Runtime Read

If `far-review-full` ran through review-fix (iteration count > 1, meaning `REQUEST_CHANGES` was chosen first and remediation was applied), read the latest `.claude/specs/frameworks-and-routes/tasks/far-review-full/handoffs/review-fix-result.md` — the Assumption Validation Log may have been updated there. Your summary text should reflect the spec's final outcome, not an intermediate state, so the final review-fix handoff plus the review report together are authoritative.

## Stale-Path Discipline

After your edits, run a confirmatory grep:

```
cd /data/projects/wp-component-editor/ && rg "\.claude/specs/frameworks-and-routes" context/praxis/specs/active.yaml context/praxis/specs/completed.yaml
```

Expected: zero hits. The new `completed.yaml` entry's `path` field is `context/praxis/specs/frameworks-and-routes` (no `.claude/` prefix — this matches the convention used by `config-editor-v2` and `config-editor-fixes`).

Run a second confirmatory check that active.yaml no longer contains the spec:

```
rg "frameworks-and-routes" context/praxis/specs/active.yaml
```

Expected: zero hits. If hits remain, the entry was not fully removed.

## Output Format

Return your summary following the generator-result handoff format (see `frameworks/praxis/templates/handoff/generator-result.md`). Include:

1. **What was implemented** — two edits: the frameworks-and-routes entry removed from active.yaml; a new completed-shape entry appended to completed.yaml with today's date and a distilled summary.
2. **Files changed** — `context/praxis/specs/active.yaml` (modified, entry removed); `context/praxis/specs/completed.yaml` (modified, entry appended).
3. **Summary text** — cite the exact summary text you wrote so the evaluator and documentation agent can verify against the spec's architectural outcome.
4. **Deviations** — none expected; if your summary materially differs from the active.yaml source text beyond distillation (e.g., emphasises a different aspect), note that as a minor deviation with reasoning.
5. **Lessons applied** — no lessons are prescribed for this task; if you applied `acceptance-criteria` or `out-of-scope-validation` on your own initiative (e.g., you halted on the sequencing pre-check), name it.

After completing all edits, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `frameworks/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns, not on what you edited.

## Boundaries

- You do not run tests or validation. The evaluator handles assessment.
- You do not write progress entries or update task status. The documentation agent handles that.
- You do not commit. The orchestrator commits after all agents complete.
- You do not modify the spec's own files (`spec.md`, `project-plan.md`, `tasks/`, `progress/`, `reviews/`). Closure bookkeeping only modifies the two index files at `context/praxis/specs/`.
- You do not modify any entry in `active.yaml` or `completed.yaml` other than the two prescribed edits.
