# Human Decision — Phase 2 Review

Recorded verdicts for the three decision points based on the human's response.

---

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES** (scoped — see per-finding disposition below)

| Finding | Severity | Disposition | Notes |
|---------|----------|-------------|-------|
| M1 | Medium | **fix** | Populate task-level `deviations:` array in `tasks/index.yaml` for mwpr-2-1 (D1, D2, D3, D4, D5). The meta-counter is already at 5; the per-task array drift is the silent miss. |
| M2 | Medium | **acknowledge** | Orchestrator's commit-time substitution of Co-Authored-By is expected behaviour; no code change. Documentation handoff records the documentation agent's model; the commit reflects the orchestrator's model. No fix needed. |
| M3 | Medium | **defer** | `wp-setup.sh:107-124` host-path symlink mismatch is pre-existing and surfaced by D2 (docker-compose mounts only `site/`, not project root). Fix when D2 is addressed as a follow-on, not in this phase. |
| M4 | Medium | **yes — record** | Add explicit retrospective acknowledgement of the 5x deviation overrun (5 actual vs. ~1 anticipated by the Deviation Budget). Document the acknowledgement in spec.md or the next review entry so the audit trail records that the overrun was understood and accepted, not silently absorbed. |
| L1 | Low | **fix** | DB-credential fallback warning logic in `db.sh` (and any other script using `${MYSQL_ROOT_PASSWORD:-mysql8}` style defaults): emit a `[script-name] WARNING:` log line when the fallback default is used, so silent reliance on defaults is visible. |
| L2 | Low | **defer** | `mysqldump` pipeline safety improvement is non-blocking; defer to a follow-on housekeeping task or post-smoke-test. |
| L3 | Low | **fix** | `<APP_URL>` literal-placeholder in the `wp-setup.sh` success message: replace the literal `<APP_URL>` token in the user-facing echo with the actual interpolated `${APP_URL}` so the printed URL is correct. |

**Scope for review-fix step**: fix M1, M4, L1, L3. Acknowledge M2 (no code action). Defer M3 and L2 to follow-on work.

---

## Decision 2: Lessons

**Verdict: Approve all (none recommended — proceed)**

The reviewer's Section 2 concluded "No new lessons recommended." Prescribed lesson `refactors-replace` and voluntary lesson `sweep-table-in-handoff` were both applied cleanly with evidence. No weight adjustments, summary rewrites, deprecations, or merges proposed.

No lesson-index edits required from review-fix.

---

## Decision 3: Template Catalogue

**Verdict: Approve all recommendations**

Five template catalogue items from the review report's Section 3, all approved as written. Headline item: add a mechanical Step-4 verification to `templates/documentation/deviation.md` to catch the M1-shaped silent miss (per-task `deviations:` array population drift from `meta.deviation_tracking.current_count`).

The remaining four catalogue items (priorities low/medium) are also approved as written by the reviewer.

The review-fix step should apply all five template catalogue updates inline.

---

## Summary for the review-fix subagent

The review-fix step should execute:

1. **Code fixes**: M1 (per-task deviations array), M4 (retrospective ack), L1 (db.sh fallback warning), L3 (`wp-setup.sh` `<APP_URL>` literal).
2. **Lesson index**: no edits.
3. **Template catalogue**: apply all five recommendations from Section 3, with the M1-shaped mechanical verification step in `templates/documentation/deviation.md` as the priority.

Acknowledgements/deferrals (no review-fix action): M2 (acknowledged), M3 (deferred to follow-on tied to D2), L2 (deferred).
