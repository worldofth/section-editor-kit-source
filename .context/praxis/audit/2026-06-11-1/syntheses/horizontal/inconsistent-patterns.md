# Horizontal Synthesis — inconsistent-patterns

**Category:** inconsistent-patterns
**Audit run:** 2026-06-11-1
**Areas in scope (cross_cutting: true):** components-fields, tests-e2e, php-free-plugin, php-pro-plugin
**Areas with at least one verified finding:** 4 of 4
**Areas with zero findings:** 0

---

## Cross-Area Patterns

### Pattern A — Spec-cycle authoring drift: later additions bypass abstractions established by earlier work

Present in: **components-fields**, **tests-e2e**, **php-free-plugin**, **php-pro-plugin** (all four areas).

In every in-scope area, the inconsistency is traceable to a later spec cycle adding to a shared codebase surface without adopting the idiom that earlier work had already established. In `components-fields`, `GlobalSectionField.tsx` was authored after the wpi hook-migration wave (wpi-5-2 through wpi-5-3) introduced the hook-delegation pattern for all five peer relational fields, yet it inlines a raw `wp.apiFetch` `.then()/.catch()` call instead (`components-fields-inconsistent-patterns-1`). In `tests-e2e`, the four premium migration specs (added during the `ifm-7.5`–`ifm-7.6` cycles) bypass the `docker-config.ts` constant extraction that all free-suite specs and `kitchen-sink.spec.ts` had already adopted, and two of the same specs use `execSync` for some calls while using `execFileSync` for others in the same block — with one spec (`migrations-recursive-descent.spec.ts`) explicitly citing the canonical lesson in a comment while violating it (`tests-e2e-inconsistent-patterns-1`, `tests-e2e-inconsistent-patterns-2`). In `php-free-plugin`, `ConfigFileManager.php` silently omits the `is-dismissible` CSS class on admin notices that all eight other notice sites carry, and does not call `addAdminNotice()` on parse failure as `ConfigLoader.php` (the reference implementation) does (`php-free-plugin-inconsistent-patterns-2`, corroborated by `php-free-plugin-error-handling-theater-2`, `php-free-plugin-error-handling-theater-3`). In `php-pro-plugin`, three coexisting `permission_callback` idioms in a single `RestController::register()` method are traceable to three distinct spec cycles (pa-6-4, ifm-6-1, pa-7-3) each adding routes without normalising to the existing idiom, and two sibling database-writing classes (`GlobalSectionsRepository.php` and `UsageIndexer.php`) choose different UTC timestamp functions despite one class explicitly documenting the convention (`php-pro-plugin-inconsistent-patterns-1`, `php-pro-plugin-inconsistent-patterns-2`).

The correlated characteristic across all four areas is the spec-cycle boundary: every verified inconsistency is introduced at the boundary between two spec cycles, not within a single cycle's additions. Areas with high spec-cycle churn (the two PHP plugins and the premium migration e2e specs) carry the densest finding clusters.

### Pattern B — Awareness-without-resolution: the violation is self-documented but not corrected

Present in: **tests-e2e**, **php-pro-plugin** (two areas).

In both areas, the vertical syntheses surface a structurally distinct sub-pattern: the author knew the canonical idiom at the time of writing but did not apply it, leaving an inline comment that names the violation without resolving it. In `tests-e2e`, `migrations-recursive-descent.spec.ts` cites the `subprocess-injection-via-args-array` lesson in a comment (line 211) while simultaneously using `execSync` for some calls and `execFileSync` for others in the same `beforeAll`/`afterAll` block; its Decision-4 comment at line 141 incorrectly describes the entire block as using `execSync`, directly contradicting the mixed usage (`tests-e2e-inconsistent-patterns-2`). In `php-pro-plugin`, `mass-migration-admin.spec.ts` contains an inline comment at lines 328–332 that describes hardcoding the container name as a consistency choice — yet the majority pattern in the suite uses the `docker-config.ts` import, making the claim of style-consistency factually inverted (`tests-e2e-inconsistent-patterns-1`; the out-of-scope observation in the tests-e2e vertical synthesis confirms the framing inversion). In the php-pro-plugin, three `permission_callback` idioms coexist in a single method without any consolidation comment, suggesting the awareness pattern does not appear here — but the timestamp divergence in `UsageIndexer.php` contradicts the docblock convention documented directly in `GlobalSectionsRepository.php` (`php-pro-plugin-inconsistent-patterns-2`), which is awareness-at-one-remove.

This awareness-without-resolution sub-pattern is qualitatively more concerning than simple ignorance of a convention: it means the inconsistency survived a review pass (or self-review) that could have caught it, suggesting remediation discipline broke down under authoring velocity rather than from missing knowledge.

### Pattern C — Reference-implementation asymmetry: one class applies the convention, its sibling does not

Present in: **php-free-plugin**, **php-pro-plugin** (two areas).

Both PHP plugin vertical syntheses identify a structural form of inconsistency where a "reference implementation" class carries the correct convention and a parallel class in the same plugin departs from it. In `php-free-plugin`, `ConfigLoader.php` is the reference: it calls `addAdminNotice()` on parse failure and includes `is-dismissible` on all its notice markup; `ConfigFileManager.php` silently suppresses parse errors and emits permanently-stuck notices (`php-free-plugin-inconsistent-patterns-2`, `php-free-plugin-error-handling-theater-2`, `php-free-plugin-error-handling-theater-3`). In `php-pro-plugin`, `GlobalSectionsRepository.php`'s class-level docblock documents `current_time('mysql', true)` as the UTC convention; `UsageIndexer.php`, a sibling database-writing class, uses `gmdate('Y-m-d H:i:s')` instead — a codified divergence (`php-pro-plugin-inconsistent-patterns-2`). In both cases, the reference implementation was established in an earlier spec cycle and the diverging class was added later without alignment.

The correlated characteristic is class-pair authoring across cycle boundaries: when two classes fulfil the same functional role (config parsing, database writing) but were authored in different spec cycles, the later class systematically diverges from the convention the earlier class established. This is the PHP manifestation of Pattern A, but with a tighter structural signal: the divergence is not spread across many files but concentrated in sibling classes.

---

## Distribution Summary

The `inconsistent-patterns` category returned verified findings in all four in-scope areas, making this the only category in the audit with a 4-of-4 area presence and zero clean areas. Severity is concentrated at medium and low: `components-fields` has 1 medium and 1 low; `tests-e2e` has 2 medium and 0 low (for this category); `php-free-plugin` has 3 low; `php-pro-plugin` has 2 low. The two medium-severity findings in `tests-e2e` (both involving lesson-compliance violations with inline self-documentation) are the highest-severity items in this category across all areas. The PHP plugin areas together account for five low-severity findings concentrated in shared-method and sibling-class surfaces. The `components-fields` medium finding (`GlobalSectionField.tsx` bypassing the hook-delegation layer) is the sole TypeScript medium-severity item. There are no critical or high-severity findings anywhere in this category, and no zero-finding areas to explain. The distribution is diffuse across all four layers (TypeScript components, e2e tests, free PHP, pro PHP) with no single area dominating — which, given the uniform causal mechanism (spec-cycle boundary authoring drift), is itself a systemic signal rather than a co-incidence.

---

## Signal for the Overview

The primary signal for the overview is that `inconsistent-patterns` is the only audit category with a 4-of-4 finding presence across all cross-cutting areas, and its mechanism is uniform: spec-cycle boundary drift, where each new spec cycle adds to shared surfaces without normalising to the idiom the previous cycle established. This is not a local hygiene issue in any single area; it is a codebase-wide pattern correlated with the project's iterative spec-cycle authoring model. The two most actionable clusters are (1) the `tests-e2e` medium-severity findings (`tests-e2e-inconsistent-patterns-1`, `-2`) where lesson violations are self-documented in comments but unresolved — these represent the highest-severity items in the category and are fully bounded to four premium migration specs; and (2) the PHP reference-implementation asymmetry pattern (php-free-plugin and php-pro-plugin, five combined low-severity findings) where sibling classes in each plugin diverge from a convention documented in their peer class, producing operator-visible effects (permanent admin notice banners in the free plugin, UTC timestamp inconsistency in the pro plugin's database layer).
