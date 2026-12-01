# Feature: config-editor-fixes

## Problem Statement

config-editor-v2 shipped a working WordPress admin UI for editing section and content-type YAML configs, but real-world use surfaced data-loss bugs:

- A hard 500 crash when saving `showcase.yaml` (`Array to string conversion` at `ConfigTransformer.php:1029`), caused by `post_type`/`taxonomy` being arrays in YAML but treated as scalars by the transformer's save path.
- Silent dropping of inline nested sections on `children` fields. The transformer mistreats `children.sections` as if it were a `section-picker` style handle reference, when it should preserve full inline section objects with their own nested fields. The config editor also has no UI to edit these inline nested sections.

The transformer's read-permissive / write-prescriptive asymmetry means other field types may have similar undetected drift. This spec stabilises round-trip fidelity using `showcase.yaml` as the canonical fixture, then adds the missing UI for editing inline nested sections, and finishes with a UX refinement that splits the field editor into Content/Options tabs to reduce visual noise on a per-field basis.

## Epistemic Humility

### What We Know (HIGH confidence)

- Showcase.yaml save crashes at `ConfigTransformer.php:1029` with `Array to string conversion`.
- Cause is `post_type` (and likely `taxonomy`) stored as arrays in YAML but loaded as scalars by editor state, then cast to string on save via `setStringOpt`.
- `children.sections` is mistreated as a handle-reference list (`section-picker` semantics) when it should preserve inline section objects with their own nested fields.
- 34 of 37 field-type YAMLs expose all four common options (`showWhen`, `validation`, `adornments`, `triggersPreviewRefresh`); `tab.yaml`, `tabs.yaml`, and `sections.yaml` expose none.
- Showcase covers 89.5% of field types; missing `children`, `sections`, `hidden`, `section-picker`, and any `triggersPreviewRefresh` examples.
- `children` semantics: inline nested section definitions, NOT handle references. `section-picker` is the field type for handle references.

### What We're Assuming (MEDIUM confidence)

- `taxonomy` exhibits the same crash as `post_type` (research flagged the symmetry but did not confirm via showcase).
- Phase 4's fix scope is moderate (a handful of transformer drift patches) — could be larger if Phase 3 audit surfaces systemic issues.
- A dedicated `child-section.yaml` field-type cleanly expresses the editable shape of an inline child section (label, handle, category, fields) without overloading the regular section editor; PHP's existing auto-injection mechanism handles the recursive field-picker for the inner fields list. Picker-exclusion location (PHP vs React) surfaces during Phase 5 spike.

### What We Don't Know (Questions to resolve)

- Full Phase 4 task list — defined by Phase 3 findings, not knowable now.
- Whether other field types (color, range, link, address, location) have hidden drift in their compound shape transformations.
- Whether the recursive section editor introduces UX problems (deep nesting confusion, breadcrumb clarity).

### How We'll Learn

- Phase 1's evaluator performs a real WordPress save+reload (not just type-check) — exit criterion is end-to-end save success, not "the specific crash stopped throwing".
- Phase 3's audit is the explicit reality-test for the assumption that drift is bounded.
- Phase 5's evaluator round-trips `content-22.yaml` end-to-end through the new UI as the verification case.
- Browser testing in WordPress (not dev harness, per `feedback_no_dev_harness_testing.md`) for all UI-touching phases.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | `taxonomy` crashes the same way as `post_type` on save | Assumed (medium confidence) | Invalidated | 2026-04-15 | Read taxonomy.yaml + showcase.yaml usage during planning | `taxonomy.yaml` models `taxonomy` as a single string and showcase uses it as a single string — no array-as-string crash. Only `post_type` crashes. Phase 1 scope narrows to post-object only. |
| A6 | `post_type` should be a single string per the original design comment | Assumed (medium confidence) | Invalidated | 2026-04-15 | User clarification during planning | Original design comment was an outdated assumption (user confused with post-type config files). `post_type` is correctly an array of WP post-type slugs (e.g., `[posts, pages]`). Phase 1 removes the comment. |
| A2 | Phase 4 scope is a handful of transformer patches, not systemic | Assumed (medium confidence) | Validated | 2026-04-16 | Phase 4 implementation (cef-4-1..5) | Five surgical patches closed all seven findings: two case-branch updates and one reconciliation guard (cef-4-1), two key renames (cef-4-2), one field-type YAML + two transformer cases (cef-4-3), one case reorder (cef-4-4), one serialiser flag (cef-4-5). No architectural changes. |
| A3 | Existing section editor reusable recursively for inline nested-section UI | Assumed (medium confidence) | Refined | 2026-04-15 | Design discussion during planning | Refined to: dedicated `child-section.yaml` field-type expresses the editable shape; PHP's existing field-type auto-injection handles the inner recursion. Picker-exclusion location TBD (Phase 5 cef-5-1 spike). |
| A4 | Tab/tabs/sections are the only field types without common options | Assumed (high confidence — research-confirmed) | Confirmed | Phase 0 research agent #4 | Read all field-type YAMLs | All other 34 expose all four common options |
| A5 | `children.sections` should preserve inline objects, not handle references | Assumed (high confidence) | Confirmed | Phase 0 user clarification | Design intent re-stated | Distinct from section-picker semantics |

**Status Lifecycle:**
- **Assumed (low/medium/high confidence)** -> Initial state
- **Confirmed** -> Evidence supports assumption
- **Challenged** -> Evidence questions assumption but not conclusive
- **Invalidated** -> Evidence contradicts assumption, requires plan change
- **Refined** -> Assumption partially true, needs qualification

**Update Frequency:**
- Review during contemplative pauses
- Update when deviations occur that relate to assumptions
- Review during `/review-spec` invocations
- Final review at project completion

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Fix save crashes | Update `post-object.yaml` to model `post_type` as a repeater of strings (remove outdated single-string design comment); align ConfigTransformer load/save for `post_type` to array shape. Exit: showcase saves and reloads cleanly end-to-end (general coding + browser evaluation) | planned | - | project-plan.md |
| 2 | Extend showcase fixture | Add a `children` field with inline nested sections+fields, a `hidden` field example, and at least one `triggersPreviewRefresh` example to `showcase.yaml` so Phase 3 has full coverage (general coding, lightweight evaluation) | planned | 1 | project-plan.md |
| 3 | Round-trip audit | Save showcase via the config editor, diff against pre-save state, produce a findings handoff categorised by severity (data loss / shape drift / cosmetic). Strict no-fix discipline. Output is a markdown findings document, no code changes (general coding, lightweight evaluation) | planned | 2 | project-plan.md |
| 4 | Fix drift (TBD scope) | Tasks generated post-Phase-3 via `/create-tasks` based on the findings handoff. Includes `children.sections` inline-preservation transformer fix. Scope unknowable until Phase 3 completes (general coding + browser evaluation) | planned | 3 | project-plan.md |
| 5 | Inline nested-section editor UI | Introduce dedicated `child-section.yaml` field-type for editing inline child sections; add `childrenSections` form control to `children.yaml`; exclude `child-section` from the regular field/section picker. Evaluator round-trips `content-22.yaml` end-to-end through the UI (general coding + browser evaluation) | planned | 4 | project-plan.md |
| 6 | Two-tab field editor UX | Implicit grouping: editor hardcodes the common-options set (`showWhen`, `validation`, `adornments`, `triggersPreviewRefresh`) and renders Content/Options tabs for the 34 field types that expose them; `tab`, `tabs`, `sections` stay single-view (React component work, full-suite + browser evaluation) | planned | 5 | project-plan.md |
| 7 | End-to-end render-fidelity validation | Kitchen-sink section fixture authored by hand; round-trip through content-edit + rendered-page path; find and fix render/save bugs (Arc A). Headline case: hidden-field `value:` propagation. Output: `render-fidelity-findings.md` + cef-7-4/5/6 fixes + cef-7-7 verification pass | planned | 6 | project-plan.md |
| 8 | Full end-to-end through the config editor (Arc B) | Close the gap Phase 7 left: author the kitchen-sink section through the WCE config-editor UI (not by editing YAML directly), save via PHP writer, re-load, then round-trip through content-edit + rendered-page. First validation that actually exercises the config-editor surface this spec was created to fix | planned | 7 | project-plan.md |

## Requirements

- `showcase.yaml` saves via the config editor without 500 errors and reloads to the same shape (cosmetic quote/whitespace differences acceptable; structural differences are not).
- Inline nested sections on `children` fields are preserved verbatim through a load + save round-trip.
- The config editor exposes UI controls to edit the inline nested sections within a `children` field, including their nested fields.
- The field editor presents two tabs (Content + Options) for any field type that exposes the common-options set; `tab`, `tabs`, `sections` remain single-view.
- The "common options" list is defined in a single source of truth, co-located with the field registry.

## Architecture Overview

**ConfigTransformer contract becomes honest about array-shaped keys.** `post_type`, `taxonomy`, and `children.sections` are arrays in YAML — they must be arrays in editor state too. No scalar coercion via `setStringOpt`. The corresponding field-type YAMLs (`post-object.yaml`, `taxonomy.yaml`, `children.yaml`) are updated to declare repeater-style controls so the editor renders the correct UI for these array values.

**Inline nested-section editor.** Phase 5 introduces a dedicated `child-section.yaml` field-type that defines the editable shape of an inline child section (label, handle, category, fields). The `children.yaml` adds a `childrenSections` form control whose allowed type is `child-section`. The inner `fields` array on `child-section.yaml` is declared as a children-style field, which means PHP's existing auto-injection mechanism populates the field-picker with all available field-type configs — providing recursive nesting without bespoke React work. `child-section` must be excluded from the regular field/section picker (location identified during Phase 5 cef-5-1 spike).

**Implicit tab grouping.** The editor hardcodes the four common-option handles. When rendering a field-type editor, if the field-type exposes any of those handles, the editor renders Content + Options tabs; otherwise it renders a single view. The hardcoded list lives next to the field component registry (or equivalent) as the single source of truth — when a new common option is introduced, it's added there.

**Showcase.yaml as informal regression canary.** No automated round-trip test harness in this spec. The practice is: save showcase, expect identical shape. Manual but cheap.

## Data Models

No new entities. Existing transformer contract refined for these keys:

- `post_type` (post-object): array of strings on disk; array of strings in editor state. Was: array on disk, scalar coerced in editor.
- `taxonomy` (taxonomy): same pattern as `post_type`.
- `children.sections`: array of full inline section objects (`{label, handle, category, fields, ...}`) on disk; same array of inline section objects in editor state. Was: corrupted to handle-string array on load via mistaken `array_map(fn($handle) => ...)` over full objects.

## Testing Strategy

- **Phase 1, 4, 5, 6**: browser testing in WordPress (per `feedback_no_dev_harness_testing.md`). Dev harness does not exercise the PHP transformer or the WordPress save path; only the WordPress app does.
- **Phase 2, 3**: lightweight evaluation (YAML/markdown only — type-check, lint). No browser testing needed for fixture extension or audit-document production.
- **Phase 5 evaluator**: specifically round-trips `content-22.yaml` through the UI end-to-end as the canonical verification case. Both `multiple` and the inline `sections` tree must survive.
- **Phase 4 validations**: inherited per-task from `/create-tasks` based on Phase 3 findings.
- **Phase 1 root-cause discipline**: the generator must understand WHY the shape mismatch exists (transformer/YAML/editor), not silence the cast. Acceptance criterion is full save round-trip, not absence of the specific exception.

## Acceptance Criteria

- Showcase.yaml round-trips through the config editor without crashes and without structural data loss; cosmetic differences (quote style, whitespace) acceptable.
- `content-22.yaml` round-trips through the config editor preserving `multiple` and the full inline `sections` tree (label, handle, category, nested fields).
- Field editor for any common-options field type shows a Content tab and an Options tab; field editor for `tab`, `tabs`, `sections` shows a single view.
- All phases pass full evaluator validation including browser testing in WordPress where applicable.
- Phase 3's findings handoff exists as a categorised markdown document and informed Phase 4's task list.

## Review Triggers

- After Phase 1 — reality-test the `post_type`/`taxonomy` fix and confirm showcase saves end-to-end.
- After Phase 3 — review the findings handoff before Phase 4 task creation via `/create-tasks`.
- After Phase 5 — verify children round-trip end-to-end through the new UI.
- End of spec — full-spec review per project convention.
