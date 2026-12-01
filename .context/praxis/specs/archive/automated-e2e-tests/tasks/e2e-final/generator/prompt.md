# Generator — e2e-final: Spec completion (active → completed)

You are a generator performing the closure bookkeeping for the `automated-e2e-tests` spec. Two surgical YAML edits: remove the spec's entry from `.context/praxis/specs/active.yaml`, append a new entry to `.context/praxis/specs/completed.yaml` matching the schema of the most-recent completed entries.

This is the final implementation task of the spec. All prior work has landed — `e2e-review-full` (this task's dependency) has passed, meaning the full-spec review recommended APPROVE and any review-fix remediation has applied. You do not re-audit the spec; you perform the index move.

## Working directory

`/data/projects/wp-component-editor`

The deliverables are the modified `.context/praxis/specs/active.yaml` (entry removed) and `.context/praxis/specs/completed.yaml` (entry appended).

Prefix shell commands with `cd /data/projects/wp-component-editor && …` so the literal absolute working directory is recorded in your handoff and the orchestrator's audit trail.

## Sequencing pre-check (LOAD-BEARING)

This task depends on `e2e-review-full` having passed. The orchestrator runs in dependency order, but confirm before proceeding:

- Read `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`. If `e2e-review-full`'s `status` field is not `passed`, halt and report the missing predecessor verdict in your handoff. Do not perform closure bookkeeping against an unresolved review.
- If `.context/praxis/specs/automated-e2e-tests/reviews/full-spec-review.md` does not exist, halt and report. The review report is the authoritative signal that closure was approved.

Both halt cases are out-of-scope blockers per the `out-of-scope-validation` lesson — surface them with verbatim evidence (the e2e-review-full status value as read; the `ls reviews/full-spec-review.md` exit code); do not work around them.

## Context — Read at Runtime

Read these files at runtime before making edits:

1. **`.context/praxis/specs/active.yaml`** — the active-specs index. Currently lists a single entry for `automated-e2e-tests`. Read the full file to confirm current state (other specs may have been added since task-creation time).

2. **`.context/praxis/specs/completed.yaml`** — the completed-specs index. Read the full file to understand the schema variations across entries. The recent entries (`config-editor-v2`, `config-editor-fixes`, `frameworks-and-routes`, `discovery-framework`, `premium-architecture-and-section-tools`) follow the modern shape: `name`, `path`, `status: completed`, `completed: YYYY-MM-DD`, `summary`. Older archive entries use a shorter shape (`name`, `path`) with optional `summary`. Match the modern shape — this is a newly-completed spec, not an archived one.

3. **`.context/praxis/specs/automated-e2e-tests/spec.md`** — the spec itself. Read the opening sections (Problem Statement, Architecture Overview) to source the summary text. The summary in `active.yaml` is also a reference but is shorter than the target shape — distil/expand to 3–4 sentences capturing the three load-bearing architectural claims (see Edit 2 below for guidance).

4. **`.context/praxis/specs/automated-e2e-tests/reviews/full-spec-review.md`** — the full-spec review report produced by `e2e-review-full`. Read the Executive Summary, the Recommendation, and the Automated-E2E-Tests-Specific Analyses appendix (especially Dimension 2 — A10 / C5 architectural verdict). Your summary text should align with how the review characterised the spec's outcome — including the D2 verdict if it materially affects what the spec built (e.g., if D2 recommended retiring pa-8.5-2, that should be reflected in how you frame the regression-net function in the summary).

5. **`.context/praxis/specs/automated-e2e-tests/tasks/e2e-review-full/handoffs/review-result-1.md`** — the review step's handoff (verdict + counts). Confirms APPROVE.

6. **`.context/praxis/specs/automated-e2e-tests/tasks/e2e-review-full/handoffs/review-fix-result-1.md`** — the review-fix step's handoff (only present if review-fix ran; absent on clean APPROVE). If present, read it: review-fix may have applied amendments to `spec.md` (e.g., A1–A10 final-status closures, Phase 9 Closure Note subsection) that change what the spec materially is at closure time. Your summary should reflect the spec's final state, not an intermediate one.

7. **`.context/praxis/specs/automated-e2e-tests/follow-up.md`** — IF review-fix authored it (per Dimension 9). Read the file to confirm what's deferred to a successor spec; do NOT reference deferrals in your `completed.yaml` summary (deferrals belong to the successor spec, not this spec's closure record).

## What to Change

### Edit 1 — Remove automated-e2e-tests from active.yaml

Find the `automated-e2e-tests` entry in `.context/praxis/specs/active.yaml`. It currently looks approximately like:

```yaml
- name: automated-e2e-tests
  path: .context/praxis/specs/automated-e2e-tests
  status: planned
  summary: >-
    Automated end-to-end test suite built on Playwright, organised as two suites
    (long sequential-coupled kitchen-sink for integration confidence; short
    independent spot-checks for contract pinning) against two environments
    (free build, premium build), owned by a new `run-e2e` praxis route. Targets
    PHP-WP-React-PHP cycle regressions that unit tests miss by construction.
    [...]
```

Remove the entire entry — including the leading hyphen, all nested fields, and the trailing blank line that separates it from any adjacent entry (if one exists). If `automated-e2e-tests` is the only active spec (likely), removing it leaves an empty entries section under the file's comment block. That is correct — `active.yaml` can be empty of entries.

Preserve the file's header comment block verbatim. Do not reorder or edit any other entry that happens to exist.

### Edit 2 — Append automated-e2e-tests to completed.yaml

Append a new entry to the end of `.context/praxis/specs/completed.yaml`. Match the shape of the most recent completed entries (`config-editor-v2`, `config-editor-fixes`, `frameworks-and-routes`, `discovery-framework`, `premium-architecture-and-section-tools`). The new entry:

```yaml
- name: automated-e2e-tests
  path: .context/praxis/specs/automated-e2e-tests
  status: completed
  completed: <YYYY-MM-DD>
  summary: <distilled summary capturing the three load-bearing claims>
```

**Field guidance**:

- `name`: `automated-e2e-tests` (matches the spec directory name).
- `path`: `.context/praxis/specs/automated-e2e-tests` (the spec's folder lives in `.context/praxis/specs/` with a leading dot; this follows the convention the recent completed entries use, NOT the `.context/praxis/specs/archive/` shape used by older archives).
- `status: completed`.
- `completed`: the date the spec closes. Use today's date — confirm via `date -I` (or `date +%Y-%m-%d`) at runtime to get the ISO date. Do NOT hardcode a date. The spec ran from 2026-05-07 (created) through closure today; the closure date is the date e2e-final runs, not the date the spec was created.
- `summary`: a 3–4 sentence distillation. Calibrate length against the recent entries — `config-editor-fixes` is one sentence, `frameworks-and-routes` is three, `discovery-framework` is roughly five, `premium-architecture-and-section-tools` is roughly six. This spec shipped 10 phases and three load-bearing architectural claims, so 3–4 sentences is appropriate.

**Summary content guidance** — the three load-bearing claims to capture:

1. **Playwright two-suite plus two-environment topology owned by a new run-e2e praxis route**. Six-project Playwright config (`setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`) — kitchen-sink chains for integration confidence; spot-checks for surgical contract pinning; free + premium environments tested independently against their respective Docker sites. The `.frameworks/praxis/routes/run-e2e/SKILL.md` route owns dispatch, triage, and the scope-change-vs-regression heuristic.

2. **Fixture-isolation through the filter+mu-plugin+Blade-injection triad**. New `wpce/theme_directory` filter on the free plugin entry (default-preserves-behaviour invariant Confirmed at A3); test-only mu-plugin `wce-e2e-fixtures.php` env-gated on `WCE_E2E_FIXTURES=1` overrides the filter to point at `tests/e2e/fixtures/`; Acorn `FileViewFinder::addLocation()` injects Blade view paths at `wp_loaded`. Adopted `@wordpress/e2e-test-utils-playwright` (REST-based admin login, Gutenberg-canonical fixtures) and `pwtrace` (LLM-friendly trace.zip parser) as upstream dependencies — both lockfile-pinned with unscheduled-trigger reviews documented for upgrade-tracking risk.

3. **`tests-never-commit` invariant enforced operationally**. The mu-plugin copy-mount lifecycle (globalSetup with try/catch rollback per the `playwright-globalsetup-failure-skips-globalteardown` lesson; globalTeardown with finally block for unconditional env-var deletion) plus `.gitignore` entries for `playwright/.auth/` and `tests/e2e/test-results/` plus an AI cleanup subagent on crash — collectively maintain the invariant that no test artefact lands in the commit diff. Verified at scale across ten phases with zero residue.

If the full-spec review's D2 verdict materially changed the spec's regression-net function characterisation (e.g., verdict (a) retired pa-8.5-2 with the C5 finding confirmed; verdict (c) qualified criterion 10 as Partially Met with Layer-2 catches as substitute regression-net function), reflect the verdict in the summary's third sentence or fourth sentence — for example: "The spec's regression-net function was demonstrated through Layer-2 production-bug catches across Phases 6–7.5; the deliberate-regression candidate pa-8.5-2 was retired at closure after architectural review revealed PHP `ConfigLoader::resolveHandles()` pre-resolution makes the regressed code path unreachable from the browser." Calibrate against how the review characterised the outcome — not verbatim, but not contradicting.

Example shape (calibrate against recent entries — write in your own words):

> Automated end-to-end test suite built on Playwright, organised as two suites (long sequential-coupled kitchen-sink for integration confidence; short independent spot-checks for contract pinning) against two environments (free build, premium build), owned by a new `run-e2e` praxis route. Fixture isolation is achieved through a triad of new public-API filter (`wpce/theme_directory`), test-only mu-plugin gated on `WCE_E2E_FIXTURES=1`, and Acorn `FileViewFinder::addLocation()` injection — adopting `@wordpress/e2e-test-utils-playwright` for REST-based admin login and `pwtrace` for LLM-friendly trace.zip parsing as upstream dependencies. The `tests-never-commit` invariant is enforced operationally via the mu-plugin copy-mount lifecycle (try/catch rollback in globalSetup; finally cleanup in globalTeardown) plus `.gitignore` discipline for `playwright/.auth/` and `tests/e2e/test-results/`. {Optional fourth sentence: regression-net function characterisation per D2 verdict.}

Write your own version. Do not copy the example verbatim.

**Placement and formatting**:

- Append at the end of the file (after the `premium-architecture-and-section-tools` entry).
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
- Do not edit `.context/praxis/specs/automated-e2e-tests/follow-up.md` if it was authored by review-fix; it stays as written.

## Predecessor Output

`e2e-review-full` produced:
- `.context/praxis/specs/automated-e2e-tests/reviews/full-spec-review.md` (the canonical reviews/ directory copy)
- `tasks/e2e-review-full/handoffs/review-result-1.md` (the dual-write handoff copy)
- (IF review-fix ran) `tasks/e2e-review-full/handoffs/review-fix-result-1.md` and any spec amendments review-fix applied (A1–A10 row updates; Phase 9 Closure Note; `follow-up.md`)
- A progress session entry recording the review outcome

The verdict is APPROVE (otherwise this task would not run). The review's Executive Summary and Recommendation sections characterise what the spec accomplished — align your summary text with that characterisation.

If `e2e-review-full` ran through review-fix (REQUEST_CHANGES followed by remediation), the review-fix may have:

- Applied A1–A10 final-status closures to `spec.md`'s Assumption Validation Log table
- Created `follow-up.md` at the spec root capturing deferred work
- Added a Phase 9 Closure Note subsection to `spec.md`
- Added new lessons or template catalogue updates

Your summary text should reflect the spec's final outcome, not an intermediate state. The full-spec review report plus the latest review-fix handoff together are authoritative.

The review may have deferred items into the follow-up stub. **Do not reference deferrals in your `completed.yaml` summary** — the summary reflects what the spec built, not what was carried forward. Post-spec follow-ons live in a successor spec's own active.yaml entry, not in this spec's closure record.

## Stale-Path Discipline

After your edits, run a confirmatory grep:

```
cd /data/projects/wp-component-editor && rg "automated-e2e-tests" .context/praxis/specs/active.yaml
```

Expected: zero hits. Any hit means Edit 1 was incomplete.

```
cd /data/projects/wp-component-editor && rg "automated-e2e-tests" .context/praxis/specs/completed.yaml
```

Expected: at least 2 hits (the new entry's `name` and `path` fields both contain the string). Confirm by visual inspection that the entry appears exactly once and matches the modern shape.

```
cd /data/projects/wp-component-editor && rg "site/web/app/plugins" .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml | head
```

Expected: zero hits in the new entry's `path` field. The new entry's path is `.context/praxis/specs/automated-e2e-tests` (no site-relative or `.claude/` prefix — this matches the convention used by the modern completed entries).

## Output Format

Return your summary following the generator-result handoff format (see `.context/praxis/templates/handoff/generator-result.md`). Include:

1. **What was implemented** — two edits: the `automated-e2e-tests` entry removed from `active.yaml`; a new completed-shape entry appended to `completed.yaml` with today's date and a distilled summary.
2. **Files changed** — `.context/praxis/specs/active.yaml` (modified, entry removed); `.context/praxis/specs/completed.yaml` (modified, entry appended). No other files modified.
3. **Summary text** — quote the EXACT summary text you wrote so the evaluator and documentation agent can verify against the spec's architectural outcome and against the three load-bearing claims.
4. **Completion date** — the ISO date used in the new entry, plus the source (e.g., `date -I` output captured at runtime).
5. **Sequencing pre-check result** — confirmation that e2e-review-full passed AND `reviews/full-spec-review.md` exists at the expected path. Quote the e2e-review-full status field value verbatim.
6. **D2 verdict alignment** — quote the D2 verdict from the review's appendix and note how it shaped your summary's regression-net-function characterisation (or note "no D2-related summary adjustment" if the verdict did not materially alter the summary).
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
- You do not write the follow-up spec stub. If the full-spec review-fix proposed one and the human approved, the review-fix step has already written it. If review-fix did not write it, leave it absent — e2e-final does not retroactively write what review-fix didn't.
