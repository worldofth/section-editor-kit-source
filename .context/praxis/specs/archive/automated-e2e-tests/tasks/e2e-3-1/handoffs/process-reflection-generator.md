```yaml
agent_step: generator
tool_friction:
  - pattern: "PHP syntax check unavailable"
    detail: "php -l failed with command not found (exit 127); no PHP binary on host PATH and Docker WP containers were not running. Could not run the syntax check command specified in the prompt's Validations section."
    count: 1
clean_runs:
  - "All context file reads succeeded first attempt — spec.md, project-plan.md, lesson detail file, bedrock-disallow-indexing.php, wp-component-editor.php, FileViewFinder.php, template files all read without retry."
  - "Cross-source parity grep (`rg -F 'wpce/theme_directory'`) ran cleanly and confirmed underscore form exclusively — no hyphenated variant found."
  - "Handoff and process-reflection directories existed already; no directory creation required."
suggestions:
  - "The prompt lists `php -l` as the first validation command, but the WP Docker containers are not always running during generator dispatch. Either document 'php -l is skipped if PHP is not on host PATH — evaluator runs it inside Docker' or add a note pointing to `make php-lint` or a Docker exec alternative. Prevents an evaluator from expecting a php -l output in the handoff that the generator cannot produce."
```
