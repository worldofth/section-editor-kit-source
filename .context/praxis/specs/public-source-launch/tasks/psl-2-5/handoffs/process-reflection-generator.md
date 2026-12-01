agent_step: generator
predecessor_reads:
  - task_id: "psl-2-4"
    handoff: "handoffs/generator-result-1.md"
    notes: "Its State for psl-2-5 and the throwaway-script method (checker-driven span replacement) were load-bearing; the apply script was adapted from its scratchpad apply.mjs."
  - task_id: "psl-2-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read via the same lookup for the helper-prefix (P8) convention."
  - task_id: "psl-2-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read for the namespace slice's shared-file shape."
  - task_id: "psl-2-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Mapping, allowlist and checker contract; mapping.yaml read live."
tool_friction:
  - pattern: "zsh string variable used as a command prefix"
    detail: "C=\"docker exec -w /var/www/html sek_premium_php_cli wp\"; $C post create failed with 'no such file or directory'. shell-hazards hazard 2 describes this; I had read it and still wrote the string form once, then switched to a wpp() function."
    count: 1
  - pattern: "Checker-span replacement produced a wrong new form for regex rows ending in a literal asterisk"
    detail: "The two *-family-prose rows match 'sek-editor-' (lookahead before the '*') but their new form is 'sekeditor-editor-*', so a straight span replacement would have written a doubled asterisk. Caught in the dry run's pair listing; fixed by stripping the trailing '*' for those two rows."
    count: 1
  - pattern: "Prompt's lock-refresh expectation did not hold"
    detail: "composer update --lock --no-install changed a phpdotenv source/dist URL as well as the content-hash, which the prompt classes as a stop. I restored and hand-applied only the hash."
    count: 1
  - pattern: "Premium dev theme gates the global-sections routes"
    detail: "The starterkit theme has no global.yaml, so Pro's /global-sections routes 404 and the editor shows 'Failed to...' for global references. Cost three probes (route list via wp eval, REST fetch, theme list) before I switched to sage as psl-2-4 had; the prompt did not mention it."
    count: 1
clean_runs:
  - "One dry-run of the checker-driven script listed every distinct old -> new pair per top-level directory; the apply then took the slice from 1325 hits to 0 in one pass."
  - "Both Playwright projects, all unit, PHPUnit, build and release gates passed first time after the rename."
  - "agent-browser: patched the preview iframe's fetch per commands.json and read the captured /sekeditor-preview/<id>/fragments POSTs on the first try; screenshots with --full and absolute paths all wrote files."
suggestions:
  - "Add to the psl-2-5 prompt (or the browser-testing config): the premium dev site's global-sections routes exist only under the sage theme (starterkit has no global.yaml); switch theme with wp theme activate sage for the Pro global-section checks and restore starterkit afterwards."
  - "Add to the composer-lock step: 'a phpdotenv source/dist URL move may appear alongside the content-hash; the stop rule applies, restore and hand-apply the hash line' so the generator does not have to decide."
  - "Note in the prompt that the two *-family-prose regex rows keep the literal '*' and that apply scripts must strip it from the row's new form."
