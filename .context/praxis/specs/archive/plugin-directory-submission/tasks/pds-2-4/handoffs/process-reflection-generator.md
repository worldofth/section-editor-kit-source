agent_step: generator
predecessor_reads:
  - task_id: "pds-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "confirmed starter-demo.json root shape, sek.yml name, ConfigLoader second argument; pds-2-3 progress entry consulted for recordPageId()"
tool_friction:
  - pattern: "php not available on host"
    detail: "php -l failed (command not found); syntax verified by running PHPUnit in the php-cli container instead"
    count: 1
  - pattern: "phpunit accepts a single path"
    detail: "Passing three test files ran only the first; used --filter DemoImporter"
    count: 1
  - pattern: "shell grep alias"
    detail: "A helper `grep() { :; }` slip in one command; no effect, rg used throughout"
    count: 1
clean_runs:
  - "Python-scripted multi-site edits of DemoImporter.php applied cleanly with assert-on-count guards"
  - "make test, check-pot and Pass S ran first time"
suggestions:
  - "Add the per-file phpunit invocation (docker compose exec ... vendor/bin/phpunit --filter X) to the generator prompt's verification notes."
