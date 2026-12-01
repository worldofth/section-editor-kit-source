# Documentation Result — skt-2-2

session_file: `.context/praxis/specs/starterkit-themes/progress/session-007.md`
session_number: 7

commit_message: |
  [skt-2-2]: refactor - Read the Maps key and map-id from runtime CmsData instead of the build-time constant

  Replace build-time environment variable reads (VITE_GOOGLE_MAPS_KEY/VITE_GOOGLE_MAPS_MAP_ID) in GoogleMapsProvider, MapField, and LocationField with runtime reads from the CmsData context injected by the PHP editable setting. The Maps key and map-id are now supplied at runtime by the editable WordPress Settings-API form, enabling users to change the configuration without rebuilding the editor bundle.

  The runtime values are always-present strings (empty when unset), matching the contract established in skt-2-1. Empty-key and empty-map-id fallback semantics are preserved: Map/Location fields show the updated "add your key" placeholder (reworded to reference Config Editor → Google Maps) when the key is unset, and map-id falls back to 'DEMO_MAP_ID' when unset.

  Validation: type-check clean, full test suite runs (with two known pre-existing baseline failures in unrelated subsystems: vite-plugins/feature-flags boolean expectations stale from Phase 1, and scripts/design-motion Astro build artifact missing). Bundle rebuild from clean produced deterministic hashes; bundle content verified zero VITE_GOOGLE_MAPS remnants and confirmed runtime googleMapsKey reads. Browser checkpoints both passed: runtime key pickup verified (APIProvider mounts) and unset-key placeholder verified (both fields show fallback text).

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded:
  - type: technical_constraint
    description: "Type-check fixes for interface extension — extending CmsData/CmsContextValue with two new required fields broke type-check in five test files that construct these objects as literals directly (ComponentSelectorModal.test.tsx, GlobalSectionField.test.tsx, CmsContext.test.tsx, WordPressProvider.test.tsx, useGlobalSectionOrphanReconciliation.test.tsx). Fixed in scope by adding googleMapsKey/googleMapsMapId fields with test-default string values matching TestCmsProvider. Forced follow-on fix for type-check breakage caused by the scope extension; mechanical and same-shape, no interface/behavior change."

diagram_updates:
  diagrams_checked: 1
  diagrams_affected: 0
  actions: []
  reason: "architecture/wordpress-integration-bridge.md models the WordPress-integration boundary (external plugin bridges, REST consumption, values reader). The skt-2-2 refactor is internal to the React component tree (CmsContext reads). No impact on the diagram's scope."

audit_summary: null

## Assumption Log Audit (starterkit-themes spec.md)

**A7 — "The Maps key can be moved to a runtime global fed by an editable setting"** was evaluated and updated to **Confirmed**. 

Evidence: skt-2-1 established the PHP side (editable WordPress Settings-API form storing googleMapsKey/googleMapsMapId as always-present strings in data-cms payload). skt-2-2 completed the React consumer side (GoogleMapsProvider, MapField, LocationField reading from runtime CmsData via useCms()). Browser checkpoints confirmed both paths: (1) with key set, Maps fields render the Google Maps APIProvider; (2) with key unset, fields show updated placeholder text. Bundle evidence confirmed zero build-time VITE_GOOGLE_MAPS remnants and presence of runtime googleMapsKey reads in built output. A7 is now fully closed.

No other rows in the Assumption Validation Log were affected by this task's scope.

## Key Findings

- Generator reported one in-scope expansion: type-check fixes required for five test files after extending CmsData/CmsContextValue interface. Recorded as a deviation with `budget_counted: false` (forced follow-on for interface-change breakage, not discretionary scope expansion).
- Pre-existing test failures confirmed: 4 tests in vite-plugins/feature-flags.test.ts (stale expectations from skt-1-1's free.yaml re-tiering, fixed by orchestrator in separate commit b1647347) and 1 suite in scripts/design-motion.test.ts (unrelated Astro build artifact, flagged out-of-scope). Neither touches Maps/CmsContext.
- Browser verification complete: runtime key pickup and unset-key placeholder both working as expected.
- Lessons applied: bundle-rebuild-precondition-for-typescript-regressions (source edits inert until rebuild), mock-referential-stability (existing mocks preserved, no new inline-object mocks).
