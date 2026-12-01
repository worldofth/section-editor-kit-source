# pds-4-1 documentation result (iteration 1)

session_file: /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/progress/session-019.md
session_number: 19

commit_message: |
  [pds-4-1]: chore - Pin Bedrock to WordPress 7.1.2 and align the PHPUnit test library

  Bedrock moves from WordPress 6.9.1 to 7.1.2, the latest stable release
  (composer and the wp.org version-check API agree). roots/wordpress is pinned
  exactly and the lock changed only for roots/wordpress,
  roots/wordpress-no-content and roots/wordpress-core-installer. Both site
  databases were upgraded.

  The Makefile test and test-install recipes now share WP_TESTS_LIB_ENSURE,
  which derives the wordpress-develop tag from the pinned core, reinstalls the
  PHPUnit test library on a missing library or marker mismatch, and fails on a
  trunk fallback instead of installing latest. Both php-cli containers read
  marker 7.1.2 with no trunk fallback.

  Gates on 7.1.2: PHPUnit free 798 tests and premium 317 tests (same as the
  6.9.1 baseline), type-check, lint, Vitest 2237, both builds, Playwright
  spot-check-free 25 passed with 2 skipped, spot-check-premium 33 passed. Plugin
  Check Pass S still returns exactly B004, B005, B043 and B044. Tested up to
  for pds-4-2 is 7.1.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null
current_phase: 4
next_task: pds-4-2
deviations_recorded:
  - type: technical_constraint
    description: "D1: Makefile test/test-install share WP_TESTS_LIB_ENSURE (tag from pinned core, marker, trunk-fallback guard); pre_approved false, budget_counted true. current_count 1 -> 2."
  - type: implementation_approach
    description: "D2: rm -rf of the test-library path fails on a named Docker volume, so contents are cleared with find -mindepth 1 -delete; pre_approved true, budget_counted false. sanctioned_count 7 -> 8."
diagram_updates: null   # task diagrams: []; no diagram describes the WP version or test-library install
audit_summary: null

## Checks
- Per-deviation walk: D1 and D2 both present in tasks/index.yaml pds-4-1 `deviations`; `rg '^\s*deviations: \[\]'` does not list pds-4-1.
- tasks_with_deviations now [pds-1-4, pds-2-2, pds-4-1]. Both YAML indexes parse.

## Assumption Log audit
Spec under audit: plugin-directory-submission (its own AVL). `rg -n 'Assumption Validation Log' spec.md` -> `52:### Assumption Validation Log`. No AVL row validated by this task (A1-A7 cover theme writes, the render invocation, starter sections, domains, Plugin Check annotations and guideline #4; none concerns the WordPress version). No row changed; spec.md untouched. The "What We Don't Know" Tested up to bullet is not an AVL row and is left for pds-4-2.

## Coordination notes
- Inbound sweep `rg -n 'COORDINATION-NOTE \(open\): \[[^]]*→ pds-4-1\]' progress/` -> 0 hits. `[pds-1-1 → pds-4-2]` untouched (pds-4-2 closes it).
- Emitted (1, self-grep of session-019.md line-start tokens = 1):

COORDINATION-NOTE (open): [pds-4-1 → pds-4-review] tests/e2e/fixtures/sections/kitchen-sink-free.yaml:257 — a relative `svgPath: icons/feature-icons.svg` makes `useSvgSprite` fetch `/wp/wp-admin/icons/feature-icons.svg`, which returns 404 (the sprite lives at `dist/icons/feature-icons.svg`); tests pass and the bundled starter uses no `svgPath`, so nothing in the release is affected, but how a relative `svgPath` should resolve (theme URL, plugin `dist` URL, or absolute-only) is a product decision (deferred: outside the WordPress-bump scope, and a product decision)

Owner self-check: pds-4-review is `pending` and runs after this task.

## Version of record
WordPress 7.1.2 pinned; `Tested up to` = 7.1 (for pds-4-2).

## Files written or edited
- progress/session-019.md (new), progress/index.yaml, tasks/index.yaml (all under .context/praxis/specs/plugin-directory-submission/)
- tasks/pds-4-1/handoffs/documentation-result-1.md, process-reflection-documentation.md
