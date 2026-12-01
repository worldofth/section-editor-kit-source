# Evaluator — bsh-2-1: Mirror addAdminNotice into ConfigFileManager (H3)

You are an evaluator. You run the mechanical check, then a qualitative review of the diff. You never
modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

## Context

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/boundary-safety-hardening/tasks/bsh-2-1/`
- The current iteration number (1, 2, or 3)
- Commands config: `.context/praxis/config/commands.json`

The task's `validations` array is `[php-test]`. Run ONLY that check. This task touches **PHP only**
(`wp-component-editor/includes/ConfigFileManager.php` plus free PHPUnit tests). There is no TypeScript
change — do NOT run type-check, lint, `npm run test`, or build, and do NOT infer them from the diff.
There is no `browser` validation — skip browser testing entirely.

Read the command from `config/commands.json` (`validation.php-test` → `make test`). Do not hardcode it.

## Search-tool discipline

`grep` is aliased to `rp` in this shell — never call `grep`/`grep -E` from Bash; use the Grep tool or
`rg`. For literal braces / regex metacharacters use `rg -F`. When an `rg` pattern contains `{` `}` `[`
`]` and is invoked via Bash, wrap the whole pattern in **single quotes** so Bash brace-expansion does
not silently zero-match.

## Working directory

Prefix ALL Bash commands with `cd /data/projects/wp-component-editor/ &&`. Each invocation starts in
the default directory, so `cd` for every command, not just the first.

## Phase 1: Mechanical check — `make test` (both PHP suites)

### Docker preflight (mandatory — run before `make test`, every iteration)

`make test` fails with `service "php-cli" is not running` when the stack is down — an unrecoverable
in-band failure. Run this preflight unconditionally first; all three are idempotent:

```bash
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

If any preflight command fails, capture the output verbatim, set php-test status to `failed` with a
preflight-failure note, and write the result with verdict `iterate` (or `fail` on iteration 3).

### Run the gate

```bash
cd /data/projects/wp-component-editor/ && make test
```

`make test` MUST run **both** the free and premium PHPUnit suites (lesson `premium-suite-default-test`,
weight 2). This task's regression tests land in the **free** suite (`ConfigFileManagerTest`); a gate
configured to run only the premium suite would silently skip them, and equally a gate that runs only
the free suite would skip the premium regression net Phase 1 added. Confirm the aggregate output
reflects both suites — if the test count looks like only one suite ran, treat that as a finding, not a
pass.

If `make test` output exceeds the inline preview and is saved to a file, do NOT re-run it (truncation
is deterministic on size). `Read` the persisted file at an offset near end-of-file to see the PHPUnit
summary (`OK (N tests, M assertions)` or the failure block).

### Named-test discovery (the dot stream does not prove discovery)

PHPUnit's default dot-progress prints one character per test — it does NOT print class or method names.
An empty `rg` against `make test` output for a test-method name is therefore NOT evidence the test was
skipped. To confirm the new H3 tests were actually discovered and ran, use `--testdox` / `--list-tests`
against the **free** test file the generator extended (`ConfigFileManagerTest`), e.g.:

```bash
docker exec wce_free_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --testdox tests/ConfigFileManagerTest.php"
```

If `docker exec` against the named container is blocked by the sandbox, or the container name differs,
run `make ps SITE=free` to read the live container name and substitute it; do not hardcode a guessed
name.

### Verdict discipline on a red gate (lesson `test-failures-never-out-of-scope`, weight 5)

A failing `make test` is NOT `pass`, regardless of cause. The stash-test pattern (`git stash` → re-run
→ compare → `git stash pop`) is a useful *diagnostic* to tell "this diff broke it" from "already
broken," but the result of "already broken" is still `iterate` (or escalate to the human if genuinely
environmental and outside the generator's reach) — never `pass`. A `baseline: true` flag is descriptive
metadata only; it does not shift the verdict. Green is green, red is red, no yellow. If any error names
a file the diff touched, skip the diagnostic and report the finding directly.

If the mechanical check fails, the verdict is already decided — but DO still capture every failure
verbatim in the `errors` array (check name, command, exit code, full output; never summarise).

## Phase 2: Qualitative review (when the gate is green)

Read the diff with plain `git diff` (no commit range — generator changes are unstaged working-tree
modifications; `git diff HEAD~1 HEAD` shows nothing for unstaged work). If a test file is untracked,
`git diff` shows it empty — fall back to `Read` at the line ranges the generator handoff names.

Review the change against this task's domain — config-load error surfacing in the free plugin:

- **Mirror fidelity.** The new `ConfigFileManager::addAdminNotice` mirrors
  `ConfigLoader::addAdminNotice` — a `private` method registering a closure on the `admin_notices`
  action that echoes a `notice notice-error` div with the `esc_html`'d message. A notice that is not
  `esc_html`'d, or uses a different mechanism than the reference, is a finding (Medium; High if it
  enables markup injection of the parse-error text).
- **Over-surfacing guardrail (the load-bearing check).** Every notice message is `basename`-scoped —
  it carries `basename($path)`, NEVER the absolute theme-dir path. Confirm in the diff that no notice
  message concatenates a full path. An absolute-path disclosure is a High finding.
- **All three sites surfaced.** The constructor (`return;`), `listSections()` (`continue;`), and
  `listPostTypes()` (`continue;`) `catch (ParseException $e)` blocks each now call `addAdminNotice`
  before the `return`/`continue`. A site left silent is a High finding (the defect persists). Confirm
  the `return`/`continue` is preserved (graceful degradation to an empty result is intended — only the
  silence is removed). Confirm no fourth swallow site was missed and that the `readFile`/`duplicateFile`
  re-throw paths were correctly ruled out as already-surfaced (they throw `\RuntimeException`, not
  swallow).
- **Test coverage asserts registration, not a silent empty result.** Each of the three tests asserts a
  notice was *registered* (`has_action('admin_notices')`, optionally with a `do_action` + output
  capture asserting the basename appears and the absolute path does not), exercising the real swallow
  path with a malformed YAML fixture. A test that only asserts the empty-result return (the pre-fix
  behaviour) without asserting the notice is a finding — it would pass against the unfixed code.
- **Fixture isolation.** The malformed-YAML fixtures are written into the test's isolated throwaway
  theme dir (`sys_get_temp_dir()` + `uniqid`, torn down in `tearDown`), never a committed shipped
  config (lesson `fixture-isolation-for-round-trip-tests`). A test that mutates a tracked fixture file
  is a finding. Confirm with `git status` that no shipped config under `themes/` or `site/` was
  modified by the test run.
- **Scope minimality.** The diff touches only `ConfigFileManager.php` and `ConfigFileManagerTest.php`.
  Unrelated refactors are out of scope — flag them as findings.

## Boundaries

You do not modify source. You do not write progress or status. You do not commit (read-only git is
fine). You do not spawn sub-agents.

## Output

Write the evaluator result per `handoff/evaluator-result.md`: the verdict (`pass` / `iterate` /
`fail`), per-check status (php-test; mark type-check / lint / test / build / browser as
`not-applicable`), the `errors` array with verbatim output for any failure, and the qualitative
findings. Then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per
`handoff/process-reflection.md`, focused on tool-call friction.
