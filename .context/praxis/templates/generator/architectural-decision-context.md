# Architectural Decision Context: Static-Context-File Template

This is NOT a generator prompt itself. It is a reusable shape for per-task **static context files** that override the generator's natural pattern-matching when the spec rejects the "obvious" implementation.

Copy this file into a task folder as `generator/<feature>-flow.md` (or similar), then customise the placeholders. The file is loaded as static context for the generator step alongside the generator prompt — the prompt sets the discipline; this file overrides specific architectural instincts that would otherwise produce the wrong shape.

## When to use this template

Use when:

- The natural implementation site for the new code is the WRONG site (e.g., the synchronous reconciler vs. a post-mount async effect; the first existing call-site found by `rg` vs. a centralising helper that should be introduced)
- The generator's pattern-matching would lead it to add a `case '...'` branch inside an existing function or switch where a separate module / hook / layer is the correct shape
- The task touches a layer the rest of the codebase treats as having a specific invariant (sync, side-effect-free, single-responsibility) and the new code would violate that invariant if added inline
- The acceptable architecture has a non-obvious "why" — explaining it once in the static context file means the generator does not re-derive the constraint at runtime
- **The project plan named the wrong file.** The plan-author's prose names a specific file or component as the integration site, but a tree walk reveals the right site is elsewhere (e.g., the plan says `ComponentCard.tsx` when the actual content surface is `ComponentBody.tsx`; the plan says `App.tsx` when the top-level fields are rendered in `TopLevelFields.tsx`). This is a *plan-correction* use case — the static context file overrides plan-prose with tree-walked truth. The generator then follows the corrected context without re-deriving the override at runtime, and the discrepancy is recorded as a `pre_approved: true, budget_counted: false` deviation in the task's documentation step. ifm-1-3 (4th-file pattern: plan named 3 files; tree walk revealed App.tsx is a 4th intermediary) and ifm-2-1 (plan named ComponentCard/App; tree walk revealed ComponentBody/TopLevelFields) are two precedents in one spec. The pattern is increasingly load-bearing for specs whose plan-author did not own the component tree at planning time.

Do NOT use when:

- The natural-instinct site IS the correct site (just write a normal task brief)
- The task is purely additive and doesn't intersect existing layered invariants
- The constraint is a generic lesson that applies across many tasks (extract it to `.context/praxis/lessons/` instead — lessons are project-wide; this template is per-task)

## Required Sections

A static context file using this shape has FOUR required sections.

### 1. "Why this file exists"

State up-front:

- What the natural instinct is ("the obvious implementation is to add a branch inside `reconcileFields`")
- That the instinct is wrong here ("that instinct is wrong — this code must live elsewhere")
- The one-sentence reason ("the reconciler is synchronous; this work requires a network call")

This section is the load-bearing one. The generator's first read of the file should leave them with a clear "I would have done X; I will instead do Y because Z." This blocks the natural pattern-match before any implementation begins.

### 2. "Recommended architecture"

Show the layered architecture as a small diagram or numbered list. Name the existing layers and the new layer. State which existing layers are untouched.

Example shape (from pa-9-5):

```
[1] Reconciler (sync)        — sectionsDataLayer.ts. Untouched.
[2] Orphan-detection effect  — fires after React mount. Async.
[3] GlobalSectionField UI    — reads value.orphaned and renders the warning branch.
```

Then list the steps the new layer performs in order. Include the cancellation / cleanup contract if the new layer is async (mount-time fetch, unmount-time cancel).

### 3. "Where the new code lives"

If there are multiple viable placements, name each (typically two: an inline-effect option and a custom-hook option). State the trade-offs briefly. Pick a default, but allow the generator to choose the other if the test surface is meaningfully cleaner. Require the generator to document the choice in the handoff.

This section gives the generator latitude where the spec is genuinely indifferent, and forecloses choice where the spec has a strong preference.

### 4. "What does NOT change"

List the existing files / functions / contracts the task should NOT touch. This is the inverse of the "Recommended architecture" section: that section names the new layer; this section names the layers that stay.

Be explicit about boundaries the generator might accidentally cross:

- "The reconciler functions in `sectionsDataLayer.ts` stay synchronous — do NOT make them async or add Promise return types"
- "The bulk-resolve REST endpoint already exists at pa-7-3 — do NOT re-implement it"
- "The DELETE endpoint and pa-9-1's affected-pages query are server-side cleanup; orphan detection is the editor-side counterpart — do NOT add a new server-side query"

## Optional Sections

### "What `<key>` means"

When the task introduces a new value-shape change (a new field, a new flag, a new state), describe what it means and what guarantees the system makes about it. Example: "The `orphaned: true` marker is set by the orphan-detection effect, NOT by the user. The component reads it and renders the orphan branch. It survives unmount/remount."

### "Test surface"

When the new architecture has non-obvious test boundaries, name them:

- Which existing tests should grow new cases (e.g., "`GlobalSectionField.test.tsx`: add cases for `orphaned: true` rendering")
- Which new test files are needed (e.g., "a new test file for the orphan-detection effect")
- Edge cases to cover (e.g., "empty collection / all-existing / all-missing / mixed")
- Mock-stability reminders specific to the new layer

### "Render branch in `<component>`"

When the architectural change adds a new render branch to an existing component, describe the intended UX:

- What replaces what (e.g., "replace the success summary card with an inline warning block")
- What is hidden vs. shown (e.g., "hide the Edit-in-new-tab and Refresh buttons")
- What is NOT included (e.g., "do NOT render an automatic recovery action — the user must remove the field manually")
- What does NOT change (e.g., "do NOT block save")

### "Provider / store-subscriber ordering"

When the task wires a new effect that consumes a module-level store (sonner's toast surface, react-hot-toast, custom EventTarget singletons, any subscribe-on-mount pattern), the static context MUST name the constraint up-front: React fires effects depth-first in render order, so the `<Provider>` / mount-point component that subscribes to the store must be positioned EARLIER in document order than the consumer under the same parent. A sibling whose subscribe effect fires AFTER the consumer's publish effect receives zero subscribers and silently drops the published data.

State the rule concretely:

- **Where the subscriber lives** — name the wrapper component that contains the store-subscribing provider (e.g., `<Toaster />` inside `<PortalContainerProvider>`).
- **Where the publisher lives** — name the consumer component / hook (e.g., `useMigrationFailureDrain()` inside `<AppContent>` inside `<EditorStateProvider>`).
- **The depth-first ordering constraint** — the subscriber's component must be the FIRST child of its shared parent, before any publishing sibling. Reordering breaks the trap silently.
- **The false-green test signal** — unit tests that mock the store at module level (`vi.mock('sonner', ...)`) bypass the subscribe-on-mount path entirely. The trap is invisible to unit tests; only the integration layer (Playwright with the real store) catches it. State this explicitly so the generator does not declare the wiring done after green unit tests.

Reference: lesson `module-store-subscribe-before-publish-effect-ordering`. ifm-3-2 burned four iterations diagnosing this trap; codifying it in the static context for any task that adds a new module-level-store consumer prevents the re-discovery cost.

### "PHP passthrough check"

When the task adds a new top-level YAML config key consumed by the React side (a new field on `SectionConfig` / `PageTypeConfig` / `PostTypeConfig` that surfaces in the React editor or runtime), the static context MUST flag the PHP passthrough: `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php::assemblePostType()` (and its section-config sibling) is a WHITELIST-COPY function. Unknown keys arriving from the YAML loader are silently dropped before the config reaches the React bundle. The trap is silent (no error; the key simply never arrives in `config.<newKey>`) and the only signal is the integration test failure where the React code reads `undefined` or an empty array where the YAML had a value.

State the rule concretely:

- **What to add** — when introducing `migrations`, `validation`, `permissions`, or any new top-level config key, add an explicit copy line in `assemblePostType()` (and any other passthrough function that walks the loaded config).
- **How to verify** — write a one-time PHPUnit test (or extend an existing one) that round-trips a YAML config with the new key through `ConfigLoader::load()` and asserts the key arrives in the React-bound config object.
- **The silent-drop signature** — if the React side reads `config.<newKey>` and gets `undefined`, the first hypothesis is PHP passthrough drop; check `ConfigLoader.php` before any TypeScript path.

ifm-3-2 hit this with `migrations`; the fix was three lines in `ConfigLoader::assemblePostType()`. Reference: lesson `module-store-subscribe-before-publish-effect-ordering` (companion trap from the same task) and the deferred `whitelist-passthrough-as-silent-drop-trap` lesson candidate (not yet codified; awaiting a second instance).

## Anti-Patterns

This file is NOT:

- A copy of the task prompt — that goes in the prompt or the task brief
- A generic lesson — generic lessons live in `.context/praxis/lessons/` so they apply to all tasks
- A template for the implementation — templates live in `.context/praxis/templates/generator/`
- A test specification — high-level test guidance can be included; full test specs go in the task prompt

This file IS specifically the per-task override of the generator's natural pattern-matching. Keep it focused, keep it short (typically 1-2 pages), and write it from the perspective of "the generator will, by default, do X; I am explaining why X is wrong and what to do instead."

## Example: pa-9-5's `orphan-detection-flow.md`

The canonical worked example is `.context/praxis/specs/premium-architecture-and-section-tools/tasks/pa-9-5/generator/orphan-detection-flow.md`. It uses this exact shape:

- Section 1 ("Why this file exists") names the natural instinct (add a `case 'global-section':` branch inside `reconcileFields`) and rejects it in two sentences
- Section 2 ("Recommended architecture") shows three layers and gives the steps for the new middle layer
- Section 3 ("Where the effect lives") gives Options A and B with a default
- Section 4 ("What does NOT change") names the four things the task must NOT touch

The generator's session-064 explicitly cites this file as load-bearing — it was a key reason the iter-1 implementation stayed inside the architectural constraint despite the natural pattern-match pulling toward the wrong site.

## Validation

This pattern was validated in pa-9-5 (premium-architecture-and-section-tools Phase 9). Promoting it to the catalogue means future tasks where the spec rejects the natural implementation can copy this shape rather than re-deriving it from pa-9-5's example each time.
