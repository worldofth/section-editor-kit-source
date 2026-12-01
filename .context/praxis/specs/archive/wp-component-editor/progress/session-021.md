## Session 21 - 2026-01-30T15:26:00Z

### Task: phase-4-3 - Create ComponentCard using shadcn Accordion
**Status**: passed
**Complexity**: 1hr (completed in ~30min)

### What was done

Created the ComponentCard component at `src/components/ComponentCard.tsx` that renders a section as an accordion item. The component combines the accordion structure with the header and body components, handles path calculation, and wires up the duplicate/remove actions.

Key implementation details:
- Uses Radix AccordionPrimitive directly for proper HTML structure (action buttons as siblings to trigger, not children)
- AccordionTrigger contains only: drag handle (optional), label, and chevron icon
- Action buttons (duplicate/remove) positioned as siblings to the trigger via AccordionPrimitive.Header
- basePath calculation: `[...parentPath, index]` creates the correct path for field updates
- Error handling for unknown section handles displays a clear error message
- Unique accordion item value via `${section.handle}-${index}` pattern

Created comprehensive test suite at `src/components/ComponentCard.test.tsx` with 12 tests covering: label rendering, field rendering when expanded, unknown section error state, drag handle visibility, action button visibility, dragHandleProps forwarding, path calculation, duplicate action, remove action, and unique accordion values.

Also updated the shadcn accordion component at `src/components/ui/accordion.tsx` to export AccordionHeader for potential reuse.

### Decisions Made

Used Radix AccordionPrimitive directly instead of the shadcn AccordionTrigger wrapper. The shadcn AccordionTrigger places the Header inside the trigger, which would nest our action buttons inside a button element. By using the primitives directly, we can structure the HTML correctly: AccordionPrimitive.Header contains both the Trigger (button) and the action buttons as siblings.

Moved the header implementation into ComponentCard rather than using ComponentHeader. This was necessary because ComponentHeader was designed to have all content inside a single trigger button. The refactor keeps the visual layout identical but fixes the HTML structure. ComponentHeader remains available for other uses where the nested button issue doesn't apply.

Used `onClick={(e) => e.stopPropagation()}` on the drag handle to prevent it from triggering accordion open/close when clicked. The drag handle needs to be dragged, not clicked, so this prevents accidental state changes.

### Validations

- Type-check: PASS
- Tests: PASS (144/144 tests passing - 12 new tests)
- Build: PASS (188.95 KB CSS, 215.77 KB JS)

### Issues encountered and fixed

Initial implementation nested action buttons inside AccordionTrigger, causing "button cannot be descendant of button" warnings. While tests passed, this is invalid HTML and causes hydration issues in SSR scenarios. Fixed by restructuring to use Radix primitives directly, placing action buttons as siblings to the trigger within the AccordionHeader.

Tailwind class `[&[data-state=open]]:rotate-180` triggered a lint warning suggesting the canonical `data-[state=open]:rotate-180` form. Fixed by using the suggested format.

### Learnings

Radix UI accordion trigger renders as a button element. Any interactive elements inside it (like buttons) create invalid HTML nesting. The solution is to use the AccordionPrimitive.Header as a flex container with the trigger and action buttons as siblings, not parent/child.

The AccordionPrimitive components give more control than the shadcn wrappers. When custom layouts are needed (like separating trigger content from sibling elements), use the primitives directly while still using the shadcn AccordionItem and AccordionContent for consistency.

### Next action

Phase 4 is now complete. Proceed to phase-5-1: Create AddComponentButton component. This will start the Component List phase that renders multiple ComponentCards and allows adding new sections.

---
