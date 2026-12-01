# Vertical Synthesis: src-hooks

**Area:** src-hooks (`src/hooks/`)
**Audit run:** 2026-06-12-1
**Recon plan reference:** `.context/praxis/audit/2026-06-12-1/recon-plan.yaml` (area: src-hooks, categories: dead-code, error-handling-theater; effort: low)
**Total verified findings:** 19 (16 dead-code + 3 error-handling-theater)
**Severity distribution:** 0 critical, 0 high, 7 medium, 12 low
**Confidence:** All 19 findings verified at high confidence; 0 uncertain; 0 contradicted

---

## Per-Category Sections

### dead-code

**Verified findings:** 16 | **Severity:** 0 critical, 0 high, 5 medium, 11 low

The dead-code sweep over `src/hooks/` returned 16 findings, all at high confidence with zero contradictions. The pattern is consistent across the entire category: exported TypeScript interfaces, types, and constants whose only external consumers are test files (not production components), or which have no external callers at all. No hook _function_ exports are dead; the hook functions themselves all have production callers confirmed by the verifier. The dead exports are the auxiliary types that accompany those functions.

The highest-severity cluster (medium) is the options interfaces (`UsePostSearchOptions`, `UseMenuListOptions`, `UseUserSearchOptions`, `UseTermSearchOptions`, `UseRegisteredShortcodesOptions`) flagged as `src-hooks-dead-code-1`, `src-hooks-dead-code-3`, `src-hooks-dead-code-7`, `src-hooks-dead-code-8`, `src-hooks-dead-code-10` in `areas/src-hooks/handoffs/verifier-dead-code.md`. Every one of these is self-contained: the declaring file is the sole location of all references beyond the declaration site. Production callers pass inline object literals without importing the interface.

The result-shape interfaces (`PostSearchResult`, `MenuResult`, `UserSearchResult`, `TermSearchResult`) flagged as `src-hooks-dead-code-2`, `src-hooks-dead-code-4`, `src-hooks-dead-code-9`, `src-hooks-dead-code-11` in `areas/src-hooks/handoffs/verifier-dead-code.md` follow the same pattern with a notable twist: their only external callers are test files. Production field components consume hook return values inline without importing the named result type.

`usePreview.ts` contributes two low-severity dead exports (`src-hooks-dead-code-12`, `src-hooks-dead-code-13`, `areas/src-hooks/handoffs/verifier-dead-code.md`): `UsePreviewOptions` is test-only and `UsePreviewReturn` has no external callers at all.

`useRegisteredShortcodes.ts` is the only file contributing to both dead-code and error-handling-theater categories (see Structural Patterns below). Its dead-code findings cover `WCE_QUERY_NAMESPACE` (`src-hooks-dead-code-5`) — a constant exported with an explicit rationale about cross-hook sharing that never materialised — plus `RegisteredShortcode` (`src-hooks-dead-code-6`), `UseRegisteredShortcodesOptions` (`src-hooks-dead-code-7`), all in `areas/src-hooks/handoffs/verifier-dead-code.md`.

`useGlobalSectionOrphanReconciliation.ts` holds the three remaining findings (`src-hooks-dead-code-14`, `src-hooks-dead-code-15`, `src-hooks-dead-code-16`, `areas/src-hooks/handoffs/verifier-dead-code.md`). These are the most structurally distinctive: `GlobalSectionRef`, `collectFromValues`, and `collectFromSections` were deliberately exported with an in-file comment ("Walk helpers — module-level, exported for testing") but have no production callers. The "exported for testing" pattern inflates the module's public API surface unnecessarily.

Verifier noted `coverage_gaps: []` — all unflagged exports in the area have confirmed production callers.

---

### error-handling-theater

**Verified findings:** 3 | **Severity:** 0 critical, 0 high, 2 medium, 1 low

Three findings survived verification, each documenting a distinct form of error suppression or inconsistency in the TanStack Query hooks that wrap WordPress REST endpoints.

`src-hooks-error-handling-theater-1` (`areas/src-hooks/handoffs/verifier-error-handling-theater.md`) is the highest-severity item in this category: `useRegisteredShortcodes` returns an `error` field that `ShortcodeField` (its sole production caller) drops entirely — the tag picker renders an empty dropdown on REST failure with no user-facing feedback, making a broken backend indistinguishable from a site with no registered shortcodes.

`src-hooks-error-handling-theater-2` (`areas/src-hooks/handoffs/verifier-error-handling-theater.md`) is a partial-suppression variant: `useSvgSprite` returns `loading` and `error` that `ButtonGroupField` and `ColorField` both drop, while `IconField` (the third caller) correctly consumes all three returns and renders error UI. The asymmetry is confirmed — one caller implements the complete pattern and two do not.

`src-hooks-error-handling-theater-3` (`areas/src-hooks/handoffs/verifier-error-handling-theater.md`) is a low-severity diagnostic-signal gap: four TanStack hooks (`usePostSearch`, `useUserSearch`, `useTermSearch`, `useMenuList`) use `.catch(() => ({}))` with no logging when the error response body fails JSON parsing, while the sibling `useRegisteredShortcodes` already implements a `console.warn` variant. This is an intra-area inconsistency within a bounded group of functionally similar hooks.

No pre-filter was defined for this category (declared `none`). No coverage gaps reported.

---

## Structural Patterns

**Pattern 1 — Uniform "options interface never imported" across TanStack Query hooks.** Five options interfaces across four files (`usePostSearch.ts`, `useMenuList.ts`, `useUserSearch.ts`, `useTermSearch.ts`, `useRegisteredShortcodes.ts`) are exported but internally referenced only at the function parameter site. Evidence: `src-hooks-dead-code-1`, `src-hooks-dead-code-3`, `src-hooks-dead-code-7`, `src-hooks-dead-code-8`, `src-hooks-dead-code-10` (`areas/src-hooks/handoffs/verifier-dead-code.md`). This is a systematic authoring pattern — the wpi-5-x TanStack Query migration likely exported these interfaces as part of a conventional hook-contract pattern that production callers never adopted because they pass inline object literals.

**Pattern 2 — Result-type interfaces test-only across TanStack Query hooks.** Four result-shape interfaces across the same four TanStack hooks (`PostSearchResult`, `MenuResult`, `UserSearchResult`, `TermSearchResult`) are exported but consumed only by test files. Evidence: `src-hooks-dead-code-2`, `src-hooks-dead-code-4`, `src-hooks-dead-code-9`, `src-hooks-dead-code-11` (`areas/src-hooks/handoffs/verifier-dead-code.md`). The production field components (`PostObjectField`, `LinkField`, `MenuField`, `UserField`, `TaxonomyField`) all import only the hook function and destructure results inline, never importing the named item type. This repeats across all four TanStack hooks as a group.

**Pattern 3 — `useRegisteredShortcodes.ts` as a hot spot spanning both categories.** This single file contributes three dead-code findings (`src-hooks-dead-code-5`, `src-hooks-dead-code-6`, `src-hooks-dead-code-7`, `areas/src-hooks/handoffs/verifier-dead-code.md`) and the highest-severity error-handling-theater finding (`src-hooks-error-handling-theater-1`, `areas/src-hooks/handoffs/verifier-error-handling-theater.md`). The dead-code findings include a constant exported on an intent-but-never-delivered sharing rationale. The error-handling finding shows that the same file, despite implementing the reference-quality `console.warn` pattern for body-parse errors, still allows its sole production caller to drop the returned `error` field entirely. The file is a maintenance concentration point.

**Pattern 4 — "Exported for testing" surface in `useGlobalSectionOrphanReconciliation.ts`.** Two helper functions (`collectFromValues`, `collectFromSections`) and one interface (`GlobalSectionRef`) are explicitly marked in source comments as exported for testability, but all three have zero production callers outside the module. Evidence: `src-hooks-dead-code-14`, `src-hooks-dead-code-15`, `src-hooks-dead-code-16` (`areas/src-hooks/handoffs/verifier-dead-code.md`). This is a distinct sub-pattern from the TanStack hook options/result types — it is a deliberate design choice that inflates the public API surface for test convenience rather than being an oversight.

---

## Area-Level Narrative

The `src/hooks/` layer is a medium-density maintenance debt area with 19 verified findings, all at medium or low severity, distributed across two categories with zero critical or high findings. The dominant pattern — accounting for 14 of 16 dead-code findings — is a systematic export over-declaration inherited from the wpi-5-x TanStack Query migration: the five hooks that wrap WordPress REST search and list endpoints each export options interfaces and result-shape interfaces that production callers never import, consuming them only via inline object literals and inferred types instead. The dead export surface is entirely low-risk (no runtime impact, no type unsafety) but accumulates as maintenance noise across a bounded, cohesive module group. The three error-handling findings sit in a different register: two involve production callers dropping returned error values from hooks that explicitly surface them (`useSvgSprite` in ButtonGroupField and ColorField; `useRegisteredShortcodes` in ShortcodeField), which creates invisible failure modes when REST endpoints return errors. The third finding exposes an intra-group inconsistency in error-response body-parse logging across four TanStack hooks relative to a sibling hook that already implements the correct pattern. `useRegisteredShortcodes.ts` is the only file appearing in both categories, and `useGlobalSectionOrphanReconciliation.ts` introduces a deliberate "exported for testing" pattern that adds public API surface without a production contract. The area was not covered in yesterday's audit and shows no git churn since the wpi-5-x migration closed, consistent with the recon plan's baseline assessment that these findings are static artefacts of that migration.

---

## Out-of-Scope Observations

No candidates were noted during synthesis that are not represented in the verifier files. No verifier file errors were detected.
