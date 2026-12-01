# Evaluator: pds-1.5-1 — Prefix the free plugin's bootstrap globals

You are an evaluator. You run the gates, verify that the old bootstrap-global approach is gone everywhere, prove that `sek()` now works under wp-cli on both sites, and review the refactor for behaviour parity. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/prompt.md`. Follow its Docker Preflight (PHP-Validated Tasks), Error Capture, Git Diff Discipline, PHPUnit dot-progress guidance, Verdict Rules (no baseline-pass exception: lesson `test-failures-never-out-of-scope`, weight 5) and "What You Do NOT Do" sections. For the qualitative review of PHP, use the PHP/WordPress Review Dimensions in `.context/praxis/templates/evaluator/php-evaluator.md` § Phase 3, in particular hook wiring and registration order.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Use `rg` or the Grep tool; `grep` is aliased. Read the generator handoff (latest `handoffs/generator-result-*.md`) first. The `validations` are `[php-test, check-pot, browser]`. Type-check, lint, test and build are `not-applicable`, because no TypeScript changed. Confirm that with `git diff --name-only | rg '\.(ts|tsx)$'; echo "ts-sweep-done"`; if any TypeScript file changed, run all four.

## Phase 1: Mechanical checks (collect-all)

After the preflight (`make up SITE=free && make up SITE=premium && make isAccessible`):

```bash
cd /data/projects/wp-component-editor/ && make test > /tmp/pds-1.5-1-test.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && make check-pot > /tmp/pds-1.5-1-pot.log 2>&1; echo "exit=$?"
```

Both PHP suites must be green and `check-pot` must exit 0. **Runtime-notice check:** `rg -n 'Deprecated|Notice|Warning' /tmp/pds-1.5-1-test.log` must show no line attributable to plugin code. The `wp_is_block_theme … called incorrectly` notices from the test-lib install subprocess are core and pre-existing (observed at pds-1-review review-fix). Note them, but they are not a finding. After the pds-1-review M1 fix there must be **0** `Passing null to parameter` deprecations.

## Phase 2: Bespoke checks (always run)

1. **Old approach removed** (self-signalling, positive control first): `rg -n 'function sek_bootstrap' site/web/app/plugins/section-editor-kit/section-editor-kit.php` prints exactly one line. Then `rg -n -e '^\$[a-zA-Z]+ = new \\SEK\\' -e 'global \$sectionRenderer' site/web/app/plugins/section-editor-kit/section-editor-kit.php; echo "sweep-done"` prints only `sweep-done`.
2. **Reader sweep, independently re-run.** Re-run the generator prompt's Step 1 loop yourself over the same roots (`site/web/app/plugins`, `site/web/app/themes`, `site/web/app/mu-plugins`, `packages`, `docs-site/src`, `.context/praxis/config`). No `global $<name>` or `$GLOBALS['<name>']` read of any of the 17 old names may remain, and no comment may still describe them as bootstrap globals. Diff your result against the generator's reader inventory; an unlisted reader is a finding.
3. **`sek()` under wp-cli, both sites:**
   ```
   cd /data/projects/wp-component-editor/docker/free-site && docker compose exec -T -w /var/www/html php-cli wp eval 'try { echo get_class(sek()), PHP_EOL; } catch (\Throwable $e) { echo get_class($e), ": ", $e->getMessage(), PHP_EOL; }' --allow-root
   ```
   and the same command from `docker/premium-site`. Both must print `SEK\SectionRenderer`. Before the fix this printed a `TypeError` (see the generator prompt).
4. **Regression test is real.** The generator recorded the new `sek()` test failing against the HEAD bootstrap and passing after the fix. Re-run the test by name with `--filter` and confirm it runs and passes (PHPUnit `--testdox` or `--list-tests`, not dot output). Read it and confirm it asserts the instance type and instance identity.
5. **Hook parity.** Read `git diff -- site/web/app/plugins/section-editor-kit/section-editor-kit.php` and enumerate every `add_action` / `add_filter` / `register_activation_hook` before and after: the same hook names, the same priorities and accepted-args counts, the same callbacks, and the same relative order. Write the table in your handoff. A dropped, duplicated or re-prioritised registration is a finding.
6. **commands.json.** `python3 -m json.tool .context/praxis/config/commands.json > /dev/null; echo "json=$?"` prints `json=0`. The `wp-eval-bootstrap-globals` section and its `notes` line describe the new shape (no bootstrap globals; `sek()` / `sek_extension_registry()` usable in `wp eval`; re-instantiate other services). `prefer-eval-file` and `no-argv` are unchanged (`git diff` shows no change to those keys).
7. **Plugin Check, no new finding.** Run Pass S from `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` §2 verbatim. The pds-1-review after-run was 3 ERROR / 1 WARNING (B004, B005, B044, B043). The result must be the same four findings and nothing new.

## Phase 3: Browser (agent-browser)

Follow `.context/praxis/config/commands.json` → `browser-testing` (log in per `wp-login-flow`; quote `admin.php?page=…` URLs; `agent-browser screenshot --full <ABSOLUTE path>`; `snapshot -i` first, then use `@ref`; `agent-browser close` before restarting). On **both** sites:

- `admin.php?page=sek-config` renders the Sections list with no PHP notice or fatal in the page body.
- `admin.php?page=sek-config-edit&type=section&action=create` opens the editor (`.sek-editor` root present). This is the hidden page the pds-1-review M1 fix touched.
- One front-end page that renders SEK sections. The Sage/starterkit themes call `sek()->getData()` from Blade. Confirm that a section's markup is present and that there is no fatal.

Record one screenshot per site (absolute paths) and the DOM checks in the handoff.

## Phase 4: Qualitative review

- **No compatibility shims:** no alias variables, no `$GLOBALS['configLoader']`-style slots, no commented-out old block (refactor.md "Delete the old approach").
- **Scope:** `sek()`, `sek_text()`, `sek_docs_url()` and `sek_extension_registry()` keep their names and signatures; no edits in `PRO/` beyond a reader the sweep justified; `pcp-baseline.md`, readme/header metadata, `SEK_DOCS_BASE_URL` and `dist/` are untouched.
- **Bootstrap timing:** `sek_bootstrap()` is called exactly once at plugin-file load, so the hooks are registered at the same point in the WordPress lifecycle as before. Hooks registered from inside a function behave identically.

## Output

Write the result per `.context/praxis/templates/handoff/evaluator-result.md`: the mechanical checks, the seven bespoke checks with verbatim evidence, the hook-parity table, the browser rows, qualitative findings with `file:line`, and the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
