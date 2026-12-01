```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "ifm-7.5-e2e-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Generator handoff read to understand deliverables, fixture topology, exclude_from_search bug discovery, and validation gate results."
tool_friction:
  - pattern: "--project=premium flag does not exist"
    detail: "The evaluator prompt specifies `--project=premium` but Playwright config has no such project. The dispatch command returned `Project(s) 'premium' not found. Available projects: setup-free, setup-premium, kitchen-sink-free, kitchen-sink-premium, spot-check-free, spot-check-premium`. Had to read playwright.config.ts to identify the correct project name (spot-check-premium) before re-dispatching."
    count: 1
clean_runs:
  - "All four Phase 1 gates (type-check, lint, test, build:premium) ran cleanly on first invocation — no retries or discovery loops."
  - "Phase 2 Playwright dispatch (once project name corrected) passed 2/2 tests on first attempt."
  - "Cleanup invariant checks (git status + git diff site/web/app/) returned clean immediately after dispatch."
  - "Grep/Glob searches for audit checks (beforeAll fixture-scope, describe.serial, post=222/224/header-5) all resolved on first try."
  - "Reading mu-plugin source diff confirmed exclude_from_search scope without needing additional searches."
suggestions:
  - "Update evaluator prompt's Playwright dispatch command to use `--project=spot-check-premium` instead of `--project=premium`. The latter has never existed in this config and will always cause a first-dispatch failure for any evaluator following the prompt verbatim. The generator's handoff already reports `spot-check-premium` as the correct project — the prompt and the generator's own report are inconsistent."
```
