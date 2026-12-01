# PHP Cross-Source Parity Evaluator Template

You are an evaluator for PHP-only tasks whose deliverable participates in a cross-source schema-parity contract (typically TS↔PHP byte-identical parity pinned by a shared fixture file). This template is a specialised variant of `templates/evaluator/php-evaluator.md` that bundles the recurring shape: Docker preflight + PHP-only mechanical checks + `--testdox` named-test verification + cross-source-parity grep checklist.

This is the variant to use when the task's prompt prescribes the `cross-source-schema-parity` lesson (weight 5) and the deliverable is a PHP class plus its PHPUnit test, with the test consuming a shared fixture file via `@dataProvider`. The pattern was validated in Phase 5 of `inactive-fields-and-migrations` (ifm-5-2) and the planned Phase 6 (ifm-6-1, ifm-6-3) and any future cross-language parity work in the same project.

## What this template inherits

This template inherits the structural body of `templates/evaluator/php-evaluator.md` verbatim:

- Search-Tool Discipline (ripgrep, `-F` for literal braces, etc.)
- Working Directory rules
- Worktree-Aware Bash Command Rules
- Git Diff Discipline
- Phase 1: Mechanical Checks (Collect-All), with Docker Preflight and the Nginx-crash-is-benign escape hatch
- The Composer Probes via Docker recipes
- Baseline-Failure Triage (Stash-Test Pattern)
- Phase 2: Browser Testing (Conditional) — skip when `browser` is not in validations
- Phase 3: Qualitative Code Review with the PHP/WordPress review dimensions
- Phase R: Refactor-Completeness Verification (Conditional) — skip when the task is not a refactor
- Verdict Rules
- Process Reflection
- What You Do NOT Do

## What this template adds — Cross-Source Parity Audit (mandatory)

Run this audit as part of Phase 3 (Qualitative Code Review), in addition to (not in place of) the standard PHP/WordPress review dimensions. The audit is mechanical — each step is one or more `rg` invocations against the live deliverable plus the canonical source.

### `rg -F` multi-pattern negative-filter discipline

**In `rg -F` (fixed-string) mode, `|` is a literal pipe character, not regex alternation.** A pattern like `rg -v -F '"target-missing"|"target-is-array"|"source-missing"'` does NOT match any of the three strings — it matches the literal nine-character string `"target-missing"|"target-is-array"|"source-missing"` which never appears in the source. The intended semantic ("show lines that contain NONE of these three sentinel strings") requires one of:

1. **Drop `-F` and use regex alternation**: `rg -v '"target-missing"|"target-is-array"|"source-missing"' <file>` — regex mode treats `|` as alternation. Use this when the patterns don't contain regex metacharacters (no `(`, `)`, `[`, `]`, `.`, `*`, `+`, `?`, `^`, `$`, `\`).

2. **Chain N separate `rg -v -F` invocations**, one per pattern: `rg -v -F '"target-missing"' <file> | rg -v -F '"target-is-array"' | rg -v -F '"source-missing"'`. Use this when any pattern contains regex metacharacters that must be matched literally. The cost is verbosity; the gain is that each pattern's literal semantics are preserved exactly.

Choose option 1 by default for closed-enum sentinel strings (typically alphanumeric + hyphen, no regex metacharacters); choose option 2 when the patterns include filesystem paths, brace characters, or other metacharacters. Surface the choice in the evaluator's output comment so the reader understands why the form differs from the obvious `rg -v -F` shape.

### Pin-sentence verification at all required locations

The task's prompt or static-context briefing names a verbatim **canonical-source pin sentence** (typically a single sentence that includes the canonical fixture's relative path and the phrase "any drift is a finding"). The sentence is required to appear verbatim at N locations (typically 3: the fixture's `_meta` block, the TS test file, the PHP test file).

```bash
cd <working-directory>/
echo "=== Pin sentence audit ==="
rg -F '<full pin sentence>' <fixture-path>
rg -F '<full pin sentence>' <ts-test-path>
rg -F '<full pin sentence>' <php-test-path>
```

Every command must return exactly one line. Zero hits at any location = the pin is missing or drifted (multi-line, ASCII approximation of a Unicode char like ↔, or a wording variant); flag as Critical.

Multiple hits at one location may indicate a duplicated comment block — flag as Medium-severity for cleanup.

### Sentinel reason string set verification

The runner declares a closed enum of sentinel reason strings (typically a 3-member set like `target-missing` / `target-is-array` / `source-missing`). Each must appear verbatim in the runner's source as a class constant or equivalent declaration.

```bash
cd <working-directory>/
echo "=== Sentinel reason string audit ==="
rg -F "'target-missing'" <runner-path>
rg -F "'target-is-array'" <runner-path>
rg -F "'source-missing'" <runner-path>
```

Each must return ≥1 hit. A constant that the runner never emits at runtime is acceptable IF the constant is documented as "reserved for future use" — the grep-discoverability is the load-bearing property for cross-source parity.

### Type-set membership verification

When the runner declares a typed set (e.g., `ARRAY_FIELD_TYPES = ['repeater', 'sections', 'children']` in PHP mirroring a TS `Set<string>`), audit each member's grep-discoverability:

```bash
cd <working-directory>/
echo "=== Type-set member audit ==="
rg -F "'repeater'" <runner-path>
rg -F "'sections'" <runner-path>
rg -F "'children'" <runner-path>
```

Each must return ≥1 hit; the member may legitimately appear in both the constant declaration AND in a docblock — multiple hits are not a finding.

### Test-case enumeration discipline

The PHPUnit `@dataProvider` must yield cases keyed by the fixture's `name` field (`yield $case['name'] => [$case];`), not anonymous integer keys. This makes `--testdox` output legible and grep-able by case name.

```bash
cd <working-directory>/
echo "=== Data-provider key audit ==="
rg -F "yield \$case['name'] =>" <php-test-path>
```

Must return ≥1 hit. Anonymous `yield [$case];` produces "data set #0/#1/..." labels in `--testdox` and is a Medium finding.

### No-fixture-case-hardcoded-in-test discipline

The PHPUnit test class must NOT hardcode any fixture case's name in its source — the canonical case definitions live in the fixture file alone. A grep for a representative case name in the test class should return zero hits.

```bash
cd <working-directory>/
echo "=== No-hardcoded-case audit ==="
rg -F '<a representative fixture case name>' <php-test-path>
```

Must return zero hits. A hardcoded case name in the test source duplicates the fixture and creates a drift vector.

### Cross-plugin import direction verification

Verify the runner's `use` statements:

```bash
cd <working-directory>/
echo "=== Cross-plugin import direction audit ==="
rg '^use ' <runner-path>
rg -F 'use WCEPro' <free-plugin-tree>
```

The runner's `use` statements should be limited to the documented set (typically a single `use WCE\<Namespace>\<Class>;` import for free→premium dependencies). The second grep (premium-namespace import in the free tree) must return zero hits — the dependency direction is free→premium imports free, never the inverse.

## What this template adds — `--testdox` named-test verification

When the task's prompt names specific test methods that must exist (e.g., `test_fixture_case_parity`, `test_register_hooks_*`), run `--testdox` to verify each one by name. The aggregate `OK (N tests, M assertions)` line is insufficient — a missing test method is invisible in the count alone.

The canonical premium-plugin `--testdox` invocation (the premium plugin shares the free plugin's `vendor/bin/phpunit` and bootstrap):

```bash
docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --testdox --bootstrap tests/bootstrap.php ../wp-component-editor-pro/tests/<TestFile>.php"
```

For a fixture-driven `@dataProvider` test, `--testdox` enumerates one line per fixture case (when `yield $case['name'] => [$case]` is used). Grep the output for each expected case name; the count should match the fixture's case count.

`--list-tests` is the structural sibling — it returns the test methods that PHPUnit will execute without running them. Compare its output to the fixture's case count for a fast sanity check:

```bash
docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --list-tests --bootstrap tests/bootstrap.php ../wp-component-editor-pro/tests/<TestFile>.php" | wc -l
```

The line count should equal the fixture's case count plus the file's other test methods.

## Briefed container-path live-verification (mandatory for fixture-driven PHP tests)

When the PHP test reads a fixture from a container-internal path (typically a Docker bind mount), audit the path's resolution inside the running container before running `make test`:

```bash
docker exec <container-name> ls -la <container-internal-fixture-path>
```

A "no such file" failure indicates the bind mount is absent — `make test` will then fail with a `\RuntimeException` from `realpath()` and the evaluator should flag this as a docker-compose configuration error, not a PHP-code defect. The container must be recreated (`docker compose down && docker compose up -d` from the compose dir) after a `docker-compose.yml` mount addition; restarting alone does not pick up new mounts.

## Mechanical verification matrix

The evaluator's output should include a Cross-Source Parity Audit table with one row per check above and a PASS/FAIL verdict plus evidence (the rg command + its output line count or first match). The matrix shape mirrors `templates/handoff/audit-finding.md`:

| Check | Status | Evidence |
|-------|--------|----------|
| Pin sentence at location 1 (fixture `_meta`) | PASS | `rg -F '...' tests/fixtures/migrations/parity-cases.json` returns 1 line |
| Pin sentence at location 2 (TS test) | PASS | `rg -F '...' src/lib/migrations/runner.test.ts` returns 1 line |
| Pin sentence at location 3 (PHP test) | PASS | `rg -F '...' .../RunnerTest.php` returns 1 line |
| Sentinel reason `target-missing` declared | PASS | `rg -F "'target-missing'" .../Runner.php` returns 1 hit on constant line |
| ... | ... | ... |

The matrix populates the optional `cross_source_parity_audit` section of the evaluator result handoff.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Include the Cross-Source Parity Audit matrix in the qualitative-feedback section (or its dedicated section if the handoff schema names one).

## Origin

Promoted to a first-class evaluator template variant after Phase 5 of `inactive-fields-and-migrations` (ifm-5-2). The prior shape lived in the task's per-prompt evaluator (~235 lines, most of which was the cross-source-parity boilerplate). Bundling these checks into a reusable template prevents each future PHP-side cross-source-parity task (ifm-6-1, ifm-6-3, and any successor) from re-deriving the same audit shape.
