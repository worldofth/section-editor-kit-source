verdict: pass
e_head: 4b7104c3c34b0ca3475f4ae7875faa220d3c9c4c
rehearsal_files: 18442
rehearsal_tree_hash: a000d94b01a7b99d9b38b94efd067f16b01d22db3bc5cf80b264a7db6e11112b
rehearsal_git_tree: a1efd7630436733c7617ae040e092fc11f6536bd
rehearsal_tracked: 18442
rehearsal_executables: 10
rehearsal_dist_equal: yes
rehearsal_privacy: EXPORT_PRIVACY_VALUES#1=0, FREEMIUS_PRO_SECRET_KEY=0, AUTH_KEY=0, SECURE_AUTH_KEY=0, LOGGED_IN_KEY=0, NONCE_KEY=0, AUTH_SALT=0, SECURE_AUTH_SALT=0, LOGGED_IN_SALT=0, NONCE_SALT=0
rehearsal_dangling: targets 37; refs 1989
remote_state: ls-remote exit 128; fatal: could not read Username for 'https://github.com': terminal prompts disabled
reproduced: all
head_before: 4b7104c3c34b0ca3475f4ae7875faa220d3c9c4c
head_after: 4b7104c3c34b0ca3475f4ae7875faa220d3c9c4c

# Evaluator result: psl-4-4, iteration 1

Gate note: these values hold only for `e_head`. Any monorepo commit before Block E (the pre-gate commit of rule (e), a record commit after a `blocked` stop, a chapter correction) changes the snapshot, because the snapshot includes this spec's tracked records. Re-run `rehearse-publish.sh` after the pre-gate commit and compare the real Block B values with that re-run, not with these.

## Script audit (rules (a), (b), (d))

All guards present in `handoffs/rehearse-publish.sh`:
- `set -euo pipefail` (line 28), absolute `cd` (30).
- `mktemp -d` scratch, `trap 'rm -rf' EXIT`, `realpath` case refusing the monorepo, all before any write (32 to 37).
- Every write-capable git is `git -C "$wc"` (or `git init -q -b main "$wc"`); `--show-toplevel` asserted before `add` (line 75, scratch top level) and again before `commit` (125).
- Local config only (`user.name`, `user.email`, `commit.gpgsign false`); no `--global`; no `push`, `remote add`, `gh`, token.
- `ls-remote` anonymous (`GIT_TERMINAL_PROMPT=0`), result recorded, never asserted.
- `rg -n '\|\s*(head|rg -q|grep -q)'` over the script: no hit (exit 1). The one `head -n 20` (line 114) reads a file.
- No read of `~/.ssh` or any `.env`; the only `.env` mentions are path-name checks over the tracked list and a `find` for names.

## Phase 1: dry run

`npm run export:source -- --dry-run`: exit 0. The only WARNING is the dirty-tree line naming only `.context/praxis/specs/public-source-launch/tasks/psl-4-4/handoffs/index.yaml`. Key lines: `files: 18442`; `tree: a000d94b…112b`; `included: 18439`; `excluded: 3097`; `unclassified: 0`; `dangling_targets: 37`; `dangling_refs: 1989`; `privacy:` ten sources all `=0`; `git_tree: a1efd763…6536bd`; `tracked: 18442`; `executables: 10`; `ignore_parity: probes 26; all as expected`; `npm_ci: exit 0`; `build_free: exit 0`; `reference_zip_sha256: 5c5346f7…1842; equals manifest: yes`; `dist_files: 36`; `dist_reference_files: 36`; `dist_equal: yes`.

## Phase 2: rehearsal run

Exit 0. Relevant log lines (scratch `/tmp/tmp.aW0pzGzts7`): `publish 1 exit: 0`; `wc_removed: 0`, `wc_written: 18442`, `wc_tree: a000d94b…112b`; `tracked files: 18442`; `executables: 10`; `wc git tree: a1efd763…6536bd`; `publish 2 exit: 0`; `wc_removed: 0`, `wc_written: 0`, equal `wc_tree`; absence list all `0` (ten patterns); only `.env`-named tracked path is `site/.env.example`; presence of README.md, LICENSE, THIRD-PARTY.md, docs-site/package.json, marketing-site/package.json. No `!!` line. Scratch directory no longer exists afterwards.

Rule (d): tracked count equals `files`, executable count equals the export's, scratch-clean empty status after the commit and after publish 2, idempotent second publish, absence and presence all fired. I agree with the generator's mapping: two-artefact parity does not apply (one artefact, the repo tree, no release asset) and the repeat-release checks do not apply (first push to a new empty repo; they belong to psl-6-5).

## Comparison

| Value | Generator | Evaluator | Match |
|---|---|---|---|
| rehearsal_head | 4b7104c3… | 4b7104c3… | yes |
| rehearsal_files | 18442 | 18442 | yes |
| rehearsal_tree_hash | a000d94b…112b | a000d94b…112b | yes |
| rehearsal_git_tree | a1efd763…6536bd | a1efd763…6536bd | yes |
| rehearsal_tracked | 18442 | 18442 | yes |
| rehearsal_executables | 10 | 10 | yes |
| rehearsal_dist_equal | yes | yes | yes |
| rehearsal_privacy | all ten `=0` | all ten `=0` | yes |
| rehearsal_ignore_parity | 26; all as expected | same | yes |
| rehearsal_dangling | 37; 1989 | 37; 1989 | yes |
| rehearsal_target_branch | first-run | first-run | yes |
| rehearsal_idempotent | yes | yes | yes |
| rehearsal_remote_state | ls-remote exit 128; could not read Username | same | yes (as found both times) |
| rehearsal files/tree/tracked vs dry run | n/a | 18442 / a000d94b… / 18442 equal | yes |
| rehearsal_git_tree vs dry git_tree | n/a | equal | yes |

## Phase 3: plan for the gate

- Chapter: `publish-source.md` CLI forms (`--dry-run`, `<path>` publish mode) and printed keys (`files`, `tree`, `git_tree`, `tracked`, `executables`, `unclassified`, `dangling_*`, `privacy`, `ignore_parity`, `npm_ci`, `build_free`, `reference_zip_sha256`, `dist_*`, `wc_removed`, `wc_written`, `wc_tree`) all exist in `scripts/export-source.mjs` (parseArgs line 2019 onward; wc_* at lines 1980 to 1982), and `--privacy-scan <dir>` for Block F exists. The placeholder table lists all ten placeholders the chapter uses (`SOURCE_WC`, `NOREPLY_EMAIL`, `SIGNING_KEY_PUBLIC_PATH`, `GIT_USER_NAME`, `MONOREPO_HEAD`, `DRY_TREE`, `DRY_GIT_TREE`, `DRY_TRACKED`, `DRY_EXECUTABLES`, `SOURCE_COMMIT`). Block D compares `wc_tree` with `<DRY_TREE>` and `HEAD^{tree}` with `<DRY_GIT_TREE>`. Block E opens its own block and holds only the push (plus signature, HEAD and dirty hard stops and the remote-head check). No Block the rehearsal could not follow as written. Block D's signature and noreply identity are the part the rehearsal cannot cover (identity-dependent), as the generator says. `accounts.md` Block J2 exists at line 498.
- Identity keys exist (names only): gl-6-1 runbook-result lines 4 and 5 `noreply_email`, `signing_key_public_path`; gl-7-2 execute-result line 12 `git_user_name`.
- Remote: anonymous `git ls-remote https://github.com/worldofth/section-editor-kit-source.git`: exit 128, `fatal: could not read Username for 'https://github.com': terminal prompts disabled`. Recorded as found: GitHub answers this for a repo that does not exist (or is private); it is not the "exists and non-empty" case, so no finding for the maker. J2 step 1 comes first; re-run the rehearsal after J2 to see the empty-repo state.
- The generator's gate ordering (J2 steps 1 to 4 and 6 to 8, then Blocks A to F, then J2 step 5) is reasonable; the maker should confirm at the gate.

## Phase 4: nothing else changed

HEAD before and after `4b7104c3c34b0ca3475f4ae7875faa220d3c9c4c`. `git status --porcelain` lists only this task's `handoffs/` (index.yaml modified; generator-result-1.md, process-reflection-generator.md, rehearse-publish.sh untracked, now joined by my two files). `docs-site` and `marketing-site` status empty. Sweep: control printed `3`, `control exit=0`; real sweep printed nothing, `SWEEP_DONE exit=1`. No personal address or token hit.

## Findings

None blocking. Observation only: the key-line numbers in the rehearsal's publish log are two higher than the dry run's (`wc_*` at 69 to 71 vs the generator's 68 to 70 in its pasted copy); values are equal, so this is cosmetic (the line numbers are not part of any check).

## Verdict

pass. Every rehearsal value reproduced exactly, the script holds every fence and mandatory check, and the chapter is runnable as written.

next_step: execute
