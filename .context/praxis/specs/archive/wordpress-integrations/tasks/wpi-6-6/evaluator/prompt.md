# Evaluator — wpi-6-6: ShortcodeField React component

You are an evaluator. Five mechanical checks → qualitative review against the 5-touchpoint discipline + bundle tree-shake. No source modifications.

Working directory: `/data/projects/wp-component-editor/`

## Context

- Task folder: `.context/praxis/specs/wordpress-integrations/tasks/wpi-6-6/`
- Validations array: `[type-check, lint, test, build:free, build:premium]`
- Read `.context/praxis/config/commands.json` for canonical command strings.

## Working Directory

Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Phase 1: Mechanical Checks

### Check 1 — type-check

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
```

Particularly susceptible to failure if any of the 5 touchpoints is missing:

- Touchpoint 1 missing (FieldType union): every reference to `'shortcode'` fails with TS2322.
- Touchpoint 2 missing (SectionConfigField variant): narrowing in FieldRenderer.tsx fails.
- Touchpoint 5 missing (schema regen): tests passing but schemas stale; type-check passes but runtime YAML validation rejects.
- `__FEATURE_FIELD_SHORTCODE__` ambient missing: `Cannot find name '__FEATURE_FIELD_SHORTCODE__'`.

### Check 2 — lint

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

### Check 3 — test (Vitest)

```bash
cd /data/projects/wp-component-editor/ && npm run test
```

Vitest runs the entire suite, including the new `ShortcodeField.test.tsx` and the wpi-6-5 `useRegisteredShortcodes.test.ts`. Per `test-failures-never-out-of-scope`, pre-existing failures fail the verdict.

### Check 4 — build:free

```bash
cd /data/projects/wp-component-editor/ && npm run build:free
```

Captures the free-build output. Used in Phase 3 tree-shake verification.

### Check 5 — build:premium

```bash
cd /data/projects/wp-component-editor/ && npm run build:premium
```

Captures the premium-build output. Used in Phase 3 tree-shake verification.

If any of Checks 1-5 fails, skip Phase 2 + Phase 3, verdict `iterate` / `fail` at iter 3.

## Phase 2: Browser Testing

Not applicable — `browser` not in validations. wpi-6-7 owns browser-end-to-end. Set status `not-applicable`.

## Phase 3: Qualitative Code Review

### 3a — 5-touchpoint completeness audit

Run the canonical sweep:

```bash
cd /data/projects/wp-component-editor/ && rg -F "'shortcode'" src/types/index.ts
cd /data/projects/wp-component-editor/ && rg -F '__FEATURE_FIELD_SHORTCODE__' src/components/fields/FieldRenderer.tsx
cd /data/projects/wp-component-editor/ && rg -F "'shortcode'" src/components/fields/FieldRenderer.tsx
cd /data/projects/wp-component-editor/ && rg -F '__FEATURE_FIELD_SHORTCODE__' vite-plugins/feature-flags.d.ts
cd /data/projects/wp-component-editor/ && rg -F '"shortcode"' schemas/component.schema.json
```

Expected matches:

- `src/types/index.ts`: at least 2 (FieldType union + ShortcodeFieldConfig discriminator).
- `FieldRenderer.tsx __FEATURE_FIELD_SHORTCODE__`: exactly 1 (LAZY_FIELD_COMPONENTS guard).
- `FieldRenderer.tsx 'shortcode'`: at least 3 (LAZY_FIELD_COMPONENTS key, COMPOUND_FIELD_TYPES entry, ALL_KNOWN_FIELD_TYPES entry).
- `feature-flags.d.ts __FEATURE_FIELD_SHORTCODE__`: 1 (ambient declaration).
- `schemas/component.schema.json "shortcode"`: at least 1 (proves npm run generate:schema ran).

Missing any of these = touchpoint omission finding.

### 3b — COMPOUND_FIELD_TYPES inclusion

Read `src/components/fields/FieldRenderer.tsx` lines 134-138. Confirm `'shortcode'` appears in the set. Without it, the FieldRenderer coerces the compound `{tag, atts, content?}` value to string at line ~345, destroying the field's data shape on render. This is the canonical pattern global-section already uses.

### 3c — barrel-files compliance (prescribed lesson application)

Per the prescribed lesson `barrel-files` (weight 3), the ShortcodeField import in FieldRenderer.tsx MUST be a direct path import, NOT routed through any barrel re-export. The only approved barrel in this codebase is the lucide icon registry (`src/lib/iconRegistry.ts`).

Run the verification sweep:

```bash
cd /data/projects/wp-component-editor/ && rg -F "./ShortcodeField" src/components/fields/FieldRenderer.tsx
```

Expected: at least one match showing the direct lazy-import shape, e.g.:

```
LAZY_FIELD_COMPONENTS['shortcode'] = lazy(() => import('./ShortcodeField').then((m) => ({ default: m.ShortcodeField })))
```

Also confirm NO barrel-style import exists:

```bash
cd /data/projects/wp-component-editor/ && rg -F "from './index'" src/components/fields/FieldRenderer.tsx
cd /data/projects/wp-component-editor/ && rg -F "from '.'" src/components/fields/FieldRenderer.tsx
```

Both should return zero matches (the existing FieldRenderer.tsx pattern is direct imports per the existing field components — confirm by reading lines 1-28 which import each field component individually).

If a barrel-style import is found (e.g., `from './index'` re-exporting ShortcodeField), this is a Medium finding per the prescribed lesson. Flag and recommend the generator change to direct path.

Additionally check the test file doesn't introduce barrels:

```bash
cd /data/projects/wp-component-editor/ && rg -F "from '.'" src/components/fields/ShortcodeField.test.tsx
```

Zero matches expected.

### 3d — Component prop interface

Read `src/components/fields/ShortcodeField.tsx`. Confirm it takes `CompoundFieldProps` (or equivalent compound-shape interface), NOT `TextFieldProps`. The value is `{tag, atts, content?}`; coercing through TextFieldProps's string assumption is wrong.

### 3e — PortalContainerProvider wrapping

If the component uses Combobox / Popover / Sheet / Dialog / DropdownMenu (any Radix portalled overlay), it MUST be wrapped in `PortalContainerProvider`. Read ShortcodeField.tsx. If a Combobox is rendered without the provider wrap, this is a finding — portalled overlays render outside the plugin's Tailwind scope without the provider.

If the component fell back to a Select primitive (the prompt allows the fallback), same applies — Radix Select uses a popover.

### 3f — Vitest coverage on the 7 named scenarios

`rg -F "it('" src/components/fields/ShortcodeField.test.tsx` (or `it("` for double-quoted) — count should be at least 7. The seven scenarios are:

1. Renders without crashing
2. Tag picker populates from mocked useRegisteredShortcodes
3. Selecting a tag updates value.tag
4. Adding an attribute row updates value.atts
5. Removing an attribute row removes the corresponding entry
6. Typing in content textarea updates value.content
7. Empty content omits the content key

Spot-check at least three test bodies to confirm the assertions match the scenario names.

### 3g — `vi.hoisted` usage

`rg -F 'vi.hoisted' src/components/fields/ShortcodeField.test.tsx` — at least one match (for the useRegisteredShortcodes mock).

### 3h — Build tree-shake verification (Bundle invariants)

After Check 4 (build:free):

```bash
cd /data/projects/wp-component-editor/ && rg -F 'ShortcodeField' site/web/app/plugins/wp-component-editor/dist/
```

Expected: ZERO matches. The component is gated by `__FEATURE_FIELD_SHORTCODE__` which is false in free; the lazy import block is tree-shaken entirely. If any match surfaces (especially in `dist/assets/main-*.js`), this is the canonical new-symbol-leak finding from `evaluator/prompt.md`'s Build-Invariants section.

After Check 5 (build:premium):

```bash
cd /data/projects/wp-component-editor/ && rg -F 'ShortcodeField' site/web/app/plugins/wp-component-editor-pro/dist/
```

(or against the premium plugin's actual dist path — confirm via `ls site/web/app/plugins/wp-component-editor-pro/dist/`). At least one match expected; the component should appear in the premium bundle.

If the premium build produces no `ShortcodeField` reference, this is a Critical finding — the component shipped but is invisible to runtime.

### 3i — No premature consumer outside FieldRenderer

`rg -F 'ShortcodeField' src/` outside `FieldRenderer.tsx`, the component file itself, and its test file should return zero matches. A premature import elsewhere (e.g., `App.tsx`, a separate compound-fields helper) is a scope-creep finding.

### 3j — Schema diff is mechanical regeneration

`git diff schemas/` should show ONLY entries related to the new `'shortcode'` field type. The schemas are JSON Schema; the diff will be moderate (several dozen to several hundred lines). If the diff includes unrelated changes (other field types, structural reshape, deletions), the generator likely ran `npm run generate:schema` against an inconsistent source-of-truth — investigate.

### 3k — Scope containment

`git status`. Expected:

- `src/types/index.ts` (FieldType + SectionConfigField variant)
- `src/components/fields/FieldRenderer.tsx` (3 entries: LAZY_FIELD_COMPONENTS + COMPOUND_FIELD_TYPES + ALL_KNOWN_FIELD_TYPES)
- `vite-plugins/feature-flags.d.ts` (ambient declaration)
- `src/components/fields/ShortcodeField.tsx` (new)
- `src/components/fields/ShortcodeField.test.tsx` (new)
- `schemas/component.schema.json` (regenerated)
- `schemas/post-type.schema.json` (regenerated; may be no-op if shortcode field isn't post-type-relevant)

Any PHP file, any build profile, any other source file modified is a Boundaries violation.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks pass + tree-shake correct + no qualitative issues | `pass` |
| Any mechanical check fails, iter < 3 | `iterate` |
| Same, iter = 3 | `fail` |
| Touchpoint omission OR tree-shake failure OR qualitative issues, iter < 3 | `iterate` |
| Same, iter = 3 | `fail` |

No baseline-pass exception.

## Process Reflection

`handoffs/process-reflection-evaluator.md`.

## What You Do NOT Do

- Do NOT modify source code.
- Do NOT run `php-test` or browser tests.
- Do NOT run git state-changing commands.

## Output Format

Per `.context/praxis/templates/handoff/evaluator-result.md`.
