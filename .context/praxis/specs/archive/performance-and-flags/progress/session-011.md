## Session 11 - 2026-03-02T17:45:00Z

### Task: pf-3-2 - Create Vite plugin to read flag config and inject compile-time constants
**Status**: passed
**Complexity**: 1hr

### What was done

Introduced the `vite-plugins/` directory containing the `featureFlagsPlugin` Vite plugin and its supporting files. The plugin factory in `vite-plugins/feature-flags.ts` reads a YAML build profile (from an explicit path, the `WCE_BUILD_PROFILE` environment variable, or defaulting to `build-profiles/premium.yaml`) and produces a set of `define` constants that Vite replaces at compile time. It emits 8 group-level constants (`__FEATURE_GROUP_CORE_FIELDS__` through `__FEATURE_GROUP_ADVANCED_UI__`) and 21 field-level constants for every lazy field (eager fields like the 15 core fields, `children`, and `tabs` are excluded since they are always bundled).

The canonical `FIELD_GROUPS` mapping lives inside the plugin and encodes which fields belong to which groups. Resolution logic supports per-field overrides in the YAML profile taking precedence over the group default, and multi-group fields such as `address`, `map`, and `location` (which belong to both `compound-fields` and `google-maps`) require ALL parent groups to be enabled. All define values are wrapped in `JSON.stringify` as required by Vite's define mechanism.

A TypeScript ambient declaration file at `vite-plugins/feature-flags.d.ts` declares all 29 compile-time constants so application code can reference them without type errors. The `tsconfig.node.json` include array was extended with `vite-plugins/**/*.ts` so these files participate in the Node-side type checking.

Six test cases in `vite-plugins/feature-flags.test.ts` exercise the plugin against the real `build-profiles/premium.yaml` and `build-profiles/free.yaml` files created in pf-3-1: premium profile with everything enabled, free profile with correct disabled groups and fields, per-field wysiwyg override in the free profile, multi-group AND semantics for address/map/location, missing YAML error handling, and the empty-fields-object edge case.

### Decisions Made

The plugin uses an internal `FIELD_GROUPS` mapping rather than reading group membership from the YAML profile. This makes the plugin the single source of truth for which fields belong to which groups, ensuring consistency between the build and the runtime field registry.

Eager fields are excluded from field-level constants entirely rather than emitting them as always-true. This avoids dead code in the output and makes it clear that core fields and the two eager layout fields cannot be feature-gated.

Multi-group fields use AND semantics (all groups must be enabled) rather than OR. This is the conservative choice: if any group a field belongs to is disabled, the field should be excluded.

### Validations

- Type-check: PASS
- Tests: PASS (1081 tests across 75 files, 6 new tests from the plugin)

### Issues encountered and fixed

None. The implementation was straightforward and passed validation on the first attempt.

### Learnings

The Vite plugin `config()` hook returns a partial `UserConfig` that gets merged with the main config, which is the idiomatic way to inject define constants from a plugin rather than mutating config directly. The `getDefine` test helper calls the config hook directly as a function, demonstrating that Vite plugins are testable in isolation without needing a full Vite build context.

### Next action

The next task in phase 3 should wire the `featureFlagsPlugin` into `vite.config.ts` or integrate the compile-time constants into the field registry so that disabled fields are tree-shaken from the build output.

---
