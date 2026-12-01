agent_step: generator
predecessor_reads:
  - task_id: "sba-4-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Read for the maker-approved --sek-* value set and to confirm tokens.generated.css's :root-only shape (no @theme block) is a deliberate task-creation pin, not a gap to fix. Load-bearing for trusting the generated file as-is."
  - task_id: "sba-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to confirm src/strings/editor.ts owns editorStrings.installProCta and that no .tsx file I touch for the dark: strip carries a string-store obligation beyond the literal class-string edit."
tool_friction:
  - pattern: "Multi-token dark: strings inside a single class-string required exact-match Edit old_string/new_string pairs"
    detail: "Several files (checkbox.tsx, select.tsx, textarea.tsx, radio-group.tsx) had 2-3 dark: tokens scattered inside one long Tailwind class string. Each required copying the full line verbatim from Read output into old_string, then hand-deleting just the dark:-prefixed tokens (plus their trailing space) in new_string. No failures, but required care to avoid an accidental double-space or a stray token left behind."
    count: 5
  - pattern: "Stale dist/ CSS filenames after rebuild"
    detail: "Referenced a pre-edit dist/assets/main-<hash>.css filename in a follow-up grep after making a further source edit (adding bg-background) and rebuilding; the content-hashed filename had changed, so the grep silently failed to find the file rather than erroring loudly (ugrep printed a warning, not a hard failure) until I re-ls'd the directory."
    count: 1
clean_runs:
  - "The single-token dark: strips (button.tsx, tabs.tsx, input.tsx, switch.tsx, TextareaField.tsx, calendar.tsx, toggle.tsx, ComponentCard.tsx) all matched old_string on the first attempt using the exact Read output."
  - "@theme inline rewrite + PHP AssetLoader font enqueues both compiled/parsed cleanly on the first build:premium and build:free runs — no syntax-error iteration needed."
  - "Inspecting the compiled dist CSS (grep for --color-background:, .sek-editor { ... }, --default-font-family:) was an effective way to confirm the @theme inline mechanics actually inlined var() references as documented, rather than trusting the research doc's claim blindly."
suggestions:
  - "For the tool_friction 'stale dist filename' pattern: after any rebuild, re-glob the dist/assets directory (ls) before grepping a specific hashed filename, rather than reusing a filename captured before the rebuild."
