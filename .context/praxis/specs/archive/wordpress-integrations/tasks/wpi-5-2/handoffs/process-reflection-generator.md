agent_step: generator
predecessor_reads:
  - task_id: "wpi-5-1"
    handoff: "handoffs/predecessor-output.md"
    notes: "Primary anchor — confirmed apiFetch import shape (default export), middleware chain, QueryClientProvider placement, and that createNonceMiddleware/createRootURLMiddleware are property-access not named imports."
  - task_id: "wpi-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read for Public API Surface section and Deviations. Confirmed the mock-construction pattern for apiFetch tests (real Response objects, not synthetic shapes)."
tool_friction:
  - pattern: "vi.mock factory hoist collision — ReferenceError on first test run"
    detail: "The prompt's reference pattern showed `const mockApiFetch = vi.fn()` at module level followed by `vi.mock('@/...', () => ({ default: mockApiFetch }))`. Vitest hoists vi.mock before module-level const initializations, so the factory ran before mockApiFetch existed. First run of usePostSearch.test.ts produced ReferenceError. Fix was vi.hoisted(() => ({ mockApiFetch: vi.fn() })) pattern, then the same applied to the other 3 test files."
    count: 4
  - pattern: "Type incompatibility discovery — PostSearchResult vs SearchResult"
    detail: "SearchCombobox expects SearchResult[] (with `type?: string`) and `error: string | null`. usePostSearch returns PostSearchResult[] (with `subtype: string`) and `error: unknown`. This required adding a useMemo mapping step in each field component and an inline error normalisation. Not in the prompt's migration steps explicitly — discovered at type-check time."
    count: 1
clean_runs:
  - "npm run type-check passed first time after adding the useMemo type mapping — no back-and-forth."
  - "All 4 hook/field tests passed after the vi.hoisted fix with no further iteration."
  - "Full suite (npm run test -- --run) passed green first time — no regressions."
  - "Reading the predecessor-output.md and generator-result-1.md was sufficient to confirm the apiFetch import shape without needing to read apiFetchClient.ts first."
suggestions:
  - "The prompt's vi.mock factory pattern (using a module-level const reference) will always fail with Vitest's hoist behaviour. The prompt's test section should show `vi.hoisted` instead of `const mockApiFetch = vi.fn()` to avoid the ReferenceError on first run."
  - "The prompt's migration steps for PostObjectField.tsx do not mention the SearchCombobox type incompatibility (SearchResult vs PostSearchResult). Adding a note about the useMemo mapping step and error normalisation would make the migration steps complete without requiring a type-check loop."
