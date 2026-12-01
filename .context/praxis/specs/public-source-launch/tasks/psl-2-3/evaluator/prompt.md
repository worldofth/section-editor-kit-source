# Evaluator: psl-2-3 — Rename slice 2: functions, constants, `$GLOBALS` slots, starter globals, theme helpers, tooling regexes and runbook seds

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are an evaluator for one slice of a total rename. You run the mechanical checks, re-run the slice's sweep independently, verify the version gate held, dispatch Playwright sequentially and check the three themes render, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/php-evaluator.md` (selected because the validations hold `php-test` and no `type-check`, `lint` or `build`): its Docker Preflight, Error Capture, Baseline-Failure Triage, Phase 2 browser rules, Phase 3 PHP/WordPress review dimensions, Phase R and verdict rules apply as written. It adds Phase Sw from `.context/praxis/templates/evaluator/sweep-verification.md` and the Playwright-Dispatch Variant from `.context/praxis/templates/evaluator/prompt.md`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-2-3/`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

Read first: the newest `handoffs/generator-result-<n>.md`; the task's `validations` in `.context/praxis/specs/public-source-launch/tasks/index.yaml` (`[check-prefix, php-test, test, test-pro, check-pot, check-schema, lint-config, lint-config-field-types, check-docs-links, release-free, plugin-check, browser]`); `scripts/prefix-rename/mapping.yaml` (the `psl-2-3` rows); the psl-2-1 baseline and psl-2-2's handoff.

## Phase 1: Mechanical checks (collect-all, sequential)

Each with `echo "exit=$?"` read off the command:

1. `npm run check:prefix -- --slice psl-2-2 --slice psl-2-3`: exit 0. `npm run check:prefix`: exit 1 expected. Its total equals the psl-2-1 baseline minus the `psl-2-2` and `psl-2-3` baseline counts, adjusted for any rows the slices added (from their handoffs' Deviations).
2. Docker preflight, then `make test` (both suites, no premium skip line), `npm run test -- --run`, `npm run test:pro -- --run`.
3. `npm run check:docs-links`: exit 0, and `git -C docs-site status --porcelain -- src/lib/plugin-links/docs-links.json` is empty (A8: the JSON is byte-identical; the generator never regenerated it).
4. `make check-pot`, `npm run check:schema`, `npm run lint:config`, `npm run lint:config:field-types`.
5. `npm run release:free`, then `bash scripts/plugin-check.sh` (the script, not `make`; shell-hazards hazard 5).

## Phase Sw: Sweep verification

- **Sw1/Sw2.** Re-run the slice sweeps. Then, independently, build a fixed-string token file from the `old` of every `psl-2-3` row with `match: literal`. Run `node -e 'import("./scripts/check-prefix-sweep.mjs").then(m=>process.stdout.write([...m.DOMAIN_ROOTS,...m.EXCLUDED_PATHS.map(p=>":(exclude)"+p)].join("\0")+"\0"))' | xargs -0 git ls-files -z -- | xargs -0 rg -n -F -f <token file>`, which lists the files under the `DOMAIN_ROOTS` entries minus one `:(exclude)<entry>` per `EXCLUDED_PATHS` entry, both constants exported by `scripts/check-prefix-sweep.mjs` (the import has no side effect: the checker's CLI runs only behind its main guard), and read the output. Run each `regex` row's `pattern` separately with `rg -n -P -e '<pattern>'`. Classify each hit:
  - in an `EXCLUDED_PATHS` entry or matching an allowlist rule: fine;
  - in a tracked tree outside the domain: an informational residual for psl-2-7;
  - anywhere else: a High finding.
- **Sw4, confounders.** Unchanged: `WP_TESTS_LOAD_SEK_PRO` (`Makefile`), `SEK_E2E_*`, `sek_e2e_*`, the heredoc labels `SEK_TIER_A_EOF` and `SEK_MU_PLUGIN_EOF` in `operations/`, the `SEK requires at least` / `SEK tested up to` headers, `$sekAttr`, and every psl-2-4 and psl-2-5 form (spot-check five by `rg -c` against the psl-2-1 baseline).
- **Sw5.** Re-run the pre-substitution cross-check over `git diff --name-only` and read every changed line whose old side holds `sek` or `SEK` but no `psl-2-3` row.

## Phase 2a: The version gate and the cross-plugin contract

- `rg -n 'version_compare\(' PRO/section-editor-kit-pro.php | rg -v -F '//'`: exactly three predicate copies (the filter drops the explanatory comment near line 140), each reading the new free constant and the new Pro minimum; the priority-20 guard's `$required` reads the new minimum; no copy reads an old name (lesson `wp-cross-plugin-hook-contract`).
- The generator's handoff carries `wp plugin list` before and after the gate edit set, and a real request. Repeat it: `wp plugin list --fields=name,status,version` on the premium site, one real admin request, then `wp plugin list` again. Both plugins `active`. A deactivated Pro is a High finding.
- `sek_extension_registry()`'s successor and its `$GLOBALS` slot agree: a `wp eval-file` on the premium site (`docker cp` a script into the php-cli container, per `commands.json` → `wp-eval-bootstrap-globals.prefer-eval-file`) calls the renamed accessor and prints Pro's registered field-type directory; the script is removed afterwards.

## Phase 2: Browser and Playwright (only if Phase 1 is green)

- **Playwright**, per `evaluator/prompt.md` § Playwright-Dispatch Variant, **sequentially**: `npx playwright test --project=spot-check-free --output test-results/psl-2-3-eval-free`, then `--project=spot-check-premium --output test-results/psl-2-3-eval-premium`, with the post-run cleanup verification after each.
- **Themes.** On the free site, with the active theme read first and restored after (`docker compose -f docker/free-site/docker-compose.yml exec -T -w /var/www/html php-cli wp theme list --status=active --fields=name`, `wp theme activate …`), load a page with sections under **starterkit** and under **starterkit-classic**, and on the premium site under **sage**. For each, compare the rendered sections with the page's `_sek_data` (`wp post meta get <id> _sek_data`): sections render, not the `the_content()` fallback that a false `function_exists` guard produces. `agent-browser close`, then `--ignore-https-errors` on the first `open`. Screenshots with `--full` and absolute paths into `<absolute task folder>/handoffs/screenshots/eval-*.png`. Afterwards, `git status -- site/web/app/themes` shows only the generator's edits.
- **Starter.** On the free site, run the starter install then remove flow (the admin "Starter" page, or the handlers through `wp eval-file`) against a scratch theme copy as `plugin-check.sh`'s smoke does, or confirm from its run in Phase 1 step 5 that the starter smoke passed; read the written `page.php` replacement line: it calls the renamed render function.

## Phase 3: Qualitative review

- `scripts/pro-test-build.mjs` has no test. Re-run the generator's read-only `node -e`, which applies its renamed regex to `PRO/section-editor-kit-pro.php`; it prints the renamed version `define` line.
- Tooling: `scripts/export-docs-links.mjs`'s regex and error text, `scripts/pro-test-build.mjs`'s regex and comments, `scripts/plugin-check.sh`'s `MARK_RE` (`section-editor-kit|SEKEditor\\|sekeditor_`, row `tooling-plugin-check-mark-re`) and smoke checks all name the new forms. A regex that can no longer match its constant is a High finding (the tool throws or silently skips).
- Runbooks: each changed `sed` in `operations/release-free.md`, `release-pro.md`, `release-wporg-svn.md` extracts the renamed constant. Run each changed extraction command read-only against the live file and compare with the block's stated expected output.
- The gitignored dev mu-plugin edit is recorded in the handoff (it is untracked; read the file to confirm `sekp_fs` is gone and `sekp_fs_loaded` remains for psl-2-4).
- PHP/WordPress dimensions on the changed PHP: no compatibility aliases for old function names (zero users, D7; lesson `refactors-replace`), `$GLOBALS[...]` slots kept explicit (lesson `plugin-main-file-is-not-global-scope`).

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`: one entry per check (command, exit, verbatim output on failure), the Sw results, the version-gate and plugin-state reads, the A8 check, the Playwright results with output dirs, the theme results, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
