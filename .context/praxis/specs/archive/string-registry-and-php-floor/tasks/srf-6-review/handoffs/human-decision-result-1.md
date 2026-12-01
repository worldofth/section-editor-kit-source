# srf-6-review — Human Decision Handoff (human-decision-result-1)

Decision gate for Phase 6 review (`srf-6-review`). Recorded from the main-thread
human-decision step. Three gates, all answered.

## Decision 1: Code Findings — REQUEST_CHANGES (scoped to L1)

The human requests L1 be fixed now (rather than deferring the consolidation to
Phase 999 as the reviewer suggested).

**Scope:** Fix **L1** only. No Critical/High/Medium findings exist.

**L1 fix definition:** Consolidate the fragmented srf-2-2 i18n-polish
coordination note into a single canonical `(open)` marker. The note currently
appears in two forms across session files (the original 23-warning form in
Phase 2/4 sessions; the narrowed pro-`versionGuardNotice` form in Phase 5/6
sessions). Consolidate the canonical *remaining* inventory into one authoritative
marker so future i18n-polish work reads one source of truth.

**Boundary — do NOT do the underlying i18n fix.** This is note-tracking
consolidation only. The actual translators-comment / positional-placeholder
remediation stays deferred (owned by a future out-of-spec i18n-polish task); its
byte-changing edits would desync the `.pot` baseline the new check-pot guard now
protects. Keep the marker `(open)`; do not flip it to resolved.

**Route:** REQUEST_CHANGES → review-fix runs, then documentation.

## Decision 2: Lessons — Approve

Apply the reviewer's Section 2 catalogue suggestion:

- **`schema-generation-invariant` (w3)**: sharpen the lesson summary to name the
  shell-generator instance (`make-pot` / `check-pot` via
  `bin/generate-pot.sh`) alongside the existing npm `generate:*` instances. No
  weight change.
- **`premium-suite-default-test` (w2)**: applied as pure confirmation; no change
  needed.

## Decision 3: Template Catalogue — Approve

Apply the reviewer's Section 3 recommendation:

- **`templates/evaluator/prompt.md` (Rec 1, low)**: amend the scope-containment
  clause to name a lesson-mandated *factored* artefact (a new shared
  script/module) as an allowed deliverable, so it is not momentarily read as
  scope creep. Evidence: the evaluator had to write a reconciliation paragraph
  for `bin/generate-pot.sh`.

## Routing summary

- Decision 1 = REQUEST_CHANGES → **review-fix runs** (scope: L1 consolidation),
  then documentation records the phase review as passed after fixes land.
- Decision 2 + Decision 3 = Approve → review-fix also applies the lesson-index
  and template-catalogue edits inline.
