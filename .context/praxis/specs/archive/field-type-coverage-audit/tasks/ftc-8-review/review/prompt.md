# Review Prompt — ftc-8-review

You are conducting the Phase 8 review of the `field-type-coverage-audit` spec. Phase 8 is "Extend Kitchen-Sink" — the largest phase in the spec by complexity (6hr total per the plan) and the only phase with two paired implementation tasks: `ftc-8-1` (free-tier kitchen-sink extension; 26-27 field types + spec + fixture) and `ftc-8-2` (premium-tier kitchen-sink extension; 10 field types + spec + fixture + mu-plugin extension).

This prompt adapts `.context/praxis/templates/review/phase-review.md`. Read that template first for the universal review disciplines: the three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is **non-negotiable** and must appear in your report verbatim with equal prominence; the pre-spine headers (Summary, Changes Overview, Validation Results, What's Good) must precede Section 1; the sub-headers within Sections 2 and 3 (Prescribed vs Applied Analysis + Suggested Actions for Section 2; Task Design Assessment + Manifest Summary + Pattern Observations + Specific Recommendations for Section 3) must appear under their respective sections.

The sections below specialise the template with phase-specific focus areas. They **add to** the spine; they do not replace it.

**Worked exemplar (in-spec)**: read `.context/praxis/specs/field-type-coverage-audit/reviews/phase-7.5-review.md` — the most recent Phase review in this spec. It demonstrates the three-section spine + four phase-specific appendices layered AFTER Section 3. Mirror its overall structure (your appendix count is five, not four — see Output Format below — but the layering pattern is identical).

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. The spec path is `.context/praxis/specs/field-type-coverage-audit/`.

## Context Loading

Follow the master template's Context Loading Procedure (steps 1-8). The specifics for Phase 8:

1. **Task index**: read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Phase 8's tasks: `ftc-8-1` (implementation, free), `ftc-8-2` (implementation, premium), `ftc-8-review` (this task).
2. **Progress sessions**: read `progress/index.yaml`; filter for sessions with `task_id: ftc-8-1` or `task_id: ftc-8-2`. Read every matching session `.md` file. There may be multiple sessions per task if iterations were needed; read them in order.
3. **Task-creation handoffs**: read `tasks/ftc-8-1/handoffs/task-creation-result.md` AND `tasks/ftc-8-2/handoffs/task-creation-result.md`. These handoffs name the load-bearing decisions and explicitly document the cross-task pattern-consistency contract.
4. **Generator and evaluator handoffs**: read the latest iteration of `tasks/ftc-8-1/handoffs/generator-result-*.md` + `evaluator-result-*.md` AND the same for `ftc-8-2`. The generator handoffs' "Latitudinal decisions" and "Cross-task consistency" sections are the primary inputs for Appendix A below.
5. **Previous review check**: glob `reviews/phase-8-review.md`. If a previous review exists, this is a re-review (verification pass after remediation). Adapt per the master template's Re-Review Verification discipline.
6. **Git history**: `git log --oneline` to identify Phase 8's commits. Phase 8 starts after the last Phase 7.5 commit; re-verify the boundary at execution time.
7. **Git diff**: `git diff <phase-7.5-end-commit>..HEAD` for the full Phase 8 diff.
8. **Lessons**: read `lessons/index.yaml`. Read detail files for each of the lessons prescribed in Phase 8's tasks:
   - From ftc-8-1: `playwright-spec-multi-layer-assertion-shape`, `bundle-rebuild-precondition-for-typescript-regressions`, `regression-net-chain-pair-and-reachability`, `cross-spec-test-helper-duplication-silent-drift`.
   - From ftc-8-2: same four plus `host-vs-container-path-discipline`.
9. **Config**: read `.context/praxis/config/commands.json`; re-run type-check, lint, test, build, lint-config-field-types, AND a dispatch of `kitchen-sink-free` + `kitchen-sink-premium` Playwright projects at review time to confirm green.

## Phase-Specific Focus Areas

These focus areas inform Section 1's findings (code-level findings → Section 1) and Sections 2/3 (lessons + template catalogue → those sections). They do NOT become top-level sections in the report — the three-section spine is the report's only top-level structure outside Summary / Changes Overview / Validation Results / What's Good / appendices.

### Focus area F1 — Cross-task pattern consistency

The two implementation tasks should produce **structurally consistent** kitchen-sink extensions. The consistency contract was authored into ftc-8-2's prompt explicitly (Cross-Task Pattern Consistency section) and ftc-8-1's task-creation-result handoff noted the dependency from the opposite direction. The three consistency points:

- **Chain 1 shape**: Chain 1.0 (read-only fixture-coverage check) OR Chain 1.2 (UI-driver round-trip). The two tasks should mirror each other.
- **Chain-split decision**: did either task trigger the 60s chain-split heuristic for Chain 4? If yes, did both tasks adopt the same split pattern (or did one task justify the divergence)?
- **Helper reuse**: did either task introduce a new shared helper (e.g., a REST-resolver for fixture-instance IDs)? If yes, did the other task reuse it from the same location?

Inconsistencies are findings:
- Silent divergence (different choice with no recorded justification) — High severity finding for Section 1.
- Justified divergence (different choice with explicit rationale in the generator-result handoff) — Low severity (information only; the rationale may itself be a Section 2 lesson candidate).

### Focus area F2 — Kitchen-sink coverage verdict

ftc-1-1's coverage table (`.context/praxis/diagrams/architecture/field-type-coverage.md`) is the canonical missing-field manifest. Phase 8 should close every kitchen-sink-coverage `❌` cell except the three intentional absences (`auto-uuid`, `migration-path`, `section-picker`).

Independent reviewer pass: read the post-Phase-8 fixtures (`kitchen-sink-free.yaml`, `kitchen-sink-premium.yaml`) and cross-check against the coverage table:

- Every free-tier field type whose `kitchen-sink:` cell was `❌` is now present in `kitchen-sink-free.yaml`.
- Every premium-tier field type whose `kitchen-sink:` cell was `❌` is now present in `kitchen-sink-premium.yaml`.
- The three intentional absences are absent from BOTH fixtures.

Cells the table marks `❌` that remain uncovered post-Phase-8 are High findings (the phase did not close its coverage scope). Cells the table marks `✅` that are still missing from the fixture are Critical findings (the table's claim is wrong). Per `regression-net-chain-pair-and-reachability` (weight 4): the table-vs-fixture parity is the load-bearing structural contract of Phase 8.

Note: the coverage table itself is Phase 10's responsibility (ftc-10-1 re-walks and closes). Phase 8 should NOT update the table; if review-fix surfaces a need to update the table inline, escalate as a finding for Phase 10, not an inline fix.

### Focus area F3 — Mu-plugin extension discipline (ftc-8-2 only)

ftc-8-2 extends `tests/e2e/mu-plugin/wce-e2e-fixtures.php` with env-gated fixture-instance registrations for post-object, taxonomy, user, menu, shortcode. Assess per `generator/mu-plugin.md`'s discipline:

- **Env-gate-first ordering**: the `if (getenv('WCE_E2E_FIXTURES') !== '1') { return; }` check remains the FIRST executable statement after the plugin header. Anything before it is a Critical finding (the registration leaks into the production WP boot path).
- **`getenv()` not `$_ENV`**: every env-var read uses `getenv()`. Use of `$_ENV` is a High finding (PHP-FPM doesn't always populate `$_ENV`).
- **No namespace**: the file remains namespace-less (mu-plugins load before Composer autoloaders). A namespace introduction is a Critical finding.
- **`function_exists` guards for Acorn helpers**: any use of `app()` / `view()` / `config()` is guarded. Unguarded use is a High finding (fatal under WP-CLI --skip-themes).
- **Idempotency**: every `wp_insert_post` / `wp_insert_term` / `wp_insert_user` / `wp_create_nav_menu` / `add_shortcode` call has a check-then-insert guard. Non-idempotent registration is a High finding (re-runs pollute the DB).

### Focus area F4 — Reachability annotation discipline

Per `regression-net-chain-pair-and-reachability` (weight 4): both tasks must verify reachability before authoring an assertion AND annotate any gap explicitly. Assess per task:

- For each field type added: was the reachability check run? (Evidence in the generator-result handoff's "Reachability check results" section.)
- For each reachability gap surfaced: was it annotated via `test.info().annotations.push({ type: 'structural-gap', ... })` OR fixed in scope per `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)?
- Silent reachability gaps (a field in the YAML, no Chain 4 Layer-3 assertion, no annotation) are Medium findings.
- Reachability gaps that should have been fixed in scope (the fix is bounded, single-file, clearly within the discovery-first authorisation) but were instead deferred via annotation are Low findings (information; the choice is defensible but the alternative was lower-friction).

### Focus area F5 — Test-failures-never-out-of-scope discipline

Phase 8 ships two large test-spec extensions. Per `test-failures-never-out-of-scope` (weight 5): NO `baseline:true` failure is pass-eligible. Assess:

- For each task's evaluator-result handoff, search for `baseline: true` entries.
- If `baseline: true` was used to classify a failure as "not the generator's fault", confirm the failure was nevertheless resolved before the task passed (either fixed by the generator in iteration N+1, or escalated by the orchestrator to a separate fix commit before re-attempt). A `pass` verdict with an unresolved `baseline: true` failure is a Critical finding.
- This dimension is routinely checked but is particularly important for Phase 8 because the two large test extensions are likely to surface incidental TypeScript / lint regressions in adjacent code. The discipline is "fix it or escalate it — never accept it."

### Focus area F6 — Helper duplication discipline

Per `cross-spec-test-helper-duplication-silent-drift` (weight 4): neither task introduces a new inline copy of a predicate that exists as a shared helper. Specifically:

- Run `rg -F '$wceWrapper' tests/e2e/free/kitchen-sink.spec.ts tests/e2e/premium/kitchen-sink.spec.ts` — new hits (beyond the pre-existing Chain 4.3 inline parse that pre-dates the helper) are findings.
- Run `rg -F 'topLevelKeys' tests/e2e/free/kitchen-sink.spec.ts tests/e2e/premium/kitchen-sink.spec.ts` — same audit.
- If either task introduced a NEW shared helper (e.g., `findPostByTitle`, `findMenuByName`), confirm it was extracted to `tests/e2e/utils/` rather than left inline. The discipline threshold: non-trivial helper consumed by 2+ specs where the producer shape can vary. If both tasks consume the same fixture-resolver predicate, it should be a shared helper.

## Output Format — Spine + Appendices

Save the report to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-8-review.md` (or `phase-8-re-review.md` if this is a re-review).

Follow the master template's Output Format scaffold verbatim with the four pre-spine headers (Summary / Changes Overview / Validation Results / What's Good), then Section 1 / Section 2 / Section 3 with their prescribed sub-headers, then a `## Phase 8-Specific Analyses` block containing five appendices, then `## Recommendation`.

### Phase 8-Specific Analyses (appendices)

**Appendix A — Cross-Task Pattern Consistency Audit.** The load-bearing audit for Phase 8 — the two tasks must produce a coherent kitchen-sink extension. Tabulate:

| Consistency point | ftc-8-1 choice | ftc-8-2 choice | Verdict | Rationale (if diverged) |
|---|---|---|---|---|
| Chain 1 shape | Chain 1.0 / Chain 1.2 | Chain 1.0 / Chain 1.2 | MATCH / JUSTIFIED-DIVERGE / SILENT-DIVERGE | (justification or finding) |
| Chain-split decision | No split / split at <N>s | No split / split at <N>s | MATCH / JUSTIFIED-DIVERGE / SILENT-DIVERGE | |
| Helper reuse | (helper(s) introduced) | (helper(s) reused) | MATCH / JUSTIFIED-DIVERGE | |
| Per-chain wall-clock | <ms> | <ms> | (informational) | |

A SILENT-DIVERGE row is a High finding for Section 1. A JUSTIFIED-DIVERGE row is informational at appendix level but may surface a lesson in Section 2 (the rationale may itself be a captureable pattern).

**Appendix B — Kitchen-Sink Coverage Verdict.** Closes the loop with ftc-1-1's coverage table. Tabulate per tier:

For free-tier (drawn from `kitchen-sink-free.yaml` vs the coverage table's free-tier rows with `kitchen-sink: ❌`):

| Field type | Table status (before Phase 8) | YAML status (after Phase 8) | Verdict |
|---|---|---|---|
| email | ❌ | ✓ | MATCH |
| ... | | | |

Same for premium-tier. A row with MATCH ✓-but-the-table-still-says-❌ is informational (the table will be updated in Phase 10). A row with MISS (still missing) is a High finding. A row with FAIL (the YAML claims it but the field isn't actually exercised by an assertion) is a Critical finding (silent coverage gap).

**Appendix C — Mu-Plugin Extension Audit (ftc-8-2 only).** Per Focus area F3. Tabulate:

| Discipline | Verdict | Evidence |
|---|---|---|
| Env-gate-first ordering | PASS / FAIL | Line 9 (or pre-existing); first-after-header |
| `getenv()` not `$_ENV` | PASS / FAIL | `rg -F '$_ENV' tests/e2e/mu-plugin/` |
| No namespace | PASS / FAIL | `rg '^namespace' tests/e2e/mu-plugin/` |
| `function_exists` for Acorn | PASS / FAIL | Inspect any new `app()` / `view()` use |
| Idempotency per registration | PASS / FAIL | Check-then-insert pattern on each `wp_insert_*` / `add_shortcode` |

Each FAIL is a finding at the severity prescribed by Focus area F3.

**Appendix D — Reachability-Annotation Audit.** For each field type the generator flagged as reachability-blocked (in the generator-result handoffs), confirm the spec annotates the gap or the generator fixed it in scope.

For free (from ftc-8-1):

| Field type | Reachability gap surfaced? | Resolution (annotation / in-scope fix / no gap) | Annotation present in spec? | Verdict |
|---|---|---|---|---|

Same for premium (from ftc-8-2).

A row where "gap surfaced but no annotation present" is a Medium finding. A row where "gap should have been fixed in scope per discovery-first but was instead annotated" is a Low finding.

**Appendix E — Test-Failures-Never-Out-of-Scope Audit.** Per Focus area F5. Walk each task's evaluator-result handoffs and tabulate any `baseline: true` entries:

| Task | Iteration | Failure | `baseline:true`? | Resolution before pass? | Verdict |
|---|---|---|---|---|---|

A row with `baseline:true` AND no resolution is a Critical finding (per Focus area F5). A row with `baseline:true` AND resolution is informational (the discipline was honoured).

## Re-Review Verification (if applicable)

If `reviews/phase-8-review.md` exists, this is a re-review. Per the master template's Re-Review Verification discipline:

- Read the previous review's findings.
- For each finding: confirm the remediation landed (via `git log` + reading the post-remediation state of the affected file).
- The Section 1 / 2 / 3 spine still applies; new findings from the remediation itself go in Section 1; verification of previous findings goes in a `## Re-Review Status` block before Section 1.

## Recommendation

After all sections + appendices: a single `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` line. The decision rubric:

- **APPROVE** — no Critical findings, no High findings that affect ship-readiness, the coverage verdict closes the loop with the table cleanly, cross-task consistency is verified, mu-plugin discipline is upheld, no `baseline:true` failures slipped through.
- **REQUEST_CHANGES** — one or more Critical / High findings that can be remediated inline (e.g., a silent cross-task divergence is recorded retroactively; a missing field-type entry is added; an env-gate violation is fixed). The remediation is bounded.
- **BLOCK** — a Critical finding that requires a new phase or significant rework (e.g., the coverage table claim diverges from reality in a way that requires re-Phase-1; the mu-plugin discipline is violated in a way that requires reverting the mu-plugin extension entirely). BLOCK is rare; default to REQUEST_CHANGES when in doubt.

After completing the review, write a brief process reflection to `handoffs/process-reflection-review.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
