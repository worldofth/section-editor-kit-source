# Documentation: psl-3-5 — Version 1.0.1 (free header, constant, readme, changelog, docs changelog), Pro minimum to 1.0.1, Tested up to checked against WordPress 7.2, .pot regenerated

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-3-5` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **What to record.** Every version surface moved (file, before, after); the edit order and the `wp plugin list` reads before and after plus the real requests; the `Tested up to` decision with the WordPress release read and its date; the changelog entry and the Upgrade Notice decision; the docs-site changelog edit and its build and test results; the `.pot` diff; the version-sweep dispositions; the three release artefacts' sha256s at 1.0.1.
- **Lessons.** The task's `lessons` array is `[wp-cross-plugin-hook-contract, schema-generation-invariant, premium-suite-default-test]`. Set `lessons_applied` with a one-line evidence pointer each.
- **Status and index.** Set `psl-3-5` to `passed` or `failed` per `overall_status`. On pass, `next_task` becomes `psl-3-6`. `current_phase` stays `3`.
- **AVL (Step 3a).** No row flips here. A7 ("zero users, so 1.0.1 needs no data migration") is psl-3-6's to flip, on the published release; record that this task's changes carry no migration routine (the generator's diff adds none), as evidence for it.
- **Coordination notes (Step 3d).** Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found. Flip the `[psl-3-4a → psl-3-5]` changelog note to `(closed: psl-3-5)` at its source if the readme entry carries the Yoast fix, body unchanged. If `Tested up to` stayed `7.1`, emit `COORDINATION-NOTE (open): [psl-3-5 → psl-6-4 (follow-up.md)] FREE/readme.txt Tested up to — kept at 7.1 because WordPress 7.2 was not released when 1.0.1 was prepared (read <date>: <version>); the successor spec's submission check re-reads it (spec Acceptance Criteria hand-off list).` (psl-6-4 writes `follow-up.md`). Emit a token for each other `For <task-id>:` line (expected: psl-3-6 for any Block B or C chapter fault the generator found, recorded as a chapter correction at the run). Re-carry every other open note addressed to a later task, citing its newest token; each token begins its line. Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.
- **Diagrams (Step 4).** The task's `diagrams` array is empty. Record that no diagram was evaluated.
- **Commit messages, two repos** (Step 5 § Multi-repo tasks). Monorepo: `[psl-3-5]: chore - Version 1.0.1, Pro minimum 1.0.1`, staging the free main file, `readme.txt`, `DocsLinksTest.php`, Pro's main file, `VersionGateTest.php`, the regenerated `.pot` file(s), the spec's `tasks/index.yaml` and `progress/` files, and the whole task `handoffs/` directory; confirm against `git status --porcelain` (excluding `build/` and `test-results/`). docs-site: `[psl-3-5]: docs - Add the 1.0.1 changelog entry`, staging `src/content/docs/changelog.mdx` from `git -C docs-site status --porcelain`. Leave `Co-Authored-By` as the literal `{orchestrator will substitute}` in both.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`; your handoff carries the commit messages and staging lists, and the orchestrator commits.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
