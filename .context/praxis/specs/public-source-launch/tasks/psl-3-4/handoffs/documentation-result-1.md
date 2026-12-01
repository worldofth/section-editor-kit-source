session_file: .context/praxis/specs/public-source-launch/progress/session-019.md
session_number: 19
format_followed: deviation (`documentation/deviation.md`): the union of the generator results carries D1 (iteration 1 reports it, iterations 2 and 3 carry it unchanged)
commit_message: |
  [psl-3-4]: feat - Generate update.json and run two channels in the release chapter

  Task failed at the three-failures guardrail (evaluator: iterate, iterate,
  fail); the delivered work is committed so the retry starts from it.

  Adds scripts/build-update-json.mjs, chained into npm run release:free right
  after the github check, so the release now ends with three artefacts:
  build/github/section-editor-kit.zip (3109c9b4...e01b91),
  build/github/update.json (3587fe99...d401, deterministic, last_updated pinned
  to the last plugin commit 852a60da) and build/wporg/section-editor-kit.zip
  (9678ff17...42d8c2). The github channel now requires
  includes/Updater/GitHubUpdater.php in channelRules().requiredPaths (live
  control: a build without the class exits 1 on the updater rule). The
  release-free, release-pro and release-wporg-svn chapters and the operations
  README follow the two-channel build and the two-asset release; release-free
  unrun_blocks is now D, F, G, I, N, O, P. The release-pipeline diagram stays
  outdated with its owed redraw named in the changelog.

  Open finding for the next attempt: the JS port of GitHubUpdater::validate()
  returns bad-package-host where PHP returns bad-package-scheme when the
  package URL's port text is longer than 5 characters (wp_parse_url returns
  false). Accept/reject agrees on every input; no shipped file is affected.
  Deviation D1: scripts/prefix-rename/allowlist.yaml:111 pointer followed the
  moved release-free.md line.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
staging_list_note: "Derived from `git status --porcelain` (excluding build/ and test-results/). `git add` is the orchestrator's; nothing was staged here."
staging_list:
  - scripts/build-update-json.mjs
  - scripts/build-update-json.test.ts
  - scripts/package-free.mjs
  - scripts/package-free.test.ts
  - scripts/check-package.test.ts          # the test that asserts requiredPaths
  - scripts/prefix-rename/allowlist.yaml   # D1
  - package.json
  - .context/praxis/config/commands.json
  - operations/release-free.md
  - operations/release-pro.md
  - operations/release-wporg-svn.md
  - operations/README.md
  - .context/praxis/diagrams/architecture/release-pipeline.md
  - .context/praxis/specs/public-source-launch/tasks/index.yaml
  - .context/praxis/specs/public-source-launch/progress/index.yaml
  - .context/praxis/specs/public-source-launch/progress/session-019.md
  - .context/praxis/specs/public-source-launch/tasks/psl-3-4/handoffs/   # whole directory (generator/evaluator/documentation results, reflections, index.yaml)
task_status_intent_received:
  status: failed
  failure_count: 3
  reason: "Three consecutive evaluator failures"
task_status_change:
  from: pending
  to: failed
phase_completed: null
deviations_recorded:
  - type: validation_failure
    description: "D1 (pre_approved: false, budget_counted: true): scripts/prefix-rename/allowlist.yaml:111 example pointer changed from operations/release-free.md:162 to :164, outside the prompt's file list, because the release-free.md placeholder-table edits moved the pointed line and check-prefix-sweep.test.ts went red. Recorded in tasks/index.yaml psl-3-4 deviations; meta current_count 10 to 11, sanctioned_count unchanged (7), tasks_with_deviations now ends psl-3-2, psl-3-4."
diagram_updates:
  diagrams_checked: 1
  diagrams_affected: 1
  actions:
    - path: .context/praxis/diagrams/architecture/release-pipeline.md
      action: flagged_outdated
      reason: "Already outdated from psl-3-1/psl-3-2. Status kept outdated, psl-3-4 added to tasks:, changelog entry re-worded to name everything still missing (channel builds and per-channel gates, eighth updater rule, vendor-tree and INCLUSION kept as drawn, five-step release:free chain, three artefacts, two-asset release). Front matter only, applied by hand per the route's update-status steps (mermaid-diagram is not in the Skill list); no fence edit, so no render note owed. The task failed, so no fence redraw was made."
audit_summary: null

## Read-back (Step 3, quoted)

```
423:  - id: psl-3-4
428:    status: failed
434:    failure_count: 3   # three consecutive evaluator results: iterate (iteration 1), iterate (iteration 2), fail (iteration 3); the orchestrator's task_status_intent sets 3
435:    last_failure_reason: "Three consecutive evaluator failures on one High finding: the JS port of GitHubUpdater::validate() ... port text is longer than 5 characters ..."
438:    deviations:
439:      - description: "Changed scripts/prefix-rename/allowlist.yaml:111 ..."
4:next_task: psl-3-4a
3:current_phase: 3
```

`status` is `failed`, `failure_count` 3 (the intent's value, honoured over "increment by 1"), `next_task` is `psl-3-4a` (no retry candidate: the failed task is at count 3, so it is blocked; `psl-3-5` depends on `psl-3-4` and is not eligible; `psl-3-4a` depends only on `psl-2-review`). `current_phase` stays 3. `rg '^\s*deviations: \[\]'` does not list psl-3-4; python check: tasks with deviations end `psl-3-2, psl-3-4`; progress index `total_sessions`, `last_session` and the last entry number are all 19. Phase 3 is not complete.

## The failure record (open finding)

The JS port of `GitHubUpdater::validate()` in `scripts/build-update-json.mjs` differs from PHP when the port text is longer than 5 characters: PHP's `wp_parse_url()` returns false (stops at `bad-package-scheme`) whatever the port's value; the port reads the leading integer and answers `bad-package-host` (`https://github.com:000065/x`, `https://github.com:1 2345/x`; 27 of the evaluator's 4000 inputs, all `:00000000000000000065`). Evaluator iterations 1 and 2 returned `iterate`, iteration 3 `fail`, each on this family (unparseable authority, then leading-integer port and `https:` with no authority, then port length). Accept/reject agreed throughout; every mechanical check, determinism, the release and every chapter and package check passed. Remedy: treat a port text over 5 characters as unparseable before the leading-integer read, regenerate the Vitest differential table from PHP with long-port rows, add one `cases.json` row (the retry prompt must name `site/web/app/plugins/section-editor-kit/tests/fixtures/update-json/cases.json`, outside the original boundary). Carried as `COORDINATION-NOTE (open): [psl-3-4, attempt-1 → psl-3-4]` at `session-019.md:65`.

## Assumption Log audit (spec `public-source-launch`)

`rg -n 'Assumption Validation Log' spec.md` hit `spec.md:88`. Rows A1 to A8 walked. No row changes: A4 (update.json reliability at check frequency) is evidenced by psl-3-6's one live fetch, not this task; A2 belongs to psl-4-2 (digests unchanged); A1, A3 and A8 are already closed or refined; A5, A6, A7 are untouched. No row is narrated as updated, and `git diff -- spec.md` is empty.

## Coordination notes

- Inbound sweep: `rg -n -F '→ psl-3-4]' progress spec.md` (run before writing): 14 hits (session-016 lines 108, 110, 112; session-017 lines 107, 109, 111, 113, 115; session-018 lines 103, 109, 111, 113, 115, 117). Disposition: all stay open, because the task is not pass-eligible; the newest copies at `session-018.md:103,109,111,113,115,117` carry the retry's closure work. Landed evidence recorded in `session-019.md`: `requiredPaths` entry (control exit 1, `updater` fails; `:111`/`:113` close when the task passes), fixture parity 26 of 26 but one class open (`:103` not met), `operations/` sweep returns only `release-wporg-svn.md:549` (`:115`), allowlist pointer green (`:111` of 018), diagram redraw still owed (`:109`, `:117`). No note was flipped; nothing was "left as found" without a reason (the owner has failed, not passed).
- `rg -n '^COORDINATION-NOTE \(open\)' session-019.md`: 23 lines, equal to 7 new plus 16 re-carried. New tokens: `[psl-3-4, attempt-1 → psl-3-4]` (port-length finding, `:65`); `[psl-3-4 → psl-3-6]` x2 (unrun block letters F, G, I, N, O, P plus D with the new placeholders `<RELEASE_SHA256>`, `<WPORG_ZIP_SHA256>`, `<UPDATE_JSON_SHA256>`, `<DRAFT_UPDATE_JSON_PATH>`; the two accepted Lows in Blocks F and N, `:67`, `:69`); `[psl-3-4 → psl-3-review]` x2 (stale `specs/go-live/` paths, stale script comments, `:71`, `:73`); `[psl-3-4 → psl-3-5]` (three artefacts and the three-way version equality, `:75`); `[psl-3-4 → psl-4-2]` (digests unchanged, update.json as a third artefact, `:77`). Re-carried: the sixteen open notes addressed to psl-3-6, psl-3-review, psl-4-2, psl-4-1, psl-3-4a, psl-5-1 and psl-6-4 copied from `session-018.md` verbatim with a closing clause.
- The `[psl-3-4 → psl-3-6]` token at `:67` names the block letters added to `unrun_blocks`; psl-3-6's documentation step removes F, G, I, N, O, P (and D) after a clean run.

## Runbook chapters (Step 3f)

No run happened, so there are no run-time corrections. The evaluator's two Lows (Block F `wc -l` under pipefail with zero matches; Block N fallback fence echoes without exiting) are listed as a `[psl-3-4 → psl-3-6]` item for the run (`session-019.md:69`); I did not edit a chapter.

## Lessons applied (evidence pointers)

- `cross-source-schema-parity`: `generator-result-1.md` (26 shared fixture cases, both runners) and `generator-result-3.md` (269-input differential, 267-row frozen table); the failure is the unprobed port-length axis (`evaluator-result-3.md` Parity section).
- `subprocess-injection-via-args-array`: one `execFileAsync('git', [...])` call with `maxBuffer`; the five-pattern `rg -F` sweep returned no hit (`evaluator-result-3.md` Phase 1).
- `runbook-corrections-follow-the-record`: the `gl-7-2` `release_commit` read from the archived `execute-result-1.md` (`generator-result-1.md` Lessons applied).
- `pipefail-early-exit-reader`: Block F's growable `head -n 1` writer replaced by file extraction; Block N and P write to files first (`generator-result-1.md` pipefail sweep); two Lows accepted (`evaluator-result-1.md` Phase 4).
- `test-failures-never-out-of-scope` (universal): D1 fixed a red `check-prefix-sweep.test.ts` inside the task.

## Process reflection

Written to `handoffs/process-reflection-documentation.md`.
