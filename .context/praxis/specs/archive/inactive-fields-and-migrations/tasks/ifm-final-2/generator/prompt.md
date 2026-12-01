# Generator — ifm-final-2: Spec re-completion (active → completed, post-reopen)

You are a generator performing the re-closure bookkeeping for the `inactive-fields-and-migrations` spec after its reopen for Phases 7.6 and 7.7. Two surgical YAML edits with one supplementary cleanup:

1. Remove the spec's entry from `.context/praxis/specs/active.yaml` (the **reopened** entry with the multi-paragraph `reopen_reason` covering Phases 7.6 and 7.7).
2. Remove the placeholder NOTE comment at the end of `.context/praxis/specs/completed.yaml` (currently at lines ~198–201, flagging the reopen state).
3. Append a new modern-shape entry to `.context/praxis/specs/completed.yaml` matching the recent precedents.

This is the **second** closure of the spec. The original `ifm-final` task closed the spec on 2026-05-19, then the spec was reopened the same day after a post-closure conversation surfaced e2e migration-shape coverage gaps (Phase 7.6) and three additional user-manual-test bugs (Phase 7.7). `ifm-final-2` performs the re-closure now that Phases 7.6 and 7.7 are both complete.

You do not re-audit the spec; you perform the index re-move and the NOTE cleanup. The closure summary reflects the **eight-phase final shape** (1, 2, 3, 4, 5, 6, 7, 7.5, 7.6, 7.7 — counted by their numbered identity, where 7.5/7.6/7.7 are first-class sub-phase carve-outs) and is calibrated against recent completed entries at 4–5 sentences.

## Working directory

`/data/projects/wp-component-editor`

The deliverables are the modified `.context/praxis/specs/active.yaml` (entry removed) and `.context/praxis/specs/completed.yaml` (NOTE removed + new entry appended).

Prefix shell commands with `cd /data/projects/wp-component-editor && …` so the literal absolute working directory is recorded in your handoff and the orchestrator's audit trail.

## Sequencing pre-check (LOAD-BEARING)

This task depends on `ifm-7.7-review` having passed. The dependency is **not** `ifm-review-full` — that full-spec review ran once at the original closure time and is not re-dispatched for the reopened phases. Confirm before proceeding:

- Read `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml`. If `ifm-7.7-review`'s `status` field is not `passed`, halt and report the missing predecessor verdict in your handoff. Do not perform re-closure bookkeeping against an unresolved phase review.
- If `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-7.7-review.md` does not exist, halt and report. The review report is the authoritative signal that the closing implementation phase was approved.
- Run `cd /data/projects/wp-component-editor && rg "inactive-fields-and-migrations entry removed 2026-05-19" .context/praxis/specs/completed.yaml`. Expected: at least one hit. If zero hits, the NOTE comment has already been removed — likely a prior partial-success attempt of ifm-final-2. Halt and report this state rather than proceeding (re-appending a new entry on top of a possibly-already-present entry is the silent-double-write failure mode this check exists to catch).

All three halt cases are out-of-scope blockers per the `out-of-scope-validation` lesson — surface them with verbatim evidence (the ifm-7.7-review status value as read; the `ls reviews/phase-7.7-review.md` exit code; the rg hit count); do not work around them.

## Context — Read at Runtime

Read these files at runtime before making edits:

1. **`.context/praxis/specs/active.yaml`** — the active-specs index. Currently lists the `inactive-fields-and-migrations` entry with `status: reopened` and a multi-paragraph `reopen_reason`. Read the full file to confirm current state (other specs may have been added since task-creation time). The active.yaml `summary` field (lines 28–43 at task-creation time) is a strong source for distillation into the modern-shape entry.

2. **`.context/praxis/specs/completed.yaml`** — the completed-specs index. Read the full file. Note:
   - The recent entries (`config-editor-v2`, `config-editor-fixes`, `frameworks-and-routes`, `discovery-framework`, `premium-architecture-and-section-tools`, `automated-e2e-tests`, `audit-route`, `manual-worktrees-and-parallel-mode-removal`) follow the modern shape: `name`, `path`, `status: completed`, `completed: YYYY-MM-DD`, `summary`. Match this shape.
   - The file currently ends with a NOTE comment at lines ~198–201: `# NOTE: inactive-fields-and-migrations entry removed 2026-05-19 — spec re-opened post-closure …`. This NOTE is the placeholder marker the original ifm-final left when the spec was reopened. **Remove it as part of your edits** — once the new entry lands the NOTE is resolved.
   - The file is chronologically ordered by completion date (oldest first, newest last). The new entry appends at the end.

3. **`.context/praxis/specs/inactive-fields-and-migrations/spec.md`** — the spec itself. Read the opening sections (Problem Statement, Architecture Overview, Requirements FR-1..FR-14) to source the summary text. The summary in `active.yaml` is also a reference but the modern-shape entry will distil and slightly expand it (4–5 sentences capturing the three load-bearing claims plus the Phase 7.6/7.7 post-reopen carve-outs).

4. **`.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-7.7-review.md`** — the Phase 7.7 review report produced by `ifm-7.7-review`. Read the Executive Summary, the Recommendation, and any Inactive-Fields-and-Migrations-Specific Analyses appendix. Your summary text should align with how the Phase 7.7 review characterised the spec's final state, including any verdict that materially affected what the post-reopen phases delivered.

5. **`.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-7.7-review/handoffs/review-result-1.md`** — the Phase 7.7 review step's handoff (verdict + counts). Confirms the review's findings.

6. **`.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-7.7-review/handoffs/human-decision-result-1.md`** — the human-decision step's handoff. Notably records the user's "there is no more deferring, this is the end of the spec essentially" framing and the REQUEST_CHANGES verdict that brought M1/L1/L2 into scope for review-fix. Use this framing to inform your summary's characterisation of the spec's final state.

7. **`.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-7.7-review/handoffs/review-fix-result-1.md`** — the review-fix step's handoff. Confirms M1/L1/L2 landed cleanly and the lesson + template-catalogue recommendations from Phase 7.7 were integrated.

8. **`.context/praxis/specs/inactive-fields-and-migrations/reviews/full-spec-review.md`** — the original full-spec review report (produced by `ifm-review-full` at the original closure time). Read the Executive Summary, the Recommendation, and the Inactive-Fields-and-Migrations-Specific Analyses appendix. The original full-spec verdict remains authoritative for the spec's overall architectural framing; the post-reopen Phase 7.6/7.7 work is layered on top of that frame, not re-framing the spec from scratch.

9. **`.context/praxis/specs/inactive-fields-and-migrations/follow-up.md`** — IF it exists (review-fix may have authored it at the original closure time, or at any subsequent review-fix step). Read the file to confirm what's deferred to a successor spec; do NOT reference deferrals in your `completed.yaml` summary (deferrals belong to the successor spec, not this spec's closure record).

10. **`.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-final/generator/prompt.md`** — the original ifm-final generator prompt. Used as a structural reference; do not blindly mirror it — adapt the surgical-edit framing to the re-completion shape (one extra edit for NOTE removal; updated summary content guidance for the eight-phase post-reopen state; dependency change from ifm-review-full to ifm-7.7-review).

## What to Change

### Edit 1 — Remove inactive-fields-and-migrations from active.yaml

Find the `inactive-fields-and-migrations` entry in `.context/praxis/specs/active.yaml`. It currently has `status: reopened` with a `reopened: 2026-05-19` field and a multi-paragraph `reopen_reason` covering Phases 7.6 and 7.7. The entry approximately starts at line 5 and runs through to roughly line 43.

Remove the entire entry — including the leading hyphen, all nested fields, and any trailing blank line that separates it from any adjacent entry (if one exists). If `inactive-fields-and-migrations` is the only active spec (likely), removing it leaves an empty entries section under the file's comment block. That is correct — `active.yaml` can be empty of entries.

Preserve the file's header comment block (lines 1–3) verbatim. Do not reorder or edit any other entry that happens to exist.

### Edit 2 — Remove the resolved NOTE comment from completed.yaml

At the end of `.context/praxis/specs/completed.yaml` there is a NOTE comment block (currently at approximately lines 198–201):

```yaml
# NOTE: inactive-fields-and-migrations entry removed 2026-05-19 — spec re-opened post-closure
# to add Phase 7.6 (e2e migration shape coverage gaps surfaced during the ifm-review-full
# post-closure conversation). See active.yaml for the live entry. Will return here when
# Phase 7.6 closes via ifm-final-2.
```

Remove this NOTE block in its entirety, including the leading blank line that separates it from the previous entry (if one exists). The NOTE was a placeholder marker the original `ifm-final` left when the spec was reopened; once the new modern-shape entry lands, the NOTE is resolved and stale.

Do NOT modify or reorder any other entry in the file. The historical archive entries (older `name + path` shape) and the recent modern-shape entries (`name + path + status + completed + summary`) are preserved as-is.

### Edit 3 — Append inactive-fields-and-migrations to completed.yaml

Append a new entry to the end of `.context/praxis/specs/completed.yaml`, after the most recent modern-shape entry (`manual-worktrees-and-parallel-mode-removal` at task-creation time; check at runtime in case other specs have completed since). Match the shape of the recent completed entries.

```yaml
- name: inactive-fields-and-migrations
  path: .context/praxis/specs/inactive-fields-and-migrations
  status: completed
  completed: <YYYY-MM-DD>
  summary: >-
    <distilled summary capturing the three load-bearing claims plus the post-reopen
    Phase 7.6/7.7 carve-outs in 4–5 sentences>
```

**Field guidance**:

- `name`: `inactive-fields-and-migrations` (matches the spec directory name).
- `path`: `.context/praxis/specs/inactive-fields-and-migrations` (the spec's folder lives in `.context/praxis/specs/` with a leading dot; this matches the modern-shape convention, NOT site-relative paths and NOT the `.context/praxis/specs/archive/` shape used by older archives).
- `status: completed`.
- `completed`: the date the spec **re-closes**. Use today's date — confirm via `date -I` (or `date +%Y-%m-%d`) at runtime to get the ISO date. Do NOT hardcode a date. The re-closure date is the date ifm-final-2 runs, not 2026-05-19 (the original-closure date) and not the date the spec was created. Confirm at runtime; the date in this prompt's authoring context (2026-05-20) is illustrative, not load-bearing.
- `summary`: a 4–5 sentence distillation. Calibrate length against recent entries — `premium-architecture-and-section-tools` is ~6 sentences; `automated-e2e-tests` is ~5; `audit-route` is ~6; `manual-worktrees-and-parallel-mode-removal` is ~5. This spec ships ten implementation phases (1, 2, 3, 4, 5, 6, 7, 7.5, 7.6, 7.7) and three load-bearing capability claims plus the architectural-anchor lesson plus two post-reopen carve-outs, so 4–5 sentences is appropriate. The `>-` folded-scalar style is recommended for readability across line breaks; match the format used by `premium-architecture-and-section-tools` and `automated-e2e-tests`.

**Summary content guidance** — the three load-bearing claims to capture (mirroring ifm-final's content guidance), PLUS the post-reopen carve-outs folded in:

1. **Inactive Fields visibility + control surface + foundation schema work**. New `InactiveFieldsPanel` React component renders `lostValues` at every applicable level (per-section + top-level fields-based content type) with copy-value and delete-entry actions; tone informational ("archaeology") not error. Closes the persistence gap for fields-based content types where `reconcileValues()`'s `lostValues` was previously discarded in `main.tsx`. Migration YAML schema added — array of `{from: <dotted-path>, to: <dotted-path>}` or `{from: <dotted-path>, delete: true}` rules in both `component.schema.json` and `post-type.schema.json`; handle pattern constraint `^[a-zA-Z_][a-zA-Z0-9_-]*$` reserves `.` as the dotted-path delimiter.

2. **Per-page automatic migrations + config-editor migrations UI (free tier)**. New `migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)` pure function runs at end of `reconcileFields`/`reconcileValues` as an external wrapper (not an internal reconciler step) — preserves the pre-mount synchronous invariant. Module-level `MigrationFailure` buffer drained by post-mount `useEffect` in `App.tsx` via the `useMigrationFailureDrain` hook + sonner toast surface. New Migrations editor surface in section + content-type config editors with `usePathOptions` hook + `PathPickerDropdown` (Radix Select-based); `ConfigTransformer` round-trips `{from, to}` and `{from, delete}` shapes losslessly; `ConfigLoader` rejects configs with conflicting destination paths.

3. **Premium mass-migration admin + per-row interactive surface + recursive-descent architectural anchor**. New REST endpoints (`/wce/v1/migrations/preview`, `/apply`, `/apply-all`) gated on `manage_options` + nonce; new admin page with React island, "Last indexed" badge, Rebuild Index button; per-row Accept / Delete Value / Manually Edit / Preview actions; Preview popup reuses existing `PreviewController` fragment endpoint with srcdoc iframe rendering + theme stylesheet injection. Write strategy bypasses `save_post` (avoids form-expecting PostMeta handler and third-party hook noise) with `wp_save_post_revision()` precondition + explicit `UsageIndexer::index_post()` post-condition. TS↔PHP runner parity pinned by shared `tests/fixtures/migrations/parity-cases.json` consumed by both Vitest and PHPUnit. The `section-callsites-must-mirror-reconciliations-recursive-descent` lesson (weight 5, fundamental) was authored at Phase 7.5 after manual testing on live premium posts 222/224 revealed that section-instance migrations did not fire for any wrapped section.

**Post-reopen carve-outs** (Phases 7.6 and 7.7) — fold concisely into the summary's fourth or fifth sentence:

- **Phase 7.6**: cross-shape × cross-runner e2e coverage matrix (top-level post-type field via mass-migration REST; section-level field via React reconcile; content-type field inside a tab on both runners; missing-source-field silent-skip parity case; orphaned-section-instance preview enumeration robustness); plus mass-migration preview popup live-preview layout parity regression fix.
- **Phase 7.7**: UI parity content-type handle dropdown generalisation (SectionHandleSelect → ScopeHandleSelect props-driven); content-type mass-migration preview zero-results gap closed via post-enumeration fix; InactiveFieldsPanel accordion border-b-0 regression documented as no-op at HEAD.

**Example shape** (calibrate against recent entries — write in your own words):

> Ten-phase feature delivering visibility + control over orphaned (lostValues) data across the editor, plus a complete per-page and mass-migration admin pipeline spanning free and premium tiers. The free tier ships a per-section + top-level Inactive Fields UI (copy + delete actions), closes the top-level lostValues persistence gap for fields-based content types, introduces a dotted-path migration YAML schema (`{from, to}` / `{from, delete}`) with handle pattern constraint reserving `.` as delimiter, and adds a `migrateAfterReconcile` post-reconcile wrapper with module-level failure buffer drained by post-mount toast effect plus a config-editor v2 migrations editor surface. The premium tier ships a mass-migration admin page (preview / apply / apply-all REST endpoints, per-post revision write strategy bypassing `save_post`) with a per-change interactive surface (Accept / Delete Value / Manually Edit / Preview-via-fragment-endpoint) and cross-source TS↔PHP runner parity pinned by a shared fixture file. The architectural anchor — `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) — was authored at Phase 7.5 after live-site manual testing revealed that section-instance migrations did not fire for any wrapped section. Two post-closure carve-outs extended the regression net (Phase 7.6: cross-shape × cross-runner e2e coverage matrix plus mass-migration preview layout parity fix) and closed the remaining UI/runner asymmetries (Phase 7.7: SectionHandleSelect → ScopeHandleSelect generalisation, content-type mass-migration preview zero-results fix via post-enumeration gap closure).

Write your own version. Do not copy the example verbatim. The example shape is ~5 sentences; adjust to 4 if the post-reopen carve-outs fit naturally into the existing third sentence's tail.

**Placement and formatting**:

- Append at the end of the file, after the most recent modern-shape entry (confirm at runtime; `manual-worktrees-and-parallel-mode-removal` is the last entry at task-creation time).
- Precede the new entry with exactly one blank line to match the separation pattern between adjacent entries.
- Do not modify any existing entry.
- Do not reorder entries (the file is roughly chronological by completion date, not alphabetical).
- Ensure the file ends with a newline character after the new entry.
- The NOTE comment removal (Edit 2) must be performed BEFORE the append (Edit 3) so the final file ends with the new entry and a trailing newline, not the NOTE.

## What NOT to Change

- Do not modify any file outside `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`.
- Do not update `tasks/index.yaml` — the documentation agent handles task status closure.
- Do not write to `progress/` — the documentation agent handles session authoring.
- Do not commit — the orchestrator commits after all agents complete.
- Do not re-order or modify archive entries in `completed.yaml`. The historical shape of those entries is preserved.
- Do not modify or reorder any other modern-shape entry in `completed.yaml`. Append-only at the end.
- Do not edit `spec.md`, `project-plan.md`, or any task / handoff / review file. They remain as authored. Re-closure bookkeeping ONLY modifies the two index files at `.context/praxis/specs/`.
- Do not edit `.context/praxis/specs/inactive-fields-and-migrations/follow-up.md` if it was authored by review-fix; it stays as written.
- Do not re-dispatch `ifm-review-full` or write a new `ifm-review-full-2`. The original full-spec review remains authoritative; the post-reopen Phase 7.6/7.7 work is reviewed by its own phase-review.
- Do not re-audit the spec's Assumption Validation Log (A1–A7). That audit was completed once at the original closure time and is preserved.

## Predecessor Output

`ifm-7.7-review` produced:
- `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-7.7-review.md` (the canonical reviews/ directory copy)
- `tasks/ifm-7.7-review/handoffs/review-result-1.md` (the review step's verdict + finding counts)
- `tasks/ifm-7.7-review/handoffs/human-decision-result-1.md` (the in-pipeline human-decision step's record — Decision 1 REQUEST_CHANGES with M1/L1/L2 in scope; Decisions 2 and 3 APPROVE ALL)
- `tasks/ifm-7.7-review/handoffs/review-fix-result-1.md` (the review-fix step's record — M1/L1/L2 fixes applied plus L-rec-1..5 lesson updates and T-rec-1..4 template-catalogue updates integrated)
- `tasks/ifm-7.7-review/handoffs/documentation-result-1.md` (the documentation step's record — ifm-7.7-review marked passed)
- A progress session entry recording the Phase 7.7 review outcome

The Phase 7.7 review's Recommendation is the authoritative signal that the closing implementation phase landed cleanly. Notable: Decision 1 was REQUEST_CHANGES, but the user explicitly noted "there is no more deferring, this is the end of the spec essentially" — so M1/L1/L2 were resolved inline at review-fix step rather than deferred to a hypothetical Phase 7.8. There is no Phase 7.8; ifm-final-2 closes the spec immediately after ifm-7.7-review.

Your summary text should align with how the Phase 7.7 review characterised the post-reopen carve-out work (cross-shape e2e coverage, UI parity, content-type preview gap closure). The original full-spec review (`reviews/full-spec-review.md`) remains authoritative for the overall architectural framing of the eight original phases.

## Stale-Path Discipline

After your edits, run a confirmatory grep:

```
cd /data/projects/wp-component-editor && rg "inactive-fields-and-migrations" .context/praxis/specs/active.yaml
```

Expected: zero hits. Any hit means Edit 1 was incomplete.

```
cd /data/projects/wp-component-editor && rg "inactive-fields-and-migrations entry removed 2026-05-19" .context/praxis/specs/completed.yaml
```

Expected: zero hits. Any hit means Edit 2 (NOTE removal) was incomplete.

```
cd /data/projects/wp-component-editor && rg "^- name: inactive-fields-and-migrations" .context/praxis/specs/completed.yaml
```

Expected: exactly one hit. Two hits means a duplicate entry was created; zero hits means Edit 3 (append) was incomplete.

```
cd /data/projects/wp-component-editor && rg "site/web/app/plugins" .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml | head
```

Expected: zero hits in the new entry's `path` field. The new entry's path is `.context/praxis/specs/inactive-fields-and-migrations` (no site-relative or `.claude/` prefix — this matches the convention used by the modern completed entries).

```
cd /data/projects/wp-component-editor && python3 -c "import yaml; yaml.safe_load(open('.context/praxis/specs/active.yaml'))" && echo "active.yaml parses cleanly"
cd /data/projects/wp-component-editor && python3 -c "import yaml; yaml.safe_load(open('.context/praxis/specs/completed.yaml'))" && echo "completed.yaml parses cleanly"
```

Both must exit 0. A parse failure means the YAML is broken; the orchestrator's later index reads will fail. Quote the verbatim error output in your handoff if either parse fails.

## Output Format

Return your summary following the generator-result handoff format (see `.context/praxis/templates/handoff/generator-result.md`). Include:

1. **What was implemented** — three edits: the reopened `inactive-fields-and-migrations` entry removed from `active.yaml`; the resolved NOTE comment removed from `completed.yaml`; a new completed-shape entry appended to `completed.yaml` with today's date and a distilled summary covering the three load-bearing claims plus the Phase 7.6/7.7 post-reopen carve-outs.
2. **Files changed** — `.context/praxis/specs/active.yaml` (modified, entry removed); `.context/praxis/specs/completed.yaml` (modified, NOTE removed + new entry appended). No other files modified.
3. **Summary text** — quote the EXACT summary text you wrote so the evaluator and documentation agent can verify against the spec's architectural outcome, against the three load-bearing claims, and against the Phase 7.6/7.7 carve-outs.
4. **Completion date** — the ISO date used in the new entry, plus the source (e.g., `date -I` output captured at runtime).
5. **Sequencing pre-check result** — confirmation that ifm-7.7-review passed AND `reviews/phase-7.7-review.md` exists at the expected path AND the completed.yaml NOTE was present at task start. Quote the ifm-7.7-review status field value verbatim; quote the rg hit count for the NOTE comment text.
6. **Review verdict alignment** — quote the Recommendation from the Phase 7.7 review report and note how it shaped your summary's characterisation of the post-reopen work. Quote the relevant framing from the original full-spec review (`reviews/full-spec-review.md`) and note how it shaped the eight-phase claim framing.
7. **Acceptance Reasoning** — for each of the 7 acceptance criteria in `manifest.yaml`, map it to the specific verification step in your handoff (Pass 1 evidence the evaluator's Two-Pass Acceptance Audit will independently re-verify in Pass 2).
8. **Deviations** — none expected; if your summary materially differs from the active.yaml source text beyond distillation/expansion (e.g., emphasises a different aspect, drops one of the three load-bearing claims or one of the Phase 7.6/7.7 carve-outs), note that as a minor deviation with reasoning.
9. **Lessons applied** — no lessons are prescribed for this task; if you applied `acceptance-criteria` or `out-of-scope-validation` on your own initiative (e.g., you halted on the sequencing pre-check), name it.

After completing all edits, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (multi-edit YAML file changes; NOTE comment removal coordination with append edit; chronological-ordering verification at runtime), not on what you edited.

## Boundaries

- You do not run tests or validation. The evaluator handles assessment.
- You do not write progress entries or update task status. The documentation agent handles that.
- You do not commit. The orchestrator commits after all agents complete.
- You do not modify the spec's own files (`spec.md`, `project-plan.md`, `tasks/`, `progress/`, `reviews/`, `follow-up.md`). Re-closure bookkeeping only modifies the two index files at `.context/praxis/specs/`.
- You do not modify any entry in `active.yaml` or `completed.yaml` other than the three prescribed edits (one removal in active.yaml; one NOTE removal and one append in completed.yaml).
- You do not re-dispatch the full-spec review or write a successor full-spec review for the reopened phases. The original full-spec review remains authoritative; the post-reopen work is reviewed by its own phase-review (ifm-7.7-review, already passed).
- You do not re-audit the spec's Assumption Validation Log (A1–A7). The audit was completed once at the original closure time.
- You do not write a follow-up.md stub. If one was authored by a prior review-fix, it remains as written.
