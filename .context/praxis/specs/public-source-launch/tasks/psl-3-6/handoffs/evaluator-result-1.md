verdict: pass
e1_github_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
e1_wporg_zip_sha256: 5d432c84ea8082446899c3d4052cfd9ca2c88496288bd3fc721bf2b39662644c
e1_update_json_sha256: 5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950
rehearsal_files: 416
rehearsal_tree_hash: 51cb281c15dbf99969aaf74ad10a8e3738ec0f5d7c807a67b1fa78c033813aeb
rehearsal_removed: 33
rehearsal_git_tree: 9f24ec4c5ce02432878389ba5fb0c89b5209e09d
rehearsal_executables: 2
rehearsal_mirror_files: 449
rehearsal_changes: A 33, M 53, D 33
clone_start_tree: db6e91195b7ddffa0d35b686f8b866b2049d89b9; equals_1_0_0: yes
reproduced: all
head_before: 7f715d149f38580101c889a1b399f50f3c6a364c
head_after: 7f715d149f38580101c889a1b399f50f3c6a364c

# Evaluator Result: psl-3-6 (iteration 1)

status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: passed (`npm run release:free`, exit 0)
  browser: not-applicable
  overall: passed

## Phase 1: the build

Free stack was up (all containers Up). `npm run release:free` exited 0 with `OK: every rule passed` for both channels and no UNCOMMITTED warning. The packager and `[update-json]` lines match `sha256sum`.

`jq '{version, package, sha256}' build/github/update.json` gave version `1.0.1`, package `…/releases/download/1.0.1/section-editor-kit.zip`, and sha256 equal to the github ZIP.

## Phase 2: script audit (before running)

- `set -euo pipefail` and absolute `cd "$repo"`: present.
- `mktemp -d` scratch, asserted outside the repo with `realpath` before any write, `trap 'rm -rf "$scratch"' EXIT`: present.
- Every git call is `git -C "$wc"`, except the anonymous clone. `--show-toplevel` is asserted twice, before the assembler and again before `add`/`commit`.
- Local config only (no `--global`), `commit.gpgsign false`, `tag.gpgSign false`, throwaway identity `SEK rehearsal`.
- Clone uses `GIT_TERMINAL_PROMPT=0`. `rg` for push, remote set-url, tag, gh, `.ssh`, `.env` found only a comment line saying "nothing is pushed".
- Pipeline sweep `rg -n '\|\s*(head|rg -q|grep -q)'` found no hit; the one `rg -q` (line 91) reads a file inside `if`, not a pipeline. The `| wc -l`, `| sort -u | wc -l` and `| cut` forms are not early-exit readers.
- `mirror files` is NOT asserted equal to `files`. It asserts `mirror_files = files + deleted` and `deleted = removed`. This is correct and does not carry over gl-7-2's equality.
- No finding.

## Phase 2: run log (relevant lines, verbatim)

exit=0. Scratch `/tmp/tmp.lVyUpGaLwu` was gone afterward.

```
clone start (informational, as found): commit 7ce46ec948b2961eb50f57d79156a886123e16d8 tree db6e91195b7ddffa0d35b686f8b866b2049d89b9
[mirror-free] files: 416
[mirror-free] tree: 51cb281c15dbf99969aaf74ad10a8e3738ec0f5d7c807a67b1fa78c033813aeb
[mirror-free] removed: 33
status lines: 119
mirror files: 449
deleted (status ' D' lines): 33
[mirror-free] removed: 0        (run 2, same tree)
rehearsal_git_tree: 9f24ec4c5ce02432878389ba5fb0c89b5209e09d
rehearsal_tracked: 416
rehearsal_executables: 2
rehearsal_changes: A 33, M 53, D 33
rehearsal_idempotent: yes
```

Mandatory checks (rule (d)) all fired as exit-on-failure guards that did not trip: empty `status --porcelain` after the commit, no `^!!` line, tracked 416 = files 416, executables 2 = artifact's 2, `diff -rq` against the unzipped ZIP empty, idempotent second pass (`removed: 0`, equal tree, clean status).

## Comparison table

| Value | Generator | Evaluator | Match |
|---|---|---|---|
| github ZIP sha256 | 5c5346f7…1842 | 5c5346f7…1842 | yes |
| wporg ZIP sha256 | 5d432c84…644c | 5d432c84…644c | yes |
| update.json sha256 | 5628f9bf…f950 | 5628f9bf…f950 | yes |
| rehearsal_github/wporg/update_json | as above | equal to the Phase 1 build | yes |
| version | 1.0.1 | 1.0.1 | yes |
| clone_start_tree | db6e9119…89b9 | db6e9119…89b9 | yes |
| files | 416 | 416 | yes |
| tree_hash | 51cb281c…aeb | 51cb281c…aeb | yes |
| removed | 33 | 33 | yes |
| git_tree | 9f24ec4c…9d | 9f24ec4c…9d | yes |
| tracked | 416 | 416 | yes |
| executables | 2 | 2 | yes |
| mirror_files | 449 | 449 | yes |
| changes | A 33, M 53, D 33 | A 33, M 53, D 33 | yes |
| idempotent | yes | yes | yes |

## Phase 3: gate plan

- Block D chapter path: `pro/vite.config.ts:22` `outDir: path.resolve(repoRoot, 'site/web/app/plugins/section-editor-kit-pro/dist')`. Block D reads `…/dist/assets`. Agree with the generator: the path holds. The generator's Appendix A has the counts line `390 / 57 / 333` and its summary says `release:free` was re-run after the preview with unchanged sha256s; my own fresh build reproduced the same sha256s, which confirms it. I did not re-run the candidate script.
- Pathspec counts (`git log --oneline d7d0ab72..HEAD -- <pathspec>`): chapter's 14, plus `pro` 14, `pro` alone 3. Equal to the generator's. The `pro` pathspec is missing from the chapter (a correction for the run, not a blocker today).
- Values: `<LAST_RELEASE_COMMIT>` = `d7d0ab72a9363dc037a7d6e32df479e0432c6cd3` equals gl-7-2 `release_commit:` (line 7); `<MIRROR_WC>` = `/data/projects/section-editor-kit-mirror` (gl-7-2 line 11); `<GIT_USER_NAME>` = `worldofth` (line 12). Identity values (noreply email, signing key path) are read from gl-6-1 `runbook-result-1.md` keys `noreply_email:` and `signing_key_public_path:`, not copied.
- Clone start: `rehearsal_clone_start_tree` `db6e9119…` equals gl-7-2 `compare_j: git tree db6e9119…` (line 19). The public mirror is still exactly 1.0.0.
- Chapter readiness: Blocks F, I, N name `build/github/…` for the release asset and update.json. Block G names `build/wporg/…`. Block N attaches exactly `section-editor-kit.zip` and `update.json`, and the placeholder table lists `<VERSION>`, `<LAST_RELEASE_COMMIT>`, the three sha256s, `<RELEASE_COMMIT>`, `<MIRROR_WC>`, the identity placeholders, `<GIT_USER_NAME>`, `<MIRROR_COMMIT>` and `<DRAFT_*>`. Nothing found that would stop the run. The known carried Lows still stand as chapter corrections for the run: Block F `ok_lines` `rg … | wc -l` (line 278) under `pipefail`, Block N download-fallback echoes without `exit 1`, Block I Pass text on `mirror files` equality (the true figure is 449 = 416 + 33), Block B item 5 docs-site paragraph.
- `unrun_blocks: [D, F, G, I, N, O, P]` in the chapter, as the generator said.

## Phase 4: nothing else changed

`git status --porcelain` lists only this task's `handoffs/` files; docs-site and marketing-site are clean. HEAD is 7f715d14… before and after.

Secret sweep: control printed `3` (exit 0); the sweep printed nothing, `SWEEP_DONE exit=1`. No hits.

## Findings

None blocking. No iteration needed.

## Note for the gate

All values hold only while no release input changes. If the pre-gate commit (rule (e)) or a Block D/E edit changes an input byte, re-run the rehearsal (and `release:free`). A plugin-file change moves `last_updated` and so the `update.json` digest (the ZIPs hold); a `scripts/`-only edit leaves all three alone. Tier A edits and the 7 stale `TIER_A_IDENTIFIERS` entries are the maker's decision at Block D.

iteration: 1
