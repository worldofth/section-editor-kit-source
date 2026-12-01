# Audit Overview — 2026-06-11-1

**Audit run:** 2026-06-11-1
**Date produced:** 2026-06-11
**Areas audited:** 9 vertical (src-lib, components-fields, components-ui, admin, lib-migrations, tests-e2e, php-free-plugin, php-pro-plugin, project-aware)
**Categories audited:** 8 horizontal (dead-code, barrel-files, inconsistent-patterns, error-handling-theater, boundary-contract-drift, entry-point-audit, comments, test-quality)
**Total verified findings (all areas, all categories):** 52

---

## Section 1: Code Findings

### Critical (C)

No critical findings were verified in this audit run. No security vulnerabilities, data-loss risks, crashes, or authentication failures were elevated from any synthesis.

### High (H)

**H-1 — Missing `minimum: 1` constraint on a write-endpoint arg (php-pro-plugin)**

Finding `php-pro-plugin-entry-point-audit-1` documents that the `post_id` argument on `POST /wce/v1/migrations/apply` lacks a `minimum: 1` constraint. `absint` silently coerces `post_id: -5` to `5`, silently targeting a real post when the caller intended an invalid ID. The handler then calls `update_post_meta` and `wp_save_post_revision` on the coerced target. The sibling `batch_size` arg on the rebuild route explicitly declares `minimum: 1` and `maximum: 200`, confirming that the authors knew the correct form — the omission is a consistency failure, not a knowledge gap. This is the only high-severity finding in the audit.

### Medium (M)

**M-1 — PHP/TS contract gap in `migrateAfterReconcile` producing non-equivalent failure records (lib-migrations, php-pro-plugin)**

Findings `lib-migrations-boundary-contract-drift-1` and `php-pro-plugin-boundary-contract-drift-1` independently confirm the same cross-language contract gap from both sides of the TS/PHP boundary: the `ifm` spec cycle added a `sectionPath` parameter to the TS `runner.ts:migrateAfterReconcile` but never mirrored it in PHP `Runner::migrateAfterReconcile`. PHP-emitted failure records hardcode `'sectionPath' => []`; TS-emitted records carry caller-supplied context. The cross-source-schema-parity lesson (weight 5) is violated. The gap is tagged `lesson-candidate` in the php-pro-plugin synthesis.

**M-2 — Cascading wire-shape underdeclaration downstream of M-1 (php-pro-plugin)**

Finding `php-pro-plugin-boundary-contract-drift-2` documents the downstream consequence of M-1: because the PHP Runner cannot thread `sectionPath`, `RestController.php` compensates via post-hoc `array_merge` enrichment (lines 1743–1748) that adds `postId`, `postTitle`, and `editUrl` to preview failure records. The TS `PreviewFailure` interface at `MassMigrationPage.tsx:83–91` declares only three fields (`sectionPath`, `rule`, `reason`), silently ignoring the three enriched fields. M-1 and M-2 are causally linked: fixing the missing PHP parameter is the upstream correction; the underdeclared wire shape requires a parallel resolution.

**M-3 — Silent failure coercion at config-parse and DB-query integration seams (php-free-plugin, php-pro-plugin)**

The error-handling-theater horizontal synthesis identifies a cross-plugin pattern where errors at subsystem boundaries are silently converted to non-error success states indistinguishable from valid-empty outcomes. In php-free-plugin, `ConfigFileManager.php`'s constructor and its list methods swallow `ParseException`, leaving the plugin in an unconfigured state that cannot be distinguished from "config absent" (findings `php-free-plugin-error-handling-theater-1`, `-2`, `-3`). In php-pro-plugin, `$wpdb->get_results()` failures in `RestController::handleGetSectionsRanked` are coerced to an empty array and returned as HTTP 200 with `sections: []`, indistinguishable from a legitimately empty usage table (finding `php-pro-plugin-error-handling-theater-1`). Both patterns sit at operator-visible integration seams; neither emits a log entry or admin notice.

**M-4 — Unguarded manifest file-read silently suppresses admin UI assets (php-free-plugin, php-pro-plugin)**

Findings `php-free-plugin-error-handling-theater-4` and `php-pro-plugin-error-handling-theater-2` document an analogous unguarded-`file_get_contents` pattern in `AdminPages.php` in both sibling plugins. In php-free-plugin, an exception during file read or transformation silently produces an empty editor state indistinguishable from a new-file creation flow — creating a risk of silent content overwrite. In php-pro-plugin, a permissions error on the manifest path silently suppresses all four premium admin React bundles with no log entry. Both patterns are low-cost to detect at runtime (a single `false` check or try/catch) and share the `AdminPages.php` class name across both plugins.

**M-5 — Spec-cycle lesson violations with inline self-documentation in premium e2e suite (tests-e2e, project-aware)**

Findings `tests-e2e-inconsistent-patterns-1`, `tests-e2e-inconsistent-patterns-2`, `project-aware-lessons-compliance-1`, and `project-aware-lessons-compliance-2` collectively document that the four premium migration specs authored during the `ifm-7.5`–`ifm-7.6` cycles bypass two established lessons (`docker-exec-container-name-hardcoding-coupling`, weight 2; `subprocess-injection-via-args-array`, weight 2) while sibling free-suite specs demonstrate clean adoption of both. The most structurally notable instance is `migrations-recursive-descent.spec.ts`, which cites the `subprocess-injection-via-args-array` lesson in an inline comment at line 211 while using both `execSync` and `execFileSync` for equivalent operations in the same block. `mass-migration-admin.spec.ts` contains forty `execSync` call sites with template-literal interpolation of runtime values, plus dynamic `import` inside each test function body. This is a review-gate failure under authoring velocity, not a lesson-comprehension failure.

**M-6 — `section_path` arg used by the migrations apply handler but absent from schema (php-pro-plugin)**

Finding `php-pro-plugin-entry-point-audit-2` documents that `section_path` is read and used by `handleMigrationsApply` (lines 1857–1858 and 1919–1939) but is absent from the route's `args` schema, leaving it unvalidated, unsanitised, and invisible to OPTIONS schema introspection.

**M-7 — Undeclared mutual-exclusion constraint on the preview route schema (php-pro-plugin)**

Finding `php-pro-plugin-entry-point-audit-3` identifies that `GET /wce/v1/migrations/preview` enforces "exactly one of `section` or `content-type`" in handler logic but declares both `required: false` with no cross-param note. The handler returns correct 400 WP_Error responses; the gap is schema incompleteness and missing test coverage.

### Low (L)

**Low — Export visibility inflation across TypeScript areas (src-lib, admin, components-ui)**

Twelve findings across `src-lib` (4), `admin` (7 dead-type findings), and `components-ui` (5) document exported types, interfaces, and props whose visibility outstrips their actual cross-module contract. The dominant forms are: unexported-but-exported types in rapid-authoring contexts (`admin-dead-code-1` through `-5`); shadcn sub-primitives installed with full API surfaces but consumed via a narrow subset (`components-ui-dead-code-1` through `-5`); and `historyManager.ts`/`globalSectionsApi.ts` exported names with zero external consumers (`src-lib-premature-abstraction-and-overengineering-1` through `-3`). None are structural dead logic; all are type-hygiene findings in stable or low-churn files.

**Low — Cross-file inconsistencies in components-ui concentrated in `sonner.tsx` (components-ui)**

Three findings (`components-ui-inconsistent-patterns-1` through `-3`) document that `sonner.tsx` diverges from a 22-file consensus in export form (inline declaration vs deferred export block), import delimiter (single vs double quotes), and missing React namespace import. These trace to generation-batch isolation during shadcn CLI installation and have persisted since the `pa-5-1` addition without a normalisation pass.

**Low — Fragmented `declare const wp` in admin island files (admin)**

Finding `admin-inconsistent-patterns-1` documents six admin island files each carrying a local `declare const wp` type declaration with three diverging shapes (four-field, three-field, one-field), with no shared ambient declaration file. A contributor adding a `parse?: boolean` call to a file whose local declaration omits that field will encounter a type error with no discoverable canonical source.

**Low — `editUrl` dead prop and `themeStylesheetUrl` dead window augmentation (admin)**

Findings `admin-dead-code-6` and `admin-dead-code-7` are structurally distinct from the export-visibility cluster: `editUrl` is a prop declared in `RowActionsProps`, passed by callers and tests, and silently discarded inside the component (a refactor artefact); `themeStylesheetUrl` is self-documented as "no longer consumed" since `ifm-7.6-6` yet remains injected by the PHP plugin via `wp_localize_script` and set by the test fixture.

**Low — Opaque error catch in `ScopeHandleSelect.tsx` (admin)**

Finding `admin-error-handling-theater-1` documents a `.catch()` block that dispatches `{ status: 'error' }` with no error message, status code, or stack preserved. Under nonce expiry or server error, the operator sees an identical generic fallback with no actionable detail.

**Low — Naming convention divergence in structural fields (components-fields)**

Finding `components-fields-inconsistent-patterns-2` identifies `ChildrenField.tsx` and `TabsField.tsx` naming their DOM-ID local variable `fieldId` while 33 other field files use `inputId` for an identical purpose. Both divergent files are structural container fields.

**Low — Stale and misleading comments in php-free-plugin (php-free-plugin)**

Findings `php-free-plugin-comments-1` and `php-free-plugin-comments-2` document spec-phase forward references left in place after the referenced work closed: a docblock framing `renderEnvelope()` as a superseded "old approach" (while it remains active) and a forward reference to `wpi-4-2` CSS work that is now complete and added no CSS. Both create misread risk for future authors in specific, bounded locations.

**Low — `wce()` public function lacks docblock and null guard (php-free-plugin)**

Finding `php-free-plugin-entry-point-audit-1` documents that the public global `wce()` function, called from theme code, has no docblock and no null guard despite a non-nullable return type that depends on `$sectionRenderer` being set at plugin-file global scope. Contrast with the sibling `wce_extension_registry()` function, which has a thorough precondition docblock.

**Low — Inconsistent `permission_callback` idioms and UTC timestamp divergence (php-pro-plugin)**

Findings `php-pro-plugin-inconsistent-patterns-1` and `-2` document three coexisting `permission_callback` idioms in a single `RestController::register()` method (traceable to three distinct spec cycles), and two sibling database-writing classes using different UTC timestamp functions (`current_time('mysql', true)` vs `gmdate`) despite one class explicitly documenting the convention.

**Low — i18n and `is-dismissible` inconsistencies in php-free-plugin (php-free-plugin)**

Findings `php-free-plugin-inconsistent-patterns-1` and `-2` document `wp_die()` called with bare strings at some guard positions and i18n-wrapped strings at equivalent positions in the same files, and `ConfigLoader::addAdminNotice()` emitting notices without `is-dismissible` while all eight peer notice sites include it, producing a permanently-stuck banner from `ConfigLoader.php`.

**Low count summary:** approximately 30 low-severity findings across 7 areas; grouped above by structural type. No per-finding enumeration.

### Process Observations

**Finding count reduction through the verifier layer:** The verifier layer significantly reduced noise in PHP plugin areas. In php-free-plugin, the error-handling-theater finder submitted three candidates that were correctly excluded (two MassMigrationPage.tsx candidates confirmed as intentional by inline documentation). In php-pro-plugin, the entry-point-audit finder produced three findings; the verifier resolved one as uncertain (confidence medium) rather than contradicted, preserving the finding with appropriate confidence marking.

**Pre-filter re-run pattern confirmed as standard:** Multiple verifiers independently re-ran deterministic pre-filters (ts-prune, tsc --noUnusedLocals, rg for barrel files) and obtained byte-identical output to the finder's candidate sets, confirming that the static-analysis layer is deterministic and reproducible across agent sessions.

**PHP area coverage gap flagged but contained:** The php-pro-plugin verifier flagged `AssetLoader.php:16` as containing the same unguarded `file_get_contents` pattern as findings `-2` and `-3` but excluded it on constructor-context grounds. This is noted as an unresolved surface but is excluded from the formal finding set and does not affect the severity distribution.

**Coverage scope expansion noted in tests-e2e:** The tests-e2e inconsistent-patterns verifier's `try {` pre-filter returned 20 files at re-run versus 14 at finder time. The additional 6 files were characterised as Playwright-specific `.isVisible().catch(() => false)` fallbacks; no finding was raised. A future error-handling-inconsistency pass for this area should scope to the full 20-file set.

#### Common Friction Points

- The PHP plugin areas (php-free-plugin, php-pro-plugin) represent the first audit extension of error-handling-theater, inconsistent-patterns, entry-point-audit, and comments onto PHP-language areas. Finders and verifiers in both areas handled this extension without friction but required PHP-specific pre-filter commands not present in the TypeScript-area equivalents.
- The boundary-contract-drift category required cross-area reading: the lib-migrations area could see only the TS-side of the `sectionPath` gap, and the php-pro-plugin area could see only the PHP-side and its downstream wire-shape consequence. The synthesis layer correctly assembled the causal chain that neither area could fully tell in isolation.

#### Effective Patterns

- The three-way decomposition of boundary-contract-drift across two areas (TS-side finding → PHP-side finding → downstream wire-shape finding) cleanly structured a cascading cross-language gap without duplicating evidence.
- Verifier confidence downgrading (uncertain vs contradicted) was used appropriately in two cases (php-free-plugin entry-point-audit-2, php-pro-plugin error-handling-theater-3), preserving marginal findings with appropriate epistemic framing rather than discarding them.

#### Prompt Improvement Recommendations

- For future PHP-area audits, the pre-filter catalogue for error-handling-theater should include PHP-specific patterns: `catch (\Exception` with bare `return`, `catch (\Throwable` with no log call, and `json_decode(file_get_contents(` as a compound pattern.
- For boundary-contract-drift categories in cross-language areas, the synthesis prompt should explicitly invite the horizontal synthesist to compare the two area verticals for causal chain assembly rather than treating each area's finding as independent.

---

## Section 2: Lesson Recommendations

### Lesson Compliance Observations

**Observed — high-weight lessons actively followed:** The lessons-compliance horizontal synthesis (project-aware vertical) found zero violations for 59 of 61 lessons, including all high-weight items: barrel-files (weight 3, architecture), section-callsites-must-mirror-reconciliations-recursive-descent (weight 4), cross-source-schema-parity (weight 5), and test-failures-never-out-of-scope (weight 4). The clean type-check and lint baseline is consistent with process-level lessons being actively observed.

**Violated — `subprocess-injection-via-args-array` (weight 2) in two premium e2e specs:** Findings `project-aware-lessons-compliance-1` and `project-aware-lessons-compliance-2` confirm six `execSync` call sites in `migrations-recursive-descent.spec.ts` and forty call sites in `mass-migration-admin.spec.ts` using template-literal interpolation of runtime values. Compliant sibling specs in the same directory confirm the lesson was available and applied elsewhere. The violation in `migrations-recursive-descent.spec.ts` is self-documented via an inline comment that names the lesson — a review-gate failure, not a comprehension failure. Reference: `areas/project-aware/handoffs/verifier-lessons-compliance.md`.

**Violated — `docker-exec-container-name-hardcoding-coupling` (weight 2) by four premium migration specs:** Finding `tests-e2e-inconsistent-patterns-1` documents that four premium migration specs bypass the `docker-config.ts` constant extraction while five free-suite specs and `kitchen-sink.spec.ts` import it correctly. The hardcoding is acknowledged by an inline comment in `mass-migration-admin.spec.ts` that misframes it as a style-consistency choice, inverting the majority pattern. Reference: `areas/tests-e2e/handoffs/verifier-inconsistent-patterns.md`.

**Applicable but not autonomously checkable — cross-source-schema-parity (weight 5):** The boundary-contract-drift findings (`lib-migrations-boundary-contract-drift-1`, `php-pro-plugin-boundary-contract-drift-1`, `-2`) constitute a direct violation of the cross-source-schema-parity lesson. The violation was not detected by static analysis (type-check exits clean) because no tooling spans the TS/PHP language boundary. The lesson is written in terms of the TS/PHP contract but the audit category is the only mechanism that makes this class of violation observable. This `lesson-candidate` tag in the php-pro-plugin synthesis should be actioned.

**Applicable but not autonomously checkable — no-barrel-exports convention (weight 3):** The barrel-files horizontal synthesis confirms zero violations across the audited cross-cutting area (`components-fields`, 97 files). The lesson is being observed; no action required.

### Suggested Actions

1. **Weight increase — `subprocess-injection-via-args-array` (current weight 2 → suggested weight 3):** The two medium-severity findings in the premium e2e suite both violate this lesson, one with explicit self-documentation of the violation. Raising the weight increases the probability that a future review pass flags the violation before merge, consistent with the lesson's scope (runtime-input subprocess calls).

2. **New lesson — PHP error-handling surface convention:** The error-handling-theater horizontal synthesis surfaces a cross-plugin pattern (silent coercion at integration seams, unguarded `file_get_contents`) present in two sibling plugins across four verified medium-severity findings. A new lesson capturing the convention — "at PHP subsystem boundaries, catch blocks must emit an admin notice or server-side log entry; never silently coerce an exception to a default or empty return value" — would give future PHP spec cycles a checkable anchor. The `ConfigLoader.php` reference-implementation pattern (calling `addAdminNotice()` on parse failure) is the positive example; `ConfigFileManager.php` is the counter-example.

3. **New lesson — REST route arg schema completeness:** The entry-point-audit horizontal synthesis surfaces an under-specification pattern present in both PHP plugins (missing `minimum: 1` constraint, missing `section_path` schema declaration, missing mutual-exclusion constraint documentation). A lesson formalising that REST route `args` schemas must declare: numeric `minimum`/`maximum` constraints for args used in DB writes; all args read by the handler body (no undeclared reads); and cross-parameter constraints as prose in the route's `description` or `permission_callback` docblock — would make the validation gap in findings `php-pro-plugin-entry-point-audit-1` through `-3` a checkable rule for future spec cycles.

4. **Summary rewrite — `docker-exec-container-name-hardcoding-coupling` (current weight 2):** The lesson's current framing motivates centralising container names into `docker-config.ts`. The summary should additionally note that the lesson was self-documented as violated in `mass-migration-admin.spec.ts` with a justification that is factually inverted (hardcoding characterised as "consistency" when it diverges from the five-spec majority). Adding this counter-example to the lesson detail improves recognition of the misframe pattern.

5. **New lesson — spec-phase forward references must be retired at spec close:** The comments horizontal synthesis identifies a pattern in php-free-plugin (`php-free-plugin-comments-1`, `-2`) where forward-reference comments accurately described planned future work at authoring time but were not retired when that work completed. A lightweight lesson — "forward references to named spec phases (`wpi-4-2`, `ifm-7-x`) must be updated or removed in the commit that closes the referenced phase" — would prevent the misread risks documented in both findings.

---

## Section 3: Template Catalogue Recommendations

### Catalogue Coverage Observations

**High-value categories:**

- **error-handling-theater** produced verified findings in all 2 of its in-scope areas (both PHP plugins), with 9 total verified findings (2 medium, 5 low, 2 uncertain/low), and surfaced the highest-consequence operator-facing failure modes in the audit — silent config-break indistinguishable from config-absent, and DB failure returning HTTP 200. This is the highest signal-to-noise category for PHP plugin areas.
- **inconsistent-patterns** produced findings in all 4 of its in-scope areas (0 clean areas), the only category with a 4-of-4 presence. Finding density correlated directly with spec-cycle churn, confirming the category targets a real and recurring codebase pattern.
- **boundary-contract-drift** produced a cross-language causal chain across 2 in-scope areas, both with verified findings. Its value is non-redundant with type-check (the TS/PHP gap cannot be detected by static analysis).
- **entry-point-audit** produced the audit's only high-severity finding (`php-pro-plugin-entry-point-audit-1`), demonstrating that the category is capable of surfacing write-endpoint input-substitution risk that no other category covers.

**Low-signal categories:**

- **dead-code** (cross-cutting scope: `components-fields` only) returned zero findings in its cross-cutting area. The category is well-served by deterministic toolchain pre-filters (ts-prune, tsc --noUnusedLocals); its signal is confirmatory rather than discovery-oriented. Dead-code findings in non-cross-cutting areas (`components-ui`, `admin`, `src-lib`) are all low-severity export-visibility issues.
- **barrel-files** returned zero findings in its sole cross-cutting area (`components-fields`). The lesson (weight 3) is being observed. The category's value in future audits depends on whether the lesson continues to be observed; re-auditing periodically against this category is warranted but not urgent.
- **test-quality** returned a single low-severity finding in its sole cross-cutting area. The finding is a local outlier in an otherwise well-structured suite; the category produced no systemic signal in this audit run.
- **comments** returned findings in 1 of 2 areas (lib-migrations clean, php-free-plugin 2 low-severity findings). The findings form a recognisable pattern (stale spec-phase forward references) but are low-severity. The category's value in this audit is primarily documentary.

**Areas where the starter catalogue had thin coverage:**

- **PHP plugin areas audited for the first time:** This audit extended error-handling-theater, inconsistent-patterns, boundary-contract-drift, entry-point-audit, and comments onto PHP plugin areas. The recon agent had flagged that the catalogue lacks PHP-tagged categories. The extension was productive — both PHP areas produced the highest combined finding counts in the audit (13 in php-free-plugin, 10 in php-pro-plugin, total 23) — but the pre-filter commands and exclusion rationale differed from TypeScript equivalents, and the category prompt templates were not PHP-aware. This is the catalogue's most significant current gap.
- **Admin area (src/admin/):** The admin area was audited with error-handling-theater, dead-code, and inconsistent-patterns. The `declare const wp` fragmentation finding (`admin-inconsistent-patterns-1`) suggests that an **ambient-declaration-audit** category (checking for per-file `declare const` duplicates that should be centralised) would be high value for admin-island architectures. No such category exists in the current catalogue.

### Areas Audited

| Area | Categories Run | Finding Count (Verified) | Synthesis Notes |
|---|---|---|---|
| src-lib | dead-code, premature-abstraction-and-overengineering, error-handling-theater | 4 | All low; dead-code and error-handling clean; export-visibility minor pattern in historyManager.ts and globalSectionsApi.ts |
| components-fields | dead-code, inconsistent-patterns, barrel-files | 2 | 1 medium (GlobalSectionField hook-delegation bypass), 1 low (naming divergence); dead-code and barrel-files clean |
| components-ui | dead-code, inconsistent-patterns | 8 | 5 low dead-code (shadcn sub-primitives), 3 low inconsistent-patterns (all in sonner.tsx); generation-batch isolation root cause |
| admin | error-handling-theater, dead-code, inconsistent-patterns | 9 | All low; hot-spot in ScopeHandleSelect.tsx (two categories); declare const wp fragmentation across six island files |
| lib-migrations | comments, boundary-contract-drift | 1 | 1 medium (sectionPath parameter gap TS-side); comments clean despite dense inline documentation |
| tests-e2e | test-quality, inconsistent-patterns | 3 | 2 medium (lesson violations in premium migration specs, self-documented); 1 low (weak assertion) |
| php-free-plugin | error-handling-theater, inconsistent-patterns, comments, entry-point-audit | 13 | 2 medium (ConfigFileManager swallow cluster), 11 low; ConfigLoader.php is reference implementation for multiple violated conventions |
| php-pro-plugin | error-handling-theater, inconsistent-patterns, boundary-contract-drift, entry-point-audit | 10 | 1 high (post_id minimum constraint), 4 medium (boundary-contract-drift causal chain + DB silent failure), 5 low; RestController.php is hot spot across all four categories |
| project-aware | lessons-compliance | 2 | 2 medium (subprocess-injection lesson violated in two premium e2e specs); 59 of 61 lessons show no detected violations |

### Pattern Observations

**Customisation candidates:**

- The error-handling-theater category prompt could gain a PHP customisation layer that replaces TypeScript-centric pre-filter commands (try/catch patterns with TypeScript AST) with PHP equivalents: `catch (\Exception` with bare `return`/`continue`, `catch (\Throwable` with no `error_log()` or `addAdminNotice()`, and `json_decode(file_get_contents(` as a compound unguarded-read pattern.
- The entry-point-audit category could gain a REST-API customisation layer for PHP that focuses on `register_rest_route` `args` schema completeness: numeric `minimum`/`maximum` for write args, presence in `args` for all parameters read by the handler body, and cross-parameter constraint documentation.

**Context removal candidates:**

- The barrel-files category prompt includes context about how barrel files are commonly introduced via framework CLI scaffolding. In a project with an established, actively-observed lesson, this scaffolding-risk context is less relevant than a pre-filter re-run to confirm the lesson is still holding. The context could be condensed to a single sentence and the pre-filter made the primary step.
- The comments category prompt includes guidance for multi-area comparison that is unnecessary when only one area has findings. The single-area handling protocol in the horizontal synthesis managed this gracefully; the base prompt could make single-area behaviour explicit.

**Optional step candidates:**

- The pre-filter re-run step in dead-code verifier rounds is consistently redundant for TypeScript areas where `ts-prune` and `tsc --noUnusedLocals` are deterministic: the re-run reproduced identical output across three independent areas (`src-lib`, `components-fields`, `components-ui`). Making this step conditional ("re-run only if finder output was uncertain or generated more than 10 candidates") would reduce verifier round cost in clean areas.

**Handoff format candidates:**

- The boundary-contract-drift verifier handoffs benefited from an explicit "area boundary" note indicating which contract surfaces were visible from within the area and which were outside it. Making this a required section in the boundary-contract-drift verifier handoff format would improve the horizontal synthesist's ability to assemble the cross-area causal chain without re-reading both raw handoffs.

### Specific Recommendations

**Recommendation 1 (High priority)**
- Template path: `.context/praxis/audit/catalogue/` (new category or category extension)
- Change description: Add PHP-tagged variants of error-handling-theater and entry-point-audit categories, or add a PHP-language parameter to existing category prompts that swaps pre-filter commands, exclusion rationale, and positive-example references to PHP-idiomatic equivalents.
- Evidence: `php-free-plugin-error-handling-theater-1` through `-6`; `php-pro-plugin-error-handling-theater-1` through `-3`; `php-pro-plugin-entry-point-audit-1` through `-3`; `php-free-plugin-entry-point-audit-1`, `-2`. Both PHP plugin areas; 9 combined error-handling-theater findings, 5 combined entry-point-audit findings.
- Rationale: This audit extended language-agnostic categories onto PHP for the first time and produced the highest combined finding counts in the run. Without PHP-aware pre-filter commands and exclusion rationale, future PHP-area finders will require CLI discovery before arriving at the right command set. Formalising the PHP variants as explicit catalogue entries removes that friction.

**Recommendation 2 (High priority)**
- Template path: `.context/praxis/audit/catalogue/boundary-contract-drift` (format extension)
- Change description: Add a required "area boundary" section to the boundary-contract-drift verifier handoff format that explicitly enumerates which contract surfaces were in scope and which cross-language or cross-area surfaces were visible but outside the area boundary. The horizontal synthesist should be able to assemble the causal chain from the two verifier handoffs alone, without re-reading raw finder output.
- Evidence: `lib-migrations-boundary-contract-drift-1` and `php-pro-plugin-boundary-contract-drift-1`, `-2` — the full causal chain only becomes visible when the two area verticals are read together.
- Rationale: The cascading contract gap (`sectionPath` missing PHP parameter → array_merge workaround → underdeclared `PreviewFailure` wire shape) was correctly assembled by the horizontal synthesist, but required the out-of-scope observation from the lib-migrations vertical and the php-pro-plugin finding set to be read together. A structured handoff format would make this assembly deterministic.

**Recommendation 3 (Medium priority)**
- Template path: `.context/praxis/audit/catalogue/` (new category)
- Change description: Add an `ambient-declaration-audit` category targeting per-file `declare const` or `declare global` duplicates that should be centralised in a shared ambient declaration file. Apply this category to admin-island areas.
- Evidence: `admin-inconsistent-patterns-1` — six admin island files each carrying a local `declare const wp` type declaration with three diverging shapes.
- Rationale: The `declare const wp` fragmentation is not a standard inconsistent-patterns finding (it is about type-declaration architecture, not coding idiom choice) and would benefit from a targeted category with a deterministic pre-filter (`rg -n 'declare const'` scoped to an island area). No existing category covers this pattern.

**Recommendation 4 (Medium priority)**
- Template path: `.context/praxis/audit/catalogue/dead-code` (step modification)
- Change description: Make the verifier pre-filter re-run step conditional for TypeScript areas where ts-prune and tsc --noUnusedLocals are the primary pre-filters. Document the condition: "re-run only if finder output was uncertain, contained more than 10 candidates, or the finder noted a coverage gap."
- Evidence: Pre-filter re-runs in `src-lib`, `components-fields`, and `components-ui` all produced byte-identical output to the finder's candidate sets — three independent confirmations of determinism.
- Rationale: Reducing the mandatory re-run to a conditional step removes cost from verifier rounds in clean TypeScript areas without reducing coverage quality in uncertain or high-candidate-count cases.

**Recommendation 5 (Low priority)**
- Template path: `.context/praxis/audit/catalogue/comments` (prompt update)
- Change description: Add explicit single-area handling guidance to the comments category horizontal synthesis prompt. When only one of the in-scope areas has findings, the horizontal synthesist should follow a streamlined single-area-scoped protocol rather than attempting to identify cross-area patterns against a zero-finding peer.
- Evidence: The comments horizontal synthesis correctly handled the asymmetric finding distribution (lib-migrations clean, php-free-plugin 2 findings) and explicitly noted the single-area protocol — but the protocol was implicit from context, not stated in the category template.
- Rationale: Making the single-area protocol explicit reduces the risk of a future synthesist over-generalising from one-sided data.

---

## Recommendation: REQUEST_CHANGES

One high-severity finding (`php-pro-plugin-entry-point-audit-1` — missing `minimum: 1` constraint on the `post_id` write arg, causing `absint` to silently coerce a negative ID to a real post target for `update_post_meta` and `wp_save_post_revision`) warrants a near-term fix spec. Four medium-severity findings involving cross-language contract gaps and silent failure coercion at operator-visible integration seams (M-1 through M-4) should also be addressed in a fix spec alongside the high-severity item. The remaining medium-severity findings (M-5 through M-7) and the full low-severity roster are not blocking but should be scoped into the same or an adjacent fix spec.

The codebase is not in a state that warrants a BLOCK: no critical findings were verified, the TypeScript module graph is clean, static analysis exits zero, and the high-severity finding is bounded to a single REST route arg constraint rather than a systemic correctness failure. REQUEST_CHANGES is the correct verdict: the finding set is actionable and proportionate to a targeted fix spec, not a project-wide work stoppage.
