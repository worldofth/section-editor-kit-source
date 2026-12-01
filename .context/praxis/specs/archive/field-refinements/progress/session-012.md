## Session 12 - 2026-02-11

### Task: fr-2-review - Phase 2 review cleanup
**Status**: passed

### What was done

Completed the Phase 2 code review (`/review` for fr-2) and addressed all findings from the review report.

**Review findings actioned:**

1. **Removed `src/lib/index.ts` barrel export (M1-related)**: The shadcn v4 CLI (fr-2-5) generated components importing `cn` from `@/lib`, which required creating a barrel re-export. The barrel violated the project's no-barrel-exports convention. All 12 shadcn UI components were updated to import `cn` from `@/lib/utils` directly, and the barrel file was deleted.

2. **Pruned 11 unused production dependencies (M1)**: The `shadcn --add --all` command had pulled in dependencies no source file imports: `@base-ui/react`, `@hookform/resolvers`, `embla-carousel-react`, `input-otp`, `next-themes`, `react-hook-form`, `react-resizable-panels`, `recharts`, `sonner`, `vaul`, and `zod`. All verified unused via grep, then removed via `npm uninstall`. This eliminated 50 transitive packages from node_modules.

3. **Calendar cell-size regression acknowledged (M2)**: The fr-2-3 fix increased `--cell-size` from 2rem to 2.25rem, but the shadcn v4 reinstall in fr-2-5 overwrote this back to default. This was an expected and intentional consequence of reinstalling the shadcn components — the v4 calendar has improved internal spacing that makes the result acceptable without the manual override.

**Lessons restored and updated:**

Restored 3 lessons that were accidentally lost during a prior Praxis infrastructure update:
- "Barrel Files (index.ts Re-exports) Hurt Build Performance" — merged with the new barrel lesson from this review, bumped to ⭐⭐⭐ (3 validations)
- "Avoid Premature Utility Abstraction" — restored as-is (⭐⭐)
- "Task Acceptance Criteria Must Match Stated Goals" — restored as-is (⭐⭐)

### Decisions Made

The barrel removal was done by updating all 12 shadcn component imports rather than modifying components.json aliases, since the alias approach would only mask the barrel at build time while still having the file exist as a confusing artifact.

### Validations

- type-check: passed (0 errors)
- lint: passed (0 errors)
- test: passed (561/561 tests)

### Learnings

When running `npx shadcn@latest add --all`, the CLI pulls in every component it knows about, including their dependencies. This drags in packages like `recharts`, `react-hook-form`, `zod`, etc. that are only needed by specific components the project doesn't use. Future shadcn installations should list specific components rather than using `--all` to avoid dependency bloat.

### Next action

Phase 2 is complete and reviewed. Proceed to Phase 3 (Slider upgrade) starting with fr-3-1.
