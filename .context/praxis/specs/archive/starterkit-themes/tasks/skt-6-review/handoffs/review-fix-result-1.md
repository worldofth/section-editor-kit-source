# Review Fix: Phase 6 (Classic PHP starter kit + preview conformance)

Executed the human-recorded scope from the skt-6-review decision gate. **Decision 1**:
REQUEST_CHANGES / "fix all" (every severity) — M1, L1, L2 all remediated. **Decision 2**: APPROVE
the review's "None" for lessons — no lesson-index edits. **Decision 3**: APPROVE both
template-catalogue recs — both applied inline.

All edits are metadata/documentation only (`.context/` spec files, a spec-local convention doc,
and section-task generator prompts). **No runtime source, no theme file, and no plugin file was
touched**, so the closure/phase "green at HEAD" statement does not lapse and no browser/build/PHP
re-gate was required. Path chosen: **inline** (3 findings, ≤ 8 files, no tests, no architectural
change — well under the task-creation thresholds).

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: AVL rows A3 + A6 still read `Pending` | Medium | Fixed | `spec.md` — both Current-Status cells `Pending → Confirmed`; Validated-When "deferred to skt-6-review" → "certified at skt-6-review"; both Outcome closing clauses rewritten from "stays Pending / will advance" to a **Confirmed** statement citing the phase-6 review's independent 13/13 byte-symmetric parity diff (A3) and 13/13 zero-accuracy-violation comment audit (A6) |
| L2: A1 evidence cell mislabels "514 assertions free" | Low | Fixed | `spec.md` A1 Validation-Method cell → "514 tests / 1604 assertions free, 257 tests / 1342 assertions premium" |
| L1: `tasks_with_deviations` stale/under-inclusive | Low | Fixed | `tasks/index.yaml` `meta.deviation_tracking` → `[skt-1-3, skt-2-2, skt-3-3, skt-4-1, skt-5-1, skt-5-2, skt-6-1]` (all tasks with a non-empty `deviations` array); added a clarifying comment that `current_count` tracks only `budget_counted` deviations (still 0), making the two fields coherent |

## Deferred Findings
None. "Fix all" honoured across all severities; every finding remediated.

## Lesson Changes Applied
None (Decision 2 approved the review's "None" recommendation — no new lessons, no weight changes,
no deprecations/merges). No `lessons/index.yaml` edit.

## Template Catalogue Changes Applied
- **Rec 1 (medium)** — Created spec-local static-context file
  `conventions/classic-sek-data-smoke-test.md` codifying the manual `_sek_data` smoke-test
  gotchas: (a) `wp_json_encode` the value before `update_post_meta` (plugin reads with
  `json_decode`; raw array auto-serializes → decodes `null`); (b) each section record needs the
  full `{id, handle, templatePath, values}` envelope (`inc/render.php` reads `templatePath`
  directly, no handle→config lookup → `{handle, values}` yields "Template 'missing' not found").
  Referenced it via a new "Manual smoke-test envelope" bullet in each of the four Phase 6
  section-cluster generator prompts (`tasks/skt-6-{2,3,4,5}/generator/prompt.md`) — the prompt
  shape Phase 7's unscaffolded section/importer tasks will be modelled on, so the reference
  propagates to Phase 7 (whose importer hits the same envelope).
- **Rec 2 (low)** — Added an explicit "Rebuild + commit the compiled CSS in the same pass
  (deliverable checklist item)" bullet to the "Cluster-specific gotchas" section of each of the
  four Phase 6 section-cluster generator prompts: run `npm run build:css` and commit the refreshed
  `public/css/app.css` in the same pass as any new template (the skt-6-2 iter-1 failure root cause).
- **Composition-diagram sync**: reviewed, no change needed. No file was added/renamed/removed under
  `templates/` — the new convention file lives under the spec-local `conventions/` dir and the
  prompt edits are to spec-task prompts; neither is catalogued by `templates/composition-diagram.md`.

## Validation
Metadata/documentation-only change set — three-gate default (type-check/lint/test) and the closure
gate set are N/A (no `src/`, no plugin `includes/`, no theme file, no compiled/executed surface
edited). Consistency checks run instead, all green:
- `tasks/index.yaml` parses as YAML; `tasks_with_deviations` = the 7-task list, `current_count` = 0.
- `progress/index.yaml` parses; session-033 registered (`total_sessions`/`last_session` → 33).
- `spec.md` A1/A3/A6 rows retain exactly 7 columns each; no stale "Status stays **Pending**" /
  "deferred to skt-6-review" phrasing remains.

## Files Modified
- `spec.md` — A1 count fix (L2); A3 + A6 `Pending → Confirmed` status + Outcome clauses (M1).
- `tasks/index.yaml` — `deviation_tracking.tasks_with_deviations` + clarifying comment (L1).
- `conventions/classic-sek-data-smoke-test.md` — **new** (Rec 1).
- `tasks/skt-6-2/generator/prompt.md`, `tasks/skt-6-3/generator/prompt.md`,
  `tasks/skt-6-4/generator/prompt.md`, `tasks/skt-6-5/generator/prompt.md` — smoke-test-envelope
  reference bullet (Rec 1) + CSS-rebuild checklist bullet (Rec 2).
- `progress/session-033.md` — **new** review-fix progress session.
- `progress/index.yaml` — registered session 33; `total_sessions`/`last_session` → 33.

## Recommend Re-Review
Recommend a light re-review of these edits (all mechanical/documentation). After confirmation,
Phase 6 is APPROVE-ready. The next spec-designated trigger is the full-spec review at close
(`skt-review-full`), which depends on skt-6-review.

## Commit
Not committed — the orchestrator handles the commit (git not run in this step).
