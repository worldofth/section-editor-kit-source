```yaml
agent_step: generator
predecessor_reads:
  - task_id: "ds-10-3"
    handoff: "tasks/ds-10-3/handoffs/generator-result-1.md"
    notes: "Read for the fixture-isolation seed/capture/revert pattern (temporary theme global.yaml + DB row) and to understand why premium-global-sections-list / premium-global-section-edit-nested / editor-global-section-field are currently in a gate-closed state — directly informed the keep-full call on premium-global-sections-list."
tool_friction:
  - pattern: "agent-browser screenshot has no CSS-selector-scoped capture mode"
    detail: "The task prompt's language ('crop to #sek-section-usage-list', 'a selector other than full') reads as if a scoped screenshot exists. `agent-browser screenshot --help` confirms only --full/-f or a plain viewport capture. Worked around by combining `agent-browser get box <selector>` (returns getBoundingClientRect-relative-to-viewport JSON) with a small PIL crop script, since the manifest's own prior comments on the two mandatory-recrop records already flagged this constraint — confirmed rather than rediscovered from scratch."
    count: 1
  - pattern: "Rebuild section usage button silently indexed zero rows"
    detail: "Clicking 'Rebuild section usage' returned a 200 OK with {processed:6,complete:true} but wp_sek_section_usage stayed empty. Diagnosed via direct wp-eval (querying the table), then a manual fetch() with a bad nonce (403, wrong lead), then patching window.fetch to capture the real UI-triggered request/response, then reflection-invoking UsageIndexer::extractSections() directly to find the __kind:'tabs' mismatch between the editor's in-memory display shape and the actually-persisted _sek_data. This was a real diagnostic detour (roughly 8-10 tool calls) for what turned out to be a pre-existing production bug, not a task requirement — resolved by seeding the usage table directly instead of fixing the plugin."
    count: 1
  - pattern: "Wrong value restored on field-ux-post-object cleanup"
    detail: "After clearing Related Articles Entry 1's post-object value to reproduce the search-dropdown capture state, I restored it by selecting the first plausible-looking search result ('Config that lives in git') without checking the original value first. Caught by grepping the demo-content fixture JSON's `articles: [...]` array order against DemoImporter.php's article-1/2/3 title mapping, then re-cleared and re-selected the correct title ('Why we split concerns by section')."
    count: 1
  - pattern: "Editor mode toggle double-click from an unread background command"
    detail: "Backgrounded a `cp` command chained with `|| agent-browser click e4` (intended as a fallback); the shell treated it as a background job, and I then issued a second `click e4` before checking the first one's outcome, toggling Source View back to Source View instead of Visual Editor (two toggles cancelled out the intended single toggle). Caught immediately via a fresh snapshot showing 'Switch to visual editor' still present; fixed with one more correctly-sequenced click."
    count: 1
clean_runs:
  - "The `get box <selector>` + PIL-crop pipeline worked cleanly and repeatably across ~18 shots once established — no further friction after the first two (mandatory) recrops proved the approach."
  - "agent-browser login flow (navigate → snapshot -i → fill → fill → click) worked first-try on both the premium and free showcases."
  - "`agent-browser mouse move/down/move.../screenshot/press Escape/mouse up` for the mid-drag capture worked first-try, including the cancel-and-verify-order-unchanged follow-up."
  - "Copying/removing clipboard entries and switching the Add-a-section modal's tabs (Sections/Global Sections/Clipboard) via ref-based clicks worked cleanly with no ambiguous-selector issues."
suggestions:
  - "For 'tool_friction: agent-browser screenshot has no CSS-selector-scoped capture mode' — RECIPE.md's screenshot section could state the get-box-then-crop workaround explicitly as the canonical recrop technique (with the crop.py shape), rather than leaving each task to rediscover/reinvent it from the two existing manifest comments."
  - "For 'tool_friction: Rebuild section usage button silently indexed zero rows' — if a future task needs a populated wp_sek_section_usage table for capture purposes, static context could pre-warn that the live Rebuild button is currently non-functional against real editor-saved data (see the ds-10-5 Coordination note) and that direct wp-eval seeding is the known-working path, saving the ~8-10 call diagnostic detour."
```
