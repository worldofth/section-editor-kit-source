# Finder Handoff — php-free-plugin / comments

audit: 2026-06-11-1
area: php-free-plugin
category: comments
finder_agent: finder
date: 2026-06-11

## Pre-filter

Deterministic pre-filter: none (per catalogue entry — comments require semantic reading; no grep produces a useful candidate set).

## Candidate sweep

All in-scope PHP files were read in full:

- `wp-component-editor.php` (entry file)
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

Test files under `tests/` were not primary candidates because the category's "Do NOT flag" list excludes test-description comments; they were consulted only to verify source claims.

## Findings

```yaml
findings:

  - finding_id: php-free-plugin-comments-1
    file: site/web/app/plugins/wp-component-editor/includes/PreviewController.php
    line: "169-175"
    category: comments
    severity: low
    confidence: medium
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
        - "includes/PreviewController.php:418 — $this->renderEnvelope($postId) called inside renderFragments() for the includeEnvelope path"
        - "includes/PreviewController.php:468-496 — renderEnvelope() method is alive and in active use"
    what: "The renderPopupPage() docblock describes renderEnvelope() as 'the old approach' that this method supersedes, but renderEnvelope() is still alive and actively called from renderFragments() for the includeEnvelope response path."
    why: "A reader of the docblock will conclude that renderEnvelope() was replaced/deprecated when building their mental model of the preview system. In fact renderEnvelope() serves a distinct consumer (the ifm-7.5-review fragment-envelope path) and was not replaced — only the popup use case was moved to renderPopupPage(). The misframing could cause a future author to wrongly remove or bypass renderEnvelope() on the assumption it is dead."
    suggested_direction: "Narrow the 'why this beats' rationale to be popup-specific ('Why this beats using renderEnvelope() for popup rendering') and note that renderEnvelope() remains the correct approach for the fragment-envelope consumer."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: php-free-plugin-comments-2
    file: site/web/app/plugins/wp-component-editor/includes/AssetLoader.php
    line: "113-115"
    category: comments
    severity: low
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        // Mirror the CSS-enqueue branch from enqueue() for parity.
        // The skeleton module has no styles; this branch will no-op until
        // wpi-4-2 or later adds CSS to the integration entry.
      references:
        - "src/integrations/yoast/index.ts — no CSS import present; the entry file adds no stylesheet"
        - ".context/praxis/audit/2026-06-11-1/baseline/git-log-recent.txt — wpi-4-2 commit 60e54999 'Implement Yoast bridge' is present in git history; wpi-4-2 is complete"
    what: "The comment says the CSS-enqueue branch 'will no-op until wpi-4-2 or later adds CSS to the integration entry', but wpi-4-2 is now completed and added no CSS — the branch no-ops permanently, not temporarily."
    why: "The comment frames the no-op as a transitional state pending a named spec phase (wpi-4-2). That phase is done; the no-op condition is now permanent unless a future author deliberately adds CSS. A reader encountering this comment will mistakenly believe wpi-4-2 was not yet complete and the branch will eventually activate on its own, rather than understanding it is a dead branch until a future explicit decision to add styles."
    suggested_direction: "Replace the spec-phase forward reference with the current invariant: the Yoast integration has no associated stylesheet; the CSS branch is retained for future parity if styles are added."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

## Out-of-scope observations

- The overall comment quality across this area is high. The majority of inline comments explain non-obvious invariants (ESM module URL identity in AssetLoader, FIFO eviction transaction in ClipboardRepository, dbDelta column-removal limitation in ClipboardTable, cross-plugin registry priority in wp-component-editor.php, path-allowance gate placement in SectionRenderService). These are all load-bearing and correctly excluded from findings per the "Do NOT flag" list.
- Spec-phase reference comments using `pa-8-1` / `pa-8.5-6` in AdminPages.php (lines 404–406) document a cross-plugin invariant (postId===0 sentinel shared between the free plugin's config-editor context and the premium plugin's global-section editor). This is a hidden contract imposed by the premium plugin and is correctly excluded from findings.
- The SectionRenderService class-level docblock (lines 26-28) references "lesson refactors-replace (weight 4)" in an architectural-anchor comment. The claim (that the old `view()` call in `renderFragmentView()` was replaced by the service) is verified accurate: `renderFragmentView()` delegates to `sectionRenderService->renderSection()` with no direct `view()` call.
