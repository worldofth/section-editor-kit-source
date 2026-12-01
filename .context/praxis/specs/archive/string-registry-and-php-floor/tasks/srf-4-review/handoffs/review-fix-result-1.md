# Review Fix: Phase 4 (free Strings reshape) — srf-4-review

Clean APPROVE with **zero code findings**. Per the recorded human-decision handoff (approve all three gates), this review-fix applied **only the approved non-code edits** — one new lesson, one template-catalogue sub-variant plus companion catalogue notes, and the two non-blocking documentation follow-ups. No production PHP, tests, or `.pot` were touched; no `git commit` was run (the orchestrator owns the commit).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| — | — | N/A | 0 code findings at every severity (C/H/M/L all None). No code fixes in scope. |

## Deferred Findings

None. There were no findings to defer. The open srf-2-2 coordination note (23 make-pot audit warnings) remains legitimately `(open)`, correctly owned by a dedicated Phase 6 i18n-polish task — re-carried unchanged, not flipped closed (the placeholder-conversion portion changes msgid bytes and cannot fold into a byte-identical reshape).

## Lesson Changes Applied

- **New lesson `sequential-single-file-reshape`** (category `process`, weight `2`). Wrote `lessons/sequential-single-file-reshape.md` first, then appended the index entry to `lessons/index.yaml` and incremented `total_lessons` **81 → 82** (two-step pattern). Content: the single-file-reshape specialisation of `handoff-runtime-read` (weight 5) — successors in a multi-slice single-file reshape re-read the immediate predecessor's generator-result handoff for the *current* file state (live merge list, already-migrated groups, remaining count) and treat it as authoritative over the plan's frozen per-slice breakdown; the whole file is the deliverable being progressively rebuilt, so the successor needs the progression state, not just corrected line numbers. Origin: srf-4-1/4-2/4-3; Phase 5 will re-exercise it.

## Template Catalogue Changes Applied

- **`templates/generator/refactor.md`** — added a **Registry-Reshape Sub-Variant** section (after the Frozen-Inventory Total-Migration Sub-Variant) for converting one-callable-per-entry statics (a `Strings`/`DocsLinks`-style store) into per-domain keyed-array methods behind a shared strict getter. It binds five disciplines: (1) role-based rename governed by the naming-convention artefact with a rename ledger as the completeness artefact and a three-place-per-entry edit landing in the greppable artefacts; (2) **global** key uniqueness across the merged `entries()` map (flat `array_merge` + group-unqualified `get()` → cross-group collision silently drops the earlier literal; `uniq -d` guard); (3) closures for the `sprintf(__())`/`_n()` parameterized-plural minority keeping gettext calls + translators comments inline for byte-identical make-pot extraction; (4) green-throughout vertical slice across a single sequentially-edited file with predecessor-handoff re-read per `sequential-single-file-reshape`; and (5) **the two catalogued companion candidates** the human approved — the evaluator `.pot`-integrity phase (regenerate + assert msgid-SET identity not byte-identity, plural-pair count, untouched-sibling-`.pot` byte-identity) and the per-method-scoped completeness sweep (per-slice sweep table + aggregate `rg -nP 'Registry::(?!get\b)\w+\(' → zero`). Origin cited srf-3-1 → srf-4-1/4-2/4-3; deferred from srf-3-review, promoted at srf-4-review.
- **Composition diagram sync:** updated `templates/composition-diagram.md` — extended the existing `generator/refactor.md` catalogue entry with the srf-4-review sub-variant paragraph and added a "Suited for" bullet for registry reshapes. **No template file was added, renamed, or removed** (the sub-variant is a section inside the existing `refactor.md`, and the two companion disciplines are catalogued as notes within it, not as new files), so no new subsection or Template Reference entry was required — only the existing entry's prose changed. Verification checklist holds: every `templates/` file still has its catalogue entry; every entry still points to an existing file.

## Non-Blocking Follow-Ups Applied

- **A — AVL A4 flip.** `spec.md` A4 row Current Status **Pending → Confirmed**; Validated When / Validation Method / Outcome updated to record the srf-4-review closure (108-key global uniqueness, `uniq -d` empty, distinct count 108 == 108 ledger rows, role-not-wording spot-check passed) and to note the rule-2 amendment. A5 correctly left **Pending** (Phase 6 full-surface coverage audit).
- **B — naming-convention rule 2.** `conventions/string-key-naming-convention.md` rule 2 rewritten from group-local uniqueness to **global uniqueness across the merged `entries()` map**, with the mechanical reason inline (flat `array_merge` + group-unqualified `get()` silently drops the earlier of any cross-group collision), the "do not defensively group-prefix" guidance kept as the tension to balance, a globally-unique distinguishing-role example (`deleteConfigButton` vs `deleteFieldButton`, avoiding rule 1's `saveConfigButton` wording-echo counter-example), and the global `uniq -d` check. The Discipline section's rule-2 gloss was updated to match. Landed before Phase 5 mirrors the pattern.

## Validation

- **Code changes:** none — lesson / template / spec-doc / convention-doc prose only. No plugin source, tests, or `.pot` touched.
- **Type-check / Lint / Build / Browser:** N/A (PHP-only phase, no TS or user-facing surface).
- **PHP tests / completeness sweep / `.pot` integrity:** N/A for this review-fix (no code surface). All were independently re-derived clean in the review step and remain valid: both suites green (free 606/3188/1-skip, premium 281/1382), aggregate old-form sweep zero (exit 1), free msgid set invariant with 2 plural pairs, pro `.pot` byte-identical.
- Per the review-fix template's post-closure-audit clause: no runtime source changed, so no closure gate set re-run was needed.

## Progress Documentation

Wrote `progress/session-014.md` (`type: review-fix`) and registered it in `progress/index.yaml` (`total_sessions` 13 → 14, `last_session` 13 → 14, session entry appended with `lessons_applied: [sequential-single-file-reshape]`).

## Recommendation

Recommend a **re-review** to verify the remediation landed. All edits are non-code (lesson index + detail file, `refactor.md` sub-variant + composition-diagram sync, `spec.md` A4 Confirmed, convention rule 2 global-uniqueness), so re-verification is a documentation read, not a gate re-run. Phase 4 is complete and unblocks Phase 5.
