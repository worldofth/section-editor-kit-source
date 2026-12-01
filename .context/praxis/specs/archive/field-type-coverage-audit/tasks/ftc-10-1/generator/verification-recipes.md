# Per-Touchpoint Verification Recipes

Pass 2 of the audit confirms each cell of the coverage table against an independent re-read of source-of-truth files. This file lists the deterministic `ls`/`rg`/`Read` commands per column. Run from the project root (`/data/projects/wp-component-editor/`).

The commands are deterministic — they produce machine-checkable evidence. Cite the evidence in your handoff under each cell's status claim.

## Column 1 — Field type handle (row identity)

```
rg -n '^\s+\|\s+'\'  src/types/index.ts | rg "'" | head -50
```

Actual source-of-truth file:line range for the `FieldType` union: `src/types/index.ts:39-65`. Read this range and enumerate the 43 union members; the coverage table's row count must equal the union member count.

## Column 2 — Tier (free / premium)

Combine FIELD_GROUPS (group → handle list) with build-profiles to determine tier per handle.

```
# Group → handle mapping
rg -n 'FIELD_GROUPS' vite-plugins/feature-flags.ts

# Group enablement in free build
cat build-profiles/free.yaml

# Group enablement in premium build
cat build-profiles/premium.yaml
```

Tier rule: a handle is `free` if its group is enabled in `build-profiles/free.yaml` OR if a per-field override (e.g., `fields: wysiwyg: true`) explicitly re-enables it, OR if the handle is in no group (system field). Otherwise `premium`.

Per-field override surface (free):

```
rg -n 'fields:' build-profiles/free.yaml -A 10
```

## Column 3 — Eager / Lazy

```
rg -n 'EAGER_FIELD_COMPONENTS|LAZY_FIELD_COMPONENTS' src/components/FieldRenderer.tsx
```

Read the matched lines and the surrounding map definitions. `eager` = key in `EAGER_FIELD_COMPONENTS`; `lazy` = key in `LAZY_FIELD_COMPONENTS`; otherwise `N/A` (layout/control-plane handles, or `tab`).

## Column 4 — React component

```
ls src/components/fields/
```

For each handle, the expected component path is `src/components/fields/<PascalCase>Field.tsx`. `tab` has no component by design (consumed by `TabsField`). All other handles must have a file present.

## Column 5 — ALL_KNOWN_FIELD_TYPES

```
rg -n 'ALL_KNOWN_FIELD_TYPES' src/components/FieldRenderer.tsx
```

Read the matched Set definition and confirm every handle from the `FieldType` union appears in it.

## Column 6 — COMPOUND_FIELD_TYPES

```
rg -n 'COMPOUND_FIELD_TYPES\s*=' src/components/FieldRenderer.tsx
```

Read the matched Set + the COMPOUND_ARRAY_TYPES spread (if any). Cell value is ✅ if the handle is in COMPOUND_FIELD_TYPES (directly or via the array-types spread), `N/A` otherwise.

## Column 7 — Feature flag (ambient)

```
rg -n '__FEATURE_FIELD_' vite-plugins/feature-flags.d.ts
```

Read every declaration. For lazy fields in FIELD_GROUPS, `__FEATURE_FIELD_<UPPER_SNAKE>__` should exist. For eager fields in FIELD_GROUPS, the constant is intentionally omitted (group-controlled — `N/A (eager; group-controlled)`). For system fields (not in FIELD_GROUPS), `N/A (system)`.

## Column 8 — Feature flag (define)

```
rg -n '__FEATURE_FIELD_' vite.config.ts
```

Same semantics as the ambient column — for each lazy non-system handle, the `define` block must contain the matching entry.

## Column 9 — Feature group

```
rg -n -A 40 'FIELD_GROUPS\s*=' vite-plugins/feature-flags.ts
```

Read the FIELD_GROUPS map. Each handle's group(s) is the key(s) whose array contains the handle. `address`, `map`, `location` appear in two groups (`compound-fields-premium`, `google-maps`).

## Column 10 — YAML location

```
ls site/web/app/plugins/wp-component-editor/configs/field-types/
ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/
```

For each handle, the YAML file is `<handle>.yaml`. Tier `free` handles → expect file in the free directory. Tier `premium` handles → expect file in the pro directory. `auto-uuid`, `migration-path`, `section-picker`, `tab` → expect missing in both (intentional system absence).

The 39 expected files are: 29 in free + 10 in pro. Confirm the counts:

```
ls site/web/app/plugins/wp-component-editor/configs/field-types/*.yaml | wc -l
ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/*.yaml | wc -l
```

Expected: 29 + 10 = 39 total.

## Column 11 — Kitchen-sink coverage

```
rg -n 'type:' tests/e2e/fixtures/sections/kitchen-sink-free.yaml
rg -n 'type:' tests/e2e/fixtures/sections/kitchen-sink-premium.yaml
```

The kitchen-sink fixtures use `type: <handle>` syntax per field entry. For each handle:
- ✅ (free) if it appears in `kitchen-sink-free.yaml`
- ✅ (premium) if it appears in `kitchen-sink-premium.yaml`
- ✅ (both) if in both
- ❌ if in neither

Expected post-Phase-8 state:
- Free fixture covers 27 free-tier types (the original 3 — text, textarea, link — plus 27 added by ftc-8-1).
- Premium fixture covers 10 premium-tier types (the originals plus 10 added by ftc-8-2).

Intentionally absent: `tab` (control-plane internal), `auto-uuid` (system field), `migration-path` (system field), `section-picker` (internal layout). These remain ❌ with deviation notes.

The `link` row carries the `⚠️ tier-mismatch` annotation from the Phase 7.5 reclassification (link is free-tier but only the premium fixture covered it pre-Phase-8; Phase 8 should have added it to free as well — confirm).

## Cross-cell consistency checks

The feature-flag columns (ambient + define) must agree per handle. If one is ✅ and the other ❌, that is a finding.

The tier column drives the YAML location column: `free` tier handles' YAMLs must be in the free directory; `premium` tier handles' YAMLs must be in pro. A mismatch (free tier handle with YAML in pro, or vice versa) is a finding.

## Dropdown UX fix verification (no column in the table)

```
rg -n 'enabled' src/hooks/usePostSearch.ts | rg -F 'search'
rg -n 'enabled' src/hooks/useUserSearch.ts | rg -F 'search'
```

Both files' `enabled` clause should NOT reference `search` or `trim` or `length`. If a match returns rows where the `enabled` line includes `search`, the dropdown fix has regressed.

The hook fix is recorded in spec.md's Assumption Validation Log (A1, A2), not in the coverage table. Phase 10's audit confirms the fix is still in place but does not add a new column.

## Addition-surface diagram review checklist

Read `.context/praxis/diagrams/architecture/field-type-addition-surface.md`. Confirm:

1. The diagram lists each touchpoint that appears in the coverage table's column set. New columns (or column renames) introduced after Phase 2 must be reflected in the diagram. Specifically:
   - The Phase 7.5 split of `compound-fields` into `compound-fields-free` and `compound-fields-premium` — confirm the diagram does not still mention the singular `compound-fields` group as if it existed.
   - The Phase 3 schema work — confirm the schema column / decision point is present (post-Phase-3 touchpoint).
   - The Phase 4 loader-error-surfacing work — confirm the diagram explains the admin-notice surface (post-Phase-4 touchpoint).

2. If a touchpoint or decision branch is missing, add a targeted update to the diagram. The spec's Phase 10 step authorises this single point of touch — this is the only place where Phase 10 may touch Phase 2's output.

3. Note the touch in the handoff under a "Addition-Surface Diagram Update" subsection so the reviewer can confirm it was intentional and bounded.

## Frontmatter changelog discipline

The coverage table's frontmatter has a `changelog` array. Append a new entry:

```yaml
  - date: <today, YYYY-MM-DD>
    reason: "ftc-10-1: Two-pass audit closure. Confirmed every previously-❌ cell is now ✅ or carries an explicit Deviation note. Recorded intentional system-field absences (auto-uuid, migration-path, section-picker, tab) as confirmed-intentional rather than gaps."
```

Also update the top-level `updated:` field to today's date.

## Output of Pass 2 in the handoff

For each previously-❌ cell, the handoff's Acceptance Reasoning section must cite the evidence command and the observed result. Format:

> **Row `<handle>`, Column `<column-name>`**: previously ❌; now ✅. Evidence: `<command>` returned `<result>`. Pass-1 source: ftc-N-M handoff claimed `<claim>`. Pass 2 confirms.

Or, for intentional ❌:

> **Row `<handle>`, Column `<column-name>`**: ❌ retained. Reason: `<intentional system field / future-spec follow-up / N/A by design>`. Pass 2 confirmed no YAML/component/etc. exists at the expected path. Annotation added inline in the table.
