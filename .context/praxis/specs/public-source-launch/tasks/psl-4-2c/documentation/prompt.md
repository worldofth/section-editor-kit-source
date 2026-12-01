# Documentation: psl-4-2c — Stop the Yoast bridge test leaking a real readiness-poll interval

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-4-2c` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **Origin.** The orchestrator inserted this task during psl-4-2b's pipeline on 2026-12-01, under the maker's standing rule that test failures are never out of scope. psl-4-2b's generator iteration 2 saw one suite run exit 1, caused by an uncaught `window is not defined` from psl-3-4a's readiness poll (`8551fd49`) outliving the test environment. Say so in the session, and note that the fix is test-only so the free bundle stays byte-identical to 1.0.1.
- **What to record.**
  - the cause (file:line);
  - the reproduction before and after the fix;
  - the fix;
  - the pinning assertion and its mutants;
  - the unchanged dist tree hash;
  - the gates.
- **Lessons.** The task's `lessons` array is empty. Record `lessons_applied: []`. If the generator or evaluator proposes a lesson about module-level timers in tests, record it as a candidate for psl-4-review. Do not write a lesson file.
- **Status and index.**
  - Set `psl-4-2c` to `passed` or `failed` per `overall_status`.
  - **Do not change psl-4-2b's or psl-4-2's status.** Both stay `pending`. psl-4-2b's pipeline resumes at its evaluator.
  - On pass, set `next_task: psl-4-2b`.
  - `current_phase` stays `4`.
- **AVL (Step 3a).** No row flips. Record that.
- **Coordination notes (Step 3d).**
  - Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md`, and record each note's disposition as found.
  - Emit `[psl-4-2c → psl-4-2b]` at the start of its line: the suite is stable for psl-4-2b's evaluator.
  - Carry any `For psl-4-review:` line as a note to psl-4-review.
  - Re-carry every other open note addressed to a later task, citing its newest token.
  - Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.
- **Diagrams (Step 4).** None.
- **Commit message.** `[psl-4-2c]: test - Stop the Yoast bridge test leaking its readiness poll`.
- **Staging list.** The working tree also holds psl-4-2's and psl-4-2b's uncommitted work, which must NOT be in this commit.
  - Stage: `src/integrations/yoast/index.test.ts`, plus any setup file the fix changed; the spec's `tasks/index.yaml`; the `progress/` files you wrote or edited; and the whole `tasks/psl-4-2c/` directory.
  - Exclude psl-4-2's files: `scripts/export-source*`, `scripts/check-package-pro*`, `scripts/check-prefix-sweep*`, `.context/praxis/config/commands.json`, `release-source/THIRD-PARTY.md`, and everything under `tasks/psl-4-2/`.
  - Exclude psl-4-2b's files: both `gallery-03.jpg` files, both demo-image `manifest.yaml` files, `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php`, and everything under `tasks/psl-4-2b/`.
  - Confirm the list against `git status --porcelain`, and list every excluded path with its owner.
  - Leave `Co-Authored-By` as the literal `{orchestrator will substitute}`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`. Your handoff carries the commit message and the staging list, and the orchestrator commits.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
