# Generator Result — cef-3-1: Round-trip Audit

## What was implemented

The round-trip audit ran to completion. `showcase.yaml` was saved through the WordPress config editor UI without crashes (confirming Phase 1's fix remains intact), the diff was captured, every change was categorised by severity, and `findings.md` was produced at `.claude/specs/config-editor-fixes/findings.md`. The fixture was restored to HEAD via `git checkout --` immediately after capturing the diff.

**Headline counts:** 4 data-loss findings, 2 shape-drift findings, grouped cosmetic changes.

**Data Loss findings:**
- **DL-1**: `featureList.sections` inline section objects entirely dropped. The `children` load path treats every element of `sections` as a bare handle string and maps to `{sectionHandle: $handle}` — but inline section objects have no `sectionHandle` key, so all become null and are filtered out on save.
- **DL-2**: `featureList.multiple: true` silently dropped. The transformer uses `childrenMultiple` as the storage key, but `children.yaml` declares the form field as `handle: multiple`. The mismatch means the switch is never populated and `childrenMultiple` is empty on save.
- **DL-3**: `sectionId` (type: hidden) — label, handle value, and description all lost; only `handle: hidden` (a type stub) survives. Root cause: no `hidden.yaml` field-type config exists, so the editor renders zero form controls and reconciliation discards all values before the save reaches PHP.
- **DL-4**: `socialLinks` repeater nested fields entirely dropped; `fields: {  }` written instead. Root cause: `repeater.yaml` declares its `fields` child as type `children` with `sections: []`. React reconciliation discards the loaded Section entries because they don't match any declared section handle. The transformer faithfully serialises the empty post-reconciliation state.

**Shape Drift findings:**
- **SD-1**: `fontSize` select — `display` and `options` keys reordered within the `options` map. Fixed serialisation order in `buildTypeOptionsForConfig` case `'select'` always puts `display` before `options` regardless of source order.
- **SD-2**: Empty repeater `fields` serialised as `{  }` (YAML mapping) instead of `[]` (YAML sequence). Consequence of DL-4; also an independent serialiser issue for genuinely-empty repeater field lists.

**Cosmetic:** Pervasive single-quoting of all previously-unquoted strings (~120+ occurrences); all YAML section-banner comments removed (~20 banners); inter-field blank lines removed (~80+ blank lines); `_id` fields stripped (expected and correct).

## Files changed

- `/data/projects/wp-component-editor/.claude/specs/config-editor-fixes/findings.md` — new file; the categorised findings document produced by this audit
- `/data/projects/wp-component-editor/.claude/specs/config-editor-fixes/tasks/cef-3-1/handoffs/screenshots/save-success.png` — save-success screenshot (task artifact, not committed code)

**Restoration confirmed:** `git diff site/web/app/themes/sage/resources/views/blocks/showcase.yaml` is empty — the file matches HEAD exactly. `git status` shows only the two untracked paths above.

## Deviations

None. The procedure in `audit-procedure.md` was followed exactly: prerequisites verified, pre-save snapshot taken, browser login + save executed, diff captured, findings written, fixture restored via `git checkout --`, status verified.

## Lessons applied

**`out-of-scope-validation`:** Applied behaviourally throughout. Every finding — including DL-3 (missing `hidden.yaml`) and DL-4 (reconciliation wiping repeater fields, whose root cause is in React, not PHP) — was catalogued rather than fixed. The temptation to create `hidden.yaml` or to patch the `sections: []` in `repeater.yaml` was declined. Both are recorded as findings with suspected transformer/config locations. DL-3's out-of-scope observation notes that the missing `hidden.yaml` is a pre-existing gap, not a round-trip regression — surfaced for human decision without acting on it. No code other than `findings.md` was created or modified.
