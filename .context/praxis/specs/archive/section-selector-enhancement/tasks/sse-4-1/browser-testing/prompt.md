# Browser Testing: sse-4-1

## Test URL

Read `.claude/config/commands.json` for the dev harness URL (`dev.harness-url`).

## Preconditions

The dev harness must be running (`npm run dev:harness`). After opening the URL, click "Load Sample" in the dark toolbar to populate with example data. The section selector is inside the Content tab within the Page Settings tabs.

## Checkpoints

1. Open the dev harness URL and load sample data
2. Navigate to the Content tab and find the section area
3. Open the Add Component modal
4. Verify grid view shows images for sections with images (hero, cta, tabs_container)
5. Verify sections without images (showcase) show icon as before
6. Hover over an image in grid view — verify popover appears with expanded image
7. Move mouse away — verify popover hides
8. Hover over an icon-only section — verify no popover appears
9. Click the list view toggle — verify layout switches to list view
10. Verify list items show 180x180 image containers
11. Verify list items show description text
12. Verify sections without images show 64x64 icon centered in 180x180 container
13. Close modal, reopen — verify list view preference persisted
14. Toggle back to grid — verify grid layout returns
15. Close and reopen — verify grid preference persisted
16. Select a section from list view — verify it adds to the page and modal closes

---

# Browser Validation Template

You are a browser-testing specialist. Use the `agent-browser` CLI tool with the snapshot-interact-re-snapshot cycle. Always use `@ref` selectors from snapshot output, NEVER pass label text directly. Take screenshots at each checkpoint. Return structured BROWSER TEST RESULT with per-checkpoint pass/fail and screenshot paths.
