# Task Creation Result — wpi-5-1

## Task overview

- **ID**: wpi-5-1
- **Title**: Add @tanstack/react-query + @wordpress/api-fetch; mount QueryClient; nonce-refresh middleware
- **Phase**: 5 — TanStack Query migration for relational fields
- **What it accomplishes in context**: Establishes the foundation infrastructure for Phase 5's relational-field migration. Adds two npm dependencies, registers apiFetch middleware (root URL + nonce + reactive 403) before React mount, attaches WP Heartbeat tick listener for proactive nonce refresh, mounts QueryClientProvider inside the existing provider chain. No relational field component is touched in this task — wpi-5-2 (PostObject + Taxonomy) and wpi-5-3 (User + Menu + LinkField + delete useContentSearch) build on this foundation.

## Template catalogue patterns referenced

- **Generator**: `templates/generator/general.md` (advisory). Adapted for foundation-infrastructure shape: mixed config edit (`package.json`), new module scaffolding (`src/lib/apiFetchClient.ts`, `src/lib/queryClient.ts`), bootstrap-wiring edits (`src/main.tsx`, `src/App.tsx`), Vitest coverage of the middleware. The `general.md` backbone is the closest fit; the task is neither a React-component task (no JSX, no field component) nor a refactor (no removal of existing surface; coexistence with useContentSearch is explicit).
- **Static context**: `generator/bootstrap-architecture.md` is a new architectural-decision-context file (drawing from the `architectural-decision-context.md` shape in `composition-diagram.md`). It pre-resolves three load-bearing choices: QueryClientProvider placement (inside WordPressProvider, not at React root or below); middleware registration synchronous before React mount; dual-defence nonce refresh (Heartbeat proactive + 403 reactive). Without this static context, the generator would re-litigate at iter-1; with it, the foundation lands in a single iteration.
- **Evaluator**: `templates/evaluator/prompt.md` (base). Adapted: removed the Phase 2 Browser section entirely (no browser validation in this task's validations array); added a bundle-growth measurement step; added a scope-boundary audit dimension verifying no out-of-scope edits (especially: no changes to field components, useContentSearch, or WordPressProvider's existing apiFetch).
- **Documentation**: `templates/documentation/deviation.md`. Three latitude choices warrant the deviation shape: QueryClientProvider placement, cmsData passing mechanism, WP Heartbeat PHP filter add if needed.

## Validations rationale

`validations: [type-check, lint, test, build:free, build:premium]` per `tasks/index.yaml`.

- **type-check** — new `src/lib/apiFetchClient.ts` and `src/lib/queryClient.ts` add typed identifiers; `@wordpress/api-fetch` and `@tanstack/react-query` types must resolve.
- **lint** — new `.ts` files need ESLint clearance.
- **test** — Vitest covers the new middleware module (Heartbeat mutation, reactive 403 replay path, dual-shape error discrimination, idempotency).
- **build:free** — confirms the new dependencies tree-shake correctly into the free build; bundle-growth budget check (~10–15 KB gzipped) lives here.
- **build:premium** — confirms the same for the premium build; the QueryClient foundation is shared across both builds.

Config commands confirmed in `.context/praxis/config/commands.json` (verified during context loading): all five commands have canonical invocations.

NOT in scope: `php-test` (no PHP source change), `browser` (no UI surface to validate in this task; browser validation lives in wpi-5-4), `lint-config` (no YAML/config-file edits).

## Prompt design choices

The prompt is optimised for narrow scope and clear architectural anchors:

1. **Scope-boundary discipline named loud and early** — the prompt's second-paragraph block names the four-file class that must NOT be touched (relational field components, `useContentSearch.ts`, `WordPressProvider.tsx`). This pre-empts the most likely scope drift, which would be to start migrating PostObjectField "since we're here anyway" and turn wpi-5-1 into an oversized task that's hard to evaluate.

2. **Architectural pre-resolution via `bootstrap-architecture.md`** — three choices that the generator would otherwise weigh at iter-1 are pre-resolved with rationale: QueryClientProvider placement inside WordPressProvider (not at React root, not below); middleware registration synchronous before React mount (not in a useEffect); dual-defence nonce refresh (Heartbeat + reactive). Each choice names the anti-pattern with the failure mode, so the generator can reason about edge cases (e.g., StrictMode dev double-bootstrap) without re-deriving from first principles.

3. **Predecessor-output framing minimised** — Phase 5 has no Phase 5 predecessors (`dependencies: []` for wpi-5-1). Cross-phase concerns (`window.wpceData`, `WPSEO_VERSION`) are noted briefly with "read the existing parser site, do not re-derive".

4. **Lessons enumeration explicit** — the single prescribed lesson (`wp-apifetch-parse-false-rejects`, weight 2) is named with its grounding artefact (the dual-shape discrimination in `isStaleNonceError(err)`). The prompt requires the handoff's Lessons Applied section to enumerate this by id, not paraphrase it.

5. **Test discipline made concrete** — eight Vitest test cases are enumerated by behavior (Heartbeat mutation, replay happy path, replay rethrow, Response discriminator true/false, WPErrorShape discriminator true/false, idempotency). The evaluator's Dimension 3.6 checks each by name.

## Concerns and risks

- **Scope drift risk**: the most likely failure mode is the generator deciding to also migrate one or two field components "since the foundation is in place." The prompt names this prohibition twice (scope-boundary block at top, "What you do NOT do" at bottom) and the evaluator dimension 3.7 audits the diff. If the generator nonetheless touches a field component, ITERATE with a finding pointing at scope.

- **WP Heartbeat shape uncertainty**: it is plausible that the current WP install does NOT emit `rest_nonce` in heartbeat-tick data by default. The prompt's Verification step #2 calls this out and authorises a small PHP filter add as a pre-approved deviation. If the filter is added, the wpi-5-1 commit touches a `.php` file; the evaluator's php-test gate is NOT in scope, but the diff scope-audit will see the PHP change. The evaluator should flag the .php change as a deviation finding (not a scope violation) and let the documentation step record it.

- **Bundle-growth budget**: 10–15 KB gzipped is the expected band. If the build comes in materially heavier, the evaluator surfaces a Medium finding for investigation. The most likely culprit would be `@wordpress/api-fetch` pulling transitive deps that don't tree-shake; the mitigation is usually a direct deep-import.

- **Lockfile churn risk**: adding two top-level deps regenerates the lockfile with potentially many transitive updates. This is normal; the evaluator's dependency-add discipline (Dimension 3.9) just confirms the lockfile is updated alongside package.json, not stale.

- **LinkField discovery cross-cut**: this task does NOT migrate LinkField (a fifth `useContentSearch` consumer discovered during phase context-loading, beyond the four named in project-plan.md). The migration of LinkField was folded into wpi-5-3's authored scope (per human approval during phase narration). Naming the finding here so future maintainers can trace the scope expansion to its origin.

## Post-review revisions

After the initial phase review, four targeted edits landed against this task folder per the human-approved REQUEST_CHANGES scope:

- **Documentation prompt — emit canonical predecessor-output handoff (Step 4b)**: the wpi-5-1 documentation step now writes `handoffs/predecessor-output.md` summarising the Public API Surface, architectural choices landed, and deviations. This file is the primary anchor for wpi-5-2/5-3/5-4's runtime-read; the generator-result handoff becomes the fallback. Predecessor-output static-context files in downstream tasks updated to point at this canonical handoff first.

- **Evaluator prompt — tightened bundle-growth baseline measurement**: the bundle-growth check now uses a deterministic stash-and-rebuild procedure to measure PRE_SIZE against HEAD~1, then restores generator state for subsequent dimensions. Explicit verdict bands per byte range; fallback to absolute-budget assertion if baseline rebuild fails. The previous procedure was procedurally vague on the baseline-measurement step.
