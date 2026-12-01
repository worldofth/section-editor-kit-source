# Vertical Synthesis — Area: admin

**Area path:** `src/admin/`
**Audit run:** 2026-06-12-1
**Recon plan:** `.context/praxis/audit/2026-06-12-1/recon-plan.yaml`
**Categories planned:** dead-code, error-handling-theater, inconsistent-patterns

**Total verified findings:** 17 (12 dead-code + 4 error-handling-theater + 1 inconsistent-patterns)
**Severity distribution:** 0 critical, 0 high, 3 medium, 14 low

---

## Per-Category Sections

### dead-code

**Verified finding count:** 12 | **Severity distribution:** 12 low

All 12 findings are verified with high confidence via LSP `findReferences` (or `rg` fallback for the window-augmentation case). Every finding is an exported TypeScript interface or type whose `findReferences` graph is bounded to a single file — no external caller names the type by import.

The most structurally notable finding is `admin-dead-code-9` (`areas/admin/handoffs/verifier-dead-code.md`): `RowActionsProps` in `src/admin/global-sections-list/RowActions.tsx` is not only exported without external consumers, but also contains a dead field — `editUrl` — that the interface declares and callers dutifully pass, yet the component body never destructures or reads. Both `index.tsx` and the test fixture supply the prop; the component silently discards it. This compound finding (dead export + dead prop with live callers) is the only finding in the category that involves external call-site cleanup beyond a simple `export` keyword removal.

`admin-dead-code-10` (`areas/admin/handoffs/verifier-dead-code.md`) is notable as a cross-layer dead artefact: `themeStylesheetUrl` in the `window.wcpMassMigration` type augmentation is documented in an inline comment as "no longer consumed since ifm-7.6-6," yet the TypeScript declaration, the PHP `wp_localize_script` injection, and the test fixture all continue to carry it. The dead artefact spans three layers (TS type, PHP, test).

**Coverage gaps:** None. The verifier's independent re-run of the pre-filter and `tsc --noUnusedLocals` matched the finder's output byte-for-byte. All 12 LSP calls were re-run and confirmed.

---

### error-handling-theater

**Verified finding count:** 4 | **Severity distribution:** 0 critical, 0 high, 2 medium, 2 low

All 4 findings are verified with high confidence. Three are in `src/admin/mass-migration/MassMigrationPage.tsx` and `ScopeHandleSelect.tsx`; one is in `MassMigrationPendingChangeList.tsx`.

The highest-severity findings are `admin-error-handling-theater-2` and `admin-error-handling-theater-3` (both medium, `areas/admin/handoffs/verifier-error-handling-theater.md`). Finding `admin-error-handling-theater-2` is the more operationally consequential: the background preview re-fetch that fires after every per-row action (Accept / Delete Value / Edit) has an empty catch body, so a failed refresh leaves the operator viewing stale pending-changes data with no diagnostic signal. Combined with the per-row action feedback already having been replaced, this creates a misleading state where the operator cannot tell outstanding migrations from already-applied ones. Finding `admin-error-handling-theater-3` (in `ScopeHandleSelect.tsx`) discards the error entirely before dispatching an error-state action — the catch parameter is omitted — so the fallback UI always displays the same static string regardless of the actual failure mode (timeout, 403, 404, malformed response).

`admin-error-handling-theater-4` (`areas/admin/handoffs/verifier-error-handling-theater.md`) in `MassMigrationPendingChangeList.tsx` is low severity but operationally hazardous in a different way: a bare catch that silently returns `''` from a JSON serialization helper can cause an operator to see an empty inline editor and unknowingly submit a blank override, mistaking a serialization failure for a blank field.

**Coverage gaps:** None. The catalogue declares no deterministic pre-filter for this category; the verifier's spot-checks of the "files NOT flagged" section confirmed non-theater catches in those files.

---

### inconsistent-patterns

**Verified finding count:** 1 | **Severity distribution:** 1 low

Finding `admin-inconsistent-patterns-1` (`areas/admin/handoffs/verifier-inconsistent-patterns.md`): six files within `src/admin/` each declare a local `declare const wp` ambient type for `wp.apiFetch`, but the six shapes diverge across three dimensions — `method` is typed as `string` in three files and as a `'GET'|'POST'|'PATCH'|'DELETE'` union in one; `data` is `Record<string, unknown>` in two files and `unknown` in one; `parse` is absent from five of the six. The verifier's LSP `workspaceSymbol` sweep also surfaced two out-of-scope sites (`src/components/fields/GlobalSectionField.tsx` and `src/integrations/yoast/index.ts`) that a consolidation fix would need to include — but these are outside the area boundary and are not in-area findings.

The pattern is consistent with incremental accretion: each sub-island of the admin area that needed `wp.apiFetch` declared its own local shape at the time of authoring without reference to a shared ambient declaration file.

**Coverage gaps:** None within `src/admin/`. The verifier confirmed the pre-filter rg output matches the finder's candidate set exactly.

---

## Structural Patterns

**1. MassMigrationPage.tsx as the area's dominant hot spot.**
`src/admin/mass-migration/MassMigrationPage.tsx` appears across both dead-code and error-handling-theater categories: it hosts five dead-export findings (`admin-dead-code-1`, `admin-dead-code-2`, `admin-dead-code-3` in `areas/admin/handoffs/verifier-dead-code.md`) and two error-handling-theater findings (`admin-error-handling-theater-1`, `admin-error-handling-theater-2` in `areas/admin/handoffs/verifier-error-handling-theater.md`). The baseline `git-stat-recent.txt` shows this file is the highest-churn file in the admin area (multiple large diffs across ifm-6 through ifm-7.7 phases), which explains the accumulation: iterative feature additions left exported interfaces that never attracted external consumers and catch handlers that were scoped to "informational" or "background" and left empty.

**2. Module-only exported Props interfaces as a systemic export-discipline gap.**
Eight of the twelve dead-code findings are Props interfaces exported from their defining file but never imported by any caller (findings `admin-dead-code-3` through `admin-dead-code-5`, `admin-dead-code-7`, `admin-dead-code-8`, `admin-dead-code-11`, `admin-dead-code-12` across `areas/admin/handoffs/verifier-dead-code.md`). These span four distinct component files across two sub-areas (`mass-migration/` and `global-sections-list/` / `sections-list/`). The uniformity of the shape — JSX callers import the component function and pass props structurally without naming the type — suggests this is a codebase-level convention gap rather than a file-specific oversight.

**3. Silent-error pattern in the mass-migration island's apiFetch surface.**
The three error-handling-theater findings in `MassMigrationPage.tsx` and `ScopeHandleSelect.tsx` (`admin-error-handling-theater-1`, `admin-error-handling-theater-2`, `admin-error-handling-theater-3` in `areas/admin/handoffs/verifier-error-handling-theater.md`) share a structural characteristic: the `wp.apiFetch` global is used directly in each of these files via a locally declared ambient type (the same six-declaration pattern surfaced by dead-code and inconsistent-patterns), rather than via the bootstrapped `apiFetchClient` module that provides nonce-refresh middleware elsewhere in the codebase. The absence of the central apiFetch module is the architectural root that makes silent error-swallowing easier — there is no shared error-normalisation layer for these catch paths to hook into.

**4. Cross-layer dead artefact in the preview popup (ifm-7.6-6 residue).**
`admin-dead-code-10` (`areas/admin/handoffs/verifier-dead-code.md`) is the one finding that spans TypeScript, PHP, and test layers simultaneously: `themeStylesheetUrl` is dead in the TS type declaration, still injected by PHP `wp_localize_script`, and still set in the test fixture. The inline comment in the source explicitly records the spec phase that removed the consumption (`ifm-7.6-6`), yet the dead artefact was not cleaned up at the time. This is evidence of an incomplete refactor boundary — the spec phase closed with the consumption removed but the declaration/injection/test surface left intact.

---

## Area-Level Narrative

The `src/admin/` area presents a moderate-density, low-severity finding profile: 17 verified findings across three categories, with the dead-code category dominant (12 findings, all low severity) and no critical or high findings anywhere in the area. The structural story is one of incremental accumulation rather than systemic failure — the mass-migration island (`MassMigrationPage.tsx` and its siblings) was built out across several ifm spec phases and each phase left a thin layer of maintenance debt: exported types that never attracted external consumers, catch handlers that were scoped as "informational" or "background" and never revisited, and local `wp.apiFetch` ambient declarations that each sub-component authored independently without a shared type source. The one inconsistent-patterns finding (six divergent `declare const wp` shapes) is both a symptom and a contributing cause: in the absence of a consolidated ambient declaration, each file that needed apiFetch declared its own shape, and those shapes diverged over time in ways that make silent error-swallowing structurally easier — there is no shared error-normalisation layer to force catch paths into a consistent contract. The one finding that stands apart in severity is the operationally misleading background-refresh empty catch (`admin-error-handling-theater-2`), which can leave the operator viewing stale migration state after a failed per-row action with no indication that the refresh did not succeed.
