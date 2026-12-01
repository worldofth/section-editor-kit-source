session_file: .context/praxis/specs/public-source-launch/progress/session-017.md
session_number: 17
format_followed: documentation/deviation.md. The union of every generator iteration's Deviations section lists D1 (iteration 1, allowlist.yaml pointer; restated in iteration 2) and D2 (iteration 2, src/editor/bootstrap.test.tsx), so the mechanical switch in standard.md applied.
commit_message: |
  [psl-3-2]: feat - Add vendor-tree and inclusion rules to the free gate

  Closes go-live follow-up W-4 (folded into the 1.0.1 release by spec D16).
  scripts/check-package.mjs gains a ninth pure rule, vendor-tree, which judges
  the free vendor/ tree beyond vendor-no-dev: the exact vendor/ file set,
  Composer's twelve vendor/composer/ files, the installed.json package set and
  autoload.files against composer.lock, and what the loader loads (every
  require and include, both files maps, every map path, both classmaps against
  the classes under includes/ and sek-core/src, the loader suffix). The accepted
  gap, Composer PHP that loads nothing such as an eval() in autoload_real.php,
  is stated in the header and probed. A new CLI rule, inclusion, walks the
  plugin source on disk and fails when a PHP file under a kept directory (or
  the main file), less the channel's excluded prefixes, is absent from the
  artifact, so an untracked file that git ls-files hides no longer ships
  silently. Both rules read channelRules from the packager with no channel-name
  branch, and the domain is 32 files today (includes 28, starter 3, main file 1).

  68 new tests (40 vendor-tree, 28 inclusion), each mutant its own case, plus
  eight code-level mutants of the checker and the evaluator's 15 rows, all
  behaved as expected. The live control (an untracked includes/ probe) exits 1
  with inclusion alone, then 0 after removal. Both ZIP sha256s equal psl-3-1's
  (github 400a08b0...2aff, wporg 0b9781b8...5955), so no shipped byte moved.

  Two deviations, both counted: D1 repoints the allowlist.yaml example pointer
  from check-package.mjs:174 to :295, and D2 fixes evaluator finding F1 (the
  intermittent window-is-not-defined errors) with a test-only change to
  src/editor/bootstrap.test.tsx that unmounts the React roots each test mounts.
  The orchestrator sent the task back for F1 under the maker's rule that test
  failures are never out of scope; the evaluator never iterated, so
  failure_count stays 0. release-pipeline.md gains the two rules (status stays
  outdated until psl-3-4's redraw), and the [psl-3-1 → psl-3-2] note is closed.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
staging_list:
  - scripts/check-package.mjs
  - scripts/check-package.test.ts
  - .context/praxis/config/commands.json
  - scripts/prefix-rename/allowlist.yaml
  - src/editor/bootstrap.test.tsx
  - .context/praxis/diagrams/architecture/release-pipeline.md
  - .context/praxis/specs/public-source-launch/tasks/index.yaml
  - .context/praxis/specs/public-source-launch/progress/index.yaml
  - .context/praxis/specs/public-source-launch/progress/session-016.md   # (closed: psl-3-2) flip of [psl-3-1 → psl-3-2]
  - .context/praxis/specs/public-source-launch/progress/session-017.md
  - .context/praxis/specs/public-source-launch/tasks/psl-3-2/handoffs/   # whole directory: generator/evaluator results 1 and 2, documentation-result-1.md, index.yaml, all process reflections
staging_check: "git status --porcelain (excluding build/ and test-results/) lists exactly these files plus the handoffs/ files; nothing else is modified or untracked. spec.md is not edited (no AVL row flips)."
task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null   # psl-3-3, psl-3-4, psl-3-4a, psl-3-5, psl-3-6 and psl-3-review remain in Phase 3
deviations_recorded:
  - type: scope_expansion
    description: "D1 (iteration 1, restated in iteration 2): scripts/prefix-rename/allowlist.yaml:71 example pointer 174 -> 295, forced because the checker's header and new rules moved `const SEK_CORE_SRC_DIR` and check-prefix-sweep.test.ts reads the working-tree line. pre_approved: false, budget_counted: true (flags copied from the generator)."
  - type: scope_expansion
    description: "D2 (iteration 2): src/editor/bootstrap.test.tsx changed, test-only, to fix evaluator finding F1 by wrapping createRoot through vi.mock and unmounting the recorded roots in afterEach inside act; in scope by the maker's rule test-failures-never-out-of-scope and the orchestrator's direction. pre_approved: false, budget_counted: true (flags copied from the generator)."
meta_counter: "meta.deviation_tracking: current_count 8 -> 10 (n = 2 budget-counted), sanctioned_count 7 unchanged (p = 0), tasks_with_deviations recomputed with python3 yaml.safe_load: psl-1-1, psl-1-4, psl-1-5, psl-1-6, psl-2-1, psl-2-2, psl-2-4, psl-2-5, psl-2-7, psl-3-1, psl-3-2. `rg '^\\s*deviations: \\[\\]'` no longer lists psl-3-2 (its two entries are populated); per-deviation walk: D1 filled Y, D2 filled Y."
read_back_tasks_index: |
  rg -n -A16 'id: psl-3-2$' tasks/index.yaml  ->
    381:  - id: psl-3-2
    385:    folder: tasks/psl-3-2/
    386:    status: passed
    392:    failure_count: 0   # unchanged on pass: ... the evaluator never signalled iterate, so no counted iterate
    393:    last_failure_reason:
    394:    diagrams: [architecture/release-pipeline.md]
    396:    deviations:
    397:      - description: "D1 (iteration 1): one line outside the prompt's file list changed. ...
  rg -n '^next_task:' tasks/index.yaml  ->  4:next_task: psl-3-3
  Confirmed: status passed, failure_count 0 (history unchanged, no counted iterate), last_failure_reason empty, next_task psl-3-3 (pending, dependency psl-3-2 passed), current_phase stays 3.
failure_count_note: "failure_count stays 0 as the orchestrator's task_status_intent says. The task ran two generator and two evaluator iterations because the orchestrator overrode an evaluator pass for finding F1 (maker rule: test failures are never out of scope); the evaluator never signalled iterate, so no counted iterate. A YAML comment on the line records this."
diagram_updates:
  diagrams_checked: 1
  diagrams_affected: 1
  actions:
    - path: .context/praxis/diagrams/architecture/release-pipeline.md
      action: updated
      reason: "The diagram lists the gate's rules (RULES label, PARITY and FRESH nodes), so the two new rules were added by hand (mermaid-diagram is not listed in this dispatched step; the route's `update` steps were followed): `vendor-tree` in the RULES label, a new INCLUSION node, the edge PARITY --> INCLUSION --> FRESH, the `gate` class, `psl-3-2` in tasks:, and a changelog entry. Additive only, 7 insertions and 4 deletions. Status stays `outdated` (psl-3-1's front matter) until psl-3-4 redraws the channel builds, the updater rule and update.json. Fence diff read for balanced quotes and no lexer-breakers. Render left to the main thread; owner token below."
assumption_log_audit: |
  Spec under audit: public-source-launch's own AVL. `rg -n 'Assumption Validation Log' spec.md` -> `88:### Assumption Validation Log`, so Step 3a applies. No row flips here (the prompt says so, and the evidence agrees): A1 Refined and A8 Confirmed left as found; A2 Pending (psl-4-2), unaffected because no shipped byte moved; A3 Refined (Phase 2), a checker-only change adds no Plugin Check evidence; A4 and A7 Pending (psl-3-6); A5 and A6 Pending (later phases). `spec.md` is not edited, so there is no `git diff -- spec.md` to quote.
coordination_notes:
  sweep: "rg -n 'COORDINATION-NOTE \\((open|closed)' progress spec.md: closed copies in sessions 002-015 left untouched; open copies are the 18 in session-016 plus older copies of the originals in sessions 006, 007, 010, 012, 013, 014 and 015, which stay as older copies."
  inbound_sweep: "rg -n -F '→ psl-3-2]' progress spec.md -> 1 hit. closed: progress/session-016.md:114 ([psl-3-1 → psl-3-2], flipped in place to `(closed: psl-3-2)`, body unchanged, a `(resolved: …)` clause appended). The anchored per-owner form returns the same single copy; the state-prefix closure count `rg -n '^COORDINATION-NOTE \\(closed: psl-3-2' progress` is 1 (equal to the one flipped), with zero still open in the anchored sweep."
  closure_evidence_per_item:
    - "channelRules(channel) read for the inclusion rule, no channel-name branch: kept true, scripts/check-package.mjs:1525 (excludedRelPrefixes, isHardExcluded) and :1541; the only channel comparison is the options.channel absence check at :1270."
    - "wporg updater prefix = channelRules('wporg').excludedRelPrefixes[0]: kept true, the inclusion exclusion reads that array (wporg passes and github fails with a source Updater file absent)."
    - "filterKeptForChannel and channelOutputs: not used by the new rules; the note's statements about them stay accurate."
    - "allowlist pointer warning: fired again, fixed as D1 (allowlist.yaml:71 now :295 = check-package.mjs:295)."
  owner_passed_notes: "None. No open note is addressed to a task whose status is already passed."
  for_lines: "The generator and evaluator results hold no `For <task-id>:` line; F1 was fixed in-task, so nothing else is carried."
  new_notes_emitted:
    - "COORDINATION-NOTE (open): [psl-3-2 → psl-3-review] .context/praxis/diagrams/architecture/release-pipeline.md — fence edited, render not run (deferred: mermaid-cli is denied to dispatched steps; the main thread runs npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/release-pipeline.md -o <scratch>/release-pipeline.svg); (render left to the main thread)"
    - "COORDINATION-NOTE (open): [psl-3-2 → psl-3-4] .context/praxis/diagrams/architecture/release-pipeline.md — the redraw owned by the psl-3-1 note must keep the vendor-tree entry in the RULES label and the INCLUSION node between PARITY and FRESH (with its class assignment and edge)"
    - "COORDINATION-NOTE (open): [psl-3-2 → psl-3-4] scripts/prefix-rename/allowlist.yaml:71 — the sek-core-tooling-names example pointer is scripts/check-package.mjs:295; any edit above that line moves it and turns check-prefix-sweep.test.ts red"
  re_carried: "17 open notes re-carried from session-016 as line-start tokens with body verbatim and newest token cited: 9 from psl-3-1 (three to psl-3-4, one each to psl-3-3 and psl-4-2, four to psl-3-review), 1 psl-2-review to psl-3-4a (Yoast), 1 psl-2-review to psl-6-4, 2 psl-1-6 (to psl-4-2 and psl-4-1), 1 psl-1-review to psl-5-1, and one each from psl-2-3, psl-2-5 and psl-2-7 to psl-5-1."
  self_grep: "rg -n '^COORDINATION-NOTE \\(open\\)' progress/session-017.md -> 20 lines = 3 new + 17 re-carried. Count equals the carried set."
avl_rows_flipped: none
lessons_applied_recorded: [git-listed-packagers-ship-only-tracked-files, enumerate-then-reconcile-for-completeness-contracts, one-mutant-per-asserted-attribute, test-failures-never-out-of-scope, subprocess-injection-via-args-array]
process_reflection: .context/praxis/specs/public-source-launch/tasks/psl-3-2/handoffs/process-reflection-documentation.md
