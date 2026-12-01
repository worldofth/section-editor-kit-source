```yaml
agent_step: generator
predecessor_reads:
  - task_id: "ifm-6-2"
    handoff: "generator/predecessor-output.md"
    notes: "Primary integration-sites file; contained verbatim quote of the current row JSX to replace and the refactors-replace boundary. Load-bearing for identifying exact lines to remove."
  - task_id: "ifm-6-3"
    handoff: "generator/predecessor-output.md"
    notes: "Contained the apply response shape deviation quote (applied: true contract). Load-bearing for correct ApplyResponse usage."
tool_friction:
  - pattern: "Vitest 'Applied' indicator test required three iterations to pass"
    detail: >
      The test for 'shows Applied indicator after Accept action' in MassMigrationPage.test.tsx
      failed twice before passing. Root cause: the onApplied callback triggered a preview
      re-fetch that dispatched fetch_start (loading state), unmounting the table and the
      Applied indicator before findByText could poll it. First fix attempt: 4th mock as
      never-resolving promise — still failed because fetch_start dispatches synchronously
      in the React effect, clearing the table before the indicator renders. Second fix:
      split the preview fetch effect into two — a primary effect (shows loading) and a
      silent background-refresh effect (no loading state). This preserved the indicator
      through the re-render, and the test passed with a standard resolving 4th mock.
    count: 3
  - pattern: "Delete rule test — multiple elements matched 'delete'"
    detail: >
      The test 'renders delete rule (no to) correctly in Rule column' used
      screen.getByText('delete') which found two elements: <em>delete</em> (Rule column)
      and <td>delete</td> (Shape column, proposedShape: 'delete'). getByText('delete')
      is case-sensitive so it didn't match 'Delete Value' button, but did match both
      the <em> and the <td>. Fixed by using getAllByText + find the <em> element.
    count: 2
  - pattern: "handleApplyAll duplicate scope declaration discovery during cleanup sweep"
    detail: >
      The cleanup sweep (rg -n "'Apply'") revealed that handleApplyAll had its own
      `const scope = ...` declaration that shadowed the new top-level `scope` const.
      This was a side effect of the refactor: the top-level scope was added but the
      inner declaration was not removed from handleApplyAll. Caught by the cleanup sweep
      and fixed with a surgical Edit.
    count: 1
clean_runs:
  - "Creating the new MassMigrationPendingChangeList.tsx component worked first-pass — the file was written in one Write call with no subsequent corrections needed."
  - "TypeScript type-check (tsc --noEmit) passed cleanly after all edits on the first run."
  - "All 27 new Vitest tests in MassMigrationPendingChangeList.test.tsx passed on the first run."
  - "The predecessor-output.md and integration-sites.md files provided accurate line-number guidance. The actual file line numbers matched the advisory numbers closely enough that no blind searches were needed."
  - "The full 1931-test Vitest suite passed after all edits with zero regressions."
suggestions:
  - "For the MassMigrationPage test friction: the prompt could note that when onApplied triggers a parent re-fetch, the test author must either (a) use a never-resolving mock to freeze the loading state or (b) split the effect to avoid a loading-state transition. This is a recurring React test pattern that was non-obvious. A note in the integration-sites.md about the background-refresh strategy would prevent the iteration."
  - "For the multiple-element getByText friction: the test spec's example test cases didn't mention that proposedShape: 'delete' also renders 'delete' in a table cell, so the collision wasn't anticipated. Adding a note in the integration-sites.md CSS class registry about the proposedShape values would help future test authors anticipate selector ambiguity."
```
