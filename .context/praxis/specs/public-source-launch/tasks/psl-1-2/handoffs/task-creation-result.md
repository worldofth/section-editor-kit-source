# Task Creation Result: psl-1-2

## Task overview

psl-1-2 makes the PHP extension registry the only way free learns about Pro's field-type configs, and fixes the timing bug that made the registry write-only. Free fires `sek/register_extensions` at `plugins_loaded` priority 5 inside `sek_bootstrap()`. Pro adds its listener inside `Bootstrap::register()`, which runs at priority 10, so the listener never fires in production, and `BootstrapTest` hides this by firing the action by hand. The task moves the listener to priority 4, adds `register_field_types_directory` to the `packages/sek-core` contract, replaces `AdminPages`' hard-coded Pro path and `is_plugin_active` check with a loop over registered directories, and removes the two Tier B allowlist rows that become dead.

## Template catalogue patterns referenced

The generator adapts `generator/general.md`: PHP across two plugins and the shared contract, plus one checker list edit. It cites general.md's sanctioned "self-run gates" exception because the task edits a release gate's list and a version-guarded cross-plugin file. One refactor-template rule is overridden deliberately. Its test-subclass advisory would retain the two overridden methods as delegates, but the plan authorises deleting them and moving both test subclasses to one registry seam, and the prompt says so explicitly. The evaluator adapts `evaluator/php-evaluator.md` (selection rule: a PHP gate and none of `type-check`, `lint` or `build`). It adds a Vitest run, `release:free`, a contract-verification phase (no hand-fired action in the new test, the generator's mutant record, a `wp eval-file` read of the live registry on both sites, guards intact, free reads no Pro path) and a browser read of each site's `data-field-types` payload. Documentation uses `documentation/standard.md` on haiku and evaluates `field-type-addition-surface.md`.

## Validations rationale

The array changes from `[php-test, release-free, browser]` to `[php-test, test, release-free, browser]` (maker-approved at task creation). `scripts/check-package.test.ts` asserts `TIER_B_ALLOWLIST` has five entries, and removing two rows makes it red unless the test changes and the suite runs. `php-test` covers both suites, `release-free` judges the allowlist edit through `check:package`, and `browser` proves the field-type list on both sites. `type-check`, `lint` and `build` are excluded because no TypeScript source changes. All tokens exist in `commands.json`.

## Prompt design choices

The prompt carries the corrected contract read verbatim, so the generator understands that the current hierarchy comment describes the bug rather than the design. It requires a production-order Pro test that never fires the action, proven by a priority-10 mutant (lesson `one-mutant-per-asserted-attribute`). The evaluator cannot re-run that mutant in a scratch copy because the plugin loads from the working tree, so it checks the recorded mutant instead. The live tree corrected one fact at authoring: Pro's `configs/field-types/` holds only `global-section.yaml`, and `auto-uuid` exists only in the registry. The browser check therefore expects `global-section` on premium and its absence on free, and `auto-uuid` appears only in the registry read. The handoff must name the `AdminPages` seam because psl-1-3 edits the same file next.

## Concerns and risks

The early listener needs a `Bootstrap` entry point that does no side-effecting construction at priority 4. The prompt leaves the shape open and asks for it to be recorded. The `emitCollisionWarning` message currently says "Premium"; the rewording is optional and depends on tests. Lesson `wp-cross-plugin-hook-contract` will still state the old hierarchy after this task. The project plan assigns its amendment to psl-1-review, and the review prompt seeds it.

## Revisions after review

Round 1 corrected two facts: `check-package.test.ts` has two length assertions and never reads the real plugin (it builds a synthetic tree), and the evaluator's expected Pro-path hits must include the test harness and the ConfigTransformerTest glob. Runnable commands now spell full paths.

Review rounds: `task-creation-review-1.md` (full, REQUEST_CHANGES: 9 H, 11 M, 10 L), `task-creation-review-2.md` (delta, REQUEST_CHANGES: 2 H, 2 L), `task-creation-review-3.md` (delta, APPROVE: 3 L, fixed at the maker's request), `task-creation-review-4.md` (Lows-only, APPROVE: 3 L carried as reviewer notes in psl-1-6 and psl-1-review).
