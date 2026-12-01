# Documentation: psl-3-3 — The GitHub updater: update_plugins_github.com (basename guard, transient cache, force-check, fail-soft, package/version validation) and plugins_api View details

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-3-3` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **What to record.** The class's surface (two filters, the fetch URL, cache TTLs, the force-check seam, the validation rules and reason codes, the header-check decision); `SEKEDITOR_PLUGIN_FILE` and the guarded loader; the shared fixture's path and cases; the `make test` totals; the listing and classmap proof that the class ships only in the `github` build; the Plugin Check result; the sandbox scenarios A to H from the evaluator (H as found); the README change.
- **Lessons.** The task's `lessons` array is `[one-mutant-per-asserted-attribute, verify-framework-specifics-against-installed-source, prefer-escaping-fix-over-annotation, cross-source-schema-parity]`. Set `lessons_applied` with a one-line evidence pointer each.
- **Status and index.** Set `psl-3-3` to `passed` or `failed` per `overall_status`. On pass, `next_task` becomes `psl-3-4`. `current_phase` stays `3`.
- **AVL (Step 3a).** No row flips here (A4 is psl-3-6's: one live fetch of a real `update.json`). Record the sandbox H result as context for A4, without flipping it.
- **Coordination notes (Step 3d).** Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found. Emit line-start tokens for:
  - `[psl-3-3 → psl-5-1] docs-site/src/content/docs/getting-started/download.mdx (:42-66, "Updates are manual for now") — false for copies at 1.0.1 or later, which update through WordPress from the release's update.json; 1.0.0 copies still need one manual upgrade. Close when the page says so.` (adjust to the generator's `For psl-5-1:` line);
  - each other `For <task-id>:` line in the generator or evaluator result (expected: psl-3-4 for the fixture path, reason codes and the `requiredPaths` entry, and psl-3-6 if the sandbox could not run).
  An open note addressed to `psl-3-3` that this task satisfied is flipped in its source to `(closed: psl-3-3)`, body unchanged. Re-carry every other open note addressed to a later task, citing its newest token. Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.
- **Diagrams (Step 4).** The task's `diagrams` array is `[architecture/release-pipeline.md]`. If it does not show the updater as part of the `github` build, mark it with `/mermaid-diagram update-status <path> outdated "psl-3-3: the github build carries includes/Updater/ (update_plugins_github.com + plugins_api); psl-3-4 adds update.json"`, unless psl-3-1's documentation already marked it outdated with a reason that covers this (then record that). Do not run `mermaid-cli`.
- **Commit message.** `[psl-3-3]: feat - Add the GitHub updater to the github build`. Stage `site/web/app/plugins/section-editor-kit/includes/Updater/GitHubUpdater.php`, `site/web/app/plugins/section-editor-kit/section-editor-kit.php`, `site/web/app/plugins/section-editor-kit/tests/Updater/GitHubUpdaterTest.php`, `site/web/app/plugins/section-editor-kit/tests/fixtures/update-json/cases.json`, `release-mirror/.github/README.md`, any `.pot` the generator regenerated, any diagram you changed, the spec's `tasks/index.yaml` and `progress/` files, and the whole task `handoffs/` directory; confirm against `git status --porcelain` (intent-to-add files show as ` A`; excluding `build/` and `test-results/`). Leave `Co-Authored-By` as the literal `{orchestrator will substitute}`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`; your handoff carries the commit message and staging list, and the orchestrator commits.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
