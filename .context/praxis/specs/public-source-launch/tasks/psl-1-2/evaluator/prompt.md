# Evaluator: psl-1-2 — Fix Pro's registration timing and move Pro's field-type directory behind the PHP registry

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are an evaluator. You run the PHP gate, the release gate, the checker's Vitest file, a browser check on both sites and a qualitative review, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/php-evaluator.md` (selection rule: a PHP gate and none of `type-check`, `lint` or `build`); its Docker preflight, `--testdox` named-test rule, error capture, patch round-trip triage (diagnostic only, never `git stash -u`) and verdict rules apply as written.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-1-2/`. Shorthands in prose: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`. Every runnable command below spells the full path; if you write your own, expand the shorthand first (`rg` treats `FREE` as a literal path and exits 2).

Read first: the newest `handoffs/generator-result-<n>.md` (its `## Gates` section, the mutant record, the seam it named), the task's `validations` in `.context/praxis/specs/public-source-launch/tasks/index.yaml` (`[php-test, test, release-free, browser]`) and `.context/praxis/config/commands.json`.

## Phase 1: Mechanical checks (collect-all, sequential)

1. Docker preflight: `make up SITE=free`, `make up SITE=premium`, `make isAccessible SITE=free`, `make isAccessible SITE=premium`.
2. `php-test` → `make test > /tmp/psl-1-2-make-test.log 2>&1; echo "exit=$?"`. Read the end of the log: both the free and the premium suite ran and passed (the premium suite must not print the "skipping premium suite" line).
3. Named tests: for the new Pro production-order test and the new free registry/loader tests, one `--testdox` invocation per file (php-evaluator § "PHPUnit `--testdox` for Named-Test Verification"; premium shape: free plugin dir, `--bootstrap tests/bootstrap.php`, `../section-editor-kit-pro/tests/<File>.php`, `WP_TESTS_LOAD_SEK_PRO=1`, in the premium php-cli container from `make ps SITE=premium`).
4. `test` → `npm run test -- --run` (the whole Vitest suite; `scripts/check-package.test.ts` must be in it and green).
5. `release-free` → `npm run release:free > /tmp/psl-1-2-release.log 2>&1; echo "exit=$?"`: exit 0, `OK: every rule passed`, no `BYPASSED` line, and the Tier B rule passes with the shortened allowlist. Never run it alongside another packaging command.

`type-check`, `lint`, `build` and the Pro release gate are not in the validations: mark them `not-applicable`.

## Phase 2: Contract verification (the task's point)

- **Production order without a hand-fired action.** Read the new Pro test: it must not call `do_action('sek/register_extensions', …)`, and it asserts the registry's field types (`global-section`, `auto-uuid`), tables and Pro's directory as WordPress left them after `plugins_loaded`.
- **The mutant record.** The plugin is loaded from the working tree, so a scratch copy cannot prove the mutant and you do not edit the tree. Read the generator's mutant record (the quoted mutated line, the failing assertion, the restored state) and confirm `git diff -- site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` shows the listener at priority 4 now. A missing record, or a quoted failure that does not name the new test's assertion, is a High finding (lesson `one-mutant-per-asserted-attribute`).
- **Live order on the dev site.** Write a short `wp eval-file` script (`commands.json` → `wp-eval-bootstrap-globals.prefer-eval-file`) that prints `array_keys(sek_extension_registry()->get_field_types())`, `array_keys(sek_extension_registry()->get_tables())` and `sek_extension_registry()->get_field_types_directories()`; `docker cp` it into the premium php-cli container and run it. Expect both field types, both tables and Pro's `configs/field-types/` directory. Run the same on the free site: an empty directory list, no Pro types.
- **Guards intact.** `git diff -- site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` shows the priority-10 and priority-20 predicates unchanged, the new priority-4 closure carrying the same early return, and the rewritten hierarchy comment (4 / 5 / 10 / 20). Then: `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp plugin list --fields=name,status,version`, one `curl -sk` admin request to the premium site (`wordpress.premium.domain`), the list again: both plugins active.
- **Free reads no Pro path.** `rg -n "section-editor-kit-pro|SEK_PRO_|isPremiumPluginActive|getPremiumFieldTypesDirectory" site/web/app/plugins/section-editor-kit/includes/AdminPages.php site/web/app/plugins/section-editor-kit/tests; echo "SWEEP_DONE exit=$?"`. Expected: the `$isPremiumActive = is_plugin_active(...)` line and the `SEK_PRO_PLUGIN_URL` ternary in `renderEditorPage` (both psl-1-3's), `tests/bootstrap.php` (the harness that loads Pro, around `:45`) and `tests/ConfigTransformerTest.php` (the Pro form glob, around `:2260`, psl-1-6's). Anything else is a finding.
- **Allowlist.** `TIER_B_ALLOWLIST` has three entries (MetaBox, AdminPages `$isPremiumActive`, the CSS comment); both length assertions in `scripts/check-package.test.ts` assert 3.

## Phase 3: Browser (only if Phases 1 and 2 are green)

Launch rules: `agent-browser --help` once; `agent-browser close`, then the first `open` with `--ignore-https-errors` (`browser-testing.dev-site-tls`; the free site's certificate is expired); quote URLs with `?`; log in per `browser-testing.wp-login-flow` with each site's credentials. Screenshots with `--full` and an absolute path into `<absolute task folder>/handoffs/screenshots/eval-*.png`.

On each site open the config editor's section create page, `admin.php?page=sek-config-edit&type=section&action=create`, and read the field types the page offers. The reliable read is the page's `<script type="application/json" data-field-types>` payload (`agent-browser eval` returning the handles of its `fieldTypes`), backed by a screenshot of the field-type picker opened with the click-snapshot-click sequence (template § Shadcn Custom-Combobox Interaction Pattern).

- Premium: `global-section` is offered (Pro's only field-type YAML). `auto-uuid` is a registry field type with no YAML anywhere, so it is not expected in this list.
- Free: `global-section` is absent.
- No field-type load error notice on either page.

## Phase 4: Qualitative review

- Loader semantics preserved: free first; extension directories overlay by handle; collision warning plus `collision` envelope with the right `file` and `otherFile`; errors accumulated; cache key covers the directory list. Compare with `git show HEAD:site/web/app/plugins/section-editor-kit/includes/AdminPages.php` for the deleted branch.
- `ExtensionRegistryImpl`: order kept, duplicates ignored, trailing slash normalised; the contract docblock matches.
- One seam replaces the two deleted test overrides; both test subclasses use it; no retained delegate of the deleted methods (lesson `refactors-replace`).
- Comments: every comment that described Pro hooking at priority 10 now states the 4 / 5 / 10 / 20 hierarchy (`rg -n "priority 10|Priority 10" site/web/app/plugins/section-editor-kit/section-editor-kit.php site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php`).
- Scope: Pro main file, `Bootstrap.php`, the contract, `ExtensionRegistryImpl.php`, `AdminPages.php`, their tests, `check-package.mjs` and its test. No TypeScript, no MetaBox, no version-constant change.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`: one entry per check (command, exit, verbatim output on failure), the contract verification, the browser results with screenshot paths, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
