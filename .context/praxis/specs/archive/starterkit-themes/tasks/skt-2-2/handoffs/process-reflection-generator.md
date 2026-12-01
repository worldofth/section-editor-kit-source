agent_step: generator
predecessor_reads:
  - task_id: "skt-2-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "iter-2 (latest passing iteration) read per handoff-runtime-read/cross-task-schema-parity discipline; the 'Contract for skt-2-2' section (unchanged from iter-1, carried forward verbatim in iter-2) supplied the exact emitted key names (googleMapsKey, googleMapsMapId), their always-present-string typing, and the sek-config -> sek-config-settings submenu path used to word the updated placeholder string."
tool_friction:
  - pattern: "sed regex over-match on 'render(' also matching the 're' prefix of 'rerender('"
    detail: "A single sed pass adding ', { wrapper: TestCmsProvider }' to every `render(<MapField .../>)` / `render(<LocationField .../>)` call also silently rewrote the two `rerender(<MapField .../>)` / `rerender(<LocationField .../>)` calls (since 'render(' is a substring of 'rerender('), appending an options argument that RTL's `rerender` function does not accept. Caught by re-grepping `rerender(<` after the sed pass and stripping the erroneous second argument via two targeted Edit calls before running type-check."
    count: 1
  - pattern: "New required CmsData/CmsContextValue fields broke five test files outside this task's explicit runtime-read list"
    detail: "Extending the two interfaces surfaced TS2739 'missing properties' errors in ComponentSelectorModal.test.tsx, GlobalSectionField.test.tsx, CmsContext.test.tsx, WordPressProvider.test.tsx, and useGlobalSectionOrphanReconciliation.test.tsx — each constructs a CmsContextValue/CmsData object literal directly rather than via TestCmsProvider. None were named in the task's Runtime-read list. Found via `npm run type-check` after the interface edit, fixed by adding the two new fields with sensible test defaults to each literal (fix-all-errors, test-failures-never-out-of-scope lessons)."
    count: 5
clean_runs:
  - "CmsData/CmsContextValue interface extension, WordPressProvider contextValue memo populate + dep array, and the three consumer rewires (GoogleMapsProvider, MapFieldInner, LocationFieldInner) all matched the task prompt's line-level guidance exactly on the first Edit."
  - "MapField.test.tsx and LocationField.test.tsx already mocked GoogleMapsProvider as a children-passthrough, so no mock-referential-stability changes were needed beyond wrapping render calls in TestCmsProvider — the existing useMap/useMapsLibrary mocks (module-level mockMapInstance/mockPanTo constants) were already compliant."
  - "git stash / stash pop cleanly isolated a baseline test run (feature-flags.test.ts and design-motion.test.ts failures) to confirm both were pre-existing and unrelated to this diff before including them as 'not fixed' in the handoff."
suggestions:
  - "For the 'sed regex over-match' friction: when a future task needs to bulk-edit `render(...)` call sites in a test file that also contains `rerender(...)` calls, prompt guidance could flag the substring-collision risk up front (regex anchor to `\\brender\\(` or a negative lookbehind) rather than leaving it to be caught by a post-hoc grep."
  - "For the 'new required fields break out-of-list test files' friction: task prompts that extend a widely-consumed interface (CmsContextValue/CmsData) could pre-emptively note 'grep for other object-literal constructions of this interface beyond the Runtime-read list' as a step, since TestCmsProvider is not the only construction site in this codebase."
