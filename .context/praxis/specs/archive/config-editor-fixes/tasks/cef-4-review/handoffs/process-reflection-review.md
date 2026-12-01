```yaml
agent_step: review
tool_friction:
  - pattern: "PHP test suite required Docker containers up"
    detail: "First `make test` invocation failed with 'service php-cli is not running'. Had to run `make up` and re-try. Minor — the evaluator prompts already instruct running `make up` first; as a reviewer doing spot validation I skipped the preflight out of habit."
    count: 1
clean_runs:
  - "Read + Glob on the spec directory located all handoff artifacts and progress sessions on first attempt"
  - "`git log --oneline` and `git diff <phase-start-commit>..HEAD` scoped the phase cleanly"
  - "Grep for `HiddenField`, `hidden`, transformer cases located all relevant source sites on first attempt"
  - "npm run type-check / lint / test / build / lint:config / lint:config:field-types all passed first try"
  - "Read of ConfigTransformer.php with offset/limit avoided loading the full 1191-line file repeatedly"
  - "All Read calls on handoff, progress, and generator-result files succeeded first try"
suggestions:
  - "Review prompts could add a one-line 'run `make up` before `make test`' reminder near the validations list. The generator and evaluator prompts have it; the review prompt inherits the template but the mechanical-validations step is under the reviewer's discretion rather than prescribed, so the preflight habit is easy to skip."
```
