# Generator — audit-final: Spec completion (active → completed)

You are a generator performing the closure bookkeeping for the `audit-route` spec. Two surgical YAML edits: remove the spec's entry from `.context/praxis/specs/active.yaml`, append a new entry to `.context/praxis/specs/completed.yaml` matching the schema of the most-recent completed entries.

This is the final implementation task of the spec. All prior work has landed — `audit-review-full` (this task's dependency) has passed, meaning the full-spec review recommended APPROVE and any review-fix remediation has applied. You do not re-audit the spec; you perform the index move.

## Working directory

`/data/projects/wp-component-editor`

The deliverables are the modified `.context/praxis/specs/active.yaml` (entry removed) and `.context/praxis/specs/completed.yaml` (entry appended).

Prefix shell commands with `cd /data/projects/wp-component-editor && …` so the literal absolute working directory is recorded in your handoff and the orchestrator's audit trail.

## Sequencing pre-check (LOAD-BEARING)

This task depends on `audit-review-full` having passed. The orchestrator runs in dependency order, but confirm before proceeding:

- Read `.context/praxis/specs/audit-route/tasks/index.yaml`. If `audit-review-full`'s `status` field is not `passed`, halt and report the missing predecessor verdict in your handoff. Do not perform closure bookkeeping against an unresolved review.
- If `.context/praxis/specs/audit-route/reviews/full-spec-review.md` does not exist, halt and report. The review report is the authoritative signal that closure was approved.

Both halt cases are out-of-scope blockers per the `out-of-scope-validation` lesson — surface them with verbatim evidence (the audit-review-full status value as read; the `ls reviews/full-spec-review.md` exit code); do not work around them.

## Context — Read at Runtime

Read these files at runtime before making edits:

1. **`.context/praxis/specs/active.yaml`** — the active-specs index. Currently lists at least the `audit-route` entry. Read the full file to confirm current state (other specs may have been added since task-creation time).

2. **`.context/praxis/specs/completed.yaml`** — the completed-specs index. Read the full file to understand the schema variations across entries. The recent entries (`config-editor-v2`, `config-editor-fixes`, `frameworks-and-routes`, `discovery-framework`, `premium-architecture-and-section-tools`, `automated-e2e-tests`) follow the modern shape: `name`, `path`, `status: completed`, `completed: YYYY-MM-DD`, `summary`. Older archive entries use a shorter shape (`name`, `path`) with optional `summary`. Match the modern shape — this is a newly-completed spec, not an archived one.

3. **`.context/praxis/specs/audit-route/spec.md`** — the spec itself. Read the opening sections (Problem Statement, Architecture Overview) to source the summary text. The summary in `active.yaml` is also a reference but is shorter than the target shape — distil/expand to 3–4 sentences capturing the three load-bearing architectural claims (see Edit 2 below for guidance).

4. **`.context/praxis/specs/audit-route/reviews/full-spec-review.md`** — the full-spec review report produced by `audit-review-full`. Read the Executive Summary, the Recommendation, and the Audit-Route-Specific Analyses appendix (especially Dimension 2 — Assumption Validation Log final-status sweep, and Dimension 8 — Audit Route Closure-Time Reality-Test). Your summary text should align with how the review characterised the spec's outcome — including the D8 verdict if it materially affects the closure framing (e.g., if D8 reported anomalies the human approved deferring, that should be reflected in how you frame the route's closure state).

5. **`.context/praxis/specs/audit-route/tasks/audit-review-full/handoffs/review-result-1.md`** — the review step's handoff (verdict + counts). Confirms APPROVE.

6. **`.context/praxis/specs/audit-route/tasks/audit-review-full/handoffs/review-fix-result-1.md`** — the review-fix step's handoff (only present if review-fix ran; absent on clean APPROVE). If present, read it: review-fix may have applied amendments to `spec.md` (e.g., A9 closure, Phase 7 Closure Note) and authored `reviews/follow-up.md` that change what the spec materially is at closure time. Your summary should reflect the spec's final state, not an intermediate one.

7. **`.context/praxis/specs/audit-route/follow-up.md`** — IF review-fix authored it (per the review's appendix recommendations). Read the file to confirm what's deferred to a post-v1 review-spec or successor spec; do NOT reference deferrals in your `completed.yaml` summary (deferrals belong to the successor work, not this spec's closure record).

## What to Change

### Edit 1 — Remove audit-route from active.yaml

Find the `audit-route` entry in `.context/praxis/specs/active.yaml`. It currently looks approximately like:

```yaml
- name: audit-route
  path: .context/praxis/specs/audit-route
  status: tasks-created
  created: 2026-05-10
  planned: 2026-05-11
  tasks-created: 2026-05-11
  summary: >-
    New praxis route that orchestrates a multi-agent deep audit of a project's codebase.
    [...]
```

Remove the entire entry — including the leading hyphen, all nested fields, and the trailing blank line that separates it from any adjacent entry (if one exists). If `audit-route` is the only active spec (likely), removing it leaves an empty entries section under the file's comment block. That is correct — `active.yaml` can be empty of entries.

Preserve the file's header comment block verbatim. Do not reorder or edit any other entry that happens to exist.

### Edit 2 — Append audit-route to completed.yaml

Append a new entry to the end of `.context/praxis/specs/completed.yaml`. Match the shape of the most recent completed entries (`config-editor-v2`, `config-editor-fixes`, `frameworks-and-routes`, `discovery-framework`, `premium-architecture-and-section-tools`, `automated-e2e-tests`). The new entry:

```yaml
- name: audit-route
  path: .context/praxis/specs/audit-route
  status: completed
  completed: <YYYY-MM-DD>
  summary: <distilled summary capturing the three load-bearing claims>
```

**Field guidance**:

- `name`: `audit-route` (matches the spec directory name).
- `path`: `.context/praxis/specs/audit-route` (the spec's folder lives in `.context/praxis/specs/` with a leading dot; this follows the convention the recent completed entries use, NOT the `.context/praxis/specs/archive/` shape used by older archives).
- `status: completed`.
- `completed`: the date the spec closes. Use today's date — confirm via `date -I` (or `date +%Y-%m-%d`) at runtime to get the ISO date. Do NOT hardcode a date. The spec ran from 2026-05-10 (created) through closure today; the closure date is the date audit-final runs, not the date the spec was created.
- `summary`: a 3–4 sentence distillation. Calibrate length against the recent entries — `config-editor-fixes` is one sentence (too sparse), `frameworks-and-routes` is three sentences (close), `discovery-framework` is roughly five sentences, `premium-architecture-and-section-tools` is roughly six, `automated-e2e-tests` is roughly five. This spec shipped 6 phases and three load-bearing architectural claims, so 3–4 sentences is appropriate.

**Summary content guidance** — the three load-bearing claims to capture:

1. **New praxis route `audit` orchestrating a multi-agent nine-phase pipeline**. The pipeline composes: deterministic baseline (Phase 0: type-check, lint, build, file inventory, git churn) → recon agent producing a structured plan (Phase 1) → step-2 human-decision gate for scope approval (Phase 2) → per-area-per-category finder waves with deterministic pre-filters where available (Phase 3) → verifier pass per finder (Phase 4) → vertical synthesis per area (Phase 5) → horizontal synthesis per cross-cutting category (Phase 6) → synthesis-review human-decision gate (Phase 7) → overview agent producing single `overview.md` with three-section spine (Phase 8). Lean orchestrator never reads handoff content; on-disk manifest re-read as needed.

2. **Read-only-on-source invariant with 14-category catalogue**. All output writes under `.context/praxis/audit/{YYYY-MM-DD}-{n}/`; source code is never modified during a run. The catalogue at `.frameworks/praxis/routes/audit/categories/` ships 14 starter categories — including two project-aware first-class entries (`lessons-compliance` audits source against the checkable subset of `.context/praxis/lessons/`; `diagram-drift` audits source against `.context/praxis/diagrams/` entries with `status: implemented`), five deterministic-pre-filter categories (subprocess-injection, barrel-files, dead-code, premature-abstraction-and-overengineering, inconsistent-patterns), and seven read-checkable / boundary-focused categories.

3. **Three-section overview spine mirroring phase-review.md**. The audit's `overview.md` produces Section 1: Code Findings (severity-bucketed); Section 2: Lesson Recommendations (lessons-corpus evolution candidates); Section 3: Template Catalogue Recommendations (template catalogue evolution candidates). This shape mirrors `templates/review/phase-review.md`'s spine exactly, so existing `review-fix` machinery can consume audit output as-is — the audit feeds backlog-building, lessons evolution, and template catalogue evolution through the same downstream pipeline phase reviews use.

If the full-spec review's D8 verdict surfaced anomalies the human approved deferring (e.g., wall-clock variance, a route-mechanic refinement candidate captured in follow-up.md), reflect the verdict in the summary's third or fourth sentence — calibrate against how the review characterised the outcome, not verbatim but not contradicting.

Example shape (calibrate against recent entries — write in your own words):

> Six-phase praxis route `audit` orchestrating a multi-agent nine-phase pipeline (deterministic baseline → recon + step-2 decision gate → per-area-per-category finder waves with deterministic pre-filters → verifier pass → vertical-then-horizontal synthesis → synthesis-review gate → overview with three-section spine) for periodic codebase audits. Output writes to `.context/praxis/audit/{YYYY-MM-DD}-{n}/` under a read-only-on-source invariant — source code is never modified during a run; lean orchestrator never reads handoff content; on-disk manifest re-read as needed. Catalogue at `.frameworks/praxis/routes/audit/categories/` ships 14 starter categories including two project-aware first-class entries (`lessons-compliance`, `diagram-drift`). The overview's three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) mirrors `phase-review.md` so existing review-fix machinery can consume audit output directly. {Optional fourth sentence: D8 closure-time reality-test characterisation.}

Write your own version. Do not copy the example verbatim.

**Placement and formatting**:

- Append at the end of the file (after the most recent entry — currently `automated-e2e-tests`, but read the file to confirm).
- Precede the new entry with exactly one blank line to match the separation pattern between adjacent entries.
- Do not modify any existing entry.
- Do not reorder entries (the file is roughly chronological by completion, not alphabetical).
- Ensure the file ends with a newline character after the new entry.

## What NOT to Change

- Do not modify any file outside `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`.
- Do not update `tasks/index.yaml` — the documentation agent handles task status closure.
- Do not write to `progress/` — the documentation agent handles session authoring.
- Do not commit — the orchestrator commits after all agents complete.
- Do not re-order or modify archive entries in `completed.yaml`. The historical shape of those entries is preserved.
- Do not edit `spec.md`, `project-plan.md`, or any task / handoff / review file. They remain as authored. Closure bookkeeping ONLY modifies the two index files at `.context/praxis/specs/`.
- Do not edit `.context/praxis/specs/audit-route/follow-up.md` if it was authored by review-fix; it stays as written.
- Do not modify the audit route's `SKILL.md`, `README.md`, or any audit template file under `.context/praxis/templates/` or `.frameworks/praxis/routes/audit/` — the route's code is frozen at closure.
- Do not modify any audit folder under `.context/praxis/audit/` — the closure-time reality-test folder (produced by audit-review-full's D8 subagent) is part of the spec's evidence, not audit-final's scope.

## Predecessor Output

`audit-review-full` produced:
- `.context/praxis/specs/audit-route/reviews/full-spec-review.md` (the canonical reviews/ directory copy)
- `tasks/audit-review-full/handoffs/review-result-1.md` (the dual-write handoff copy)
- (IF review-fix ran) `tasks/audit-review-full/handoffs/review-fix-result-1.md` and any spec amendments review-fix applied (A9 row closure; Phase 7 Closure Note; `follow-up.md`; lesson/template catalogue edits)
- A progress session entry recording the review outcome
- A new audit folder under `.context/praxis/audit/{today}-{n}/` produced by D8's subagent reality-test (evidence the route runs at closure; not part of audit-final's scope but available for the summary's optional fourth-sentence characterisation)

The verdict is APPROVE (otherwise this task would not run). The review's Executive Summary and Recommendation sections characterise what the spec accomplished — align your summary text with that characterisation.

If `audit-review-full` ran through review-fix (REQUEST_CHANGES followed by remediation), the review-fix may have:

- Applied the A9 final-status closure to `spec.md`'s Assumption Validation Log table (most likely Carried-forward-to-post-v1 or Refined-with-deferred-validation)
- Created `follow-up.md` at the spec root capturing deferred work
- Added a Phase 7 Closure Note subsection to `spec.md`
- Added new lessons or template catalogue updates

Your summary text should reflect the spec's final outcome, not an intermediate state. The full-spec review report plus the latest review-fix handoff together are authoritative.

The review may have deferred items into the follow-up stub. **Do not reference deferrals in your `completed.yaml` summary** — the summary reflects what the spec built, not what was carried forward. Post-spec follow-ons live in a successor spec's own active.yaml entry, not in this spec's closure record.

## Stale-Path Discipline

After your edits, run a confirmatory grep:

```
cd /data/projects/wp-component-editor && rg "audit-route" .context/praxis/specs/active.yaml
```

Expected: zero hits. Any hit means Edit 1 was incomplete.

```
cd /data/projects/wp-component-editor && rg "audit-route" .context/praxis/specs/completed.yaml
```

Expected: at least 2 hits (the new entry's `name` and `path` fields both contain the string). Confirm by visual inspection that the entry appears exactly once and matches the modern shape.

```
cd /data/projects/wp-component-editor && rg "site/web/app/plugins" .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml | head
```

Expected: zero hits in the new entry's `path` field. The new entry's path is `.context/praxis/specs/audit-route` (no site-relative or `.claude/` prefix — this matches the convention used by the modern completed entries).

## Output Format

Return your summary following the generator-result handoff format (see `.context/praxis/templates/handoff/generator-result.md`). Include:

1. **What was implemented** — two edits: the `audit-route` entry removed from `active.yaml`; a new completed-shape entry appended to `completed.yaml` with today's date and a distilled summary.
2. **Files changed** — `.context/praxis/specs/active.yaml` (modified, entry removed); `.context/praxis/specs/completed.yaml` (modified, entry appended). No other files modified.
3. **Summary text** — quote the EXACT summary text you wrote so the evaluator and documentation agent can verify against the spec's architectural outcome and against the three load-bearing claims.
4. **Completion date** — the ISO date used in the new entry, plus the source (e.g., `date -I` output captured at runtime).
5. **Sequencing pre-check result** — confirmation that audit-review-full passed AND `reviews/full-spec-review.md` exists at the expected path. Quote the audit-review-full status field value verbatim.
6. **D8 verdict alignment** — quote the D8 verdict from the review's appendix and note how it shaped your summary's closure characterisation (or note "no D8-related summary adjustment" if the verdict did not materially alter the summary).
7. **Acceptance Reasoning** — for each of the 6 acceptance criteria in `manifest.yaml`, map it to the specific verification step in your handoff (Pass 1 evidence the evaluator's Two-Pass Acceptance Audit will independently re-verify in Pass 2).
8. **Deviations** — none expected; if your summary materially differs from the active.yaml source text beyond distillation/expansion (e.g., emphasises a different aspect, drops one of the three load-bearing claims), note that as a minor deviation with reasoning.
9. **Lessons applied** — no lessons are prescribed for this task; if you applied `acceptance-criteria` or `out-of-scope-validation` on your own initiative (e.g., you halted on the sequencing pre-check), name it.

After completing all edits, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns, not on what you edited.

## Boundaries

- You do not run tests or validation. The evaluator handles assessment.
- You do not write progress entries or update task status. The documentation agent handles that.
- You do not commit. The orchestrator commits after all agents complete.
- You do not modify the spec's own files (`spec.md`, `project-plan.md`, `tasks/`, `progress/`, `reviews/`, `follow-up.md`). Closure bookkeeping only modifies the two index files at `.context/praxis/specs/`.
- You do not modify any entry in `active.yaml` or `completed.yaml` other than the two prescribed edits.
- You do not modify the audit route's SKILL.md, README.md, or any audit template file — the route's code is frozen at closure.
- You do not modify any audit folder under `.context/praxis/audit/` — that's evidence, not scope.
- You do not write the follow-up spec stub. If the full-spec review-fix proposed one and the human approved, the review-fix step has already written it. If review-fix did not write it, leave it absent — audit-final does not retroactively write what review-fix didn't.
