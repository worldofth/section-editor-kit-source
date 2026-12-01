# Review-Fix Result — ds-4-review (Phase 4)

Remediation of the Phase 4 review findings per the human decision gate: Decision 1
REQUEST_CHANGES ("fix all") for code findings M1/L1/L2; Decision 2 APPROVE for the lesson;
Decision 3 APPROVE for both template recommendations. Inline path (all changes are
recorded recipe-metadata + bookkeeping + catalogue edits; NO re-capture, NO PNG touched).

## Scope confirmation

Recorded scope honoured as passed by the orchestrator — no re-ask of the human. Fixed all
three code findings (M1, L1, L2), added the approved lesson, applied both approved template
recommendations. The two deferred-and-logged shots are NOT findings and were left as-is.

## Changes, file by file

### Decision 1 — code findings (all fixed)

**`docs-site/src/assets/screenshots/manifest.yaml`**
- **M1 (URL)** — `config-editor-field-tabs-content-options` `source.url` corrected from the
  inert `…/admin.php?page=sek-config&section=hero` (which just re-renders the section list)
  to the field-editor URL actually used at capture time (validation-evidence.md:54-65,
  free stack): `https://free.sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-config-edit&type=section&path=hero.yaml`.
- **M1 (selector reconciliation)** — the two premium entries whose `source.selector` was a
  CSS selector the tool cannot honour were set to `full` with an inline comment noting the
  constraint (agent-browser screenshot is full-page/viewport only, cannot scope to a CSS
  selector; the element is captured within the full-page frame):
  - `premium-section-usage-list`: `#sek-section-usage-list` → `full` (+ comment)
  - `premium-mass-migration-admin`: `#sek-mass-migration-admin` → `full` (+ comment)
  Per the decision, the editor-detail entries recorded as `selector: full` but taken as
  focused viewport frames were LEFT as `full` — `full` (= "not scoped to a CSS selector")
  correctly describes a viewport/full-page capture; it does not misdescribe them, so no
  change. Only the two CSS-selector values misrepresented the actual capture.
- **L1 (stale header)** — the manifest header comment (formerly "This is a DRAFT manifest
  (task ds-4-1). No images have been captured yet…") refreshed to state that ds-4-2 has run
  the first capture pass: 21 of 23 records have a captured non-empty PNG; 2 are
  deferred-and-logged (editor-inactive-fields-panel, premium-global-sections-list), with a
  pointer to the ds-4-2 validation-evidence log and progress session-013.

Manifest re-verified after edits: parses; 23 records; all six fields present; unique ids;
`reducedMotion: true` on every record.

**`.context/praxis/specs/docs-site/progress/session-013.md`**
- **L2 (deprecation-banner carry-forward)** — added a third `COORDINATION-NOTE (open):` line
  to ds-4-2's existing Coordination Notes register (the appropriate progress record, tagged
  `[ds-4-2]` for origin fidelity alongside the two deferred-shot notes and the usage-index
  note), tracking the production-quality re-capture of the ~17 wp-admin surfaces with
  `WP_DEBUG_DISPLAY=false`, deferred to ds-9-1. A surrounding prose sentence records that the
  note was registered by ds-4-review review-fix (finding L2), since the observation existed
  only as a validation-evidence environment note at ds-4-2 close. Cosmetic only; first-pass
  images remain usable.

### Decision 2 — lesson (added)

**`.context/praxis/lessons/capture-evidence-verified-not-re-run-for-asset-gates.md`** (new)
- Authored with the `lesson-detail.md` template (What we learned / Origin story / When it
  applies / Counter-examples / Validation). Category testing, weight 2, per the review's
  Section 2 candidate wording.

**`.context/praxis/lessons/index.yaml`**
- `total_lessons` incremented 79 → 80.
- Appended the index entry (id `capture-evidence-verified-not-re-run-for-asset-gates`,
  weight 2, category testing, summary per Section 2). Index re-verified: parses;
  `total_lessons` (80) == actual entry count (80).

### Decision 3 — template recommendations (both applied)

**`.context/praxis/templates/evaluator/prompt-markdown-with-browser-roadtest.md`** (Rec 1)
- Added a new `## Adaptation: PNG / captured-asset deliverables` subsection (before Phase Po)
  codifying the ds-4-2 adaptation: Phase Br becomes a two-way capture-manifest reconcile
  (every record → present asset or logged deferral; every asset → a record; non-zero-size
  check to catch silent `--full-page`/repo-relative write failures; determinism + deferred
  logging confirmed), VERIFY-not-re-run; Phase P and Phase Behavioural-S marked N/A with a
  one-line rationale (no prose/SKILL surface) rather than dropped. Cross-references the new
  lesson.

**`.context/praxis/templates/documentation/deviation.md`** (Rec 2)
- Extended the Step 3b coordination-note register with a
  `#### Capture-time recipe / source discrepancy surfaced-but-not-applied` subsection
  requiring a `COORDINATION-NOTE (open):` with a **named owner** for any recipe/source
  discrepancy a capture task surfaces at runtime but deliberately does not apply (because the
  artefact is a predecessor's deliverable outside its edit boundary) — symmetric with the
  deferred-shot carry-forward, with a fixed marker format and the M1 worked example, stated
  so the reconciliation cannot be filed as free prose against a closed task.

`templates/composition-diagram.md` NOT updated: only existing template files were edited (no
file added/renamed/removed under `templates/`), so the composition catalogue is unchanged.

## Reconciliation / validation re-run results

- Manifest YAML parse: PASS (23 records, six fields each, unique ids, reducedMotion true).
- Two-way reconciliation: 23 records → 21 present PNGs + 2 deferred-and-logged; 21 on-disk
  PNGs → all mapped to a record; zero orphans; zero unexpected-missing.
- Non-zero-size check: no 0-byte PNGs.
- Tier-leakage grep (`build-profile|feature.flag|global\.yaml|licen|activation|cross-plugin`)
  over manifest + validation-evidence.md: zero hits (clean).
- Lessons index parse: PASS (total_lessons 80 == 80 entries).
- No PNG was touched; no fixture was touched; no re-capture was run (none required — the
  PNGs are correct, only recorded recipe-metadata/bookkeeping changed).

## Residual carry-forwards (unchanged, still open — not in review-fix scope)

- `COORDINATION-NOTE (open): [ds-4-2]` — the two deferred shots (editor-inactive-fields-panel,
  premium-global-sections-list): ds-9-1 top-up (seed orphaned value; seed premium showcase so
  Global Sections is reachable).
- `COORDINATION-NOTE (open): [ds-4-2]` — UsageIndexer.php usage-detection vs showcase
  `_sek_data` mismatch: plugin-side / ds-9-1 top-up.
- `COORDINATION-NOTE (open): [ds-4-2]` — NEW (L2): production re-capture of admin surfaces
  with `WP_DEBUG_DISPLAY=false`, deferred to ds-9-1.

## Handoff notes for the documentation step

- Do NOT re-write these findings as a new deviation; this is a review-fix pass. The
  documentation step is the canonical writer of the ds-4-review `type: review-fix` progress
  session and the sole updater of task status + progress index. Compose that session from
  this handoff.
- Recommend a light re-review (or fold into the ds-9-1 top-up sweep) to confirm M1/L1/L2 are
  closed; all three are now applied in the deliverables rather than carried forward, so the
  ds-9-1 register no longer needs to carry M1 or the selector drift — only the three residual
  notes above remain open.

## Re-review recommendation

Re-review recommended (light). All Decision-1 findings are fixed in-place, the Decision-2
lesson and Decision-3 template edits are applied, and every mechanical gate re-ran green.
