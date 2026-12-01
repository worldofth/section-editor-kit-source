# Generator: pds-4.5-2 — Config editor save preserves unknown keys inside a field's config

You are a generator fixing a data-loss defect in the free plugin's config editor: unknown keys inside a field's config are deleted on save (pds-4.5-review finding M1). Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`. Read the task context `tasks/pds-4.5-2.md` first: it has the maker's decision, the traced defect, the required outcome, the probe table and the editor-only key set.

Follow `.context/praxis/templates/generator/general.md` for discipline, shell hazards and the handoff format. `FREE/` below is prose shorthand for `site/web/app/plugins/section-editor-kit/`; run commands with full paths. Use `rg` on the host and `grep` inside containers (`rg` is absent there). In zsh, write `tail -n 2`, not `tail -2 a b`.

## Step 0 — Read live state (locate by identifier, never by line number)

Read in one batch:

- `FREE/includes/ConfigTransformer.php`. List its functions with `rg -n 'function '` first, then read: `configToEditor()`, `editorToConfig()`, `unwrapEditorPayload()`, `preserveUntransformedKeys()`, `transformedConfigKeys()`, `transformFieldsToEditor()`, `buildFieldValues()`, `unflattenTypeOptionsToEditor()`, `transformFieldsToConfig()`, `transformFieldEntryToConfig()`, `buildAdornmentForConfig()`, `transformValidationToConfig()`/`ToEditor()`, `buildTypeOptionsForConfig()`, `buildNestedFieldsForConfig()` (note the children shape (b) branch, which already reads an inline section's `lostValues`), `stripId()`/`stripIds()`.
- `FREE/includes/ConfigFormHandler.php` `handleSubmission()`; `FREE/includes/AdminPages.php` (the editor render).
- `FREE/configs/field-types/*.yaml`: the form handles of each field type's editor form. Build the editor-only handle set from these files, not from memory.
- `FREE/schemas/section.schema.json` (`SectionConfigField` variants) and the post-type schema.
- `src/lib/sectionsDataLayer.ts`: `reconcileSections`, `reconcileSection`, `reconcileFields` (Steps 1–3, the tabs dotted-key `lostValues` path, the "preserve incoming lostValues" loop). `src/components/HiddenInput.tsx`, `src/main.tsx`.
- Tests: `FREE/tests/ConfigTransformerTest.php`, `FREE/tests/ConfigFormHandlerTest.php` (pds-4.5-1's real-YAML round trip), `src/lib/sectionsDataLayer.test.ts`, `src/components/HiddenInput.test.tsx`, `src/test/testUtils.ts`.
- pds-4.5-1's handoff `tasks/pds-4.5-1/handoffs/generator-result-1.md` (its top-level design, its reversion-proof method and its known limitations) and the review `reviews/phase-4.5-review.md` § M1 and Appendix A.

**Reproduce first.** Run every probe in the task context's table (P1–P4, S1–S4, L1, L2, R1) and the sub-object probes through the real code, before you change anything. Use `docker cp` + `wp eval-file` in the free php-cli container with fully qualified classes (`\SEK\ConfigTransformer`); `eval-file` top-level variables are not globals, so use `$GLOBALS` or pass parameters (`config/commands.json` → `wp-eval-bootstrap-globals`). `ConfigTransformer`'s field methods are private: drive them through `configToEditor()`/`editorToConfig()`, and the save path through `ConfigFormHandler::handleSubmission()` as the reviewer did (valid nonce, admin user, `terminate()` overridden, a throwaway theme dir under `/tmp` inside the container, removed afterwards). Record every input and output in the handoff.

## Step 1 — Fix the root cause

1. **Save: write back each entry's `lostValues`.** In the field-entry transform, write the entry's own `lostValues` keys into the field config, unchanged and under their own key. Recurse: every nested Section array that becomes a nested `fields` list (tabs, tab, repeater, a children inline section's `fields`) goes through the same entry transform, so the rule must apply at each depth without a second copy of the logic.
2. **Never write unconsumed `values`.** Do not copy unconsumed field-form values into the config. The editor-only handles are in the entry's `values` (task context § editor-only keys). This is the opposite of pds-4.5-1's top-level rule, on purpose: at top level the editor's values are the config's own keys; at field level they are form handles.
3. **Exclude form handles that land in `lostValues`.** Probe L2 shows whether reconcile can put editor form handles into an entry's `lostValues` (dotted tabs keys, option handles orphaned by a type change). Decide how the save tells a YAML-origin orphan from an orphaned form handle, implement it, test it and record it. Options include an explicit exclusion set built from the field-type YAMLs, or delivering YAML-origin keys on load in a way the save can recognise. Record why your choice is safe for a key a later schema adds.
4. **Load: deliver the unknown key in every shape.** Make `configToEditor()` deliver a field config's untransformed keys so that step 1 writes them back whether the editor mounted (wrapped or flat payload after reconcile) or not (flat payload equal to PHP's initial values). The task context suggests putting them in the entry's `lostValues` on load; choose and record.
5. **Precedence.** A key the transform already writes (`label`, `handle`, `type`, `description`, `value`, `triggersPreviewRefresh`, `showWhen`, `adornment`, `validation`, `options`, `fields`, `sections`, `multiple`) wins over a same-named orphan. State it in a why-comment and test it.
6. **Sub-objects.** For the sub-object probes (options map, validation rule, showWhen, adornment, a children inline section's own keys), preserve them if your design covers them without a second mechanism. Otherwise record each one as a known limitation, state it in the docs page (Step 4), and list it in the handoff for the documentation step to emit as `COORDINATION-NOTE (open): [pds-4.5-2 → pds-review-full]`.
7. **Both editors.** The post-type editor (`content-type`) uses the same field entries; cover it with a test.

Comments state why at the boundary and cite pds-4.5-review M1. No fallback that keeps the dropping behaviour (lesson `refactors-replace`). Keep pds-4.5-1's top-level behaviour unchanged, and re-run its tests.

## Step 2 — Tests (each must fail without the fix)

- **PHPUnit, save, wrapped and flat:** an entry with `lostValues: {x_note: 'keep me', x_map: {owner: tom, tags: [a, b]}}` writes both at `fields[N]` with exact values; the same entry in a flat payload does too.
- **PHPUnit, nested:** a repeater field's nested entry, a tabs → tab → field entry, and a children inline section's field entry, each carrying a `lostValues` key, are written at the matching depth.
- **PHPUnit, unmounted flat:** `editorToConfig(configToEditor($yaml))` keeps field-level unknown keys at every depth (no reconcile in between).
- **PHPUnit, no leak:** entries whose `values` carry `showWhenField: ''`, `showWhenValue: ''`, an adornment tabs value, validation rows with `minLengthValue`, option handles and empty defaults write no editor-only handle, `_id`, `id`, `__kind`, `lostValues` or dotted key. Include the L2 case under your Step 1.3 rule.
- **PHPUnit, precedence:** an orphan named like a transformed key (for example `lostValues: {label: stale}` with `values.label: 'New'`) does not override it.
- **PHPUnit, post-type editor:** the wrapped case for `content-type`.
- **PHPUnit, real-YAML round trip:** extend pds-4.5-1's `ConfigFormHandlerTest` round trip (driven from `AdminPages::renderEditPage()`'s rendered output): the starter section with `x_note` on a top-level field and `x_inner` on a nested field (use `sek-feature-highlights.yaml`'s `features` repeater, or add a nested field to a copy), built as the editor would post it, writes back a config equal to the seeded YAML.
- **PHPUnit, corpus no-regression:** if cheap, a test (or a recorded probe) that the 45-file corpus still round-trips `equal=45`.
- **Vitest, client half:** with a field-type form config mirrored from `configs/field-types/` (extend `src/test/testUtils.ts` rather than inlining), reconciling a `content` entry whose values carry an unknown key moves it to that entry's `lostValues`, recursively for a nested entry, and `HiddenInput` serialises it in both top-level shapes. If your load design puts the key in `lostValues` directly, lock that reconcile keeps it there. These lock existing client behaviour, so say so; they are not fail-without-the-PHP-fix tests.
- **Reversion proof:** back up the fixed `ConfigTransformer.php` (and any other changed PHP file), restore the pre-fix content (`git show HEAD:<path>`), run the new PHP tests and record that they fail, then restore from the backup and confirm with `sha256sum -c` and `cmp`, and record the pass. Do not use `git checkout` or `git stash`.

## Step 3 — Live save check (agent-browser, free site, pds-4-3's state bracket)

Probe first: `agent-browser open about:blank`, then `agent-browser close`. If the probe is denied, write the whole bracket plus the check as numbered, self-contained blocks in `handoffs/capture-runbook-1.md` (absolute paths, no shell variables across blocks, ending with an empty `## Main-thread output` heading) and mark the live check `pending-main-thread`.

Otherwise run it yourself, as pds-4.5-1 did (`tasks/pds-4.5-1/generator/prompt.md` Step 3; its evidence files in `tasks/pds-4.5-1/handoffs/live-*`):

1. **Before dump** with `tasks/pds-4-3a/handoffs/live-state-dump.php` (`docker cp`, then `cd docker/free-site && docker compose exec -T -w /var/www/html php-cli wp eval-file …`), the twentytwentyone dir check, and `git status --porcelain -- site/web/app/themes/`. Expect the state the pds-4.5-review recorded: `starterkit-classic` active, `twentytwentyone` absent, `sek_starter_install` ABSENT.
2. **Install:** `wp theme install twentytwentyone --activate`, `npm run build:free`, log in (`set media reduced-motion`, `set viewport 1440 900`, `snapshot -i`, `@ref`s), run the starter install from `admin.php?page=sek-config` (**Review the changes**, then **Confirm and install**).
3. **Seed:** in the container, add `x_note: keep me` to a top-level field and `x_inner: {owner: tom}` to a nested field of a throwaway-theme section YAML (`sections/sek-feature-highlights.yaml`'s `features` repeater has nested fields). Record the parsed seed.
4. **Load** the section in `admin.php?page=sek-config-edit&type=section&path=<file>`; record what the editor shows (if anything) for the field-level orphans.
5. **Save** with **Save Config** (`snapshot -i`, then the `@ref`). Read the YAML back: it must parse equal to the seed. Screenshot the reloaded editor to an ABSOLUTE path under this task's `handoffs/` (`agent-browser screenshot --full <abs-path>`).
6. **Restore:** **Remove demo install** (the "Remove demo install" link's `@ref`, not "Remove demo content"), **Confirm and remove**, `wp theme activate starterkit-classic`, `wp theme delete twentytwentyone`, `wp option delete sek_starter_install`.
7. **After dump:** `diff` against the before dump must be empty, **STATE-IDENTICAL**. `agent-browser close`; remove container temp files.

Never touch `starterkit-classic` or any tracked theme file.

## Step 4 — Docs (nested repo `docs-site/`)

In `docs-site/src/content/docs/defining-sections/config-editor.mdx`, after the paragraph on top-level Inactive Fields, add one or two sentences that are true after this fix: a key inside a field's config that the field's form has no input for is kept on save in the same way, at every nesting depth; plus any sub-object limitation from Step 1.6, and an accurate statement of where (if anywhere) the author sees a field-level orphan. Follow the docs-site voice (no em dash; the voice gate runs in `npm test`). Run the four gates from `docs-site/`: `npm test`, `npm run type-check`, `npm run check:field-reference`, `npm run build`. Do not commit.

## Step 5 — Gates (all exit 0; lesson `test-failures-never-out-of-scope`)

From `.context/praxis/config/commands.json`, one command at a time, output redirected to a log and `echo "exit=$?"`:

- `make isAccessible SITE=free`, `make isAccessible SITE=premium`;
- `make test` (both suites; baseline after pds-4.5-review: free 817 tests with 1 skipped, premium 317);
- `make check-pot` (run `make make-pot` first only if you changed a `__()` string);
- `npm run type-check`, `npm run lint`, `npm run test -- --run` (baseline 136 files, 2247 tests);
- `npm run build:free`, `npm run build:premium`;
- Playwright one project after the other, never concurrently: `npx playwright test --project=spot-check-free --output=test-results/pds-4.5-2/free`, then after it exits `--project=spot-check-premium --output=test-results/pds-4.5-2/premium` (baseline 25 passed with 2 skipped, then 33 passed);
- the four docs gates (Step 4).

## Boundaries

- **In scope:** `ConfigTransformer.php` (and `ConfigFormHandler.php` only if the boundary needs it), the tests above, `src/test/testUtils.ts` and the Vitest files, and the docs page.
- **Out of scope:** pds-4.5-1's top-level behaviour, the Inactive Fields panel copy, the non-object-JSON `TypeError`, the premium global-section editor, `readme.txt`, `wporg-assets/`.
- **Git:** do NOT run `git add`, `git commit` or any state-changing git command in either repo.

## Handoff

Write the result per `.context/praxis/templates/handoff/generator-result.md` to the path the orchestrator gives you. Include:

- every reproduction probe's input and output, before the fix and after it;
- the root cause in one paragraph;
- the design decisions: where the field-level write-back lives, how recursion is covered, the load-side delivery, the precedence rule, the L2 form-handle rule, the sub-object outcomes;
- each test with its reversion-proof evidence;
- the live-check record (both dumps, the seeded and read-back YAML, the screenshot path, STATE-IDENTICAL), or `pending-main-thread`;
- every gate's exit code and counts;
- the docs edit (nested repo, uncommitted), and any limitation the documentation step must emit as `[pds-4.5-2 → pds-review-full]`;
- any deviation (`pre_approved` true/false).

Also write `handoffs/process-reflection-generator.md`.
