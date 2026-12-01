session_file: .context/praxis/specs/docs-site/progress/session-037.md
session_number: 37

commit_message: |
  [ds-10-4]: feat - Image lightbox/zoom for docs images

  Implemented click-to-enlarge lightbox for every docs image via an Astro
  integration that injects a client-side script on every page, mirroring the
  existing fieldReferenceIntegration() precedent. The generator verified both
  named candidate routes (Starlight component override, rehype plugin wrapper)
  exist in the installed source but neither is sufficient on its own; the
  chosen mechanism (Astro core's injectScript('page', …)) is grounded in
  integrations.d.ts and traced through the build pipeline. No external
  dependencies or CDN scripts. Docs-site package.json unchanged. Verified
  live: click opens full-viewport popup with image readable at up to popup's
  full width (genuinely larger than inline); tall images are scrollable
  (scroll height confirmed for 1920×2844 screenshot); Escape and click-outside
  both dismiss with focus returned to triggering image; reduced-motion toggle
  gates the opacity transition, not the functionality.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded:
  - type: implementation_approach
    description: "Mechanism decision — verified both named routes (Starlight component override via MarkdownContent.astro, rehype plugin wrapper) exist in installed @astrojs/starlight@0.42.0 and astro@7.3.2 source. The override has no per-image slot (wraps entire markdown block); the rehype route only marks up the AST at build time without removing the need for the same client-side script. Used Astro core's injectScript('page', …) instead (verified against integrations.d.ts:305,324, traced through vite-plugin-scripts/index.js, vite-plugin-app/environment.js:135, and static build pipeline to confirm real/wired). This is a finding-corrects-assumption: the task's two-route framing was accurate about existence but incomplete about sufficiency; the installed source supports a third mechanism that is the actual best fit."
  - type: technical_constraint
    description: "Focus restoration tabindex cleanup deferred to trigger's next blur event instead of synchronous removal. Road-testing in Chromium showed immediate removal un-focused the element (document.activeElement ended up on <body> even though .focus() was called). Fix verified live: tabindex cleanup occurs on the triggering image's subsequent blur event when focus moves elsewhere."
  - type: validation_failure
    description: "Popup image sizing changed from centered-and-height-capped (display: flex, align-items: center, justify-content: center, max-height: 100%) to width-first-and-scrollable (overflow-y: auto, no height cap). Road-testing against 1920×2844 WP-admin screenshot showed the first approach rendered the image narrower than the inline embed (~447px vs ~630px in column) because height-constrained tall images width-squeeze below their column width. Fix renders same image at ~1063px wide (vs ~630px inline) with overlay confirmed scrollable (scrollHeight: 1802 vs clientHeight: 720)."

diagram_updates: null

assumption_log_audit:
  spec: docs-site
  rows_reviewed: [A1, A2, A3, A4, A5]
  rows_updated: []
  disposition: "No assumption validation log rows affected by this task. The ds-10-4 task is a UX enhancement (image lightbox/zoom affordance) that does not exercise any assumption's validation method. Assumption rows A1–A5 address the docs build's core premises (Astro integration vs prebuild, committed artifacts without regeneration, relative imports, getting-started reproducibility, peer-dependency isolation). The image lightbox is a reader-facing feature addition and does not validate or challenge any of those assumptions. Explicitly recorded: **no row closes this phase** (task adds affordance, not assumption audit)."
