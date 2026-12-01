---
task_id: ftc-8-2
authored_by: opus
authored_at: 2026-05-27
phase: 8
---

# Task Creation Result — ftc-8-2

## Task overview

- **ID**: ftc-8-2
- **Title**: Extend premium-tier kitchen-sink with all currently-absent premium-tier field types
- **Phase**: 8 — Extend Kitchen-Sink
- **What it accomplishes**: Closes the kitchen-sink-coverage gap for premium-tier field types. Adds 10 field types (post-object, taxonomy, user, menu, address, map, location, oembed, global-section, shortcode) to `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`, extends `tests/e2e/premium/kitchen-sink.spec.ts` Chain 4 + Chain 4.3 with Layer 1 / 2 / 3 assertions per field, and extends `tests/e2e/mu-plugin/wce-e2e-fixtures.php` with env-gated fixture-instance registrations for relational + shortcode fields. Sibling task to ftc-8-1 — pattern consistency across the two tasks is load-bearing.

## Template catalogue patterns referenced

### Generator: `playwright-kitchen-sink.md` + `generator/general.md` + `generator/mu-plugin.md`

Same `playwright-kitchen-sink.md` + `generator/general.md` combination as ftc-8-1, plus `generator/mu-plugin.md` for the env-gated mu-plugin extension. The mu-plugin extension is the premium-specific addition — relational fields need deterministic instances, and the canonical pattern is env-gated registration in `wce-e2e-fixtures.php`.

**Adaptations from `playwright-kitchen-sink.md`** (same as ftc-8-1 plus premium-specific):
- Added "Cross-Task Pattern Consistency" section requiring the agent to read ftc-8-1's latest handoff at runtime and mirror its Chain 1 shape decision.
- Added "Mu-Plugin Extension Scope" section pulled from `generator/mu-plugin.md`'s discipline.
- Added "Reachability Check" with four checks (one more than ftc-8-1's three — the additional check is "fixture instance queryable" for relational/global-section/shortcode).
- The "Predecessor Output" section adds ftc-8-1 to the dependency briefing (the load-bearing predecessor for pattern consistency).

### Evaluator: `evaluator/prompt.md` with Playwright-Dispatch Variant

Same shape as ftc-8-1's evaluator, plus:
- Phase 1.5 — Mu-Plugin Fixture-Instance Verification (post-mu-plugin-extension verification via `docker exec wp` commands per fixture type).
- Phase 3.6 — Mu-Plugin Fixture-Instance Audit (env-gate-first ordering, idempotency, cross-source schema parity with the spec's REST resolver queries).
- Phase 3.7 — Cross-Task Consistency Audit (Chain 1 shape, chain-split, helper reuse against ftc-8-1's handoff).
- Phase 2 cleanup-invariant adds a DB cleanup check for the global-section instance.

### Documentation: `documentation/standard.md`

Same as ftc-8-1's documentation, plus:
- New A-row candidates (A8 / A9) surfaced as proposed-not-added.
- Commit type defaults `test` with `fix` escalation; commit-message body mentions mu-plugin extension explicitly.

## Validations rationale

`validations: [type-check, lint, test, build, browser]`

Same as ftc-8-1. The mu-plugin PHP edit does not require `php-test` (the mu-plugin is loaded by WP but not under PHPUnit coverage as a unit); the browser/Playwright dispatch covers the integration.

## Prompt design choices

- **Three static context files** (one more than ftc-8-1): scope.md, field-type-yaml-recipes.md, and fixture-instance-registration.md. The third file codifies the mu-plugin extension recipes + the global-section REST setup pattern. Without it, the generator would re-derive both from `generator/mu-plugin.md` + the live wce-e2e-fixtures.php on every iteration, wasting context.
- **Cross-task consistency is enforced via runtime read of ftc-8-1's handoff**, not via a static snapshot. This is critical — ftc-8-1's pattern may shift across iterations, and a snapshot would invite drift. The prompt explicitly invokes `handoff-runtime-read` (weight 5).
- **Mirror-by-default language** (post-phase-8-review M2): the Cross-Task Pattern Consistency section opens with "Mirror ftc-8-1's choices by default; diverge only with explicit justification recorded in the generator-result handoff." The earlier formulation ("Divergence is permitted but requires a recorded justification") read as permissive-with-conditions; the revised formulation reads as mirror-with-permission-to-diverge. The downstream behavioural target (SILENT-DIVERGE is a High finding; JUSTIFIED-DIVERGE is informational; MATCH is the default) is now explicit at the prompt level rather than implicit at the review level.
- **Fixture-instance vehicle split is named up-front** (post-phase-8-review M1): the prompt's opening paragraph clarifies that the mu-plugin extension applies to relational + shortcode fields ONLY; global-section uses Playwright REST setup; the compound fields (address, map, location, oembed) require neither. The previous formulation only mentioned the mu-plugin's scope obliquely at deliverable 3.
- **No predecessor handoffs as static context**: runtime-read per the same discipline.
- **The four-way schema parity** (vs ftc-8-1's three-way) is encoded explicitly in the Cross-Source Schema Parity step; the additional check covers the fixture-identifier string used in the mu-plugin AND the REST resolver query.

## Concerns and risks

1. **ftc-8-1's pattern is not yet known at task-creation time**. This task's prompt cannot pin the exact Chain 1 shape — it can only require the generator to mirror ftc-8-1's choice at runtime. If ftc-8-1's generator surfaces a novel pattern not foreseen here, this task may need a re-author. The phase review (ftc-8-review) catches inconsistencies as findings, not failures.

2. **Mu-plugin extension blast radius**. The mu-plugin is shared with the entire E2E suite. Adding fixture-instance registrations affects every test that runs under `WCE_E2E_FIXTURES=1`. The env-gate at line 9 protects against unintended runs outside the suite, but a registration error (e.g., a typo in `wp_insert_post` arguments) could affect every premium dispatch downstream. The idempotency guards (`if (!username_exists(...))` etc.) prevent duplicate-data accumulation but not a fundamental shape error.

3. **Global-section REST endpoint shape is unverified at task-creation time**. The `fixture-instance-registration.md` snippet for the REST POST is illustrative — the live endpoint shape must be confirmed by reading `RestController.php` at runtime. If the response shape diverges from `{ uuid: string }`, the generator must adapt. Per `handoff-runtime-read` (weight 5).

4. **oEmbed Layer 1 flakiness**. The oEmbed picker fetches from a remote service. A flaky oEmbed dispatch can fail the Chain 4 Layer 1 assertion with a non-deterministic root cause. The prompt instructs surfacing as an out-of-scope blocker per `out-of-scope-validation` (weight 5); the evaluator confirms no retry-loop is added.

5. **Wall-clock budget risk**. The premium Chain 4 now includes 10 relational/compound/global-section operations on top of the existing 3 (heading, body_text, cta_link). The 60s chain-split heuristic may trigger; the generator is asked to measure and record. If a split is needed, the splitting decision should mirror ftc-8-1's if applicable.

6. **DB cleanup discipline for global-sections**. The pro plugin's `wpce_global_sections` (or equivalent) table is the storage. A failed afterAll cleanup leaves stale rows. The evaluator's Phase 2.4 includes a DB query to verify; the cleanup discipline is mandatory.

7. **Container name coupling**. The mu-plugin verification commands use `wce_premium_php_cli` as the container name (per `docker-exec-container-name-hardcoding-coupling` weight 2 — flagged as architectural cleanup). If the project's Docker topology renames containers, these commands break. The container name is read via `make ps SITE=premium` at evaluator time, but the prompt and evaluator currently hardcode the name. A follow-up task could extract container-name config to a shared module.

## Lesson alignment

Prescribed lessons (from `tasks/index.yaml`):

- `playwright-spec-multi-layer-assertion-shape` (weight 4)
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5)
- `regression-net-chain-pair-and-reachability` (weight 4)
- `cross-spec-test-helper-duplication-silent-drift` (weight 4)
- `host-vs-container-path-discipline` (weight 3)

All five are embedded in the prompt:
- Multi-layer assertion shape: Chain 4 Layer 1 + 2 + 3 per field.
- Bundle rebuild: dedicated section + evaluator freshness check.
- Reachability: 4-check operationalisation per field.
- Helper duplication: Helper Discipline section + evaluator grep audit.
- Host-vs-container path: relevant if the mu-plugin extension introduces a path-carrying env var (it does not by default; the existing `WCE_E2E_FIXTURES_PATH` is reused). The evaluator's Phase 1.1 includes a propagation chain check.

Additional lessons applied not in the prescribed list:
- `agent-git-discipline` (weight 3) — explicit "do NOT commit" boundary in every prompt.
- `cross-source-schema-parity` (weight 5) — 4-way parity audit at Step 2 and evaluator Phase 3.2.
- `regression-net-layer-2-surfaces-real-production-bugs` (weight 4) — fix-in-scope authorisation.
- `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) — Blade-template extension authorisation.
- `out-of-scope-validation` (weight 5) — oEmbed flake escalation; reachability annotation.
- `docker-runner-env-var-propagation-is-three-layers` (weight 3) — Phase 1.1 sanity.
- `docker-exec-container-name-hardcoding-coupling` (weight 2) — flagged in concerns.

## Catalogue feedback

- The `playwright-kitchen-sink.md` + `generator/general.md` + `generator/mu-plugin.md` triple-combination is the FIRST instance in this spec of a three-template combination for a single deliverable. If this combination recurs (e.g., a hypothetical Phase 11 extending the kitchen-sink with WP-CLI-driven fixture instances), propose a new catalogue pattern `playwright-kitchen-sink-with-mu-plugin.md`.
- The "Cross-Task Pattern Consistency" section is a novel pattern in praxis tasks. ftc-8-2 is the second of a sibling pair (ftc-8-1, ftc-8-2) where pattern consistency across the pair is load-bearing. If the pattern recurs (e.g., free/premium split tasks in future specs), propose extending `playwright-kitchen-sink.md` itself with a Cross-Task Consistency section.
- The "fixture-instance-registration.md" static context file is novel — it captures the mu-plugin extension recipe set for relational fields. If future premium-tier tasks need similar fixture registrations (e.g., custom post types, custom taxonomies for non-kitchen-sink tests), propose extracting the recipes to a project-level reference at `.context/praxis/references/mu-plugin-fixture-recipes.md`.
