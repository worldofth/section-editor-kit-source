# Audit Recon Plan — 2026-06-12-1

**Audit:** 2026-06-12-1  
**Scope:** Full codebase  
**Date:** 2026-06-12  
**Prior audit:** 2026-06-11-1 (whole-project, same codebase state)

---

## Executive Summary

The baseline for this audit is byte-identical in signal quality to yesterday's audit (2026-06-11-1): type-check, lint, and build all pass clean. The only git change since yesterday's audit commit (`e110c6d0`) is commit `788be87f`, which modifies four framework template files inside `.frameworks/` and `.context/praxis/templates/` — no `src/`, `tests/`, `site/`, or `vite-plugins/` source files changed.

This means all verified findings from yesterday's audit are still present in the codebase. The proposed plan therefore concentrates on the highest-signal areas from yesterday — those with the densest actionable finding clusters — plus one gap area (`src/hooks/`) that was absent from yesterday's plan. Seven source files were sampled to confirm yesterday's signals are unchanged; sampling also identified `src/hooks/` as a layer not covered by any of yesterday's nine areas.

The plan proposes **7 areas** across 6 paths (plus the project-aware singleton). Three area pairs share a horizontal synthesis axis (`tests-e2e` + `php-free-plugin` + `php-pro-plugin` for `inconsistent-patterns`; `lib-migrations` + `php-pro-plugin` for `boundary-contract-drift`).

---

## Areas

### 1. admin — `src/admin/`

| Category | Applicability | Cross-cutting | Effort |
|---|---|---|---|
| dead-code | language: ts | false | medium |
| error-handling-theater | language-agnostic | false | medium |

**Area cross-cutting:** false  
**Area effort:** medium

Yesterday's audit produced seven verified dead-code findings in this area — the highest density of any area in the dead-code category. All seven were module-only exported interfaces in the `mass-migration/` sub-island (MassMigrationPage.tsx, ScopeHandleSelect.tsx, MassMigrationPendingChangeList.tsx, MassMigrationPreviewDialog.tsx) and `global-sections-list/` (RowActions.tsx, UsageListPopup.tsx). No source fix has landed (zero `src/` changes since the audit commit). `error-handling-theater` was also verified: the mass-migration island uses a raw `wp.apiFetch` global declaration rather than the bootstrapped apiFetch module used in the main editor, a pattern divergence with quality implications for the reducer's error surface.

---

### 2. tests-e2e — `tests/e2e/`

| Category | Applicability | Cross-cutting | Effort |
|---|---|---|---|
| test-quality | scope: **/*.test.{ts,tsx} | true | medium |
| inconsistent-patterns | language-agnostic | true | medium |

**Area cross-cutting:** true  
**Area effort:** medium

Yesterday's audit returned two medium-severity `inconsistent-patterns` findings: premium migration specs bypassing the `docker-config.ts` constant extraction that all other specs adopt, and `migrations-recursive-descent.spec.ts` using `execSync` alongside `execFileSync` while citing the `subprocess-injection-via-args-array` lesson in an inline comment — the awareness-without-resolution pattern. Test-quality findings also remain unaddressed. Cross-cutting because `inconsistent-patterns` here contributes to the codebase-wide spec-cycle boundary drift pattern confirmed across all four cross-cutting areas yesterday.

---

### 3. php-free-plugin — `site/web/app/plugins/wp-component-editor/`

| Category | Applicability | Cross-cutting | Effort |
|---|---|---|---|
| error-handling-theater | language-agnostic | true | medium |
| inconsistent-patterns | language-agnostic | true | medium |
| entry-point-audit | language-agnostic | true | medium |

**Area cross-cutting:** true  
**Area effort:** medium

Yesterday's audit produced verified findings in all three categories. `error-handling-theater`: `ConfigFileManager.php` silently suppresses parse errors without surfacing them through the `addAdminNotice()` path, leaving operators no visibility of configuration failures. `inconsistent-patterns`: reference-implementation asymmetry — `ConfigLoader.php` calls `addAdminNotice()` and uses `is-dismissible` on all notices; `ConfigFileManager.php` does neither. `entry-point-audit`: the plugin's hook-registration surface in `wp-component-editor.php` and `AdminPages.php` carries entry-point discipline issues flagged in yesterday's outputs. Cross-cutting because `inconsistent-patterns` contributes to the horizontal inconsistent-patterns synthesis.

---

### 4. php-pro-plugin — `site/web/app/plugins/wp-component-editor-pro/`

| Category | Applicability | Cross-cutting | Effort |
|---|---|---|---|
| error-handling-theater | language-agnostic | true | medium |
| inconsistent-patterns | language-agnostic | true | medium |
| entry-point-audit | language-agnostic | true | medium |

**Area cross-cutting:** true  
**Area effort:** medium

**Applicability note:** `boundary-contract-drift` (language: ts) was initially considered for this area to capture cross-language contract parity between `WCEPro\Migrations\Runner.php` and `src/lib/migrations/runner.ts`. The category's applicability is `language: ts` (TypeScript interfaces and types only) — it is not applicable to a PHP-only path. The rejected pair is recorded in Out-of-Scope Observations below. The TS-side contract parity is covered by the `lib-migrations` area's `boundary-contract-drift` entry.

Yesterday's audit produced verified findings in all three retained categories. `inconsistent-patterns`: three coexisting `permission_callback` idioms in `RestController::register()` from three distinct spec cycles, and `GlobalSectionsRepository.php`'s class-level docblock documenting `current_time('mysql', true)` as the UTC convention while sibling `UsageIndexer.php` uses `gmdate()` instead — a reference-implementation asymmetry pattern mirroring the free plugin. `error-handling-theater`: error surfaces in the migration and global-sections REST endpoints diverge in quality from the pattern established by earlier spec cycles. `entry-point-audit`: `Bootstrap.php`'s hook registration surface carries the same discipline questions as the free plugin's entry point. Cross-cutting because `inconsistent-patterns` contributes to the spec-cycle-drift horizontal synthesis axis.

---

### 5. lib-migrations — `src/lib/migrations/`

| Category | Applicability | Cross-cutting | Effort |
|---|---|---|---|
| boundary-contract-drift | language: ts | true | medium |
| comments | language-agnostic | true | medium |

**Area cross-cutting:** true  
**Area effort:** medium

Yesterday's audit produced verified findings in both categories. `boundary-contract-drift`: the TS/PHP contract at the `PendingChange` shape, migration-rule wire format, and runner input/output types was verified against the three most recent ifm phases; parity must be re-confirmed as the authoritative TS source of truth for the php-pro-plugin's horizontal synthesis. `comments`: `migrateSections.ts` carries unusually dense inline commenting including ifm-phase-specific rationale blocks; the category assesses whether these phase-tagged comments remain load-bearing documentation or have outlived their context. Sampled `migrateSections.ts` confirms the comment density is unchanged. Cross-cutting because boundary-contract-drift here is the TS side of the same contract that php-pro-plugin's boundary-contract-drift finder covers on the PHP side.

---

### 6. src-hooks — `src/hooks/`

| Category | Applicability | Cross-cutting | Effort |
|---|---|---|---|
| dead-code | language: ts | false | low |
| error-handling-theater | language-agnostic | false | low |

**Area cross-cutting:** false  
**Area effort:** low

This area was absent from yesterday's plan. The file inventory (lines 14–39) shows 15 hook files in `src/hooks/` (usePreview.ts, useGlobalSectionOrphanReconciliation.ts, useRegisteredShortcodes.ts, usePostSearch.ts, useOEmbedPreview.ts, useUserSearch.ts, useUndoRedoShortcuts.ts, useTermSearch.ts, useSvgSprite.tsx, useMigrationFailureDrain.ts, useMenuList.ts, useFieldVisibility.ts, useChildrenFieldValue.ts) all with paired test files. The wpi spec cycle added `useRegisteredShortcodes` and migrated `usePostSearch`, `useUserSearch`, and `useTermSearch` to TanStack Query hooks; hooks that wrapped raw apiFetch calls may have survived as dead exports. `error-handling-theater` applies because hooks wrapping apiFetch (useOEmbedPreview.ts, usePostSearch.ts, useUserSearch.ts, useTermSearch.ts, useMenuList.ts) present error surfaces that may drop errors silently or surface them inconsistently. Effort low: bounded layer with 15 files and paired tests; gap not covered in any prior audit.

---

### 7. project-aware — `project-aware`

| Category | Applicability | Cross-cutting | Effort |
|---|---|---|---|
| lessons-compliance | project-aware | false | low |

**Area cross-cutting:** false  
**Area effort:** low

The lessons index contains 61 lessons, with nine at weight 5 (fundamental): `data-layer-context-flow`, `review-fix-all-scope`, `out-of-scope-validation`, `handoff-runtime-read`, `test-failures-never-out-of-scope`, `regression-net-chain-pair-and-reachability`, `bundle-rebuild-precondition-for-typescript-regressions`, `playwright-spec-multi-layer-assertion-shape`, and `cross-source-schema-parity`. Yesterday's audit confirmed a `subprocess-injection-via-args-array` (weight 2) lesson violation in `migrations-recursive-descent.spec.ts` — still unaddressed. A fresh lessons-compliance pass assesses whether weight-5 lessons are reflected in current code patterns. The `lessons-compliance` category is project-aware and runs once for the full project at this singleton area entry, not per-area.

---

## Cross-cutting Flags

Two horizontal synthesis axes are active across this plan:

**TS/PHP contract axis (TS-side only):** `lib-migrations` (boundary-contract-drift). This area covers the TypeScript side of the `src/lib/migrations/` ↔ `WCEPro\Migrations\Runner` + `SectionDescent` contract. The PHP-side cannot receive `boundary-contract-drift` (language: ts restriction); the `php-pro-plugin`'s `inconsistent-patterns` finder will surface PHP-side divergences that manifest structurally. The TS-side finder will cross-reference the PHP sources directly when assessing contract coherence.

**Spec-cycle boundary drift axis:** `tests-e2e` (inconsistent-patterns) + `php-free-plugin` (inconsistent-patterns) + `php-pro-plugin` (inconsistent-patterns). Yesterday's audit confirmed this as the only category with a 4-of-4 area presence; this cycle's horizontal synthesis should confirm whether yesterday's remediation recommendations were acted on and whether additional drift instances are present.

---

## Sample Files Examined

| File | Reason for selection |
|---|---|
| `src/lib/migrations/migrateSections.ts` (lines 1–80) | Cross-language algorithmic core; lib-migrations area signal confirmation |
| `src/lib/apiFetchClient.ts` (lines 1–80) | Error-handling surface in src/lib/; prior audit reference point |
| `src/types/index.ts` (lines 1–80) | Core type module; dead-code surface assessment |
| `src/admin/mass-migration/MassMigrationPage.tsx` (lines 1–80) | Highest dead-code concentration from yesterday's audit |
| `tests/e2e/premium/kitchen-sink.spec.ts` (lines 1–80) | Primary e2e regression net; test-quality and inconsistent-patterns signal confirmation |
| `site/web/app/plugins/wp-component-editor/includes/RestController.php` (lines 1–80) | Free plugin error-handling and inconsistent-patterns signal confirmation |
| `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` (lines 1–80) | PHP migrations runner; boundary-contract-drift pairing with lib-migrations |

---

## Out-of-Scope Observations

**Applicability rejection — php-pro-plugin / boundary-contract-drift:**  
`boundary-contract-drift` has applicability `language: ts` (TypeScript interfaces and types only) and was rejected from the `php-pro-plugin` area (PHP-only path). The genuine cross-language contract parity concern is partially substituted: the TS-side contract is covered by `lib-migrations` / `boundary-contract-drift`; PHP-side structural divergences will surface via `inconsistent-patterns` (language-agnostic) in `php-pro-plugin`. A future catalogue entry with `language-agnostic` applicability scoped to cross-language algorithmic mirrors would be the complete vehicle for this concern.

**Source delta since yesterday's audit:**  
Commit `788be87f` modifies only `.context/praxis/templates/generator/audit-finder.md`, `.context/praxis/templates/generator/audit-verifier.md`, `.frameworks/praxis/routes/audit/SKILL.md`, and `.frameworks/praxis/routes/audit/categories/dead-code.md` — no `src/`, `tests/`, `site/`, or `vite-plugins/` files changed. All verified findings from yesterday's audit (2026-06-11-1) are still present in the codebase.

**Areas from yesterday not repeated in this plan:**  
`src/lib/`, `src/components/fields/`, `src/components/ui/` were audited yesterday with clean or low-density results. They are not repeated in this plan to avoid replicating results against unchanged source. If fixes land in those areas, a follow-on recon pass can re-scope them.

**components-fields narrow scope:**  
One verified medium-severity `inconsistent-patterns` finding from yesterday (GlobalSectionField.tsx bypassing the hook-delegation layer) is not covered by any area in this plan. If the step-2 gate reviewer judges this a gap, `src/components/fields/` can be added with a single-category set (`inconsistent-patterns`) without overlapping other area boundaries.

**Third-party exclusions:**  
`site/web/app/plugins/wordpress-seo/` (Yoast SEO vendor plugin) and `site/web/app/themes/twentytwentyfive/patterns/` (WordPress default theme) are excluded from all areas — these are third-party files not authored by the project team.

**packages/wpce-core exclusion:**  
`packages/wpce-core/src/` (four PHP files) is not given a standalone area; its contract surface is covered by `boundary-contract-drift` in the `php-pro-plugin` area.

---

*Recon agent: 2026-06-12. Deliverable written to `audit/2026-06-12-1/recon-plan.yaml` (authoritative) and `audit/2026-06-12-1/recon-plan.md` (this file). Consistency note: all data in this markdown is derived from the YAML; in case of discrepancy the YAML is the source of truth.*
