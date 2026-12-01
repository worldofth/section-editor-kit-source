agent_step: generator
predecessor_reads:
  - task_id: "rsh-2-2"
    handoff: "N/A — read SectionDataSanitizer.php source directly rather than a handoff"
    notes: "The task brief pointed at rsh-2-2's SectionDataSanitizer.php as the save-time backstop; I read the actual source file (URL_SUBFIELD_KEYS, PASS_THROUGH_TYPES, neutralizeCompoundObject) rather than rsh-2-2's generator-result handoff, since the source is the load-bearing artefact for a 'what does save-time sanitization already cover' question and is guaranteed current (the handoff could describe an earlier iteration)."
tool_friction:
  - pattern: "IDE diagnostics noise on every Edit to theme .blade.php/.php files"
    detail: "Every Edit call to a theme template triggered a PostToolUse hook dump of ~15-20 pre-existing Tailwind arbitrary-value lint warnings (suggestCanonicalClasses) plus 2-3 pre-existing Intelephense false-positive errors (P1006/P1008 'Undefined variable $sekAttr' / '$data' type mismatch) unrelated to the edit. None were caused by my changes — confirmed by checking that the same warnings/errors appear identically regardless of which line was edited in a given file. No action needed, but each one consumed a full tool-result message."
    count: 25
  - pattern: "Docker stack cold-start required for make test + browser spot-check"
    detail: "make ps showed both stacks down at session start; make up SITE=free and make up SITE=premium were not denied by the sandbox and succeeded cleanly on first try, followed by make isAccessible confirming both reachable."
    count: 1
clean_runs:
  - "rg -n 'sek_text|href=|src=|style=' -g '*.blade.php'/'*.php' per theme root worked exactly as prescribed on the first attempt for all three roots, with no glob or alternation surprises."
  - "The wp eval-file seed/restore script (backup-mutate-fetch-restore against live _sek_data) worked correctly on the first attempt on both sites, including the JSON round-trip via wp_slash(wp_json_encode(...)) and the docker cp + wp eval-file pattern from browser-testing.wp-eval-bootstrap-globals."
  - "make test ran both free and premium PHPUnit suites unconditionally and both reported green on the first run, with no flakiness or environment setup needed beyond the docker up."
suggestions:
  - "For tasks that make many small Edits to theme template files under active IDE diagnostics, consider noting in the task prompt that pre-existing Tailwind/Intelephense diagnostics on files with runtime-injected $data/$sekAttr variables are expected noise unrelated to the edit — this would let the generator skip re-verifying each one and save a bit of back-and-forth reasoning, though it did not block progress here."
