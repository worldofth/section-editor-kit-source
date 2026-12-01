# Horizontal Synthesis — error-handling-theater

**Category:** error-handling-theater
**Audit:** 2026-06-11-1
**Areas in scope (cross_cutting: true):** php-free-plugin, php-pro-plugin
**Areas with at least one verified finding:** 2 of 2
**Areas with zero verified findings:** 0

---

## 1. Cross-Area Patterns

### Silent coercion to a non-error success state — both areas, dominant shape

Both vertical syntheses identify the same structural mechanism as the primary error-handling shape: a falsy or exceptional return value is coerced to a non-error, non-empty-looking outcome with no log entry or admin notice. In php-free-plugin, `ConfigFileManager`'s constructor and its `listSections()`/`listPostTypes()` methods swallow `ParseException` with bare `continue` or `return` statements, leaving the plugin in an unconfigured state indistinguishable from "config absent" (`php-free-plugin-error-handling-theater-1`, `-2`, `-3`; `verifier-error-handling-theater.md`). In php-pro-plugin, `$wpdb->get_results()` failures in `RestController::handleGetSectionsRanked` are coerced to an empty array and returned as HTTP 200 with `sections: []`, indistinguishable from a legitimately empty usage table (`php-pro-plugin-error-handling-theater-1`; `verifier-error-handling-theater.md`). The mechanism is structurally identical across the two sibling plugins: a falsy return value or caught exception triggers a silent success path rather than a recoverable error signal. The shared characteristic correlated with this pattern is integration-seam code that bridges two subsystems (config file I/O ↔ plugin state in php-free-plugin; database query ↔ REST response in php-pro-plugin) — both locations are sites where the failure mode crosses a boundary visible to the operator.

### Unguarded file-read producing silent asset suppression — both areas, manifest-read context

Both areas contain a pattern where `file_get_contents()` is called on a configuration or manifest file with no return-value guard, silently suppressing downstream functionality on I/O failure. In php-free-plugin, `AdminPages::renderEditorPage()` silently produces an empty editor state (indistinguishable from a new-file creation flow) when any exception occurs during file read or transformation, risking silent content overwrite (`php-free-plugin-error-handling-theater-4`; `verifier-error-handling-theater.md`). In php-pro-plugin, four enqueue methods in `AdminPages.php` call `json_decode(file_get_contents($manifestPath), true)` with no guard on the `file_get_contents` return value, silently suppressing all premium admin React bundles on a permissions error (`php-pro-plugin-error-handling-theater-2`; `verifier-error-handling-theater.md`). Both patterns share the `AdminPages.php` class name (one per plugin), both suppress UI-visible output without any log entry, and both are low-cost to detect at runtime (a single `false` check or try/catch with admin notice emission).

### Reference-implementation asymmetry — both areas, sister-class divergence

Both vertical syntheses surface a pattern where a correct, notice-emitting implementation exists in one class but a parallel class in the same plugin omits the convention. In php-free-plugin, `ConfigLoader::loadSections()/loadPostTypes()` call `addAdminNotice()` on parse failure while `ConfigFileManager`'s parallel methods do not (findings `-2`, `-3`; `verifier-error-handling-theater.md`), and `SectionRenderService::renderSectionInstance()` includes the exception message in its error fragment while `PreviewController::renderFragments()` emits only a generic string (finding `-6`; same verifier). In php-pro-plugin, the same unguarded `file_get_contents` pattern that findings 2–3 document in `AdminPages.php` also appears in `AssetLoader.php` line 16 — the verifier flagged this as a structurally equivalent silent-failure surface excluded from the formal finding set due to constructor context (`verifier-error-handling-theater.md` § Coverage Gaps). Across both plugins, the pattern is: a later-authored or lower-profile class departs from an error-surfacing convention established by an earlier or more-prominent sibling, without that departure being corrected in subsequent spec cycles.

---

## 2. Distribution Summary

Error-handling-theater is diffuse, not concentrated: both in-scope areas carry verified findings (6 in php-free-plugin, 3 in php-pro-plugin), and no area is clean. The severity distribution differs between areas — php-free-plugin contributes 2 medium and 4 low findings; php-pro-plugin contributes 2 medium and 1 low (with 1 uncertain) — but both areas share the same top severity tier (medium) and the same absence of high or critical error-handling-theater items. The highest-consequence findings in each area share the same correlated characteristic: they sit at integration seams where a silent failure is indistinguishable from a valid-but-empty state (config absent vs config broken in php-free-plugin; empty usage table vs DB failure in php-pro-plugin). The `AdminPages.php` file appears in verified findings in both areas under this category, making it the only specific file-level recurrence across the two sibling plugins.

---

## 3. Signal for the Overview

The primary cross-area signal is a codebase-wide pattern of silent coercion: when an error occurs at a subsystem boundary (config parse, file I/O, database query), both plugins convert it to a non-error success state rather than surfacing it — and in both cases the resulting state is indistinguishable from a valid empty or default state. This pattern manifests at medium severity in both areas (php-free-plugin findings `-1` through `-4`; php-pro-plugin finding `-1`) and is structurally present in a third location (php-pro-plugin `AssetLoader.php` constructor) that the verifier excluded from formal findings. The secondary signal is the reference-implementation asymmetry: in both plugins, correct notice-emitting or exception-surfacing behaviour exists in one class and was not propagated to parallel classes added in later spec cycles. This asymmetry is cross-cutting in the sense that it recurs independently in each plugin, indicating that neither plugin has a normalisation mechanism that carries error-surfacing conventions forward as new classes are authored.
