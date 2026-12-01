# Finder Handoff: comments — php-free-plugin

**Audit:** 2026-06-12-1
**Area:** php-free-plugin (`site/web/app/plugins/wp-component-editor/`)
**Category:** comments (stale, redundant, or misaligned)
**Agent:** finder (Phase 3)
**Working-tree-at-start:** clean (no source changes since audit 2026-06-11-1; verified via recon-plan.yaml baseline-signal observation)

---

## Pre-filter

Category `comments` has `## Deterministic pre-filter: none`. No grep produces a reliable candidate set for semantic staleness; the full source file set was read and scanned.

**Files read (18 PHP source files, excluding vendor and test directories):**
- `wp-component-editor.php`
- `includes/AdminPages.php`
- `includes/AssetLoader.php`
- `includes/ClipboardRepository.php`
- `includes/ClipboardTable.php`
- `includes/ConfigFileManager.php`
- `includes/ConfigFormHandler.php`
- `includes/ConfigLoader.php`
- `includes/ConfigTransformer.php`
- `includes/ExtensionRegistryImpl.php`
- `includes/helpers.php`
- `includes/MetaBox.php`
- `includes/Migrations/Path.php`
- `includes/PostMeta.php`
- `includes/PreviewController.php`
- `includes/RestController.php`
- `includes/SectionRenderer.php`
- `includes/SectionRenderService.php`

---

## Findings

```yaml
findings:

  - finding_id: "php-free-plugin-comments-1"
    file: site/web/app/plugins/wp-component-editor/includes/PreviewController.php
    line: "169-175"
    category: comments
    severity: medium
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        /**
         * Why this beats the old renderEnvelope() (wp_head + wp_footer) approach:
         *   - renderEnvelope() captured wp_head()/wp_footer() strings and assembled them
         *     client-side. Sage's Blade layout can emit inline <style> blocks inside
         *     wp_footer() (Vite runtime injection), which the client placed at the end
         *     of <body> — after the section markup — causing cascade divergence.
         *   - This method uses view($template)->render() which processes the full Blade
         *     layout in the correct order: <head> → <body> → section → footer scripts.
         */
      references:
        - "site/web/app/plugins/wp-component-editor/includes/PreviewController.php:418 — renderEnvelope() is actively called here for the fragments+includeEnvelope path"
        - "site/web/app/plugins/wp-component-editor/includes/PreviewController.php:468 — renderEnvelope() method is still present and live"
    what: "The renderPopupPage() docblock describes renderEnvelope() as an 'old approach' that was superseded, but renderEnvelope() is still a live, actively-used method in the same class."
    why: "The comment misleads readers into thinking renderEnvelope() is retired, when it is actually called on the fragments+includeEnvelope path (line 418). A future maintainer reading the docblock may incorrectly treat renderEnvelope() as dead code."
    suggested_direction: "Rephrase the comparison to make clear this explains why the POPUP mode avoids the envelope approach, not that renderEnvelope() itself is deprecated or retired."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "php-free-plugin-comments-2"
    file: site/web/app/plugins/wp-component-editor/wp-component-editor.php
    line: "95-99"
    category: comments
    severity: medium
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        // Make the registry retrievable by later code paths in the free
        // plugin (e.g., REST controllers, asset loaders) that need to
        // iterate registered field types or modal tabs. A global is
        // acceptable here — this is the same pattern the free plugin
        // already uses for the section renderer (see wce() function).
      references:
        - "grep -rn 'wce_extension_registry' site/web/app/plugins/wp-component-editor/ — result: function definition and global assignment only in wp-component-editor.php; zero calls from any include file"
        - "site/web/app/plugins/wp-component-editor/includes/RestController.php — no call to wce_extension_registry()"
        - "site/web/app/plugins/wp-component-editor/includes/AssetLoader.php — no call to wce_extension_registry()"
        - "site/web/app/plugins/wp-component-editor/includes/AdminPages.php — no call to wce_extension_registry()"
        - "site/web/app/plugins/wp-component-editor-pro/includes/Bootstrap.php:33 — actual consumer: premium plugin hooks wpce/register_extensions at priority 10"
    what: "The comment claims the registry is made retrievable for 'later code paths in the free plugin (e.g., REST controllers, asset loaders)' but no free-plugin code path calls wce_extension_registry(); the only consumer is the premium plugin via the wpce/register_extensions action."
    why: "The comment misidentifies who consumes the registry. The free plugin provides the registry for premium-plugin registration, not for its own REST controllers or asset loaders. Readers following the comment's example consumers will find nothing and may incorrectly conclude the free-plugin usage is missing."
    suggested_direction: "Update the comment to name the actual consumer pattern: the registry is retrievable by any plugin that calls wce_extension_registry() after plugins_loaded:5, including the premium plugin's Bootstrap."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "php-free-plugin-comments-3"
    file: site/web/app/plugins/wp-component-editor/includes/AdminPages.php
    line: 12
    category: comments
    severity: low
    confidence: medium
    evidence:
      deterministic: []
      cited_code: |
        /**
         * Per-request cache of parsed field-type YAMLs, keyed by directory path.
         * Field-type YAMLs only change on plugin deploys, so repeated admin
         * renders within a single request parse the files once.
         */
        private array $fieldTypesCache = [];
      references:
        - "site/web/app/plugins/wp-component-editor/includes/AdminPages.php:478 — actual cache key: $cacheKey = $freeDir . '|' . ($premiumActive ? $premiumDir : '');"
    what: "The docblock says the cache is 'keyed by directory path' (singular), but the actual cache key is a composite of two directory paths (free plugin dir + optional premium plugin dir, joined by '|')."
    why: "The description understates the compound key shape, which encodes premium-activation state as well as directory identity. A reader implementing a cache invalidation strategy from the comment alone might miss that premium activation state changes the effective key."
    suggested_direction: "Update 'keyed by directory path' to 'keyed by composite of free and premium field-types directory paths' to accurately reflect the compound key."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "php-free-plugin-comments-4"
    file: site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php
    line: 49
    category: comments
    severity: low
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        // Read form fields
        $path         = isset($_POST['wce_config_path']) ? sanitize_text_field(wp_unslash($_POST['wce_config_path'])) : '';
        $type         = isset($_POST['wce_config_type']) ? sanitize_text_field(wp_unslash($_POST['wce_config_type'])) : 'section';
        $action       = isset($_POST['wce_config_action']) ? sanitize_text_field(wp_unslash($_POST['wce_config_action'])) : 'update';
        $originalPath = isset($_POST['wce_config_original_path']) ? sanitize_text_field(wp_unslash($_POST['wce_config_original_path'])) : '';
      references: []
    what: "The inline comment '// Read form fields' restates what the following four lines communicate syntactically — reading named fields from $_POST."
    why: "Redundant comments reduce signal-to-noise in code that already has numbered step labels (Step 1: Nonce verification, Step 2: Capability check, Step 3: JSON validation) for the preceding blocks; breaking the pattern with an unnumbered plain-English restatement adds noise rather than navigation value."
    suggested_direction: "Either adopt the 'Step 4: Read form fields' numbered-steps convention used in handleCreateConfig(), or remove the comment as the code is self-explanatory."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

---

## Out-of-scope observations

- **Scope note:** The `comments` category was dispatched for the `php-free-plugin` area but does not appear in the recon-plan's `category_set` for this area (which lists `error-handling-theater`, `inconsistent-patterns`, `entry-point-audit`). The `comments` category appears in the `lib-migrations` area's `category_set`. This appears to be an orchestrator dispatch that adds an additional category pass to the php-free-plugin area beyond what the recon-plan's `category_set` enumerates. Dispatch parameters were followed as provided; no recon-plan modification was made.

- **Catalogue entry applicability:** The comments category is language-agnostic and fully applicable to PHP source files. No blocker.

---

## Git status confirmation

No source files modified. Deliverable written to `.context/praxis/audit/2026-06-12-1/areas/php-free-plugin/handoffs/finder-comments.md`. Working tree clean except for this file and its process reflection.
