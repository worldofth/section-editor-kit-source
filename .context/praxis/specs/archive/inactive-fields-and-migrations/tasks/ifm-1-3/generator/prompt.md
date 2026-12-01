# Generator — ifm-1-3: Top-level lostValues persistence (fields-based config)

You are a generator closing the top-level `lostValues` persistence gap for fields-based content types. Working directory: `/data/projects/wp-component-editor/`.

## What you are building

`reconcileValues()` already returns `{ values, lostValues }` (its signature lives at `src/lib/sectionsDataLayer.ts` lines 158–165). For per-section data, the editor preserves and persists `lostValues` through `Section.lostValues` (see `HiddenInput.tsx` lines 108–134 — `countLostValuesInSections` recurses through per-section storage). But for **fields-based content types** (where the top-level data shape is `Record<string, Field>` rather than `Section[]`), the editor calls `reconcileValues()` at `src/main.tsx` and destructures only `values`, discarding `lostValues`. This task closes that gap.

Three coordinated edits, threaded end-to-end so the data layer preserves top-level `lostValues` at load, in provider state, and in the serialised hidden input.

### 1. `src/main.tsx` — stop discarding top-level lostValues

Around line 118 (the briefing quotes lines 114–120). Today:

```typescript
const { values: initialValues } = reconcileValues(parsedValues, config.fields, true, enrichedSectionLists)
```

This needs to destructure both `values` and `lostValues` (under different names if needed to avoid shadowing — `initialValues` and `initialLostValues` is the natural pairing), and pass both into the `EditorStateProvider` initial state on the next line.

### 2. `src/contexts/EditorStateContext.tsx` — extend provider state shape

Current state shape (lines 51–85) carries only `values: ValuesRecord` at the top level. Extend it:

- Add `lostValues: Record<string, Field>` (or whatever shape matches the reconciler return) as a sibling of `values` in the `EditorStateContextValue` interface.
- Add it to the provider's internal state, initial-state plumbing, and to whatever update path covers top-level lostValues changes.
- **Critically** — preserve the existing data-layer-context-flow discipline: every mutation entry point that could affect top-level lostValues must thread the value through. For this task, the only mutation path that matters is delete (the user's delete action against an inactive-fields entry, which lands in Phase 2 — but the provider must already support setting/clearing/updating top-level `lostValues`). Add a setter that mirrors the per-section pattern; do not invent new naming conventions.

### 3. `src/components/HiddenInput.tsx` — extend serialiser

The serialiser writes `JSON.stringify(values)` to the hidden input (line 155). Extend so the serialised JSON now includes top-level `lostValues` for fields-based root. The persistence contract on the PHP receiving side (`PostMeta.php` or wherever `_wce_data` is decoded) already handles `lostValues` per-section — confirm by reading the relevant PHP entry point before writing, but the expectation is that adding a top-level `lostValues` key to the JSON payload will Just Work because the consumer is shape-permissive (the JSON is stored verbatim, read verbatim on next load, and re-fed to `reconcileValues`).

**Concrete shape contract.** The current payload is the `values` record alone: `JSON.stringify(values)`. After this change, the payload must be a wrapper object with `values` and `lostValues` as sibling keys at the top level — i.e., shaped like the reconciler's return tuple:

```json
{
  "values": { …current values… },
  "lostValues": { …top-level orphans… }
}
```

The `lostValues` key is OMITTED (not serialised as `null` or `{}`) when there are no top-level orphans, so existing posts whose payload is still the old `values`-only shape continue to parse cleanly under the new reader. The PHP receiving side stores the verbatim JSON; on next load, the editor reads the payload, detects the new shape (`lostValues` key present), and feeds both halves into `reconcileValues` to re-thread the orphans into provider state.

If the old `values`-only shape would conflict with the new wrapper shape (for instance, the PHP side passes the payload through a shape-validator that rejects unknown top-level keys), surface that as a Deviation — the prompt's assumption is shape-permissiveness, and a validator on the PHP side is the canonical reason to revisit.

**Do not break the per-section path.** The `countLostValuesInSections` recursion (lines 113–134) handles per-section storage; that codepath must remain intact. The new top-level lostValues is a sibling of `values`, not a replacement.

### 4. Tests

Extend `src/lib/sectionsDataLayer.test.ts` (the existing `describe('orphaned values (lostValues)', ...)` block at line 3120) with a regression test that pins the top-level round-trip:

- Given a fields-based config and `initialValues` containing both known fields and orphans,
- After `reconcileValues(initial, fieldConfigs, true)`, both `values` and `lostValues` are populated,
- (Implied) the persistence round-trip preserves top-level `lostValues` after a save → reload cycle.

The existing test at lines 3120–3138 already asserts the reconciler produces `lostValues` correctly. The new test asserts the **persistence** round-trip — load → reconcile → state → serialise → reload → reconcile = orphans intact. You may need a focused unit test in `src/components/HiddenInput.test.tsx` for the serialiser-level assertion; create the test file or extend if it exists.

### 5. Extend the existing Vitest-level provider integration

If `src/contexts/EditorStateContext.test.tsx` exists, extend it with one assertion: a fields-based provider initialised with `{ values, lostValues }` exposes both via context, and a mock save → reload round-trip preserves `lostValues`. If the test file doesn't exist, skip — provider-level Vitest coverage isn't standard for this codebase; the data-layer + serialiser tests are sufficient.

## Predecessor output (ifm-1-1)

ifm-1-1 added `MigrationRule` and `migrations?: MigrationRule[]` to both `SectionConfig` and the post-type config interface, regenerated the JSON schemas, and added the `^[a-zA-Z_][a-zA-Z0-9_-]*$` handle-pattern constraint. None of these changes structurally affect ifm-1-3's data flow — your work is at the values/lostValues layer, not the config-shape layer. But before editing:

- Read `tasks/ifm-1-1/handoffs/generator-result-*.md` (latest iteration) — confirm `Path` and the `ValuesRecord` / `Field` types are still at the same locations the briefing referenced (briefing was task-creation-time; ifm-1-1 may have shifted lines).
- Re-anchor edits in `main.tsx`, `EditorStateContext.tsx`, and `HiddenInput.tsx` by **structural marker** (function name, variable name, code shape) rather than by line number. The briefing's line numbers were captured before ifm-1-1's type edits landed.

This is the `handoff-runtime-read` lesson in action — it's not in your prescribed lessons list but applies universally.

## Lessons to apply

One lesson is prescribed: **`data-layer-context-flow`** (weight 5).

This task is the lesson's canonical use case. The invariant is: *context must flow through the data layer, at every entry point, in the real shape React emits.* Three entry points need to thread top-level `lostValues` through:

1. **Load-time reconciliation** (`main.tsx`) — the reconciler returns `{ values, lostValues }`; stop discarding the second value.
2. **Provider state** (`EditorStateContext.tsx`) — the provider's state shape must extend to carry top-level `lostValues` as a sibling of `values`; every mutation entry point (including the delete path Phase 2 will introduce) must observe it.
3. **Serialiser** (`HiddenInput.tsx`) — the hidden-input JSON payload must include top-level `lostValues` so the save → reload round-trip preserves it.

Missing any one entry point produces silent data loss that **unit tests will not catch** — the lesson is explicit about this. The Vitest-level round-trip test in step 4 above is the regression net; without it, the gap looks closed under unit testing but reopens under real browser save → reload cycles. Phase 2's browser test (ifm-2-1) will be the end-to-end canary; for Phase 1, the Vitest-level pin is your safety net.

Do not bypass the data layer by reaching into provider state directly from a component. The mutation path goes through the provider's setter; the setter threads the value into the state shape; the serialiser reads from state. Adding a `setLostValues`-style setter that mirrors the existing `setValues` pattern is the canonical shape — invent nothing new.

## Order of operations

1. Read `tasks/ifm-1-1/handoffs/generator-result-*.md` (latest iteration). Re-anchor file locations.
2. Read `src/lib/sectionsDataLayer.ts` lines 158–170 to confirm `reconcileValues`'s current return shape.
3. Read `src/main.tsx` around lines 100–140 (re-anchor by structural marker — find the `reconcileValues(` call).
4. Read `src/contexts/EditorStateContext.tsx` (the full provider state shape — lines ~51 onward — and the `useState`/`useReducer` plumbing wherever the initial state is constructed).
5. Read `src/components/HiddenInput.tsx` end-to-end (it's small) — particularly the `currentJson` construction at ~line 155 and the lostValues counting at ~lines 108–134.
6. Read the relevant PHP read path — `site/web/app/plugins/wp-component-editor/includes/PostMeta.php` (or grep for `_wce_data`) — to confirm top-level `lostValues` in the JSON payload won't be rejected on save. This is a read-only sanity check, not an edit.
7. Implement the three edits in sequence: `EditorStateContext.tsx` (state shape) → `main.tsx` (pass lostValues into initial state) → `HiddenInput.tsx` (include in serialised JSON).
8. Extend `src/lib/sectionsDataLayer.test.ts` with the top-level round-trip regression test. Extend `HiddenInput.test.tsx` with a serialiser-level assertion (create if absent).
9. Run `npm run type-check && npm run lint && npm run test` locally to verify all three green before handing off.

## Boundaries

- **Do not** introduce a Phase 2 `InactiveFieldsPanel` component. The UI layer is explicitly out of scope for Phase 1.
- **Do not** introduce a delete action callable from a component. The provider setter exists for Phase 2 to consume; do not surface it via a button or any user-facing path in this task.
- **Do not** edit the per-section lostValues recursion (`countLostValuesInSections` at HiddenInput.tsx lines 113–134) unless required to coexist with the new top-level handling. If you do touch it, surface as a Coordination note in your handoff.
- **Do not** modify `reconcileValues`'s signature or behaviour. It already returns `{ values, lostValues }`; this task uses that return, doesn't change it.

## Output format

Write your generator-result handoff at `handoffs/generator-result-1.md` following `.context/praxis/templates/handoff/generator-result.md`:

- **What was implemented** — the three-edit data-layer-context-flow application, with one or two sentences per entry point on what threading was added.
- **Files changed** — `src/main.tsx`, `src/contexts/EditorStateContext.tsx`, `src/components/HiddenInput.tsx`, `src/lib/sectionsDataLayer.test.ts`, and possibly `src/components/HiddenInput.test.tsx` (new or extended).
- **Deviations** — say "None" if you followed the plan exactly. Surface any per-section path you had to touch as a coordination note.
- **Lessons applied** — for `data-layer-context-flow`, name each of the three entry points you threaded and quote one decision per entry point. Generic "I followed the lesson" is not enough; the lesson's weight-5 standing demands specific evidence.

Write a process reflection to `handoffs/process-reflection-generator.md` after the handoff.

You do not run validation gates beyond the local sanity checks named in step 9. You do not commit. Working directory: `/data/projects/wp-component-editor/`.
