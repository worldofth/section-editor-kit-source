# Documentation — ifm-5-2: WCEPro\Migrations\Runner PHP class + PHPUnit fixture-driven parity tests

You are the documentation step in a standard task pipeline. This adapts `templates/documentation/deviation.md` — the deviation variant is chosen because cross-language byte-identical parity routinely surfaces encoding edge cases (associative-vs-list array shapes, integer-vs-string coercion, PHP's `array_key_exists` semantics, JSON empty-shape distinguishability), and the deviation template's verbatim-quote discipline is load-bearing for the cross-task continuity into ifm-5-review.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-5-2`
- `task_title`: "WCEPro\\Migrations\\Runner PHP class + PHPUnit fixture-driven parity tests"
- `task_complexity`: 4hr
- `generator_handoff`: path to the generator-result handoff (iteration-N copy if there were retries; `.../tasks/ifm-5-2/handoffs/generator-result-*.md`)
- `evaluator_handoff`: path to the evaluator-result handoff (`.../tasks/ifm-5-2/handoffs/evaluator-result-*.md`)
- `verdict`: the evaluator's verdict (`pass` / `iterate` / `fail`)
- `last_session`: current last session number from the progress index

## Step 1 — Read prior handoffs

Read the generator-result handoff and the evaluator-result handoff. Capture:

- **From the generator handoff**: what was implemented (the `Runner` class + the `RunnerTest` class), file paths created, deviations narrative (quoted verbatim — load-bearing), lessons-applied narrative for `cross-source-schema-parity` and any additional applied lessons (`premium-suite-default-test`, `host-vs-container-path-discipline`, `wp-cross-plugin-hook-contract`).
- **From the evaluator handoff**: mechanical check results (`php-test` pass/fail; both suites' counts), canonical-source pin verification at all three locations, sentinel-strings grep results, ARRAY_FIELD_TYPES grep results, `--list-tests` discovery confirmation (the 15-data-set count), qualitative findings if any.

Do not paraphrase the generator's Deviations section — quote it verbatim into the progress session. The deviation narrative is the input for the Phase 5 review's appendix on cross-source parity and the Phase 5 review's task design assessment.

## Step 2 — Write the progress session

Next session number: `last_session + 1`. Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as a structural starting point. Populate:

- **Summary**: One or two sentences. Example: "Implemented `WCEPro\\Migrations\\Runner` with byte-identical algorithm to ifm-3-1's TS runner, and `RunnerTest` consuming `tests/fixtures/migrations/parity-cases.json` via `@dataProvider` to assert all 15 cases pass parity. Evaluator pass on `make test` (both free + premium suites); canonical-source pin verified at three locations."

- **What was implemented**: The `Runner` class (location, namespace, public method signature, sentinel-string class constants, ARRAY_FIELD_TYPES set, private helpers). The `RunnerTest` class (location, `@dataProvider` mechanics, fixture path resolution, three `assertSame` calls per case, canonical-source pin in docblock).

- **Files changed**: Group as new vs modified. The two new files are `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` and `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php`. If `composer.lock` was regenerated, note it as benign.

- **Validation**: `php-test` result — free suite count, premium suite count, RunnerTest discovery confirmation (15 cases via `--testdox`), the three cross-source-parity grep gates' outcomes. Note that `type-check`, `lint`, `test`, `build`, `browser` are `not-applicable` for this task by design.

- **Deviations**: Quote every deviation from the generator's handoff verbatim. Use the deviation template's structure:
  ```
  ### Deviation N
  
  Description: <verbatim quote from generator-result>
  
  Pre-approved at task-creation time: yes / no.
  
  Budget counted: yes / no. <Rationale.>
  
  Why this deviation matters for ifm-5-review and downstream:
  <one short paragraph explaining the cross-task implication — e.g., "encoding asymmetry surfaced as
  an empty-array shape distinction that PHP cannot enforce at the comparison level; documented as a
  known limitation rather than a bug, but flagged for Phase 5 review's Appendix A — Cross-Source
  Parity Audit.">
  ```
  
  If the generator reports no deviations, write "No deviations from the task plan. The PHP runner's algorithm structurally mirrors ifm-3-1's TS runner; the PHPUnit class reads the shared fixture via `@dataProvider` and asserts byte-identical output across all 15 cases." Set this section's tone matter-of-factly.

- **Lessons applied**: Three narratives:
  
  1. **`cross-source-schema-parity` (weight 5, prescribed)** — how the three-layered defence was applied: (a) prompt directive enumerated byte-identical surfaces; (b) static-context files quoted every parity-relevant string verbatim from ifm-5-1 and ifm-3-1; (c) the evaluator's confirmatory grep verified the canonical-source pin at all three locations and the closed-enum sentinel strings + ARRAY_FIELD_TYPES set membership in the PHP runner. The fixture file at `tests/fixtures/migrations/parity-cases.json` is the single source; both languages read it, both assert byte-identical output.
  
  2. **`premium-suite-default-test` (applied, not prescribed)** — `RunnerTest` runs unconditionally under `make test` via the existing `WP_TESTS_LOAD_WPCE_PRO=1` suite-level gating; no per-class env-var gating was introduced. The evaluator's `--list-tests` check confirmed 15 data-set invocations are discovered. This is the canonical use-case for the lesson — a new premium-suite test class lands and the suite count visibly increases.
  
  3. **`host-vs-container-path-discipline` (applied, not prescribed)** — fixture path resolved via `__DIR__` + `realpath()` (filesystem-agnostic). Verified to land at `/var/www/html/tests/fixtures/migrations/parity-cases.json` inside the Docker container; the same resolution works on the host filesystem when running PHPUnit outside the container.
  
  4. **`wp-cross-plugin-hook-contract` (applied, not prescribed)** — the free→premium dependency direction was honoured: `WCEPro\Migrations\Runner` imports `WCE\Migrations\Path` via a `use` statement. No premium-namespaced classes leak into the free plugin tree.

- **Cross-task continuity**: One paragraph stating that the Phase 5 review (ifm-5-review) will audit:
  - Cross-source parity (appendix A): the canonical-source pin at three locations, the 15-case enumeration order in fixture vs PHP `--testdox` output, byte-identical PHP runner outputs against fixture expectations.
  - Premium-suite default verification (appendix B): `make test` runs `RunnerTest` without per-class gating.
  - Free/premium boundary audit (appendix C): the runner's single `use WCE\Migrations\Path` import is the documented design.
  
  This paragraph is the cross-task signal for ifm-5-review's reviewer to find the audit anchors.

Write as clear flowing prose. Use markdown for code references and bullet lists where genuinely clearer (the file-list, the validation-status table, the deviation entries).

## Step 3 — Update the progress index

Read `{spec_path}/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a `sessions` entry:
   - `id`: the new session number (zero-padded)
   - `file`: `session-{NNN}.md`
   - `task_id`: `ifm-5-2`
   - `phase`: 5
   - `date`: today's date in `YYYY-MM-DD` form
   - `type`: `implementation`
   - `verdict`: pass / iterate / fail
   - `iterations`: read the handoffs index to count
   - `lessons_applied`: `[cross-source-schema-parity, premium-suite-default-test, host-vs-container-path-discipline, wp-cross-plugin-hook-contract]`

Match the entry shape of recent sessions — read the most recent 2-3 entries before editing.

## Step 4 — Update the task index

Read `{spec_path}/tasks/index.yaml`. Edit the `ifm-5-2` entry to set:

- `status: passed` (if verdict is `pass`)
- `status: failed` (if verdict is `fail`)
- `failure_count`: read the iteration counts from handoffs
- `last_failure_reason`: empty if pass; brief reason if fail
- `deviations`: a list of deviation entries quoted from the generator-result handoff. Each entry: `{description, pre_approved, budget_counted, [notes | rationale]}`. Mirror the shape of existing deviation entries (look at ifm-3-2 or ifm-4-2 in the index for reference).

Also update the top-level fields:

- `current_phase`: stay at 5
- `next_task`: `ifm-5-review`

If deviations were captured, increment `meta.deviation_tracking.current_count` and add `ifm-5-2` to `meta.deviation_tracking.tasks_with_deviations` if not already present.

## Step 5 — Evaluate diagrams

Read the architectural diagrams under `.context/praxis/diagrams/architecture/`:

- `reconciliation-flow.md` — the TS-side reconcile→migrate composition is already documented from ifm-3-2; this PHP runner is the PHP-side mirror and is NOT exercised at React mount time. The PHP runner appears in the system only when ifm-6-1's REST endpoints land. Do NOT add the PHP runner to `reconciliation-flow.md` at this stage; it would be premature (the runner has no production caller yet — only PHPUnit's fixture-driven test).
- `crud-operations.md` — the write path is ifm-6-3's territory; the runner is transform-only and does NOT touch CRUD. No update needed.
- `overall-architecture.md` — the runner is a leaf-level PHP class with no admin-page or REST integration yet; surfacing it on the architecture diagram now would overstate its current reach. Defer to ifm-6-1 / ifm-6-2 when the REST + admin page wire up.

Flag in the documentation-result: "No diagrams updated — the PHP runner has no production caller until ifm-6-1's REST endpoints land. Diagram updates deferred to Phase 6."

## Step 6 — Craft commit message

Compose a commit message for the artefacts produced by this task. Standard project format:

```
[ifm-5-2]: feat - Add WCEPro\Migrations\Runner PHP class + PHPUnit parity tests

Implemented WCEPro\Migrations\Runner mirroring ifm-3-1's TS algorithm byte-for-byte
(source lookup, tabs traversal, ARRAY_FIELD_TYPES = ['repeater', 'sections',
'children'], immutable inputs). Added RunnerTest reading the shared
tests/fixtures/migrations/parity-cases.json via @dataProvider, asserting all 15
cases pass via assertSame. Canonical-source pin sentence carried into the test
class docblock as the third parity-pin location, completing the
cross-source-schema-parity three-layered defence seeded in ifm-5-1.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

Hand this to the orchestrator. Do NOT run `git add` or `git commit` yourself.

## Step 7 — Write process reflection

Write to `handoffs/process-reflection-documentation.md` using `templates/handoff/process-reflection.md`. Focus on tool-call friction (Edit calls that failed, Read calls returning empty, Bash command retries, index-file YAML edits that introduced syntax errors). Do not narrate what you wrote.

## Step 8 — Report

Return a structured summary following `templates/handoff/documentation-result.md`. Include:

- Session number written
- Task status set (`passed`/`failed`)
- Index updates applied (progress index + tasks index, with deviation entries quoted)
- Diagrams evaluated (none updated; rationale)
- Commit message proposed
- Any anomalies surfaced during documentation

## Boundaries

- Do not modify source code or fixture files. The generator and review-fix are the only writers of source code.
- Do not re-run tests or validation. The evaluator is the only test runner.
- Do not run git commands that modify state.
- Do not interpret the evaluator's verdict — pass through.

## Deviation template variant choice

This task uses `documentation/deviation.md` not `documentation/standard.md` because cross-language byte-identical parity work routinely surfaces encoding edge cases that the deviation template handles cleanly. The most common deviation shapes for this task:

- **Encoding asymmetry**: PHP's `json_decode` returns both `{}` and `[]` as empty PHP arrays; the empty-array shape distinction is unenforceable at the PHP comparison level. The runner produces an empty array for the empty-fixture-case expected value; the test asserts via `assertSame([], $result['failures'])` which passes for both JSON-array and JSON-object encodings on the PHP side. Document as a known limitation, not a deviation.

- **Algorithm structural mismatch**: TS surfaces failures via a module-level buffer; PHP returns failures inline as the third return-array key. This is the canonical mapping documented in `predecessor-output.md` and is NOT a deviation — it's the intended cross-language adaptation.

- **Path resolution edge**: if `__DIR__` + `realpath()` doesn't resolve in either the host or container environment, that surfaces as a test-skip with `\RuntimeException`. If the resolution form was changed during implementation, document it as a deviation.

- **Composer autoload regeneration**: if `composer dump-autoload-dev` had to run before `--list-tests` discovered `RunnerTest`, document it. Most likely it didn't (PSR-4 resolution works automatically for new files), but the discovery edge is worth flagging.

If the generator reports zero deviations and the evaluator pass is clean, the deviation template gracefully degrades to "No deviations" + the cross-task continuity paragraph; the structural overhead is minimal.
