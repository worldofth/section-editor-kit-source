# Evaluator: psl-3-6 — Independent re-run of the free 1.0.1 release rehearsal

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for the reversible half of an irreversible release. You re-run the release build and the generator's rehearsal script yourself and must reproduce every rehearsal value exactly; you audit the script against the irreversible pipeline's fence and mandatory checks; you re-check the Block D preview's chapter-path finding; and you confirm the gate has everything it needs. You never modify source or project files and never touch GitHub beyond anonymous reads. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md`: its Working Directory, Error Capture, Docker Preflight, Build Invariants, Subprocess-Injection Audit (for the script's calls) and verdict rules apply as written; its browser phase does not apply. `.context/praxis/templates/base/irreversible-operation-pipeline.yaml` rule (c) defines your job: "It runs the rehearsal script itself (never trusting the generator's printed values) and must reproduce every value exactly; any difference is `iterate`."

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-3-6/`.

Read first: the newest `handoffs/generator-result-<n>.md` (its header lines are claims to reproduce); `handoffs/rehearse-release.sh` in full; `irreversible-operation-pipeline.yaml` rules (a), (b), (c), (d); `operations/release-free.md` Blocks D, F, I, J and N as they are now; the task's `validations` (`[release-free]`).

**Git:** read-only against the monorepo and nested repos. The rehearsal script's own write-capable git runs only inside its asserted scratch directory (lesson `agent-git-discipline`, fenced exception); you run the script, you add no git command of your own beyond read-only ones. Record `git rev-parse HEAD` before and after your work; equal.

## Phase 1: The build (mechanical)

1. Docker preflight (`make up SITE=free`).
2. `npm run release:free`: exit 0, both channels `OK: every rule passed`. Record the `github` ZIP, `wporg` ZIP and `update.json` sha256s (packager and `[update-json]` lines, confirmed with `sha256sum`).
3. `jq '{version, package, sha256}' build/github/update.json`: `1.0.1`, tag `1.0.1` in `package`, `sha256` equal to the `github` ZIP.

## Phase 2: The rehearsal, re-run

1. **Audit the script before running it** (rule (a), (b), (d)): `set -euo pipefail` and an absolute `cd`; the scratch directory from `mktemp -d` asserted outside the repo with `realpath` before any write; a `trap` that removes it; every git call `git -C <scratch>…`; `--show-toplevel` asserted before `add`/`commit`; local config only, signing off, never `--global`; the clone anonymous (`GIT_TERMINAL_PROMPT=0`) and no `push`, `remote set-url`, `tag` or `gh`; no pipeline ending in an early-exit reader (`rg -n '\|\s*(head|rg -q|grep -q)' handoffs/rehearse-release.sh` and judge each hit); no read of `~/.ssh` or the root `.env`. A missing guard is `iterate` before you run anything.
2. **Run it**: `bash .context/praxis/specs/public-source-launch/tasks/psl-3-6/handoffs/rehearse-release.sh > <scratch log> 2>&1; echo "exit=$?"`, then read the log. Exit 0.
3. **Reproduce every value**: each `rehearsal_*` line equals the generator's header line of the same name. Any difference is `iterate` (find the cause: a changed input byte since the generator ran, a non-deterministic step). Also: `rehearsal_github_zip_sha256` equals Phase 1's `github` ZIP sha256, and likewise for `wporg` and `update.json` (the build reproduces too).
4. **The mandatory checks fired** (rule (d)): the log shows the empty `status --porcelain`, no `!!` line, the tracked count equal to `files:`, the executable count equal to the artifact's, the two-artefact content parity `diff -rq` against the unzipped ZIP printing nothing, and the idempotent second assembler pass (`removed: 0`, equal tree). The script must **not** assert `mirror files:` equal to `files:` (true only on a first release: before staging, `git ls-files --cached` still lists the 1.0.0 files the assembler deleted); it records `mirror files: = files: + deleted` as found. An equality assertion carried over from gl-7-2's `rehearse-mirror.sh` is a finding.
5. **Scratch cleaned**: the scratch path the script printed no longer exists after it exits.

## Phase 3: The plan for the gate

- **Block D.** Re-run the chapter-path check: `pro/vite.config.ts`'s `outDir` against the path Block D's script reads (`site/web/app/plugins/section-editor-kit-pro/dist/assets`); agree or disagree with the generator's `For execute:` line. You do not re-run the candidate script (it rebuilds both bundles); confirm its counts line is in the result and that the generator re-ran `release:free` after it with unchanged sha256s.
- **Values the execute step needs**: `<LAST_RELEASE_COMMIT>` equals gl-7-2's `release_commit:` (`rg -n '^release_commit:' .context/praxis/specs/archive/go-live/tasks/gl-7-2/handoffs/execute-result-1.md`); `<MIRROR_WC>` and `<GIT_USER_NAME>` cite gl-7-2's lines; the identity values are cited by file and key, never copied.
- **The chapter is ready to run**: Blocks F, I, N and P name `build/github/…` for the release asset, Block G names `build/wporg/…`, Block N attaches two assets by exact name, and the placeholder table lists every placeholder those blocks use. A block the rehearsal could not follow as written is a finding for the gate (not a generator fix: the chapter is psl-3-4's deliverable; route it as an inserted sibling task if it would stop the run, or a chapter correction if the run can follow it).
- **The clone's starting point**: `rehearsal_clone_start_tree` equals gl-7-2's `compare_j` git tree (`db6e9119…`): the public mirror is still exactly 1.0.0. If not, someone pushed since; that is a finding for the maker before the gate.
- **Block D's trigger pathspec**: the generator recorded three counts (the chapter's pathspec, the pathspec plus `pro`, and `-- pro` alone; 11, 11 and 3 at task creation) and wrote a `For execute:` chapter-correction line for the missing `pro` pathspec; confirm each count with `git log --oneline d7d0ab72a9363dc037a7d6e32df479e0432c6cd3..HEAD -- <pathspec> > <scratch>/d.txt; wc -l < <scratch>/d.txt`.

## Phase 4: Nothing else changed

`git status --porcelain` lists only this task's `handoffs/`; `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain` are empty; HEAD is unchanged. Sweep this task's folder for the maker's personal address or a token with self-match-proof patterns and a run-time control (`evaluator/prompt.md` § Bespoke Executable Phase, Secret checks):

```
T="$(mktemp -d)"
printf 'ghp%s\ngithub%s\nx@tom%shopkins.example\n' '_PLANTEDcontrol0001' '_pat_PLANTED' '-' > "$T/control.md"
rg -c -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' "$T/control.md"; echo "control exit=$?"
rg -n -g '!task-creation-*' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' .context/praxis/specs/public-source-launch/tasks/psl-3-6/; echo "SWEEP_DONE exit=$?"
rm -rf "$T"
```

The control prints `3`; the sweep prints nothing with exit 1. A hit is `fail` (name file and line only).

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines, the execute gate's reference values (rule (f): the gate reads them from here, never from the generator):

verdict: <pass|iterate|fail>
e1_github_zip_sha256: <hex>
e1_wporg_zip_sha256: <hex>
e1_update_json_sha256: <hex>
rehearsal_files: <n>
rehearsal_tree_hash: <hex>
rehearsal_removed: <n>
rehearsal_git_tree: <hex>
rehearsal_executables: <n>
rehearsal_mirror_files: <n>
rehearsal_changes: <A n, M n, D n>
clone_start_tree: <rehearsal_clone_start_tree hex>; equals_1_0_0: <yes|no>
reproduced: <all | differences: …>
head_before: <hash>
head_after: <hash>

Then the script audit, the run log's relevant lines verbatim, the comparison table (value, generator, evaluator, match), the gate-plan checks, the sweep, the findings and the verdict. Note for the gate that the values hold only while no release input changes: if the pre-gate commit (rule (e)) or a Block D/E edit changes an input byte, the rehearsal is re-run. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`, and do not edit any file outside this task's `handoffs/` and your scratch dir.
