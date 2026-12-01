# Verifier Handoff — php-free-plugin / comments

audit: 2026-06-11-1
area: php-free-plugin
category: comments
verifier_agent: verifier
date: 2026-06-11

## Pre-filter

Deterministic pre-filter: none (per catalogue entry). No command was re-run.

## Verification summary

Two findings received from finder. Both verified. Zero contradicted. Zero uncertain.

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
    verifier_status: verified
    verifier_notes: "Cited block at lines 169-175 matches the live file exactly; renderEnvelope() confirmed present at lines 468-496 and actively called at line 418 inside renderFragments() — the misalignment claim is accurate."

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
    verifier_status: verified
    verifier_notes: "Cited comment at lines 113-115 matches the live file exactly; src/integrations/yoast/index.ts contains no CSS import; commit 60e54999 (wpi-4-2) confirmed present in git-log-recent.txt baseline — staleness claim is accurate."
```

## Coverage gaps

none — no deterministic pre-filter exists for this category; the finder explicitly enumerated all 18 in-scope PHP files and documented the sweep. No candidates were identified that the finder did not flag.
