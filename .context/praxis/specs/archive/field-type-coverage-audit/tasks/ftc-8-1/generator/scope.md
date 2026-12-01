# Scope — ftc-8-1

This file enumerates the EXACT set of field types this task adds to the free-tier kitchen-sink fixture and the EXACT set this task does NOT touch. The list is drawn from ftc-1-1's coverage table at `.context/praxis/diagrams/architecture/field-type-coverage.md` filtered for `tier=free` + `kitchen-sink: ❌` and reconciled against ftc-7.5-1's tier reclassification (block-padding, link, icon are now free-tier).

## In scope (26 field types)

Add one entry per type to `tests/e2e/fixtures/sections/kitchen-sink-free.yaml`'s `fields:` array, and extend the corresponding Chain 1 + Chain 4 assertions in `tests/e2e/free/kitchen-sink.spec.ts`:

1. `email`
2. `number`
3. `url`
4. `password`
5. `select`
6. `radio`
7. `checkbox`
8. `switch`
9. `button-group`
10. `hidden`
11. `color`
12. `calendar`
13. `datetime`
14. `date-range`
15. `time`
16. `range`
17. `image`
18. `file`
19. `gallery`
20. `wysiwyg`
21. `children`
22. `repeater`
23. `tabs`
24. `sections`
25. `block-padding` (compound; reclassified free in Phase 7.5)
26. `link` (compound; reclassified free in Phase 7.5)
27. `icon` (reclassified free in Phase 7.5)

(That is 27 because `link`, `icon`, and `block-padding` are part of Phase 7.5's free reclassification but were not in the original "21 missing" count; the canonical authority is `.context/praxis/diagrams/architecture/field-type-coverage.md` rather than this list — re-read the table at runtime per `handoff-runtime-read` if a discrepancy surfaces.)

## Out of scope (intentional absences — keep absent)

These three free-tier field types remain absent from the kitchen-sink. They are intentional system-only field types that should not be authored by an end-user via the picker, and authoring them inside a kitchen-sink section would be misleading:

1. `auto-uuid` — automatic UUID assignment; system-managed
2. `migration-path` — internal migration metadata; not user-authorable
3. `section-picker` — meta-control for global-section selection; surfaced elsewhere

## Existing kitchen-sink-free.yaml content (do not duplicate)

Two free-tier field types are already in `tests/e2e/fixtures/sections/kitchen-sink-free.yaml`:

1. `text` (handle: `heading`)
2. `textarea` (handle: `body_text`)

Plus a third `text` entry (handle: `button_label`). Preserve these three entries verbatim — do NOT replace or restructure them. The 26 new entries are appended to the existing `fields:` array.

## Premium-tier types (out of scope for this task — handled by ftc-8-2)

DO NOT add these to `kitchen-sink-free.yaml`. They are reserved for `kitchen-sink-premium.yaml` in the sibling task `ftc-8-2`:

- `post-object`, `taxonomy`, `user`, `menu` (relational)
- `address`, `map`, `location` (compound — premium tier per Phase 7.5)
- `oembed` (compound — premium tier)
- `global-section` (added by Phase 6)
- `shortcode` (added by `wpi-6-3`)

## Reachability claim — verify before authoring

Per `regression-net-chain-pair-and-reachability` (weight 4): before authoring a Chain 1 Layer-2 / Chain 4 Layer-3 assertion against a new field type, verify the data flow from fixture YAML → React render → DOM is reachable for THAT type. Two checks per field:

1. **React component exists**: rg `'<type-name>'` (in single quotes) against `src/components/FieldRenderer.tsx` — the field type must appear in the switch/registry.
2. **Free-tier loader-eligible**: the field type's YAML lives in `site/web/app/plugins/wp-component-editor/configs/field-types/<type>.yaml` (free directory). Confirm via `ls site/web/app/plugins/wp-component-editor/configs/field-types/<type>.yaml` per field.

If either check fails for a given field type, that field is unreachable from the free Docker site and adding its Chain 4 / Chain 4.3 assertion will silently fail. Surface as an out-of-scope blocker per `out-of-scope-validation` (weight 5) rather than authoring a dead assertion.
