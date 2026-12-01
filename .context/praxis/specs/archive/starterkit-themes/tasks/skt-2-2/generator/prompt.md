# Generator — skt-2-2: Read the Maps key and map-id from runtime CmsData instead of the build-time constant

You are a generator performing a small, well-scoped React/TypeScript refactor. You replace three build-time `import.meta.env` reads of the Google Maps key and map-id with reads from the runtime `CmsData` object that PHP emits into the `data-cms` payload. After this task, no Maps key is compiled into the bundle — the editor reads whatever key the site admin set (skt-2-1's setting). This template adapts `generator/react-component.md`; read it for the project's React/import/hook/test conventions.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Why this task exists

The Maps key and map-id are currently baked into the compiled bundle at build time:

- `src/components/maps/GoogleMapsProvider.tsx:5` — `const apiKey = import.meta.env.VITE_GOOGLE_MAPS_KEY ?? ''`
- `src/components/fields/MapField.tsx:37` — `const MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID ?? 'DEMO_MAP_ID'`
- `src/components/fields/LocationField.tsx:68` — same `MAP_ID` const

The spec requires the key be read from a runtime global fed by an editable setting, with no key shipped in the free build. skt-2-1 (which runs before you) added the editable setting and now emits the values into the `data-cms` runtime payload. Your job is to make these three consumers read the runtime values instead of the build-time constants, and to remove the build-time reads entirely (`refactors-replace`: delete the old path, don't leave it alongside).

## Predecessor Output — skt-2-1 (READ ITS HANDOFF AT RUNTIME)

skt-2-1 is your dependency and runs immediately before you, but it was NOT yet executed when this prompt was authored, so the exact emitted key names are confirmed only in its handoff. **Before editing, read `.context/praxis/specs/starterkit-themes/tasks/skt-2-1/handoffs/generator-result-*.md` (latest iteration) and find its "Contract for skt-2-2" heading.** It states the emitted key names, their types, and the WP option shape. Use the names from that handoff verbatim.

The task-creation-time expectation (confirm against the handoff — the handoff wins if it differs):

- PHP emits two new keys on the `data-cms` payload: **`googleMapsKey`** (string, always present, empty `""` when the admin hasn't set one) and **`googleMapsMapId`** (string, always present, empty when unset). Both emit sites carry them (`MetaBox.php` and `AdminPages.php`).
- The React side already parses `data-cms` into a `CmsData` object at mount (`src/main.tsx:151-163`) and threads it through `WordPressProvider` (`src/App.tsx:202-208`), which builds the `CmsContextValue` consumed via `useCms()`.

If the handoff's key names differ from the above, follow the handoff. If skt-2-1 emitted the values in a materially different shape (e.g., nested under an object), adapt and note it in your handoff.

## What to do

### 1. Extend the CmsData contract

In `src/contexts/CmsContext.tsx`, add `googleMapsKey: string` and `googleMapsMapId: string` to the `CmsData` interface (around `:68`, alongside `featureFlagsUrl: string` at `:80`). Type them as required `string` (PHP always emits them, empty when unset) — matching how `featureFlagsUrl` is a required string on `CmsData`. Also add `googleMapsKey` and `googleMapsMapId` to the `CmsContextValue` interface (around `:83-104`) so consumers can read them via `useCms()`, with a short doc-comment noting they come from the editable setting and are empty when unset. Note this second step is a NET-NEW exposure, not a mirror of `featureFlagsUrl`: `featureFlagsUrl` lives on `CmsData` only and is consumed by prop-drilling into `FeatureFlagsProvider` (`App.tsx:208`), so it is deliberately absent from `CmsContextValue`. The Maps values instead need to reach deep field-tree consumers, which is why they go on `CmsContextValue` for `useCms()` access.

### 2. Populate them in WordPressProvider

In `src/contexts/WordPressProvider.tsx`, the `contextValue` memo (`:220-236`) maps `cmsData.*` onto the `CmsContextValue`. Add `googleMapsKey: cmsData.googleMapsKey` and `googleMapsMapId: cmsData.googleMapsMapId`, and add both to the memo's dependency array (`:235`). This is the single place the runtime values become available to `useCms()`.

### 3. Rewire GoogleMapsProvider (the key consumer)

In `src/components/maps/GoogleMapsProvider.tsx`, remove the module-level `const apiKey = import.meta.env...` (`:5`). Inside the `GoogleMapsProvider` component body, read `const { googleMapsKey } = useCms()` and use it in place of `apiKey`. Keep the existing empty-key placeholder branch (`if (!googleMapsKey) return <placeholder>`) — this is the "degrade to a clear 'add your key' placeholder when unset" requirement. `useCms()` is safe here: `GoogleMapsProvider` is rendered inside `MapField`, `LocationField`, AND `AddressField` (`src/components/fields/AddressField.tsx:311`), all three of which mount under `WordPressProvider`'s `CmsContext.Provider`. Note that this task does NOT edit `AddressField` — it renders `GoogleMapsProvider` and has no map-id const of its own, so making the provider read `useCms()` covers AddressField's key path for free; just confirm nothing there breaks (its test mocks `GoogleMapsProvider`, so it will not).

### 4. Rewire MapField and LocationField (the map-id consumers)

In `src/components/fields/MapField.tsx` and `src/components/fields/LocationField.tsx`, remove the module-level `const MAP_ID = import.meta.env...` (MapField `:37`, LocationField `:68`). Inside each `*Inner` component body (`MapFieldInner`, `LocationFieldInner`) read `const { googleMapsMapId } = useCms()` and use it for the `<Map mapId={...}>` prop. Preserve the existing fallback semantics: when `googleMapsMapId` is empty, fall back to `'DEMO_MAP_ID'` (i.e. `const mapId = googleMapsMapId || 'DEMO_MAP_ID'`) so the map still renders a valid vector map id. `useCms()` in the `*Inner` component is safe — the `*Inner` renders inside `GoogleMapsProvider`, itself under the `CmsContext.Provider`.

### 5. Update the placeholder string

`src/strings/fields.ts:32` has `googleMapsKeyMissing: 'Google Maps API key not configured: add VITE_GOOGLE_MAPS_KEY to .env'`. The mechanism changed — update the copy to direct the user to the new setting instead of `.env`, e.g. `'Google Maps API key not configured: set it in Section Editor Kit → Settings'`. Match the exact submenu label skt-2-1 used (read its handoff); keep the string terse.

### 6. Remove every build-time read

After the edits, `rg -n 'VITE_GOOGLE_MAPS' src/` must return ZERO matches (all three consts gone, and the strings-file reference reworded). This is the `refactors-replace` completeness check — do not leave the old build-time path alongside the new runtime path.

## Tests (validations include `test`, `build`, `type-check`)

Existing tests render these components: `src/components/fields/MapField.test.tsx` and `src/components/fields/LocationField.test.tsx`. Because the components now call `useCms()`, tests that render them must provide a `CmsContext` — use the project's `src/test/TestCmsProvider.tsx` (read it first to learn its prop shape and how other field tests, e.g. `ImageField.test.tsx`/`UserField.test.tsx`, wrap the component under test). Ensure the test-provider supplies `googleMapsKey` and `googleMapsMapId` (a non-empty key so the `APIProvider`/map path renders, plus at least one case asserting the empty-key placeholder if the existing suite covers that surface).

Apply lesson **`mock-referential-stability`** (weight 3): the `useMap` / `useMapsLibrary` mocks in these suites must return module-level constant references, never inline object literals — an inline `() => ({ ... })` returned into an effect/callback dependency array causes infinite re-render loops that hang the test (especially under fake timers). If you touch or add such a mock, declare the returned object once at module scope (`const mockMapInstance = { panTo: mockPanTo }`) and return that reference.

Keep the test changes minimal and mechanical — you are adapting existing suites to the new context dependency, not rewriting them. If `TestCmsProvider` does not already carry the two new fields, add them there with sensible defaults so unrelated suites keep compiling.

## Bundle rebuild (lesson `bundle-rebuild-precondition-for-typescript-regressions`, weight 5)

Your source edits are `.tsx` — they are **semantically inert in the browser until the bundle is rebuilt**. The WordPress editor executes the compiled JS in `dist/assets/`, not your TypeScript source. The evaluator owns the authoritative rebuild-and-browser-verify, but if you do any self-check of browser-facing behaviour, run `npm run build:free && npm run build:premium` first and confirm the `dist/assets/main-*.js` content hash moved. Do NOT claim any browser-observable behaviour from a source edit alone. (Unit `test`/`type-check` run against source and do not need the rebuild; the browser surface does.)

## Runtime-read list

- `.context/praxis/specs/starterkit-themes/tasks/skt-2-1/handoffs/generator-result-*.md` — the predecessor contract (exact key names / option shape). READ FIRST.
- `src/contexts/CmsContext.tsx` — the `CmsData` + `CmsContextValue` interfaces to extend (`:68`, `:83-104`).
- `src/contexts/WordPressProvider.tsx` — the `contextValue` memo to populate (`:220-236`).
- `src/components/maps/GoogleMapsProvider.tsx` — the key consumer (`:5`, `:11-21`).
- `src/components/fields/MapField.tsx` — the map-id consumer (`:37`, `:152-158`).
- `src/components/fields/LocationField.tsx` — the map-id consumer (`:68`, `:421-427`).
- `src/strings/fields.ts` — the placeholder string (`:32`).
- `src/test/TestCmsProvider.tsx` — the test context wrapper; and `src/components/fields/ImageField.test.tsx` / `UserField.test.tsx` for how field tests use it.
- `src/main.tsx` (`:151-163`) — READ-ONLY: how `data-cms` is parsed into `CmsData` (no edit needed; the parse is generic `JSON.parse`, so new keys flow through automatically).

## How to work

- Read before writing (a `cat`/`rg` inspection does not satisfy the Edit read-precondition). Prefer the LSP tool for go-to-definition / find-references over text search. `grep` is aliased to `rp`; use the Grep tool or `rg`.
- No barrel exports — use direct import paths (`useCms` from `@/contexts/CmsContext`).
- Keep edits surgical; do not refactor surrounding component logic beyond the key/map-id read.

## Boundaries

You do not edit any PHP (skt-2-1 owns the emit). You do not run the browser check — the evaluator does (it owns the authoritative rebuild). You do not write progress entries, update task status, or `git commit` (the orchestrator commits; your file writes stage the changes). You do not spawn sub-agents.

## Process reflection

After implementation, write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only). Under `predecessor_reads`, record that you read skt-2-1's generator-result handoff and what the confirmed key names were.

## Output format

Return a summary per `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — CmsData/CmsContextValue extension; WordPressProvider populate; the three consumer rewires; the strings update; test adaptations.
2. **Files changed** — absolute paths.
3. **Predecessor confirmation** — the exact `googleMapsKey`/`googleMapsMapId` names you read from skt-2-1's handoff, and any divergence from the task-creation expectation.
4. **Deviations** — any departure (e.g., skt-2-1 emitted a different shape); "none" if the refactor matched expectations.
5. **Lessons applied** — `bundle-rebuild-precondition-for-typescript-regressions` and `mock-referential-stability`, each with a one-line description of how it applied.
6. **`rg -n 'VITE_GOOGLE_MAPS' src/` result** — paste it; it must be empty (the completeness check).
