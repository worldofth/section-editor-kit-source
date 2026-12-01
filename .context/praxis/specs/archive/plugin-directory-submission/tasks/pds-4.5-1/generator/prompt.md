# Generator: pds-4.5-1 — Config editor save preserves every top-level key it has no field for

You are a generator fixing a data-loss defect in the free plugin's config editor. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`. Read the task context `tasks/pds-4.5-1.md` first: it has the maker's decision, the traced chain and the probe.

Follow `.context/praxis/templates/generator/general.md` for discipline, shell hazards and the handoff format. `FREE/` below is prose shorthand for `site/web/app/plugins/section-editor-kit/`; run commands with full paths. Use `rg` on the host. Inside containers, use `grep`, because `rg` is absent there.

## Step 0 — Read live state (locate by identifier, never by line number)

Read these in one batch:

- `FREE/includes/ConfigFormHandler.php`, all of `handleSubmission()`.
- `FREE/includes/ConfigTransformer.php`: `editorToConfig()`, `configToEditor()` and their top-level whitelists. The file is large, so list its functions with `rg -n 'function '` first, then read ranges.
- `FREE/includes/AdminPages.php`: both inline field lists (`$editorConfigData`) and the `sek_config_data` hidden input.
- `FREE/includes/ConfigFileManager.php`: `writeFile()`. Does it validate against a schema on write? What happens with a key the schema does not allow (`SectionConfig` has `additionalProperties: false`)?
- `FREE/schemas/section.schema.json` (`SectionConfig`) and the post-type schema.
- The loader that reads section YAML at runtime (`ConfigLoader` or equivalent). What does it do with a schema-invalid top-level key: reject, warn or ignore?
- `src/components/HiddenInput.tsx` (when it emits the wrapper), `src/main.tsx` (how it decodes `$sekWrapper` and the legacy two-key wrapper), and `src/lib/sectionsDataLayer.ts` `reconcileValues`.
- Tests: `FREE/tests/ConfigFormHandlerTest.php`, `FREE/tests/ConfigTransformerTest.php`, `FREE/tests/AdminPagesTest.php` (pds-4-review added the starter no-orphan and description-save tests), `src/components/HiddenInput.test.tsx`, `src/lib/sectionsDataLayer.test.ts`.

**Reproduce first.** Run the task context's `wp eval` probe in the free php-cli container, and record its output before you change anything.

## Step 1 — Fix the root cause

Make the save path accept what the editor really posts, and preserve orphaned top-level keys:

1. **Unwrap.** Before transforming, the PHP save path recognises the wrapper shape that `HiddenInput.tsx` emits: the `$sekWrapper: true` sentinel, plus the narrow legacy two-key shape `main.tsx` also accepts, if you judge it reachable on this path. It reads `values` as the editor data and `lostValues` as the orphans. Put the unwrap in one place, at the boundary (the handler, or a small named transformer method). Do not scatter it.
2. **Preserve orphans verbatim.** Every top-level `lostValues` key goes back into the written config under its own key with its own value, unless the editor's values already supply that key. Choose and record a precedence rule, and test it. Never drop an orphan, and never nest it under another key.
3. **Preserve unknown keys on the flat path too.** If `editorToConfig()`'s top-level whitelist can drop a key that reaches it, decide where preservation belongs, so that a key the editor did not show survives in both payload shapes. Editor-only keys such as `_filePath` and generated `_id`s must still not leak into the YAML.
4. **Both editors.** Apply the same behaviour to the post-type editor (`sek_config_type=content-type`). If the premium global-section editor posts through this handler, say whether the fix covers it.
5. **Write-time validation.** If `writeFile()` or a validator rejects a schema-unknown key, keep the maker's decision: the save must not silently delete the author's key. Pick the least surprising behaviour and record it as a deviation if it departs from "preserve verbatim". For example, preserve and write it, matching what a hand edit would do; or refuse the save with a clear error that names the key and changes nothing on disk. Never write a config with `fields: []` because an orphan existed.
6. **`image` field (optional, recorded).** Decide whether the section editor should also get an `image` field (schema-valid; the picker's preview image). Either way, preserving `image:` without a field is required. If you add the field, it changes the config editor UI. Then sweep e2e specs for affected labels first (lesson `string-rename-breaks-value-asserting-e2e-specs`), and keep pds-4-review's no-orphan test in `AdminPagesTest` passing.

Comments state why at the boundary, citing pds-4-review's observation. Do not add a fallback that keeps the old dropping behaviour anywhere (lesson `refactors-replace`).

## Step 2 — Tests (all must fail without the fix)

- **PHPUnit, transformer/handler.** A wrapped payload with `values` (label, handle, category, a two-field `content`, `migrations`) and `lostValues` (`image: 'images/hero.png'` plus an unknown key such as `x_custom_note`) writes a config that holds every field, every known key, `image` and the unknown key with its exact value. The pre-fix result was `['fields'=>[]]`.
- **PHPUnit, flat payload.** An unknown top-level key in a flat payload is preserved, or handled per your Step 1.5 rule, and `_filePath`/`_id` never reach the YAML.
- **PHPUnit, precedence.** A key present in both `values` and `lostValues` resolves per your rule.
- **PHPUnit, post-type editor.** The same wrapped-payload case for `content-type`.
- **PHPUnit, round trip.** Start from a real YAML (copy a starter section and add `image:` and an unknown key), apply `configToEditor()`, build the wrapper exactly as the editor would (orphans in `lostValues`), and post through `handleSubmission()`. The written config equals the original YAML (assertSame on the parsed arrays, or a recorded, justified normalisation).
- **Vitest.** Lock the client half of the contract: with the section editor field list (mirror `AdminPages`, as `sectionsDataLayer.test.ts`'s pds-4-review block does), reconciling values with `image` and an unknown key yields exactly those keys in `lostValues`, and `HiddenInput` serialises the `$sekWrapper` shape carrying them. Extend the existing tests rather than duplicating helpers.
- **Reversion proof.** Temporarily revert the fix, run the new PHP tests and record that they fail, then restore the fix and record that they pass. Restore the file from a backup copy and confirm the content is identical.

## Step 3 — Live save check (agent-browser, free site, pds-4-3's state bracket)

Probe first: `agent-browser open about:blank`, then `agent-browser close`. If the probe is denied, write the whole bracket plus the check as numbered, self-contained blocks in `handoffs/capture-runbook-1.md`: absolute paths, no shell variables across blocks, ending with an empty `## Main-thread output` heading. Mark the live check `pending-main-thread`.

Otherwise, run it yourself:

1. **Before dump.** Use `tasks/pds-4-3a/handoffs/live-state-dump.php` via `docker cp` and `cd docker/free-site && docker compose exec -T -w /var/www/html php-cli wp eval-file …`, plus the twentytwentyone dir check and `git status --porcelain -- site/web/app/themes/`. Expect pds-4-3's recorded before-state: `starterkit-classic`, `twentytwentyone_installed=no`, `_sek_demo_content[1]=16`, pages 10, attachments 12, max_post_id 42, `sek_starter_*` ABSENT, options_total 140.
2. **Install.** `wp theme install twentytwentyone --activate`, then `npm run build:free`. Log in (`set media reduced-motion`, `set viewport 1440 900`, `snapshot -i`, `@ref`s). Run the starter install from `admin.php?page=sek-config`: **Review the changes**, then **Confirm and install**.
3. **Seed the orphans.** In the container, append `image: images/hero-preview.png` and an unknown top-level key (for example `x_custom_note: keep me`) to the throwaway theme's `sections/sek-hero.yaml`. Record its parsed content.
4. **Load.** Open `admin.php?page=sek-config-edit&type=section&path=sek-hero.yaml`. Record the Inactive Fields entries (expect `image` and the unknown key, unless you added an `image` field).
5. **Save.** Press **Save Config** (`snapshot -i`, then the `@ref`). Read the YAML back. It must parse equal to the seeded YAML: every field, `description`, `image` and the unknown key. Screenshot the reloaded editor to an ABSOLUTE path under this task's `handoffs/` (`agent-browser screenshot --full <abs-path>`).
6. **Restore.** Remove demo install keeps the edited `sek-hero.yaml` and leaves a `sek_starter_install` record (see `tasks/pds-4-review/handoffs/review-fix-result-1.md` § Screenshot-4 capture log). So run **Remove demo install** (`@ref` of the "Remove demo install" link, not "Remove demo content"), then **Confirm and remove**, `wp theme activate starterkit-classic`, `wp theme delete twentytwentyone`, and `wp option delete sek_starter_install` (it was ABSENT before).
7. **After dump.** `diff` against the before dump must be empty: **STATE-IDENTICAL**. Run `agent-browser close`, and remove the container temp files.

Never touch `starterkit-classic` or any tracked theme file.

## Step 4 — Gates (all exit 0; lesson `test-failures-never-out-of-scope`)

From `.context/praxis/config/commands.json`, with each command run on its own, output redirected to a log and `echo "exit=$?"`:

- `make isAccessible SITE=free` and `make isAccessible SITE=premium`;
- `make test` (both suites; record the counts against the pds-4-review baseline of free 805 with 1 skipped, premium 317);
- `make check-pot`, running `make make-pot` first only if you changed a `__()` string;
- `npm run type-check`, `npm run lint`, `npm run test -- --run` (baseline 2244);
- `npm run build:free`, `npm run build:premium`;
- then the Playwright projects one after the other, never concurrently: `npx playwright test --project=spot-check-free --output=test-results/pds-4.5-1/free`, and after it exits, `--project=spot-check-premium --output=test-results/pds-4.5-1/premium`. The baseline is 25 passed with 2 skipped, then 33 passed.

## Boundaries

- **In scope:** the save path (handler, transformer, and `ConfigFileManager` only if write-time validation needs it), the optional `image` field in `AdminPages.php`, and the tests above.
- **If docs need changing:** if a docs-site page describes the config editor's save (`docs-site/src/content/docs/defining-sections/config-editor.mdx`), keep it true. Edits in the nested repo are allowed, but do not commit them; name them in the handoff.
- **Out of scope:** `readme.txt`, `wporg-assets/`, and the editor's field-card labelling.
- **Git:** do NOT run `git add` or `git commit` in either repo.

## Handoff

Write the result to the path the orchestrator gives you, per `.context/praxis/templates/handoff/generator-result.md`. Include:

- the reproduction output;
- the root cause, stated in one paragraph;
- the files changed, with the design decisions (unwrap location, precedence rule, flat-path preservation, write-time validation behaviour, the `image` field yes/no and why);
- each test with the reversion-proof evidence;
- the live-check record (both dumps, the seeded and read-back YAML, the screenshot path, STATE-IDENTICAL);
- every gate's exit code and counts;
- any deviation (`pre_approved` true/false).

Also write `handoffs/process-reflection-generator.md`.
