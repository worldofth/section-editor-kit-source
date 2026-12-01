# Vertical Synthesis — php-free-plugin
## Audit: 2026-06-12-1
## Area path: `site/web/app/plugins/wp-component-editor/`
## Recon plan reference: `.context/praxis/audit/2026-06-12-1/recon-plan.yaml` (area index 5)

**Total verified findings (all four recon-plan categories):** 16  
**Severity distribution:** 0 critical, 1 high, 9 medium, 6 low

Categories in scope per recon plan (step-2 gate decision): `error-handling-theater`, `inconsistent-patterns`, `comments`, `entry-point-audit`

> **Revision note:** This file supersedes the prior vertical synthesis for this area. The prior version erroneously listed `comments` in the out-of-scope section due to a recon-plan bookkeeping error; the step-2 gate decision (`gates/step2-decision.md`) explicitly approves all four categories for this area. This synthesis incorporates all four verifier handoffs, adds 4 verified `comments` findings, and revises totals, structural patterns, and the area-level narrative accordingly.

---

### error-handling-theater

**Verified findings:** 6 | **Severity distribution:** 1 high, 4 medium, 1 low  
**Verifier file:** `.context/praxis/audit/2026-06-12-1/areas/php-free-plugin/handoffs/verifier-error-handling-theater.md`

The dominant finding is `php-free-plugin-error-handling-theater-1` (high severity): `ConfigFileManager`'s constructor silently swallows a `ParseException` from `.wce.yml` parsing and returns a configured=false object indistinguishable from the file-absent case, leaving operators facing the setup wizard with no indication their config is malformed. Findings 2 and 3 extend the same silent-discard pattern into `listSections()` and `listPostTypes()` — both using bare `continue` on `ParseException`, while `ConfigLoader` (the reference implementation for the identical operation) calls `addAdminNotice()` on the same failure class. Finding 4 (`php-free-plugin-error-handling-theater-4`) adds a third actor: `AdminPages::renderEditorPage()` catches all exceptions from config file reads and silently falls back to an empty editor state, risking a user unknowingly overwriting a malformed YAML with a blank form. Findings 5 and 6 cover `RestController`: the section-render endpoint discards `\Throwable` context entirely from the machine-to-machine response (medium), and the clipboard endpoints discard the `$wpdb->last_error`-enriched `RuntimeException` messages the repository carefully constructs (low — wpdb logs separately).

No coverage gaps were noted by the verifier.

---

### inconsistent-patterns

**Verified findings:** 3 | **Severity distribution:** 0 high, 2 medium, 1 low  
**Verifier file:** `.context/praxis/audit/2026-06-12-1/areas/php-free-plugin/handoffs/verifier-inconsistent-patterns.md`

Finding `php-free-plugin-inconsistent-patterns-1` (medium) captures `ConfigLoader::addAdminNotice()` emitting notices without the `is-dismissible` CSS class, while every other notice site across four sibling files (`ConfigFormHandler`, `AdminPages`, `AssetLoader`) consistently includes it — a one-vs-all divergence from the plugin's established dismissibility contract. Finding `php-free-plugin-inconsistent-patterns-2` (medium) identifies `ConfigFileManager::listSections()` and `::listPostTypes()` as silent against parse failures, in direct contrast to `ConfigLoader::loadSections()` and `::loadPostTypes()` which call `addAdminNotice()` on the same error — making `ConfigLoader` the reference implementation that `ConfigFileManager` fails to mirror. Finding `php-free-plugin-inconsistent-patterns-3` (low) documents `ClipboardRepository` and `ExtensionRegistryImpl` using snake_case method names against the camelCase convention carried by every other class in the plugin (nine classes); the `ExtensionRegistryImpl` divergence also propagates into `packages/wpce-core/src/` where the contract interface lives.

No coverage gaps were noted by the verifier.

---

### comments

**Verified findings:** 4 | **Severity distribution:** 0 high, 2 medium, 2 low  
**Verifier file:** `.context/praxis/audit/2026-06-12-1/areas/php-free-plugin/handoffs/verifier-comments.md`

Finding `php-free-plugin-comments-1` (medium) identifies the `renderPopupPage()` docblock in `PreviewController.php` (lines 169–175) as misleading: it frames `renderEnvelope()` as an "old approach" that was superseded, but `renderEnvelope()` is actively called at line 418 for the fragments+includeEnvelope path and is still a live method at line 468. A future maintainer reading the docblock could incorrectly treat `renderEnvelope()` as dead code. Finding `php-free-plugin-comments-2` (medium) identifies the `wce_extension_registry()` comment in `wp-component-editor.php` (lines 95–99) as naming non-existent consumers: the comment claims the registry is retrievable for "later code paths in the free plugin (e.g., REST controllers, asset loaders)", but rg confirms zero calls to `wce_extension_registry()` from any free-plugin include; the only real consumer is the premium plugin via the `wpce/register_extensions` action. Finding `php-free-plugin-comments-3` (low) notes that the `$fieldTypesCache` docblock in `AdminPages.php` (line 12) says the cache is "keyed by directory path" while the actual cache key at line 478 is a composite of two directory paths joined by `|` — understating premium-activation state's role in cache identity. Finding `php-free-plugin-comments-4` (low) flags an inline comment `// Read form fields` in `ConfigFormHandler.php` (line 49) that breaks the numbered-steps convention (Step 1, Step 2, Step 3) established in the preceding blocks and in the parallel `handleCreateConfig()` method.

No coverage gaps were identifiable (no deterministic pre-filter for this category).

---

### entry-point-audit

**Verified findings:** 3 | **Severity distribution:** 0 high, 1 medium, 2 low  
**Verifier file:** `.context/praxis/audit/2026-06-12-1/areas/php-free-plugin/handoffs/verifier-entry-point-audit.md`

Finding `php-free-plugin-entry-point-audit-2` (medium) is the most operationally significant: `AdminPages::renderEditPage()` passes unsanitised `$_GET['type']` downstream to four branch points (file-type selection, transformer call, page title, hidden form field) without an allowlist guard; any sanitized arbitrary string silently falls through to the section render path and is echoed into a hidden form field that drives `handleSubmission()`. Finding `php-free-plugin-entry-point-audit-1` (low) surfaces a documentation and safety gap on the `wce()` global accessor: the function has no docblock and no null guard, contrasting sharply with the sibling `wce_extension_registry()` accessor which documents its safe-call timing contract and provides an explicit empty-fallback — four live theme callers depend on the undocumented assumption. Finding `php-free-plugin-entry-point-audit-3` (low, confidence: low) notes that `PreviewController::handleTemplateRedirect()` reads `wce_preview_mode` without an explicit allowlist guard; the URL rewrite regex provides structural mitigation for the primary URL-driven vector, but the query var is registered as globally writeable — this finding carries a confidence downgrade consistent with the prior audit's verifier (2026-06-11-1) and reflects a narrow undocumented-contract concern rather than a live attack surface.

No coverage gaps were noted by the verifier.

---

### Structural Patterns

**Pattern 1 — ConfigFileManager is the area's hot spot across two categories**

`ConfigFileManager.php` is the sole file implicated in findings from both `error-handling-theater` and `inconsistent-patterns`. Findings `php-free-plugin-error-handling-theater-1`, `php-free-plugin-error-handling-theater-2`, and `php-free-plugin-error-handling-theater-3` (`verifier-error-handling-theater.md`) establish that the class silently discards parse failures in its constructor and in both directory-listing methods. Finding `php-free-plugin-inconsistent-patterns-2` (`verifier-inconsistent-patterns.md`) establishes that the same methods diverge from `ConfigLoader`'s notice-on-failure contract for the identical operation. The class is newer relative to `ConfigLoader` (the reference implementation predates it), and its systematic absence of error surfacing is a design-level gap rather than an isolated omission.

**Pattern 2 — ConfigLoader is the undeclared reference implementation, and deviation from it is systematic**

Across both `error-handling-theater` and `inconsistent-patterns`, `ConfigLoader` appears repeatedly as the positive standard against which `ConfigFileManager` falls short. The verifier for `error-handling-theater` cites `ConfigLoader::loadSections()` (lines 375–382) and `ConfigLoader::loadPostTypes()` (lines 407–413) as direct comparators for findings 2 and 3; the verifier for `inconsistent-patterns` cites the same lines for finding 2. This is not coincidence — `ConfigFileManager` was introduced as a companion to `ConfigLoader` for a different code path (the admin listing flow vs. the runtime load flow), and it was never aligned to the error-surfacing contract `ConfigLoader` established. The pattern accounts for four of the six error-handling-theater findings and one of the two medium inconsistent-patterns findings, making it the single highest-impact structural debt cluster in the area.

**Pattern 3 — Comments misidentify live code as retired or describe incorrect consumers**

Two medium-severity `comments` findings target the same failure mode: code artefacts described in comments as inactive or non-existent turn out to be live. Finding `php-free-plugin-comments-1` (`verifier-comments.md`) describes `renderEnvelope()` as framed by its docblock as an "old approach" while still being actively called. Finding `php-free-plugin-comments-2` (`verifier-comments.md`) describes the `wce_extension_registry()` comment claiming free-plugin consumers (REST controllers, asset loaders) that rg confirms do not exist. Both are maintainability hazards: one could lead to deletion of live code; the other misdirects readers looking for actual consumers. The `comments` category adds a distinct risk dimension — not a runtime reliability risk, but a correctness risk to future development and code-archaeology sessions.

**Pattern 4 — Convention divergence is concentrated in the two newest classes**

`ClipboardRepository` and `ExtensionRegistryImpl` are the two snake_case outliers identified in `php-free-plugin-inconsistent-patterns-3` (`verifier-inconsistent-patterns.md`). The git-stat baseline shows these classes were added in spec cycles post-dating the original plugin bootstrap; the 9-to-2 majority ratio of camelCase-to-snake_case classes is consistent with late additions authored without checking the existing naming convention. The `ExtensionRegistryImpl` divergence is compounded by its contract interface in `packages/wpce-core/src/`, meaning a rename would require a cross-package change.

**Pattern 5 — Entry-point boundary validation is absent without documentation of intent**

Findings `php-free-plugin-entry-point-audit-1` and `php-free-plugin-entry-point-audit-2` (`verifier-entry-point-audit.md`) both describe boundaries where a precondition (non-null global; valid `$type` value) is operative but undocumented. In both cases the sibling boundary — `wce_extension_registry()` and `handleSubmission()` respectively — carries explicit guards or documented contracts; the finding surfaces asymmetric treatment of structurally equivalent boundaries. The `$type` propagation in finding 2 is the more operationally significant case because the unvalidated value reaches four downstream branch points including a form field echo.

---

### Area-level Narrative

The php-free-plugin area carries 16 verified findings (1 high, 9 medium, 6 low) across all four planned categories, with the fault mass concentrated in `ConfigFileManager.php` and in the inter-class relationship between `ConfigFileManager` and its reference implementation `ConfigLoader`. The dominant structural pattern is a systematic gap in error surfacing: `ConfigFileManager` silently discards `ParseException` in three separate methods while the parallel `ConfigLoader` methods surface each failure via `addAdminNotice()` — a divergence spanning both the `error-handling-theater` and `inconsistent-patterns` categories and accounting for five of the sixteen verified findings. The `comments` category adds a distinct secondary pattern: two medium-severity findings reveal that docblocks misdescribe live code as retired (`renderEnvelope()` framed as the "old approach") or name non-existent consumers (`wce_extension_registry()` comment citing free-plugin REST controllers and asset loaders that never call it) — a correctness risk to future development and code archaeology rather than a runtime reliability risk. Entry-point discipline issues in `renderEditPage()` (unvalidated `$type` propagating to four downstream branch points) and `wce()` (undocumented null-dereference risk with four live theme callers) are bounded in scope but reflect the same underlying pattern of operative-but-undocumented preconditions at plugin boundaries. The area's overall health signal is moderate-concern: no critical findings, but the ConfigFileManager error-surfacing gap is a user-visible reliability issue (operators silenced on config parse failures), the entry-point validation gap in `renderEditPage()` is a correctness risk for administrator flows, and the misleading comments in `PreviewController.php` and `wp-component-editor.php` carry a meaningful risk of directing future maintainers to incorrect conclusions about code liveness and consumer identity.
