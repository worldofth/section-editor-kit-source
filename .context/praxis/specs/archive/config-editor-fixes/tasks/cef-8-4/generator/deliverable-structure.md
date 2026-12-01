# Deliverable Structure — arc-b-verification.md

Required sections of `handoffs/arc-b-verification.md`, in order.

## Header

```
# Arc-B Round-Trip Verification — kitchen-sink-arc-b

**Verification date**: YYYY-MM-DD
**Validator**: cef-8-4 generator
**Working tree at start**: clean — `git status` summary
**Target fixture**: site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml (READ-ONLY)
**Baseline**: cef-7-7 verification-pass.md (Arc-A file-authored baseline)
**URL verification**: login-url + new-page-url confirmed resolving
**Fixture integrity assertions**: kitchen-sink-arc-b.yaml unchanged; kitchen-sink.yaml unchanged; kitchen-sink.blade.php unchanged
**Test page**: "cef-8-4 Arc-B Verification", ID <N>, permalink <URL>, moved to Trash (screenshot 05)
**Predecessor tasks verified**: cef-8-3 generator-result read at runtime; cef-7-7 verification-pass read at runtime
**Browser-crash fallback applied?**: yes (describe) / no
**Method**: (one or two sentences describing the author → populate → save → render → DOM-verify → Trash sequence)
```

## Criterion Match vs cef-7-7 Baseline

cef-7-7's must-pass criteria were F-1 (ksFile), F-2 (ksSelectMultiple + ksCheckbox), F-3 (ksRepeater), F-4 (sectionId HEADLINE), F-7 (ksGallery). Reproduce the same table shape:

| Finding from cef-7-3 / cef-7-7 | cef-7-7 verdict | cef-8-4 verdict | Pass? |
|---|---|---|---|
| F-1 (ksFile / Arc-B equivalent) | pass | ? | yes/no — note whether DOM-verified or storage-only |
| F-2 (ksSelectMultiple + ksCheckbox) | pass | ? | yes/no |
| F-3 (ksRepeater) | pass | ? | yes/no |
| F-4 (sectionId HEADLINE) | pass | ? | yes/no — assert the stored value matches the cef-8-3 YAML's `value:` key |
| F-7 (ksGallery) | pass | ? | yes/no |

Each row carries the storage-layer evidence (stored JSON snippet) plus DOM outcome.

**Verdict ruling**: Arc-B must-pass criteria all pass / partial / block — one-line summary. Example: "All five must-pass criteria pass at the storage layer; 2 are DOM-verified, 3 are storage-only due to Arc-B-specific ksSections crash."

**Overall verdict**: ARC-B VERIFICATION PASS / PASS-WITH-REGRESSIONS / FAIL.

## Per-Field Verdict Table

One row per handle in `kitchen-sink-arc-b.yaml`. Columns:

| Handle | Type | cef-7-7 verdict | cef-8-4 verdict | Change? | Notes |
|---|---|---|---|---|---|

See `verification-procedure.md` Step 7 for verdict vocabulary and Change? values.

Order alphabetically by handle.

## Regressions from cef-7-7

Subsection listing every field classified REGRESSED. For each:

```
### R-N — <handle> regression

**cef-7-7 verdict**: pass (storage-verified: <value>)
**cef-8-4 verdict**: fail-<save|render|both>
**Symptom**: what went wrong in Arc B
**Arc-B stored shape**: <JSON snippet>
**Arc-A stored shape (from cef-7-7)**: <JSON snippet>
**Shape divergence**: (what is different)
**Suspected source**: save-path / Blade / React component / transformer
**Complexity estimate**: 15min / 30min / 1hr / unknown
```

Regressions are the MOST IMPORTANT findings — they are the exact bugs the spec was created to catch.

## New Bugs Surfaced in Arc B

One subsection per finding that is not a regression (cef-7-7 didn't test the scenario):

```
### N-N — <handle> new bug

**Scenario**: (what was exercised that cef-7-7 didn't — e.g., "common-option `validation.required=true` on ksText field")
**Symptom**:
**Stored shape** / **DOM outcome**:
**Suspected source**:
**Complexity estimate**:
```

## Arc-B-Specific Quirks (Grouped)

Non-blocking artifacts of the config-editor UI path. Group by category with counts:

- **Key-ordering differences**: N fields (list handles) — cosmetic; save path emits keys in different order than hand-authored YAML
- **Sub-key population gaps**: N fields — user could populate via UI but did not (not a bug; cef-8-3 authoring chose not to)
- **Whitespace / quote-style differences**: grouped count

Not per-field bullets — just counts + category summaries.

## Fields Blocked (Not Authored by cef-8-3)

If cef-8-3 authoring-notes listed blocked fields, enumerate them here with the Arc-B reason. Verdict: not-tested (not present in Arc-B fixture).

## Stored Data (Post ID <N> — `_wce_data` — WP-CLI verified)

Paste the full `wp post meta get` JSON output, same shape as cef-7-7's Stored Data section. This is the authoritative storage evidence.

## Recommendations for cef-8-5+

The formal handoff to any post-Phase-8 fix tasks.

### Per-Finding Fix Scope

For each R-N (regression) and N-N (new bug):

- Fix target (file + function / component)
- Fix shape (brief)
- Complexity estimate (15min / 30min / 1hr / unknown)
- Blocking for spec closure? yes/no (yes if the finding leaves Arc-B behind Arc-A on a must-pass criterion)

### Aggregate

- Total findings: N regressions + M new bugs = K fixes needed
- Aggregate complexity: X hours
- Recommended cef-8-5+ decomposition:
  - If ≤ 3hr: single cef-8-5 coordinated-fix task
  - If > 3hr: split into cef-8-5a, cef-8-5b, … (name proposed splits and group by root-cause cluster)

### Spec Closure Readiness Verdict

One of:

- **READY** — all cef-7-7 must-pass criteria pass in Arc B; any remaining findings are non-blocking for spec closure and can be deferred.
- **BLOCKED** — at least one must-pass criterion REGRESSED; cef-8-5+ fixes must land before Phase 8 review can APPROVE.
- **PARTIAL** — borderline; some regressions non-critical, others critical. Human decision required at Phase 8 review.

### Arc-B vs Arc-A Parity

Is the config-editor UI surface at parity with file-authoring for every cef-7-7-must-pass field? Yes / No / Mostly (with specific gaps).

## Screenshots

List each screenshot under `handoffs/screenshots/` with one-line descriptions:

- `01-page-created.png` — Gutenberg editor with kitchen-sink-arc-b section inserted
- `02-fields-populated.png` — fields populated
- `03-save-success.png` — publish success notice
- `04-rendered-page.png` (or `04-rendered-page-error.png`) — public page DOM
- `05-page-trashed.png` — WP admin Trash view with the test page

## Out-of-Scope Observations

Anything noticed that is not within cef-8-4's scope but a human should know. Bugs in other field types the verification did not exercise; bugs in content-edit flow that are not Arc-B-specific; etc. Do NOT fix anything — record and continue.

If nothing out-of-scope, write "None."

## Git Status Confirmation

Final `git status` output showing only the deliverable + screenshots + handoff files. Confirm `git diff` on kitchen-sink-arc-b.yaml, kitchen-sink.yaml, kitchen-sink.blade.php each produced empty output.
