# Generator: psl-3-6 — Prepare and rehearse the free 1.0.1 release on the mirror (two assets: section-editor-kit.zip and update.json)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator preparing the second public release of the free plugin, Section Editor Kit 1.0.1, to the public GitHub repo `worldofth/section-editor-kit`. You make only the **reversible** part: a single-call **rehearsal** that performs the whole mirror operation in a throwaway scratch directory and prints the values the maker's real run must reproduce, plus a read-only preview of the one block whose outcome needs a maker decision (Block D's Tier A candidates). You push nothing, tag nothing, upload nothing and publish nothing. The irreversible part (the push of `main`, the push of the tag, the published immutable release with two assets) runs later in the main-thread `execute` gate, by the maker, following `operations/release-free.md` Blocks A to P.

This task is built on `.context/praxis/templates/base/irreversible-operation-pipeline.yaml`. Read its header rules (a), (b), (d) and (e) before you start: they define your rehearsal fence, the runbook (the chapter, cited by its letters), the checks the rehearsal must make, and the narrow pre-gate commit. Your generator template is `.context/praxis/templates/generator/node-build-script.md`; read its "Args-array subprocess discipline", "Generated-artefact gitignore + idempotence" and "What You Do NOT Do" sections. You write no Node script in this task (the assembler, `scripts/assemble-release-mirror.mjs`, and `update.json`'s generator exist), so most of the template applies to the scripts you run, not to code you write. The worked provenance is go-live gl-7-2: `.context/praxis/specs/archive/go-live/tasks/gl-7-2/handoffs/rehearse-mirror.sh` (the fence and assertions), its generator prompt and its execute and verify results.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`; this task's folder is `.context/praxis/specs/public-source-launch/tasks/psl-3-6/`.

## Boundaries

- **Git (lesson `agent-git-discipline`, fenced rehearsal exception).** Against the monorepo and the nested repos, read-only git only (`status`, `ls-files`, `log`, `rev-parse`, `diff`). Do NOT run `git commit`, `git add`, `git stash`, `git rebase`, `git merge`, `git checkout` or `git restore` there. Write-capable git (`clone`, `config`, `add`, `commit`) is allowed ONLY inside a `mktemp -d` directory asserted outside `/data/projects/wp-component-editor` with `realpath`, with `git -C <scratch>` on every call and `git -C <scratch>/mirror rev-parse --show-toplevel` asserted equal to the scratch mirror path before any `add` or `commit`. Delete the scratch directory afterwards. Record `git rev-parse HEAD` at your start and your end; they must be equal.
- **GitHub is read-only to you.** A `git clone` of the public mirror over HTTPS into scratch is allowed (anonymous, `GIT_TERMINAL_PROMPT=0`); the unauthenticated releases API is allowed for reads (it allows 60 requests an hour; stay under ten). No push, no `gh`, no token, no remote pointing at GitHub from the maker's working copy. Never touch `<MIRROR_WC>` (`/data/projects/section-editor-kit-mirror`, the maker's copy, gl-7-2 execute-result `mirror_wc:`).
- **Never use the maker's identity or signing key.** The rehearsal commits with a throwaway local identity and signing off; git's tree id does not depend on either (lesson `rehearse-by-identity-independent-values`). Never read `~/.ssh` or the root `.env`.
- **Files you may change:** none outside this task's `handoffs/`. If the rehearsal shows that a script or a chapter must change before the release (a defect, a stale fence), stop and write it up as a `decision: needed` paragraph at the top of your result: the fix belongs to an inserted sibling task, not to this one (`base/human-gate-pipeline.yaml` rule (e) applies the same way here). A chapter difference that a run can follow (a label, a count) is a `For execute:` line, which the execute step records as a chapter correction.

## Read first

- `operations/README.md` (the block contract) and `operations/release-free.md` in full **as psl-3-4 left it**: the frontmatter (`unrun_blocks` now lists the blocks psl-3-4 changed), the placeholder table (the `github` ZIP sha256 is `<RELEASE_SHA256>`; the `wporg` ZIP and `update.json` have their own placeholders), Blocks D, F, H, I, J, N and P. **Blocks F, I and N are your interface contract**: the rehearsal runs the same commands.
- The predecessor records (lesson `handoff-runtime-read`): the newest generator-result, evaluator-result and progress session of psl-3-1, psl-3-2, psl-3-3, psl-3-4, psl-3-4a and psl-3-5. Quote each Deviations section that touches the release (the channel paths, `update.json`, the version, the chapter) and say how it changes the rehearsal. Read the open notes addressed here: `rg -n '^COORDINATION-NOTE \(open\): \[[^]]*→ psl-3-6' .context/praxis/specs/public-source-launch/progress/`.
- The 1.0.0 run, for the values that carry over: `.context/praxis/specs/archive/go-live/tasks/gl-7-2/handoffs/execute-result-1.md` header lines (`release_commit: d7d0ab72…`, which is `<LAST_RELEASE_COMMIT>` for 1.0.1; `mirror_wc:`; `git_user_name:`; `tier_a:`; `i_assembler:`; `compare_j:`) and its `## Chapter corrections`.
- `scripts/assemble-release-mirror.mjs` header (its printed lines: `[mirror-free] artifact zip sha256`, `files`, `tree`, `removed`; it reads `build/github/` since psl-3-1) and `scripts/build-update-json.mjs` header (its `[update-json]` lines).

## Step 0: the release build

Bring the free stack up (`make up SITE=free`) and confirm the tree is release-ready the way Blocks A and F do: `git status --porcelain --untracked-files=all -- site/web/app/plugins/section-editor-kit` is empty, and so is the status over Block F's `inputs` list (copy the list from the chapter). Then `npm run release:free` (never alongside another build or check). Record, from its output, the `github` ZIP sha256, the `wporg` ZIP sha256 and the `update.json` sha256, and confirm each with `sha256sum`. Record `jq '{version, package, sha256, last_updated}' build/github/update.json`: `version` is `1.0.1`, `package` names tag `1.0.1`, `sha256` equals the `github` ZIP's.

## Step 1: Block D preview (read-only; the maker decides at the gate)

Block D asks whether Pro gained anything since `<LAST_RELEASE_COMMIT>`. Run its step 1 log with `d7d0ab72a9363dc037a7d6e32df479e0432c6cd3`; record its line count, not its content. Its pathspec (`src build-profiles vite-plugins site/web/app/plugins/section-editor-kit-pro`) predates psl-1-5, which moved Pro's editor code to `pro/src/`, so a later release with only `pro/` changes would read "no Pro change" and skip the Tier A refresh. Record three counts: the chapter's pathspec (11 commits at task creation), the same pathspec plus `pro` (also 11: every `pro` commit since d7d0ab72 touched the old pathspec too) and `-- pro` alone (3, the commits a `pro`-only release would miss), and write a `For execute:` line asking the run to record the missing `pro` pathspec as a chapter correction to Block D step 1. Then run steps 2 and 3's script exactly as the chapter has it (it rebuilds both plugin `dist/` folders, gitignored; run `npm run release:free` again afterwards, because the free `dist/` is a release input, and confirm the three sha256s are unchanged). Check first that the chapter's paths still hold after the split: the script reads `site/web/app/plugins/section-editor-kit-pro/dist/assets`; confirm that directory is what `npm run build:premium` writes now (read `pro/vite.config.ts`'s `outDir`). If it is not, that is a chapter fault: record it as a `For execute:` line and run the script against the real Pro output path so the preview still means something.

Record the counts line, the "not Pro-only" entries, and the full new-candidate list in a collapsible appendix of your result. Then, as a reading aid for the maker (not a decision), mark each candidate by Block D step 3's keep/drop rules, with a one-phrase reason. **You do not edit `TIER_A_IDENTIFIERS`.** If the maker keeps any name at the gate, the execute step edits the list, Block E commits it, and Block F re-runs (the checker is not shipped, so the ZIP sha256s are expected to hold; the rehearsal values are re-compared then anyway).

## Step 2: the rehearsal, `handoffs/rehearse-release.sh`

One bash script, run as a single call (`bash .context/praxis/specs/public-source-launch/tasks/psl-3-6/handoffs/rehearse-release.sh`), that performs Blocks H to J and Block N's asset preparation the way the real run will, in scratch. It assumes Step 0's `npm run release:free` just ran green (it does not run it; the evaluator re-runs both). Write it in the chapter's block contract: `set -euo pipefail`, an absolute `cd /data/projects/wp-component-editor`, hard stops as `if …; then echo "…"; exit 1; fi` (never `a && b` or a bare `! cmd`), no pipeline ending in an early-exit reader (write output to a file, then read it; shell hazard 12, lesson `pipefail-early-exit-reader`), and a `trap` that deletes the scratch directory on exit.

It must:

1. Create `scratch="$(mktemp -d)"` and stop unless `realpath "$scratch"` is outside `/data/projects/wp-component-editor`.
2. Clone the public mirror read-only: `GIT_TERMINAL_PROMPT=0 git clone -q https://github.com/worldofth/section-editor-kit.git "$scratch/mirror"`. Record the clone's `HEAD` commit and `HEAD^{tree}` as found (at task creation they were 1.0.0's: `mirror_commit 7ce46ec9…`, git tree `db6e9119…` per gl-7-2's record); the tree is printed as the fixed line `rehearsal_clone_start_tree:` in step 10. Set LOCAL config only: `user.name "SEK rehearsal"`, `user.email "rehearsal@example.invalid"`, `commit.gpgsign false`, `tag.gpgSign false`. Never `--global`.
3. Assert `git -C "$scratch/mirror" rev-parse --show-toplevel` equals `realpath "$scratch/mirror"`.
4. Run the assembler as Block I does: `npm run mirror:free -- "$scratch/mirror"`, capturing its output to a file. Record its `files:`, `tree:` and `removed:` lines (a non-zero `removed:` is expected: 1.0.0's content-hashed `dist/` files are replaced).
5. Run Block I's own checks against the scratch copy, copied from the chapter (after psl-3-4's edits: `build/github/…` paths): `section-editor-kit.php` at the root; the three `.github/` files `cmp`-equal to `release-mirror/.github/` (psl-3-3 rewrote `README.md`'s § Updates, so it differs from 1.0.0's: expected); **two-artefact content parity** (rule (d)): `diff -rq -x .git -x .github "$tmp/zip/section-editor-kit" "$scratch/mirror"` against the unzipped `build/github/section-editor-kit.zip`, empty; and Block I's `mirror files:` count, taken at the same point Block I takes it (after the assembler, before any `add`), with Block I's exact command. **Do not assert `mirror files:` equals `files:`.** gl-7-2's `rehearse-mirror.sh` did, which is true only on a first release. On a later release, `git ls-files --cached` still lists the 1.0.0 files the assembler deleted until they are staged, so `mirror files:` = `files:` + those deleted paths (Block I's own Pass says the equality holds "on a clean first release"). Record both numbers and the deleted count from `git -C "$scratch/mirror" status --porcelain` (lines starting ` D`), written to a file under `$scratch/`, never inside `$scratch/mirror` (a file there would itself be counted by `--others`), and check `mirror files: = files: + deleted` and `deleted = removed:` (the assembler's own count of pruned files; on the clean clone they are the same set). The premise was probed at task creation (round 2) in a scratch repo: before staging, `git ls-files --others --modified --cached --exclude-standard` still lists a worktree-deleted tracked file.
6. Re-assert the top level, then `git -C "$scratch/mirror" add -A` and `git -C "$scratch/mirror" commit -q -m "Release 1.0.1 (rehearsal)"`.
7. The mandatory checks (rule (d)): `git -C … status --porcelain` empty; `git -C … status --porcelain --ignored` (to a file) holds no `!!` line; `git -C … ls-files | wc -l` equals the assembler's `files:`; the `100755` count in `git -C … ls-files -s` equals `find build/github/section-editor-kit -type f -perm -u+x | wc -l`; the diff of the clone's previous commit to the new one, by name (`git -C … diff --name-status HEAD~1 HEAD` to a file), summarised as counts of A, M and D lines.
8. Idempotence: run the assembler a second time on the committed copy; `removed:` is `0`, `tree:` equals the first run's, and the status stays empty.
9. The release assets as Block N will attach them: `build/github/section-editor-kit.zip` and `build/github/update.json`; print each one's sha256 and exact file name, and assert `update.json`'s `sha256` field equals the ZIP's and its `version` equals the main file's `Version:` inside the ZIP (`unzip -p … section-editor-kit/section-editor-kit.php`, to a file, then `sed`).
10. Print these lines last, one each, exactly in this form (the evaluator and the execute gate grep them):

```
rehearsal_github_zip_sha256: <hex>
rehearsal_wporg_zip_sha256: <hex>
rehearsal_update_json_sha256: <hex>
rehearsal_version: 1.0.1
rehearsal_clone_start_tree: <hex>
rehearsal_files: <n>
rehearsal_tree_hash: <hex>
rehearsal_removed: <n>
rehearsal_git_tree: <git rev-parse HEAD^{tree}>
rehearsal_tracked: <n>
rehearsal_executables: <n>
rehearsal_mirror_files: <Block I's count>
rehearsal_changes: <A n, M n, D n>
rehearsal_idempotent: yes
```

Every value is identity-independent (rule (a)): tree ids, content hashes, sha256s and counts, never a commit or tag id. Run it once yourself after Step 0 (and after Step 1's rebuild) and record its full output.

## Step 3: the plan for the gate

Write, in your result, the facts the execute step needs, each from its record (never retyped from memory): `<VERSION>` `1.0.1`; `<LAST_RELEASE_COMMIT>` `d7d0ab72a9363dc037a7d6e32df479e0432c6cd3` (gl-7-2 execute-result `release_commit:`); `<MIRROR_WC>` (gl-7-2 `mirror_wc:`); `<GIT_USER_NAME>` (gl-7-2 `git_user_name:`); the noreply address and signing-key path by reference to `.context/praxis/specs/archive/go-live/tasks/gl-6-1/handoffs/runbook-result-1.md` (`noreply_email:`, `signing_key_public_path:`; name the file and keys, do not copy the values); which blocks are expected to be no-ops (B and C: psl-3-5 already moved the version and regenerated the `.pot` files, so Block B's check passes and Block C's diff is empty; E: "nothing to commit" unless Block D adds names); which blocks are irreversible (K, M, O); and every `For execute:` line from Steps 1 and 2.

## Lessons to apply

The task's `lessons` array is `[rehearse-by-identity-independent-values, agent-git-discipline, live-checks-read-served-bytes, server-process-discovery-is-port-keyed, maker-run-fences-keep-their-guards, flip-avl-row-at-validating-phase-not-closure, pipefail-early-exit-reader]`. Read each detail file. In this task: every rehearsal value is a content hash, tree id or count; write-capable git only inside the asserted scratch clone; GitHub state (the clone's start tree) is recorded as found; the rehearsal script and every fence you write send growing output to a file before reading it. The verifier, the execute gate and the documentation step apply the rest.

## Validations

The task's `validations` array is `[release-free]`: Step 0's `npm run release:free`, exit 0, both channels `OK: every rule passed`. Finish with `git status --porcelain` (only this task's `handoffs/`), `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain` (both empty), and `git rev-parse HEAD` (equal to your start).

## Output

Write `handoffs/generator-result-<n>.md` with the Write tool, following `.context/praxis/templates/handoff/generator-result.md`. Open it with these bare header lines (no fence):

github_zip_sha256: <hex>
wporg_zip_sha256: <hex>
update_json_sha256: <hex>
rehearsal_github_zip_sha256: <hex>
rehearsal_wporg_zip_sha256: <hex>
rehearsal_update_json_sha256: <hex>
rehearsal_version: 1.0.1
rehearsal_clone_start_tree: <hex>
rehearsal_files: <n>
rehearsal_tree_hash: <hex>
rehearsal_removed: <n>
rehearsal_git_tree: <hex>
rehearsal_tracked: <n>
rehearsal_executables: <n>
rehearsal_mirror_files: <n>
rehearsal_changes: <A n, M n, D n>
rehearsal_idempotent: <yes|no>
tier_a_preview: <counts line>
head_start: <hash>
head_end: <hash>

Then: predecessor Deviations quoted with their effect; Step 0's output; the Block D preview (counts, the chapter-path check, the marked candidate list in an appendix); the rehearsal script's path and its full output (every run); the Step 3 plan; `For execute:` lines; `For psl-3-review:` lines; a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`), or "None."; and `next_step: evaluator`.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
