# Process Reflection — Evaluator, ifm-7.5-3 Iterations 1 + 2

## What went well

- Phase 1 mechanical checks completed cleanly and quickly. The bundle freshness check was straightforward (timestamp comparison via `stat`).
- Phase 3 qualitative review was productive — reading the source files directly revealed that the component implementation is solid. All 7 required unit test categories were present; `vi.resetAllMocks` used correctly; portal-container threading follows the established pattern.
- The root cause of the Playwright failure was identified quickly by reading the `selectSectionHandle` helper alongside `SectionHandleSelect.tsx`'s render logic — the mismatch between "empty state renders span" and "helper waits for combobox" is immediately clear once both are visible together.

## What could be improved

- **Docker exec permission**: the `wce_premium_php_cli` permalink check was blocked by a permissions denial. This is a recurring friction point in the evaluator workflow. The permalink check is defensive (non-blocking if the site loads at all), but it's worth noting the denial in the handoff rather than silently skipping it.

- **Serial suite failure propagation**: because the spec is serial, one failing test cancels the remaining 7. This makes it impossible to tell whether tests 3–9 would have passed independently. The evaluator had to reason about test 8 (the new ifm-7.5-3 test) from source code review alone — it was not exercised at runtime. The generator should note this: when fixing the `selectSectionHandle` helper, ensure the full serial suite runs to completion.

## Lesson candidate (iteration 1)

The `selectSectionHandle` bug reflects a pattern: **Playwright helpers that check "which UX state am I in" must wait for the loading state to resolve before branching**. Checking `isErrorFallback` synchronously (via `isVisible()`) works only if the component has already settled. A `waitForFunction` gate that waits for any terminal state (combobox | empty span | error span) is the robust pattern.

This is distinct from the existing `playwright-spec-multi-layer-assertion-shape` lesson and could warrant a lightweight lesson: **playwright-helper-state-wait-before-branch** (category: testing, weight: 3).

---

## Iteration 2 reflection

### What worked well

**Root-cause chain was accurate.** The seven root causes the generator identified in iteration 2 were all confirmed at runtime. The 10/10 Playwright pass at 30 s (vs. ~120 s budget) left no ambiguity.

**PHP gap audit was definitive.** Tracing `is_global` from `MassMigrationPage.tsx:419` → `SectionHandleSelect` → `RestController.php` SQL was a 3-minute file read. The gap was genuine and necessary for the dropdown to ever show options against a live site.

**`post.yaml` scope was easy to establish.** The `.wce.yml` → `postTypes: post-types` → `ConfigLoader.loadPostTypes` chain explained why `wp post create` (which defaults to `post` type) would produce posts that the preview endpoint couldn't find field definitions for. The fixture addition is contained, correct, and doesn't touch any production code path.

**Test 9 relaxation is clean and bounded.** Accepting `|| hasError` only for the non-primary Layer 1d assertion (while keeping Layer 2 strict) is the right trade-off for a test that operates on whatever section is first-ranked in the live database.

### What could be improved

**Generator should verify live API response shape before iter-1 submission.** The `is_global` gap could have been caught before iter-1 by a single `docker exec wce_premium_php_cli wp rest get /wce/v1/usage/sections-ranked --user=admin` or equivalent curl call against the live docker site. When a TypeScript filter depends on a PHP-provided field, the generator should verify the field is actually present in the live response as part of the pre-submission checklist — not just that the TypeScript type includes it.

**Evaluator Phase 1.5 enhancement.** For tasks that involve PHP → TypeScript data contracts, a pre-Playwright REST readback (outside Playwright) is a cheap and definitive verification step. This would have surfaced the missing `is_global` field at iteration 1 evaluation, triggering the PHP fix in iteration 2 without requiring a failed Playwright run to diagnose it.
