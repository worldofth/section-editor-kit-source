# Session 15 — 2026-09-23T00:00:00Z

## Task: srf-4-review - Phase 4 review — free Strings reshape

**Status**: passed  
**Type**: review

---

## Summary

Phase 4 review passed with a clean APPROVE (0 code findings at every severity: Critical, High, Medium, Low). The 108-method free `Strings` reshape across three vertical slices (srf-4-1, srf-4-2, srf-4-3) achieved its terminal state exactly: `use ArrayRegistry;` + `entries()` (flat `array_merge` of 17 per-group methods) + 17 group methods, with zero surviving `public static function` registry methods. All phase-specific focus areas were independently re-verified: aggregate old-form sweep zero (exit 1), global key uniqueness (108-row ledger, `uniq -d` empty), no memoization, `_n()` plural closures preserved inline, free `.pot` msgid-set unchanged (2 plural pairs intact), pro `.pot` byte-identical, both test suites green (free 606/3188/1-skip, premium 281/1382).

---

## Review Findings

### By Severity

**Critical (C)**: None.

**High (H)**: None. Specifically verified absent: no surviving old-form `Strings::method()` call site (repo-wide aggregate zero exit 1), no surviving static registry method in terminal `Strings.php`, no cross-group key collision (108-row ledger with global uniqueness), no memoization (static variable sweep zero), no dropped translators comment or wrapped-later literal, no free msgid-set change, no pro `.pot` diff.

**Medium (M)**: None. The AVL rows A4/A5 were correctly still `Pending` (they narrate only partial srf-4-1/srf-4-2 evidence and explicitly defer definitive closure to this review) — so there is no narrated-but-absent AVL edit to flag; the `spec.md` diff shows exactly the A4/A5 partial-evidence update landed. Key naming was spot-checked against the convention (role-not-wording rule 1) and no wording-echo key was found.

**Low (L)**: None.

### Process Observations

No systemic friction across the three generator tasks. One IDE-latency observation (srf-4-3 noted stale diagnostics on `Strings.php`-adjacent edits) and one low-priority prompt-recommendation (srf-4-3's illustrative test list omitted `AdminPagesTest.php`, which the aggregate-zero sweep correctly surfaced via `enumerate-then-reconcile`). All three generators reported clean container-stack state and zero test/pot friction on first invocation.

---

## Human Decisions

### Decision 1: Code Findings — APPROVE

Reviewer recommendation APPROVE accepted. All 0 findings at every severity (C/H/M/L all None) were approved. No code fixes in scope. Route: review-fix still runs to apply the Decision 2/3 edits and the two non-blocking follow-ups.

### Decision 2: Lessons — APPROVE

Approved: codify a new lesson **`sequential-single-file-reshape`** — "successors in a multi-slice single-file reshape re-read the predecessor handoff for current file state, not the plan." Approved all five prescribed Phase 4 lessons as confirmed applied (`refactors-replace`, `handoff-runtime-read`, `enumerate-then-reconcile-for-completeness-contracts`, `sweep-table-in-handoff`, `test-failures-never-out-of-scope`).

### Decision 3: Template Catalogue — APPROVE

Approved the deferred srf-3-review candidate: promote a `generator/refactor.md` **registry-reshape sub-variant** (role-based rename + ledger, closures for the parameterized/plural minority, green-throughout vertical slice across a single sequentially-edited file). Further approved candidates: the evaluator's `.pot`-integrity phase for i18n reshapes, and the per-method-scoped completeness sweep for multi-slice migrations.

### Non-Blocking Follow-Ups (Approved)

1. Flip the AVL A4 row `Pending → Confirmed` in `spec.md`, recording the srf-4-review closure and noting the rule-2 amendment.
2. Amend `conventions/string-key-naming-convention.md` rule 2 from group-local to **global key uniqueness** across the merged `entries()` map before Phase 5 mirrors the pattern.

---

## Remediation Applied

Per the review-fix handoff (session-014), all approved non-code edits were applied:

### Lesson Changes

- **New lesson `sequential-single-file-reshape`** (category `process`, weight `2`): Wrote `lessons/sequential-single-file-reshape.md`, then appended index entry to `lessons/index.yaml` and incremented `total_lessons` 81 → 82. Content: the single-file-reshape specialisation of `handoff-runtime-read` (weight 5) — successors in a multi-slice single-file reshape re-read the immediate predecessor's generator-result handoff for the *current* file state and treat it as authoritative over the plan's frozen per-slice breakdown. Origin: srf-4-1/4-2/4-3 generator pattern; Phase 5 will re-exercise.

### Template Catalogue Changes

- **`templates/generator/refactor.md`**: Added **Registry-Reshape Sub-Variant** section (after Frozen-Inventory Total-Migration Sub-Variant) binding five disciplines: (1) role-based rename governed by the naming-convention artefact with a rename ledger as completeness artefact; (2) **global** key uniqueness across the merged `entries()` map (flat `array_merge` + group-unqualified `get()` → cross-group collision silently drops earlier literal; `uniq -d` guard); (3) closures for `sprintf(__())`/`_n()` parameterized-plural minority keeping gettext calls + translators comments inline; (4) green-throughout vertical slice across a single sequentially-edited file with predecessor-handoff re-read per `sequential-single-file-reshape`; (5) two catalogued companion candidates — evaluator `.pot`-integrity phase (regenerate + msgid-SET identity not byte-identity, plural-pair count, untouched-sibling-`.pot` byte-identity) and per-method-scoped completeness sweep (per-slice sweep table + aggregate `rg -nP 'Registry::(?!get\b)\\w+\\(' → zero`).

- **`templates/composition-diagram.md`**: Extended existing `generator/refactor.md` catalogue entry with the srf-4-review sub-variant paragraph and added a "Suited for" bullet for registry reshapes. No template file was added, renamed, or removed.

### Non-Blocking Follow-Ups Applied

- **A4 flip**: `spec.md` AVL A4 row Current Status **Pending → Confirmed**; Validated When / Validation Method / Outcome updated to record the srf-4-review closure (108-key global uniqueness, `uniq -d` empty, distinct count 108 == 108 ledger rows, role-not-wording spot-check passed) and to note the rule-2 amendment. A5 correctly left **Pending** (Phase 6 full-surface coverage audit).

- **Naming-convention rule 2**: `conventions/string-key-naming-convention.md` rule 2 rewritten from group-local uniqueness to **global uniqueness across the merged `entries()` map**, with the mechanical reason inline (flat `array_merge` + group-unqualified `get()` silently drops the earlier of any cross-group collision), the "do not defensively group-prefix" guidance kept as the tension to balance, a globally-unique distinguishing-role example (`deleteConfigButton` vs `deleteFieldButton`), and the global `uniq -d` check. The Discipline section's rule-2 gloss was updated to match. Landed before Phase 5 mirrors the pattern.

---

## Deferrals

The open srf-2-2 coordination note (23 make-pot audit warnings: 15 free missing-translators-comment, 7 free unordered-placeholder, 1 pro missing-translators-comment) remains legitimately `(open)`, correctly re-carried to Phase 5/6. The placeholder-conversion portion changes msgid bytes and cannot fold into a byte-identical reshape; it requires a dedicated Phase 6 i18n-polish task (or Phase 5 for the pro portion once pro source is reshaped). No action in this phase.

---

## Lessons Applied

From review-fix: **`sequential-single-file-reshape`** (weight 2) — the srf-4-1/4-2/4-3 generators demonstrated the pattern of successors re-reading the predecessor's generator-result handoff for the current file state. The review recognized this as a reusable discipline warranting codification before Phase 5 mirrors it.

---

## Validation

- **Code changes**: None — review-fix touched only lesson index + detail file, `refactor.md` sub-variant + composition-diagram sync, `spec.md` A4 row, and naming-convention rule 2. No plugin source, tests, or `.pot`.
- **Type-check / Lint / Build / Browser**: N/A (PHP-only phase, no TS/JS touched; review-fix changed no runtime surface).
- **PHP tests / completeness sweep / `.pot` integrity**: All independently re-derived clean in the review step and remain valid (not re-run for this review-fix wave): both suites green (free 606/3188/1-skip, premium 281/1382), aggregate old-form sweep zero (exit 1), free msgid set invariant with 2 plural pairs, pro `.pot` byte-identical.

---

## Next Action

Phase 4 is complete and unblocks Phase 5 (pro Strings reshape, task srf-5-1). The spec's `current_phase` advances to 5 and `next_task` is set to srf-5-1.
