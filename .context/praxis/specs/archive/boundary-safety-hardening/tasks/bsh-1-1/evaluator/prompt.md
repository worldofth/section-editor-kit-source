# Evaluator — bsh-1-1: Coordinated boundary-honesty fix (H1 + H2 + H5 + XOR)

You are an evaluator. You run the mechanical check, then a qualitative review of the diff. You never
modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

## Context

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/boundary-safety-hardening/tasks/bsh-1-1/`
- The current iteration number (1, 2, or 3)
- Commands config: `.context/praxis/config/commands.json`

The task's `validations` array is `[php-test]`. Run ONLY that check. This task touches **PHP only**
(`wp-component-editor-pro/includes/RestController.php` plus premium PHPUnit tests). There is no
TypeScript change — do NOT run type-check, lint, `npm run test`, or build, and do NOT infer them from
the diff. There is no `browser` validation — skip browser testing entirely.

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

`make test` MUST run **both** the free and premium PHPUnit suites (lesson
`premium-suite-default-test`, weight 2). This task's regression tests land in the **premium** suite;
a gate that runs only the free suite would silently skip them. Confirm the aggregate output reflects
both suites — if the test count looks like only the free suite ran, treat that as a finding, not a pass.

If `make test` output exceeds the inline preview and is saved to a file, do NOT re-run it (truncation
is deterministic on size). `Read` the persisted file at an offset near end-of-file to see the
PHPUnit summary (`OK (N tests, M assertions)` or the failure block).

### Named-test discovery (the dot stream does not prove discovery)

PHPUnit's default dot-progress prints one character per test — it does NOT print class or method
names. An empty `rg` against `make test` output for a test-class name is therefore NOT evidence the
class was skipped. To confirm the new H1/H2/H5/XOR regression tests were actually discovered and ran,
use `--testdox` / `--list-tests` against the premium test files the generator added or extended (read
the generator handoff's "Files changed" / "Tests added" for the exact file or class names), e.g.:

```bash
docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor-pro && vendor/bin/phpunit --testdox tests/<FileOrSubdir>"
```

If `docker exec` against the named container is blocked by the sandbox, or the container name differs,
run `make ps SITE=premium` to read the live container name and substitute it; do not hardcode a
guessed name.

### Verdict discipline on a red gate (lesson `test-failures-never-out-of-scope`, weight 5)

A failing `make test` is NOT `pass`, regardless of cause. The stash-test pattern (`git stash` →
re-run → compare → `git stash pop`) is a useful *diagnostic* to tell "this diff broke it" from
"already broken," but the result of "already broken" is still `iterate` (or escalate to the human if
genuinely environmental and outside the generator's reach) — never `pass`. A `baseline: true` flag is
descriptive metadata only; it does not shift the verdict. Green is green, red is red, no yellow. If
any error names a file the diff touched, skip the diagnostic and report the finding directly.

If the mechanical check fails, skip Phase 2 (qualitative review of correctness can wait until the gate
is green) only insofar as the verdict is already decided — but DO still capture every failure verbatim
in the `errors` array (check name, command, exit code, full output; never summarise).

## Phase 2: Qualitative review (when the gate is green)

Read the diff with plain `git diff` (no commit range — generator changes are unstaged working-tree
modifications; `git diff HEAD~1 HEAD` shows nothing for unstaged work). If a newly-created test file
is untracked, `git diff` shows it empty — fall back to `Read` at the line ranges the generator handoff
names.

Review the change against this task's domain — REST boundary honesty in the premium plugin:

- **Wire-message immutability (the load-bearing guardrail).** Confirm NO handler appends
  `$e->getMessage()`, `$wpdb->last_error`, or any SQL fragment to its `WP_Error` wire message. The
  diagnostic detail must go to `error_log` ONLY; the wire message must be byte-identical to HEAD
  ("Failed to create/update/delete global section", status 500). A leak here is a Critical finding.
- **`error_log` idiom fidelity.** Each of the three H1 handlers logs via `error_log` with the `[WCE] `
  prefix, mirroring the in-repo `error_log(sprintf('[WCE] …'))` idiom, and the log carries
  `$e->getMessage()`. A swallow with no log (the original defect) is a High finding.
- **Capturing-catch restore on delete (H1c).** Confirm `handleDeleteGlobalSection`'s catch is now
  `catch (\RuntimeException $e)` (capturing) and that `$e` is referenced only after the restore. An
  unrestored `catch (\RuntimeException)` that still references `$e` is a fatal — the H1 delete test
  should catch it, but verify the source directly.
- **Args triad correctness (H2).** `post_id` declares both `'minimum' => 1` AND
  `'validate_callback' => 'rest_validate_request_arg'`. The `validate_callback` is what makes
  `minimum` reject (400) rather than silently `absint`-clamp. `minimum` without the validate_callback
  is a High finding (it does not actually reject).
- **`section_path` optional-arg safety (H5).** The shape-check is a light list-of-(string|int) check,
  NOT a deep validation against the config tree. The absent case stays valid (the handler treats a
  missing/non-array value as `null`). A shape-check that rejects the absent case is a High finding
  (it breaks every existing caller that omits `section_path`).
- **XOR runtime guard preserved.** The `migrations/preview` runtime guard returning
  `rest_migrations_ambiguous_scope` / `rest_migrations_missing_scope` (status 400) is still present
  and authoritative. If the generator added a route-level `validate_callback` for the args-layer XOR
  declaration, confirm it returns the SAME error codes + 400 so behaviour is identical. Deleting or
  weakening the runtime guard is a High finding.
- **Scope minimality.** The diff touches only `RestController.php` and premium test files. Unrelated
  refactors are out of scope — flag them as findings.
- **Test coverage actually asserts both branches.** The H1 tests assert BOTH the server log AND the
  unchanged generic wire response (not just one). H2 asserts 400 + no write. H5/XOR assert schema
  introspection + malformed-input rejection. Render-only / single-branch coverage is a finding.

## Boundaries

You do not modify source. You do not write progress or status. You do not commit (read-only git is
fine). You do not spawn sub-agents.

## Output

Write the evaluator result per `handoff/evaluator-result.md`: the verdict (`pass` / `iterate` /
`fail`), per-check status (php-test; mark type-check / lint / test / build / browser as
`not-applicable`), the `errors` array with verbatim output for any failure, and the qualitative
findings. Then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per
`handoff/process-reflection.md`, focused on tool-call friction.
