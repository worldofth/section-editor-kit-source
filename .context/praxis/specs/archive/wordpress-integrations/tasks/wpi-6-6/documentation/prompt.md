# Documentation — wpi-6-6: ShortcodeField React component

Use `.context/praxis/templates/documentation/deviation.md` (the generator has architectural latitude on the primitive-availability fallback decision and the attribute-editor UX shape — frame those as deviations).

Working directory: `/data/projects/wp-component-editor/`

## Task Anchors

- `spec_path`: `.context/praxis/specs/wordpress-integrations/`
- `task_id`: `wpi-6-6`
- `task_title`: `ShortcodeField React component (5-touchpoint integration) + Vitest`
- `task_complexity`: `3hr`
- `diagrams`: `[architecture/overall-architecture.md, architecture/recursive-nesting.md]`
- `prescribed_lessons`: `[barrel-files]`

## Steps

### Step 1: Progress Session (Deviation Format)

Write `progress/session-{NNN}.md` per the deviation template's structure.

Required sections:

- **Summary**: ShortcodeField component lands with the full 5-touchpoint integration; bundle tree-shake verified across both profiles; Vitest covers seven scenarios.
- **What was implemented**: enumerate the 5 touchpoints + COMPOUND_FIELD_TYPES + ambient .d.ts + component + tests + regenerated schemas. Group by file.
- **Deviations from Plan**: capture (a) primitive-availability fallback if Combobox wasn't present and Select was used instead; (b) any attribute-editor UX choices (uuid generation library used, row-id encoding scheme, add-button placement). Frame as runtime design choices, not policy violations.
- **Disposition Shifts**: reinforced patterns (5-touchpoint discipline, COMPOUND_FIELD_TYPES inclusion mirrors global-section, lazy-import with feature-flag guard). New patterns: first non-global-section premium compound field — exercises the cross-plugin field-type discovery infrastructure end-to-end for the first time.
- **Lessons Applied**: `barrel-files` (prescribed) + universals (`feature-flag-constants-live-in-two-places`, `schema-generation-invariant`, `vi-hoisted-for-vi-mock-factory`, `mock-referential-stability`, `handoff-runtime-read`).

### Step 2: Progress Index

`type: deviation` (architectural-latitude deviations recorded). `lessons_applied: [barrel-files, ...universals]`.

### Step 3: Task Index

- `wpi-6-6.status: passed`/`failed`.
- `wpi-6-6.failure_count` and `last_failure_reason` per standard rules.
- `current_phase`: 6.
- `next_task`: expected `wpi-6-7` (last Phase 6 implementation task; deps `[wpi-6-6]` now satisfied).

### Step 3a: Assumption Validation Log

Two rows to consider:

- **A4** (`Premium feature-flag system gates new field types the same way existing premium fields are gated`) — **NOW VALIDATABLE**. This task exercises the gate end-to-end: `__FEATURE_FIELD_SHORTCODE__` flag → vite-plugins/feature-flags.ts generates the constant → vite.config.ts define block substitutes → FieldRenderer.tsx LAZY_FIELD_COMPONENTS gate → tree-shake excludes from free build → premium build includes. Update A4's Current Status to `Confirmed`, Validated When to `Phase 6 (wpi-6-6)`, Validation Method to brief description ("Tree-shake check after npm run build:free shows ShortcodeField absent from dist; build:premium shows it present. Same pattern as the existing global-section flag."), Outcome to a one-sentence confirmation.

- **A6** (`Freeform key/value attribute editor is sufficient v1 UX for shortcode field`) — STILL Pending. The component ships with the freeform editor but the live-UX validation happens in wpi-6-7's browser test. Leave Pending; note "Re-evaluate on wpi-6-7 close after CF7 round-trip browser verification."

### Step 3b: Deviation Meta-Counter

Record one or more deviation entries depending on generator outcome. Typical shape:

```yaml
deviations:
  - description: "Primitive-availability fallback: Combobox primitive was/was-not available; component uses {Combobox | Select} for the tag picker. Documented in handoff per react-component.md Primitive-Availability-Check discipline."
    pre_approved: true
    budget_counted: false
    rationale: "react-component.md authorises the fallback; either primitive satisfies the tag-picker UX requirement."
```

If the generator reported additional runtime deviations, append per the canonical shape. Increment `meta.deviation_tracking.current_count` only for `budget_counted: true` entries.

### Step 4: Evaluate Diagrams

Two diagrams associated:

1. `architecture/overall-architecture.md` — read the file; the diagram likely shows FIELD_COMPONENTS or LAZY_FIELD_COMPONENTS. Assess: a new field type added to the registry is a minor-update-needed shape. Invoke `/mermaid-diagram update {path} "Added ShortcodeField to LAZY_FIELD_COMPONENTS (premium-only, gated by __FEATURE_FIELD_SHORTCODE__). Consumes useRegisteredShortcodes hook against GET /wce/v1/shortcodes/registered."`

2. `architecture/recursive-nesting.md` — read the file. The shortcode field is a new leaf field type; it does NOT introduce new recursive descent (the spec's Architecture Overview explicitly notes Phase 6 doesn't introduce recursion). Assess: likely no-impact OR minor-update-needed to note shortcode as a leaf-type entry. Decide per the diagram's current shape.

### Step 5: Commit Message

Commit type: `feat` (new production capability — a new field type ships).

```
[wpi-6-6]: feat - Add ShortcodeField React component with 5-touchpoint integration

Ship the ShortcodeField compound field type. The field stores
{tag, atts, content?} and renders a tag picker (combobox or select
fallback), a dynamic key/value attribute editor with unique row keys
for React reconciliation, and an optional content textarea for
enclosing shortcodes.

5-touchpoint integration: FieldType union + SectionConfigField
variant + LAZY_FIELD_COMPONENTS guard + ALL_KNOWN_FIELD_TYPES set
entry + schema regeneration. COMPOUND_FIELD_TYPES inclusion ensures
the FieldRenderer passes the compound value as-is. Ambient .d.ts
declaration completes the feature-flag-constants-live-in-two-places
pairing introduced by wpi-6-1.

Vitest covers seven scenarios: render, populate from mocked hook,
tag selection, attribute add, attribute remove, content typing,
content-key omission when empty. Build tree-shake verified: free
build excludes ShortcodeField; premium build includes.

The component closes the Phase 6 round-trip for in-editor authoring;
wpi-6-7 will browser-verify the published frontend renders CF7 forms
correctly via the wce_text path (wpi-6-4 fix).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep the placeholder.

### Step 6: Process Reflection

`handoffs/process-reflection-documentation.md`.

## Output Format

Per `templates/handoff/documentation-result.md`. Include diagram-update outcomes if `/mermaid-diagram` was invoked.
