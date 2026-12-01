# Task Creation Result — wpi-6-5

## Task Overview

- **ID**: wpi-6-5
- **Title**: useRegisteredShortcodes TanStack Query hook + Vitest
- **Phase**: 6
- **Complexity**: 1hr
- **Dependencies**: `[wpi-5-1, wpi-6-2]`
- **Validations**: `[type-check, lint, test]`

Narrow single-purpose task: ship the TanStack Query hook that wpi-6-6's ShortcodeField will consume. Authored before the component so the component's tests can mock a known-good hook contract rather than co-evolving both.

## Template Catalogue Patterns Referenced

- **Generator**: `templates/generator/general.md`. NOT `react-component.md` — there's no React component in this task. The hook is TypeScript-only.
- **Evaluator**: `templates/evaluator/prompt.md`. Browser section removed. Phase 3 qualitative review tunes to TanStack Query hook + Vitest test discipline.
- **Documentation**: `templates/documentation/standard.md`. Single-purpose hook with no architectural latitude.

## Validations Rationale

| Validation | Included | Why |
|---|---|---|
| `type-check` | ✅ | TanStack Query's generic signatures need TypeScript validation. |
| `lint` | ✅ | Style conventions. |
| `test` | ✅ | New Vitest suite covers the hook. |
| `build:*` | ❌ | No component consumes the hook yet, so it won't appear in bundles. Bundle-output checks are wpi-6-6's scope when the consumer ships. |
| `php-test`, `browser` | ❌ | No PHP, no UI. |

## Prompt Design Choices

### Generator prompt is optimised for…

1. **Canonical-pattern direct delegation.** The prompt names `src/hooks/usePostSearch.ts` lines 38-108 as the structural template. The full implementation shape is provided — no architectural latitude.

2. **Five named test scenarios with explicit assertions.** Tests are not "add reasonable coverage" — they're enumerated by name (query-key shape, success transformation, Response-rejection error, non-Response error, loading state).

3. **`vi.hoisted` discipline named explicitly.** With code example. The universal lesson is non-obvious to apply correctly the first time; a generator can easily write `const mockApiFetch = vi.fn(); vi.mock(..., () => ({ default: mockApiFetch }))` and trip the ReferenceError. The prompt's canonical example pre-empts this.

4. **Per-test QueryClient (not shared).** Cache leakage across tests produces non-deterministic failures. The prompt names this trap and provides the `makeWrapper()` factory pattern.

5. **Test-wrapper QueryClient is minimal (not the production factory).** The production `createQueryClient` includes retry logic that adds friction to error-path tests. The prompt directs `retry: false, refetchOnMount: 'always', refetchOnWindowFocus: false` for tests.

6. **Generator-side build:premium pre-flight (per review-fix M2).** Although `build:premium` is NOT in this task's validations array (no consumer of the hook exists yet — tree-shake checks belong to wpi-6-6), the prompt now directs the generator to run `npm run build:premium` as a pre-handoff sanity check. The hook's `@wordpress/api-fetch` default-export shape can produce subtle resolver mismatches at build-time that don't surface in unit tests; catching them here at small cost prevents wpi-6-6's iteration from burning on a pre-existing wpi-6-5 issue.

### Evaluator prompt is optimised for…

1. **Hook-shape verification** against the canonical pattern (useQuery, query key, parse:false, error discrimination, return tuple).
2. **`vi.hoisted` presence check** via grep.
3. **Five-scenario count check** via grep.
4. **Scope containment** — no premature consumer in `FieldRenderer.tsx` or `src/components/fields/`.

## Concerns and Risks

- **No production consumer means tree-shaking question is deferred.** The hook will be tree-shaken from bundles until wpi-6-6 imports it. This is fine; wpi-6-6's `build:free` / `build:premium` validations will confirm the hook lands in premium but not free.
- **TanStack Query version compatibility.** wpi-5-1 added `@tanstack/react-query@^5.80.6`. The hook uses `useQuery` API which is stable across v5. No version-specific concerns.
- **Test environment QueryClient behaviour.** Tests use a fresh per-test QueryClient. If a future test in the codebase needs to test cross-test cache behaviour (e.g., asserting deduplication of identical queries), it would need a different wrapper shape — not applicable to wpi-6-5.

## Manifest Customisations Summary

12 customisations capturing template-selection rationale, the canonical-pattern delegation, the five test scenarios, the vi.hoisted discipline, the per-test QueryClient pattern, scope containment, and the working-directory substitution.
