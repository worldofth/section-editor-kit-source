# Process Reflection — wpi-6-6 Generator

## What Went Well

**5-touchpoint checklist discipline was effective.** Following the prompt's explicit checklist prevented the common regression of adding a new field type to the `FieldType` union but forgetting one of the rendering integration points. Running the `rg` sweep commands at the end caught nothing missing.

**Predecessor code reads at runtime.** Reading `FieldRenderer.tsx`, `GlobalSectionField.tsx`, `MenuField.tsx`, and `MenuField.test.tsx` at runtime (not just the prompt's static line references) gave accurate context. The line numbers in the prompt were correct for this iteration, but reading the files directly is cheaper than verifying each line number.

**The `vite.config.ts` define-block gap was caught before test failure.** Having run `npx vitest run` with the full suite exposed the `ReferenceError: __FEATURE_FIELD_SHORTCODE__ is not defined` failure across 14 test files immediately. This is the `test-failures-never-out-of-scope` lesson working as designed — fixing it in scope rather than noting it as "baseline" or deferring it.

## What Could Be Smoother

**The `vite.config.ts` define block omission was avoidable.** The prompt described adding the constant to `feature-flags.d.ts` and the `LAZY_FIELD_COMPONENTS` guard — but the pattern that dev/Vitest environments also need a `define` entry was not explicitly called out. This is a recurring 3-step pattern for every new feature flag: (1) `vite-plugins/feature-flags.d.ts`, (2) `vite.config.ts` define block, (3) build profile YAML. The prompt mentioned step 1 and the build profiles have step 3 already (wpi-6-1 added `wordpress-shortcodes` to both profiles). Step 2 is the easy-to-miss middle step. A future prompt should explicitly list all three as a "3-location" lesson rather than the current "2-place" framing.

**The `fireEvent.change` vs `userEvent.type` distinction for content-update tests.** The prompt's scenario 6 description ("type 'inner'") implies `userEvent.type`, but in a unit test with an externally-uncontrolled value prop, `type` fires one `onChange` per character. This is a predictable trap for any React field component test where the value prop doesn't update between keystrokes. The workaround (`fireEvent.change`) is clean, but the scenario description could say "set the textarea content to 'inner'" rather than "type 'inner'" to avoid the ambiguity.

## No Architectural Surprises

The compound-field routing through `COMPOUND_FIELD_TYPES` → `LAZY_FIELD_COMPONENTS` worked exactly as described. The `Select` primitive's internal portal-container handling (`usePortalContainer()` inside `SelectContent`) meant no `PortalContainerProvider` wrapper was needed at the field level — one less wrapper compared to what the prompt warned might be required.
