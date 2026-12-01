```yaml
agent_step: generator
predecessor_reads:
  - task_id: "ifm-6-1"
    handoff: "handoffs/generator-result-1.md"
    notes: >
      Load-bearing for preview_only: true envelope shape, configLoader injection
      pattern in Bootstrap.php, and the declare const wp global convention
      (vs importing @wordpress/api-fetch). The predecessor's apply handler
      confirmed preview_only: true is the scope-boundary response shape.
tool_friction:
  - pattern: "wp_script_add_data misfire for ESM type=module"
    detail: >
      Added wp_script_add_data('wcepro-mass-migration-admin', 'type', 'module')
      to AdminPages.php enqueueMassMigrationAssets(). Playwright showed the island
      loading without type="module" — the button wasn't present. Investigation
      via docker exec (php -r) showed Roots\Acorn\Sage\Sage::filterScriptLoaderTag
      only applies to .mjs handles. The actual codebase pattern — five closure-based
      script_loader_tag filters in wp-component-editor-pro.php, one per premium
      bundle — was not documented in integration-sites.md. Required reading the
      existing filter block in the plugin entry file and adding a sixth closure.
      Had to remove the wp_script_add_data call, add the filter closure, rebuild,
      and re-run Playwright.
    count: 1
  - pattern: "Playwright nonce source incorrect (wpApiSettings vs wcpMassMigration)"
    detail: >
      Initial readNonce() helper read window.wpApiSettings?.nonce. The Mass
      Migration admin page is a bare admin screen — WordPress does not inject
      wpApiSettings on it (only on screens that load the full REST discovery
      setup). The page.evaluate returned null. Required switching to
      wcpMassMigration.nonce (injected by wp_localize_script from
      enqueueMassMigrationAssets). Same fix needed for readRestRoot().
    count: 1
  - pattern: "Fixture section 404 from migrations REST endpoint"
    detail: >
      Test 2 initially used 'mass-migration-test' as the section handle for
      Layer 2 REST readback (the fixture section committed to tests/e2e/fixtures/).
      The GET /wce/v1/migrations/preview?section=mass-migration-test response was
      404 because Bootstrap.php instantiates ConfigLoader with get_template_directory()
      directly — bypassing the e2e-fixtures mu-plugin's wpce/theme_directory filter.
      Required switching to 'hero' (a real theme section) for the REST readback
      and adjusting Test 4 accordingly. The mass-migration-test.yaml fixture was
      committed but cannot be used by the migration endpoints in the current
      Bootstrap.php architecture.
    count: 1
  - pattern: "TypeScript implicit-any errors in reduce and .then() callbacks"
    detail: >
      Initial MassMigrationPage.tsx draft had untyped parameters in the reduce
      callback (max, s) and in .then() response handlers. tsc --noEmit surfaced
      these as implicit any errors. Required adding explicit type annotations
      (max: string, s: RankedSection, resp: RankedResponse). Caught by npm run
      type-check before any Playwright run.
    count: 1
  - pattern: "ESLint no-unused-vars on _portalContainer parameter"
    detail: >
      The portalContainer prop is accepted for API parity with section-usage-list
      main.tsx but not yet used (no Dialog in ifm-6-2). ESLint flagged
      '_portalContainer' as defined but never used. Required adding
      // eslint-disable-next-line @typescript-eslint/no-unused-vars before the
      function signature. Alternatively, the prop could be omitted from the
      interface until ifm-7-2, but the portal scaffolding is intentionally
      included (lesson portal-container-radix).
    count: 1
clean_runs:
  - "npm run type-check, npm run lint, npm run test, npm run build:premium all passed in one shot after the TypeScript/ESLint fixes were applied."
  - "Bootstrap.php add_action wiring for enqueueMassMigrationAssets worked first attempt — mirrored the five existing add_action calls above it."
  - "AdminPages.php add_submenu_page registration and renderMassMigrationPage() worked first attempt — the hook suffix 'config-editor_page_wce-mass-migration' was discoverable from the existing enqueueSectionUsageListScript pattern in the same file."
  - "Vitest tests passed first run after switching from vi.mock('@wordpress/api-fetch') to vi.stubGlobal('wp', { apiFetch: mockApiFetch }) — the module-level stub resolved the @wordpress/api-fetch type-not-found error."
suggestions:
  - >
    integration-sites.md should document the script_loader_tag filter pattern
    explicitly: "For each new premium ESM bundle, add a script_loader_tag filter
    closure in wp-component-editor-pro.php (see the existing wcepro-editor-script,
    wcepro-global-sections-list, etc. closures). Do NOT use wp_script_add_data.
    Without this, the bundle loads as a regular script (no type=module) and the
    React island will not mount." A one-paragraph callout would have prevented
    the misfire entirely.
  - >
    integration-sites.md or the predecessor-output briefing should note that
    Bootstrap.php's ConfigLoader uses get_template_directory() directly (not
    via apply_filters). Playwright spec authors need to know the fixture redirect
    does not reach migration endpoints and must use real theme section handles.
  - >
    The nonce source for Playwright helpers should be called out in the spec
    template: "Mass Migration admin page does not inject wpApiSettings. Read
    the nonce from wcpMassMigration.nonce (wp_localize_script output). Other
    admin pages that load the full editor may have wpApiSettings available."
```
