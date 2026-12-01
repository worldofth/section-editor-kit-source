## Contemplative Pause - 2026-03-06

After completing tasks ur-1-1 through ur-2-2 (5 tasks, spanning Phase 1 and most of Phase 2), here are patterns and insights that emerged.

### The String Abstraction Was Both a Gift and a Veil

The most striking pattern across these five tasks is how the JSON-string storage model simultaneously enabled rapid compound field development in earlier specs and obscured fundamental type system gaps. When everything is a string, the data layer doesn't need to know or care about the shape of what it transports. This was documented as a lesson ("JSON-Stringified Storage Makes Compound Fields Transparent to Infrastructure") and it was genuinely true. But now that we're unwrapping that abstraction, we're discovering the assumptions that hid behind it.

The `CompoundValue` type was defined as `Record<string, unknown>` — objects only. It took BlockPaddingField's array-of-entries shape to reveal that compound values can be arrays too. This was the only retry in the first five tasks, and it's telling: the type system had never been asked to distinguish between compound value shapes because they were all just strings before. The fix (widening to `Record<string, unknown> | Record<string, unknown>[]`) is correct, but it raises a question: is there a third shape we haven't considered? The current compound fields are either single objects (link, image, file, address, map, location) or arrays (block-padding, gallery, repeater). If that binary holds, the union is complete. But null — introduced in ur-2-2 as the "remove" signal for media fields — is technically a third value shape that the data layer will need to handle gracefully.

### The Conversion Pattern Is Mechanical and That's Good

Tasks ur-2-1 and ur-2-2 established and then confirmed a clean, repeatable pattern: replace `parseXxx(value: string)` with `toXxx(value: unknown)` using type guards, replace `JSON.stringify` on output with direct object emission, change props from `TextFieldProps` to `CompoundFieldProps`, update test assertions. The fact that ur-2-2 completed on the first attempt with zero deviations — after ur-2-1 needed a retry to sort out the type system — validates that the first task absorbed the uncertainty and subsequent tasks are execution.

This is the ideal pattern for phased refactoring: the first task in a group is exploratory and may need iteration, while follow-on tasks are mechanical application of what was learned. ur-2-3 (the final Phase 2 task) should follow the same trajectory, though AddressField, MapField, and LocationField have Google Maps dependencies that might introduce wrinkles in testing.

### The internalChange Ref Pattern Survived Unchanged

Every compound field uses the same `internalChange.current = true` / check-and-reset pattern to distinguish programmatic state syncs from user-initiated changes. This pattern survived the string-to-object migration without modification, which confirms it's storage-format agnostic. This is reassuring for Phase 4 (Patch Infrastructure) when Immer's `produceWithPatches` will need to intercept these same state transitions. The ref pattern cleanly marks the boundary between "user changed something" (should generate a patch) and "external data arrived" (should not generate a patch).

### What Assumptions Are We Operating From?

We're assuming that the PHP rendering layer won't need to change for object-vs-string compound values because PHP's `json_decode` is called on the serialized form meta value anyway. Phase 3 (PHP Template Updates) is specifically about validating this, but the assumption was implicitly tested in ur-1-3 through inspection rather than automated PHP tests. If the serialization format changes in a way PHP doesn't expect, we'll find out in Phase 3 rather than here.

We're also assuming that `null` as a remove signal is compatible with the existing reconciliation engine. The reconciler's `isEmptyValue` check treats null as empty, which is correct, but we should verify that the HiddenInput serialization handles null-valued compound fields. This is a Phase 3 concern but worth flagging.

### What Tensions Exist?

The `LAZY_FIELD_COMPONENTS` registry being typed as `ComponentType<any>` is a pragmatic concession that trades type safety for flexibility. Every compound field now has `CompoundFieldProps` (= `BaseFieldProps`), but the registry also holds text-field components with `TextFieldProps`. The `any` keeps TypeScript happy but means the registry can't catch prop mismatches at compile time. This is acceptable for now — the real type safety lives in each component's own prop definition — but it's worth noting as a small erosion of the type system's guarantees. If we ever need to add runtime prop validation (e.g., for a plugin system), this gap would need closing.

### The Test Count Is Stable

1092 tests have held steady across tasks ur-1-3 through ur-2-2. The Phase 1 tasks added 8 tests (1084 to 1092), and the Phase 2 conversions have been test-count-neutral — updating assertions rather than adding new ones. This is expected for a refactor: the behavior doesn't change, just the data format. Phase 4 (Patch Infrastructure) will be the next significant test growth point.

### What Wants to Shift?

Nothing needs to change in the plan. The remaining work — ur-2-3 (final compound fields), Phase 3 (PHP templates), Phase 4 (Immer patches), Phase 5 (undo/redo operations), Phase 6 (UI), Phase 7 (integration) — follows a natural progression from data model to infrastructure to user-facing features. The compound field refactor is going smoothly and should complete in one more task.

One thing to watch: ur-2-3 has `requires_human_review: true` because it marks Phase 2 completion. The review should specifically validate that the `null` removal signal, the widened `CompoundValue` union, and the `ComponentType<any>` registry type are all acceptable architectural choices before proceeding to PHP template work.

---
