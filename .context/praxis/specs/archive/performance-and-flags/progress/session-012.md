## Session 12 - 2026-03-02T18:10:00Z DEVIATION SESSION

### Task: pf-3-3 - Wire feature flags into the lazy field registry
**Status**: passed
**Complexity**: 30min

### What was done

The static `LAZY_FIELD_COMPONENTS` object literal in `src/components/fields/FieldRenderer.tsx` was converted into a mutable `Record` that is conditionally populated at module scope. Each of the 16 lazy field entries is now wrapped in an `if (__FEATURE_FIELD_X__)` guard, where the constant is a compile-time boolean injected by Vite's `define` mechanism. When a flag evaluates to `false`, Vite and Rollup recognize the dead branch and tree-shake it entirely, including the dynamic `import()` call, so the corresponding chunk is never generated in the build output.

A new `ALL_KNOWN_FIELD_TYPES` set was added to provide better error UX. This set enumerates every field type the system knows about, including eager fields, currently implemented lazy fields, and future lazy fields not yet built (combobox, transfer-list, slider, toggle-group, multi-select). When `FieldRenderer` encounters a type that is not in the eager or lazy maps, it checks `ALL_KNOWN_FIELD_TYPES` to distinguish between a truly unknown field type (shown as a red destructive error) and a known type that was excluded from the current build by feature flags (shown as an amber warning with the message "not available in this build").

A top-level `define` block was added to `vite.config.ts` that defaults all 29 feature flag constants (8 group-level and 21 field-level) to `'true'`. This ensures the dev server, test runner, and default builds continue to work correctly without the feature-flags Vite plugin being wired in yet (that connection happens in pf-3-4). The plugin, once active, will override these defaults based on the selected build profile.

Finally, `vite-plugins/feature-flags.d.ts` was added to the `include` array in `tsconfig.app.json` so that TypeScript recognizes the ambient `__FEATURE_FIELD_*__` and `__FEATURE_GROUP_*__` global constant declarations in application code.

### Deviations from Plan

**Expected approach:**
The task definition called for modifying `FieldRenderer.tsx` to use conditional guards and adding a fallback message for flagged-out types. It did not mention changes to `tsconfig.app.json` or `vite.config.ts`.

**Reality required:**
Two additional files needed changes. The `vite.config.ts` needed a top-level `define` section so that the flag constants resolve to actual values during dev/test/build, since the feature-flags Vite plugin (pf-3-4) is not wired in yet. The `tsconfig.app.json` needed `vite-plugins/feature-flags.d.ts` in its `include` array so TypeScript could resolve the global constant types.

**Why the deviation:**
Without the `define` defaults in `vite.config.ts`, every `if (__FEATURE_FIELD_X__)` guard would fail with a ReferenceError at runtime because nothing would replace the constants. Without the `tsconfig.app.json` change, the type-check validation would fail because TypeScript would not know about the ambient global declarations created in pf-3-2.

**What assumption was wrong:**
The task assumed the type declarations from pf-3-2 would be automatically visible and that flag constants would resolve without explicit defaults. In practice, `tsconfig.app.json` only included `src/` files, not the `vite-plugins/` directory, and Vite's `define` config needed explicit entries for constants not yet handled by the plugin.

**What this teaches us:**
When feature flag constants are referenced in application code, both the type system and the build tool need to know about them independently. The TypeScript compiler needs the declaration files in scope, and Vite needs `define` entries to replace the constants at compile time. These are separate concerns that must be addressed together.

**Impact on remaining tasks:**
No impact on remaining tasks. The `define` defaults in `vite.config.ts` are exactly what pf-3-4 will override when it wires the plugin into the build pipeline. The `tsconfig.app.json` change is a one-time setup that won't need revisiting.

### Decisions Made

The coding agent chose to use a mutable record with imperative `if` blocks rather than a builder pattern or functional filtering approach. This was the right call because Vite's dead-code elimination works on static analysis of `if` statements with compile-time constants. A functional approach like `Object.fromEntries(entries.filter(...))` would defeat tree-shaking since the filter predicate would be opaque to the bundler.

The `ALL_KNOWN_FIELD_TYPES` set includes future field types (combobox, transfer-list, slider, toggle-group, multi-select) that are declared but not yet implemented. This forward-looking design means those types will show the amber "not available" message rather than the red "unknown type" error when they appear in configs before implementation is complete.

### Validations
- Type-check: PASS
- Tests: PASS (1081 tests across 75 files)
- Build: PASS (23 chunks, non-fatal size warning on main bundle at 599 kB)

### Learnings

The pattern of wrapping each lazy import in an `if (FLAG)` guard is verbose but effective for tree-shaking. Each field type gets its own flag constant, which gives maximum granularity at the cost of a longer module-scope initialization block. This is a reasonable trade-off since the list of field types is stable and the verbosity makes the relationship between flags and chunks explicit.

The two-tier error handling (amber for known-but-excluded vs red for truly unknown) is a nice UX pattern for distribution tiers. Users of a "free" build will see a clear message that the field exists but is not included, rather than a confusing error suggesting the field type is invalid.

### Next action

Task pf-3-4 will wire the feature-flags Vite plugin into the build pipeline so that profile-specific builds override the defaults established here.
