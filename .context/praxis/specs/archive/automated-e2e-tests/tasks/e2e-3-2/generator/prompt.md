# Generator Prompt: e2e-3-2 — Fixture tree (.wce.yml + starter sections + post-types + data-dump partial)

You are a generator authoring the fixture tree under `tests/e2e/fixtures/`. Your deliverables are five new files: a `.wce.yml` config descriptor, two starter section YAMLs, one post-type YAML, and a generic `_test-data-dump.blade.php` partial. You do NOT touch the mu-plugin (that is e2e-3-1's deliverable, sibling), you do NOT author setup scripts (that is e2e-3-3, sibling), and you do NOT modify any production plugin or theme code.

## Working Directory

All commands and file paths in this prompt are relative to the project root: `/data/projects/wp-component-editor/`. Run every shell command from that directory.

## Context Loading on Startup

Read these files in order before writing anything:

1. `.context/praxis/specs/automated-e2e-tests/spec.md` — esp. "Fixture Infrastructure (Phase 3)" requirements and the `tests/e2e/fixtures/...` data-model section
2. `.context/praxis/specs/automated-e2e-tests/project-plan.md` lines 102–164 — Phase 3 task descriptions; e2e-3-2 entry is at lines 125–141
3. `site/web/app/themes/sage/.wce.yml` — production `.wce.yml` to mirror in shape exactly
4. `site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` — example real section YAML to mirror in shape
5. `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` — example real section template
6. `site/web/app/themes/sage/config/post-types/global.yaml` (and `main.yaml`, `post.yaml`) — example real post-type YAMLs to mirror in shape
7. `scripts/lint-config.js` — the YAML schema validator, accepts `<directory> [--schema=component|post-type]`. Confirms what the lint check will run against.
8. `.context/praxis/lessons/data-layer-context-flow.md` — context invariant; the prescribed lesson for this task

## Predecessor Output

The completed predecessor relevant to this task is `e2e-1-2` (the `wpce/theme_directory` filter wrappers in the free-plugin entry). Phase 3 sibling tasks `e2e-3-1` (mu-plugin) and `e2e-3-3` (globalSetup) are being authored in parallel and have not yet executed. Your fixture tree is what `e2e-3-1`'s mu-plugin will point the filter at via `WCE_E2E_FIXTURES_DIR . '/views'` (Blade view path) and the filter override (config discovery directory).

The mu-plugin's expected resolution rule is `dirname(__FILE__) . '/../fixtures'` (or an equivalent absolute path) — your fixture tree must live at `tests/e2e/fixtures/` so that ancestry holds. Do NOT place files outside `tests/e2e/fixtures/`.

> **Read `site/web/app/themes/sage/.wce.yml` and `site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` before writing your `.wce.yml` and section YAMLs — the production shape is the contract. Paraphrasing the structure invites silent schema drift that the config-editor will surface only at scenario time.**

## Task Summary

Author five new files under `tests/e2e/fixtures/`:

1. **`tests/e2e/fixtures/.wce.yml`** — single-document YAML mirroring the production `.wce.yml` shape exactly. Two top-level keys:
   ```yaml
   sections: views/blocks
   postTypes: post-types
   ```
   Both values are single-path strings (NOT arrays) — match the production single-path-keys form. Paths are relative to the fixtures directory.

2. **`tests/e2e/fixtures/sections/kitchen-sink-free.yaml`** — minimal section config with handle `kitchen-sink-free`, label `Kitchen Sink Free`, templatePath `blocks.kitchen-sink-free`, category `content` (or any production category), and a small `fields:` array containing 1–3 simple text/textarea fields suitable for free-tier consumption (no premium-only field types). Mirror the shape of `cta-1.yaml` byte-for-byte for the structural keys.

3. **`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`** — same shape as kitchen-sink-free but with handle `kitchen-sink-premium`, label `Kitchen Sink Premium`, templatePath `blocks.kitchen-sink-premium`, and a small `fields:` array that MAY include a premium-only field type (e.g., `compound`, `link`, `address`) so the premium suite has something to exercise. Mirror the shape of `cta-1.yaml` byte-for-byte for the structural keys.

4. **`tests/e2e/fixtures/post-types/wce_e2e_test.yaml`** — post-type config naming the test post type. Read `site/web/app/themes/sage/config/post-types/global.yaml` (and `main.yaml`/`post.yaml`) for the shape. The fields array must contain a `sections`-type field whose `sections:` ref enumerates the two starter section handles (`kitchen-sink-free`, `kitchen-sink-premium`). Example shape:
   ```yaml
   fields:
     - label: Section Content
       handle: content
       type: sections
       sections:
         - kitchen-sink-free
         - kitchen-sink-premium
   ```
   The filename must be `wce_e2e_test.yaml` exactly (matching the post-type slug e2e-3-1 registers).

5. **`tests/e2e/fixtures/views/blocks/_test-data-dump.blade.php`** — generic Blade partial that per-test section templates (added in Phase 7) will `@include('blocks._test-data-dump', ['data' => $data])` for assertion-friendly output. Single line:
   ```blade
   <div class="test-data-dump" data-test-data="{{ json_encode($data) }}"></div>
   ```
   The leading underscore in the filename is load-bearing per Blade convention — partials with leading-underscore filenames are not registered as top-level template paths, only as `@include` targets.

## Cross-Source Schema Parity

These identifiers must agree byte-for-byte across multiple sources. Verify each before writing:

| Identifier | Canonical source | Consumer in this task |
|---|---|---|
| `wce_e2e_test` (post-type slug) | `.context/praxis/specs/automated-e2e-tests/spec.md` Fixture Infrastructure | filename `post-types/wce_e2e_test.yaml` |
| `kitchen-sink-free` (section handle) | `.context/praxis/specs/automated-e2e-tests/project-plan.md` Phase 3 e2e-3-2 entry | `handle:` in `sections/kitchen-sink-free.yaml` AND `sections:` ref in `post-types/wce_e2e_test.yaml` |
| `kitchen-sink-premium` (section handle) | `.context/praxis/specs/automated-e2e-tests/project-plan.md` Phase 3 e2e-3-2 entry | `handle:` in `sections/kitchen-sink-premium.yaml` AND `sections:` ref in `post-types/wce_e2e_test.yaml` |
| `tests/e2e/fixtures/views/blocks/_test-data-dump.blade.php` (path) | `.context/praxis/specs/automated-e2e-tests/spec.md` Fixture Infrastructure | filesystem path of partial; consumed by Phase 7 templates as `@include('blocks._test-data-dump')` |

Run `rg -F 'wce_e2e_test' .context/praxis/specs/automated-e2e-tests/spec.md .context/praxis/specs/automated-e2e-tests/project-plan.md` and `rg -F 'kitchen-sink-free' .context/praxis/specs/automated-e2e-tests/project-plan.md` before writing — every hit must match the underscore/hyphen forms above. If any hit shows a divergent variant, STOP and flag it: the spec is the contract.

## Schema Parity with Production

The most important quality of these YAMLs is that they parse cleanly through `scripts/lint-config.js`. To ensure that:

- **`.wce.yml`**: open `site/web/app/themes/sage/.wce.yml` and copy the structural keys verbatim. The production file uses two top-level scalar keys (`sections:` and `postTypes:`) each pointing at a single path. Do NOT use array values, do NOT add additional keys.

- **Section YAMLs**: open `site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` and copy the structural keys verbatim. Each section needs `label`, `handle`, `templatePath`, `category`, optionally `icon`, and a `fields:` array. Each field entry needs at minimum `label`, `handle`, `type`. Optional per-field keys: `description`, `validation`, `default`, etc. — copy only the keys the lint config schema accepts.

- **Post-type YAML**: open `site/web/app/themes/sage/config/post-types/global.yaml` (and `main.yaml`/`post.yaml`) and copy the structural shape. The single top-level key is `fields:`, an array. Each field entry has `label`, `handle`, `type`, and (for type `sections`) a `sections:` array of handles.

If the production shape contains keys this task does not need (e.g., `description`, `validation`), omit them — but do NOT add keys that production does not use unless the lint schema requires them. The schema is enforced at lint time; the `lint-config.js` script will surface any mismatch.

## Run-Sheet

Execute these steps in order:

1. `mkdir -p tests/e2e/fixtures/sections tests/e2e/fixtures/post-types tests/e2e/fixtures/views/blocks`
2. Read the three production exemplars (`.wce.yml`, `cta-1.yaml`, `global.yaml`) — do not skip this even if you "know" YAML shapes.
3. Author `tests/e2e/fixtures/.wce.yml`. Confirm the structural keys match production by inspection.
4. Author `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` and `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`. Run `node scripts/lint-config.js tests/e2e/fixtures/sections --schema=component` and capture the output. Both files must pass. (This is the first half of the `lint-config` validation in this task's validations array.)
5. Author `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`. Run `node scripts/lint-config.js tests/e2e/fixtures/post-types --schema=post-type` and capture the output. The file must pass. (This is the second half of the `lint-config` validation.)
6. Author `tests/e2e/fixtures/views/blocks/_test-data-dump.blade.php`. Confirm by inspection that the file contains `class="test-data-dump"` and `json_encode($data)` literally.
7. Run `npm run type-check` and `npm run lint` to confirm no TypeScript or ESLint regression. (These should be no-ops for this task — the new files are YAML and Blade, neither of which is reached by `tsc` or `eslint`. Confirming green is the safety net.)
8. Run `npm run test --` to confirm the existing Vitest suite remains green. Note that `@testing-library/dom` peer-dep failures may persist (baseline) — those are out of scope for this task. The expected status is "no NEW failures attributable to this diff".

## What You Do NOT Do

- Do NOT author the mu-plugin (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`) — that is e2e-3-1's deliverable.
- Do NOT author globalSetup or globalTeardown scripts — that is e2e-3-3's deliverable.
- Do NOT modify `playwright.config.ts`, `vite.config.ts`, `package.json`, the Makefile, or any production plugin/theme file.
- Do NOT use real production fixture handles (`cta-1`, `content-22`, `header-5`, etc.) inside the test fixture tree — the test handles must be unique to this spec to avoid cross-contamination if the filter override ever leaks into a non-test environment.
- Do NOT add a `WP_TESTS_LOAD_*` opt-in env var or any test-suite gating env var. The `premium-suite-default-test` lesson forbids it.
- Do NOT create a real Blade template for either starter section (no `kitchen-sink-free.blade.php`, no `kitchen-sink-premium.blade.php`). Phase 7 authors those when they need them; this task only seeds the data-dump partial.

## Lessons to Apply

The prescribed lesson is `data-layer-context-flow`. Its application here is structural rather than mutational: by giving the test post type a `sections`-type field that resolves real handles, you guarantee that Phase 6 and Phase 7 scenarios exercise the same React reconciliation path that production data flows through. If the post-type YAML's `sections:` ref omits one of the starter handles (or hyphen/underscore-drifts the handle), reconciliation will silently move data to `lostValues` at scenario time — the lesson catches this exact drift.

## Output Format

Write your handoff to `handoffs/generator-result-{N}.md` (where `{N}` is the iteration number, starting at 1) using the format defined in `.context/praxis/templates/handoff/generator-result.md`. The handoff must include:

- **Changes**: list each new file with a one-line summary of its contents.
- **Files**: full list of files created.
- **Validations**: outputs of `node scripts/lint-config.js` (both invocations), `npm run type-check`, `npm run lint`, `npm run test --`. For each, note whether the result was clean or whether failures are baseline (pre-existing, named outside this diff).
- **Deviations**: any deviation from this prompt's directives. If there are none, write "Deviations: None".
- **Lessons applied**: cite `data-layer-context-flow` (the prescribed lesson) with one-sentence explanation of how the post-type's `sections` ref resolves cleanly to both starter handles. If you applied any other lesson (e.g., `cross-source-schema-parity` for handle parity), add it.
- **Acceptance Reasoning**: walk the spec's Fixture Infrastructure requirements (5 file types) and confirm each is delivered with the right shape.

After completing implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## Git Discipline

Do NOT run `git commit` or `git add`. The orchestrator owns all git operations. Your output is the new files plus the handoff documents.
