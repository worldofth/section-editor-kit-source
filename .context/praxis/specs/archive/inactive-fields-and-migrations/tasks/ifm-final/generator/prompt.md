# Generator — ifm-final: Spec completion (active → completed)

You are a generator performing the closure bookkeeping for the `inactive-fields-and-migrations` spec. Two surgical YAML edits: remove the spec's entry from `.context/praxis/specs/active.yaml`, append a new entry to `.context/praxis/specs/completed.yaml` matching the schema of the most-recent completed entries.

This is the final implementation task of the spec. All prior work has landed — `ifm-review-full` (this task's dependency) has passed, meaning the full-spec review recommended APPROVE and any review-fix remediation has applied. You do not re-audit the spec; you perform the index move.

## Working directory

`/data/projects/wp-component-editor`

The deliverables are the modified `.context/praxis/specs/active.yaml` (entry removed) and `.context/praxis/specs/completed.yaml` (entry appended).

Prefix shell commands with `cd /data/projects/wp-component-editor && …` so the literal absolute working directory is recorded in your handoff and the orchestrator's audit trail.

## Sequencing pre-check (LOAD-BEARING)

This task depends on `ifm-review-full` having passed. The orchestrator runs in dependency order, but confirm before proceeding:

- Read `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml`. If `ifm-review-full`'s `status` field is not `passed`, halt and report the missing predecessor verdict in your handoff. Do not perform closure bookkeeping against an unresolved review.
- If `.context/praxis/specs/inactive-fields-and-migrations/reviews/full-spec-review.md` does not exist, halt and report. The review report is the authoritative signal that closure was approved.

Both halt cases are out-of-scope blockers per the `out-of-scope-validation` lesson — surface them with verbatim evidence (the ifm-review-full status value as read; the `ls reviews/full-spec-review.md` exit code); do not work around them.

## Context — Read at Runtime

Read these files at runtime before making edits:

1. **`.context/praxis/specs/active.yaml`** — the active-specs index. Currently lists the `inactive-fields-and-migrations` entry (status: draft). Read the full file to confirm current state (other specs may have been added since task-creation time).

2. **`.context/praxis/specs/completed.yaml`** — the completed-specs index. Read the full file to understand the schema variations across entries. The recent entries (`automated-e2e-tests`, `config-editor-v2`, `config-editor-fixes`, `frameworks-and-routes`, `discovery-framework`, `premium-architecture-and-section-tools`) follow the modern shape: `name`, `path`, `status: completed`, `completed: YYYY-MM-DD`, `summary`. Older archive entries use a shorter shape (`name`, `path`) with optional `summary`. Match the modern shape — this is a newly-completed spec, not an archived one.

3. **`.context/praxis/specs/inactive-fields-and-migrations/spec.md`** — the spec itself. Read the opening sections (Problem Statement, Architecture Overview, Requirements FR-1..FR-14) to source the summary text. The summary in `active.yaml` is also a reference but is shorter than the target shape — distil/expand to 3–4 sentences capturing the three load-bearing claims (see Edit 2 below for guidance).

4. **`.context/praxis/specs/inactive-fields-and-migrations/reviews/full-spec-review.md`** — the full-spec review report produced by `ifm-review-full`. Read the Executive Summary, the Recommendation, and the Inactive-Fields-and-Migrations-Specific Analyses appendix (especially Dimension 3 — the recursive-descent contract verdict; Dimension 1 — the AC coverage table; Dimension 7 — free/premium boundary verification). Your summary text should align with how the review characterised the spec's outcome — including any verdict that materially affects what the spec built (e.g., if D3 surfaced a finding that changed the architectural framing, reflect it; if D1 found certain ACs Partially Met or Refined, frame the corresponding capability claim accordingly).

5. **`.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-review-full/handoffs/review-result-1.md`** — the review step's handoff (verdict + counts). Confirms APPROVE.

6. **`.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-review-full/handoffs/review-fix-result-1.md`** — the review-fix step's handoff (only present if review-fix ran; absent on clean APPROVE). If present, read it: review-fix may have applied amendments to `spec.md` (e.g., A5 row Refined, A6 row PHP-side closure, Phase 7.5 added to Implementation Phases table) that change what the spec materially is at closure time. Your summary should reflect the spec's final state, not an intermediate one.

7. **`.context/praxis/specs/inactive-fields-and-migrations/follow-up.md`** — IF review-fix authored it (per Decision 1 REQUEST_CHANGES with follow-up authoring scope). Read the file to confirm what's deferred to a successor spec; do NOT reference deferrals in your `completed.yaml` summary (deferrals belong to the successor spec, not this spec's closure record).

## What to Change

### Edit 1 — Remove inactive-fields-and-migrations from active.yaml

Find the `inactive-fields-and-migrations` entry in `.context/praxis/specs/active.yaml`. It currently looks approximately like:

```yaml
- name: inactive-fields-and-migrations
  path: .context/praxis/specs/inactive-fields-and-migrations
  status: draft
  summary: >-
    Seven-phase feature delivering visibility + control over orphaned (lostValues) data
    across the editor. Free tier ships the inactive-fields UI ...
    [...]
```

Remove the entire entry — including the leading hyphen, all nested fields, and the trailing blank line that separates it from any adjacent entry (if one exists). If `inactive-fields-and-migrations` is the only active spec (likely), removing it leaves an empty entries section under the file's comment block. That is correct — `active.yaml` can be empty of entries.

Preserve the file's header comment block verbatim. Do not reorder or edit any other entry that happens to exist.

### Edit 2 — Append inactive-fields-and-migrations to completed.yaml

Append a new entry to the end of `.context/praxis/specs/completed.yaml`. Match the shape of the most recent completed entries (`automated-e2e-tests`, `config-editor-v2`, `config-editor-fixes`, `frameworks-and-routes`, `discovery-framework`, `premium-architecture-and-section-tools`). The new entry:

```yaml
- name: inactive-fields-and-migrations
  path: .context/praxis/specs/inactive-fields-and-migrations
  status: completed
  completed: <YYYY-MM-DD>
  summary: <distilled summary capturing the three load-bearing claims>
```

**Field guidance**:

- `name`: `inactive-fields-and-migrations` (matches the spec directory name).
- `path`: `.context/praxis/specs/inactive-fields-and-migrations` (the spec's folder lives in `.context/praxis/specs/` with a leading dot; this follows the convention the recent completed entries use, NOT the `.context/praxis/specs/archive/` shape used by older archives).
- `status: completed`.
- `completed`: the date the spec closes. Use today's date — confirm via `date -I` (or `date +%Y-%m-%d`) at runtime to get the ISO date. Do NOT hardcode a date. The closure date is the date ifm-final runs, not the date the spec was created.
- `summary`: a 3–4 sentence distillation. Calibrate length against the recent entries — `config-editor-fixes` is one sentence; `frameworks-and-routes` is three; `discovery-framework` is roughly five; `premium-architecture-and-section-tools` is roughly six; `automated-e2e-tests` is roughly 3–4. This spec shipped 8 phases and three load-bearing capability claims plus the architectural-anchor lesson, so 3–4 sentences is appropriate.

**Summary content guidance** — the three load-bearing claims to capture:

1. **Inactive Fields visibility + control surface + foundation schema work**. New `InactiveFieldsPanel` React component renders `lostValues` at every applicable level (per-section + top-level fields-based content type) with copy-value and delete-entry actions; tone informational ("archaeology") not error. Closes the persistence gap for fields-based content types where `reconcileValues()`'s `lostValues` was previously discarded in `main.tsx`. Migration YAML schema added — array of `{from: <dotted-path>, to: <dotted-path>}` or `{from: <dotted-path>, delete: true}` rules in both `component.schema.json` and `post-type.schema.json`; handle pattern constraint `^[a-zA-Z_][a-zA-Z0-9_-]*$` reserves `.` as the dotted-path delimiter (974 handles across 50 YAML configs validated clean by one-shot lint script).

2. **Per-page automatic migrations + config-editor migrations UI (free tier)**. New `migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)` pure function runs at end of `reconcileFields`/`reconcileValues` as an external wrapper (not an internal reconciler step) — preserves the pre-mount synchronous invariant. Module-level `MigrationFailure` buffer drained by post-mount `useEffect` in `App.tsx` via the `useMigrationFailureDrain` hook + sonner toast surface. New Migrations editor surface in section + content-type config editors with `usePathOptions` hook + `PathPickerDropdown` (Radix Select-based); `ConfigTransformer` round-trips `{from, to}` and `{from, delete}` shapes losslessly; `ConfigLoader` rejects configs with conflicting destination paths.

3. **Premium mass-migration admin + per-row interactive surface + recursive-descent architectural anchor**. New REST endpoints (`/wce/v1/migrations/preview`, `/apply`, `/apply-all`) gated on `manage_options` + nonce; new admin page with React island, "Last indexed" badge, Rebuild Index button; per-row Accept / Delete Value / Manually Edit / Preview actions; Preview popup reuses existing `PreviewController` fragment endpoint with srcdoc iframe rendering + theme stylesheet injection. Write strategy bypasses `save_post` (avoids form-expecting PostMeta handler and third-party hook noise) with `wp_save_post_revision()` precondition + explicit `UsageIndexer::index_post()` post-condition; scale baseline at N=100 posts in 0.12s. TS↔PHP runner parity pinned by shared `tests/fixtures/migrations/parity-cases.json` consumed by both Vitest and PHPUnit (15+ cases, byte-identical output via strict comparators). The `section-callsites-must-mirror-reconciliations-recursive-descent` lesson (weight 5, fundamental) was authored at Phase 7.5 after manual testing on live premium posts 222/224 revealed that section-instance migrations did not fire for any wrapped section — the spec's epistemic peak.

If the full-spec review's verdict materially changed the spec's regression-net or capability characterisation (e.g., D3 surfaced a finding that retired part of the recursive-descent contract; D1 found AC-8 Partially Met because mass-migration apply-all does not handle the section-scope-by-rule shape in some edge), reflect it in the summary's third sentence or fourth sentence — for example: "The spec's mass-migration premium tier is feature-complete with one carry-forward to a successor spec — {brief carry-forward}." Calibrate against how the review characterised the outcome — not verbatim, but not contradicting.

Example shape (calibrate against recent entries — write in your own words):

> Eight-phase feature delivering visibility + control over orphaned (lostValues) data across the editor. The free tier ships a per-section + top-level Inactive Fields UI (copy + delete actions), closes the top-level lostValues persistence gap for fields-based content types, introduces a dotted-path migration YAML schema (`{from, to}` / `{from, delete}`) with handle pattern constraint reserving `.` as delimiter, and adds a `migrateAfterReconcile` post-reconcile wrapper with module-level failure buffer drained by post-mount toast effect plus a config-editor v2 migrations editor surface. The premium tier ships a mass migration admin page (preview / apply / apply-all REST endpoints, per-post revision write strategy bypassing `save_post`, recursive descent contract for section-scoped feature implementation) with a per-change interactive surface (Accept / Delete Value / Manually Edit / Preview-via-fragment-endpoint) and cross-source TS↔PHP runner parity pinned by a shared fixture file. The architectural anchor — `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) — was authored at Phase 7.5 after live-site manual testing revealed that section-instance migrations did not fire for any wrapped section.

Write your own version. Do not copy the example verbatim.

**Placement and formatting**:

- Append at the end of the file (after the most recent entry).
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
- Do not edit `.context/praxis/specs/inactive-fields-and-migrations/follow-up.md` if it was authored by review-fix; it stays as written.

## Predecessor Output

`ifm-review-full` produced:
- `.context/praxis/specs/inactive-fields-and-migrations/reviews/full-spec-review.md` (the canonical reviews/ directory copy)
- `tasks/ifm-review-full/handoffs/review-result-1.md` (the dual-write handoff copy)
- (IF review-fix ran) `tasks/ifm-review-full/handoffs/review-fix-result-1.md` and any spec amendments review-fix applied (A5 / A6 row updates; Implementation Phases table additions; `follow-up.md`)
- A progress session entry recording the review outcome

The verdict is APPROVE (otherwise this task would not run). The review's Executive Summary and Recommendation sections characterise what the spec accomplished — align your summary text with that characterisation.

If `ifm-review-full` ran through review-fix (REQUEST_CHANGES followed by remediation), the review-fix may have:

- Applied A1–A7 final-status closures to `spec.md`'s Assumption Validation Log table (most likely A5 → Refined, A6 → both-sides Confirmed)
- Created `follow-up.md` at the spec root capturing deferred work (likely items: A5 usage-signal collection; manually-edit affordance scoping; A6 PHP-side closure if not closed at review time; searchable tree picker for large content types)
- Added Phase 7.5 to the Implementation Phases table in spec.md and project-plan.md
- Added new lessons (likely none new at closure; most were authored at Phase 7.5) or template catalogue updates (likely `templates/generator/cross-source-parity.md` codification)

Your summary text should reflect the spec's final outcome, not an intermediate state. The full-spec review report plus the latest review-fix handoff together are authoritative.

The review may have deferred items into the follow-up stub. **Do not reference deferrals in your `completed.yaml` summary** — the summary reflects what the spec built, not what was carried forward. Post-spec follow-ons live in a successor spec's own active.yaml entry, not in this spec's closure record.

## Stale-Path Discipline

After your edits, run a confirmatory grep:

```
cd /data/projects/wp-component-editor && rg "inactive-fields-and-migrations" .context/praxis/specs/active.yaml
```

Expected: zero hits. Any hit means Edit 1 was incomplete.

```
cd /data/projects/wp-component-editor && rg "inactive-fields-and-migrations" .context/praxis/specs/completed.yaml
```

Expected: at least 2 hits (the new entry's `name` and `path` fields both contain the string). Confirm by visual inspection that the entry appears exactly once and matches the modern shape.

```
cd /data/projects/wp-component-editor && rg "site/web/app/plugins" .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml | head
```

Expected: zero hits in the new entry's `path` field. The new entry's path is `.context/praxis/specs/inactive-fields-and-migrations` (no site-relative or `.claude/` prefix — this matches the convention used by the modern completed entries).

## Output Format

Return your summary following the generator-result handoff format (see `.context/praxis/templates/handoff/generator-result.md`). Include:

1. **What was implemented** — two edits: the `inactive-fields-and-migrations` entry removed from `active.yaml`; a new completed-shape entry appended to `completed.yaml` with today's date and a distilled summary.
2. **Files changed** — `.context/praxis/specs/active.yaml` (modified, entry removed); `.context/praxis/specs/completed.yaml` (modified, entry appended). No other files modified.
3. **Summary text** — quote the EXACT summary text you wrote so the evaluator and documentation agent can verify against the spec's architectural outcome and against the three load-bearing claims.
4. **Completion date** — the ISO date used in the new entry, plus the source (e.g., `date -I` output captured at runtime).
5. **Sequencing pre-check result** — confirmation that ifm-review-full passed AND `reviews/full-spec-review.md` exists at the expected path. Quote the ifm-review-full status field value verbatim.
6. **Review verdict alignment** — quote the Recommendation from the review report and note how it shaped your summary's capability characterisation (or note "no review-verdict-related summary adjustment" if the verdict did not materially alter the summary). If the review-fix added amendments to spec.md (A5 Refined, etc.), note them and confirm the summary reflects the post-amendment state.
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
- You do not write the follow-up spec stub. If the full-spec review-fix proposed one and the human approved, the review-fix step has already written it. If review-fix did not write it, leave it absent — ifm-final does not retroactively write what review-fix didn't.
