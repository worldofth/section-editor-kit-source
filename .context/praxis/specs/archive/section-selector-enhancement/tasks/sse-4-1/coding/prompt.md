# Task: Browser testing of grid view, list view, toggle, and popover

## Goal

Run browser tests in the dev harness (`http://localhost:5173/dev.html`) covering all features built in Phases 2 and 3. Fix any visual issues discovered during testing (sizing, spacing, popover positioning).

## Browser Test Checkpoints

- Open the Add Component modal (click the "Add Component" button)
- Verify grid view shows images for sections that have them (hero, cta, tabs_container) and icons for showcase
- Hover over an image in grid view — verify popover appears with expanded image
- Move mouse away — verify popover hides
- Click the list view toggle — verify layout switches to list view with 180x180 image containers
- Verify list items show descriptions
- Verify sections without images show the icon at 64x64 in the 180x180 container
- Close modal, reopen — verify list view preference persisted
- Toggle back to grid — verify grid layout returns
- Close and reopen — verify grid preference persisted
- Select a section from list view — verify it adds to the page and modal closes

Fix any visual issues discovered during testing (sizing, spacing, popover positioning).

## Files Potentially Modified

- `src/components/ComponentSelectorModal.tsx` — modal layout fixes
- `src/components/ComponentGridItem.tsx` — grid item visual fixes
- `src/components/ComponentListItem.tsx` — list item visual fixes

## Prescribed Lessons

- **config-enablement**: Ensure the dev harness is running with correct config loaded before testing. The dev harness loads from `src/dev/loadConfigs.ts` which only imports 4 configs (hero, tabs, cta, showcase). After opening dev harness, click "Load Sample" in the dark toolbar to populate with data.

## Notes

- Must run `npm run dev:harness` before browser testing
- The sections selector is inside the Content tab within the Page Settings tabs
- Picsum.photos images require internet access — if offline, images won't load but icon fallback should still display

---

# React Component Coding Template

You are a coding specialist focused purely on implementation. This task is primarily about browser testing and fixing visual issues discovered during testing.

## How to Work

**Read the prescribed lesson** (`config-enablement`): Task briefs must include config enablement steps. Verify the dev harness is running and config is loaded before testing.

**Default to action.** Run the dev harness, open the browser, test each checkpoint, and fix any visual issues found.

**Keep fixes minimal.** Only fix visual issues that are clearly broken. Do not refactor or improve code that works correctly.

**On retry attempts:** Previous changes are on disk. Read error output, make targeted fixes.

## Boundaries

You do not run tests or validation checks. You do not write progress entries. You do not run git commit commands. You do not spawn sub-agents.

## Output Format

1. **What was implemented** — concise description of any fixes applied
2. **Files changed** — list with brief descriptions
3. **Deviations** — whether you deviated and why
4. **Lessons applied** — how config-enablement influenced your approach
5. **Context window statistics** — token usage and percentage
