agent_step: evaluator
predecessor_reads:
  - task_id: "skt-3-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to get the deviation flagged for assessment (locateClassicTemplateFile() seam) and the five named coverage bullets to grep for in --testdox output."
  - task_id: "skt-3-2"
    handoff: "site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php (live source, not the handoff)"
    notes: "Read the live callView()/includeClassicTemplate()/renderMode() bodies directly to verify the cross-source-schema-parity claim (renderMode() seam byte-identical shape) rather than trusting the generator's paraphrase."
tool_friction: []
clean_runs:
  - "Docker preflight (make up SITE=free, make up SITE=premium, make isAccessible) succeeded on first attempt, no permission denial, no nginx/502 flakiness."
  - "make test ran both suites clean on first attempt (free: 513 tests OK, 1 skipped pre-existing; premium: 257 tests OK) — no retries needed."
  - "--testdox against sek_premium_php_cli for the free suite's PreviewControllerTest.php worked first time with the documented bash -c quoting; all 5 named new tests found by grep-by-eye against the testdox listing."
  - "git diff --stat + targeted rg greps for the injector-untouched check returned a clean, unambiguous signal (0 deletions, no injector method names in the diff) without needing a full manual diff review to confirm."
suggestions: []
