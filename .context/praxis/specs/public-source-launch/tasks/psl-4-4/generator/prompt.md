# Generator: psl-4-4 — Prepare and rehearse the first push of the public source snapshot to `worldofth/section-editor-kit-source`

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator preparing the spec's second irreversible public artefact: the first commit of the public source repo `worldofth/section-editor-kit-source`. You make only the **reversible** part: a single-call **rehearsal** that runs the whole publish in a throwaway scratch working copy and prints the values the maker's real run must reproduce. You create no repo, commit nothing outside scratch, and push nothing. The irreversible part runs later in the main-thread `execute` gate: the maker creates the empty repo (`operations/accounts.md` Block J2) and follows `operations/publish-source.md` Blocks A to F, whose Block E (the push) cannot be undone.

This task is built on `.context/praxis/templates/base/irreversible-operation-pipeline.yaml`. Read its header rules (a), (b), (d) and (e) before you start: they define your rehearsal fence, the runbook (the chapter, cited by its letters), the checks the rehearsal must make, and the narrow pre-gate commit. Your generator template is `.context/praxis/templates/generator/node-build-script.md`; read its "Args-array subprocess discipline", "Generated-artefact gitignore + idempotence" and "What You Do NOT Do" sections. You write no Node script (psl-4-1 and psl-4-2 built `scripts/export-source.mjs`), so the template applies to the commands you run. The worked provenance is public-source-launch psl-3-6 (`tasks/psl-3-6/handoffs/rehearse-release.sh`, its execute and verify prompts and results) and go-live gl-7-2 (`.context/praxis/specs/archive/go-live/tasks/gl-7-2/handoffs/rehearse-mirror.sh`, the first push to an empty public repo).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`; this task's folder is `.context/praxis/specs/public-source-launch/tasks/psl-4-4/`.

## Boundaries

- **Git (lesson `agent-git-discipline`, fenced rehearsal exception).** Against the monorepo and the nested repos, read-only git only (`status`, `ls-files`, `log`, `rev-parse`, `diff`). Do NOT run `git commit`, `git add`, `git stash`, `git rebase`, `git merge`, `git checkout` or `git restore` there. Write-capable git (`init`, `config`, `add`, `commit`) runs ONLY inside a `mktemp -d` directory asserted outside `/data/projects/wp-component-editor` with `realpath`, with `git -C <scratch>` on every call and `git -C <scratch>/wc rev-parse --show-toplevel` asserted equal to the scratch working copy's `realpath` before any `add` or `commit`. Delete the scratch directory afterwards. Record `git rev-parse HEAD` at your start and your end; they must be equal.
- **GitHub is read-only to you.** Anonymous reads only: `git ls-remote` of the source repo URL (it does not exist yet; record the error as found) and the release asset download the export performs. No push, no `gh`, no token.
- **Never use the maker's identity or signing key.** The rehearsal commits with a throwaway local identity and signing off; git's tree id depends on neither (lesson `rehearse-by-identity-independent-values`). Never read `~/.ssh`, the root `.env` or `site/.env` (the export script reads its values in process; you never do).
- **Files you may change:** none outside this task's `handoffs/`. If the rehearsal shows that the script or a chapter must change before the push (a defect, a stale fence, a flag the chapter names wrongly), stop and write it up as a `decision: needed` paragraph at the top of your result: the fix belongs to an inserted sibling task, not to this one. A chapter difference the run can follow (a label, a count) is a `For execute:` line, which the execute step records as a chapter correction.

## Read first

- `/data/projects/wp-component-editor/operations/README.md` (the block contract), `/data/projects/wp-component-editor/operations/publish-source.md` in full and `/data/projects/wp-component-editor/operations/accounts.md` Block J2, as psl-4-3 left them. **Blocks B and D are your interface contract**: the rehearsal runs the same commands.
- The predecessor records (lesson `handoff-runtime-read`): the newest generator-result, evaluator-result, gate result and progress session of psl-4-1, psl-4-2 and psl-4-3. Quote each Deviations section that touches the export or the chapter, and say how it changes the rehearsal. Read the open notes addressed here: `rg -n '^COORDINATION-NOTE \(open\): \[[^]]*→ psl-4-4' .context/praxis/specs/public-source-launch/progress/`.
- `scripts/export-source.mjs`'s header (the CLI, the dry run, the publish mode, every printed `key: value` line, the exit codes) and `.context/praxis/config/commands.json` → `notes["export-source"]` (read with `jq`).
- `tasks/psl-3-6/handoffs/rehearse-release.sh` (the fence shape you follow) and `irreversible-operation-pipeline.yaml` rule (d).

## Step 0: The tree is publishable

Confirm, read-only: `git diff --cached --quiet` exits 0 in the monorepo, `docs-site` and `marketing-site` (no staged bytes; the publish mode refuses otherwise), and record `git status --porcelain --untracked-files=no` as found: a working-tree change to a tracked file is expected and only warned about, because this task's `handoffs/index.yaml` is tracked (created in the task-creation commit) and work-next appends to it after each step (round 1 H10); its working-tree bytes never reach the stage, which reads the index; `git rev-parse HEAD` recorded. Run `npm run export:source -- --dry-run > <scratch>/dry.log 2>&1; echo "exit=$?"` (Bash timeout at least 1200000 ms; the `export-source` validation) and record every `key: value` line: exit 0, no warning other than the dry run's dirty-tree `WARNING: … not from a clean commit` line naming only tracked bookkeeping files (this task's `handoffs/index.yaml`), zero privacy hits per key, ignore parity all as expected, `dist_equal: yes`.

## Step 1: The rehearsal, `handoffs/rehearse-publish.sh`

One bash script, run as a single call (`bash .context/praxis/specs/public-source-launch/tasks/psl-4-4/handoffs/rehearse-publish.sh > <scratch>/rehearse.log 2>&1; echo "exit=$?"`), that performs `publish-source.md` Blocks C and D the way the real first run will, in scratch. Write it in the chapter's block contract: `set -euo pipefail`, an absolute `cd /data/projects/wp-component-editor`, hard stops as `if …; then echo "…"; exit 1; fi` (never `a && b` or a bare `! cmd`), no pipeline ending in an early-exit reader (write output to a file, then read it; shell hazard 12, lesson `pipefail-early-exit-reader`), and a `trap` that deletes the scratch directory on exit.

It must:

1. Create `scratch="$(mktemp -d)"` and stop unless `realpath "$scratch"` is outside `/data/projects/wp-component-editor`.
2. Record the remote's state as found: `GIT_TERMINAL_PROMPT=0 git ls-remote https://github.com/worldofth/section-editor-kit-source.git > "$scratch/ls-remote.txt" 2>&1` with its exit captured (expected before Block J2: the repo does not exist; after J2 and before Block E: empty). Print `rehearsal_remote_state:` as found; never assert a predicted value (lesson `live-checks-read-served-bytes`, future-state rule).
3. The first-run working copy, as Block C's first-run branch: `git init -q -b main "$scratch/wc"`; LOCAL config only: `user.name "SEK export rehearsal"`, `user.email "rehearsal@example.invalid"`, `commit.gpgsign false`. Never `--global`. Assert `git -C "$scratch/wc" rev-parse --show-toplevel` equals `realpath "$scratch/wc"`. Print `rehearsal_target_branch: first-run (git init -b main)` (rule (d): record which target-setup branch ran).
4. Block D's export: `npm run export:source -- "$scratch/wc"` (the publish mode; it re-runs every gate and syncs), capturing its output to a file. Record every `key: value` line; require `wc_tree` equal to `tree`.
5. Block D's checks, copied from the chapter: `git -C "$scratch/wc" add -A`; `status --porcelain --ignored` (to a file) holds no `!!` line; `ls-files | wc -l` equals the export's `tracked`; the `100755` count in `ls-files -s` equals its `executables`; commit (`-q -m "Snapshot (rehearsal)"`); `status --porcelain` empty.
6. Idempotence: run the publish mode a second time into the committed working copy; `wc_removed: 0`, `wc_tree` unchanged, `status --porcelain` empty.
7. Absence and presence checks over the committed working copy (each output to a file, then counted): none of `pro/`, `operations/`, `.context/jobs/`, `.frameworks/jobs/`, `.claude/skills/jobs/`, `plans/jobs/`, `site/web/app/plugins/section-editor-kit-pro/`, `docker/premium-site/`, `scripts/export-source.mjs`, `release-source/`, any `.env` (other than tracked `*.example` files, named); `README.md`, `LICENSE`, `THIRD-PARTY.md`, `docs-site/package.json`, `marketing-site/package.json` present.
8. Print these lines last, one each, exactly in this form (the evaluator and the execute gate grep them):

```
rehearsal_head: <monorepo HEAD the rehearsal exported>
rehearsal_files: <n>
rehearsal_tree_hash: <hex>
rehearsal_git_tree: <git -C wc rev-parse HEAD^{tree}>
rehearsal_tracked: <n>
rehearsal_executables: <n>
rehearsal_dist_equal: yes
rehearsal_privacy: <key: hits, …>
rehearsal_ignore_parity: <probes n; all as expected>
rehearsal_dangling: <targets n; refs n>
rehearsal_target_branch: first-run (git init -b main)
rehearsal_remote_state: <as found>
rehearsal_idempotent: yes
```

Every value is identity-independent (rule (a)): tree ids, content hashes and counts, never a commit id. `rehearsal_head` is a monorepo commit id and is printed only to say which input state the values hold for: the snapshot includes this spec's tracked records, so **any** monorepo commit after the rehearsal (a record commit on a `blocked` stop, a Block correction) changes the snapshot's tree, and the rehearsal is re-run before the push (rule (a)). Say so in the script's header.

Run it once yourself after Step 0 and record its full output. The rehearsal needs no repo on GitHub (it never pushes), so it is valid before Block J2 runs.

Rule (d)'s checks, mapped: tracked-set and ignore parity (step 5 and the export's own ignore-parity gate, whose probe list compares rules, not tracked sets); the scratch-clean assertion (step 5); two-artefact content parity does not apply (one artefact: the repo tree; no release asset is published), say so; the repeat-release checks do not apply to a first push to a new, empty repo, say so (they apply to the closure re-export, psl-6-5).

## Step 2: The plan for the gate

Write, in your result, the facts the execute step needs, each from its record (never retyped from memory): `<SOURCE_WC>` (the maker chooses; suggest a sibling of the mirror's working copy, for example `/data/projects/section-editor-kit-source`, and say it must be outside the monorepo); `<NOREPLY_EMAIL>`, `<SIGNING_KEY_PUBLIC_PATH>` by reference to `.context/praxis/specs/archive/go-live/tasks/gl-6-1/handoffs/runbook-result-1.md` (`noreply_email:`, `signing_key_public_path:`) and `<GIT_USER_NAME>` to `.context/praxis/specs/archive/go-live/tasks/gl-7-2/handoffs/execute-result-1.md` (`git_user_name:`) (name the file and key, do not copy the values); the order (accounts.md J2's web steps 1 to 4 and its Pass, then `publish-source.md` A to F, then J2's After-first-push step); which steps are irreversible (`publish-source.md` Block E, the push; the repo's creation in J2 makes an empty public repo, which is deletable but visible); and every `For execute:` line.

## Lessons to apply

The task's `lessons` array is `[rehearse-by-identity-independent-values, agent-git-discipline, live-checks-read-served-bytes, maker-run-fences-keep-their-guards, flip-avl-row-at-validating-phase-not-closure, pipefail-early-exit-reader, runbook-corrections-follow-the-record]`. Read each detail file. In this task: every rehearsal value is a content hash, tree id or count, and the rehearsal is valid only for `rehearsal_head`; write-capable git only inside the asserted scratch working copy; GitHub state is recorded as found; the script sends growing output to a file before reading it. The execute gate, the verifier and the documentation step apply the rest (fences handed over as one `bash <file>` line; A5 flipped at documentation; chapter corrections applied from the record).

## Validations

The task's `validations` array is `[export-source]`: Step 0's dry run, exit 0. Finish with `git status --porcelain` (only this task's `handoffs/`), `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain` (both empty), and `git rev-parse HEAD` (equal to your start).

## Output

Write `handoffs/generator-result-<n>.md` with the Write tool, following `.context/praxis/templates/handoff/generator-result.md`. Open it with these bare header lines (no fence):

dry_run_exit: <n>
rehearsal_head: <hash>
rehearsal_files: <n>
rehearsal_tree_hash: <hex>
rehearsal_git_tree: <hex>
rehearsal_tracked: <n>
rehearsal_executables: <n>
rehearsal_dist_equal: <yes|no>
rehearsal_privacy: <…>
rehearsal_ignore_parity: <…>
rehearsal_dangling: <…>
rehearsal_target_branch: <…>
rehearsal_remote_state: <…>
rehearsal_idempotent: <yes|no>
head_start: <hash>
head_end: <hash>

Then: predecessor Deviations quoted with their effect; Step 0's output; the rehearsal script's path and its full output; the rule (d) mapping; the Step 2 plan; `For execute:` lines; `For psl-4-review:` lines; a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`), or "None."; and `next_step: evaluator`.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
