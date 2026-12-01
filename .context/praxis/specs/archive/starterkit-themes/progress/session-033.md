# Progress Session 33 — skt-6-review (review-fix)

Task: skt-6-review
Phase: 6 (Classic PHP starter kit + preview conformance)
Status: passed
Type: review-fix
Timestamp: 2026-09-03T21:00:00Z

## Summary

Applied the human-approved remediations from the Phase 6 review (Decision 1:
REQUEST_CHANGES, "fix all" — every severity; Decision 2: APPROVE "None" for lessons —
no lesson edits; Decision 3: APPROVE both template-catalogue recs). All three code/spec/
tracking findings (M1, L1, L2) plus both template-catalogue edits (Rec 1, Rec 2) landed
inline. All edits are metadata/documentation only — `.context/` spec files, a spec-local
convention doc, and section-task generator prompts. No runtime source, no theme file, no
plugin file touched, so no browser/build/PHP re-gate was required.

## Fixes Applied

### M1 — spec.md AVL rows A3 and A6 `Pending → Confirmed`
`.context/praxis/specs/starterkit-themes/spec.md`:
- **A3** (two themes stay in parity via parallel hand-authoring): Current-Status cell
  `Pending → Confirmed`; Validated-When closing clause "full closure deferred to
  skt-6-review" → "full closure certified at skt-6-review"; Outcome closing clause
  rewritten from the "stays Pending / will advance" prose to a **Confirmed** statement
  (phase-6 review independently diffed all thirteen template pairs — twelve sections +
  `cta` — byte-symmetric in field access, zero divergent keys/nesting; full parity,
  differing only in render idiom).
- **A6** (terse header comments stay accurate without a checker): same Current-Status
  and Validated-When flips; Outcome closing clause rewritten to a **Confirmed** statement
  (phase-6 review independently audited all thirteen classic header comments against
  configs + Blade twins, zero accuracy violations, stayed accurate under full-cycle
  dual-engine conditions without an automated check).
- Verified: A1/A3/A6 rows each still have exactly 7 table columns; no stale
  "Status stays **Pending**" / "deferred to skt-6-review" phrasing remains.

### L2 — spec.md AVL A1 evidence-cell count mislabel
`spec.md` row A1 Validation-Method cell: "Sage PHPUnit suites (no new failures:
514 assertions free, 1342 assertions premium)" →
"…514 tests / 1604 assertions free, 257 tests / 1342 assertions premium". Corrects the
free-suite count that conflated test-count with assertion-count, and adds the premium
test-count for symmetry.

### L1 — tasks/index.yaml stale `tasks_with_deviations`
`.context/praxis/specs/starterkit-themes/tasks/index.yaml`
`meta.deviation_tracking`:
- `tasks_with_deviations: [skt-3-3, skt-4-1]` →
  `[skt-1-3, skt-2-2, skt-3-3, skt-4-1, skt-5-1, skt-5-2, skt-6-1]` (every task carrying
  a non-empty `deviations` array, in task order).
- Added a clarifying comment above `current_count` recording that `current_count` tracks
  only `budget_counted` deviations (all recorded deviations are `budget_counted:false`),
  so the count stays 0 while the list indexes all deviating tasks — the two fields are
  now coherent. `current_count: 0` unchanged (defensible per the review).
- Verified the file still parses as YAML.

## Lesson Changes (Decision 2)

None. The human APPROVED the review's "None" recommendation — no new lessons, no weight
adjustments, no deprecations/merges. No `lessons/index.yaml` edit.

## Template-Catalogue Edits (Decision 3)

### Rec 1 (medium) — classic-theme manual `_sek_data` smoke-test note
Landed as a new spec-local static-context file
`.context/praxis/specs/starterkit-themes/conventions/classic-sek-data-smoke-test.md`
(the `conventions/` dir is the spec's established static-context home, alongside
`commented-template-convention.md`). It pins the two invisible-from-public-API gotchas:
(a) the value must be `wp_json_encode`'d before `update_post_meta` (the plugin reads it
with `json_decode`; a raw PHP array auto-serializes and decodes to `null`); (b) each
section record needs the full `{id, handle, templatePath, values}` envelope because
`inc/render.php` reads `templatePath` directly with no handle→config lookup (a
`{handle, values}` record yields a "Template 'missing' not found" fallback per section).
Includes symptom descriptions and a note that Phase 7's importer reconstructs the same
envelope.

Referenced the note from the four Phase 6 section-cluster generator prompts
(`tasks/skt-6-2…skt-6-5/generator/prompt.md`) via a new "Manual smoke-test envelope"
bullet under each "Section registration & demo values" section — these are the
section-task prompt shape Phase 7's section/importer tasks (unscaffolded, empty folders)
will be modelled on, so the reference propagates forward.

### Rec 2 (low) — build-optional CSS-rebuild checklist line
Added an explicit "Rebuild + commit the compiled CSS in the same pass (deliverable
checklist item)" bullet to each of the four Phase 6 section-cluster generator prompts
(`tasks/skt-6-2…skt-6-5/generator/prompt.md`), in the "Cluster-specific gotchas" section
after the `@relume` bullet: run `npm run build:css` and commit the refreshed
`public/css/app.css` in the same pass as any new template, rather than relying on the
browser gate to catch a missed rebuild (the skt-6-2 iter-1 failure root cause).

### Composition-diagram sync
Reviewed, no change needed. No file was added/renamed/removed under `templates/` — the
new convention file lives under the spec-local `conventions/` dir and the prompt edits
are to spec-task prompts, neither of which `composition-diagram.md` catalogues. The
template catalogue is therefore untouched.

## Validations

Metadata/documentation-only change set; the three-gate default (type-check/lint/test) and
the closure gate set are N/A — no runtime source (`src/`, plugin `includes/`), no theme
file, no compiled/executed surface was edited, so the phase's "green at HEAD" statement
does not lapse. Consistency checks run instead:
- `tasks/index.yaml` parses as YAML; `tasks_with_deviations` and `current_count` read as
  intended.
- `spec.md` A1/A3/A6 rows retain exactly 7 columns each; no stale Pending phrasing.

## Boundary

No edits under `site/web/app/themes/` or any plugin source. Edits confined to
`.context/praxis/specs/starterkit-themes/`: `spec.md` (A1/A3/A6), `tasks/index.yaml`
(deviation tracking), a new `conventions/classic-sek-data-smoke-test.md`, and the four
`tasks/skt-6-{2,3,4,5}/generator/prompt.md` section-cluster prompts.

## Lessons Applied

`review-fix-all-scope` — the human directed "fix all" (Decision 1); every finding across
all severities (M1, L1, L2) was remediated, none passed through as out-of-scope, and both
approved template-catalogue recs were applied inline.

## Status

Task: PASSED (review-fix)
Recommend a re-review of the edits (all mechanical/documentation); after confirmation the
phase is APPROVE-ready.

## Next action

- Orchestrator commits (do NOT commit here).
- Next spec-designated trigger is the full-spec review at close (`skt-review-full`), which
  depends on skt-6-review.
