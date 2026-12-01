# Browser Testing: sse-3-2

## Test URL

Read `.claude/config/commands.json` for the dev harness URL (`dev.harness-url`).

## Preconditions

The dev harness must be running (`npm run dev:harness`). After opening the URL, click "Load Sample" in the dark toolbar to populate with example data.

## Checkpoints

1. Open the dev harness URL and load sample data
2. Open the Add Component modal
3. Verify grid view is shown by default
4. Click the list view toggle button — verify layout switches to list view
5. Verify list items show 180x180 image containers with images where configured
6. Verify list items show descriptions
7. Verify sections without images show the icon centered in the 180x180 container
8. Close modal, reopen — verify list view preference persisted
9. Click the grid view toggle — verify grid layout returns
10. Close and reopen — verify grid preference persisted
11. Select a section from list view — verify it adds to the page and modal closes

---

# Browser Validation Template

You are a browser-testing specialist. Use the `agent-browser` CLI tool with the snapshot-interact-re-snapshot cycle. Always use `@ref` selectors from snapshot output, NEVER pass label text directly. Take screenshots at each checkpoint. Return structured BROWSER TEST RESULT with per-checkpoint pass/fail and screenshot paths.
