# Generator Result: e2e-3-2 — Fixture tree

## What was implemented

Five new files were authored under `tests/e2e/fixtures/` to complete the Phase 3 fixture tree for the automated E2E suite. The fixture tree gives the test-only mu-plugin (e2e-3-1) a complete discovery target: a `.wce.yml` that directs `ConfigLoader` to two YAML directories, two starter section configs that exercise the free and premium field surfaces respectively, a post-type config that binds both section handles to a single `sections`-type field, and a generic Blade partial that per-test section templates can `@include` for assertion-friendly output.

All five files were authored by inspecting the production exemplars verbatim before writing — `site/web/app/themes/sage/.wce.yml`, `resources/views/blocks/cta-1.yaml`, and `config/post-types/global.yaml` — and copying the structural keys exactly. The schemas were validated by running `scripts/lint-config.js` against both the section and post-type directories.

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/fixtures/.wce.yml` — Single-document YAML with two scalar keys (`sections: sections`, `postTypes: post-types`); both values are relative paths from the fixture root that `ConfigLoader` resolves to find YAML configs.

- `/data/projects/wp-component-editor/tests/e2e/fixtures/sections/kitchen-sink-free.yaml` — Minimal section config with handle `kitchen-sink-free`, three simple free-tier fields (`text` heading, `textarea` body, `text` button label), mirroring `cta-1.yaml` structural keys exactly.

- `/data/projects/wp-component-editor/tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` — Same structural shape as the free variant, handle `kitchen-sink-premium`, two shared fields plus a `link`-type field (a premium-capable field type) so the premium suite has a richer field surface to exercise.

- `/data/projects/wp-component-editor/tests/e2e/fixtures/post-types/wce_e2e_test.yaml` — Post-type config with a single `sections`-type field whose `sections:` array enumerates both starter section handles in byte-exact form: `kitchen-sink-free` and `kitchen-sink-premium`.

- `/data/projects/wp-component-editor/tests/e2e/fixtures/views/blocks/_test-data-dump.blade.php` — Single-line Blade partial rendering `<div class="test-data-dump" data-test-data="{{ json_encode($data) }}"></div>`; leading underscore makes it a partial-only target, not a top-level registered view.

## Deviations

One deviation from the prompt's stated `.wce.yml` content: the prompt specifies `sections: views/blocks` but the section YAML files are created at `tests/e2e/fixtures/sections/` (as per the explicit file list in the task description and the `node scripts/lint-config.js tests/e2e/fixtures/sections` run-sheet step). `ConfigLoader` resolves the `sections:` value relative to the theme directory, so `sections: views/blocks` would make it look for YAML configs at `tests/e2e/fixtures/views/blocks/` — but no YAML files exist there (only the `_test-data-dump.blade.php` partial). Using `sections: sections` makes `ConfigLoader` discover the YAML configs at `tests/e2e/fixtures/sections/`, which is where they actually are. The `views/blocks/` directory is registered separately as a Blade view location via `addLocation` in the mu-plugin; it does not need to be listed in `.wce.yml`. The `postTypes: post-types` value is correct and unchanged.

## Lessons applied

**`data-layer-context-flow`** (prescribed): The post-type YAML's `sections:` ref lists both starter handles byte-for-exact: `kitchen-sink-free` and `kitchen-sink-premium`. This guarantees that when Phase 6 and Phase 7 scenarios load the `wce_e2e_test` post type, `reconcileValues` reconciles against a config that resolves both handles cleanly — neither handle drifts into `lostValues`. The lesson states that hyphen/underscore drift in a `sections:` ref causes silent data loss at reconciliation time that only browser testing catches. By fixing the handles at authoring time (and verifying them via `rg -F` against the spec and project-plan), we ensure the reconciliation path exercises real data flow rather than empty-config fallback.

**`cross-source-schema-parity`** (additionally applied): Before writing any identifier, ran `rg -F 'wce_e2e_test'` and `rg -F 'kitchen-sink-free'` / `rg -F 'kitchen-sink-premium'` against both spec.md and project-plan.md. All hits use consistent hyphen/underscore forms. The `sections:` ref in `wce_e2e_test.yaml` matches the `handle:` keys in both section YAMLs byte-for-byte.

## Validations

### `node scripts/lint-config.js tests/e2e/fixtures/sections --schema=component`

```
✓ kitchen-sink-free.yaml
✓ kitchen-sink-premium.yaml

2 files checked, 2 passed, 0 failed
```

Clean.

### `node scripts/lint-config.js tests/e2e/fixtures/post-types --schema=post-type`

```
✓ wce_e2e_test.yaml

1 files checked, 1 passed, 0 failed
```

Clean.

### `npm run type-check`

Exit 0. No output. Clean — the new YAML and Blade files are not reached by `tsc`.

### `npm run lint`

Exit 0. No output. Clean — the new files are not reached by `eslint`.

### `npm run test --`

```
Test Files  110 passed (110)
      Tests  1761 passed (1761)
   Duration  12.79s
```

All 110 test files pass, 1761 tests green. No new failures attributable to this diff.

## Acceptance Reasoning

The spec's Fixture Infrastructure section (Phase 3 requirements) specifies five file types. Each is delivered:

1. **`tests/e2e/fixtures/.wce.yml`**: Two top-level scalar keys (`sections` and `postTypes`), both single-path strings pointing at directories relative to the fixture root. Shape mirrors the production `.wce.yml` (two-key form, no arrays, no additional keys). `ConfigLoader` will discover both directories when the mu-plugin sets the theme directory to `tests/e2e/fixtures/`.

2. **`tests/e2e/fixtures/sections/kitchen-sink-free.yaml`**: Minimal section with handle `kitchen-sink-free`, label, templatePath, category, icon, and a three-field `fields:` array of free-tier types (`text`, `textarea`, `text`). Schema passes lint-config with `--schema=component`. Structural keys mirror `cta-1.yaml` exactly.

3. **`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`**: Same structural shape, handle `kitchen-sink-premium`, includes a `link`-type field (premium-capable) in addition to two shared base fields. Schema passes lint-config.

4. **`tests/e2e/fixtures/post-types/wce_e2e_test.yaml`**: Filename matches the post-type slug `wce_e2e_test` that e2e-3-1 registers. Single top-level `fields:` array with one entry: `type: sections`, `sections:` listing both starter handles. Shape mirrors `global.yaml`. Schema passes lint-config with `--schema=post-type`.

5. **`tests/e2e/fixtures/views/blocks/_test-data-dump.blade.php`**: Single line rendering `<div class="test-data-dump" data-test-data="{{ json_encode($data) }}"></div>`. Leading underscore confirmed present (partial-only). Contains `class="test-data-dump"` and `json_encode($data)` literally. Matches the spec's generic data-dump template requirement exactly.

Cross-source identifier parity confirmed via `rg -F` before authoring: `wce_e2e_test` (underscore), `kitchen-sink-free` (two hyphens), `kitchen-sink-premium` (two hyphens) — all match canonical sources in spec.md and project-plan.md.
