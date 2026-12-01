# Task Creation Result — wpi-6-1

## Task Overview

- **ID**: wpi-6-1
- **Title**: Add SHORTCODE_FIELD feature flag (build profiles + Vite feature-flags plugin)
- **Phase**: 6 (Premium shortcode field)
- **Complexity**: 1hr
- **Dependencies**: none
- **Validations**: `[type-check, lint, build:free, build:premium]`

This task introduces the `__FEATURE_FIELD_SHORTCODE__` compile-time constant via three coordinated config-file edits. It is pure flag-plumbing — no source code consumer of the flag exists until wpi-6-3. Phase 6 begins here because the flag must be in place before the field-component lazy-registry entry can reference it.

## Template Catalogue Patterns Referenced

- **Generator**: `templates/generator/general.md` (advisory_template, kept). The deliverable is three small config-file edits where inlining literal `old_string` / `new_string` in the prompt is simpler than reaching for `generator/config-file-edit.md`. Per the selection guidance in `general.md`: "Pick `generator/general.md` when the config-file edit is one-off and inlining the literal shapes in the prompt is simpler than reaching for the variant."
- **Evaluator**: `templates/evaluator/prompt.md` (standard). Phase 2 (browser) section removed entirely. Phase 1 mechanical checks tuned to the four-check validations array; a manifest-inspection block (Phase 2 in this adapted prompt) substitutes for the absent Vitest coverage on `vite-plugins/feature-flags.ts`.
- **Documentation**: `templates/documentation/standard.md`. The deliverable is well-specified with no architectural latitude; the deviation variant is not needed.

## Validations Rationale

| Validation | Included | Why |
|---|---|---|
| `type-check` | ✅ | The `FIELD_GROUPS` extension touches a TypeScript file; confirms the Vite plugin's TS surface still compiles. |
| `lint` | ✅ | Style conventions on the edited TS + YAML files. |
| `test` | ❌ | No Vitest suite exercises `vite-plugins/feature-flags.ts`; adding one is out of scope. The Phase 2 dist-manifest inspection substitutes. |
| `php-test` | ❌ | No PHP changes. |
| `build:free` | ✅ | Confirms the free profile resolves cleanly through the entire vite pipeline AND `dist/feature-flags.json` carries `groups.wordpress-shortcodes: false`, `fields.shortcode: false`. |
| `build:premium` | ✅ | Same for the premium profile, asserting the inverse manifest values. |
| `browser` | ❌ | Pure build-time config change with no visible runtime surface (no consumer of the flag yet). Browser testing for the shortcode field comes in wpi-6-3. |

All four validation commands confirmed present in `.context/praxis/config/commands.json`.

## Prompt Design Choices

### Generator prompt is optimised for…

1. **Sequencing safety.** The Vite feature-flags plugin enforces a `knownGroups` set at config-load time (vite-plugins/feature-flags.ts:117-124). Adding `wordpress-shortcodes` to a build profile WITHOUT first extending `FIELD_GROUPS` throws a runtime Error at the next build step. The prompt explicitly orders the edits: vite-plugins/feature-flags.ts FIRST, then the two YAMLs. This sequencing instruction is load-bearing.

2. **Boundary clarity.** The prompt explicitly defers four things to wpi-6-3: the `feature-flags.d.ts` ambient declaration, the FieldRenderer lazy-registry entry, the `ShortcodeField` component, and the `shortcode.yaml` field-type config. Without this explicit deferral, a generator following the universal `feature-flag-constants-live-in-two-places` lesson might pre-empt the `.d.ts` edit, which would orphan-introduce a declaration with no consumer.

3. **Trap prevention — no redundant per-field override.** `free.yaml` already has `wysiwyg: true` in its `fields:` override block (pulling wysiwyg into the free tier despite `wordpress-content: false`). The prompt explicitly names this pattern and instructs the generator NOT to add a redundant `shortcode: false` to free's `fields:` block — group-membership resolution already returns `false` for shortcode in free; the override would muddy the deliberate-override-as-deviation convention.

### Static context staging declined

No static context files. The three edited files are canonical short-stable project files; runtime-read at execution time is strictly safer than a static snapshot per the "Static context declined for canonical project files" pattern in `generator/general.md`. The prompt makes the runtime-read decision explicit.

### Evaluator prompt is optimised for…

1. **Build-then-inspect-manifest pattern.** Beyond standard mechanical checks, the evaluator reads `dist/feature-flags.json` after each profile build and asserts the expected boolean values for `groups.wordpress-shortcodes` and `fields.shortcode`. This is the runtime-readable evidence that the flag plumbing works — substituting for the absent Vitest coverage on the Vite plugin.

2. **Zero-match-expected check on `__FEATURE_FIELD_SHORTCODE__` in premium dist.** Because no source file references the constant yet, the Vite `define` block has nothing to substitute. The evaluator explicitly documents the expected zero-match outcome so the wpi-6-3 evaluator knows the constant lands only when a consumer is added.

3. **Scope-containment check.** The evaluator runs `git status` and confirms only the three intended files are modified. Touched `vite-plugins/feature-flags.d.ts` or any `src/` file is flagged as a Boundaries violation.

## Concerns and Risks

- **The flag has no source-code consumer until wpi-6-3.** The plumbing is invisible until then. The dist-manifest inspection is the only evidence the work landed correctly; without it, the task could ship green while having broken the Vite plugin in some subtle way. The Phase 2 manifest check addresses this.
- **The free-tier YAML `fields:` override mechanic is non-obvious.** A generator unfamiliar with the codebase might add `shortcode: false` to free's `fields:` block by analogy with `wysiwyg: true` (the only existing entry). The prompt explicitly names this trap; the evaluator's qualitative review re-checks.
- **No fallback if the Vite plugin throws.** If the generator gets the sequencing wrong and the build fails, the failure surfaces at `npm run build:free` (Check 3 in the evaluator). The error message names the unknown group, which is sufficient diagnostic signal for a generator retry.

## Manifest Customisations Summary

The manifest at `manifest.yaml` records:
- Base: `templates/base/standard-pipeline.yaml`
- Steps: `generator/general.md`, `evaluator/prompt.md`, `documentation/standard.md`
- 12 customisations capturing template-selection rationale, sequencing discipline, boundary explicitness, the per-field-override trap, the manifest-inspection substitute for Vitest, and the working-directory substitution.
