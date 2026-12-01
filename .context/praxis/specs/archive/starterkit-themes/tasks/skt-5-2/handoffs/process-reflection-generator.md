agent_step: generator
predecessor_reads:
  - task_id: "skt-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing per handoff-runtime-read — confirmed theme path, icon()/sek_image()/sek_text() call shapes, .sek.yml/blocks/ discovery layout, and the Coordination notes section (icon-name reconciliation gap still open, main.yaml already fully pre-declared)"
tool_friction:
  - pattern: "Icon-field picker vocabulary required tracing through three layers before the correct svgPath/icons[] shape was clear"
    detail: "Needed to read src/types/index.ts (IconFieldOptions/FieldOption), src/components/fields/IconField.tsx (confirms options.icons[].value doubles as both stored value AND the useSvgSprite symbolId), and grep every existing icon-field YAML (kitchen-sink.yaml, kitchen-sink-arc-b.yaml, showcase.yaml) plus the plugin's actual dist/icons/feature-icons.svg symbol ids before understanding that the picker's svgPath sprite is deliberately decoupled from any theme's own render sprite in this codebase."
    count: 1
  - pattern: "Tailwind v4 content-scanning concern turned out to be a false alarm requiring extra verification"
    detail: "tailwind.config.js's content: array looked dangerously narrow (only node_modules/@relume_io), which would mean hero.blade.php's utility classes never get scanned. Had to check app.css for Tailwind v4's @source directives (which do cover resources/views/) before confirming this wasn't a real gap — the JS config content array is a v4-era vestige."
    count: 1
clean_runs:
  - "node scripts/lint-config.js against the new hero.yaml passed clean on the first run, confirming the schema-shape research (icon/link/block-padding/hidden field options, pulled from kitchen-sink.yaml + section.schema.json) was correct before ever touching Docker."
  - "npm run build / npm run build:icons in the fieldwork theme both succeeded first try with no missing-dependency surprises, since skt-5-1 had already proven the pipeline."
  - "docker exec ... wp eval + wp post create/delete for the live smoke test worked first-try once the correct _sek_data shape (page_tabs.content_tab.content[], each entry needing handle + templatePath + values) was confirmed by reading sectionsDataLayer.ts — no trial-and-error against the live site."
suggestions:
  - "For icon-field task-creation prompts: name explicitly that options.icons[].value in a section YAML is a picker-preview concern decoupled from the render-time symbol vocabulary (the plugin's dist/icons/feature-icons.svg vs. a theme's own curated Tabler sprite are two different things) — would have saved the multi-file trace in tool_friction #1."
  - "For any future Phase 5/6 task inheriting a theme scaffold that claims 'tokens/fonts already wired,' add an explicit verification step in the task-creation prompt (grep the theme tree for --sek-color- before trusting the claim) — this task's Deviation #1 shows the claim can be stale relative to what the predecessor scaffold task actually shipped."
