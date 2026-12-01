# Premium PHP suite must be the default `make test` target

**What we learned**: When a project ships a free + premium plugin pair with separate PHPUnit suites, the canonical `make test` invocation must run BOTH suites by default. Gating the premium suite behind an env var like `WP_TESTS_LOAD_WPCE_PRO=1` makes premium-touching defects invisible to the standard validation flow, because every generator/evaluator that runs `make test` verbatim sees only the free count and misses failures unique to the premium plugin.

**Origin story**: Pre pa-9.5-review the project's `Makefile`'s `test` target ran `vendor/bin/phpunit` for the free plugin and conditionally ran the premium plugin's PHPUnit only when `WP_TESTS_LOAD_WPCE_PRO=1` was exported. Across pa-9.5-3, pa-9.5-4, and pa-9.5-5 — three consecutive premium-touching tasks — three different generators reported "make test → 379 tests, 1280 assertions — OK" (the free suite count) and three evaluators accepted that as a green light. The actually-failing tests (5 PHPUnit failures in pa-9.5-5's `/usage/sections-ranked` handler — see lesson `mysql-temporary-table-reopen`) lived in the premium suite and were never run. The defect shipped to main and was caught only during the Phase 9.5 review, when the reviewer ran the gated form by hand. The user's directive on the human-decision step was "I would have assumed pro tests are the default test suite we use. opting in sounds like it could be a regular failure point so we should probably look to making pro the default option instead." Fix landed in pa-9.5-review review-fix-1 (M1): the Makefile gate was removed and `make test` now runs both suites unconditionally.

**When it applies**:
- Multi-plugin or free/premium projects with separate PHPUnit suites.
- Any task touching the premium plugin (`site/web/app/plugins/wp-component-editor-pro/**`).
- Any review template, validation pipeline, or generator template that runs `make test` (or equivalent) and reports a single test count: the count should reflect ALL active suites, not just the default-shipped one.
- Pipeline templates (`standard-pipeline.yaml`, etc.) — keep the validation-runner agent's invocation simple (`make test`) and put the full-coverage logic in the Makefile.

**Counter-examples**:
- Selecting a single suite for fast iteration during development is fine (developer-driven, scoped). The discipline applies to gates: the canonical validation invocation must be complete.
- If a suite is genuinely optional (e.g. a separate experimental plugin with destabilised tests), gate it behind a non-default flag AND make this tradeoff explicit in CI/template documentation.

**Post-fix discipline**:
- Now that `make test` runs both suites by default, the historical opt-in env var (`WP_TESTS_LOAD_WPCE_PRO=1`) is obsolete in the project Makefile. Generators and reviewers no longer need to remember to set it.
- If a future change re-introduces a gate (e.g. for a third plugin), this lesson is the prior-art warning: do not gate by default, make the runner cover everything.

**Validation**: pa-9.5-review M1 (1 occurrence; surfaced after 3 consecutive sessions silently shipped a premium-suite gap). Cross-references: `acceptance-criteria` (incomplete validation runs render acceptance pins meaningless), `out-of-scope-validation` (a runner that hides failures is the worst possible signal — green + broken).
