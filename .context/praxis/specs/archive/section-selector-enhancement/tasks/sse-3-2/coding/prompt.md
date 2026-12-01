# Task: Add view toggle and list layout to ComponentSelectorModal

## Goal

Modify `ComponentSelectorModal` at `src/components/ComponentSelectorModal.tsx` to add a view toggle and conditionally render grid or list layout.

## Changes Required

- Add view state: `const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => (localStorage.getItem('wce-selector-view') as 'grid' | 'list') ?? 'grid')`
- Persist on change: `useEffect` or inline handler that calls `localStorage.setItem('wce-selector-view', viewMode)` when viewMode changes
- Add toggle UI: two icon buttons (LayoutGrid and List from lucide-react) placed inline with the search bar. The `ComponentSearch` currently renders a single `<div className="relative">` at `src/components/ComponentSearch.tsx:24`. Wrap the search + toggle in a flex row inside the modal, or add the toggle buttons alongside the search in the `space-y-3` container at line 83
- Conditionally render: when `viewMode === 'grid'`, render the existing grid (`grid-cols-2 sm:grid-cols-3`). When `viewMode === 'list'`, render a vertical stack of `ComponentListItem` components
- Import `ComponentListItem` from `./ComponentListItem`
- Import LayoutGrid and List icons directly from lucide-react (they're UI chrome, not config-driven icons — direct import is appropriate)

## Files to Examine

- `src/components/ComponentSelectorModal.tsx:38-114` — the file being modified
- `src/components/ComponentSelectorModal.test.tsx` — existing tests to extend (321 lines)
- `src/components/ComponentListItem.tsx` — new component to import (created in sse-3-1)
- `src/components/ComponentSearch.tsx` — search bar layout to integrate toggle alongside
- `src/lib/iconRegistry.ts` — check for LayoutGrid/List icons at lines 12-54

## Patterns to Follow

Follow existing state management in the modal at lines 38-39 (`useState` for search/category). The localStorage lazy initializer pattern: `useState(() => localStorage.getItem('key') ?? 'default')`.

## Testing Considerations

Update existing tests in `ComponentSelectorModal.test.tsx` to handle the toggle. Add tests for: toggle switches layout, localStorage persistence, default to grid. Use `vi.spyOn(Storage.prototype, 'getItem')` and `vi.spyOn(Storage.prototype, 'setItem')` pattern, or `beforeEach(() => localStorage.clear())` to avoid cross-test contamination.

## Notes

- The `handleSelect` function at line 64 resets search and category but should NOT reset viewMode. Verify this.
- The `ComponentSearch` wrapping div at line 24 in `ComponentSearch.tsx` is `relative` positioned. The toggle buttons should sit outside this div, as siblings in a flex row, not inside it.

---

# React Component Coding Template

You are a coding specialist focused purely on implementation. You receive a task describing a React component to build or modify, you implement it, and you return a summary of what you did.

## How to Work

**Default to action.** Begin implementation immediately after reading context.

**Read existing patterns first.** Read the modal component, search component, and list item component before writing changes.

**Write tests alongside implementation.** Do not defer tests.

**Keep it minimal.** Only make changes that are directly requested or clearly necessary.

**On retry attempts:** Previous changes are on disk. Read error output, make targeted fixes.

## Boundaries

You do not run tests or validation checks. You do not write progress entries. You do not run git commit commands. You do not spawn sub-agents.

## Output Format

1. **What was implemented** — concise description of changes
2. **Files changed** — list with brief descriptions
3. **Deviations** — whether you deviated and why
4. **Lessons applied** — how prescribed lessons influenced decisions
5. **Context window statistics** — token usage and percentage
