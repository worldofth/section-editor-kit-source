# Review Fix: Full-Spec Review

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: picker exposes structural types | High | Corrected in spec (code unchanged) | Per human decision: spec was wrong, code is right. Rewrote spec.md lines 82–84 to make `tab`, `children`, `sections` first-class selectable field types. No picker filter added. |
| M2: no cache on `loadFieldTypes()` | Medium | Fixed | Added per-request `$fieldTypesCache` property keyed by directory path in `AdminPages`. Cache is seeded on first call and reused for subsequent renders within the same request. Missing-directory result is also cached to avoid redundant `is_dir()` stats. |
| M3: inconsistent file-mode on `.wce.yml` write | Medium | Fixed | Added `@chmod($configPath, 0644)` after the `file_put_contents` call in `handleCreateConfig()`. Matches the explicit `0755` used for the adjacent `mkdir` calls and eliminates umask-driven variation across hosts. |
| L1: `metaConfig` variable rename | Low | No-op (already clean) | `rg metaConfig` across `site/web/app/plugins/wp-component-editor/includes/` returns zero matches. The residual names the review report cited no longer exist — they were removed during Phase 8 cleanup (`86c1dc3`). No rename needed. |
| Spec A1–A5 Assumption Validation Log | — | Fixed | Updated all five rows in `spec.md` from `Pending` to `Validated`, with phase, validation method, and outcome filled in based on phase review evidence. |

## Deferred Findings (from human decision)

| Finding | Severity | Reason |
|---------|----------|--------|
| H1 picker-filter implementation | High | Human rejected — spec was the error, not the code. Corrective action was spec rewrite. |
| M1: runtime-vs-YAML convention doc | Medium | Human rejected — there is no such convention; the YAML file IS the source of truth. |
| L2: `@file_put_contents` suppression | Low | Human deferred. |
| L3: `children.yaml` Layout category | Low | Human deferred — reconsidered alongside spec.md update; children is a layout-composition tool so Layout category stands. |
| L4: `next_task` pointer cleanup | Low | Human deferred — handled by `cev2-final` pipeline. |

## Spec Changes

- `.claude/specs/config-editor-v2/spec.md` (Field-Type YAML Definitions section, ~lines 82–86): rewrote the exclusion list as an inclusion affirmation. `tab`, `children`, `sections` are explicitly called out as first-class picker-visible authoring tools. `hidden` and `section-picker` are documented as runtime-only types that do not have a YAML file.
- `.claude/specs/config-editor-v2/spec.md` (Assumption Validation Log): updated A1–A5 rows from "Pending" / empty to "Validated" with phase, validation method, and outcome for each.

## Code Changes

- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`
  - Added private `$fieldTypesCache = []` property.
  - Modified `loadFieldTypes()` to read/write the cache keyed by directory path (covers both the real deploy path and test-override paths via `setFieldTypesDirectory`).
  - Added `@chmod($configPath, 0644)` after the `.wce.yml` write in `handleCreateConfig()`.

## Lesson Changes Applied

- **Weight bump**: `reconciliation-awareness` 2 → 3 in `.claude/lessons/index.yaml` and added a sentence to `.claude/lessons/reconciliation-awareness.md` documenting the three-phase observation window before codification.
- **New lesson**: `spec-category-assumption-verification` (weight 2, category `process`) — reframed from the originally-recommended "structural-vs-selectable-field-types." The new framing is about verifying spec-author category exclusions against real authoring workflows before locking them in, rather than about filtering structural types. Added `.claude/lessons/spec-category-assumption-verification.md` detail file and appended an entry to `.claude/lessons/index.yaml`; incremented `total_lessons` 21 → 22.

## Template Catalogue Changes Applied

- **New template**: `.claude/templates/generator/add-field-type-yaml.md` — specialised variant of `generator/general.md` with:
  - SectionConfig shape checklist (handle, label, icon, description, category, fields)
  - Picker-visibility rule stated as "all YAMLs in `configs/field-types/` appear in the picker; there is no filter"
  - Canonical category list (Text, Selection, Range, Color, Date & Time, Icon, Layout, Compound, WordPress Media, WordPress Relational, WordPress Content) — with `Layout` explicitly including `tabs`, `repeater`, `children`, `tab`, `sections`
  - Common-fields block pattern (copy-from-peer guidance rather than re-authoring)
  - Round-trip coverage reminder (flag transformer-extension needs in the handoff)
- **Backport to `generator/refactor.md`**: added "Predecessor Output" and "What Stays" subsections under Context, capturing the pattern from cev2-5-1, cev2-6.5-7, and cev2-8-1.
- **Augment `review/phase-review.md`**: added an Analysis Dimensions bullet for "Assumption validation log" — reviewers now explicitly check whether any spec assumption that was validated in the phase has been recorded in spec.md's log, and flag an unchanged "Pending" row as a Medium finding with a small-edit fix.
- **Composition diagram sync**: updated `.claude/templates/composition-diagram.md` — added a new Generator Templates section for `generator/add-field-type-yaml.md` with description and examples, updated the Template Reference list to include the new template and to note that `generator/refactor.md` now embeds Predecessor Output and What Stays sections.

## Validation

| Check | Status | Notes |
|-------|--------|-------|
| type-check | PASS | `tsc -b --noEmit` clean. |
| lint | PASS | `eslint .` clean. |
| test | PASS | 1540 tests across 92 files passing (Vitest). |
| build | PASS | Vite build succeeded (premium profile). |
| php-test | PASS | PHPUnit 316 tests / 1095 assertions, all passing. |

## Complexity Assessment

Inline execution path. Three files changed in the plugin (`AdminPages.php`) and in `.claude/` (spec.md, lessons, templates). No tests needed rewriting — the cache change is transparent to existing `loadFieldTypes()` tests because `setFieldTypesDirectory` produces distinct cache keys, and the chmod addition is a no-op for test paths that do not invoke `handleCreateConfig`. Well within the inline-fix threshold.

## Recommendation: Re-Review

Recommend re-running the full-spec review after this fix lands to verify H1 closure via spec rewrite, the Assumption Log update, and the catalogue changes. The re-review should scope its diff to the review-fix commit (single commit expected).
