## Session 38 - 2026-02-10

### Task: bft-11-1 - Install react-day-picker and create shadcn Calendar component
**Status**: passed
**Complexity**: 30min

### What was done
Installed `react-day-picker@^9.13.2` and `date-fns@^4.1.0` as project dependencies and created the shadcn Calendar component at `src/components/ui/calendar.tsx`. The installation was performed via `npx shadcn@latest add calendar`, which scaffolded the component automatically. The generated file was relocated to the correct project path and its `cn` import was corrected from `@/lib` to `@/lib/utils` to match the project's module resolution conventions. A default `button.tsx` that the CLI also generated was discarded since the project already has a customized Button component.

The Calendar component wraps `DayPicker` from react-day-picker v9 with extensive Tailwind class customizations. It configures every visual aspect of the calendar through the `classNames` prop, using the project's design tokens (`bg-background`, `text-muted-foreground`, `bg-accent`, `bg-primary`, etc.) and the existing `buttonVariants` from the project's Button component. The component supports outside-day display by default, configurable caption layout, RTL text direction, range selection styling, and dropdown-based month/year navigation. Navigation chevrons use `lucide-react` icons (already a project dependency). A companion `CalendarDayButton` component handles individual day cell rendering with focus management, range state data attributes, and proper Button integration.

Both `Calendar` and `CalendarDayButton` are exported for use by the DateField component that will be built in subsequent tasks.

### Decisions Made
Using the shadcn CLI to scaffold the Calendar component ensured compatibility with react-day-picker v9's API and saved manual styling work. The CLI-generated button was discarded rather than merged because the project's existing Button component has customizations that should not be overwritten. The `cn` import path was the only code correction needed after relocation.

### Validations
Type-check passed with 0 errors. No unit tests were required for this foundational UI primitive task; testing will be covered by the DateField component tests in later tasks.

### Next action
Proceed to bft-11-2 to create the DateField component that consumes this Calendar primitive.
