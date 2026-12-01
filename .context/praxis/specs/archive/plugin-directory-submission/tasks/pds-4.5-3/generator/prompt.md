# Generator: pds-4.5-3 — Config editor save keeps form-less field types and handle-reference children

You are a generator fixing a data-loss defect in the free plugin's config editor: a normal (mounted) Save Config corrupts any field whose type has no editor form and deletes a children field's handle-reference `sections:` list (pds-4.5-re-review finding M1). Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`. Read the task context `tasks/pds-4.5-3.md` first: it has the maker's decision, the three traced causes (including the nested-drop trace found at task creation), the required outcome, the probe domain and the guard blind spots.

Follow `.context/praxis/templates/generator/general.md` for discipline, shell hazards and the handoff format. `FREE/` below is prose shorthand for `site/web/app/plugins/section-editor-kit/`; run commands with full paths. Use `rg` on the host and `grep` inside containers. Label output sections with `echo '--- name'`, never a `=====` separator.

## Step 0 — Read live state (locate by identifier, never by line number)

Read in one batch:

- `FREE/includes/ConfigTransformer.php`: list its functions with `rg -n 'function '` first, then read `transformFieldsToConfig()`, `transformFieldEntryToConfig()`, `writeBackEntryOrphans()`, `isPreservableEntryKey()`, `buildNestedFieldsForConfig()`, `transformFieldsToEditor()`, `unflattenTypeOptionsToEditor()` (cases `section-picker`, `children`) and the class constants.
- `FREE/includes/ConfigFormHandler.php` `handleSubmission()`; `FREE/includes/AdminPages.php` `renderEditPage()`.
- `FREE/configs/field-types/*.yaml` (which types have a form; `children.yaml`, `repeater.yaml`, `tabs.yaml`), the premium `configs/field-types/global-section.yaml`, and `FREE/schemas/section.schema.json`.
- `src/lib/sectionsDataLayer.ts` (`reconcileSections()`, `flattenSectionToLostValues()`, `reconcileSection()`, `reconcileFields()` and its children branch), `src/lib/sectionLists.ts`, `src/lib/migrations/runner.ts`, `src/lib/migrations/migrateSections.ts`, `src/main.tsx`, `src/components/HiddenInput.tsx`, `src/components/fields/ChildrenField.tsx`, `src/hooks/useChildrenFieldValue.ts`.
- Tests: `FREE/tests/ConfigTransformerTest.php` (the schema guard and `sampleFieldProperty()`), `FREE/tests/ConfigFormHandlerTest.php`, `FREE/tests/Support/EmulatesFieldEntryReconcile.php`, `src/lib/sectionsDataLayer.test.ts`, `src/components/HiddenInput.test.tsx`, `src/components/fields/ChildrenField.test.tsx`, `src/test/testUtils.ts`.
- `reviews/phase-4.5-re-review.md` § M1 and Appendix A (method and cells), and `tasks/pds-4.5-2/handoffs/generator-result-1.md` (design, reversion-proof method, live-check record).

**Reproduce first, with the real client code.** Build the probe harness the task context describes (render in the free php-cli container, the real client pre-mount path in node via `jiti` from the session scratchpad, the real save path back in the container, parse-compare on the host). Run every cell of the probe domain (C1–C5, L1, L2, R1) before you change anything, and record input and output. If C3 does not reproduce, record that and drop the nested-drop part of Step 1.3; do not fix what you cannot reproduce.

## Step 1 — Fix the root causes

1. **PHP lost stub.** In `transformFieldEntryToConfig()`, recognise the client's lost-value stub (no `values`, a `lostValues` array, a string `handle`): its type is the entry `handle`, its values are its `lostValues`. Everything downstream (base keys, showWhen, adornment, validation, type options, nested fields, orphan write-back) then runs as for a form-matched entry. State the rule in a why-comment citing pds-4.5-re-review M1.
2. **Replace the flat fallback.** Find every producer of a flat `type`-keyed entry (plugin, its tests, `src/`). Replace the fallback with the stub rule if nothing real posts it, or narrow it to that shape with the caller named. A stub must never fall into a `type`-keyed branch. No parallel path that keeps the corrupting behaviour (lesson `refactors-replace`).
3. **Client children branch.** In `reconcileFields()`'s children branch, keep a handle-reference item (`sectionHandle` string, no `handle`) verbatim and in order; keep any other unmatched item as a lost-value stub the way `reconcileSections()` does when `preserveLostValues` is true, by sharing that code (extract a helper if needed) rather than copying it. Decide and record the `preserveLostValues === false` behaviour, and check every caller of `reconcileFields()`/`reconcileSections()` so that content editing does not regress.
4. **Rest of the pre-mount path.** If the probe shows `migrateAfterReconcile()` or `migrateFieldsLevel()` dropping a handle-reference item or a stub, fix it at the same boundary.
5. **UI does not break.** Load the editor with a handle-reference child and a nested stub present: no crash, no blank card, no console error. Record what the author sees for each class. Do not build an authoring UI for these items.
6. **No leak, precedence unchanged.** The L1 scan is clean at every depth; pds-4.5-2's precedence and form-handle rules are unchanged.

Comments state why at the boundary. Keep pds-4.5-1's top-level and pds-4.5-2's field-level behaviour unchanged, and re-run their tests.

## Step 2 — Tests (each must fail without its fix)

- **PHPUnit, stub at every depth:** a stub `{id, handle: 'auto-uuid', lostValues: {label, handle}}` writes `{label, handle, type: auto-uuid}`; the same for `migration-path`, and for `section-picker` with `sections`; a stub nested in a repeater's `fields`, a tab's `fields` and an inline child section's `fields` writes at its depth. Wrapped and flat payloads; section and post-type editors.
- **PHPUnit, stub carrying editor values (L2):** a stub whose `lostValues` hold `showWhenField`/`showWhenValue`, a `__kind: tabs` adornment and validation rows writes them in YAML shape and leaks no handle.
- **Schema guard, no skipped class:** extend `test_every_schema_valid_field_key_survives_the_save_with_and_without_a_form_input` so a type with no form runs the reconciled round trip through the lost-stub shape, and so a children field's `sections` is sampled with a handle reference and a mixed list as well as an inline section. To do that, extend `tests/Support/EmulatesFieldEntryReconcile.php` to mirror the client's stub creation (top level and in a children branch) and its kept handle-reference items, and remove the loud failure on a form-less entry.
- **The PHP mirror is proven equal to the client** for both classes (template Rec 1): record a probe that feeds the same input through the real client (`jiti`) and the trait and compares the outputs, or add a Vitest/PHPUnit pair over a shared fixture. Say which.
- **PHPUnit, real-YAML round trip:** add a `ConfigFormHandlerTest` provider case seeding the four M1 fields (top level) and a nested `auto-uuid` plus a handle-reference children field, posted as a mounted editor would (through the trait), which must write back a config parse-equal to the seed.
- **Vitest, client half:** `reconcileFields()`/`reconcileSections()` keep a handle-reference item in place and keep a nested unmatched item as a stub (repeater `fields` and an inline child section's `fields`, against `CONFIG_EDITOR_FIELD_TYPES` extended in `src/test/testUtils.ts` rather than inline forms); `HiddenInput` serialises both in both top-level shapes; `ChildrenField` renders with a handle-reference item present without throwing. Run `npm run type-check` right after writing each `.ts`/`.tsx` test.
- **Reversion proof, both halves:** back up each changed source file, restore its pre-fix content (`git show HEAD:<path>`), run the new tests and record that they fail, then restore from the backup and confirm with `sha256sum -c` and `cmp`, and record the pass. Do this separately for the PHP and the TypeScript fix. Do not use `git checkout` or `git stash`.

## Step 3 — Live save check (agent-browser, free site, pds-4-3's state bracket)

Probe first: `agent-browser open about:blank`, then `agent-browser close`. If the probe is denied, write the whole bracket plus the check as numbered, self-contained blocks in `handoffs/capture-runbook-1.md` (absolute paths, no shell variables across blocks, ending with an empty `## Main-thread output` heading) and mark the live check `pending-main-thread`.

Otherwise run it yourself, as pds-4.5-2 did (`tasks/pds-4.5-2/handoffs/generator-result-1.md` § Live check):

1. **Before dump** with `tasks/pds-4-3a/handoffs/live-state-dump.php` (`docker cp`, then `cd docker/free-site && docker compose exec -T -w /var/www/html php-cli wp eval-file …`), the `twentytwentyone` dir check and `git status --porcelain -- site/web/app/themes/`. Expect `starterkit-classic` active, `twentytwentyone` absent, `sek_starter_install` ABSENT.
2. **Install:** `wp theme install twentytwentyone --activate`, `npm run build:free` (the client fix must be in the bundle), log in (`set media reduced-motion`, `set viewport 1440 900`, `snapshot -i`, `@ref`s), run the starter install from `admin.php?page=sek-config` (**Review the changes**, then **Confirm and install**).
3. **Seed** the throwaway theme's `sections/sek-hero.yaml` with the four M1 fields at top level, plus a repeater holding a nested `auto-uuid` field and a children field with `sections: [sek-hero]`. Record the parsed seed.
4. **Load** `admin.php?page=sek-config-edit&type=section&path=<file>`. Record the posted hidden input (`agent-browser eval`) before saving, and what the editor shows for each seeded field. Capture `live-config-editor-loaded.png` to an ABSOLUTE path under this task's `handoffs/` (`agent-browser screenshot --full <abs-path>`).
5. **Save** with **Save Config** (`snapshot -i`, then the `@ref`). Read the YAML back: it must parse equal to the seed. Capture `live-config-editor-after-save.png` after the reload. Record both files' sha256; if they are byte-identical, say why in the handoff (lesson `capture-evidence-verified-not-re-run-for-asset-gates`), or keep only one.
6. **Restore:** **Remove demo install** (that link's `@ref`, not "Remove demo content"), **Confirm and remove**, `wp theme activate starterkit-classic`, `wp theme delete twentytwentyone`, `wp option delete sek_starter_install`.
7. **After dump:** `diff` against the before dump must be empty, **STATE-IDENTICAL**. `agent-browser close`; remove container temp files.

Never touch `starterkit-classic` or any tracked theme file.

## Step 4 — Docs (nested repo `docs-site/`, only if needed)

Check every claim in `docs-site/src/content/docs/defining-sections/config-editor.mdx` against your probe. Add a sentence only if what the author sees for a form-less field or a handle-reference child needs saying. Docs-site voice (no em dash). If you edit it, run the four gates from `docs-site/`: `npm test`, `npm run type-check`, `npm run check:field-reference`, `npm run build`. Do not commit.

## Step 5 — Gates (all exit 0; lesson `test-failures-never-out-of-scope`)

From `.context/praxis/config/commands.json`, one command at a time, output redirected to a log and `echo "exit=$?"`:

- `make isAccessible SITE=free`, `make isAccessible SITE=premium`;
- `make test` (both suites; baseline after pds-4.5-2: free 835 tests with 1 skipped, premium 317);
- `make check-pot` (run `make make-pot` first only if you changed a `__()` string);
- `npm run type-check`, `npm run lint`, `npm run test -- --run` (baseline 136 files, 2250 tests);
- `npm run build:free`, `npm run build:premium`;
- Playwright one project after the other, never concurrently: `npx playwright test --project=spot-check-free --output=test-results/pds-4.5-3/free`, then after it exits `--project=spot-check-premium --output=test-results/pds-4.5-3/premium` (baseline 25 passed with 2 skipped, then 33 passed);
- the four docs gates, if you edited the docs page.

## Boundaries

- **In scope:** `ConfigTransformer.php` (and `ConfigFormHandler.php` only if the boundary needs it), `src/lib/sectionsDataLayer.ts` (and `src/lib/migrations/*` only if Step 1.4 needs it), any minimal `ChildrenField`/hook guard Step 1.5 needs, the tests and test support files above, and the docs page if needed.
- **Out of scope:** see the task context's Out of scope list.
- **Git:** do NOT run `git add`, `git commit` or any state-changing git command in either repo.

## Handoff

Write the result per `.context/praxis/templates/handoff/generator-result.md` to the path the orchestrator gives you. Include:

- the probe-domain table before and after the fix (class × depth × shape × editor), the L1 scan, the L2 cell and R1;
- the root causes in one paragraph each, and whether C3 reproduced;
- the design decisions: the stub rule, the fate of the flat fallback, the children-branch rule and its `preserveLostValues === false` behaviour, any migration-runner change, what the author sees for each class;
- each test with its reversion-proof evidence (PHP and TypeScript separately), and how the PHP mirror was proven equal to the client;
- the live-check record (both dumps, seeded and read-back YAML, screenshot paths with sha256, STATE-IDENTICAL), or `pending-main-thread`;
- every gate's exit code and counts;
- the docs edit, if any (record it as "nested repo, committed by the orchestrator as `[pds-4.5-3]: docs - <subject>`", never as uncommitted);
- any deviation (`pre_approved` true/false), and anything deferred, for the documentation step to emit as a coordination note.

Also write `handoffs/process-reflection-generator.md`.
