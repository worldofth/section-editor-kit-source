# Vertical Synthesis — php-free-plugin

**Area path:** `site/web/app/plugins/wp-component-editor/` (excluding `dist/` and `vendor/`)
**Audit:** 2026-06-11-1
**Recon plan reference:** `audit/2026-06-11-1/recon-plan.yaml` — `php-free-plugin` entry
**Total verified findings across all categories:** 13
**Severity distribution:** 0 critical, 0 high, 2 medium, 11 low
**Confidence distribution:** 12 confident-verified, 1 uncertain

---

## Per-Category Sections

### error-handling-theater

**Findings:** 6 verified | Severity: 2 medium, 4 low | Confidence: all high

The dominant finding is `php-free-plugin-error-handling-theater-1` (`areas/php-free-plugin/handoffs/verifier-error-handling-theater.md`): the `ConfigFileManager` constructor silently swallows a `ParseException` on malformed `.wce.yml`, leaving the plugin in an unconfigured state with no operator-visible indication that a config file was present but failed to parse. Findings 2 and 3 (same verifier file) extend the same pattern to `listSections()` and `listPostTypes()`, where individual YAML files are silently omitted on parse failure — in direct contrast to the parallel methods in `ConfigLoader`, which do register admin notices on equivalent failures. Finding 4 (`php-free-plugin-error-handling-theater-4`) surfaces the same swallow pattern in `AdminPages::renderEditorPage()`, where any exception during file read or transformation silently produces an empty editor state, indistinguishable from a new-file creation flow and capable of silently overwriting existing content. Findings 5 and 6 address the render pipeline: `RestController::handleRenderContent()` discards the caught `Throwable` entirely with no server-side logging, and `PreviewController::renderFragments()` emits a generic error fragment without the exception message that the parallel `SectionRenderService::renderSectionInstance()` path already includes.

No coverage gaps were identified by the verifier.

### inconsistent-patterns

**Findings:** 3 verified | Severity: all low | Confidence: all high

Finding `php-free-plugin-inconsistent-patterns-1` (`areas/php-free-plugin/handoffs/verifier-inconsistent-patterns.md`) documents that `wp_die()` is called with bare strings in some guard positions (`ConfigFormHandler.php:27,32`; `AdminPages.php:833,838`) and with `__()` i18n-wrapped strings in equivalent guard positions within the same files (`AdminPages.php:130,204,263,965,969,975`). Finding 2 (same verifier file) documents that `ConfigLoader::addAdminNotice()` emits notices without the `is-dismissible` CSS class, while all eight other notice sites across `ConfigFormHandler.php`, `AdminPages.php`, and `AssetLoader.php` include it — producing a permanently-stuck banner from `ConfigLoader.php` while all peers are dismissible. Finding 3 (same verifier file, confidence medium) documents a structural split in how the `admin_notices` hook is registered: `ConfigFormHandler` and `AdminPages` are wired from the entry file via method references, while `ConfigLoader` and `AssetLoader` self-register inline closures inside class methods; the verifier notes a contextual distinction (on-demand vs always-registered) but confirms the structural divergence is real.

No coverage gaps were identified by the verifier.

### comments

**Findings:** 2 verified | Severity: both low | Confidence: 1 medium, 1 high

Finding `php-free-plugin-comments-1` (`areas/php-free-plugin/handoffs/verifier-comments.md`) identifies a misleading docblock in `PreviewController::renderPopupPage()` that frames `renderEnvelope()` as a superseded "old approach" when `renderEnvelope()` remains alive and actively called from `renderFragments()` for the fragment-envelope consumer path — creating a misread risk that could lead a future author to wrongly remove the method. Finding 2 (same verifier file) identifies a stale spec-phase forward-reference comment in `AssetLoader.php:113-115` asserting the CSS-enqueue branch "will no-op until wpi-4-2 or later adds CSS" — wpi-4-2 is now complete and added no CSS, making the no-op permanent and the comment a false signal of future activation.

No coverage gaps were identified by the verifier.

### entry-point-audit

**Findings:** 2 verified (1 confident, 1 uncertain) | Severity: both low

Finding `php-free-plugin-entry-point-audit-1` (`areas/php-free-plugin/handoffs/verifier-entry-point-audit.md`) identifies that the public global `wce()` function — confirmed called from theme code at `site/web/app/themes/sage/app/helpers.php:27,32` — has no docblock and no null guard, despite the non-nullable return type relying on `$sectionRenderer` being set at plugin-file global scope. The sibling function `wce_extension_registry()` has a thorough precondition docblock, making the contrast concrete. Finding 2 (same verifier file, confidence low, status uncertain) identifies that the `wce_preview_mode` query-var dispatch in `PreviewController::handleTemplateRedirect()` silently falls through to the 'full' render path for any unrecognised mode value; the verifier downgraded confidence because the finder overstated the test-coverage gap (fragments and popup modes are tested), but confirmed the undocumented-fallthrough contract gap is real and narrower than originally described.

No coverage gaps were identified by the verifier.

---

## Structural Patterns

### 1. ConfigFileManager as a swallow cluster

`ConfigFileManager.php` is implicated in three of the six error-handling-theater findings (`php-free-plugin-error-handling-theater-1`, `-2`, `-3`; `verifier-error-handling-theater.md`). All three suppress `ParseException` with bare `continue` or `return` statements: the constructor silent-drops a malformed `.wce.yml`, and both `listSections()` and `listPostTypes()` silently omit malformed per-object YAML files. This file contributes half the error-theater finding count despite being one of 18 in-scope PHP files, and its findings are the highest-consequence of the set because they affect the operator's ability to distinguish "config missing" from "config present but broken."

### 2. Asymmetry with ConfigLoader as the reference implementation

A structural cross-cutting pattern runs through three categories: a method or pattern exists in one class in the correct form, while a parallel location in a different class departs from it without apparent reason. The verifier confirmed three instances of this asymmetry: `ConfigLoader::loadSections()/loadPostTypes()` call `addAdminNotice()` on parse failure while the corresponding `ConfigFileManager` methods do not (findings `-2` and `-3`; `verifier-error-handling-theater.md`); `SectionRenderService::renderSectionInstance()` includes the exception message in its error fragment while `PreviewController::renderFragments()` emits only a generic string (finding `-6`; `verifier-error-handling-theater.md`); and the admin notice markup in `ConfigLoader.php` omits `is-dismissible` while all parallel notice sites carry it (finding `php-free-plugin-inconsistent-patterns-2`; `verifier-inconsistent-patterns.md`). This pattern indicates that `ConfigLoader` is the reference implementation for several conventions, but those conventions have not been systematically applied to classes added or extended in subsequent spec cycles.

### 3. Hook-registration style split across the entry file

Finding `php-free-plugin-inconsistent-patterns-3` (`verifier-inconsistent-patterns.md`) and finding `php-free-plugin-entry-point-audit-1` (`verifier-entry-point-audit.md`) converge on the entry file (`wp-component-editor.php`) as a partially-centralised wiring point whose centralisation is incomplete. The entry file registers `admin_notices` for some classes via method references (lines 72-73) while other classes (`ConfigLoader`, `AssetLoader`) self-register inline closures, and the `wce()` public accessor function defined in the entry file lacks the docblock discipline applied to its sibling. Taken together, these findings indicate that the entry file's role as the canonical hook-registration and public-API declaration surface has grown inconsistently across spec cycles.

### 4. Stale spec-phase commentary following completed work

Both findings in the `comments` category involve commentary that was accurate when written but has been invalidated by subsequently completed work: the "old approach" misframing in `PreviewController` (finding `php-free-plugin-comments-1`; `verifier-comments.md`) resulted from the popup use-case being migrated without updating the docblock's framing of the method it retained for other consumers, and the `wpi-4-2` forward-reference in `AssetLoader.php` (finding `php-free-plugin-comments-2`; same verifier file) refers to a spec phase that is now complete. This pattern is structurally distinct from the error-handling and inconsistency findings, but it documents a consistent tendency to leave spec-phase forward references in place after the referenced work lands.

---

## Area-Level Narrative

The php-free-plugin area yielded 13 verified findings across four categories, all at low or medium severity with no critical or high items — a signal of a functioning but incrementally inconsistent codebase rather than a structurally broken one. The dominant pattern is error-handling theater concentrated in `ConfigFileManager.php` (three of six theater findings) and extending into the render pipeline (`AdminPages.php`, `RestController.php`, `PreviewController.php`): exception catch blocks silence failures that should surface as admin notices or server-side logs, and the operator or developer cannot distinguish a broken configuration from a missing one. A secondary structural pattern of asymmetry with `ConfigLoader.php` as the intended reference implementation runs through both the error-handling and inconsistent-patterns categories: `ConfigLoader` applies the conventions (`addAdminNotice()`, `is-dismissible`, exception-message inclusion) that parallel classes in later spec cycles omitted. The entry-point and comments findings are individually low-severity but collectively indicate that the plugin's public API surface (`wce()`) and its inline documentation have not been kept current with post-authoring spec completions. The area has no high-severity or structural correctness failures, but the clustering of error-theater findings in `ConfigFileManager.php` and the repeated asymmetry with `ConfigLoader.php` are the two signals most likely to produce operator-facing confusion in production.

---

## Out-of-Scope Observations

None. No candidates were encountered during synthesis reading that were not covered by the four verifier files.
