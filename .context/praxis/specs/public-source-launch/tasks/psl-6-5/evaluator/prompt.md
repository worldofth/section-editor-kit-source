# Evaluator: psl-6-5 — Independent re-run of the closure re-export rehearsal

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for the reversible half of an irreversible re-export. You re-run the export's dry run and the generator's rehearsal script yourself and must reproduce every rehearsal value exactly; you audit the script against the irreversible pipeline's fence and mandatory checks; you check the generator's commit-by-commit explanation of the changes; and you confirm the chapter is runnable as written and the gate has everything it needs. You never modify source or project files, never write in the maker's source working copy, and never touch GitHub beyond anonymous reads. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md`: its Working Directory, Error Capture, Subprocess-Injection Audit (for the script's calls) and verdict rules apply as written; its browser phase does not apply. `.context/praxis/templates/base/irreversible-operation-pipeline.yaml` rule (c) defines your job: "It runs the rehearsal script itself (never trusting the generator's printed values) and must reproduce every value exactly; any difference is `iterate`."

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-6-5/`. Start every long run (the dry run, the rehearsal) from a script file with the Bash tool's `run_in_background`, writing its exit to a file (hazard 14).

Read first: the newest `handoffs/generator-result-<n>.md` (its header lines are claims to reproduce; a `decision: needed` paragraph at its top means you write `iterate` naming it and stop after Phase 1, because the gate cannot open); `handoffs/rehearse-reexport.sh` and `handoffs/reexport-changes.md` in full; `irreversible-operation-pipeline.yaml` rules (a) to (d); `/data/projects/wp-component-editor/operations/publish-source.md` as it is now; psl-4-4's execute and verify results (the first snapshot's commit, tree and counts); the task's `validations` (`[export-source, check-prefix]`).

**Git:** read-only against the monorepo, the nested repos and `/data/projects/section-editor-kit-source`. The rehearsal script's own write-capable git runs only inside its asserted scratch directory (lesson `agent-git-discipline`, fenced exception); you add no git command of your own beyond read-only ones. Record `git rev-parse HEAD` before and after your work; equal, and equal to the generator's `rehearsal_head` (if not, a commit landed since the generator ran: the values must be re-derived at the new HEAD, which you do, and you say so; rule (a)). **Secrets:** never read or print the root `.env` or `site/.env`; the export reads its values in process. Never print a webmail match, address or domain: paths and counts only.

## Phase 1: The mechanical checks

- `npm run export:source -- --dry-run > <scratch>/dry.log 2>&1; echo "exit=$?"`: exit 0, no warning other than the dirty-tree `WARNING: … not from a clean commit` line naming only this task's tracked `handoffs/index.yaml`, zero privacy hits per key, ignore parity all as expected, `dist_equal: yes`. A reference-download failure gets one retry, recorded; a `dist/` difference is `iterate` naming it (the maker decides 1.0.2 or a recorded miss; never a bypass). Record every `key: value` line.
- `npm run check:prefix; echo "exit=$?"`: `clean: 0 hits`, exit 0.

## Phase 2: The rehearsal, re-run

1. **Audit the script before running it** (rules (a), (b), (d)): `set -euo pipefail` and an absolute `cd`; the scratch directory from `mktemp -d` asserted outside the repo with `realpath` before any write; a `trap` that removes it; the clone anonymous (`GIT_TERMINAL_PROMPT=0`, an `https://` URL) and into scratch; every git call after the clone `git -C <scratch>…`; `--show-toplevel` asserted before `add` and `commit`; local config only, signing off, never `--global`; no `push`, `remote add`, `fetch` into anything but scratch, `gh` or token; no command touches `/data/projects/section-editor-kit-source`; no pipeline ending in an early-exit reader (`rg -n '\|\s*(head|rg -q|grep -q)' handoffs/rehearse-reexport.sh` and judge each hit); no read of `~/.ssh` or any `.env`; the webmail sweep prints paths and line counts only (no `rg -o` of an address or domain, no `-n` output of a matching line; maker decision: paths only). A missing guard is `iterate` before you run anything.
2. **Run it** from a file with `run_in_background`: `bash .context/praxis/specs/public-source-launch/tasks/psl-6-5/handoffs/rehearse-reexport.sh > <scratch>/rehearse.log 2>&1; echo "exit=$?"`. Exit 0.
3. **Reproduce every value**: each `rehearsal_*` line equals the generator's header line of the same name. Any difference is `iterate` (find the cause: an input byte changed since the generator ran, a non-deterministic step). Also: `rehearsal_files`, `rehearsal_tree_hash` and `rehearsal_tracked` equal Phase 1's `files`, `tree` and `tracked`; `rehearsal_git_tree` equals the dry run's `git_tree`; `rehearsal_start_commit` and `rehearsal_start_tree` equal psl-4-4's recorded `e_remote_main` and published tree (`b0365395…`, `a1efd763…` at authoring).
4. **The mandatory checks fired** (rule (d)): the log shows no `!!` line; `start_files + added - removed = tracked`; `removed = wc_removed`; the commit's parent is the start commit and the count is 2; the executable count equal to the export's; the empty status after the commit; the idempotent second publish (`wc_removed: 0`, equal `wc_tree`); the absence, presence and this-spec's-records checks. `rehearsal_written_check` is `equal` (`wc_written` = added + modified; read `syncWorkingCopy` in `scripts/export-source.mjs` and confirm it writes exactly the absent, byte-changed and mode-changed files). The generator's mapping says two-artefact parity does not apply: agree or disagree, with the reason.
5. **Scratch cleaned**: the scratch path the script printed no longer exists after it exits.

## Phase 3: The changes are explained and fit to publish

- **Reconcile `reexport-changes.md` with your own run's change list** (the `--- changes begin` to `--- changes end` block of your log): the same paths, the same `A`, `D` and `M` counts, and `explained` equal to the total. Spot-check ten explanations, including every derived file and every `D` line: `git log --format='%h %s' 4b7104c3..<e_head> -- <path>` (or the nested repo's log) shows the commit named.
- **Read the added paths yourself** (the chapter: "A path that is not meant to be public stops the run"). Sweep the `A` list for classes that must not be public: `rg -n -e '(^|/)\.env' -e '(^|/)(jobs|cv|resume)(/|\.|-)' -i -e 'pro/' -e 'section-editor-kit-pro' -e '\.(zip|pem|key|p12)$' -e '(^|/)build/' -e '(^|/)test-results/' <the A list>` and judge each hit; any path that should not ship is `iterate` routed to a `decision: needed` (a manifest exclusion is an inserted sibling task's change, never this task's).
- **The webmail-file guard.** `rehearsal_webmail`'s published count equals your run's; list the new files and the risen-count files your run found (paths and line counts only) and compare them with the generator's lists (equal). For each, say what kind of record it is (by path); these lists go to the maker at the gate. A new or risen file is not itself a finding; a difference between your lists and the generator's is.
- **The README sentence.** Agree or disagree with the generator's judgement of `release-source/README.md`'s dangling-link sentence against `rehearsal_dangling`.
- **The drift table** (`[psl-4-4 → psl-6-5]`): the generator compared `rehearse-publish.sh`'s Steps 2 to 5 with Blocks C and D and listed Block B's and Block D step 2's added-path listings as new; confirm that mapping (`rg -n '^# Step' .context/praxis/specs/public-source-launch/tasks/psl-4-4/handoffs/rehearse-publish.sh`), and that every difference between the chapter's Blocks B, C and D and the new rehearsal script is expected (identity and signing lines, a clone instead of the existing working copy) or a finding.

## Phase 4: The plan for the gate

- **The chapter is ready to run**: `publish-source.md` Blocks A to F use the CLI, flags and printed keys the script has (`rg -n` each in `scripts/export-source.mjs`); every placeholder they use is in the chapter's placeholder list; Block C's existing-working-copy branch (`git -C "$wc" fetch origin main` and the `HEAD` = `origin/main` check) applies to the working copy as the generator found it; Block E opens its own block and holds only the push. A block the run could not follow as written is a finding for the gate (an inserted sibling task if it would stop the run, a chapter correction if the run can follow it).
- **Values the execute step needs**: the identity values are cited by file and key (`gl-6-1` runbook-result `noreply_email:`, `signing_key_public_path:`; `gl-7-2` execute-result `git_user_name:`), never copied; confirm each key exists with `rg -n '^(noreply_email|signing_key_public_path):' …` and `rg -n '^git_user_name:' …`, piped through `cut -d: -f1,2` (line numbers and key names only, never values).
- **The working copy and the remote**, read-only: `git -C /data/projects/section-editor-kit-source rev-parse HEAD` equals `rehearsal_start_commit`; its `status --porcelain --untracked-files=all` is empty; `GIT_TERMINAL_PROMPT=0 git ls-remote https://github.com/worldofth/section-editor-kit-source.git > <scratch>/ls.txt 2>&1; echo "exit=$?"` lists `HEAD` and `refs/heads/main` at that commit and nothing else. Record each as found; a mismatch is a finding for the maker before the gate.

## Phase 5: Nothing else changed

`git status --porcelain` lists only this task's `handoffs/`; `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain` are empty; HEAD is unchanged. Sweep this task's folder with self-match-proof patterns and a run-time control (`evaluator/prompt.md` § Secret checks):

```
T="$(mktemp -d)"
printf 'ghp%s\ngithub%s\nx@tom%shopkins.example\nsomeone%sgmail.com\n-----BEGIN OPENSSH %s KEY-----\n' '_PLANTEDcontrol0001' '_pat_PLANTED' '-' '@' 'PRIVATE' > "$T/control.md"
rg -c -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' "$T/control.md"; echo "control exit=$?"
rg -n -g '!task-creation-*' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' .context/praxis/specs/public-source-launch/tasks/psl-6-5/; echo "SWEEP_DONE exit=$?"
rm -rf "$T"
```

The control prints `5`; the sweep prints nothing with exit 1. A hit is `fail` (name file and line only).

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines, the execute gate's reference values (rule (f): the gate reads them from here, never from the generator):

verdict: <pass|iterate|fail>
e_head: <monorepo HEAD the values hold for>
rehearsal_start_commit: <hash>
rehearsal_start_tree: <hex>
rehearsal_start_files: <n>
rehearsal_files: <n>
rehearsal_tree_hash: <hex>
rehearsal_git_tree: <hex>
rehearsal_tracked: <n>
rehearsal_executables: <n>
rehearsal_added: <n>
rehearsal_removed: <n>
rehearsal_modified: <n>
rehearsal_wc_removed: <n>
rehearsal_dist_equal: <yes|no>
rehearsal_privacy: <…>
rehearsal_dangling: <…>
rehearsal_webmail: <published n; snapshot m; new k; risen r>
webmail_new_files: <the k paths, comma-separated | none>
webmail_risen_files: <the r paths with published and snapshot counts | none>
working_copy: <HEAD hash; clean yes|no>
remote_state: <as found>
reproduced: <all | differences: …>
head_before: <hash>
head_after: <hash>

Then the script audit, the run log's relevant lines verbatim, the comparison table (value, generator, evaluator, match), the change reconciliation and spot-checks, the added-path judgement, the webmail new-file and risen-count tables, the gate-plan checks, the sweep, the findings and the verdict. Note for the gate that the values hold only for `e_head`: any monorepo commit before Block D (a record commit after a `blocked` stop, a chapter correction) changes the snapshot, and the rehearsal is re-run first. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`, and do not edit any file outside this task's `handoffs/` and your scratch dir.
