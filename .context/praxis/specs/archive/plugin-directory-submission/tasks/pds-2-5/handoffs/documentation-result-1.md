# Documentation result: pds-2-5

```yaml
session_file: .context/praxis/specs/plugin-directory-submission/progress/session-012.md
session_number: 12
commit_message: |
  [pds-2-5]: feat - Add the first-run install admin flow with confirmation screen and removal

  Wires StarterInstaller and the starter DemoDescriptor into the free admin:
  an "Install demo sections" card on the unconfigured Sections page, the
  hidden sek-starter-install confirmation and remove screens, the
  admin_post_sek_install_starter / admin_post_sek_remove_starter handlers
  (nonce, capability, install, import, recordPageId, redirect, two-half
  rollback on import failure), read-only and block-theme degradation to the
  create-config form, a showcase-import guard while installed, and a new
  Strings group with a regenerated .pot. The evaluator's eight-step browser
  matrix passed on twentytwentyone, a read-only theme dir, twentytwentyfive
  and starterkit-classic.

  Three uncounted runtime deviations: the screen id added to the admin-chrome
  enqueue, the remove handler stopping on filesystem-init-failed, and extra
  tests and screen items.

  AVL: A2 and A4 Confirmed, A1 Confirmed (code-side) closed-with-deferral to
  the Phase 6 human review, A3 stays Pending with the deferral written in.
  Closes the pds-2-3 and pds-2-4 coordination notes addressed to pds-2-5.
  New diagram architecture/first-run-install-flow.md.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null   # all Phase 2 implementation tasks (pds-2-1..pds-2-5) passed; Phase 2 itself closes at pds-2-review. next_task is now pds-2-review, current_phase stays 2.
deviations_recorded:
  - type: implementation_approach
    description: "D1: section-editor-kit.php adds admin_page_sek-starter-install to the admin-chrome enqueue branch (not listed in the prompt's wiring-only scope). pre_approved false, budget_counted false."
  - type: implementation_approach
    description: "D2: handleRemoveStarter() stops without calling remove(starter) when uninstall() returns filesystem-init-failed (theme-mismatch also stops), to avoid a configured theme with no demo page and a stale manifest pageId. pre_approved false, budget_counted false."
  - type: scope_expansion
    description: "D3: extra tests and screen items beyond Step 5 (createdDirs itemised on the remove screen; an import that yields no existing page treated as failure and rolled back). pre_approved false, budget_counted false."
diagram_updates:
  diagrams_checked: 1
  diagrams_affected: 1
  actions:
    - path: .context/praxis/diagrams/architecture/first-run-install-flow.md
      action: created
      reason: "New implemented-status diagram (two mermaid flowcharts) authored by this step per the prompt; both blocks parse with mermaid-cli. Added to pds-2-5's diagrams array in tasks/index.yaml."
audit_summary: null
```

## Files written or edited by this step

- `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/progress/session-012.md` (new)
- `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/progress/index.yaml` (total_sessions 12, last_session 12, session 12 entry, type deviation)
- `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/index.yaml` (pds-2-5 status passed, diagrams, 3 deviations; next_task pds-2-review; current_phase 2)
- `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/spec.md` (AVL rows A1-A4)
- `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/progress/session-010.md` and `session-011.md` (coordination tokens flipped)
- `/data/projects/wp-component-editor/.context/praxis/diagrams/architecture/first-run-install-flow.md` (new)
- `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/process-reflection-documentation.md` (new)

`tasks/pds-2-5/handoffs/index.yaml` was not edited (orchestrator-owned). No git command that changes history or the index was run.

## Meta deviation counters

All three deviations are `budget_counted: false` and `pre_approved: false`, so `current_count` (1), `sanctioned_count` (7) and `tasks_with_deviations` are unchanged. Mechanical check: `rg '^\s*deviations: \[\]' tasks/index.yaml` lists only other tasks (lines 61, 78, 95, 141, 161, 178 and later review/closure entries), not pds-2-5. Per-deviation walk: D1, D2, D3 each present in `tasks[pds-2-5].deviations` with description, `pre_approved`, `budget_counted`: Y/Y/Y.

## Assumption Log audit (spec: plugin-directory-submission, its own AVL)

Presence confirmed: `rg -n 'Assumption Validation Log' spec.md` hit at line 52, rows A1-A7. Prescribed set walked:

| Row | Disposition | Reason |
|---|---|---|
| A1 | Confirmed (code-side); closed-with-deferral (human review → Phase 6) | WP_Filesystem-only writes, explicit action behind itemised confirmation, read-only (step 6) and block-theme (step 7) degradation, full reversal (step 5, teardown counts identical). wp.org human review in pds-6-3 remains. |
| A2 | Confirmed | Evaluator matrix steps 3-5 passed on twentytwentyone. |
| A3 | Pending, deferral written into the row | PHPUnit-only evidence; page.php edit not offered on twentytwentyone; validated at pds-6-3 human review. |
| A4 | Confirmed | Step 3 render (both roots, hero image naturalWidth 1280, 0 errors) and step 4 live preview; aesthetic judgement is the maker's at the Phase 2 review (said in Outcome). |
| A5 | Unchanged (Pending) | No evidence from this task; pds-6-1 checklist. |
| A6 | Unchanged (Pending) | Pass S shows only baseline findings (supporting only); validated against the packaged artifact in pds-5-2. |
| A7 | Unchanged (Pending) | No packaging or human-review evidence; Phase 3 and pds-6-3. |

### `git diff -- spec.md` (changed AVL rows, quoted)

Eight diff lines (4 removed, 4 added), all in the AVL table. Added rows (the full cells are in the file):

```
+| A1 | ... | Assumed (medium confidence) | Confirmed (code-side); closed-with-deferral (human review → Phase 6) | Phase 2 (pds-2-5), 2026-10-05 | Code-side: every theme write goes through `WP_Filesystem` only (...); ...read-only theme dir (agent-browser matrix step 6, `chmod a-w`) and block themes (step 7, `twentytwentyfive`) degrade to the create-config form with no Confirm; removal fully reverses (step 5...). | Directory acceptability is confirmed on the code side; the wp.org human review (pds-6-3) is the remaining dimension and is not overclaimed here. |
+| A2 | ... | Assumed (medium confidence) | Confirmed | Phase 2 (pds-2-5), 2026-10-05 | agent-browser matrix on a stock classic theme (`twentytwentyone`): install (step 3), front-end render via the assigned `sek-starter-template.php` (...), live preview via the assigned template (step 4: `POST /sek-preview/115/full` 200, `/fragments` 200...), removal (step 5). Screenshots: ...ev-04-front-end.png, ...ev-05-editor-live-preview.png. | The additive page template rendered and previewed correctly on a stock classic theme with no edit to any existing theme file...; confirmed by evaluator matrix steps 3-5. |
+| A3 | ... | Assumed (low confidence) | Pending | Phase 2 (pds-2-5) — deferred, not forgotten | Human review gate (pds-6-3). Evidence so far is PHPUnit only (...). | Stays Pending by design: ... `twentytwentyone`'s `page.php` renders through `template-parts/`, so the confirmation screen correctly did not offer it (...). The validating step is the wp.org human review in pds-6-3; no live-browser evidence exists for the edit. |
+| A4 | ... | Assumed (medium confidence) | Confirmed | Phase 2 (pds-2-1 partial; pds-2-5 end-to-end), 2026-10-05 | pds-2-1 PHPUnit classic-mode render test, then the pds-2-5 agent-browser matrix on `twentytwentyone` (no theme config): step 3 front-end render (both roots ..., hero image naturalWidth 1280, 0 errors) and step 4 live preview. Screenshots: ... | Both bundled sections render, with the hero image and without errors, on a stock theme with no SEK configuration, and edit live in the preview; "convincing" is the maker's aesthetic judgement at the Phase 2 review, not certified here. |
```

## Coordination notes (register = progress/ plus spec.md)

Sweep `rg -n 'COORDINATION-NOTE \(open\): \[pds-2-[1-4] → pds-2-5\]' progress/` before: 2 hits (session-010.md:95, session-011.md:78). After flipping: 0 hits; `rg 'COORDINATION-NOTE \(closed: pds-2-5\)'` returns session-010.md:95 and session-011.md:78.

Closed (flipped in place at source, body verbatim, `(resolved: ...)` appended):

- `[pds-2-3 → pds-2-5]` session-010.md: service wired in `sek_bootstrap()`, RuntimeException caught (handler and screen), `recordPageId()` after import, `uninstall()` then `remove(starter)`, Strings for every code incl. `theme-mismatch`, page.php edit not offered on twentytwentyone, no probe file left (container `ls`).
- `[pds-2-4 → pds-2-5]` session-011.md: handler uses `DemoDescriptor::starter()`, `pageId(starter)` into `recordPageId()`, `remove(starter)`; showcase Import hidden while `isInstalled()`; showcase calls stay argument-free.

Opened in session-012.md (self-grep `rg -n 'COORDINATION-NOTE \(open\)' progress/session-012.md` returns 5 matched lines, equal to the 5 notes emitted):

```
COORDINATION-NOTE (open): [pds-2-5 → docs-site] first-run install docs page (what the install writes, removal, read-only degradation) (deferred: nested docs-site repo)
COORDINATION-NOTE (open): [pds-2-5 → pds-6-3] A3 guarded page.php edit — PHPUnit-only, not offered on twentytwentyone; spec.md A3 stays Pending (deferred: validating step is the wp.org human review)
COORDINATION-NOTE (open): [pds-2-5 → pds-2-review] blocked-install screen still shows the "Installing the demo makes these changes" intro and item list above the blocker notice
COORDINATION-NOTE (open): [pds-2-5 → pds-2-review] install-screen intro names the theme via get_template() (parent under a child theme) while the installer targets the sek/theme_directory-filtered dir; display-only
COORDINATION-NOTE (open): [pds-2-5 → pds-2-review] remove-mode tab title reads "Install demo sections"; a hand-crafted POST to sek_remove_starter with no manifest shows "removed"; no data-loss path
```

(The three pds-2-review lines are the evaluator's three non-blocking qualitative notes, carried forward per the orchestrator.) The full text of each line is in session-012.md.

## Evidence quoted

- Matrix rows 1-8 PASS (full rows in session-012.md). Pass S: `4 findings (3 ERROR, 1 WARNING)` = B004/B005/B043/B044, nothing from changed files.
- Teardown DB counts: before `val[1]=16`, after `val[1]=16`, `opt_install=false`, pages+attachments 15, no starter page ids, state.sh diff IDENTICAL; `git status --porcelain -- site/web/app/themes/` empty; active theme `starterkit-classic` before and after; premium `starterkit` untouched.
- Tests: `make test` free `Tests: 782, Assertions: 4452, Skipped: 1`; premium `OK (317 tests, 1659 assertions)`; `make check-pot` exit 0; msgid diff 56 added, 0 removed.

## Lessons applied (session-012 `lessons_applied`)

`fixture-isolation-for-round-trip-tests`, `host-vs-container-path-discipline`, `config-enablement`, `flip-avl-row-at-validating-phase-not-closure` (applied by this step), `handoff-runtime-read`, `plugin-main-file-is-not-global-scope`. Universals evidenced in the session: `test-failures-never-out-of-scope`, `fix-all-errors`, `out-of-scope-validation`, `agent-git-discipline`.

## Observations for the orchestrator

- Phase 2 implementation is complete; the next task is `pds-2-review`. The reviewer should disposition the three `[pds-2-5 → pds-2-review]` notes and the maker's A4 aesthetic judgement.
- `tasks/index.yaml` `meta.notes` line 35 still says the first-run-install diagram "does not exist yet"; it now does. This step left the note unchanged because it is a historical planning note; edit it if you want it current.
- Untracked/modified handoff items (`handoffs/index.yaml`, screenshots) are for the orchestrator's commit.
