# Evaluator: psl-4-4 — Independent re-run of the source-snapshot publish rehearsal

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for the reversible half of an irreversible publish. You re-run the export's dry run and the generator's rehearsal script yourself and must reproduce every rehearsal value exactly; you audit the script against the irreversible pipeline's fence and mandatory checks; and you confirm the chapter is runnable as written and the gate has everything it needs. You never modify source or project files and never touch GitHub beyond anonymous reads. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md`: its Working Directory, Error Capture, Build Invariants, Subprocess-Injection Audit (for the script's calls) and verdict rules apply as written; its browser phase does not apply. `.context/praxis/templates/base/irreversible-operation-pipeline.yaml` rule (c) defines your job: "It runs the rehearsal script itself (never trusting the generator's printed values) and must reproduce every value exactly; any difference is `iterate`."

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-4-4/`.

Read first: the newest `handoffs/generator-result-<n>.md` (its header lines are claims to reproduce); `handoffs/rehearse-publish.sh` in full; `irreversible-operation-pipeline.yaml` rules (a) to (d); `/data/projects/wp-component-editor/operations/publish-source.md` and `/data/projects/wp-component-editor/operations/accounts.md` Block J2 as they are now; the task's `validations` (`[export-source]`).

**Git:** read-only against the monorepo and nested repos. The rehearsal script's own write-capable git runs only inside its asserted scratch directory (lesson `agent-git-discipline`, fenced exception); you add no git command of your own beyond read-only ones. Record `git rev-parse HEAD` before and after your work; equal, and equal to the generator's `rehearsal_head` (if not, a commit landed since the generator ran: the values must be re-derived at the new HEAD, which you do, and you say so). **Secrets:** never read or print the root `.env` or `site/.env`; the export reads its values in process.

## Phase 1: The dry run (mechanical)

`npm run export:source -- --dry-run > <scratch>/dry.log 2>&1; echo "exit=$?"` (Bash timeout at least 1200000 ms): exit 0, no warning other than the dry run's dirty-tree `WARNING: … not from a clean commit` line naming only this task's tracked `handoffs/index.yaml` (bookkeeping the stage cannot carry), zero privacy hits per key, ignore parity all as expected, `dist_equal: yes`. Record every `key: value` line.

## Phase 2: The rehearsal, re-run

1. **Audit the script before running it** (rules (a), (b), (d)): `set -euo pipefail` and an absolute `cd`; the scratch directory from `mktemp -d` asserted outside the repo with `realpath` before any write; a `trap` that removes it; every git call `git -C <scratch>…`; `--show-toplevel` asserted before `add`/`commit`; local config only, signing off, never `--global`; no `push`, `remote add`, `gh` or token; the `ls-remote` anonymous (`GIT_TERMINAL_PROMPT=0`) and its result recorded as found, never asserted; no pipeline ending in an early-exit reader (`rg -n '\|\s*(head|rg -q|grep -q)' handoffs/rehearse-publish.sh` and judge each hit); no read of `~/.ssh` or any `.env`. A missing guard is `iterate` before you run anything.
2. **Run it**: `bash .context/praxis/specs/public-source-launch/tasks/psl-4-4/handoffs/rehearse-publish.sh > <scratch>/rehearse.log 2>&1; echo "exit=$?"`, then read the log. Exit 0.
3. **Reproduce every value**: each `rehearsal_*` line equals the generator's header line of the same name (`rehearsal_remote_state` excepted: record both; GitHub's state may have changed). Any other difference is `iterate` (find the cause: an input byte changed since the generator ran, a non-deterministic step in the export). Also: `rehearsal_files`, `rehearsal_tree_hash` and `rehearsal_tracked` equal Phase 1's `files`, `tree` and `tracked`, and `rehearsal_git_tree` equals the dry run's `git_tree` (the scratch commit of the same tree).
4. **The mandatory checks fired** (rule (d)): the log shows no `!!` line, the tracked count equal to `files`, the executable count equal to the export's, the empty status after the commit, the idempotent second publish (`wc_removed: 0`, equal `wc_tree`), and the absence and presence checks. The generator's rule (d) mapping says two-artefact parity and the repeat-release checks do not apply (one artefact; a first push to an empty repo): agree or disagree, with the reason.
5. **Scratch cleaned**: the scratch path the script printed no longer exists after it exits.

## Phase 3: The plan for the gate

- **The chapter is ready to run**: `publish-source.md` Blocks A to F and `accounts.md` Block J2 use the CLI, flags and printed keys the script has (`rg -n` each in `scripts/export-source.mjs`); every placeholder they use is in the chapter's placeholder list; Block D's Pass compares `wc_tree` with Block B's `tree` and `HEAD^{tree}` with Block B's `git_tree`; Block E opens its own block and holds only the push. A block the rehearsal could not follow as written is a finding for the gate (route it as an inserted sibling task if it would stop the run, or a chapter correction if the run can follow it).
- **Values the execute step needs**: the identity values are cited by file and key (`gl-6-1` runbook-result `noreply_email:`, `signing_key_public_path:`; `gl-7-2` execute-result `git_user_name:`), never copied; confirm each key exists with `rg -n '^(noreply_email|signing_key_public_path):' …` and `rg -n '^git_user_name:' …` (print line numbers and key names only, never values: pipe through `cut -d: -f1,2`).
- **The remote**: `GIT_TERMINAL_PROMPT=0 git ls-remote https://github.com/worldofth/section-editor-kit-source.git > <scratch>/ls.txt 2>&1; echo "exit=$?"`: record as found. If the repo exists and is not empty, that is a finding for the maker before the gate (the chapter's first-run branch assumes an empty repo).

## Phase 4: Nothing else changed

`git status --porcelain` lists only this task's `handoffs/`; `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain` are empty; HEAD is unchanged. Sweep this task's folder for the maker's personal address or a token with self-match-proof patterns and a run-time control (`evaluator/prompt.md` § Bespoke Executable Phase, Secret checks):

```
T="$(mktemp -d)"
printf 'ghp%s\ngithub%s\nx@tom%shopkins.example\n' '_PLANTEDcontrol0001' '_pat_PLANTED' '-' > "$T/control.md"
rg -c -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' "$T/control.md"; echo "control exit=$?"
rg -n -g '!task-creation-*' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' .context/praxis/specs/public-source-launch/tasks/psl-4-4/; echo "SWEEP_DONE exit=$?"
rm -rf "$T"
```

The control prints `3`; the sweep prints nothing with exit 1. A hit is `fail` (name file and line only).

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines, the execute gate's reference values (rule (f): the gate reads them from here, never from the generator):

verdict: <pass|iterate|fail>
e_head: <monorepo HEAD the values hold for>
rehearsal_files: <n>
rehearsal_tree_hash: <hex>
rehearsal_git_tree: <hex>
rehearsal_tracked: <n>
rehearsal_executables: <n>
rehearsal_dist_equal: <yes|no>
rehearsal_privacy: <…>
rehearsal_dangling: <…>
remote_state: <as found>
reproduced: <all | differences: …>
head_before: <hash>
head_after: <hash>

Then the script audit, the run log's relevant lines verbatim, the comparison table (value, generator, evaluator, match), the gate-plan checks, the sweep, the findings and the verdict. Note for the gate that the values hold only for `e_head`: any monorepo commit before Block E (a record commit after a `blocked` stop, a chapter correction) changes the snapshot, and the rehearsal is re-run first. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`, and do not edit any file outside this task's `handoffs/` and your scratch dir.
