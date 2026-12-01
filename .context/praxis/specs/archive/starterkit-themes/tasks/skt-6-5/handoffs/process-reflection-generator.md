agent_step: generator
predecessor_reads:
  - task_id: "skt-6-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing for the render-loop/helper contract (fieldwork_include_block() closure scope, sek_static_map()'s exact signature/behaviour, the icon-manifest curated list) and the theme's pre-task active-theme state (sage) for cleanup verification"
  - task_id: "skt-6-4"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing carry-forward: CSS-rebuild-and-commit discipline, the _sek_data envelope shape + plain-string (not --format=json) wp post meta update gotcha, the Python-script class-coverage double-verification method (used directly this time, no shell-escaping detour), and the curated 12-icon manifest list"
  - task_id: "skt-5-5"
    handoff: "n/a — read related-articles.blade.php directly rather than the authoring handoff, since the parity-table discipline requires cross-checking the live Blade file, not a summary of it"
    notes: ""
  - task_id: "skt-5-6"
    handoff: "n/a — read find-us.blade.php, callout.blade.php, and cta.blade.php directly for the same reason; also read the vocabulary doc's block-12 section (skt-5-6 iteration-2 correction) for the callout->cta cross-theme-discovery defect history"
    notes: ""
tool_friction:
  - pattern: "agent-browser eval's return value is silent unless the script is an IIFE AND --json is passed"
    detail: "First attempt used a bare arrow-function definition `() => {...}` (not invoked) with the default text output mode; the command reported success but printed no return value (empty `data: {}` when re-run with --json). Second attempt wrapped the same body in an immediately-invoked function expression `(() => {...})()` and added the global `--json` flag before the `eval` subcommand — this returned the full JSON payload (`{hasFatal, hasWarning, sectionsWrapper, bodyClass, ...}`) correctly. The fix was two-part: invoke the function, and read via --json rather than the default text renderer."
    count: 2
  - pattern: "Python CSS-class-coverage script worked first-try this time (no shell-escaping detour)"
    detail: "Applied skt-6-4's suggestion directly: went straight to a standalone Python script (character-by-character CSS-escape of `.[](){}:,/%#` then `re.search` per extracted class token) instead of attempting any bash/zsh grep-based approach first. 63/63 tokens matched on the first run, zero debug iterations — confirms skt-6-4's process-reflection suggestion was correctly load-bearing for this task."
    count: 0
clean_runs:
  - "docker exec sek_free_php_cli php -l <path> for PHP lint — worked first time, container name known from skt-6-4's precedent"
  - "npm run lint:config from repo root — worked first time, correctly picked up all four new section YAMLs (37/37 total, up from 33) under the existing fieldwork-classic glob"
  - "wp post meta update 5 _sek_data \"$(cat file)\" as a plain string (not --format=json) — worked first time per the carry-forward gotcha, including a nested sections-typed field (callout's embeddedCta array-of-instances) inside the same envelope with no extra handling needed"
  - "agent-browser wp-login-flow (fill username, fill password, click Log In) — worked first time"
  - "Python-based text-diff A/B between classic and Sage curl responses for related-articles and find-us — clean MATCH on first run; the callout section's diff initially reported a false DIFF purely because of an end-marker string mismatch (unrelated to actual content) between the two themes' differently-formatted footer HTML, resolved by direct raw-HTML inspection instead of the marker-sliced diff"
  - "Theme-local cta.yaml/cta.php authored fresh from the start (never pointed at fieldwork's or sage's own cta/cta-1) — the callout->cta embed reachability check (Add Call to Action button present, non-null availableSections) passed clean on first live check, with zero mid-task correction needed, unlike the Sage kit's iteration-1/iteration-2 history for the same defect"
suggestions:
  - "Codify the agent-browser eval two-part fix (IIFE wrapping + --json flag) in a shared context note for future browser-testing tasks against this plugin's preview iframe — the silent-empty-return failure mode (success:true but data:{}) gives no error signal, so an agent without this precedent could plausibly conclude the check passed when it never actually ran."
  - "The theme-local-embed-target-authored-from-the-start pattern (this task's cta.yaml/cta.php) is worth generalising as a standing instruction for any future starter-kit theme that reworks a block-12-shaped 'sections'-restricted embed: author the local target FIRST, never point cross-theme, even provisionally — it converts a known Sage-kit two-iteration defect into a zero-iteration non-issue when applied proactively rather than discovered reactively."
