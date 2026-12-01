agent_step: generator
predecessor_reads:
  - task_id: "ds-9.5-4"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for the config-enablement lesson — ds-9.5-4's Deviation 2 and 'Reachability diagnosis' sections independently confirmed the exact global.yaml directory placement and gate mechanism this task documents; reused its temporary-file path and section handles (hero/cta) verbatim rather than re-deriving from scratch."
tool_friction:
  - pattern: "Reading source before assuming the field type's UI shape"
    detail: "The task's own example prose (promo-band.yaml with a custom global-section field) implied a single usage pattern. Reading GlobalSectionField.tsx first revealed it has no in-field select control, which would have made a straightforward 'capture the field with a picker button' plan fail. Had to trace ComponentSelectorModal.tsx -> GlobalSectionsTab.tsx -> globalSectionConfig.ts to find the actual, fully-wired entry point (the Add Section modal's Global Sections tab inserting a synthetic wrapper section). This was a research detour, not a failed tool call, but it consumed several Read calls that a prompt naming the wrapper-section mechanism up front would have saved."
    count: 1
  - pattern: "agent-browser command occasionally backgrounded unexpectedly"
    detail: "One two-command agent-browser invocation (navigate + snapshot piped) silently ran in the background rather than returning inline output; had to read the background task's output file after a short wait. No retry or failure was involved, just an extra round-trip to fetch the result."
    count: 1
clean_runs:
  - "Full login -> navigate -> snapshot -i -> fill -> click flow for both the Global Sections edit-screen capture and the page-editor capture worked first-try with no ref mismatches, across roughly 15 sequential agent-browser calls in one continuous session (no agent-browser close between the two shots)."
  - "wp eval / wp post delete cleanup commands (docker exec sek_premium_php_cli ...) all succeeded on the first attempt, including the direct $wpdb->delete() call to remove the seeded global-sections row without going through the admin UI's delete-with-usage-check flow."
  - "docs-site npm run build was already set up (node_modules present) and ran clean on the first attempt after the content edits, with the new images picked up automatically by the existing 25-entry manifest loop."
suggestions:
  - "For future tasks touching a field type whose docs example only shows one authoring shape, the task prompt could pre-name any additional shipped entry points (or explicitly instruct the generator to grep the React field component for how its value actually gets set) — this would have skipped the GlobalSectionField.tsx -> ComponentSelectorModal.tsx -> GlobalSectionsTab.tsx trace and let the capture plan be settled before opening agent-browser."
