# Deliverable Structure — cef-8-authoring-audit.md

The deliverable file is `handoffs/cef-8-authoring-audit.md`. It has the following required sections, in order.

## Frontmatter / Header

```
# Config-Editor Field-Type Config-Edit Form Audit

**Audit date**: YYYY-MM-DD
**Auditor**: cef-8-1 generator
**Method**: (one or two sentences describing the UI walk + test-bed strategy used)
**Working tree at start**: clean — `git status` output summary
**Strategy**: A (create flow) or B (scratch copy)
**No-save assertion**: confirmed no Save button was clicked during the audit
**Fixture integrity assertion**: `git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` empty at end; `git diff configs/field-types/` empty at end
```

## Summary

Headline counts (derived from the per-type audit table):

- Total field types inspected: N
- **OK**: N (comma-separated handles)
- **Partial**: N (comma-separated handles)
- **Broken**: N (comma-separated handles)
- **Untestable**: N (comma-separated handles, with the missing-dependency reason)

Plus a one-line verdict: "Arc B authoring can start [immediately | after cef-8-2 fixes M of these N forms | only after a significant form-authoring overhaul]."

## Per-Field-Type Audit Table

39 rows (or whatever `ls configs/field-types/ | wc -l` reports at runtime). Columns:

| Handle | Category | Common-options? | Verdict | Notes |
|---|---|---|---|---|

- **Handle**: e.g., `address`, `button-group`, `children`
- **Category**: copied from the field-type YAML's `category:` key (Text, Selection, Layout, Compound, etc.)
- **Common-options?**: "yes (Content+Options tabs)" for fields that declare `showWhen`/`validation`/`adornment`/`triggersPreviewRefresh`; "no (single view)" for `tab`, `tabs`, `sections`; "unknown" if you could not determine
- **Verdict**: OK / Partial / Broken / Untestable
- **Notes**: one line. For OK, brief confirmation ("renders; all sub-keys present; Options tab has 4 handles"). For Partial or Broken, the specific defect in ≤15 words.

Alphabetical order. One row per field-type YAML.

## Findings — Forms Needing Repair

For each non-OK verdict (Partial, Broken), one subsection. If no non-OK findings exist, write "No forms need repair — all 39 config-edit forms are authorable." and proceed to the next section.

Subsection structure per finding:

```
### F-N — <handle> (<verdict>)

**Symptom**: (what goes wrong — e.g., "Save button disabled because required sub-key `type` has no form control")
**Browser evidence**: `handoffs/screenshots/<filename>.png`
**Suspected source location**: `src/components/fields/LinkField.tsx:LinkField` — the config-edit form does not render a control for the `type` sub-key because the component's prop interface does not enumerate it.
**Proposed fix shape**: (one or two sentences — e.g., "Add a Select control for the `type` sub-key to LinkField's config-edit branch; possible values come from link.yaml's type options.")
**Complexity estimate**: 15min / 30min / 1hr / unknown — if unknown, say why (e.g., "may require rendering logic split between content-edit and config-edit modes that LinkField does not currently have")
```

Findings are numbered sequentially: F-1, F-2, ... regardless of severity. Do not prefix with verdict.

## Findings — Untestable Fields

If any field type was marked Untestable, one subsection each. Structure:

```
### U-N — <handle>

**Missing dependency**: (what was missing — e.g., "Google Maps API key not configured")
**Can the form render at all?**: yes / no / partial
**Recommendation**: either defer until dependency is available, or scope a stub-verification approach (e.g., inspect the form's React component instead of the rendered UI)
```

## Cosmetic Observations (Grouped)

Group minor/cosmetic observations by category. Examples:

- **Missing placeholders**: N forms (list handles) — low priority, editor-UX polish
- **Inconsistent label casing**: N forms (list handles) — polish
- **Common-options ordering differs between forms**: …

One or two lines per group; counts + handles, not per-form bullets.

## Recommendations for cef-8-2

This is the formal handoff that scopes cef-8-2. It is the single most important section of the deliverable.

```
### Fix batch scope

Items requiring a fix before Arc B authoring can proceed (ordered by cef-8-2 priority):

1. F-N (handle): proposed fix shape — complexity estimate
2. F-N (handle): proposed fix shape — complexity estimate
...

Total estimated complexity: X hours

### Recommended structure for cef-8-2

- **If total estimated complexity <= 2hr**: cef-8-2 proceeds as a single coordinated-fix task with the above findings bundled. Advisory template unchanged (coordinated-fix.md).
- **If total > 2hr and fixes share a root cause**: cef-8-2 proceeds as a single task but the human should consider splitting before dispatch.
- **If total > 3hr or fixes span unrelated root causes**: recommend the human re-run `/create-tasks` against this audit, decomposing cef-8-2 into sub-tasks (e.g., cef-8-2a, cef-8-2b, …). Name the suggested decomposition.
- **If all 39 forms are OK**: cef-8-2 becomes a no-op. Recommend removing it from the plan OR repurposing it as a verification pass; surface the decision to the human.

### Arc-B authoring can start when:

- [ ] Every field type in cef-7-1's kitchen-sink coverage (~35 handles) is OK
- [ ] No Broken forms remain for any field type cef-8-3 intends to author
- [ ] Untestable field types are explicitly deferred or stub-verified
```

Tick the boxes honestly. If any is unchecked, the deliverable's Summary must reflect it.

## Out-of-Scope Observations

Anything noticed during the audit that is not within the cef-8-1 scope but that a human should know about. Examples: bugs in the content-edit form (not the config-edit form), bugs in the PHP save path, bugs in Arc-A Blade consumers. Record them here; do NOT fix them.

If nothing out-of-scope was noticed, write "None."
