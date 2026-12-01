agent_step: generator
predecessor_reads:
  - task_id: "srf-4-1"
    handoff: "tasks/srf-4-1/handoffs/generator-result-1.md"
    notes: "Referenced indirectly via srf-4-3's handoff narrative for the free reshape's group-method naming pattern; not read directly this task (srf-4-3's handoff was the load-bearing predecessor)."
  - task_id: "srf-4-3"
    handoff: "tasks/srf-4-3/handoffs/generator-result-1.md"
    notes: "Load-bearing — read in full for the free reshape's final structural record (17-group merge list, docblock-update pattern going from 'hybrid during reshape' language to 'reshape complete' language, sweep-table shape, .pot verification shape). The task prompt cited this path incorrectly (a nonexistent flat path under tasks/srf-4-3/handoffs/generator-result.md); the correct path (generator-result-1.md) was located via `find`."
tool_friction:
  - pattern: "Task prompt's predecessor-handoff path was wrong"
    detail: "The prompt cited `.context/praxis/specs/.../tasks/srf-4-3/handoffs/generator-result.md` (no iteration suffix). Read failed with 'File does not exist'. Ran `find .../tasks/srf-4-3 -type f` and found the real path used the multi-iteration naming convention (`generator-result-1.md`) even though srf-4-3 only had one iteration."
    detail_2: "One-off — not a recurring pattern within this task, just a single wrong-path recovery."
    count: 1
  - pattern: "Docker premium-site stack was down at task start"
    detail: "`docker ps` showed no sek_premium_* containers running. `make test` / `make make-pot` both target this stack via `docker compose exec`. Ran `make up SITE=premium` before attempting either gate; this brought the stack up cleanly in one shot with no further intervention needed."
    count: 1
clean_runs:
  - "Bulk call-site rewrites via a small inline Python script (regex substitution per bare-method-name -> Strings::get('key') pattern) worked cleanly across AdminPages.php (30 sites in one pass) and DocsHelpTabs.php/Bootstrap.php (6+2 sites) with zero manual correction needed — faster and less error-prone than one Edit call per site for a file with this many mechanically-identical substitutions."
  - "`make test` and `make make-pot` both ran to green/success on the first attempt once the Docker stack was up — no flakiness, no retries."
  - "The completeness sweep (`rg -nP 'Strings::(?!get\\b)\\w+\\(' ... -g '*.php'`) returned exit 1 (zero hits) on the first post-edit run, confirming the call-site rewrite pass was complete without needing a second sweep-and-fix cycle."
suggestions:
  - "For predecessor-handoff references embedded in future task prompts, prefer citing the handoffs/index.yaml lookup pattern ('the latest generator-result entry for task X') rather than a literal file path — the literal-path citation in this prompt was stale/wrong even though the task it points to had no iteration history, suggesting path citation is drifting independent of iteration count. Ties to the existing `handoff-runtime-read` lesson but the specific failure mode (wrong literal path, not stale line numbers) is a level below what that lesson currently names."
