agent_step: generator
predecessor_reads:
  - task_id: "skt-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing precedent for the .gitignore negation shape, the icon()/sek_static_map() design rationale, the trimmed-base-view-surface decision (no single.blade.php/single.php), and the generator-result handoff structure itself. Read in full before authoring any theme file."
  - task_id: "skt-5-6"
    handoff: "handoffs/generator-result-1.md"
    notes: "Referenced indirectly via the callout.blade.php/callout.yaml read (not the handoff file itself) to confirm the embeddedCta 'sections' field does not re-invoke the section partial — this shaped the recursive-descent scope decision."
tool_friction:
  - pattern: "Bash output truncation on unfiltered find"
    detail: "First `find .../fieldwork -type f` (no exclusions) walked node_modules and produced a 4.2MB output written to a side file instead of inline — had to re-run with `-not -path '*/node_modules/*' -not -path '*/vendor/*'` to get a usable file listing."
    count: 1
  - pattern: "Read tool truncation on the lessons index"
    detail: "lessons/index.yaml (26k+ tokens) exceeded the single-Read cap; needed a second Read call with offset=368 to reach lessons 45 onward, including the two prescribed weight-5 lessons that happened to sit past the truncation point."
    count: 1
clean_runs:
  - "npm install + npm run build (Tailwind CLI + svgstore) in the new theme directory succeeded first try with zero dependency-resolution issues, producing a working public/css/app.css and public/icons/sprite.svg."
  - "Docker preflight (make up SITE=free / make isAccessible SITE=free) and wp-cli theme activation both worked cleanly first try, no retries."
  - "agent-browser login-flow + post-edit navigation + iframe contentDocument inspection worked on the first attempt using the wysiwyg-iframe-exclusion filter pattern documented in the skill's own reference doc — no trial-and-error needed to find the right iframe."
  - "git add -n dry-run confirmed the .gitignore negation correctly staged all 24 theme files (and correctly excluded node_modules) without needing a second attempt."
suggestions:
  - "For tasks whose static-context or lessons-index reads are known to exceed a single Read's token cap (this repo's lessons/index.yaml is a recurring case at 75+ lessons), the task prompt could pre-name the offset needed to reach the prescribed lesson IDs, saving one blind second Read."
