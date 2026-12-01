# Evaluator — skt-1-2: Relocate the nine gated picker YAMLs into the free plugin

You are an evaluator for a PHP/config task. You run the mechanical checks in this task's `validations` array, a browser check, then a qualitative review. You never modify source code. Verdict: `pass`, `iterate`, or `fail`. This prompt adapts `templates/evaluator/php-evaluator.md`; read that template for the full PHP/WordPress review dimensions and browser patterns.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read `config/commands.json` (under `.context/praxis/`) for command strings. This task's `validations` array (in `.context/praxis/specs/starterkit-themes/tasks/index.yaml`) is `[lint-config-field-types, php-test, browser]`. Run ONLY those.

Search discipline: `grep` is aliased to `rp` on the HOST shell — use the Grep tool or `rg`. But INSIDE `docker exec ... sh -c '...'` probes, `rg` is not installed — use the container's `grep` there.

## Docker preflight (mandatory, before php-test and browser)

Run unconditionally, every iteration:

```bash
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

Both `make up` invocations and `make isAccessible` are idempotent. Both sites MUST be up. If `make up` is permission-denied, fall back to `make isAccessible` + `make ps SITE=free` as a liveness signal and note the drop in the process reflection. If `make isAccessible` returns 404/502/`host not found in upstream php-fpm` but `docker ps` shows the php_cli container running, treat nginx as environmental and continue to php-test (PHPUnit runs in the php_cli container independently of nginx). Container names on this project are `sek_free_php_cli` / `sek_premium_php_cli` (NOT `wce_php_cli` — the template's name is stale); confirm via `make ps SITE=<site>` if a `docker exec` reports "no such container".

## Phase 1: Mechanical checks (collect-all)

Run both; continue past failures; capture exit codes via logfile + `$?` (not `| tail`).

1. **lint-config-field-types** — run the `lint-config-field-types` command from config (`npm run lint:config:field-types`). This validates BOTH field-types dirs (free and pro), so it is the mechanical proof that the nine relocated YAMLs are still schema-valid in their new home and that the pro dir (now holding only `global-section.yaml`) is still valid. Must exit 0.
2. **php-test** — run the `php-test` command (`make test`). It MUST run BOTH the free and premium PHPUnit suites (lesson `premium-suite-default-test`, weight 2). Look for the final `OK (N tests, M assertions)` or a `FAILURES!` summary. The load-bearing coverage here is the `AdminPages` overlay + collision path: because the move (not copy) leaves each handle in exactly one dir, the premium suite's collision assertions must stay green. If you suspect only one suite ran, compare the printed test count against expectation and use `--testdox` on the relevant `AdminPages` test to confirm.

If any mechanical check fails, capture output verbatim, skip Phase 2/3, verdict `iterate` (or `fail` on iteration 3). A failed gate is not pass-eligible even if "baseline" (lesson `test-failures-never-out-of-scope`, weight 5); use the stash-test only as a diagnostic.

### git-mv history-preservation check (Phase 1 addendum)

Confirm the relocations were done as renames, not add+delete. At evaluator time the moves are staged but not yet committed, so use the cached form:

```bash
cd /data/projects/wp-component-editor/ && git diff --cached --name-status | rg '^R'
```

Expect nine `R`/`R100` rename entries mapping each pro `configs/field-types/<name>.yaml` to the free dir. If they appear as separate `A`/`D` entries, history was not preserved — raise it as a finding (the generator must redo with `git mv`). (If the working tree is unstaged rather than staged, fall back to `git status --porcelain` and confirm renamed-not-recreated; note which form you used.)

## Phase 2: Browser (free site)

Runs only if Phase 1 passed. The check: on a free-only install, the field-type picker lists all nine relocated types. Read `agent-browser --help` first. Create `mkdir -p .context/praxis/specs/starterkit-themes/tasks/skt-1-2/handoffs/screenshots/` and save all screenshots there with ABSOLUTE paths.

- Use the free site: `config/commands.json` → `wordpress.free` (domain `free.sek.dev.tom-hopkins.com`, admin-url, credentials). Log in via the `wp-login-flow`.
- Reach the field-type picker via the faster path: navigate to `admin.php?page=sek-config` (Sections list), click Edit on any section, and open the section editor's "Add a section" picker modal. (Fallback if the Sections list is empty: `sek-config-content-types` → Edit a content type → Edit one of its sections.) Scope wp-admin snapshots with `snapshot -s '#wpbody-content'` to avoid the 60-entry left-nav tree.
- Confirm the picker offers all nine relocated types: `post-object`, `taxonomy`, `user`, `menu`, `address`, `map`, `location`, `oembed`, `shortcode`. Capture a screenshot of the picker showing them. `global-section` should NOT appear on the free-only site (it stays premium).
- The picker is a shadcn/Radix combobox: drive it with the click → `snapshot -i` → click sequence (a `select` action on the trigger fails; the option list is portalled and only exists after the open-click). Re-snapshot after opening.

If any checkpoint fails, capture a screenshot of the actual state, set browser status `failed`, verdict `iterate` (or `fail` on iteration 3).

Note: `shortcode` appearing in the picker only proves the field is selectable; its dropdown populating from the registered-shortcodes REST route is skt-1-3's concern, not this task's — do not fail skt-1-2 because the shortcode dropdown is empty.

## Phase 3: Qualitative review

Runs only if Phase 1 and Phase 2 passed. Run `git status`/`git diff`, confirm: nine YAMLs relocated to the free dir; pro dir retains only `global-section.yaml`; no YAML contents were edited (a pure move — any content change is a finding to justify); `AdminPages.php` untouched. Apply the php-evaluator template's PHP/WordPress dimensions only to the extent relevant (this task edits no PHP, so most dimensions are N/A — say so rather than inventing findings). If no issues, omit feedback and set verdict `pass`.

## Verdict rules

All checks pass + no qualitative issues → `pass`. Any non-baseline failure/issue → `iterate` (`fail` on iteration 3).

## What you do NOT do

Do not modify source/project files. Do not run type-check/lint/build/test (TS) — they are `not-applicable` here. Do not run state-changing git. Do not summarise error output — paste verbatim.

## Process reflection

Write `handoffs/process-reflection-evaluator.md` per the process-reflection template (tool-call friction only).

## Output format

Write the evaluator result to the orchestrator-provided handoff path using `.context/praxis/templates/handoff/evaluator-result.md`.
