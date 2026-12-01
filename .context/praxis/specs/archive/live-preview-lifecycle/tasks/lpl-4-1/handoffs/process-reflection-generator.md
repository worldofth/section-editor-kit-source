agent_step: generator
predecessor_reads:
  - task_id: "lpl-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read for the shipped lifecycle semantics subsection (hook signatures, temp-wrapper container meaning, batch ordering, tracked-id seeding) — load-bearing for every mechanic in app.js."
  - task_id: "lpl-3-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "iter-2 delta (usePreview.ts id-keyed dirty tracking) — no lifecycle subsection of its own, but load-bearing for why every road-test edit must change a real value (byte-identical re-emits produce no fragment update)."
  - task_id: "lpl-3-1"
    handoff: "handoffs/evaluator-result-2.md"
    notes: "Confirmed the drag-reorder browser evidence (zero __sekLog entries, {\"sections\":[]}) and the dnd-kit manual-mouse-sequence workaround referenced again in this task's leg 6."
  - task_id: "lpl-3-review"
    handoff: "reviews/phase-3-review.md"
    notes: "L3 empty-container obligation (sekInit must tolerate a container yielding zero anchored roots) and the M1/M2 deferred-follow-up items, which this task deliberately does not re-open."

tool_friction:
  - pattern: "iframe index shifted after adding a WYSIWYG-bearing section"
    detail: >
      The initial instrumentation targeted `document.querySelector('iframe')`
      (the only iframe present at that point — the preview). Adding the
      kitchen-sink section inserted a TinyMCE WYSIWYG field
      (`id="wysiwyg-...ksWysiwyg_ifr"`) as an EARLIER iframe in DOM order, so a
      later `document.querySelector('iframe')` silently resolved to the
      TinyMCE iframe instead of the preview. The first post-insert log read
      returned an empty/undefined result and looked like instrumentation loss.
      Root-caused by enumerating all iframes and switching every subsequent
      selector to `[...document.querySelectorAll('iframe')].find(f =>
      !f.id.startsWith('wysiwyg'))`, which is robust regardless of how many
      WYSIWYG iframes accumulate.
    count: 1
  - pattern: "dnd-kit grip coordinates go off-screen when the dragged section is expanded"
    detail: >
      After the kitchen-sink section (a long field-heavy accordion) was left
      expanded, sibling grips below it reported `getBoundingClientRect()` y
      values in the thousands (far past the viewport) because the expanded
      section pushed the whole sidebar layout down. The manual mouse sequence
      from the agent-browser SKILL's dnd-kit subsection assumes on-screen
      coordinates; collapsing the dragged section's accordion first (one
      click on its header) brought all grips back into the 400-900px
      viewport band before driving the drag.
    count: 1
  - pattern: "task brief's A7 full-page expectation did not match the shipped PHP behaviour"
    detail: >
      The brief's leg 8 wording implied a fresh full preview load of the
      unmarked CTA template would arrive fallback-WRAPPED. Reading
      `PreviewController.php` directly (lines ~479-501) showed the full-page
      detection path is warn-only by design ('wrapping on full pages,
      warnings only... Live pages never call this method') — only the
      fragments path (`renderFragments`, ~379-421) applies the legacy wrapper
      div. This is not a bug; FR5 in spec.md says the same thing explicitly
      ('Full-page detection reports per-section warnings through the same
      console channel'). Resolved by testing both channels honestly: the full
      page load for the warning-only evidence, then a CTA field edit
      (fragment path) for the wrap+warning evidence — rather than forcing the
      full-page load to produce a wrap it was never designed to produce.
    count: 1
clean_runs:
  - "Container-scoped window-resize teardown verification via a patched window.removeEventListener('resize', ...) counter (installed just before confirming the section removal) cleanly proved the registry-based cleanup fired exactly once, without needing to reach into the module-private WeakMap."
  - "The sek-preview-payload-capture fetch-patch snippet from commands.json worked unmodified against the iframe's contentWindow.fetch across three separate installations (post-insert, pre-reorder, pre-A7-edit) with no adaptation needed."
  - "Theme rebuild (npm run build in the Sage theme dir) and the plugin builds (build:free, build:premium) all ran clean on the first attempt; manifest.json's app.js entry updated hash in the same command."
  - "wp post meta list / wp post meta get via the resolved sek_premium_php_cli container worked directly for both the pre-test and post-test _sek_data reads — no TLS fallback needed since these are wp-cli-native calls, not raw `wp db query`."
suggestions:
  - "For agent-browser road tests against a page with a WYSIWYG field type, prompt authors up front that document.querySelector('iframe') becomes ambiguous the moment any wysiwyg field mounts its own TinyMCE iframe — name the id-prefix-exclusion selector pattern in the SKILL itself rather than leaving each task to rediscover it (supports the tool_friction entry above)."
  - "The dnd-kit SKILL subsection could note that an expanded accordion item pushes sibling grips far below the viewport, and that collapsing the dragged item first keeps coordinates on-screen — a one-line addition would save the coordinate-off-screen rediscovery this task hit."
