# Generator — ar-2-1: Mirror IconField's error/loading surfacing in three field components

You are a generator implementing a focused React-component change. Three field components consume a data hook but silently ignore part of its return shape; you make them surface the hook's error (and, where missing, loading) state so they behave consistently with the one component that already does it right — `IconField`. You also extend each component's co-located Vitest file to assert the new UI renders.

This prompt adapts `.context/praxis/templates/generator/react-component.md`; read that template for the component-work disciplines it carries (walk-the-actual-component-tree, `vi.hoisted` mock ordering, keep-it-minimal, type-check + lint + test before declaring done). This prompt adds the task-specific guidance and the load-bearing corrections to the plan's framing.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted there.

## What you are doing

Three components surface their data hook's state inconsistently. Make them mirror `IconField`'s canonical pattern:

- `src/components/fields/ButtonGroupField.tsx` — calls `useSvgSprite(svgPath)` but destructures only `renderIcon`. Add `error`/`loading` surfacing.
- `src/components/fields/ColorField.tsx` — calls `useSvgSprite(svgPath)`, destructures only `renderIcon`. Add `error`/`loading` surfacing.
- `src/components/fields/ShortcodeField.tsx` — calls `useRegisteredShortcodes()` and already consumes `loading`. Add surfacing of the `error` it currently ignores. Do NOT add a second loading branch — it already has one.

Plus the three co-located test files (`ButtonGroupField.test.tsx`, `ColorField.test.tsx`, `ShortcodeField.test.tsx`) — assert the new error/loading UI renders.

This is assumption **A3** from the spec: the user confirmed during spec authoring that `IconField`'s pattern is the one to mirror — make the quiet fields louder, NOT `IconField` quieter. Do not change `IconField`.

## Read these files at the start of your session (empty `context` array — runtime-read list)

This task ships with an empty `context` array. Read every file below at session start, locating each surface by the named identifier (not by any line number quoted here — the live file is authoritative; see `handoff-runtime-read`, weight 5):

- `src/components/fields/IconField.tsx` — the canonical surface to mirror. The loading branch renders `<p className="text-xs text-muted-foreground">Loading icons...</p>` and the error branch renders `<p className="text-xs text-destructive">{error}</p>`, both inside `PopoverContent`, with the main content gated behind `!loading && !error`. This is your reference shape for tone, classes, and structure.
- `src/components/fields/IconField.test.tsx` — note its `useSvgSprite` mock returns a fixed `{ loading: false, error: null, renderIcon }`. IconField itself has no test for its hook-error branch; your three new tests are the first to exercise this surface, so do not expect a copy-paste test exemplar — you are authoring it.
- `src/hooks/useSvgSprite.tsx` — return shape `{ loading: boolean; error: string | null; renderIcon }`. **`error` is a `string | null`.** `renderIcon` returns `null` while loading or on error. `loading` initialises to `true`.
- `src/hooks/useRegisteredShortcodes.ts` — return shape `{ shortcodes, loading, isRefetching, error }`. **`error` here is `query.error` — an `Error` object (or `null`), NOT a string.** This asymmetry is load-bearing (see below).
- `src/components/fields/ButtonGroupField.tsx`, `src/components/fields/ColorField.tsx`, `src/components/fields/ShortcodeField.tsx` — the three targets.
- `src/components/fields/ButtonGroupField.test.tsx`, `src/components/fields/ColorField.test.tsx`, `src/components/fields/ShortcodeField.test.tsx` — the three test files to extend.

## Load-bearing facts — verify against the live code, then honour them

These were checked against the live code at task-creation time. Re-confirm them when you read the files; if reality differs, the live file wins and you note the divergence as a deviation.

1. **`ButtonGroupField` has NO popover.** It renders a Radix `ToggleGroup` inline (icons render inside `ToggleGroupItem`s when `showIcon`). The plan's phrase "popover content region for the sprite-backed fields" is accurate ONLY for `ColorField`. ButtonGroup's error/loading surface must go **inline** — pick a sensible inline region (e.g. a small `<p>` near the toggle group, matching IconField's class tokens), not a popover.

2. **`ColorField` DOES use a popover** (`PopoverContent`). Surface its error/loading inside the popover content, the same way `IconField` does.

3. **`ShortcodeField.error` is an `Error` object, not a string.** Rendering an `Error` directly as a React child (`<p>{error}</p>`) throws *"Objects are not valid as a React child"*. Render `error.message` (or a derived string). This is the single most likely silent break in this task — do not mirror IconField's `{error}` verbatim for ShortcodeField.

4. **Gate the surface on the sprite actually being used.** `useSvgSprite` initialises `loading: true` and runs its effect even when `svgPath === ''`. If you surface loading/error unconditionally, a text-only `ButtonGroupField` (display `text`, no `svgPath`) or a swatch-only/freeform `ColorField` (no `svgPath`) would show a spurious "Loading…" line for icons it never renders. Gate the surfacing on the sprite being consumed — `showIcon` for ButtonGroup (display is `icon` or `icon-text`), `svgPath` present for ColorField. IconField surfaces unconditionally because it always uses the sprite; the quieter fields do not, so the gate is the correct adaptation, not a divergence.

5. **`ShortcodeField` already surfaces `loading`** (the "Loading shortcodes…" placeholder on the tag-picker `SelectValue`). Add only `error` surfacing; do not duplicate a loading branch.

Walk each component's actual JSX before deciding where the surface goes (react-component.md's "walk the actual component tree" discipline). Decide per component whether the error surface should be dirty-state-gated like the validation errors are, or shown immediately — a hook/network error is not user-input-driven, so showing it immediately (not gated on `isDirty`) is the natural choice; confirm against each component's structure and state the choice in your handoff.

## Tests — mirror the structure, drive the new states

The new tests must assert the error/loading UI actually renders (`acceptance-criteria`, weight 4) — not merely that the component mounts. A test that only checks the component renders without throwing does not verify this task's goal.

To drive the loading and error states you must vary the hook mock's return value per test. Apply `mock-referential-stability` (weight 3) and `vi-hoisted-for-vi-mock-factory` (weight 2):

- `ButtonGroupField.test.tsx` and `ColorField.test.tsx` currently mock `useSvgSprite` with a **fixed inline factory** (`useSvgSprite: () => ({ loading: false, error: null, renderIcon })`) that returns the same value every render and cannot be varied per test. Convert each to the `vi.hoisted` + module-level-constant-states pattern: declare the mock fn via `vi.hoisted`, point `vi.mock` at it, declare module-level constant state objects (`MOCK_RETURN_LOADED`, `MOCK_RETURN_LOADING`, `MOCK_RETURN_ERROR`), and set the return per test with `mockReturnValue(...)`. `ShortcodeField.test.tsx` already uses exactly this pattern (`vi.hoisted` + `MOCK_RETURN_*` constants) — follow it as your in-repo exemplar.
- For `ShortcodeField.test.tsx`, add a `MOCK_RETURN_ERROR` constant whose `error` is an **`Error` instance** (e.g. `new Error('Failed to load shortcodes')`) — mirror the real hook's shape — and a test asserting the error message renders. The existing `MOCK_RETURN_*` constants there have `error: null`; keep them and add the error variant.
- For the `useSvgSprite` consumers, the error variant's `error` is a **string** (e.g. `error: 'Failed to fetch SVG sprite'`) to match `useSvgSprite`'s `string | null` shape.
- Keep `renderIcon` referentially stable across renders (module-level constant), and preserve every existing test — you are adding states, not rewriting the suites.

Match each suite's existing import style, render helper, and assertion idiom.

## Scope boundaries

- Do not modify `IconField` — it is the reference, and quieting it would invert A3.
- Do not change the hooks (`useSvgSprite`, `useRegisteredShortcodes`) — you consume their existing return shapes.
- Keep the change minimal: surface error/loading and test it. Do not refactor unrelated parts of the components, restructure their JSX beyond inserting the surface, or add abstractions.
- Do not run `git commit` — the orchestrator commits after the pipeline completes (`agent-git-discipline`).

## Before you declare done

Run `npm run type-check && npm run lint && npm run test -- src/components/fields/ButtonGroupField.test.tsx src/components/fields/ColorField.test.tsx src/components/fields/ShortcodeField.test.tsx` locally and confirm all three pass. Fix any failure you encounter, including pre-existing ones (`test-failures-never-out-of-scope`, weight 5; `fix-all-errors`, weight 3).

## Output

Return your summary in the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`): what was implemented (per component, including where each surface went and the gating choice), files changed, deviations (especially any divergence from the load-bearing facts above), and for each prescribed lesson (`mock-referential-stability`, `acceptance-criteria`) how it shaped your decisions.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only, not a description of what you built.
