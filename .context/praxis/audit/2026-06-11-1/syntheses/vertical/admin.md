# Vertical Synthesis — admin

**Area path:** `src/admin/`
**Audit:** 2026-06-11-1
**Recon plan reference:** `audit/2026-06-11-1/recon-plan.yaml` (area: admin, effort: medium)
**Categories audited:** error-handling-theater, dead-code, inconsistent-patterns
**Total verified findings:** 9
**Severity distribution:** 0 critical, 0 high, 0 medium, 9 low

---

## Per-Category Sections

### error-handling-theater

**Verified findings:** 1 (low severity, high confidence)
**Coverage gaps:** None identified by verifier.

The single verified finding, `admin-error-handling-theater-1` (`areas/admin/handoffs/verifier-error-handling-theater.md`), is in `src/admin/mass-migration/ScopeHandleSelect.tsx` at lines 202–205: a `.catch()` block dispatches an opaque `{ status: 'error' }` action that silently discards the actual error message, status code, and stack. The `FetchState` type carries no `message` field, so the error UI can only display a hardcoded fallback string regardless of whether the failure was a transient network error, a 403 nonce expiry, or a 500 server fault.

The two MassMigrationPage.tsx candidates the finder evaluated were correctly excluded: both swallowed errors are inline-documented as intentional (badge informational call and background refresh), and the verifier confirmed those exclusions against the live source. The verifier noted no coverage gaps.

### dead-code

**Verified findings:** 7 (all low severity, all high confidence)
**Coverage gaps:** None.

The finder produced 7 findings, all verified against live source with pre-filter re-run confirming byte-identical output. All 7 are unnecessary `export` modifiers on types or interfaces that have no external consumers: three on `MassMigrationPage.tsx` (`admin-dead-code-1` `ApplyAllResponse`, `admin-dead-code-2` `PreviewFailure`, `admin-dead-code-3` `MassMigrationPageProps`), two on `ScopeHandleSelect.tsx` (`admin-dead-code-4` `ScopeKind`, `admin-dead-code-5` `ScopeHandleItem`), and one each on `RowActions.tsx` and `MassMigrationPreviewDialog.tsx`. The most structurally notable is `admin-dead-code-6` (`areas/admin/handoffs/verifier-dead-code.md`) in `RowActions.tsx`: `editUrl` is declared in `RowActionsProps`, passed by callers (including tests), and silently discarded inside the component — a refactor artefact where PHP markup now provides the Edit link, leaving the prop accepted but never read. Finding `admin-dead-code-7` (`areas/admin/handoffs/verifier-dead-code.md`) in `MassMigrationPreviewDialog.tsx` is the only cross-language dead-code item: `themeStylesheetUrl` in the window global type augmentation is self-documented as "no longer consumed" since ifm-7.6-6, yet the PHP plugin still injects it via `wp_localize_script` and the test fixture still sets it.

The verifier's two excluded candidates (UsageListPopupProps and SectionsListUsageButtonProps) were structurally appropriate exclusions: both are props interfaces used structurally by callers through JSX without direct type import.

### inconsistent-patterns

**Verified findings:** 1 (low severity, high confidence)
**Coverage gaps:** None.

Finding `admin-inconsistent-patterns-1` (`areas/admin/handoffs/verifier-inconsistent-patterns.md`) is the single verified finding: the `declare const wp` type declaration for `wp.apiFetch` is duplicated across six admin island files with three diverging shapes — a four-field shape (path, method, data, parse) in `RowActions.tsx`, a three-field shape (path, method as `string`, data as `Record<string,unknown>`) in `MassMigrationPage.tsx` and `MassMigrationPendingChangeList.tsx`, and a one-field (path only) shape in `UsageListPopup.tsx` and `SectionUsageList.tsx`. The absence of a shared ambient declaration file means a contributor adding a call requiring the `parse?: boolean` field to a file whose local declaration omits it will encounter a type error with no discoverable canonical source.

The verifier's pre-filter re-run (`rg -n 'declare const wp' src/admin/ -g '*.tsx'`) produced byte-identical output to the finder's, confirming all six file hits. The finder's exclusions of the async-flow and try/catch groups were corroborated by the re-run.

---

## Structural Patterns

**Pattern 1 — ScopeHandleSelect.tsx as a two-category hot spot.**
`src/admin/mass-migration/ScopeHandleSelect.tsx` is the only file in the admin area that appears in two separate categories' verified findings: it holds `admin-dead-code-4` and `admin-dead-code-5` (two unexported-but-exported type declarations, `ScopeKind` and `ScopeHandleItem`) from `areas/admin/handoffs/verifier-dead-code.md`, and `admin-error-handling-theater-1` from `areas/admin/handoffs/verifier-error-handling-theater.md` (an opaque catch block with no error diagnostic path). This file was created in a single large commit during ifm-7.7-1 (SectionHandleSelect generalised into ScopeHandleSelect) and has 9 changes in the git stat — a high-churn creation under time pressure that left both type-export hygiene and error-state diagnostic completeness unfinished.

**Pattern 2 — mass-migration sub-island accounts for the large majority of findings.**
Seven of nine verified findings are located in `src/admin/mass-migration/`: findings `admin-dead-code-1` through `admin-dead-code-5` and `admin-error-handling-theater-1` in `areas/admin/handoffs/verifier-dead-code.md` and `areas/admin/handoffs/verifier-error-handling-theater.md`, and one entry in `verifier-inconsistent-patterns.md`. The mass-migration sub-island was the area of most active recent authoring (the git-stat baseline shows 17 change entries for files under `src/admin/mass-migration/`, the highest concentration in the area). Finding density correlates directly with the ifm spec cycle's rapid, multi-phase authoring cadence in this sub-island.

**Pattern 3 — all dead-code findings are export-visibility noise, not structural dead logic.**
The seven dead-code findings are all unexported-but-exported types (`ApplyAllResponse`, `PreviewFailure`, `MassMigrationPageProps`, `ScopeKind`, `ScopeHandleItem`) or a dead prop (`editUrl`) or a dead window-augmentation field (`themeStylesheetUrl`) — none are unused functions or unreachable branches. This distribution, confirmed across all findings in `areas/admin/handoffs/verifier-dead-code.md`, indicates that the dead-code surface in this area is a type-hygiene problem (over-exporting during rapid development) rather than a logic-correctness problem.

**Pattern 4 — the `declare const wp` fragmentation reflects a structural gap in the admin island architecture.**
Finding `admin-inconsistent-patterns-1` (`areas/admin/handoffs/verifier-inconsistent-patterns.md`) spans all six admin island files, meaning every island file that uses `wp.apiFetch` carries its own local type declaration. The recon plan's reasoning correctly identified this as a pattern divergence from the main editor, which uses the bootstrapped `apiFetch` module; the inconsistency is structural — not a single-file oversight but an architectural choice not to share a type — and affects the entire admin surface.

---

## Area-Level Narrative

The `src/admin/` area presents a low-severity, high-confidence finding profile: 9 verified findings across three categories, all rated low severity, none contradicted. The dominant signal is the mass-migration sub-island's type-hygiene debt — five exported types with no external consumers, one dead prop, and one dead window-augmentation field — produced by rapid, multi-phase authoring during the ifm spec cycle (the git-stat baseline shows 17 change entries for mass-migration files alone). The two structurally notable findings are `admin-dead-code-6` (`RowActions.tsx`'s silently discarded `editUrl` prop, which callers and tests still supply unnecessarily, referencing `areas/admin/handoffs/verifier-dead-code.md`) and `admin-inconsistent-patterns-1` (the six-way fragmented `declare const wp` declaration, sourced from `areas/admin/handoffs/verifier-inconsistent-patterns.md`), which together reveal a pattern of technical-debt accumulation at architectural boundaries: the PHP-TS global interface and the admin-island boundary with the main editor's apiFetch module. The one error-handling-theater finding (`admin-error-handling-theater-1`, `ScopeHandleSelect.tsx`, `areas/admin/handoffs/verifier-error-handling-theater.md`) is low-severity but diagnostically meaningful: under nonce expiry or server error, the operator sees an identical generic fallback with no actionable detail, making admin-side debugging harder than necessary. The area is clean from a lint and type-check standpoint (baseline confirms exit 0 on both), and the finding distribution is consistent with a maintenance-debt story rather than a correctness story: fast authoring left export visibility and global type declarations inconsistent, and the error-state diagnostic path incomplete.

---

## Out-of-Scope Observations

None identified during synthesis.
