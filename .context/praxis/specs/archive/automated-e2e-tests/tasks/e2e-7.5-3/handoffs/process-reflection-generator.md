agent_step: generator
tool_friction:
  - pattern: "REST route discovery required multi-file investigation"
    detail: "The static context file's canonical Chain 5.1 body assumed /wp/v2/wce_global (standard WP post-type REST API). The first rg search for 'wce_global' in the premium plugin returned only table-name references (wp_wce_global_sections), no register_post_type hit. Had to read RestController.php (551 lines) to confirm the actual route is /wce/v1/global-sections under a custom WCEPro namespace. Then read GlobalSectionsRepository.php to understand the data model. Then read RestControllerTest.php to understand the section_data shape. Total: 4 files read to confirm what 1 search could not establish from the static context alone."
    count: 4
  - pattern: "WP-CLI probe returned false negative for fixture path"
    detail: "The step-2 probe `docker exec wce_premium_php_cli wp eval '...'` could not verify the fixture activates the admin pages because the Docker bind-mount at /var/www/e2e-fixtures is only established by Playwright's globalSetup. The probe returned 'missing' for the fixture path and 'null' for getGlobalContentTypeConfig() using the fixture directory. Had to fall back to code-analysis verification (structural equivalence of fixture to production yaml) and the production probe (confirmed non-null with production global.yaml) instead of a direct fixture-path probe."
    count: 2
clean_runs:
  - "Fixture file creation via Write was first-attempt-clean — the required shape was fully specified in the static context file."
  - "PHPUnit suite runs (make test) both passed on first attempt post-fixture — the invariant that WCE_E2E_FIXTURES is not set during PHPUnit held as designed."
  - "Edit of the premium spec Chain 5 block was first-attempt-clean — the structural-marker locate discipline (searching for 'Chain 5 — Globals (premium)' rather than using line numbers) correctly identified the edit site despite drift from the static context file's estimated line numbers."
  - "TypeScript type-check passed clean on first attempt after the spec edit."
  - "Cross-source parity check (diff + rg) returned PARITY_OK_FOR_HANDLE_AND_TYPE on first attempt."
suggestions:
  - "The static context file should include a runtime-read directive for the premium plugin's RestController.php before authoring the Chain 5.1 body. The assumption that 'wce_global' would be a WordPress post type was incorrect; the premium plugin uses a custom table with a dedicated REST controller under wce/v1. Adding 'runtime-read site/web/app/plugins/wp-component-editor-pro/includes/RestController.php to confirm REST namespace and route slugs' to the static context file would prevent the discovery loop."
  - "The WP-CLI probe for fixture registration (Step 2) should be documented as 'probe is only valid after Playwright globalSetup mounts the fixtures via Docker bind-mount.' The current prompt implies it's a standalone verification step, but it cannot work without the mount. A cleaner alternative is to verify structural equivalence via diff (which does work) and note that the live activation test occurs at evaluator dispatch time."

# Iteration 2 Addendum

iter2_friction:
  - pattern: "beforeAll fixture constraint not caught by the static context file's canonical body"
    detail: "The canonical body in the static context file used test.beforeAll(async ({ admin, page }) => {}) — a shape that Playwright explicitly rejects for per-test fixtures (page, admin). The static context file is the authoritative runbook; if the canonical body contains a Playwright constraint violation, the generator has no pre-dispatch signal to catch it. The evaluator's browser dispatch was the first signal. The fix (beforeAll → beforeEach) was one-word mechanical and took less than 30 seconds, but the iteration loop cost was the full evaluator dispatch cycle."
    count: 1
iter2_clean_runs:
  - "The beforeAll → beforeEach edit was first-attempt-clean via structural-marker locate on the Chain 5 block."
  - "PHPUnit suite re-run (make test) remained green at baseline counts (377 + 166 = 543)."
iter2_suggestions:
  - "The static context file's canonical body shapes should be tested against Playwright's fixture-scoping rules before encoding in the runbook. beforeAll with page/admin/context fixtures is a documented Playwright constraint (https://aka.ms/playwright/reuse-page); a one-line comment in the canonical body noting 'use beforeEach, not beforeAll, because admin and page are per-test fixtures' would have prevented this iteration."
