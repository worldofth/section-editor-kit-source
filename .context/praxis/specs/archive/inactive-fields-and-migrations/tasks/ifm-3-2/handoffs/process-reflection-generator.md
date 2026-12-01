agent_step: generator
predecessor_reads:
  - task_id: ifm-3-1
    handoff: "handoffs/generator-result-2.md"
    notes: "Read to confirm migrateAfterReconcile signature, MigrationFailure type, drainFailures/appendFailure API, and the failures buffer location in src/lib/migrations/failures.ts."
tool_friction:
  - pattern: "Playwright test IFM-M2 failing due to Sonner toast ordering bug"
    detail: "The IFM-M2 test (toast surfaces for target-missing failure) failed across multiple iterations. Root cause required deep bundle analysis: Sonner's <Toaster> subscribes to its store in a useEffect, and React fires effects in document order (children before parents, then siblings). AppContent sits deeper in the tree than <Toaster> (which was the LAST child of PortalContainerProvider), so useMigrationFailureDrain fired and called toast.error() before <Toaster>'s subscribe effect ran. The toast was published to an empty subscriber list and never appeared. Fix: moved <Toaster /> to be the FIRST child of PortalContainerProvider so its subscribe effect fires before AppContent's effects."
    count: 4
  - pattern: "PHP ConfigLoader bug requiring out-of-scope fix"
    detail: "IFM-M1 initially failed because ConfigLoader::assemblePostType() silently dropped the migrations key from the YAML config. Discovered via trace analysis of the PHP-rendered HTML. Required adding 3 lines to ConfigLoader.php to copy the migrations array into the assembled config."
    count: 1
clean_runs:
  - "Type-check, lint, and all 1834 unit tests passed cleanly once the Sonner ordering fix was applied."
  - "Bundle rebuild (npm run build:free, npm run build:premium) succeeded first attempt each time."
  - "useMigrationFailureDrain.test.ts with all 6 cases passed without modification after the App.tsx fix."
  - "wce_e2e_test.yaml modifications (adding newHandle field + migrations block) took effect immediately without requiring Docker restart."
suggestions:
  - "The Sonner toast ordering issue is a non-obvious architecture trap. The wiring-sites.md context file should warn that <Toaster /> must be rendered as the FIRST child of its parent (before any component tree that calls useMigrationFailureDrain), because React's effect-firing order means a later-positioned <Toaster /> will not be subscribed when the first effects fire."
  - "The PHP assemblePostType() drop of unknown YAML keys is a known silent-failure mode. A note in the generator prompt or wiring-sites.md about verifying that new config keys survive the PHP layer would have saved 2 iterations."
