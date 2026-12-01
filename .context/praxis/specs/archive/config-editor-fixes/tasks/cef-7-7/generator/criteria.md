# Criteria — cef-7-7 Verification Pass

The criterion set that cef-7-7 must confirm. Sourced from
`.claude/specs/config-editor-fixes/tasks/cef-7-3/handoffs/render-fidelity-findings.md`.

## Must-pass criteria

Each of these MUST resolve to `pass` in cef-7-7's deliverable.

### F-1 — ksFile
- **Expected**: DOM under `[data-handle="ksFile"]` shows a non-empty value
  (attachment ID as integer, or URL starting with `http`).
- **Must NOT**: render `EMPTY`. Must NOT produce a 500.
- **Fixed by**: cef-7-4.

### F-2 — ksSelectMultiple + ksCheckbox
- **Expected (stored)**: `_wce_data` post-meta JSON has ksSelectMultiple
  and ksCheckbox as arrays, not comma-separated strings.
- **Expected (rendered)**: DOM under each handle has `<ul>` with one
  `<li>` per selected value.
- **Must NOT**: render `EMPTY`. Must NOT store as a string.
- **Fixed by**: cef-7-5.

### F-3 — ksRepeater
- **Expected**: DOM under `[data-handle="ksRepeater"]` has `<ul>` with
  one `<li>` per row, each showing non-empty `platform:` and `url:`
  values matching test-values.md.
- **Must NOT**: render `platform: , url: ` (both empty).
- **Fixed by**: cef-7-4.

### F-4 — sectionId (HEADLINE)
- **Expected (stored)**: `_wce_data` post-meta JSON has
  `sectionId: "kitchen-sink-section-id"` immediately after section creation.
- **Expected (rendered — inner div)**: kitchen-sink.blade.php emits
  `<div data-section-id="kitchen-sink-section-id">`.
- **Expected (rendered — inner value)**: DOM under
  `[data-handle="sectionId"]` shows `kitchen-sink-section-id`.
- **Must NOT**: show empty string anywhere.
- **Fixed by**: cef-7-6. **This is the Phase 7 headline test.** Failure
  here means Phase 7's primary motivation is still unfulfilled.

### F-7 — ksGallery
- **Expected**: DOM under `[data-handle="ksGallery"]` has `<ul>` with
  one `<li>` per attachment, each `<li>` showing real ID or URL.
- **Must NOT**: render `EMPTY` or crash.
- **Fixed by**: cef-7-4.

## Must-still-pass criteria

Fields that PASSED in cef-7-3 must still pass. If any fails, that is a
regression introduced by cef-7-4/5/6. Log as a regression in the
deliverable, do not work around.

This includes (non-exhaustive):
- `ksText`, `ksEmail`, `ksUrl`, `ksPassword`, `ksNumber`, `ksTextarea`,
  `ksWysiwyg`, `ksSelect` (single), `ksRadio`, `ksSwitch`, `ksButtonGroup`,
  `ksColor`, `ksCalendar`, `ksTime`, `ksDatetime`, `ksRangeSingle`,
  `ksRangeDual`, `ksIcon`, `ksImage`, `ksLink`, `ksBlockPadding`,
  `ksSections`, `ksChildren` (post-fix, fresh author), `ksTabs` (tabOne +
  tabTwo inner fields).

## Out-of-scope criteria (do NOT attempt to fix)

These were `partial` or `blocked` in cef-7-3 and remain so. Record the
verdict (if observable in cef-7-7's pass) but take no action.

- **F-8 ksTextarea**: literal `\n` in storage — test-artifact from
  agent-browser `fill` behaviour, not a real bug.
- **F-9 ksOembed**: raw URL displayed instead of embed. Design clarification
  required; out of scope for Arc A.
- **F-10 date pickers UTC offset**: date construction timezone issue; out
  of scope.
- **ksAddress, ksMap, ksLocation**: `blocked` if Maps API isn't configured.
  Record as blocked; this is expected.
- **post-object, taxonomy, user, menu**: `not-tested` (WP relational fields
  needing seeded data; deliberate exclusion).

## Verdict rule

- **All five must-pass criteria resolve to `pass`** → cef-7-7 is a
  verification pass. Deliverable recommends Phase 7 proceed to review.
- **Any must-pass criterion fails** → cef-7-7 is a verification fail.
  Deliverable documents which criteria failed, with DOM evidence and a
  recommendation (cef-7-8+ task, or Arc B spec input).
- **Regression in must-still-pass criteria** → cef-7-7 is a verification
  fail regardless of the must-pass criteria status. Regressions take
  precedence — a regression means one of the fix tasks broke something
  that worked before.

## No fixes

cef-7-7 is a pure verification task. Do NOT modify source files, Blade
fixtures, configs, or WCE plugin code to make any criterion pass. If
something fails, log it.
