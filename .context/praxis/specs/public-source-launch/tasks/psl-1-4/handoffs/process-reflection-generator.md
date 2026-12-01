# Process reflection: psl-1-4 generator

```yaml
agent_step: generator
predecessor_reads:
  - task_id: "psl-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Outcome A, the multi-select tab rule, and the open COORDINATION-NOTE for the children branch (progress/session-001.md) were all load-bearing; the note is resolved by the shared lookup"
  - task_id: "psl-1-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "readGlobalSectionsExtension path/export and the deleted FeatureFlags chain; the helper now feeds the registered tab's isVisible"
tool_friction:
  - pattern: "Python string replace anchored on text the Read output split across views"
    detail: "The FieldRenderer.test.tsx insert assumed the 'unknown field type' block was followed by more code; it was the end of the file, so the assert failed once and I re-anchored on the file tail"
    count: 1
  - pattern: "agent-browser screenshot with a repo-relative path"
    detail: "One screenshot used a relative $H path and failed with a CSS-selector parse error (the path was read as a selector); re-run with the absolute path. MEMORY already states the absolute-path rule"
    count: 1
  - pattern: "agent-browser call blocked by a native confirm dialog"
    detail: "Clicking Delete on Pro's Global Sections list raised a window.confirm; the next agent-browser command hung until the 120 s Bash timeout and was backgrounded. The delete had gone through (DB confirmed). Later calls were wrapped in `timeout`"
    count: 1
  - pattern: "Scoped snapshot strict-mode violation"
    detail: "snapshot -s '[role=dialog]' matched both the Radix dialog and WordPress's hidden #wp-link-wrap; switched to -s '[data-slot=dialog-content]'"
    count: 1
  - pattern: "wp db query TLS failure in the premium php-cli container"
    detail: "`wp db query` fails with 'TLS/SSL error: self-signed certificate'; used `wp eval` with $wpdb instead"
    count: 1
  - pattern: "git mv stages a rename"
    detail: "Moving main.tsx with git mv staged the rename although the task forbids git add; unstaged with git restore --staged. A plain mv avoids it"
    count: 1
clean_runs:
  - "Mutant checks with cp -p backup / cmp restore (AddComponentButton old condition, Toaster moved last, EditorEffects slot removed) each failed the intended test and restored cleanly"
  - "Free-dist sweep with premium positive control ran first time with rg -uu -g '!*.map'"
  - "Five gates run sequentially with logs and echo exit=$? captured, no pipeline exit-code loss"
  - "_sek_data readback + cmp after reload for every flow"
suggestions:
  - "Task prompts that ask for an orphan *toast* should first grep the hook for `toast` (useGlobalSectionOrphanReconciliation raises none); state the observable outcome as the `orphaned: true` marker and the field's deleted notice"
  - "Add to commands.json browser-testing: Pro's Global Sections list Delete raises a native confirm that stalls agent-browser; wrap the click and the next command in `timeout` and verify the delete via wp eval"
  - "Add to commands.json: use `wp eval` with $wpdb in the premium php-cli container, because `wp db query` fails on the self-signed DB TLS cert"
  - "Refactor prompts that move a tracked file should say `mv` (not `git mv`) when the task forbids staging"
```
