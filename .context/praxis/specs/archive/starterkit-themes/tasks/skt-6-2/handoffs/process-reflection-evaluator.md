agent_step: evaluator
iteration: 2
predecessor_reads:
  - task_id: "skt-6-2"
    handoff: "handoffs/generator-result-2.md"
    notes: "Load-bearing for the fix description (npm run build:css rebuild), the generator's own independent 69-token coverage script, and the re-derived _sek_data envelope (id/handle/templatePath/values, with templatePath required or the render falls into the 'Template missing' branch)."
  - task_id: "skt-6-2"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "The blocking finding this iteration re-checks: 45/69 Tailwind classes missing from public/css/app.css, stale mtime, hero h1 rendering at 16px instead of 45px. Used as the exact regression set to re-verify against."
tool_friction:
  - pattern: "wp post meta update --format=json stores a PHP-serialized array, not a JSON string"
    detail: "SectionRenderer::getData()/loadValuesRecord() expects the _sek_data meta value to be a raw JSON string it json_decode()s itself. Using wp-cli's --format=json flag pre-parses the input and stores it as a native PHP array (serialized), so the plugin's own json_decode() call threw 'TypeError: Argument #1 ($json) must be of type string, array given' at SectionRenderer.php:190. Fixed by storing the JSON as a plain string argument (no --format flag) — wp-cli then stores it verbatim as meta_value, matching what the plugin's write path (POST body -> wp_slash -> update_post_meta) actually produces in normal use."
    count: 1
  - pattern: "agent-browser screenshot flag must precede the path"
    detail: "agent-browser screenshot <path> --full-page failed with a CSS-selector parse error because --full-page (not a real flag; correct one is --full/-f) after the path was interpreted as a second positional selector argument. Checking `agent-browser screenshot --help` resolved it: `agent-browser screenshot --full <path>`."
    count: 1
clean_runs:
  - "Independent Python re-extraction of all class=\"...\" tokens across the three .php files (69 unique, matching both the iter-1 evaluator's and the generator's counts exactly) plus a from-scratch Tailwind-selector-escaping regex against the rebuilt CSS confirmed 0/69 missing on the first attempt — no reliance on the generator's own coverage script, an independently-written check landed on the identical number."
  - "Served-CSS byte-identity check (curl the live page's actual <link> href, diff against the working-tree file) was a new verification angle not run by either the generator or the iter-1 evaluator — passed cleanly, ruling out any static-file-caching mismatch between the rebuilt working-tree CSS and what the browser actually receives."
  - "Sage/classic visual A/B (computed styles + full-page screenshots under identical _sek_data) reproduced the generator's claimed parity independently and cleanly — same 45px/Bitter/600 h1, same three section background colors and padding, matching screenshots side by side."
  - "docker up/isAccessible, wp-cli theme activate/list, and full cleanup (meta delete, theme restore to sage, agent-browser close, docker down) all ran without retries once the correct --path (/var/www/html/web/wp, carried over from iter-1's own note) was used from the start."
suggestions:
  - "Worth adding to commands.json's notes: `wp post meta update <id> _sek_data <json>` must NOT use --format=json — pass the JSON as a plain string argument or the plugin's json_decode() call fatals on the pre-parsed PHP array wp-cli would otherwise store. This is the second time (once in the generator's iter-2, once here) an agent has hit this exact footgun independently; a standing note would save a retry each time."
  - "The build-optional-theme CSS-staleness class of bug (skt-6-1's A5 architecture) is now confirmed fixable and independently re-verifiable in a single evaluator pass using three cheap, non-overlapping signals: (1) a from-scratch class-token-extraction-and-match script, (2) an mtime comparison, (3) a served-vs-working-tree byte diff. Recommend carrying this three-signal pattern into skt-6-3/6-4/6-5's evaluator prompts directly rather than re-deriving it each time, since the generator's own standing note (in generator-result-2.md) already flags this as a recurring risk across those tasks."
