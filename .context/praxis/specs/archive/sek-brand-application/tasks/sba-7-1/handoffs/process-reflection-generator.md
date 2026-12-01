agent_step: generator
predecessor_reads:
  - task_id: "sba-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for the src/strings/editor.ts and fields.ts store shape, naming conventions, and the exact routing-comment text ('Verbatim — routed to Phase 7 (sba-7-1)…') this task had to resolve."
  - task_id: "sba-3-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for src/admin/mass-migration/strings.ts's per-bundle conventions and the em-dash-preservation precedent (invalidJsonError, errorFragmentBannerText, preflightErrorMessage, scopeHandleEmptyMessage) this task removes."
  - task_id: "sba-3-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for the PHP static-method-class store shape, the ConfigFileManagerTest.php byte-pin warning (do not touch), and the CLI strings.js conventions."
tool_friction:
  - pattern: "Initial test-assertion inventory (targeted rg per component/file) missed several literal hits"
    detail: "The prompt named a known-asserting-files list (ComponentSelectorModal.test.tsx, AddComponentButton.test.tsx, etc.), but a first full `npx vitest run` after implementation surfaced 18 additional failures across files the inventory didn't name: SectionsField.test.tsx, ChildrenField.test.tsx (two files, including __tests__/ variant), FieldRenderer.test.tsx, RecursiveNesting/ConfigEditorRecursiveNesting/NewFieldTypes/Reconciliation integration tests — all asserting 'No components added yet' or 'Add Component' via getByText, which a per-file targeted rg pass had not swept. Running the full suite and reading actual failures was faster and more complete than trying to enumerate every consumer by hand."
    count: 1
  - pattern: "Regex-form test assertions (/pattern/i) missed by literal-string rg searches"
    detail: "Two ComponentSelectorModal.test.tsx assertions used regex literals (/add hero section component/i, /install wp component editor pro/i) that my initial quoted-string greps (searching for 'Add Component', 'Search components...', etc.) did not match. Only surfaced via the full Vitest run's failure output. A follow-up targeted grep for the regex forms would have caught these earlier."
    count: 1
  - pattern: "Genuine test collision from two strings converging to the same value"
    detail: "The prompt's own literal instructions map both addComponentLabel and addComponentText to the identical new value 'Add a section'. Before the fix these were byte-distinct; after, InsertionPoint.test.tsx's getByText('Add a section') matched two simultaneously-rendered elements (the modal's own trigger button plus the dialog title). Required scoping the query to the dialog rather than a plain text search — not predictable from the prompt text alone, only surfaced by running the suite."
    count: 1
clean_runs:
  - "Predecessor handoff runtime-reads (sba-3-1/3-2/3-3) were fast, single-pass Read calls that directly informed every naming/shape decision — no back-and-forth needed."
  - "The four live-grep sweeps (component / content-type / WCE / em-dash) against the ten stores ran cleanly first try and gave an accurate, complete inventory before any edit."
  - "PHP Strings.php and AdminPages.php edits (method renames + call-site updates) were mechanical once the rename map was fixed — Edit calls succeeded first try throughout."
  - "docker `make up-all` + `make isAccessible` + `make test` ran cleanly with no container/environment friction; both PHPUnit suites (free 467, premium 261) were green after the one in-scope MetaBoxTest.php fix."
suggestions:
  - "For future terminology-closure tasks over TS/PHP string stores: after implementing the store-side renames, run the full test suite (not just the prompt's named-file inventory) BEFORE hand-drafting the per-surface test-update list — the inventory is a floor, not a ceiling, and the full-suite run is strictly faster than trying to enumerate every getByText/regex consumer by hand across ~15 files."
  - "When a task's own literal-value instructions cause two previously-distinct strings to converge to an identical new value, flag this class of risk explicitly in the prompt (e.g. 'check whether any renamed values now collide with a sibling string rendered in the same DOM subtree') — it's a predictable failure mode of any voice-unification pass, not specific to this task."
