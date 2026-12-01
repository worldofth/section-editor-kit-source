agent_step: review-fix
predecessor_reads:
  - task_id: ifm-6-review
    handoff: handoffs/review-result-1.md
    notes: "Read at session start to understand the five Medium findings the review surfaced."
  - task_id: ifm-6-review
    handoff: handoffs/human-decision-result-1.md
    notes: "Authoritative scope of work — Decision 1 REQUEST_CHANGES (fix all five Mediums, M4 option 1), Decision 2 APPROVE ALL, Decision 3 APPROVE ALL."
  - task_id: ifm-6-review
    handoff: reviews/phase-6-review.md
    notes: "Spec-level review report — load-bearing for the per-finding remediation text (M1 line refs, M2 Layer-1 selector, M3 spec.md row text, M4 Bootstrap.php line 65, M5 docblock location)."
tool_friction:
  - pattern: "Edit-mismatch on the deviation.md anchor sentence"
    detail: "First Edit attempt on templates/documentation/deviation.md used the wrong final sentence (paraphrased from review rather than verbatim from the file). The Edit failed (string not found); I had to Read the file's tail to capture the exact final sentence (`cross-language encoding edge cases checklist`) before re-issuing the Edit. One retry."
    count: 1
clean_runs:
  - "All M1-M5 code fixes landed in single Edit calls — no retries on the React island, unit tests, Playwright spec, spec.md, Bootstrap.php, or RestController.php docblock edits."
  - "Vitest, type-check, lint, premium-build, free-build-leak-audit, and PHPUnit all passed first-attempt after the code edits."
  - "Playwright spec re-run after the M4 Bootstrap.php fix + the spec's hero→mass-migration-test handle swap was 9/9 pass on first attempt."
  - "Three new template files (rest-endpoint-php.md, scale-test-php.md, integration-sites-multi-surface.md) written first-attempt with no follow-up edits."
suggestions:
  - "When editing template-catalogue documentation files (composition-diagram.md, lessons-index.yaml), the review-fix prompt could include a one-line `Note: composition-diagram.md uses backtick-wrapped H3 paths` reminder — the file's authoring conventions are embedded in its own prose but loading them at edit time would be friction-free. (No friction this run because I read the file's authoring-conventions section before editing, but a prompt-level reminder would short-circuit the read.)"
  - "Add to review-fix template: when a Layer-2 REST assertion uses a fixture handle that the M4 fix (wpce/theme_directory filter wiring) makes consumable, the spec's hardcoded handle should be flipped to the fixture handle as part of the same fix. This composed naturally here (M4 + M2 cleanup) but the cross-task coupling was not pre-named in the review report — I inferred it from the failing test output."
