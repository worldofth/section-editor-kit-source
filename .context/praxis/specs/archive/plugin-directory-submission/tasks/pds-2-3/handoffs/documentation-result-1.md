session_file: .context/praxis/specs/plugin-directory-submission/progress/session-010.md
session_number: 10
commit_message: |
  [pds-2-3]: feat - Add the StarterInstaller service for WP_Filesystem theme writes

  Implemented SEK\StarterInstaller, the codebase's first WP_Filesystem user. The
  service provides plan() (structured blockers and change summary), install()
  (copies bundled starter tree into active theme, optional token-detected
  page.php edit, records manifest), and uninstall() (reverses install from
  manifest). Path containment checks run before any write; rollback restores
  page.php from memory and covers manifest writes. Tests cover all Step 6
  branches with fixture isolation (throwaway temp dirs, no theme pollution).

  Deviations: page.php detection stricter (token-parsed, case-insensitive
  counting, exact lowercase match, result must re-parse); offered only when
  page.php not symlinked and backup missing; error returns carry structured
  codes and extra keys (blockers, failed, deleted, kept, theme-mismatch);
  tests exceed Step 6 (5 extra tests, 3 extra data rows). All are load-bearing.

  Wiring deferred to pds-2-5; handler must catch RuntimeException on unsafe
  paths. recordPageId() is display-only. The service is not yet integrated into
  sek_bootstrap() or the install-demo-content workflow.

  Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded:
  - type: implementation_approach
    description: "Page.php detection stricter than prompt minimum: token-parsed, case-insensitive counting with exact lowercase qualification, previous token must start statement, result must re-parse, symlink/backup blocks offer not install."
  - type: implementation_approach
    description: "Error returns carry extra keys and codes: install() refusal adds blockers array, write failure adds failed list, uninstall() separates deleted/kept and reports theme-mismatch early."
  - type: technical_constraint
    description: "Tests include 5 extra methods and 3 extra data-provider rows beyond Step 6: edge cases (no-image rendering, path-injection guard) and page.php detection edge cases (echoed call, static call, syntax error), plus exception handling and escaping tests."

diagram_updates: null

assumption_log_audit: |
  Spec plugin-directory-submission carries an Assumption Validation Log (A1–A7).
  This task (pds-2-3, implementing StarterInstaller) addresses A1, A2, and A3
  per the Step 3a audit.

  **A1 (theme writes directory-acceptable via WP_Filesystem)**: Code-side
  evidence present — writes via WP_Filesystem::put_contents() at line 454 with
  FS_CHMOD_FILE; mkdir() at line 751 with FS_CHMOD_DIR; WP_Filesystem(false,
  themeDir, true) failure returns null and is caught (lines 802–811, 164, 320).
  Path containment checks (validatePath/containment mirrors) run before any
  write. Backup written and verified before page.php edit (lines 205–216).
  Rollback restores page.php from memory (lines 348–354). Read-only degradation
  returns errors without corruption. Status: **Pending** — human review gate
  deferred to pds-2-5 (browser pass) and Phase 6 (review).

  **A2 (custom page template safe default)**: Code-side evidence partial —
  installer writes custom page template to theme at line 476 (`sek-starter-template.php`
  from plugin shipped to theme root). Manifest records it (line 480). Uninstall
  deletes if untouched (lines 315–345). The render invocation is created by the
  install workflow (not this task). Status: **Pending** — validated at pds-2-5
  browser pass on stock classic theme. Not overclaimed here.

  **A3 (guarded page.php edit passes review)**: Code-side evidence full —
  guarding is strict: token-parsed with TOKEN_PARSE (line 579), exact count
  match (line 578, count !== 1 fails), statement-start previous token
  (line 584–594, rejects method/assign/etc), exact lowercase `the_content`
  T_STRING (line 595), correct next tokens `( ) ;` (line 598). Backup written
  and verified before edit (lines 205–216). Restore only on editedSha1 match
  (lines 348–354). Optional in install(), never forced. Status: **Pending** —
  human review gate at pds-6-3 (actual review per Phase 6).

  No row closes this phase. All three remain Pending as their validating steps
  (browser pass for A2, human review for A1/A3) occur in later phases.

coordination_notes: |
  **Sweep result**: No pds-2-1 → pds-2-3 note to flip. The sek.yml → .sek.yml
  rename (pattern established in pds-2-1) is implemented in pds-2-3 at line 476
  of StarterInstaller.php; no deferral needed.

  **New open note for pds-2-5**:
  ```
  COORDINATION-NOTE (open): [pds-2-3 → pds-2-5] Service wiring and handler
  implementation — the StarterInstaller service must be instantiated and called
  from the install-demo-content workflow in sek_bootstrap(). The handler must
  catch RuntimeException from plan() or install() and redirect with error
  notice. After importer creates page, call recordPageId() (display-only).
  Removal calls uninstall() then remove(DemoDescriptor::starter()), which owns
  the demo page. The plan() item and blocker codes (including already-installed)
  and the theme-mismatch uninstall error need Strings entries. The optional
  page.php edit is expected NOT to be offered on twentytwentyone (its page.php
  renders via template-parts/). get_filesystem_method() writes a probe file
  (core behaviour); plan() calls it and this affects theme snapshots in browser
  pass.
  ```

  Self-grep verification:
  ```
  rg -n 'COORDINATION-NOTE \(open\):' \
    .context/praxis/specs/plugin-directory-submission/progress/session-010.md
  # Returns 1 hit at line 95 (pds-2-3 → pds-2-5)
  ```
  Count of open notes emitted: 1 ✓
