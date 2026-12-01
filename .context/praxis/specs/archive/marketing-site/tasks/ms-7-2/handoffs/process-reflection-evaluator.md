agent_step: evaluator
predecessor_reads:
  - task_id: "ms-7-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration 1 — the generator's sitemap confirmation, OG-image manifest, robots endpoint output, and netlify.toml shape were the claims this audit verified independently against the actual built dist/ output and source files, not trusted as-stated."
tool_friction:
  - pattern: "rg inside a zsh for-loop body reported 'command not found' despite `which rg` resolving fine outside the loop"
    detail: "A single Bash call wrapping `for f in ...; do rg -o '...' \"$path\" || echo ...; done` failed every iteration with '(eval):5: command not found: rg', even though a bare `rg -o '...' dist/index.html` run immediately after in a fresh call worked. Root cause not isolated (looked like a one-off shell/eval quirk, not a PATH issue, since rg worked both before and after). Worked around by issuing one rg call per file instead of looping — cost one extra round-trip, no real time lost."
    count: 1
clean_runs:
  - "All three mechanical checks (marketing-type-check, marketing-build, marketing-test) ran clean on first attempt with node_modules already present — no install step needed."
  - "rg-based assertions (sitemap integrations array, /article exclusion grep, og:image meta extraction, base-key absence, adapter/secret absence) all matched on the first pattern tried against the real dist/ output and source files."
  - "`file` on each public/og/*.png gave an immediate, unambiguous 1200x630 dimension confirmation without needing a sharp one-liner."
  - "Reading astro.config.mjs directly settled the 'is the OG generator wired into astro build' question definitively — only buildKitZipIntegration's astro:build:start hook exists; no OG-related hook."
suggestions: []
