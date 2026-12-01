session_file: .context/praxis/specs/automated-e2e-tests/progress/session-006.md
session_number: 6
commit_message: |
  [ce]: feat - Add test-only mu-plugin for fixture isolation (e2e-3-1)

  Authored tests/e2e/mu-plugin/wce-e2e-fixtures.php — an env-gated
  single-file test-only mu-plugin that loads inert without the
  WCE_E2E_FIXTURES=1 environment variable. When active, registers the
  wce_e2e_test temporary post type, overrides the wpce/theme_directory
  filter to point at tests/e2e/fixtures/, and injects Blade view paths
  via Acorn FileViewFinder::addLocation() on wp_loaded. Inert in any
  environment without the env var, per acceptance criterion A4.

  Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded: []

diagram_updates: null

audit_summary: null

# Assumption Validation Log Audit

Updated A4 from Pending to Confirmed based on browser smoke test evidence in evaluator phase:

- **A4 row updated**: Current Status changed from Pending to Confirmed; Validated When set to "Phase 3 (e2e-3-1)"; Validation Method set to "Manual WP-CLI smoke test: copy mu-plugin to site/web/app/mu-plugins/, run wp eval without the WCE_E2E_FIXTURES env var, output confirmed as INERT string"; Outcome set to "Confirmed: env-gate check is the first executable statement after plugin header; all side effects strictly after gate; without-env-var path confirmed inert via browser smoke test".

All other assumption rows reviewed and left unchanged (rows A1, A2, A3, A5–A10 are either already confirmed, refined, or remain pending with no new evidence from this task).

# Carry-Forward Findings

**High finding for e2e-3-3**: The evaluator identified a Q2 (path-computation) concern: `dirname(__FILE__)` anchor in `WCE_E2E_FIXTURES_DIR` does not survive copy-mount from `tests/e2e/mu-plugin/` to `site/web/app/mu-plugins/`. The evaluator documented three acceptable resolution paths for e2e-3-3 to choose during path-coordination:
- (a) Use absolute path anchored to `ABSPATH` (e.g., `define('WCE_E2E_FIXTURES_DIR', rtrim(ABSPATH, '/') . '/../../tests/e2e/fixtures')`)
- (b) Read path from env var set by globalSetup (e.g., `define('WCE_E2E_FIXTURES_DIR', rtrim(getenv('WCE_E2E_FIXTURES_PATH') ?: '', '/'))`)
- (c) Use symlink instead of copy so `__DIR__` still resolves to `tests/e2e/mu-plugin/`

This task's deliverable (source file) is correct; the mounted-path issue is scoped to e2e-3-3's setup scripts.

**For e2e-3-2** (fixture tree authoring): The mu-plugin expects a `tests/e2e/fixtures/` directory structure with `views/blocks/` subdirectory that will be referenced by `addLocation()`. The fixture tree task should populate this structure.

