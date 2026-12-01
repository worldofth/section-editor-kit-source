# Documentation: psl-4-3 — Public README, `operations/publish-source.md`, `accounts.md` Block J2; the free-only Docker proof

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-4-3` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md` **and** every `handoffs/maker-review-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Which path you are on

Read the newest `maker-review-result-<n>.md`: `approve` → `psl-4-3` `passed`; `abort` → `failed`, `failure_count: 3`, with the orchestrator's `task_status_intent`.

## Task specifics (approved)

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **What to record.** The README's sections and the tour's stops; the two chapters' blocks (Who, Pass, Record) and their starting status (`publish-source.md` unproven, A to F unrun; `accounts.md` J2 unrun); the clean-clone run of the README's non-Docker instructions (generator and evaluator exits and totals); the maker's copy decision; the Docker proof's lines (`readme_docker_steps`, `phpunit`, `spot_check_free`, `restored_dev_site`) and the stated limit (the env files were copied from the monorepo, so the README's env-file instructions were judged against the compose and `.env.example` keys, not run from scratch); any revise rounds.
- **Lessons.** The task's `lessons` array is `[two-pass-acceptance-audit, detector-must-not-contain-its-own-token, spec-assumption-verification, trace-docs-claims-per-execution-path]`. Set `lessons_applied` with a one-line evidence pointer each.
- **Status and index.** On pass, `next_task` becomes `psl-4-4`. `current_phase` stays `4`.
- **Runbook chapters (Step 3f).** If the maker-review record has `## Chapter corrections` or a `D{n}` naming a chapter, apply each to the chapter it names (lesson `runbook-corrections-follow-the-record`), keep the frontmatter rule (a letter leaves `unrun_blocks` only after its current text has been followed: none of `publish-source.md`'s blocks or J2 ran here), and run `npm run test -- --run scripts/check-prefix-sweep.test.ts` after any `operations/` edit (Phase 3 Rec 3), recording its exit.
- **AVL (Step 3a).** No row flips here. Record that the README carries no private value (the evaluator's sweep), as an input to A5 at psl-4-4.
- **Coordination notes (Step 3d).** Run `rg -n 'COORDINATION-NOTE \((open|closed)' <newest session file> .context/praxis/specs/public-source-launch/spec.md` (the newest register is psl-4-2's session; find it in `progress/index.yaml`) and record each note's disposition as found. Close at their source (`(closed: psl-4-3)`, body unchanged), when the evidence holds: psl-4-1's `SITE=free` README note (the README says it); `[psl-1-6, re-addressed → psl-4-3]` (the `spot-check-free` run on a free-only stack: close it only if `spot_check_free` passed at the gate; otherwise re-carry it with the gate's result); any `For psl-4-3:` token the README or chapters satisfied. Emit one token per `For psl-4-4:` or `For psl-4-review:` line in the generator, evaluator or maker-review result, and the gate's unruled-question notes if any. Re-carry every other open note addressed to a later task, citing its newest token once. Each token begins its line. Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.
- **Diagrams (Step 4).** The task's `diagrams` array is empty; the source-export branch of `architecture/release-pipeline.md` is psl-4-4's. Record that no diagram changed.
- **Commit message.** `[psl-4-3]: docs - Write the public source README, the publish-source chapter and accounts Block J2`. Stage every path `git status --porcelain` lists except `build/` and `test-results/`: expected `release-source/README.md`, `operations/publish-source.md`, `operations/accounts.md`, `operations/README.md`, the spec's `tasks/index.yaml` and `progress/` files, and the whole task `handoffs/` directory (including `free-stack.sh`). Confirm the list covers every non-`build/` path `git status --porcelain` prints. Leave `Co-Authored-By` as the literal `{orchestrator will substitute}`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`; your handoff carries the commit message and staging list, and the orchestrator commits.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
