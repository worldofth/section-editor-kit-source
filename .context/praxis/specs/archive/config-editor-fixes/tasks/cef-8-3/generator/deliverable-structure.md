# Deliverable Structure — arc-b-authoring-notes.md

The deliverable is `handoffs/arc-b-authoring-notes.md`. Required sections, in order.

## Header

```
# Arc B Authoring Notes — kitchen-sink-arc-b

**Authoring date**: YYYY-MM-DD
**Author**: cef-8-3 generator
**Working tree at start**: clean — `git status` summary
**Target file**: site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml (NEW)
**Reference fixture**: site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml (Arc A, UNMODIFIED)
**Fixture-isolation assertion**: `git diff kitchen-sink.yaml` empty at end
**main.yaml registration**: required / not-required (+ rationale)
```

## Summary

Counts and verdict:

- Field types authored successfully: N
- Field types blocked (cef-8-1 Broken + cef-8-2 didn't fix): N (list handles)
- Field types blocked (Untestable per cef-8-1 — Maps API, etc.): N (list handles)
- Bugs surfaced during authoring: N (list finding IDs)
- Common-option handles populated on: N field types (list)
- Save action: succeeded / failed (describe)
- Structural-equivalence verdict against Arc A: equivalent / drift-minor / drift-substantial

One-line summary: e.g., "kitchen-sink-arc-b authored successfully with 33 of 35 Arc-A field types; 2 blocked (sections, children — cef-8-1 classified Broken, cef-8-2 halt); 4 bugs surfaced for cef-8-5+."

## Per-Field Authoring Log

One row per handle in the coverage checklist. Columns:

| Handle | Type | cef-8-1 verdict | Authored? | Common-options populated | Notes |
|---|---|---|---|---|---|

- **Authored?**: yes / no (blocked: <reason>) / skipped (untestable)
- **Common-options populated**: comma-separated list of which common-options (showWhen, validation, adornment, triggersPreviewRefresh) — or "none"
- **Notes**: one-line. If authored cleanly, "ok". If blocked or problematic, a brief symptom.

Order alphabetically by handle. Cover every field type in kitchen-sink.yaml.

## Common-Options Coverage

Name the specific field handles that received common-option populations plus which option handles were set on each. This feeds cef-8-4's verification — without this list, cef-8-4 cannot know which round-trips to prioritise.

Example:
- `arcBKsText` — validation.required=true, adornment.pre.icon=info
- `arcBKsTextarea` — showWhenField=arcBKsSelect, showWhenValue=showText
- `arcBKsCalendar` — triggersPreviewRefresh=true

## Bugs Surfaced During Authoring

One subsection per bug (F-N numbering independent of cef-8-1 / cef-8-2 finding numbering — call them B-N for "bug"):

```
### B-N — <field handle> (<verdict>)

**Symptom**: (what went wrong — e.g., "clicking Add Option on the select field crashed the form")
**Browser console error**: (paste verbatim if available; else "no console output")
**Screenshot**: handoffs/screenshots/05-<handle>-bug.png
**Suspected source location**: src/components/fields/<Name>Field.tsx — (symbol name or rationale)
**Blocked authoring of this field?**: yes / no (partial)
**Proposed fix shape**: one or two sentences (as much as you can infer without source-reading)
**Complexity estimate**: 15min / 30min / 1hr / unknown
```

If zero bugs surfaced, write "No bugs surfaced during authoring — all authored field types behaved correctly per cef-8-1's verdicts."

## Fields Blocked from Authoring

Fields from the coverage checklist that you could not author, with reason. Distinguish:

- **Blocked by cef-8-1 Broken + cef-8-2 no-fix**: the field-type's config-edit form is known broken and was not repaired; skipped authoring
- **Blocked by new bug surfaced during authoring**: previously-OK form broke when exercised in this session; the bug is recorded in "Bugs surfaced" and the field was skipped mid-session
- **Untestable**: e.g., Maps API not configured — form renders but cannot complete

One line per blocked field.

## Structural Comparison Against Arc A

Compare `kitchen-sink-arc-b.yaml` vs `kitchen-sink.yaml` structurally:

- **Fields present in Arc A but missing in Arc B**: list handles. Cross-reference the blocked-fields section above.
- **Sub-keys present in Arc A but missing in Arc B**: list `<handle>.<sub-key>`. Example: `arcBKsLink` missing `type: url` — the link form's type control may have been buggy.
- **Shape divergence**: any field where Arc A's storage shape and Arc B's differ. Cite the specific divergence.
- **Cosmetic differences** (grouped with counts): quote style, key ordering, whitespace, YAML comment loss — expected; do not list per-field.

If structural equivalence holds (same fields, same shapes, same sub-keys) aside from cosmetic differences, write "Structurally equivalent — only cosmetic differences (quote style, key ordering, whitespace) observed."

## Recommendations for cef-8-4 + cef-8-5+

The formal handoff section.

### For cef-8-4 (round-trip verification)

- Fields to prioritise in the content-edit flow: any field whose authoring surfaced a quirk, any compound field, any field with common-options populated
- Expected verdicts per cef-7-7's baseline (storage-verified results): list the cef-7-7 must-pass fields that Arc B should also pass
- Known divergences from Arc A that cef-8-4 should expect: list per the structural comparison

### For cef-8-5+ (fix tasks authored post-cef-8-4)

- B-N bugs (from "Bugs surfaced") that need fix tasks: list finding IDs
- Aggregate complexity estimate across all B-N: X hours
- Recommended cef-8-5+ decomposition: single-task if total ≤ 3hr, else split (name the proposed splits)
- Any bug that is BLOCKING for spec closure (i.e., cannot be deferred past Phase 8 review): flag explicitly

### Arc-B success criteria checklist

- [ ] kitchen-sink-arc-b.yaml exists on disk
- [ ] Save action succeeded without error
- [ ] Structural equivalence against Arc A (modulo explicitly documented blockers)
- [ ] Common-options populated on ≥ 3 non-structural field types
- [ ] Every surfaced bug has a screenshot + suspected source location + complexity estimate
- [ ] Every blocked field is explicitly named with reason
- [ ] main.yaml registration decision is documented

Tick honestly. If any box is unchecked, the Summary's one-line verdict must reflect the gap.

## Out-of-Scope Observations

Anything noticed during authoring that is not within cef-8-3 scope but a human should know: bugs in content-edit forms (not config-edit), bugs in the rendered Blade, side effects on other admin pages, etc. Record them here; do NOT fix.

If nothing out-of-scope, write "None."
