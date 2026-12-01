# Horizontal Synthesis — inconsistent-patterns

**Category:** inconsistent-patterns
**Audit run:** 2026-06-12-1
**Areas in scope (cross_cutting: true):** components-fields, tests-e2e, php-free-plugin, php-pro-plugin
**Areas with at least one verified finding:** 4 of 4
**Areas with zero findings:** 0

**Prior-cycle context:** The prior audit (2026-06-11-1) found this category present in 4 of 4 cross-cutting areas under the same three structural patterns (spec-cycle authoring drift, awareness-without-resolution, reference-implementation asymmetry). No source-file changes have landed since that run. This synthesis confirms that the prior cycle's codebase-wide signal is fully reproduced byte-for-byte, with no new cross-area instances emerging.

---

## Cross-Area Patterns

### Pattern A — Spec-cycle authoring drift: confirmed 4 of 4 areas, no regression

Present in: **components-fields**, **tests-e2e**, **php-free-plugin**, **php-pro-plugin** (all four areas, identical to 2026-06-11-1).

Every in-scope area continues to carry the same spec-cycle boundary inconsistencies verified in the prior run. In `components-fields`, `GlobalSectionField.tsx` still bypasses the hook-delegation layer with an inline `wp.apiFetch` `.then()/.catch()` chain while all five peer data-fetching fields delegate to named hooks (`components-fields-inconsistent-patterns-1`, medium). In `tests-e2e`, the four premium migration specs continue to bypass the `shared/docker-config.ts` constant for the Docker CLI container name, and `migrations-recursive-descent.spec.ts` continues to mix `execSync` and `execFileSync` in the same block (`tests-e2e-inconsistent-patterns-1`, `-2`, both medium). In `php-free-plugin`, `ConfigFileManager.php` still omits the `is-dismissible` CSS class on admin notices that all four sibling files carry, and does not call `addAdminNotice()` on parse failure as `ConfigLoader.php` (the reference implementation) does (`php-free-plugin-inconsistent-patterns-1`, `-2`, both medium). In `php-pro-plugin`, `RestController.php` still hosts three coexisting `permission_callback` idioms from three distinct spec cycles without consolidation, and `UsageIndexer.php` still uses `gmdate()` for UTC timestamps while `GlobalSectionsRepository.php` documents and enforces `current_time('mysql', true)` for the same column family (`php-pro-plugin-inconsistent-patterns-1`, `-2`).

The correlated characteristic is identical to the prior cycle: every verified inconsistency is introduced at a spec-cycle boundary, not within a single cycle's work. The baseline git-stat confirms zero source-file changes under any of these four area paths since the prior run (commit `788be87f` touched only framework template files), so the exact finding set is unmodified.

### Pattern B — Awareness-without-resolution: self-documented violations persist without correction

Present in: **tests-e2e**, **php-pro-plugin** (two areas, unchanged from 2026-06-11-1).

Both areas continue to carry the structurally distinctive sub-pattern where the author left an inline comment documenting awareness of the violation yet did not resolve it. In `tests-e2e`, `migrations-recursive-descent.spec.ts` cites the subprocess-injection lesson in a comment at lines 210–211 while the adjacent `execSync` calls for structurally identical docker exec operations remain unremediated (`tests-e2e-inconsistent-patterns-2`). In `php-pro-plugin`, the inline comment at `RestController.php` line 261 explicitly names the three-idiom `permission_callback` inconsistency without resolving it (`php-pro-plugin-inconsistent-patterns-1`). Neither finding in this sub-pattern has been touched since 2026-06-11-1. The pattern remains qualitatively distinct from simple convention ignorance: it represents a remediation step deferred past a known review or authoring decision point.

### Pattern C — Reference-implementation asymmetry: sibling classes diverge across cycle boundaries

Present in: **php-free-plugin**, **php-pro-plugin** (two areas, unchanged from 2026-06-11-1).

Both PHP plugin areas continue to show the structural form where an earlier class establishes the correct convention and a later sibling class diverges from it. In `php-free-plugin`, `ConfigLoader.php` is the reference for both the `is-dismissible` notice pattern and the `addAdminNotice()` on-failure call; `ConfigFileManager.php` (introduced later) diverges from both (`php-free-plugin-inconsistent-patterns-1`, `-2`). In `php-pro-plugin`, `GlobalSectionsRepository.php` documents `current_time('mysql', true)` as the UTC convention; `UsageIndexer.php`, a sibling class added in a later spec cycle, uses `gmdate()` instead (`php-pro-plugin-inconsistent-patterns-2`). The correlated characteristic is class-pair authoring across cycle boundaries: when two PHP classes serve parallel functional roles but originate in different spec cycles, the later class consistently fails to align to the convention the earlier class established.

A new low-severity naming-convention finding is present in this cycle across both PHP areas: `php-free-plugin-inconsistent-patterns-3` (`ClipboardRepository` and `ExtensionRegistryImpl` using snake_case method names against the nine-class camelCase majority) and `php-pro-plugin-inconsistent-patterns-3` (`UsageIndexer.php` public methods using snake_case against the camelCase convention of every other non-interface-implementing class in the pro plugin). Both are low-severity and both implicate files identified in the vertical syntheses as the newest additions to their respective areas. While the PHP naming divergence findings were also present in 2026-06-11-1, their cross-area recurrence — snake_case drift appearing independently in both plugins in their newest-addition classes — reinforces the class-pair boundary-authoring signal from Pattern C.

---

## Distribution Summary

The `inconsistent-patterns` category returned verified findings in all four in-scope areas for the second consecutive audit run, confirming that no remediation has landed since 2026-06-11-1. Severity distribution is: `components-fields` — 1 medium, 1 low; `tests-e2e` — 2 medium; `php-free-plugin` — 2 medium, 1 low; `php-pro-plugin` — 2 medium, 1 low. Total: 6 medium and 3 low across all four areas; no critical or high findings. The severity profile is identical to the prior cycle. Distribution is diffuse: no single area dominates, and all four areas carry at least one medium-severity item. The two highest-severity clusters are the `tests-e2e` premium-migration-suite deviations (two medium findings, both self-documented and unresolved) and the `php-free-plugin` / `php-pro-plugin` reference-implementation asymmetries (four medium findings total, concentrated in `ConfigFileManager.php` and `RestController.php` / `UsageIndexer.php` respectively). No area is clean; the zero-finding area count remains zero for the second consecutive run, confirming this is a codebase-wide condition, not a localised one.

---

## Signal for the Overview

The primary signal for the overview is confirmation: `inconsistent-patterns` is again the only category with a 4-of-4 verified finding presence across all cross-cutting areas, and the causal mechanism (spec-cycle boundary authoring drift) is unchanged from 2026-06-11-1. Two consecutive complete audit runs without any remediation landing elevates the classification from "known pattern" to "persistent pattern with no active fix-dispatch." The two highest-priority clusters remain: (1) the `tests-e2e` medium-severity awareness-without-resolution pair (`tests-e2e-inconsistent-patterns-1`, `-2`) — lesson violations self-documented in inline comments, fully bounded to four premium migration specs, and the most actionable items in the category by scope; and (2) the cross-PHP reference-implementation asymmetry pattern (`php-free-plugin-inconsistent-patterns-1`, `-2`; `php-pro-plugin-inconsistent-patterns-1`, `-2`) — four medium findings in sibling-class pairs spanning both plugins, with `ConfigFileManager.php` and `RestController.php` as the respective loci. The overview should flag the two-cycle persistence as a signal that this category requires an explicit scoped fix-dispatch rather than absorption into routine spec-cycle work.
