# Audit Procedure — cef-7-1: Field-Type Inventory & Render-Path Audit

This is a **read-only** audit. The deliverable is a single named markdown document at `tasks/cef-7-1/handoffs/render-path-audit.md`. No source files are mutated. The snapshot → mutate → restore steps from the canonical audit-procedure-template are stripped because nothing is being changed in this audit.

## Repository-specific paths (current — verify at runtime)

- **Field-type YAMLs**: `site/web/app/plugins/wp-component-editor/configs/field-types/`
- **Sage block templates** (Blade + YAML pairs): `site/web/app/themes/sage/resources/views/blocks/`
- **PHP transformer**: `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php`
- **Main content-type config** (where the user wants kitchen-sink registered eventually): `site/web/app/themes/sage/config/post-types/main.yaml`
- **cef-4-3 hidden-field implementation**: read its generator-result handoff at `.claude/specs/config-editor-fixes/tasks/cef-4-3/handoffs/generator-result-*.md` (latest iteration) for line citations and shape

## Step 0 — Prerequisites

1. `git status` shows a clean working tree. If uncommitted changes exist, surface to the human — do not contaminate the audit with unrelated edits.
2. The deliverable file path is `tasks/cef-7-1/handoffs/render-path-audit.md` and does not yet exist.

Record the working-tree-cleanliness assertion in the deliverable's Method section.

## Step 1 — Enumerate field-type YAMLs

`ls site/web/app/plugins/wp-component-editor/configs/field-types/` and capture the list. For each file, read it (use offset+limit for very large ones) and capture:

- `handle` (the field type's identifier)
- `label`
- `category` (one of the canonical categories — see `templates/generator/add-field-type-yaml.md` for the list)
- `hiddenFromPicker` (boolean — `child-section` should be the only YAML with this set true; flag any others)
- Whether the YAML has any `value:` declarations on its `fields:` entries (this is what "config-set default" means — values baked into the YAML rather than entered by the author)
- Whether the YAML's primary value is scalar (`text`, `number`, `select`, `hidden`), repeater-of-strings (`post-object`, `link.types`, `address.countries`), or compound (most others — `address`, `image`, `link`, `color`, `block-padding`, etc.)

Read field-type YAMLs in batches via parallel Read calls — most are small.

## Step 2 — Enumerate Sage Blade consumer templates

`ls site/web/app/themes/sage/resources/views/blocks/` and capture all `.blade.php` files. For each, read it (or grep for ACF/template-rendering accessors if the file is large) and identify which field handles it consumes. Common accessor patterns:

- `get_field('handle')` (ACF)
- `$block['data']['handle']` (Blade Block native)
- `the_field('handle')`, `get_sub_field()`, etc.

Capture per Blade file: which field-type handles are read and how (one accessor pattern per row). For Blade files with no obvious field reads (pure layout templates), note "no field consumption".

For YAMLs that have a `.blade.php` sibling at the same path stem, treat them as a section-template pair — the Blade consumes fields declared in the sibling YAML.

## Step 3 — Trace the `hidden` field type's render path

The human's headline concern: the `hidden` field type stores a config-set value (added in cef-4-3); does that value reach the rendered Blade template?

Trace mechanically:

1. Read `site/web/app/plugins/wp-component-editor/configs/field-types/hidden.yaml` — identify the field's storage shape and the role of its `value:` declaration.
2. Read `cef-4-3`'s generator-result handoff (latest iteration) at `.claude/specs/config-editor-fixes/tasks/cef-4-3/handoffs/generator-result-*.md` — capture the cited `ConfigTransformer.php` lines for the hidden field's load and save paths.
3. Read those `ConfigTransformer.php` lines to confirm what gets emitted to the underlying ACF/post-meta storage.
4. If you find a Blade file that consumes a field declared as `type: hidden` in a section YAML, trace whether the config-set value would be available via the standard ACF accessor.
5. If you cannot find a consumer, that itself is a finding (write it as "no template consumer found for `hidden` field type — config-set value's render path is currently unverified").

Do NOT speculate beyond what you can confirm by reading code. Honest uncertainty ("Unknown — to be located during downstream triage") is safer than fabricated precision.

## Step 4 — Cross-reference the existing showcase fixtures

Read `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` and `content-22.yaml`. For each field-type handle that appears in either fixture, mark it as "has implicit live coverage" in the per-type table — this informs cef-7-2's kitchen-sink scope (we don't need to redundantly cover types already exercised).

For each field-type handle that does NOT appear in either fixture, mark it as "no live fixture coverage" — these are the priority types for the kitchen-sink to introduce.

## Step 5 — Compose the deliverable

Write `tasks/cef-7-1/handoffs/render-path-audit.md` with this structure:

```markdown
# Field-Type Inventory & Render-Path Audit

**Audit date**: [YYYY-MM-DD]
**Auditor**: cef-7-1 generator
**Working tree at audit start**: clean
**Method**: read-only inventory of field-type YAMLs, Sage Blade consumer templates, and the cef-4-3 hidden-field implementation; cross-referenced against showcase.yaml and content-22.yaml for live coverage; no fixture mutated.

## Summary

- [N] field-type YAMLs total
- [N] with config-set defaults (`value:` declarations)
- [N] with verified render path (template consumer found + accessor confirmed)
- [N] with unverified render path (no consumer found OR accessor pattern unclear)
- [N] currently covered in showcase.yaml or content-22.yaml
- [N] not covered in any live fixture (priority for kitchen-sink in cef-7-2)
- `hidden` field render path: [verified | unverified | partial — see special-case section below]

## Per-Field-Type Inventory

| Handle | Category | Storage Shape | Has config-set default? | Live fixture coverage | Render path verdict | Notes |
|---|---|---|---|---|---|---|
| [handle] | [category] | scalar/repeater/compound | yes/no | showcase / content-22 / none | verified / unverified / no-consumer | [optional notes] |
| ... | | | | | | |

(One row per field-type YAML in `configs/field-types/`. Sort by category then handle.)

## Hidden Field — Special Case Analysis

[For the `hidden` field type, write 1–3 paragraphs documenting the trace from cef-4-3 implementation through ConfigTransformer load/save to whatever template consumer (or non-consumer) was found. Cite specific file:line references. If no consumer was found, state that plainly — it is itself a finding. If the trace is ambiguous, state where the ambiguity arises and what would resolve it.]

**Render-path verdict for `hidden`**: [verified-consumer-found | no-consumer-found | partial — saved to ACF but no read in any Blade]

**Suspected source location for any concerns**: [file:line citations]

## Recommendations for cef-7-2 (Kitchen-Sink Authoring)

[Brief — 5-10 bullets. The kitchen-sink section in cef-7-2 should include at minimum: every field type marked "no live fixture coverage" above, the hidden field with a config-set value, and any field type whose render path verdict is "unverified" or "no-consumer" (so cef-7-3's browser validation can confirm or refute the gap). Do not author the kitchen-sink itself — that's cef-7-2's job.]

## Out-of-scope observations

[Anything noticed during the audit that is NOT within this audit's primary scope but a human should know about. Examples: a field-type YAML with malformed structure, a Blade template that references a non-existent field handle, a stale or misleading comment in ConfigTransformer.php. Do NOT fix any of these. Document them here so downstream tasks can triage.]
```

## Step 6 — Self-check before handoff

Before writing the generator-result handoff:

- The deliverable file exists at `tasks/cef-7-1/handoffs/render-path-audit.md` and is non-empty.
- The per-field-type table has one row per YAML in `configs/field-types/`.
- The Hidden Field special-case section is present.
- The "Out-of-scope observations" section is present (possibly empty).
- The Method section asserts the pre-audit working tree was clean.
- `git status` reports only the deliverable, the generator-result handoff, the process-reflection, and possibly screenshots — no source code, no fixture, no template, no other spec file.
- `git diff <any-source-file>` is empty (no source files mutated).

If any check fails, fix only the deliverable file. Never edit source code to make a check pass.

## Out of scope (do NOT do)

- Authoring the kitchen-sink section YAML or Blade template — that's cef-7-2.
- Registering the kitchen-sink under `main.yaml` — that's cef-7-2.
- Running browser tests against any rendered output — that's cef-7-3.
- Fixing any drift, malformed YAML, or stale code you happen to notice during the audit — log under "Out-of-scope observations" and move on. The `out-of-scope-validation` lesson governs this — do not silently fix.
- Excluding any field type as "structural / not user-facing" without evidence — list every YAML in the per-type table even if its render verdict is "no rendered value" (e.g., `tab`, `tabs`, `sections` are containers; log them as "container-only, no rendered value of its own"). The `spec-category-assumption-verification` lesson governs this.
