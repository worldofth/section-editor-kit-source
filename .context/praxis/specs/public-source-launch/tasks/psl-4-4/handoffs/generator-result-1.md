dry_run_exit: 0
rehearsal_head: 4b7104c3c34b0ca3475f4ae7875faa220d3c9c4c
rehearsal_files: 18442
rehearsal_tree_hash: a000d94b01a7b99d9b38b94efd067f16b01d22db3bc5cf80b264a7db6e11112b
rehearsal_git_tree: a1efd7630436733c7617ae040e092fc11f6536bd
rehearsal_tracked: 18442
rehearsal_executables: 10
rehearsal_dist_equal: yes
rehearsal_privacy: EXPORT_PRIVACY_VALUES#1=0, FREEMIUS_PRO_SECRET_KEY=0, AUTH_KEY=0, SECURE_AUTH_KEY=0, LOGGED_IN_KEY=0, NONCE_KEY=0, AUTH_SALT=0, SECURE_AUTH_SALT=0, LOGGED_IN_SALT=0, NONCE_SALT=0
rehearsal_ignore_parity: probes 26; all as expected
rehearsal_dangling: targets 37; refs 1989
rehearsal_target_branch: first-run (git init -b main)
rehearsal_remote_state: ls-remote exit 128; fatal: could not read Username for 'https://github.com': terminal prompts disabled
rehearsal_idempotent: yes
head_start: 4b7104c3c34b0ca3475f4ae7875faa220d3c9c4c
head_end: 4b7104c3c34b0ca3475f4ae7875faa220d3c9c4c

# Generator result: psl-4-4, iteration 1

## What was implemented

One file: `handoffs/rehearse-publish.sh`, a single-call rehearsal of `operations/publish-source.md` Blocks C (first-run branch) and D in a `mktemp -d` scratch working copy. Step 0's dry run and the rehearsal both passed on the first attempt, and the rehearsal's values equal the dry run's (`files`, `tree`, `git_tree`, `tracked`, `executables`). No repo was created, nothing was pushed, and no file outside this task's `handoffs/` changed. The script and the chapter agree: no `decision: needed` is raised.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-4-4/handoffs/rehearse-publish.sh` — new (untracked; the orchestrator commits it by explicit path at the pre-gate commit, rule (e)). Written in the chapter's block contract: `set -euo pipefail`, absolute `cd`, hard stops as `if …; then …; exit 1; fi`, every counted output sent to a file first (`count_matches` helper; no pipeline ends in `head`, `rg -q` or `grep -q`), a `trap` that deletes the scratch directory, `realpath` assertion that scratch is outside the monorepo, `git -C` on every write-capable call, `--show-toplevel` asserted before `add` and again before `commit`, local-only throwaway identity with `commit.gpgsign false`.
- `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-4-4/handoffs/generator-result-1.md` — this file.
- `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-4-4/handoffs/process-reflection-generator.md` — the reflection.

## Predecessor Deviations (lesson `handoff-runtime-read`)

Read: psl-4-1 generator-result-2, psl-4-2 generator-result-3, psl-4-3 generator-result-1 and the open notes addressed to psl-4-4 (session-030 and session-031).

- psl-4-1 D1 (quoted): "The exported `.gitignore` keeps the jobs ignore lines (`plans/jobs/untracked/*`, `.context/jobs/subjects/`); only the two nested-site rules and their comment block are dropped." Effect: the snapshot's `.gitignore` is a derived file; the rehearsal's `status --porcelain --ignored` holds no `!!` line with that `.gitignore` in place, so it is covered by step 5.
- psl-4-2 D1 (quoted): "In iterations 1 and 2, after each prescribed `decision: needed` stop, I ran diagnostic gates … This iteration supersedes all of them with real runs." Effect: none on the rehearsal; the values come from real runs of the real manifest, as mine do.
- psl-4-2 D2 (quoted): "The reference asset's `section-editor-kit/dist/` is read in memory, from the sha-verified ZIP, by the script's own ZIP reader … nothing extra is written." Effect: the reproducibility gate writes only under `build/export-source/` (gitignored), so the monorepo stays clean through the rehearsal (status checked at the end: only the new untracked script).
- psl-4-3 Deviations: "None." The session-031 token notes (the `HTTP 618` retry) are relevant: it did not occur in either of my runs (dry run once, rehearsal once, both first attempt).
- Open notes read: the rehearsal-values note (values move with each commit; taken here from the live run, not from the note's `files: 18433`), the publish-mode CLI note (matches the header), the README line 37 note (see For execute), the A5 notes (see For execute), and the J2 notes.

## Step 0 output

- `git diff --cached --quiet`: exit 0 in the monorepo, `docs-site` and `marketing-site`.
- `git status --porcelain --untracked-files=no`: empty in all three (no tracked bookkeeping change at the time; `handoffs/index.yaml` was unmodified).
- `git rev-parse HEAD`: `4b7104c3c34b0ca3475f4ae7875faa220d3c9c4c`.
- `npm run export:source -- --dry-run`: exit 0, no `WARNING` line and no `FAILED` line. Key lines: `files: 18442`; `tree: a000d94b…112b` (full value in the header); `included: 18439`; `excluded: 3097`; `unclassified: 0`; `dangling_targets: 37`; `dangling_refs: 1989`; `privacy:` all ten sources `=0`; `git_tree: a1efd7630436733c7617ae040e092fc11f6536bd`; `tracked: 18442`; `executables: 10`; `ignore_parity: probes 26; all as expected`; `npm_ci: exit 0 (7.1s)`; `build_free: exit 0 (7.4s)`; `reference_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842; equals manifest: yes`; `dist_files: 36`; `dist_reference_files: 36`; `dist_equal: yes`. `derived:` lists completed.yaml, .gitignore, .claude/CLAUDE.md, .frameworks/README.md, LICENSE, README.md, THIRD-PARTY.md.

## The rehearsal: `handoffs/rehearse-publish.sh`

Run once as a single call: `bash .context/praxis/specs/public-source-launch/tasks/psl-4-4/handoffs/rehearse-publish.sh > <scratch>/rehearse.log 2>&1`, exit 0. Full output (the scratch name varies per run):

```
scratch: /tmp/tmp.8zR5hTOcH2
monorepo HEAD: 4b7104c3c34b0ca3475f4ae7875faa220d3c9c4c
remote as found: ls-remote exit 128; fatal: could not read Username for 'https://github.com': terminal prompts disabled
rehearsal_target_branch: first-run (git init -b main)
publish 1 exit: 0
--- publish 1 key lines
46:files: 18442
47:tree: a000d94b01a7b99d9b38b94efd067f16b01d22db3bc5cf80b264a7db6e11112b
50:unclassified: 0
52:dangling_targets: 37
53:dangling_refs: 1989
54:privacy: EXPORT_PRIVACY_VALUES#1=0, FREEMIUS_PRO_SECRET_KEY=0, AUTH_KEY=0, SECURE_AUTH_KEY=0, LOGGED_IN_KEY=0, NONCE_KEY=0, AUTH_SALT=0, SECURE_AUTH_SALT=0, LOGGED_IN_SALT=0, NONCE_SALT=0
58:git_tree: a1efd7630436733c7617ae040e092fc11f6536bd
59:tracked: 18442
60:executables: 10
61:ignore_parity: probes 26; all as expected
62:npm_ci: exit 0 (5.5s)
63:build_free: exit 0 (7.5s)
64:reference_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842; equals manifest: yes
65:dist_files: 36
66:dist_reference_files: 36
67:dist_equal: yes
68:wc_removed: 0
69:wc_written: 18442
70:wc_tree: a000d94b01a7b99d9b38b94efd067f16b01d22db3bc5cf80b264a7db6e11112b
tracked files: 18442
executables: 10
wc git tree: a1efd7630436733c7617ae040e092fc11f6536bd
publish 2 exit: 0
46:files: 18442
47:tree: a000d94b01a7b99d9b38b94efd067f16b01d22db3bc5cf80b264a7db6e11112b
58:git_tree: a1efd7630436733c7617ae040e092fc11f6536bd
68:wc_removed: 0
69:wc_written: 0
70:wc_tree: a000d94b01a7b99d9b38b94efd067f16b01d22db3bc5cf80b264a7db6e11112b
--- absence
tracked paths matching ^pro/: 0
tracked paths matching ^operations/: 0
tracked paths matching ^\.context/jobs/: 0
tracked paths matching ^\.frameworks/jobs/: 0
tracked paths matching ^\.claude/skills/jobs/: 0
tracked paths matching ^plans/jobs/: 0
tracked paths matching ^site/web/app/plugins/section-editor-kit-pro/: 0
tracked paths matching ^docker/premium-site/: 0
tracked paths matching ^scripts/export-source\.mjs$: 0
tracked paths matching ^release-source/: 0
tracked .env-named paths (all must be *.example):
site/.env.example
--- presence
present: README.md
present: LICENSE
present: THIRD-PARTY.md
present: docs-site/package.json
present: marketing-site/package.json
--- values
rehearsal_head: 4b7104c3c34b0ca3475f4ae7875faa220d3c9c4c
rehearsal_files: 18442
rehearsal_tree_hash: a000d94b01a7b99d9b38b94efd067f16b01d22db3bc5cf80b264a7db6e11112b
rehearsal_git_tree: a1efd7630436733c7617ae040e092fc11f6536bd
rehearsal_tracked: 18442
rehearsal_executables: 10
rehearsal_dist_equal: yes
rehearsal_privacy: EXPORT_PRIVACY_VALUES#1=0, FREEMIUS_PRO_SECRET_KEY=0, AUTH_KEY=0, SECURE_AUTH_KEY=0, LOGGED_IN_KEY=0, NONCE_KEY=0, AUTH_SALT=0, SECURE_AUTH_SALT=0, LOGGED_IN_SALT=0, NONCE_SALT=0
rehearsal_ignore_parity: probes 26; all as expected
rehearsal_dangling: targets 37; refs 1989
rehearsal_target_branch: first-run (git init -b main)
rehearsal_remote_state: ls-remote exit 128; fatal: could not read Username for 'https://github.com': terminal prompts disabled
rehearsal_idempotent: yes
```

Not exercised by the rehearsal (it cannot be): the SSH signature, the noreply author and committer address, the push, Block A's release-API fence and Block C's `ssh` remote. The scratch directory was confirmed deleted afterwards.

## Rule (d) mapping

- Tracked-set and ignore parity: met. `ls-files` count 18442 equals the export's `tracked`; `status --porcelain --ignored --untracked-files=all` (with `core.excludesFile=/dev/null`) holds no `!!` line; the export's own gate reports `ignore_parity: probes 26; all as expected`, which compares rules (it includes the nested-site probes' exemption), so the tracked-set check is the one covering files that exist now.
- Scratch-clean assertion: met, before and after the second publish (`status --porcelain --untracked-files=all` empty).
- Two-artefact content parity: not applicable. One artefact (the repo tree); no release asset is published. (The reproducibility gate's `dist_equal: yes` against the 1.0.1 release ZIP is a separate input check.)
- Repeat release on an existing target: not applicable to a first push to a new, empty repo; it applies to the closure re-export (psl-6-5). The target-setup branch run is recorded as `first-run (git init -b main)`.

## Step 2: The plan for the gate

- `<SOURCE_WC>`: the maker's choice, outside `/data/projects/wp-component-editor`. Suggest `/data/projects/section-editor-kit-source`, a sibling of the mirror's working copy. It must not exist yet (Block C's first-run branch stops on an existing non-git directory).
- `<NOREPLY_EMAIL>` and `<SIGNING_KEY_PUBLIC_PATH>`: read from `.context/praxis/specs/archive/go-live/tasks/gl-6-1/handoffs/runbook-result-1.md`, header keys `noreply_email:` and `signing_key_public_path:`. `<GIT_USER_NAME>`: `.context/praxis/specs/archive/go-live/tasks/gl-7-2/handoffs/execute-result-1.md`, header key `git_user_name:`. (Values not copied here.)
- Order: (1) `operations/accounts.md` Block J2 web steps 1 to 4, then steps 6 to 8 (Actions off, Advanced Security with push protection, the `main-protect` ruleset) and optional step 9, then J2's Pass fence (it answers 404 until step 1 is done; it also needs steps 2 and 3 done to read `has_issues: false` and the other flags); (2) `operations/publish-source.md` Blocks A, B, C, D, E, F; (3) J2 step 5 (the About fields), which needs the first push. The prompt's wording ("steps 1 to 4 and its Pass") leaves steps 6 to 8 open; the chapter's own step 7 ("If push protection blocks the first push, stop") and step 8 ("Require signed commits … every snapshot commit is signed") place them before Block E, so they belong before it. The orchestrator should confirm with the maker at the gate.
- Irreversible: `publish-source.md` Block E (the push; the repo's `main-protect` ruleset then blocks force pushes and deletions). J2 step 1 makes an empty public repo: deletable, but visible. Blocks A, B, F are read-only; C and D are local and reversible (Block D's note: delete and recreate the working copy on a first run).
- Who runs what, per the chapter's Who lines: A, B, F maker or AI; C, D, E maker only (signing key, push). Block B takes several minutes.

## For execute

- For execute: the rehearsal's values hold only for `rehearsal_head` `4b7104c3`. The pre-gate commit (rule (e): this task's handoffs, `rehearse-publish.sh`, and the spec's records, which the snapshot includes) moves the tree. Re-run `rehearse-publish.sh` after that commit and again after any later monorepo commit; compare the real Block B's `files:`, `tree:`, `git_tree:`, `tracked:`, `executables:` with the re-run's, not with this result's values. The real Block B's printed lines are the authoritative `<DRY_*>` values for Blocks D and F (session-031 note).
- For execute: the chapter's Block A needs a clean index in all three repos and prints working-tree-only lists (informational); `handoffs/index.yaml` edits from work-next are working-tree only and never reach the stage.
- For execute: the rehearsal's remote state as found is `ls-remote exit 128; fatal: could not read Username …`. That is what an anonymous HTTPS `ls-remote` prints for a repo that does not exist (GitHub answers an authentication prompt, not a 404 line). Block C uses the SSH URL, so its own `ls-remote` fails differently before J2 (exit 128 and a `set -e` stop); that is the expected pre-J2 state. After J2 and before Block E, re-run the rehearsal: an empty public repo should print `ls-remote exit 0; 0 ref line(s)`. Record whichever prints, as found.
- For execute: Block B's `dangling_targets: 37` and `dangling_refs: 1989` against `release-source/README.md` line 37 ("about 2,000 references pointed at 37 excluded paths"): 37 equals and 1989 rounds to 2,000, so no README sentence edit is needed (the session-031 note says to edit only if they moved far from 1,964 and 37).
- For execute: the HTTP 618 flake (session-031) did not recur in the dry run or the rehearsal. If it appears in Block B or D, retry once and record it; do not work around it.
- For execute: Block D's two checks that the rehearsal cannot reproduce (a signed commit with the noreply author, and `HEAD^{tree}` equal to `<DRY_GIT_TREE>`) are the identity-dependent half; the tree equality is the identity-independent one the rehearsal proves (`wc git tree` equals `git_tree`).
- For execute: the A5 notes (session-030 lines 149 to 153; session-031 line 115) are for the documentation step: record the privacy scan's stated limits, the `site/.env` `not_scanned` keys including `DB_HOST` and `DB_PASSWORD`, that `EXPORT_PRIVACY_VALUES` holds one item, and that the README, chapter, J2 and psl-4-3's folder carry no private value. The real include set's privacy result is the rehearsal's `rehearsal_privacy:` line (all ten sources `=0`).

## For psl-4-review

- For psl-4-review: the task's single script is a rehearsal, and the chapter's Block D differs from it only in the signature and identity, so the rehearsal can drift from the chapter if either is edited; the review may prefer a chapter corrections diff against the script before the closure re-export (psl-6-5).
- For psl-4-review: a path under `.context/praxis/specs/public-source-launch/` is in the snapshot, so every record commit after the push makes the next snapshot differ; that is by design (D15) and a later re-export is one new commit.

## Deviations

None.

In-scope fixes: none needed.

## Lessons applied

- `rehearse-by-identity-independent-values`: every printed value is a count, content hash or tree id; `rehearsal_head` is printed only to say which input state they hold for, and the header says the values are void after any monorepo commit.
- `agent-git-discipline`: read-only git against the monorepo (`diff --cached`, `status`, `rev-parse`); write-capable git only in the asserted scratch (`git -C` on every call, `--show-toplevel` asserted before `add` and `commit`); the monorepo HEAD is equal at start and end.
- `live-checks-read-served-bytes`: the remote state is recorded as found and never asserted; the J2-dependent and Block E-dependent values are marked as future state.
- `pipefail-early-exit-reader`: no pipeline ends in an early-exit reader; each counted output goes to a file first.
- `flip-avl-row-at-validating-phase-not-closure`, `maker-run-fences-keep-their-guards`, `runbook-corrections-follow-the-record`: apply at execute and documentation (A5 and A-row flips at documentation; fences handed over as one `bash <file>` line; chapter corrections applied from the record).

next_step: evaluator
