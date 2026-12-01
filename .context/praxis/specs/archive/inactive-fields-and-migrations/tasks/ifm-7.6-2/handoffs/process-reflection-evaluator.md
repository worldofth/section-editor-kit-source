agent_step: evaluator
predecessor_reads:
  - task_id: "ifm-7.6-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "ifm-7.6-1 lesson on PHP encoding lostValues as [] vs {} was the primary discriminator audit reference; generator confirmed it applied the looser parseHiddenInputWrapper form"
tool_friction:
  - pattern: "docker exec permission denial during pre-dispatch env checks"
    detail: "The permalink-structure and container env-var propagation checks (steps 1 and 2 of Phase 2 pre-dispatch) require `docker exec` against the free site container. The permission system denied these calls. The remaining environmental checks (mu-plugin leftover, bundle freshness) were completable via filesystem tools and did not block dispatch."
    count: 1
clean_runs:
  - "All four Phase 1 mechanical checks (type-check, lint, test, build:free + build:premium) passed on first invocation with no retries"
  - "Playwright dispatch (spot-check-free project) passed on first run; wall-clock 10.6s against 120s budget"
  - "Post-run cleanup verification (mu-plugins clean, fixture diff additive-only) passed without friction"
  - "All seven task-specific Phase 3 audits resolved from file reads + rg calls without requiring retries"
  - "Wrapper-shape discriminator comparison between migrations-recursive-descent.spec.ts:55-75 and the new spec was conclusive in a single read of each file"
suggestions:
  - "Add `Bash(docker exec wce_free_php_cli:*)` and `Bash(docker exec wce_free_fpm:*)` to project .claude/settings.json allowlist so the evaluator's permalink-structure and env-var propagation checks can complete without permission denial. These are diagnostic read-only calls (wp option get, env | grep) and are required by the Phase 2 pre-dispatch checklist."
