agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "php not on host PATH"
    detail: "Tried `php -l` on the host (command not found); syntax was validated through the PHPUnit run inside the php-cli container instead."
    count: 1
  - pattern: "Truncated lessons index read"
    detail: "lessons/index.yaml read was truncated at line 317 of 539; the two prescribed lessons were already known from the prompt, so no second page was needed."
    count: 1
clean_runs:
  - "Reader sweep command from the prompt ran verbatim with the positive control; the quoting held under zsh."
  - "Moving the file-scope block into sek_bootstrap() via a small python script with identifier-anchored slicing, then reading the result, worked first time."
  - "HEAD-restore negative test via git show > file and a scratchpad copy of the new version avoided stash/checkout cleanly."
suggestions:
  - "Prompt could note that the Step 1 sweep regex false-positives on PRO locals named `$globalConfig = $configLoader` (a `global` substring before the variable), so the generator does not re-triage it."
  - "Prompt could give the container invocation for a single free-suite test (premium php-cli, -w the free plugin dir, vendor/bin/phpunit --filter) to save a lookup."
