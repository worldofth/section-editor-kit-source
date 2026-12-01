# Documentation: psl-3-2 — Go-live W-4: free vendor-tree rule and includes/ inclusion rule in check-package, per channel

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-3-2` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **What to record.** The two rules as built (`vendor-tree`: the file set, package set and loader checks, the accepted `eval()` gap; `inclusion`: its domain with member counts per directory and the channel exclusion); the mutation results from both the generator and the evaluator; the live inclusion control (exit 1 with the probe, exit 0 after removal); the two ZIP sha256s, unchanged from psl-3-1's. Name the source: go-live follow-up W-4 (`.context/praxis/specs/archive/go-live/follow-up.md:31-35`), folded in by spec D16, is now done; say so in one sentence (the archived follow-up file is not edited).
- **Lessons.** The task's `lessons` array is `[git-listed-packagers-ship-only-tracked-files, enumerate-then-reconcile-for-completeness-contracts, one-mutant-per-asserted-attribute]`. Set `lessons_applied` with a one-line evidence pointer each.
- **Status and index.** Set `psl-3-2` to `passed` or `failed` per `overall_status`. On pass, `next_task` becomes `psl-3-3`. `current_phase` stays `3`.
- **AVL (Step 3a).** No row flips here. Record that.
- **Coordination notes (Step 3d).** Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found. A note addressed to `psl-3-2` that this task satisfied is flipped in its source to `(closed: psl-3-2)`, body unchanged. Re-carry every other open note addressed to a later task, citing its newest token, each as a line-start token. Emit a new token for any `For <task-id>:` line in the generator or evaluator result. Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.
- **Diagrams (Step 4).** The task's `diagrams` array is `[architecture/release-pipeline.md]`. If the diagram lists the gate's rules, add the two new ones with `/mermaid-diagram update <path> "psl-3-2: vendor-tree and inclusion rules in check:package"`; if it shows the gate as one box, no change is needed. Do not run `mermaid-cli`. Record the decision.
- **Commit message.** `[psl-3-2]: feat - Add vendor-tree and inclusion rules to the free gate`. Stage `scripts/check-package.mjs`, `scripts/check-package.test.ts`, `.context/praxis/config/commands.json`, any diagram you changed, the spec's `tasks/index.yaml` and `progress/` files, and the whole task `handoffs/` directory; confirm against `git status --porcelain` (excluding `build/` and `test-results/`). Leave `Co-Authored-By` as the literal `{orchestrator will substitute}`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`; your handoff carries the commit message and staging list, and the orchestrator commits.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
