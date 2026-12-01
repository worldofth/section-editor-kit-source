## Session 20 - 2026-09-24T00:00:00Z

### Task: srf-6-review - Phase 6 review-fix (L1 coordination-note consolidation + catalogue edits)
**Status**: passed
**Review type**: review-fix (Phase 6)

---

## Summary

Phase 6 review returned APPROVE with a single Low finding (L1) and two low-priority
catalogue suggestions. The human decision gate routed L1 to REQUEST_CHANGES scoped to a
**note-tracking consolidation only** (not the underlying i18n remediation), and approved
both the lesson-summary sharpening and the evaluator-template amendment. This review-fix
applies all three inline. No runtime source, test, or `.pot` byte was touched — the
consolidation emits one canonical `COORDINATION-NOTE (open):` marker that restates the
complete remaining i18n-polish inventory; the note stays **(open)** and the byte-changing
source fix stays deferred to a future dedicated i18n-polish task (its edits would desync the
very `.pot` baseline the new `check-pot` guard now protects).

---

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: srf-2-2 i18n-polish coordination note fragmented across phases (23-warning form in Phase 2/4 sessions; narrowed pro-only `versionGuardNotice` form in Phase 5/6 sessions) | Low | Fixed | Emitted one canonical consolidated `COORDINATION-NOTE (open):` marker (see Coordination Notes) restating the full remaining inventory. Note left **(open)**; no underlying i18n fix performed; no `.pot` byte changed. |

---

## Human Decisions

**Decision 1 — Code Findings**: REQUEST_CHANGES scoped to **L1 only**. Consolidate the
fragmented srf-2-2 i18n-polish coordination note into a single canonical `(open)` marker.
Boundary: note-tracking consolidation ONLY — do NOT perform the underlying byte-changing i18n
remediation, and do NOT flip the marker to resolved (it would desync the `.pot` baseline the
`check-pot` guard protects). No Critical/High/Medium findings exist.

**Decision 2 — Lessons**: Approve. Sharpen `schema-generation-invariant` (w3) to name the
shell-generator instance (`make-pot`/`check-pot` via `bin/generate-pot.sh`) alongside the npm
`generate:*` instances; no weight change. `premium-suite-default-test` (w2) needs no change.

**Decision 3 — Template Catalogue**: Approve. Amend `templates/evaluator/prompt.md`'s
scope-containment clause to name a lesson-mandated *factored* artefact (a new shared
script/module) as an allowed deliverable so it is not read as scope creep.

---

## Remediation Applied

**L1 fix (coordination-note consolidation)** — Emitted a single canonical
`COORDINATION-NOTE (open):` marker in this session's `## Coordination Notes` section below.
It supersedes the two fragmented forms as the authoritative one-source-of-truth for the
future i18n-polish task:

- The **original 23-warning form** (`progress/session-005.md:70`, re-carried at
  `session-012.md:85` and `session-013.md:99`) — 15 free missing-`translators:`-comment,
  7 free unordered-placeholder, 1 pro missing-`translators:`-comment.
- The **narrowed pro-only form** re-carried through Phase 5/6
  (`session-016.md:40`, `session-017.md:61`, `session-018.md:55`, `session-019.md:56`) —
  restated only the 1 pro `versionGuardNotice` warning, dropping the 15 + 7 free-side
  inventory from the latest greppable marker.

The consolidated marker restates the **complete** remaining inventory (all 23) in one place
so the eventual owner reads the whole scope rather than reconstructing it from fragments. The
prior session markers are historical records and are left unchanged; the canonical remaining
inventory now lives in the latest session, which is what the closure sweep and the future
i18n-polish task will pick up.

Scope boundary honoured: no `/* translators: */` comment was added, no `%s → %1$s` positional
placeholder was rewritten, no `Strings.php`/`DocsLinks`/registry source was touched. The note
remains **(open)** and is NOT flipped to resolved.

**Lesson change** — `schema-generation-invariant` (w3) summary sharpened in
`lessons/index.yaml` to name the shell/Make generator instance (`make-pot`/`check-pot` via
`bin/generate-pot.sh` emitting the committed `.pot` under a Makefile freshness target)
alongside the existing npm `generate:schema` / `generate:tokens` instances, so the lesson's
generator-agnostic scope reads across the toolchain boundary (Node scripts AND Make/shell
recipes). The detail file `lessons/schema-generation-invariant.md` was updated to match (new
instance added to the "What we learned" body and "When it applies" list). No weight change
(3 remains). `premium-suite-default-test` unchanged.

**Template change** — `templates/evaluator/prompt.md` § Scope-Containment Check amended: added
a factoring-exception clause naming a lesson-mandated *factored* artefact (a new shared
script/module directed by a lesson such as `schema-generation-invariant`) as an allowed
deliverable, not scope creep — so the evaluator does not momentarily read it as a
scope-containment violation. Evidence: the srf-6-1 evaluator had to write a reconciliation
paragraph for the new `bin/generate-pot.sh` against a scope clause that omitted it.

---

## Deferrals

The underlying i18n-polish source remediation (adding `/* translators: */` comments for the
15 free + 1 pro warnings; converting `%s %s` → `%1$s %2$s` positional placeholders for the
7 free warnings) stays **deferred** to a future dedicated i18n-polish task outside this spec's
remaining scope. Both categories are byte-changing to the committed `.pot` and would desync
the baseline the `check-pot` guard now protects; they must not be folded into a reshape or a
note-tracking pass. This is the explicit boundary of Decision 1.

---

## Coordination Notes

This canonical marker consolidates and supersedes the two fragmented forms of the srf-2-2
i18n-polish carry-forward. It is the single source of truth for the future i18n-polish task.

COORDINATION-NOTE (open): [srf-2-2 → future dedicated i18n-polish task; CONSOLIDATES the original 23-warning form at progress/session-005.md:70 and the narrowed pro-only form at session-016/017/018/019] section-editor-kit + section-editor-kit-pro — 23 make-pot audit warnings require byte-changing source fixes, all still **(open)** and unresolved: (a) 15 free missing-`translators:`-comment + (b) 7 free unordered-placeholder (`%s %s` → `%1$s %2$s`) in the free `Strings.php` string/gettext-call surface (reshaped in Phase 4, keyed-array container; msgid bytes preserved), and (c) 1 pro missing-`translators:`-comment on `versionGuardNotice` at `section-editor-kit-pro/includes/Strings.php:77` (relocated from the old method's `:33` during the Phase 5 reshape; warning text identical). None of the 23 were incidentally resolved by the Phases 3–5 reshape — the phase-6 review confirmed the free (115) and pro (33) msgid + msgid_plural SETs are byte-identical (net-zero) to the Phase 2 baseline `94cec64a`. Both fix categories change `.pot` bytes (translators comments add `#.` extracted-comment lines; positional-placeholder rewrites change msgids) and therefore MUST NOT be applied inside a reshape or note-tracking pass — they would desync the baseline the `check-pot` freshness guard protects. Owner: a future dedicated i18n-polish task (outside string-registry-and-php-floor's remaining scope; only Phase 999 closure remains). The owner should re-run a diagnostic `wp i18n make-pot` (WITHOUT `--skip-audit`) to obtain the exact current line numbers, since source locations shifted during the reshape.

**Open coordination notes sweep**: `rg 'COORDINATION-NOTE \(open\)' progress/` returns the
prior per-phase re-carries (historical, left unchanged) plus this new canonical consolidated
marker. The consolidated marker is the authoritative remaining inventory; the fragments remain
only as the historical audit trail of how the note was carried forward.

---

## Validation

**Type-check / Lint / Test / Build**: N/A — this review-fix touched only spec-local progress
markdown, `lessons/index.yaml`, `lessons/schema-generation-invariant.md`, and
`templates/evaluator/prompt.md`. No TypeScript, PHP source, or `.pot` byte was touched.

**Scope containment**: `git diff -- '*.pot'` is empty (no `.pot` change); no `Strings.php`,
`DocsLinks`, `ArrayRegistry`, registry call site, or test file was modified.

**Consolidation greppability**: `rg -n 'COORDINATION-NOTE \(open\)' progress/session-020.md`
returns the single canonical consolidated marker.

**Template catalogue sync (`templates/composition-diagram.md`)**: reviewed, no changes needed
— no template file was added, renamed, or removed; the only template edit was an in-place
clause amendment to the existing `templates/evaluator/prompt.md`, whose catalogue subsection
and purpose are unchanged.

---

## Lessons Applied

No lessons were *applied* as pattern executions. `schema-generation-invariant` was edited as a
catalogue-owner summary sharpening (Decision 2), not applied to code.

---

## Handoffs and Recommendations

L1 is remediated as a note-tracking consolidation (single canonical `(open)` marker restating
the full 23-warning inventory), and both approved catalogue edits are applied inline. The note
remains correctly **(open)** with the byte-changing source fix deferred to a future
i18n-polish task. A re-review is recommended to confirm: (1) the consolidated marker greps as
a single canonical token restating all 23 warnings, (2) no `.pot` byte or source file changed,
and (3) the lesson-summary and evaluator-template edits landed as described. After
confirmation, the Phase 6 review is passed and the spec advances to Phase 999 (full-spec
review + closure).

---
