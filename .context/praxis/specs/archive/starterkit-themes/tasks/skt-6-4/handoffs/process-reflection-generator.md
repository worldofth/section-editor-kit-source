agent_step: generator
predecessor_reads:
  - task_id: "skt-6-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing for the render-loop/helper contract (fieldwork_include_block() closure scope, the icon-manifest curated list) and the theme's pre-task active-theme state (sage) for cleanup verification"
  - task_id: "skt-6-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing carry-forward: CSS-rebuild-and-commit discipline, the _sek_data envelope shape + plain-string (not --format=json) wp post meta update gotcha, and the class-coverage double-verification method"
  - task_id: "skt-5-4"
    handoff: "n/a — read the Blade source directly (job-listing.blade.php) rather than the authoring handoff, since the parity-table discipline requires cross-checking the live Blade file, not a summary of it"
    notes: ""
  - task_id: "skt-5-5"
    handoff: "n/a — read event.blade.php and faq.blade.php directly for the same reason"
    notes: ""
tool_friction:
  - pattern: "Shell escaping for CSS-selector-matching regex (Tailwind arbitrary-value class tokens) failed twice with different shell tools before landing on a Python script"
    detail: "First attempt: bash grep -qF with a sed-based backslash-escape produced false MISSING results for every bracketed/parenthesized/dotted class token (bg-[var(--sek-color-outline)], gap-1.5, etc.) because the escaping level was wrong relative to grep -E's regex engine. Second attempt: a zsh for-loop over class tokens containing literal `{`/`}` characters (from the `[^{]` character-class pattern) triggered zsh's brace-expansion/arithmetic-context parsing (`bad math expression at '^{'`) even though the string was quoted. Resolved by writing a small standalone Python script that does an explicit character-by-character CSS-escape (`.`, `[`, `]`, `(`, `)`, `:`, `,`, `/`, space → backslash-prefixed) and uses `re.search` per token — avoided shell quoting/escaping entirely."
    count: 2
  - pattern: "Preview iframe is a srcdoc iframe with no src attribute; the outer wp-admin page's own scroll does not move the iframe content"
    detail: "First `agent-browser scroll down` scrolled the wp-admin page itself (revealing Yoast SEO panel content below the editor), not the preview iframe. Confirmed via `agent-browser eval` that `iframe.src` was empty (srcdoc-based). Fixed by using `agent-browser eval` to call `iframe.contentWindow.scrollTo(0, 1200)` directly, which correctly scrolled the preview content to reveal the Event/FAQ sections."
    count: 1
clean_runs:
  - "docker exec sek_free_php_cli php -l <path> for PHP lint — worked first time once the correct container name (sek_free_php_cli, discovered via `make up SITE=free` output) was used instead of guessing a docker-compose service name"
  - "npm run lint:config from repo root — worked first time, correctly picked up all three new section YAMLs under the existing fieldwork-classic glob (no config change needed, unlike skt-6-1's one-time glob extension)"
  - "wp post meta update 5 _sek_data \"$(cat file)\" as a plain string (not --format=json) — worked first time per skt-6-3's carry-forward gotcha, confirmed via wp post meta get returning valid JSON (not a PHP-serialized string)"
  - "agent-browser wp-login-flow (fill username, fill password, click Log In) — worked first time"
  - "Python-based text-diff A/B between classic and Sage curl responses (strip scripts/styles/tags, slice between section markers, compare) — produced a clean MATCH verdict for all three sections on first run"
suggestions:
  - "For the CSS-class-coverage check specifically: future tasks in this theme should skip the bash/zsh escaping attempts entirely and go straight to a small Python script — this is now the third task in the cluster (after skt-6-2's iter-2, skt-6-3) to need class-coverage verification, and the shell-escaping friction pattern (bad regex escaping, zsh brace-expansion collision) recurred here despite skt-6-3's handoff documenting a working two-part method that used shell tooling. Codifying the Python-script approach in a shared note would save a debug cycle for skt-6-5."
  - "For agent-browser against this plugin's preview iframe specifically: note in a shared context file that the preview iframe is srcdoc-based (empty .src) and must be scrolled via `agent-browser eval` + `iframe.contentWindow.scrollTo(...)`, not `agent-browser scroll`, which targets the outer page."
