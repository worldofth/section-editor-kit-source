```yaml
agent_step: generator
predecessor_reads:
  - task_id: "ifm-1-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read via generator/predecessor-output.md — load-bearing for lostValues API surface, setLostValues caveat, and HiddenInput auto-serialise shape"
tool_friction:
  - pattern: "Clipboard mock overwritten by userEvent.setup()"
    detail: >
      Module-level Object.defineProperty for navigator.clipboard was set, but
      by the time the test body ran, navigator.clipboard.writeText was a different
      reference. Diagnosis required 4 debug test files and console.log tracing to
      identify that @testing-library/user-event's setup() installs its own clipboard
      polyfill via Object.defineProperty(window.navigator, 'clipboard', ...) between
      beforeEach completion and test body start. Fix: apply Object.defineProperty
      after userEvent.setup() in each test via an applyClipboardMock() helper.
    count: 4
  - pattern: "ESLint unused-variable error with destructure-omit pattern"
    detail: >
      The prompt suggested `const { [key]: _removed, ...rest } = lostValues` to
      remove a key. This triggered @typescript-eslint/no-unused-vars on `_removed`.
      Fixed by using Object.fromEntries(Object.entries(lostValues).filter(...)).
    count: 1
  - pattern: "EditorStateContext.test.tsx lint error: react-hooks/globals"
    detail: >
      Direct `state = useEditorState()` inside a component function body, assigned
      to a variable declared outside, triggered react-hooks/globals (reassigning
      outer variable from inside component). Fixed by using the existing
      TestConsumer onRender callback pattern: <TestConsumer onRender={(s) => { capturedState = s }} />.
    count: 1
  - pattern: "sectionsDataLayer.test.ts type error"
    detail: >
      makeValues() parameter was typed Record<string, unknown> but Section.lostValues
      is Record<string, Field>. Fixed by changing the parameter type.
    count: 1
clean_runs:
  - "removeSectionLostValueWithPatches implementation: path-walking logic mirrored updateFieldWithPatches correctly on first attempt; all 5 unit tests passed immediately."
  - "ComponentBody.tsx and TopLevelFields.tsx integration: both render sites wired correctly on first attempt; no layout regressions."
  - "InactiveFieldsPanel.tsx component: accordion collapse/expand behavior, null-when-empty guard, and Check/X confirm pattern all worked without iteration."
  - "Both free and premium builds succeeded without errors after the final implementation."
  - "Full 1811-test suite passed without regressions."
suggestions:
  - >
    Clipboard mock setup prompt: The mock-referential-stability lesson and the
    prompt's instruction to use a module-level mock are correct in principle, but
    they need a caveat specifically for navigator.clipboard: userEvent.setup()
    installs its own polyfill. The lesson or a new lesson should note that the
    Object.defineProperty assignment must be applied after userEvent.setup(), not
    only in beforeEach or at module level. The stable vi.fn() reference remains
    at module level; only the navigator assignment is per-test.
  - >
    AlertDialog reference in prompt: The prompt said "mirror RepeaterField's
    AlertDialog pattern" but AlertDialog is not installed. The prompt should
    note to check whether AlertDialog is available in ui/ before prescribing it,
    or should reference the inline Check/X confirm pattern as the fallback.
```
