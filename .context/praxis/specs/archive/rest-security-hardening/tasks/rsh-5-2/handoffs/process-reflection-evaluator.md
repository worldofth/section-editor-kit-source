agent_step: evaluator

predecessor_reads:
  - task_id: "rsh-5-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration-1 generator handoff read in full; load-bearing for the sweep table, file list, and claimed test counts cross-checked against the live diff and a fresh make test run."

tool_friction:
  - pattern: "wp eval-file does not populate $argv for extra positional args"
    detail: "Wrote a seed/restore script keyed on `$mode = $argv[1] ?? 'seed'` intending `wp eval-file script.php restore` to select the restore branch. wp-cli's eval-file does NOT expose extra CLI args as $argv inside the evaluated file (confirmed via a throwaway var_export($argv) probe, which errored 'Undefined variable $argv'). Both 'restore' invocations silently fell through to the 'seed' default, re-running the seed logic and overwriting the backup file with already-corrupted data on both premium and free sites."
    count: 2
  - pattern: "Recovery from the above required cross-referencing a canonical fixture, not the (corrupted) runtime backup"
    detail: "Reconstructed the two mutated leaf values (hero.primaryCta.url, pricing.plans[*].accentColor) from site/web/app/plugins/section-editor-kit/demo-content/fixtures/starterkit-showcase.json, first diffing the fixture against the live (corrupted) _sek_data section-by-section to confirm every OTHER diff was a benign import-time placeholder resolution (@@att:/@@post:/@@user:/@@term:/@@menu: -> real IDs, __kind tag, generated section ids), not further corruption, before trusting the fixture's literal values for the two touched fields and patching only those in place."
    count: 1
  - pattern: "Non-popular pricing plan seeded first, which never renders (accentColor is only emitted when isPopular is true)"
    detail: "First seed targeted plans[0] ('Starter', not popular); the live style-attribute check came back with a valid pre-existing hex color from a different (popular) plan, which looked like a false negative until the plan's `isPopular` flag was inspected. Had to identify the popular plan index and re-seed that one instead."
    count: 1
clean_runs:
  - "agent-browser open + eval against both live sites worked first try, no CLI flag discovery needed (screenshot --full <absolute-path> pattern from commands.json applied cleanly)."
  - "Docker preflight (make up SITE=free/premium, make isAccessible) and make test both succeeded on the first invocation, matching the handoff's claimed counts exactly."
  - "git diff / git status based scope-creep and correctness verification (esc_url, sanitize_hex_color, sek_text byte-identity) required no retries."

suggestions:
  - "Add a `wp-eval-file-no-argv` entry to commands.json's docker-db-query / wp-eval-bootstrap-globals section: wp eval-file does not forward extra CLI positional args as $argv inside the script; a mode switch needs a separate file, an environment variable, or a sentinel value written to a side-channel file, not $argv[N]. This is the same 'gotcha' shape as the existing wp-eval-bootstrap-globals entry and would have saved the recovery detour here."
  - "For any future browser-spot-check task that seeds a value only rendered under a conditional (e.g. accentColor gated on isPopular), the task prompt could note 'confirm which repeater row is the one actually rendered before seeding it' — the same silent-false-negative shape as the isPopular gate here would recur for any conditionally-rendered field."
