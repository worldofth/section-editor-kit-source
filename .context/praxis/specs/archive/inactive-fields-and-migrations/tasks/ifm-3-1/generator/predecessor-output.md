# Predecessor Output — ifm-1-1, ifm-1-2, ifm-1-3, ifm-2-1

This file captures the **actual** output of the predecessor tasks — the API
surface the migration runner will consume. Read this before making changes.
Do not assume the spec's prose or the project plan's prose matches reality.

All paths are absolute from the repo root.

---

## ifm-1-1 — `MigrationRule` type + handle pattern constraint

**Files produced:**

- `/data/projects/wp-component-editor/src/types/index.ts` — added `MigrationRule`
  discriminated union and `migrations?: MigrationRule[]` field on both
  `SectionConfig` and `PostTypeConfig`.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/schemas/component.schema.json` — regenerated with handle-pattern constraint + migrations.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json` — regenerated with handle-pattern constraint + migrations.

**API surface — `MigrationRule`** (`src/types/index.ts:1105-1107`):

```typescript
export type MigrationRule =
  | { from: string; to: string }
  | { from: string; delete: true }
```

Constraints:

- `from` — dotted-path string. Segments must match handle pattern
  `^[a-zA-Z_][a-zA-Z0-9_-]*$`. The runner does NOT re-validate this — the
  handle-pattern constraint is enforced upstream at config-load time.
- `to` — dotted-path string. Mutually exclusive with `delete` (enforced by JSON
  schema `oneOf`). Must resolve to a non-array primitive or tabs branch in the
  target config. The runner DOES validate this at runtime (see FR-5 in spec.md).
- `delete` — literal `true` when present.

**Discrimination at runtime:** TypeScript narrows on `'to' in rule` or `'delete'
in rule`. Both forms work; prefer `'to' in rule` for the move branch since it
reads naturally.

**Deviations from plan for ifm-1-1:** None.

---

## ifm-1-2 — Path ↔ dotted-string utility (TS + PHP)

**Files produced:**

- `/data/projects/wp-component-editor/src/lib/migrations/path.ts` — TS
  implementation: `pathToDotted(path: Path): string`, `dottedToPath(s: string): Path`.
- `/data/projects/wp-component-editor/src/lib/migrations/path.test.ts` — 11
  Vitest tests covering: single-segment string/number, multi-segment, mixed,
  underscore handles, hyphen handles, empty input, leading/trailing-dot throws.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php` — PHP mirror.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/unit/Migrations/PathTest.php` — 16 PHPUnit tests.

**API surface — TS** (canonical for this task; PHP is reference only):

```typescript
// Path is (string | number)[] — string segments are handles, numeric segments
// are array indices.
export type Path = (string | number)[]  // src/types/index.ts:1455

// Empty path → empty string. Numbers are serialised as their string form.
// Throws if path is null/undefined (caller error). Never throws for empty.
export function pathToDotted(path: Path): string

// Empty string → empty path. Segments matching /^(0|[1-9]\d*)$/ are coerced
// to numbers; all others remain strings.
// THROWS on leading or trailing dot — caller must guard against malformed
// inputs (e.g., rule.from = "" is valid → returns []; rule.from = "."
// throws; rule.from = "a." throws).
export function dottedToPath(s: string): Path
```

**Import convention** — `Path` must be imported as a type, per ifm-1-2's
iteration-2 fix for verbatim-module-syntax tsconfig flag:

```typescript
import type { Path } from '@/types'
```

Quoted from ifm-1-2 generator-result iteration-2 deviation:

> Changed `import { Path }` to `import type { Path }` in path.ts to satisfy
> the `verbatimModuleSyntax` tsconfig flag. No logic altered.

Apply the same import style for any new file in `src/lib/migrations/` that
references the `Path` type.

**Number-detection regex** — `/^(0|[1-9]\d*)$/` — accepts `0`, `1`, `10`, `123`;
rejects `01`, `-1`, `1.5`, ` 1`. The runner does not need to re-validate this;
`dottedToPath` handles it. Mentioned here so the runner author knows that
`dottedToPath("a.0.b")` returns `["a", 0, "b"]` (numeric `0` for array index).

**Deviations from plan for ifm-1-2:**

> Iteration 2 fixed a single TypeScript import: changed `import { Path }` to
> `import type { Path }` to satisfy `verbatimModuleSyntax` tsconfig flag.
> No logic altered.

---

## ifm-1-3 — Top-level lostValues persistence

**Files produced/modified:** Listed for context only. The migrate-runner does
NOT modify any of these — wiring into the call chain is ifm-3-2's job.

- `/data/projects/wp-component-editor/src/main.tsx` — added wrapper-shape
  detection + `parsedLostValues` + merge of persisted + newly-reconciled
  lostValues.
- `/data/projects/wp-component-editor/src/App.tsx` — added `initialLostValues`
  prop on `AppProps`.
- `/data/projects/wp-component-editor/src/contexts/EditorStateContext.tsx` —
  added `lostValues` state slot + `setLostValues` setter.
- `/data/projects/wp-component-editor/src/components/HiddenInput.tsx` —
  reads `lostValues` from context; serialises wrapper shape when non-empty.

**API surface relevant to the runner** — `reconcileValues`' return shape
(`src/lib/sectionsDataLayer.ts:159-166`):

```typescript
export function reconcileValues(
  initialValues: Record<string, Field>,
  fieldConfigs: SectionConfigField[],
  preserveLostValues: boolean,
  sectionLists: SectionLists = {}
): { values: Record<string, Field>; lostValues: Record<string, Field> }
```

**The runner's return shape MUST mirror this contract** — `{ values, lostValues
}` — so `main.tsx`'s wiring (ifm-3-2) can destructure the same shape from both
calls.

**Deviations from plan for ifm-1-3:**

> The `App.tsx` 4th-file edit was not in the original 3-file plan
> (main.tsx, EditorStateContext.tsx, HiddenInput.tsx). The bridge prop
> `initialLostValues` required threading through App.tsx → EditorStateProvider,
> not directly main.tsx → EditorStateProvider as the plan implied. Pure
> pass-through; mirrors the existing `initialValues` pattern.

This deviation is informational — it does not affect ifm-3-1, which works
purely with the data-layer reconcileValues return shape. It matters for
ifm-3-2 (wiring) and is repeated in that task's predecessor-output.

---

## ifm-2-1 — InactiveFieldsPanel + EditorStateContext mutations

**Files produced/modified:** Listed for context only. The migrate-runner does
NOT call any of these — pure function only.

**API surface — EditorStateContext mutations** (relevant for ifm-3-2 only,
quoted here so the runner author knows the editor-side mutation surface
exists but stays clear of it):

- `setLostValues(lostValues: Record<string, Field>): void` — replaces the
  top-level `lostValues` slot wholesale. Plain `useState` setter; does NOT
  flow through patch / history pipeline. Use for recovery surfaces only.
- `removeSectionLostValue(basePath: Path, key: string): void` — removes a
  single orphaned field from a per-section lostValues. Uses
  `produceWithPatches`; flows through patch / history pipeline (undo/redo
  observes it).

**The runner does NOT call either of these.** The runner is a pure function
operating on plain `Record<string, Field>` data. The runner's caller (ifm-3-2
wires it into `main.tsx` pre-mount) feeds the post-migrate `lostValues` into
`initialLostValues` once, then leaves the buffer drain to a separate React
effect.

**Deviations from plan for ifm-2-1:** Four total; only one is informative for
ifm-3-1. Quoted from ifm-2-1's `tasks/index.yaml` entry:

> Scope expansion — new removeSectionLostValue context method +
> removeSectionLostValueWithPatches data-layer recipe. Required by
> data-layer-context-flow (weight 5): per-section delete must flow through
> patch/history pipeline so undo/redo observes it.

The runner author does NOT need to engage with this. It is mentioned so a
reviewer of the runner's tests does not accidentally try to drive a delete
through the context method during a runner unit test — the runner is
upstream of the context layer entirely.

---

## Summary for ifm-3-1

Three things the runner author cares about:

1. **`MigrationRule` shape** is `{from, to}` or `{from, delete: true}`.
   Discriminate on `'to' in rule`.
2. **`dottedToPath` and `pathToDotted`** are pure, throw on leading/trailing
   dots, coerce numeric-looking segments to actual numbers. Import the `Path`
   type as `import type { Path }`.
3. **Return shape** is `{ values, lostValues }` — byte-aligned with
   `reconcileValues`. The runner is plain TS, no React, no side effects
   except the explicit module-level failures buffer append.
