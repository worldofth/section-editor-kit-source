# Documentation: psl-4-2a — Apache-2.0 §4(b) change notices in the locally modified agent-browser skill files

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-4-2a` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **Origin.** This task was inserted during psl-4-2's pipeline on 2026-12-01, with the maker's approval. The maker chose option (b) for decision item 3 in psl-4-2's generator iteration 1, which reported modified Apache-2.0 agent-browser skill files with no per-file change notices. Say so in the session.
- **What to record.** The base upstream version and how it was matched; which files were modified (with the diff evidence) and which were not; the notice text and where it sits in each file type; the gates.
- **Lessons.** The task's `lessons` array is empty. Record `lessons_applied: []`.
- **Status and index.** Set `psl-4-2a` to `passed` or `failed` per `overall_status`. **Do not change psl-4-2's status**: it stays `pending`, and its pipeline resumes after this task. On pass, set `next_task: psl-4-2b` if it is still `pending` (the sibling inserted with this task for decision item 2), otherwise `psl-4-2`. `current_phase` stays `4`.
- **AVL (Step 3a).** No row flips here: A6 flips at psl-4-2. Record that this task is an input to A6.
- **Coordination notes (Step 3d).** Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found. Emit `[psl-4-2a → psl-4-2]` at the start of its line, carrying the generator's `For psl-4-2:` sentence for `THIRD-PARTY.md` and saying that decision item 3 is resolved for A6. Carry any `For psl-4-review:` line as a note to psl-4-review. Re-carry every other open note addressed to a later task, citing its newest token. Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.
- **Diagrams (Step 4).** None.
- **Commit message.** `[psl-4-2a]: chore - Add Apache-2.0 change notices to the modified agent-browser skill files`.
- **Staging list.** The working tree also holds psl-4-2's uncommitted work, which must NOT be in this commit. Stage: the edited files under `.claude/skills/agent-browser/`, the spec's `tasks/index.yaml`, the `progress/` files you wrote or edited, and the whole `tasks/psl-4-2a/` directory. Exclude: `scripts/export-source*`, `scripts/check-package-pro*`, `scripts/check-prefix-sweep*`, `.context/praxis/config/commands.json`, `release-source/THIRD-PARTY.md`, and everything under `tasks/psl-4-2/`. Confirm against `git status --porcelain`, and list every excluded path with its owner. Leave `Co-Authored-By` as the literal `{orchestrator will substitute}`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`. Your handoff carries the commit message and staging list, and the orchestrator commits.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
