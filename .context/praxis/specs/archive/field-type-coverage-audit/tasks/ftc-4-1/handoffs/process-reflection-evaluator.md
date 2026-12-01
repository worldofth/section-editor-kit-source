```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "ftc-4-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for understanding which files changed, deviations taken, and the acceptance-reasoning claims that the evaluator must verify (specifically the collisionWarningsEmitted spy claim)"
tool_friction:
  - pattern: "Large output from npm run test -- persisted to file; needed offset read to get summary"
    detail: "Bash returned a stub 'output saved to <path>' for the JS test run (45.8KB). Attempted Read with offset=1500 but file was only 475 lines, triggering a warning. Required a second Read with offset=450 to reach the trailing summary. The prompt covers this pattern (Large Output Handling section) but the line-count vs byte-count mismatch meant the first offset guess was wrong."
    count: 2
  - pattern: "git diff output review required careful cross-referencing between diff and live file"
    detail: "The collision notice copy required reading both the diff and the live AdminPages.php at the exact lines to confirm the $error['file'] vs $error['otherFile'] mapping. The diff alone was insufficient because the collision notice copy is in renderFieldTypeLoadErrors (not shown in scanFieldTypesDirectory context). Required a separate Read of AdminPages.php offset 750 to see the sprintf."
    count: 1
clean_runs:
  - "Docker preflight (make up SITE=free, make up SITE=premium, make isAccessible) all succeeded first attempt"
  - "agent-browser login sequence (snapshot -i, fill @ref, click) worked cleanly without retries"
  - "YAML malform/restore cycle using Edit tool worked without issues; git status confirmed clean restoration"
  - "PHPUnit --testdox command: container name wce_premium_php_cli confirmed via make ps before use, ran successfully"
  - "All six browser checkpoints passed on first navigation; no caching issues with _t= timestamp params"
  - "rg searches for echo, sanitize_key, emitCollisionWarning, schema — all returned targeted results first attempt"
suggestions:
  - "For large Bash output that gets persisted: the prompt recommends Read(<path>, offset=<near-eof>) but 'near-eof' is ambiguous when the file is line-based not byte-based. Adding an explicit note like 'to get the last 30 lines, use offset=(total_lines - 30) — first do a Read with limit=1 to get line count, or use a conservative offset like total_lines * 0.9' would prevent the wasted first Read attempt."
```

---

## Iter-2 Addendum

```yaml
agent_step: evaluator
iteration: 2
predecessor_reads:
  - task_id: "ftc-4-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Iter-2 targeted-fix handoff; read to confirm scope before applying fast-path"
  - task_id: "ftc-4-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Own iter-1 result read to understand which findings had been raised and needed re-verification"
tool_friction:
  - pattern: "git diff shows empty output for untracked test file"
    detail: "AdminPagesFieldTypeLoaderTest.php is a new (untracked) file so git diff produces no output for it. Had to use Read with offset instead to confirm the iter-2 assertions landed correctly at the expected lines."
    count: 1
  - pattern: "snapshot -i accessibility tree does not surface CSS class names"
    detail: "Confirming presence/absence of .notice-error divs required agent-browser eval with document.querySelectorAll rather than scanning snapshot output. Snapshot only shows interactive elements — CSS class inspection needed JavaScript eval."
    count: 1
clean_runs:
  - "All mechanical checks (type-check, lint, test, php-test) passed first-try with no retries"
  - "PHPUnit --testdox confirmed assertion count rose from 26 to 28 as expected on first run"
  - "YAML malform/restore cycle for both checkpoints (parse and schema) executed without drift; git status confirmed clean"
  - "agent-browser screen-gating verification: eval-based notice content extraction worked cleanly"
suggestions:
  - "For targeted-fix iterations where the primary deliverable file is new (untracked), note in the fast-path section that git diff will produce no output for untracked files and suggest Read at specific line ranges instead."
```
