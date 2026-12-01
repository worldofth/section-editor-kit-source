```yaml
agent_step: evaluator
tool_friction:
  - pattern: "--skip-themes WP-CLI flag incompatible with Acorn's app() helper"
    detail: "First smoke-test attempt used --skip-themes per the evaluator prompt's instruction. This triggered a fatal: 'Call to undefined function app()' at line 28 of the mu-plugin (the wp_loaded hook callback). The prompt's escape hatch ('drop the flag and accept that wp_loaded may not fire under WP-CLI') was applied; re-running without --skip-themes succeeded. The flag exclusion is documented in the smoke test notes."
    count: 1
clean_runs:
  - "Docker preflight (make up, make isAccessible) started and confirmed accessible on first attempt — HTTP 200."
  - "make test ran both free and premium suites to completion on first attempt — 543 tests green."
  - "All seven structural rg checks (S1–S7) ran cleanly on first attempt; each returned the expected hits."
  - "PHP syntax check via docker exec php -l succeeded on first attempt."
  - "Inert-without-env-var smoke check printed INERT as expected on first attempt."
  - "Working-tree restore (rm + git status) confirmed clean state on first attempt."
suggestions:
  - "The evaluator prompt documents the --skip-themes escape hatch well, but puts it after the primary command. Moving the note before the command text would reduce the chance that an agent attempts --skip-themes first on a Sage/Acorn WordPress stack where app() is theme-boot-dependent."
```
