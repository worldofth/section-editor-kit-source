---
session_file: .context/praxis/specs/rest-security-hardening/progress/session-010.md
session_number: 10
commit_message: |
  [rsh-4-1]: fix - Port containsDangerousToken to Blade view() path + .yaml/.yml config-write whitelist
  
  Extended the classic branch's traversal confinement to the default Sage/Blade render path by adding a containsDangerousToken check to SectionRenderer::isAllowedPath(), which gates both Sage callers (renderSectionInstance for REST render-content, renderFragments for preview). Added a case-insensitive .yaml/.yml extension whitelist to ConfigFileManager::validatePath(), closing config-write extension gaps at all five funnel points (readFile, writeFile, deleteFile, duplicateFile, renameFile).
  
  Both hardenings are backed by PHPUnit regression tests: SectionRendererTest (6 new isAllowedPath tests covering traversal/leading-slash/null-byte plus non-regression), ConfigFileManagerTest (10 extension-validation tests), and SectionRenderServiceTest (walker-layer traversal rejection test). Full suite: free 661/3287, premium 313/1647, both green.
  
  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded: []

diagram_updates: null

assumption_log_audit: |
  ## Assumption Log Audit (spec.md Assumption Validation Log)
  
  **Rows considered**: A1–A6 (all rows in the log)
  
  **Rows updated**: A6 only
  
  **A6 Status Change**: From "Assumed (low confidence) | Pending" to "Confirmed | Phase 4 (rsh-4-1)"
  
  **Validation Method**: Live code review of PreviewController::renderFragments() (line 479) confirming that templatePath is read directly from client-supplied JSON body ($data['sections'][]) and gated only on SectionRenderer::isAllowedPath() before calling renderFragmentView()->callView()->view() in Sage render mode. Before this fix, a request-supplied traversal token such as blocks.../../../wp-config would have passed the prefix-only check and reached view(); the containsDangerousToken check now embedded at the top of isAllowedPath() closes this path.
  
  **Outcome**: The Blade view() traversal exposure was actually reachable via the fragments preview endpoint and is now closed; the fix is real, not purely theoretical. Both PreviewController::renderFragments() and SectionRenderService::renderSectionInstance() share the hardened isAllowedPath() gate.
  
  **A1–A5 left as-is**: Out of scope for Phase 4 task rsh-4-1. These rows are owned by their respective phases (A1 by Phase 2, A2 by Phase 2, A3 by the overall spec, A4 by Phase 1, A5 by Phases 1/3) and have not changed status since their respective validations.
  
  **git diff verification**: `git diff -- .context/praxis/specs/rest-security-hardening/spec.md` confirms non-empty hunks against the A6 row; the changed row shows the transition from Pending to Confirmed with the Phase 4 (rsh-4-1) validation metadata and evidence.

index_updates_summary: |
  **progress/index.yaml**: Incremented total_sessions from 9 to 10; incremented last_session from 9 to 10; appended new session-010 entry with task_id rsh-4-1, status passed, lessons_applied [protected-seam-for-untestable-global-helper, premium-suite-default-test].
  
  **tasks/index.yaml**: Updated rsh-4-1 status from pending to passed; updated next_task from rsh-4-1 to rsh-4-review (which depends on rsh-4-1 and is the next eligible task).

session_narrative_summary: |
  Session 10 documents the completion of rsh-4-1 (file-path hardening). Two independent deliverables were implemented:
  
  1. **Sage-branch traversal parity**: SectionRenderer::isAllowedPath() now checks containsDangerousToken before the prefix loop, closing both Sage callers (renderSectionInstance, renderFragments) against traversal tokens. Classic branch (resolveTemplateFile, includeClassicTemplate) left unchanged; resolveTemplateFile's own step-2 containsDangerousToken check becomes harmless-redundant for dangerous tokens.
  
  2. **Config-write extension whitelist**: ConfigFileManager::validatePath() now checks strtolower(pathinfo($path, PATHINFO_EXTENSION)) against ['yaml', 'yml'] as its first statement, applying uniformly to all five funnel points (readFile, writeFile, deleteFile, duplicateFile, renameFile). Empty extensions and non-YAML extensions are rejected with InvalidArgumentException.
  
  Test coverage: 6 new isAllowedPath tests (traversal-within-prefix, leading-slash, null-byte, clean-blocks, clean-sections, disallowed-prefix-no-token), 10 extension-validation tests (writeFile/duplicateFile/renameFile/readFile/deleteFile with .php/.txt/no-ext rejections and .yaml/.yml/.YAML acceptance), 1 walker-layer traversal test. Full suite green: free 661/3287, premium 313/1647. No failures; no regression.
  
  Lessons applied: protected-seam-for-untestable-global-helper (reused existing callView seam, did not add redundant checks), premium-suite-default-test (both suites run and green).
