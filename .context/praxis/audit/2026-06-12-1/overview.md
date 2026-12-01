# Audit Overview — 2026-06-12-1

**Audit run:** 2026-06-12-1
**Date:** 2026-06-12
**Comparison run:** 2026-06-11-1 (byte-identical source, LSP evidence mechanism newly wired as default)
**Areas audited:** 10 (src-lib, components-fields, components-ui, admin, lib-migrations, tests-e2e, php-free-plugin, php-pro-plugin, src-hooks, project-aware)
**Total verified findings (all areas):** 102
**Severity distribution (all areas):** 0 critical, 5 high, 37 medium, 60 low

---

## Section 1: Code Findings

### Critical (C)

No critical findings were verified across any area in this audit run. No security vulnerabilities, data loss risks, or authentication bypass issues were surfaced by any vertical or horizontal synthesis.

---

### High (H)

**H1 — Pro-plugin RestController: RuntimeException discarded with non-capturing catch on write endpoints (php-pro-plugin)**

Findings `php-pro-plugin-error-handling-theater-1`, `php-pro-plugin-error-handling-theater-2`, `php-pro-plugin-error-handling-theater-3` (`areas/php-pro-plugin/handoffs/verifier-error-handling-theater.md`) document three global-sections CRUD handlers that catch `RuntimeException` constructed with `$wpdb->last_error` payloads and discard the error message entirely before it can reach the API consumer. Finding `-3` is the sharpest variant: PHP 8.0 non-capturing catch syntax (`catch (\RuntimeException)`) makes `$e->getMessage()` structurally unreachable, not merely ignored. On a write endpoint that calls `update_post_meta` and `wp_save_post_revision`, a DB-level failure is both uncatchable and unloggable. The horizontal error-handling-theater synthesis (`syntheses/horizontal/error-handling-theater.md`) confirms this is a cross-plugin pattern, but the pro-plugin severity is higher due to mutation consequences.

**H2 — Pro-plugin RestController: missing minimum:1 constraint on post_id write endpoint (php-pro-plugin)**

Finding `php-pro-plugin-entry-point-audit-1` (`areas/php-pro-plugin/handoffs/verifier-entry-point-audit.md`) documents that the `POST /wce/v1/migrations/apply` route lacks a `minimum: 1` constraint on `post_id`. `absint` silently coerces a negative value to a positive integer that may address a real unintended post for `update_post_meta` and `wp_save_post_revision`. The horizontal entry-point-audit synthesis (`syntheses/horizontal/entry-point-audit.md`) confirms this as the highest-severity entry-point finding across both PHP areas.

**H3 — Free-plugin ConfigFileManager: ParseException silently swallowed at constructor and directory-listing methods (php-free-plugin)**

Finding `php-free-plugin-error-handling-theater-1` (`areas/php-free-plugin/handoffs/verifier-error-handling-theater.md`) documents that `ConfigFileManager`'s constructor silently discards a `ParseException` from `.wce.yml` parsing, returning a configured=false object indistinguishable from the file-absent case. Findings `-2` and `-3` extend the same pattern into `listSections()` and `listPostTypes()` via bare `continue` on `ParseException`. `ConfigLoader` — the reference implementation for the identical operation — calls `addAdminNotice()` on the same failure class. The net effect is that an operator facing the setup wizard receives no indication their config is malformed. The horizontal synthesis confirms this as the sole high-severity instance in the free-plugin (vs. the pro-plugin's three high-severity write-endpoint discards).

**H4 — Admin area: background preview refresh has empty catch body (admin)**

Finding `admin-error-handling-theater-2` (`areas/admin/handoffs/verifier-error-handling-theater.md`) documents that the background preview re-fetch fired after every per-row mass-migration action (Accept / Delete Value / Edit) has an empty catch body. A failed refresh leaves the operator viewing stale pending-changes data with no diagnostic signal, creating a misleading state where outstanding migrations cannot be distinguished from already-applied ones. This is the most operationally consequential error-handling-theater finding in the TypeScript layer.

**H5 — Pro-plugin migrations/apply route: section_path absent from args schema (php-pro-plugin)**

Finding `php-pro-plugin-entry-point-audit-2` (`areas/php-pro-plugin/handoffs/verifier-entry-point-audit.md`) documents that `section_path` is read and used by the migrations/apply handler but is absent from the route's `args` schema, leaving it unvalidated and invisible to schema introspection. The horizontal entry-point-audit synthesis groups this with the systemic undeclared-precondition pattern across both PHP areas.

---

### Medium (M)

Medium findings are grouped by cross-area pattern rather than enumerated per-finding.

**Error-handling theater — free-plugin REST and admin layer (7 findings across php-free-plugin and admin)**

`AdminPages::renderEditPage()` catch silently falls back to an empty editor state on config read failures (`php-free-plugin-error-handling-theater-4`). Free-plugin `RestController` section-render endpoint discards `\Throwable` context from the machine-to-machine response (`php-free-plugin-error-handling-theater-5`). Pro-plugin `UsageIndexer` unchecked `$wpdb->insert()` loop silently drops usage tuples (`php-pro-plugin-error-handling-theater-4`). Admin `ScopeHandleSelect.tsx` catch omits the error parameter entirely, always displaying a static fallback string (`admin-error-handling-theater-3`). Admin `MassMigrationPendingChangeList.tsx` bare catch returning `''` from JSON serialisation can cause an operator to unknowingly submit a blank override (`admin-error-handling-theater-4`).

**Entry-point boundary validation gaps — both PHP areas (2 findings)**

`AdminPages::renderEditPage()` passes unsanitised `$_GET['type']` to four downstream branch points including a hidden form field driving `handleSubmission()` (`php-free-plugin-entry-point-audit-2`). The `section` XOR `content-type` precondition on the migrations/preview route is runtime-enforced in the handler but absent from the args declaration (`php-pro-plugin-entry-point-audit-3`, medium confidence).

**Inconsistent-patterns — spec-cycle boundary drift, all four cross-cutting areas (6 medium findings)**

`GlobalSectionField.tsx` is the sole field bypassing hook-delegation for REST fetching while five peers delegate to named hooks (`components-fields-inconsistent-patterns-1`). Four premium migration specs bypass the centralised `shared/docker-config.ts` constant (`tests-e2e-inconsistent-patterns-1`). `migrations-recursive-descent.spec.ts` mixes `execSync` and `execFileSync` in the same block despite an inline comment citing the subprocess-injection lesson (`tests-e2e-inconsistent-patterns-2`). `ConfigFileManager` diverges from `ConfigLoader`'s notice-on-failure contract for the identical operation in both categories simultaneously (`php-free-plugin-inconsistent-patterns-1`, `-2`). `RestController.php` hosts three coexisting `permission_callback` idioms from three distinct spec cycles without consolidation (`php-pro-plugin-inconsistent-patterns-1`). The horizontal inconsistent-patterns synthesis confirms no source changes since 2026-06-11-1 — the same 4-of-4 pattern persists across a second complete audit cycle with no remediation landed.

**Boundary-contract drift — TS/PHP sectionPath mismatch (lib-migrations)**

Finding `lib-migrations-bcd-1` (`areas/lib-migrations/handoffs/verifier-boundary-contract-drift.md`) documents a structurally incompatible dual-population of `MigrationFailure.sectionPath`: the TS side sets `[sectionHandle, sectionId]` while the PHP `RestController` overwrites the field with a `SectionDescent` breadcrumb beginning with a containing-field handle, causing `useMigrationFailureDrain` to display misleading section names in failure toasts for PHP-originated migration runs. The parity fixture pins only the empty-path case; the mismatch is structurally undetected. Invisible to TypeScript's type checker due to `Path = (string | number)[]` permissiveness.

**Comments — live-code-as-retired and phantom-consumer docblocks (php-free-plugin, 2 findings)**

`PreviewController.php`'s docblock frames `renderEnvelope()` as an "old approach" while it is still actively called at line 418 (`php-free-plugin-comments-1`). The `wce_extension_registry()` comment names free-plugin consumers that rg confirms never exist (`php-free-plugin-comments-2`). Both create a meaningful correctness risk for future maintainers and code-archaeology sessions.

**Dead-code — components-ui custom-addition cluster (4 medium findings)**

`PopoverHeader`, `PopoverTitle`, `PopoverDescription` in `popover.tsx` are project-local wrappers added beyond the standard Radix primitives and never consumed (`components-ui-dead-code-1`, `-2`, `-3`). Four custom component files export props interfaces (`SearchComboboxProps`, `TimePickerProps`, `MultiSelectOption`/`MultiSelectProps`, `ComboboxSelectProps`) that no external module imports — field wrappers using these components cannot type-check against their published contracts (`components-ui-dead-code-4` through `-7`).

**Dead-code — src-hooks options interfaces and lessons-compliance (7 medium findings)**

Five options interfaces across four TanStack Query hook files (`UsePostSearchOptions`, `UseMenuListOptions`, `UseUserSearchOptions`, `UseTermSearchOptions`, `UseRegisteredShortcodesOptions`) are exported but never imported by production callers (`src-hooks-dead-code-1`, `-3`, `-7`, `-8`, `-10`). Two lessons-compliance medium findings in `tests/e2e/premium/` (`project-aware-lessons-compliance-1`, `-2`) confirm that the subprocess-injection lesson is violated across 6 and 33 `execSync` call sites respectively in `migrations-recursive-descent.spec.ts` and `mass-migration-admin.spec.ts`.

**Dead-code and error-handling — src-hooks dropped error values (2 medium findings)**

`useRegisteredShortcodes` returns an `error` field that its sole production caller `ShortcodeField` drops entirely, making a broken backend indistinguishable from a site with no registered shortcodes (`src-hooks-error-handling-theater-1`). `useSvgSprite` error state is dropped by `ButtonGroupField` and `ColorField` while `IconField` correctly renders error UI — a confirmed asymmetry across three callers of the same hook (`src-hooks-error-handling-theater-2`).

**Admin — cross-layer dead artefact (admin, 1 medium-adjacent note)**

`admin-dead-code-10` documents `themeStylesheetUrl` in the `window.wcpMassMigration` augmentation as dead since ifm-7.6-6 but still injected by PHP `wp_localize_script` and still set in the test fixture — a three-layer cross-language dead artefact with an inline comment recording the spec phase that removed the consumption without triggering cleanup.

---

### Low (L)

Approximately 60 low-severity findings are distributed across eight areas. The dominant shape is unused TypeScript `export` keywords on interfaces and type aliases whose callers have zero or one consumer. By area: src-lib (5 low), components-fields (5 low), components-ui (13 low — 10 shadcn-vendored sub-component residue and 3 inconsistent-patterns style deviations in `sonner.tsx`/`skeleton.tsx`), admin (14 low dead-code findings — 12 module-scoped Props interfaces, plus the `RowActionsProps.editUrl` dead prop with live callers), lib-migrations (2 low comments findings), tests-e2e (1 low test-quality assertion-depth gap in `triage-summariser.test.ts`), src-hooks (11 low — result-shape interfaces test-only, `usePreview` dead exports, "exported for testing" helpers in `useGlobalSectionOrphanReconciliation.ts`), php-free-plugin (4 low), php-pro-plugin (1 low). No low-severity finding across any area has a runtime component.

---

### Process Observations

#### Common Friction Points

The LSP wiring introduced for this run resolved false negatives that text-search heuristics produced in the prior run (2026-06-11-1). The src-hooks area (19 findings) was not covered in the prior run — the LSP's ability to enumerate exported symbols and run `findReferences` against a compiled type graph enabled its first-ever sweep. The admin area added five findings beyond the prior run's count. The src-lib area surfaced a new interface-with-one-implementation finding (`src-lib-premature-abstraction-and-overengineering-5`, `HistoryManager`) that the prior text-search pass missed. These three LSP-exclusive signal gains confirm that the evidence-mechanism upgrade is the primary differentiator between the two runs, not codebase changes.

One synthesis file (php-free-plugin vertical) was revised mid-cycle after a recon-plan bookkeeping error incorrectly placed `comments` in the out-of-scope list; the revision gate added four findings and corrected the area totals. This single revision did not trigger a full synthesis-review re-run.

#### Effective Patterns

The verifier pre-filter pattern (deterministic `rg` or LSP sweep generating a bounded candidate set with confirmed empty residue) worked consistently across all 10 areas. Zero finder findings were contradicted outright by the verifier in any area — the finder-to-verifier transition maintained high confidence end-to-end. The `coverage_gaps: []` annotation in verifier files provided unambiguous confirmation of exhaustive pre-filter coverage and simplified synthesis aggregation. The horizontal syntheses correctly identified the inconsistent-patterns and error-handling-theater categories as systemic cross-area patterns without overstating single-area findings.

#### Prompt Improvement Recommendations

The recon-plan bookkeeping pattern that placed `comments` out of scope for php-free-plugin despite the step-2 gate decision approving it is a recurring risk when out-of-scope fields are manually authored rather than derived from the gate decision programmatically. A prompt addition to the vertical synthesis template reminding agents to cross-check the `step-2 gate decision` file before populating the out-of-scope section would prevent this class of revision.

---

## Section 2: Lesson Recommendations

### Lesson Compliance Observations

**Followed — subprocess-injection-via-args-array (weight 2):** The lesson is applied in `tests/e2e/premium/migrations-content-type-tabs.spec.ts`, which uses `execFileSync` throughout with container names from `docker-config.ts` — a confirmed compliant reference in the same directory as the two violations. The lesson is also partially applied in `migrations-recursive-descent.spec.ts` (the JSON-argument call), demonstrating awareness. Source: `areas/project-aware/handoffs/verifier-lessons-compliance.md`.

**Violated — subprocess-injection-via-args-array (weight 2):** Two findings (`project-aware-lessons-compliance-1`, `project-aware-lessons-compliance-2`) confirm violations in `tests/e2e/premium/migrations-recursive-descent.spec.ts` (6 `execSync` call sites with runtime interpolation, inline comment citing the lesson) and `tests/e2e/premium/mass-migration-admin.spec.ts` (33 `execSync` call sites, no awareness marker). The awareness-without-full-resolution pattern in `migrations-recursive-descent.spec.ts` is distinctive: the author applied the lesson to the most obviously risky call and did not carry it through uniformly.

**Not autonomously checkable — export-discipline lessons:** No dedicated lesson exists in the corpus to cover the systematic over-exposure of TypeScript interface exports that is the dominant finding pattern across six areas (src-lib, components-fields, components-ui, admin, src-hooks, and implicitly hooks area). This represents a lesson gap rather than a compliance gap.

**Not autonomously checkable — error-surfacing at REST boundaries:** No dedicated lesson covers the pattern of constructing `RuntimeException` with `$wpdb->last_error` and then discarding the exception at the REST response boundary. The high concentration in both PHP plugin `RestController` implementations suggests this warrants a lesson.

### Suggested Actions

- **New lesson:** "TypeScript export discipline — interfaces and types that accompany a component or hook should not carry `export` unless at least one external module imports them. The TypeScript compiler does not enforce this; use LSP `findReferences` or a dead-export scanner during review." Category: architecture. Weight: 2. Evidence: 60+ low-to-medium findings across six areas in two consecutive audit runs from the same root cause. This is the highest-volume single-pattern finding in the entire run.

- **New lesson:** "PHP REST boundary error surfacing — `RuntimeException` objects constructed with `$wpdb->last_error` payloads must not be discarded at the REST response boundary. The catch site should at minimum log the message; preferably it should include a sanitised error payload in the WP REST `WP_Error` response. Non-capturing catch syntax (`catch (\RuntimeException)`) is prohibited on DB-backed endpoints." Category: architecture. Weight: 3. Evidence: `php-pro-plugin-error-handling-theater-1`, `-2`, `-3` (high severity) and cross-plugin pattern confirmed by horizontal synthesis.

- **New lesson:** "Test docker-exec discipline — `execSync` with runtime-value template interpolation is prohibited in e2e test docker-exec calls; use `execFileSync` with an explicit args array. Apply this uniformly to all call sites in a file, not only to the most obviously risky one." Category: testing. Weight: 2. Evidence: `project-aware-lessons-compliance-1`, `project-aware-lessons-compliance-2`; the awareness-without-full-resolution pattern in `migrations-recursive-descent.spec.ts` shows that a partial-application exemption is being inadvertently created. The existing `subprocess-injection-via-args-array` lesson may need its summary rewritten to explicitly prohibit partial application within a single file.

- **Weight adjustment:** Increase `subprocess-injection-via-args-array` from weight 2 to weight 3. Two consecutive audit runs have found violations in the same premium test sub-group; the lesson is being applied selectively, and the two-run persistence without remediation is a signal the lesson's prescribed weight under-represents the risk. Evidence: two audit cycles with the same two finding files, 39 combined call sites.

- **Summary rewrite:** The existing `subprocess-injection-via-args-array` lesson summary should be updated to include an explicit prohibition on partial-file application: "This lesson requires uniform application across all call sites in a file — applying it to one call and leaving adjacent structurally identical calls unremediated does not satisfy the lesson." Evidence: `project-aware-lessons-compliance-1` (inline comment citing the lesson, partial fix only).

---

## Section 3: Template Catalogue Recommendations

### Catalogue Coverage Observations

**High-value categories this run:**
- `dead-code` — produced verified findings in every area where it was applied (5 of 5 non-cross-cutting areas, plus the 1 cross-cutting area), totalling 50+ findings. The LSP-powered evidence mechanism is the key enabler; text-search alone cannot reliably enumerate exported symbols with zero external callers.
- `error-handling-theater` — produced findings in both PHP areas at high and medium severity, and in the TypeScript admin area at medium severity. The horizontal synthesis confirmed a systemic cross-plugin pattern.
- `inconsistent-patterns` — clean 4-of-4 cross-cutting-area coverage, with findings in every in-scope area for a second consecutive run. The highest-signal category for identifying spec-cycle boundary drift.

**Lower-signal categories this run:**
- `barrel-files` — returned zero findings in its single in-scope area, confirming the project's no-barrel-exports convention is intact. Provides audit assurance, not remediable content.
- `test-quality` — one low-severity finding in one area. As a single-area cross-cutting category with low signal density, it functions better as an area-specific quality check than a dedicated cross-cutting sweep.
- `comments` — medium signal in php-free-plugin (2 medium findings on live-code-as-retired and phantom consumers), low signal in lib-migrations (2 low). The medium-severity findings in php-free-plugin were the only comments findings with meaningful maintainability impact.

**Coverage gaps:**
- `src/hooks/` was not audited in the prior run (2026-06-11-1). The LSP now enables it. The 19 findings returned — all from dead-code and error-handling categories — confirm that the area warranted inclusion and that the LSP is necessary to audit hook-export surfaces.
- PHP `boundary-contract-drift` was rejected on applicability grounds (PHP-only area, no TS/PHP boundary). The recon plan's substitute approach (using `inconsistent-patterns` to capture related PHP-side concerns) was effective.
- No category currently covers the "exported-for-testing" surface inflation pattern identified in `useGlobalSectionOrphanReconciliation.ts` (`src-hooks-dead-code-14`, `-15`, `-16`). This is a sub-pattern of dead-code but is structurally distinct: the exports are intentional design choices that inflate the public API for test convenience.

### Areas Audited

| Area | Categories Run | Finding Count (Verified) | Synthesis Notes |
|---|---|---|---|
| src-lib | dead-code, premature-abstraction-and-overengineering, error-handling-theater | 9 (4M, 5L) | No high/critical; dominant pattern is export-visibility over-exposition in `historyManager.ts` and `globalSectionsApi.ts`. |
| components-fields | dead-code, inconsistent-patterns, barrel-files | 6 (1M, 5L) | Barrel-files clean. One medium outlier: `GlobalSectionField.tsx` bypassing hook-delegation layer. |
| components-ui | dead-code, inconsistent-patterns | 17 (4M, 13L) | Highest dead-code count among TS areas. Dual-origin pattern: custom-addition vs. shadcn-residue dead exports. |
| admin | dead-code, error-handling-theater, inconsistent-patterns | 17 (3M, 14L) | `MassMigrationPage.tsx` hot spot across two categories. Cross-layer dead artefact (`themeStylesheetUrl`). |
| lib-migrations | boundary-contract-drift, comments | 3 (1M, 2L) | Single medium finding: TS/PHP `sectionPath` mismatch producing misleading failure toasts. Parity-fixture gap. |
| tests-e2e | test-quality, inconsistent-patterns | 3 (2M, 1L) | All three findings persist unchanged from 2026-06-11-1. Premium migration sub-group hot spot. |
| php-free-plugin | error-handling-theater, inconsistent-patterns, comments, entry-point-audit | 16 (1H, 9M, 6L) | `ConfigFileManager.php` hot spot across two categories. Misleading docblocks in two files. |
| php-pro-plugin | error-handling-theater, inconsistent-patterns, entry-point-audit | 10 (4H, 4M, 1L-1M) | `RestController.php` hot spot across all three categories. Write-endpoint safety + observability cluster. |
| src-hooks | dead-code, error-handling-theater | 19 (7M, 12L) | First-ever audit of this area; LSP-enabled. TanStack Query migration export over-declaration is the dominant pattern. |
| project-aware | lessons-compliance | 2 (2M) | Both findings in `tests/e2e/premium/`. Same lesson, same sub-directory, reference implementation co-located. |

### Pattern Observations

- **Customisation candidates:** The `dead-code` category template may benefit from a customisation step for hook areas that distinguishes "test-only consumer" from "no consumer" exports — the src-hooks area produced 4 findings where tests are the sole external caller, which is a structurally distinct sub-pattern with different remediation logic (remove export vs. retain export and accept test coupling) from pure zero-consumer exports.

- **Context removal candidates:** The `boundary-contract-drift` category produced findings only in `lib-migrations` and was inapplicable to the two PHP areas. Its recon-plan derivation as `cross_cutting: true` for lib-migrations while being rejected for php-free-plugin and php-pro-plugin means the horizontal synthesis was necessarily single-area scoped. The recon plan derivation rule may over-include PHP areas for this category; a per-language applicability guard in the category template would reduce inapplicability noise.

- **Optional step candidates:** The `barrel-files` category in `components-fields` returned zero findings in both this run and the prior run. If barrel-files was applied to this area in a future run and the project's no-barrel-exports convention is already enforced by CI lint, it becomes an optional-or-skip candidate for areas where the convention is machine-enforced.

- **Handoff format candidates:** The vertical synthesis revision pattern (php-free-plugin revised mid-cycle after a recon-plan out-of-scope bookkeeping error) shows that the handoff format does not have a mandatory cross-check step against the `gates/step2-decision.md` file before the out-of-scope section is authored. Adding a step to the vertical synthesis template that reads the step-2 gate decision and derives the in-scope/out-of-scope split programmatically — rather than relying on the agent's memory of the recon plan — would prevent this class of revision.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template:** `.context/praxis/templates/generator/audit-vertical-synthesis.md` (or equivalent vertical synthesis template)
- **Change:** Add an explicit mandatory step before authoring the out-of-scope section: "Read `gates/step2-decision.md` and derive the in-scope category list directly from the gate decision. Do not rely on the recon plan alone. If any discrepancy exists between the gate decision and the recon plan, the gate decision is authoritative."
- **Evidence:** php-free-plugin vertical synthesis was revised mid-cycle because `comments` was placed in the out-of-scope section despite the step-2 gate decision explicitly approving it. The revision added 4 findings and required updated totals and narrative.
- **Rationale:** The gate decision file is the authoritative in-scope list post-step-2; requiring agents to read it at synthesis time eliminates the bookkeeping error class entirely.

**Recommendation 2** (priority: medium)
- **Template:** `.context/praxis/templates/generator/audit-recon-plan.md` (or recon plan derivation template)
- **Change:** Add a per-language applicability filter for `boundary-contract-drift` — the category should only be derived for areas with a confirmed TS/PHP boundary. Areas that are PHP-only or TS-only should be excluded deterministically during recon-plan generation, not at the verifier stage.
- **Evidence:** `boundary-contract-drift` was rejected on applicability grounds for `php-pro-plugin` (PHP-only area) in this run and the prior run. The rejection is correct, but consuming a verifier step to confirm inapplicability is a process cost.
- **Rationale:** Early exclusion at recon-plan time eliminates inapplicability rejections at the verifier layer, improving sweep efficiency.

**Recommendation 3** (priority: medium)
- **Template:** `.context/praxis/templates/generator/audit-finder-dead-code.md` (or dead-code finder template)
- **Change:** Add a sub-pattern step for hook areas: after the standard `findReferences` pass, additionally classify each dead export as (a) zero-consumer, (b) test-only consumer, or (c) production-singleton. The remediation guidance differs per sub-pattern — (a) is always remove; (b) requires a judgment call on test coupling; (c) may be an interface-with-one-implementation pattern that belongs in `premature-abstraction-and-overengineering` instead.
- **Evidence:** src-hooks area produced 4 result-shape interfaces with test-only callers (`src-hooks-dead-code-2`, `-4`, `-9`, `-11`) and 3 "exported for testing" helpers (`src-hooks-dead-code-14`, `-15`, `-16`), all of which required narrative disambiguation in the synthesis that a structured sub-pattern classification would have made mechanical.
- **Rationale:** The sub-pattern classification improves fix-spec precision by avoiding a single "remove export" instruction being applied uniformly across findings with different remediation logic.

**Recommendation 4** (priority: low)
- **Template:** `.context/praxis/templates/generator/audit-horizontal-synthesis.md` (or horizontal synthesis template)
- **Change:** For single-area categories (barrel-files, dead-code, boundary-contract-drift, test-quality in this run), add a "Single-Area Coverage Note" section that explicitly records why only one area was in scope, whether additional areas were evaluated but excluded, and what a two-area run would require. This makes the limitation visible to the overview layer without requiring it to re-derive the recon-plan derivation logic.
- **Evidence:** Four of the eight horizontal syntheses in this run were single-area scoped. All four correctly handled this limitation, but each did so with slightly different framing. A canonical section shape would standardise the handling.
- **Rationale:** The overview layer can ingest the coverage limitation directly from the horizontal synthesis without needing to cross-reference the recon plan.

---

## Recommendation: REQUEST_CHANGES

This audit run surfaces five high-severity findings — no critical findings, but the five highs are operationally consequential and warrant a scoped fix spec before the next major feature cycle:

1. Three high-severity `RuntimeException` discards at pro-plugin write endpoints (`php-pro-plugin-error-handling-theater-1`, `-2`, `-3`), including a non-capturing catch that makes `$e->getMessage()` structurally unreachable.
2. A missing `minimum: 1` constraint on a migration write-endpoint `post_id` where `absint` coercion can silently direct a mutation to an unintended post (`php-pro-plugin-entry-point-audit-1`).
3. A high-severity `ConfigFileManager` constructor swallowing `ParseException` and leaving operators with no diagnostic signal during the setup wizard flow (`php-free-plugin-error-handling-theater-1`).

The medium-severity cluster is substantial (37 verified medium findings) but no individual finding outside the three PHP error-handling highs and the two entry-point highs constitutes a blocker. The dominant codebase-wide patterns — systematic TypeScript export over-declaration across six areas (50+ low-to-medium findings), inconsistent-patterns persisting across a second audit cycle in all four cross-cutting areas, and the lessons-compliance violations in the premium test sub-group — are all bounded, mechanical, and addressable in a single fix-dispatch without architectural risk.

The TS/PHP `sectionPath` boundary-contract mismatch (`lib-migrations-bcd-1`) producing misleading failure toasts in PHP-originated migration runs is the one medium finding that approaches operational impact at the user level; it should be included in the fix-dispatch scope.

**APPROVE** is not warranted because the five high findings include write-endpoint safety gaps and a setup-wizard silencing scenario that should be closed with documented remediation before new spec work accumulates on top of them.

**BLOCK** is not warranted because no finding constitutes a security vulnerability, data loss risk, or authentication bypass — the highs are observability and input-validation gaps on admin-authenticated endpoints, not attack surfaces accessible without privileged access.

Verdict: **REQUEST_CHANGES** — scope a fix spec targeting the five high-severity findings (pro-plugin RestController error-handling and entry-point validation cluster; free-plugin ConfigFileManager ParseException silencing) and the `lib-migrations` `sectionPath` parity-fixture gap. The medium-density inconsistent-patterns and dead-code backlogs may be batched into a separate cleanup pass once the high-severity items are closed.
