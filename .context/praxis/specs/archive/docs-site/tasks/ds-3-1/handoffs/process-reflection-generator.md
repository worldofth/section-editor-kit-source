agent_step: generator
predecessor_reads:
  - task_id: ds-3-1
    handoff: "generator/schema-input-notes.md"
    notes: "Static context snapshot; treated as orienting-only per its own instruction. Live schema jq extraction overrode it on two points (null-vs-tab arm, tab top-level status)."
tool_friction:
  - pattern: "jq -r prints JSON null as the literal string 'null'"
    detail: "First arm enumeration (jq -r '.properties.type.const') printed 'null' for the bare-$ref TabFieldConfig arm, matching the static context's mistaken 'null' field type. Re-running with to_entries + ref-vs-const columns revealed arm 20 is {\"$ref\":\"#/definitions/TabFieldConfig\"} → type.const 'tab'. The -r null artefact was the source of the note's error."
    count: 1
  - pattern: "jq errors on arms lacking .properties"
    detail: "The per-arm property-keys extraction threw 'null has no keys' at the bare-$ref arm; re-ran with (.properties // {}) and (.const // '??') defensive fallbacks."
    count: 1
  - pattern: "zsh glob mangled an inline node --input-type=module -e script"
    detail: "The heredoc-free inline ESM script hit '(eval): no matches found' because unescaped regex/newlines were glob-expanded by zsh. Rewrote the reconciliation script to a scratchpad .mjs file and ran it with node <file>."
    count: 1
clean_runs:
  - "Astro hook discovery: rg for 'astro:' in the installed integrations.d.ts + a targeted Read of lines 300-360 gave the exact hook name/signature (astro:config:setup) on the first attempt — no WebFetch, no guessing."
  - "generate.mjs ran and emitted 43 fragments on first execution; vitest passed 16/16 first run."
  - "Freshness-gate tripwire (exit 0 → perturb → exit 1 → regenerate → exit 0) behaved exactly as designed on the first attempt."
  - "Idempotence check via sha256sum of the fragment tree before/after a second run produced an empty diff first try."
suggestions:
  - "The static-context briefing (schema-input-notes.md) should have captured the arm enumeration with jq's to_entries (ref-or-const) rather than a bare 'jq -r .type.const', which silently turned the bare-$ref tab arm into a phantom 'null' field type. Recommend the task-creation template's schema-extraction guidance warn that 'jq -r' renders JSON null as 'null' and that bare-$ref oneOf arms need $ref resolution before reading type.const."
