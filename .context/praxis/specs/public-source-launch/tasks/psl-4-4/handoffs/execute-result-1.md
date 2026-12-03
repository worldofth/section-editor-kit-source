decision: execute
blocks_done: accounts J2 (steps 1-4, 6-8, Pass, step 5 after E), publish-source A, B, C, D, E, F
irreversible_done: E
pre_gate_commit: none (no reversible edits outside .context/; only this task's untracked handoffs and the modified handoffs/index.yaml)
head: 4b7104c3c34b0ca3475f4ae7875faa220d3c9c4c
reference: evaluator e_head (4b7104c3c34b0ca3475f4ae7875faa220d3c9c4c; HEAD unchanged through Block E)
j2_created: 2026-12-01; public, empty at creation; features, commit comments, Actions, security and the main-protect ruleset set per steps 2-4 and 6-8 (maker confirmed); step 9 not reported
b_values: files 18442; tree a000d94b01a7b99d9b38b94efd067f16b01d22db3bc5cf80b264a7db6e11112b; git_tree a1efd7630436733c7617ae040e092fc11f6536bd; tracked 18442; executables 10; dist_equal yes; privacy hits 0 on all 10 sources; dangling targets 37, refs 1989
compare_b: match
source_wc: /data/projects/section-editor-kit-source
c_branch: first-run (git init -b main)
d_values: wc_tree a000d94b01a7b99d9b38b94efd067f16b01d22db3bc5cf80b264a7db6e11112b; HEAD^{tree} a1efd7630436733c7617ae040e092fc11f6536bd; executables 10; commits 1
compare_d: match
e_remote_main: b036539528e4ecc9933be7c71c31263fa5fa4be5
commit_verified: yes
f_checks: api private:false; clone tree a1efd7630436733c7617ae040e092fc11f6536bd; README/LICENSE/THIRD-PARTY present; non-noreply emails 0; forbidden paths 0 (pro, operations, .context/jobs, .env absent); privacy re-scan hits 0 over 18442 files
about_set: yes
chapter_departures: 0
chapter_corrections: 0
routing: verify

# psl-4-4 execute result (iteration 1)

The orchestrator ran this gate in the main thread with the maker on 2026-12-01. Every block was written to a file under `build/release-run/psl-4-4/`, with placeholders substituted (identity values read from the go-live records into the file, never printed), and run as `bash <file> > <file>.log 2>&1`.

## Preflight

- `evaluator-result-1.md` has `verdict: pass` and `next_step: execute`.
- The reference values come from its header: `e_head` 4b7104c3c34b0ca3475f4ae7875faa220d3c9c4c, `rehearsal_files` 18442, `rehearsal_tree_hash` a000d94b01a7b99d9b38b94efd067f16b01d22db3bc5cf80b264a7db6e11112b, `rehearsal_git_tree` a1efd7630436733c7617ae040e092fc11f6536bd, `rehearsal_tracked` 18442, `rehearsal_executables` 10, `rehearsal_dist_equal` yes, and `rehearsal_dangling` targets 37, refs 1989.
- `git rev-parse HEAD` equaled `e_head`, so no re-rehearsal was needed.
- `git status --porcelain` showed only this task's modified `handoffs/index.yaml` and its untracked handoff files, including `rehearse-publish.sh`. Nothing was committed before the gate.
- The open notes addressed to psl-4-4 (`progress/session-031.md:105-141`) were read. Their asks (take values from Block B, run J2 first, settle the "(unconfirmed)" Releases checkbox, compare the dangling totals, record A5 limits) are answered in the blocks below.
- The identity placeholders `<NOREPLY_EMAIL>`, `<SIGNING_KEY_PUBLIC_PATH>` and `<GIT_USER_NAME>` were taken by reference from `gl-6-1/handoffs/runbook-result-1.md` and `gl-7-2/handoffs/execute-result-1.md`. Their values are not written here.
- The maker replied `execute`. `<SOURCE_WC>` was not named, so the orchestrator used the suggested `/data/projects/section-editor-kit-source` and told the maker, who did not object.

## accounts.md Block J2

The orchestrator ran the read-only Pass first, before the repo existed. It printed `repo API status: 404` and `repo API did not answer 200`, exit 1, which is the expected pre-creation state.

The maker then ran Block C and Block D before J2 had been done on the web. All three failed safely and created nothing; see Block C below. The maker then did J2 on github.com (steps 1 to 4 and 6 to 8).

The first Pass after creation still printed `repo API status: 404`. Block C had already reached the repo over SSH at that point. A minute later, the API and the web page both answered 200, and an anonymous HTTPS `git ls-remote` exited 0. That points to a propagation delay on GitHub's public API, not to a private repo. The re-run Pass:

```
repo API status: 200
ok: "private": false
ok: "has_issues": false
ok: "has_wiki": false
ok: "has_projects": false
ok: "has_discussions": false
"has_pull_requests": false
rulesets API status: 200
ruleset names:
"name": "main-protect"
```

Record:
- Created 2026-12-01. The maker confirmed creation the same day and gave no other date.
- The maker confirmed ("ok everything is done") the settings the API does not expose: commit comments off (step 3), Actions disabled and saved (step 6), and step 7's security settings (private vulnerability reporting, Secret Protection with push protection on, Dependency graph and Dependabot alerts on, Dependabot updates off).
- The maker also confirmed step 8's `main-protect` branch ruleset: Active, default branch, Restrict deletions, Block force pushes, Require linear history, Require signed commits, empty bypass list.
- Step 9 (interaction limits) was optional and not reported.
- Push protection blocked nothing; Block E's push succeeded.
- The maker reported no label or menu path differences.

Step 5 was done after Block E (see the section after Block F).

## publish-source.md Block A

Exit 0.

```
working-tree-only changes in . (not exported): 1
.context/praxis/specs/public-source-launch/tasks/psl-4-4/handoffs/index.yaml
working-tree-only changes in marketing-site (not exported): 0
working-tree-only changes in docs-site (not exported): 0
git user.email: a GitHub noreply address (not printed)
branch: main
head: 4b7104c3c34b0ca3475f4ae7875faa220d3c9c4c
428:reproducibility:
429-  channel: github
430-  release: '1.0.1'
431-  asset_url: https://github.com/worldofth/section-editor-kit/releases/download/1.0.1/section-editor-kit.zip
latest release API status: 200
"tag_name": "1.0.1"
```

Record:
- `<MONOREPO_HEAD>` is 4b7104c3c34b0ca3475f4ae7875faa220d3c9c4c, on branch `main`.
- The manifest release is `1.0.1`, and the latest `tag_name` is `1.0.1`. They agree.
- Working-tree-only counts: monorepo 1 (this task's `handoffs/index.yaml`), marketing-site 0, docs-site 0.

## publish-source.md Block B

Exit 0.

```
export exit: 0
47:files: 18442
48:tree: a000d94b01a7b99d9b38b94efd067f16b01d22db3bc5cf80b264a7db6e11112b
51:unclassified: 0
53:dangling_targets: 37
54:dangling_refs: 1989
55:privacy: EXPORT_PRIVACY_VALUES#1=0, FREEMIUS_PRO_SECRET_KEY=0, AUTH_KEY=0, SECURE_AUTH_KEY=0, LOGGED_IN_KEY=0, NONCE_KEY=0, AUTH_SALT=0, SECURE_AUTH_SALT=0, LOGGED_IN_SALT=0, NONCE_SALT=0
59:git_tree: a1efd7630436733c7617ae040e092fc11f6536bd
60:tracked: 18442
61:executables: 10
62:ignore_parity: probes 26; all as expected
63:npm_ci: exit 0 (7.4s)
64:build_free: exit 0 (7.6s)
65:reference_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842; equals manifest: yes
66:dist_files: 36
68:dist_equal: yes
```

Record:
- `<DRY_TREE>` is a000d94b01a7b99d9b38b94efd067f16b01d22db3bc5cf80b264a7db6e11112b.
- `<DRY_GIT_TREE>` is a1efd7630436733c7617ae040e092fc11f6536bd.
- `<DRY_TRACKED>` is 18442, and `<DRY_EXECUTABLES>` is 10.
- The dangling totals (37 / 1989) sit close to the README's "about 2,000 references pointed at 37 excluded paths", so no README edit is owed.

## publish-source.md Block C

Who: maker. The maker ran it twice.

1. **First attempt**, before J2 had been done on the web. Exit 128 at the branch-point `git ls-remote`:

   ```
   ERROR: Repository not found.
   fatal: Could not read from remote repository.
   ```

   Nothing was created; `<SOURCE_WC>` was absent afterwards. The maker's same-batch runs of Block D step 1 (exit 1: `the source working copy /data/projects/section-editor-kit-source does not exist or is not a directory`) and step 2 (exit 128: `cannot change to '/data/projects/section-editor-kit-source'`) failed the same way, harmlessly.
2. **Second attempt**, after J2. Exit 0. The non-identity lines are below. The log's three identity lines, which hold the noreply address, the user name and the signing key path, are recorded by reference to `<NOREPLY_EMAIL>`, `<GIT_USER_NAME>` and `<SIGNING_KEY_PUBLIC_PATH>` and are not quoted.

   ```
   Initialized empty Git repository in /data/projects/section-editor-kit-source/.git/
   branch taken: first run (empty remote, git init)
   local	gpg.format ssh
   local	commit.gpgsign true
   ```

Record:
- `<SOURCE_WC>` is `/data/projects/section-editor-kit-source`.
- The first-run branch ran (empty remote, `git init -b main`).
- `origin` is `git@github.com:worldofth/section-editor-kit-source.git`.
- All five settings are local.

## publish-source.md Block D

Who: maker. Step 1 exited 0:

```
publish exit: 0
47:files: 18442
48:tree: a000d94b01a7b99d9b38b94efd067f16b01d22db3bc5cf80b264a7db6e11112b
51:unclassified: 0
59:git_tree: a1efd7630436733c7617ae040e092fc11f6536bd
60:tracked: 18442
61:executables: 10
68:dist_equal: yes
69:wc_removed: 0
70:wc_written: 18442
71:wc_tree: a000d94b01a7b99d9b38b94efd067f16b01d22db3bc5cf80b264a7db6e11112b
```

Step 2 exited 0. Its checks passed: no `!!` line, the tracked and executable counts, the SSH signature present, the noreply author, `HEAD^{tree}` equal to `<DRY_GIT_TREE>`, and a clean working copy after the commit.

```
tracked files: 18442
executables: 10
b036539528e4ecc9933be7c71c31263fa5fa4be5 Snapshot 2026-12-01 (4b7104c3)
```

Record:
- `<SOURCE_COMMIT>` is b036539528e4ecc9933be7c71c31263fa5fa4be5.
- `wc_removed: 0`, `wc_written: 18442`, `wc_tree: a000d94b01a7b99d9b38b94efd067f16b01d22db3bc5cf80b264a7db6e11112b`.
- The subject is `Snapshot 2026-12-01 (4b7104c3)`.

## Comparisons

1. **After Block B:** `files` 18442 = 18442, `tree` = `rehearsal_tree_hash`, `git_tree` = `rehearsal_git_tree`, `tracked` 18442 = 18442, `executables` 10 = 10, `dist_equal: yes`, privacy 0 on every key, dangling 37 / 1989 = 37 / 1989. **Match.**
2. **After Block D:**
   - `wc_tree` a000d94b…6e11112b equals `rehearsal_tree_hash`.
   - `git -C /data/projects/section-editor-kit-source rev-parse 'HEAD^{tree}'` gave a1efd7630436733c7617ae040e092fc11f6536bd, which equals `rehearsal_git_tree`.
   - `ls-files -s` written to a file, then `rg -c '^100755 '`, gave 10, which equals `rehearsal_executables`.
   - `rev-list --count HEAD` gave 1.

   **Match.**

The orchestrator then stopped for the maker's explicit go. It told the maker that Block E makes the snapshot public and cannot be undone.

## publish-source.md Block E

Who: maker (irreversible). Exit 0.

```
To github.com:worldofth/section-editor-kit-source.git
 * [new branch]        main -> main
branch 'main' set up to track 'origin/main'.
remote main: b036539528e4ecc9933be7c71c31263fa5fa4be5
```

Record:
- `remote main:` is b036539528e4ecc9933be7c71c31263fa5fa4be5, equal to `<SOURCE_COMMIT>`. An anonymous HTTPS `ls-remote` confirms it: `b036539528e4ecc9933be7c71c31263fa5fa4be5	refs/heads/main`.
- The maker reports that GitHub shows the commit as **Verified** ("yes verfied").
- Push protection did not block the push.

## publish-source.md Block F

The orchestrator ran it (read-only). Exit 0.

```
repo API status: 200
ok: private is false
clone head: b036539528e4ecc9933be7c71c31263fa5fa4be5
ok: the clone's tree equals the dry run's git_tree
present: README.md
present: LICENSE
present: THIRD-PARTY.md
absent: pro
absent: operations
absent: .context/jobs
absent: .env
author and committer lines that are not the noreply address: 0
privacy re-scan exit: 0
6:privacy: EXPORT_PRIVACY_VALUES#1=0, FREEMIUS_PRO_SECRET_KEY=0, AUTH_KEY=0, SECURE_AUTH_KEY=0, LOGGED_IN_KEY=0, NONCE_KEY=0, AUTH_SALT=0, SECURE_AUTH_SALT=0, LOGGED_IN_SALT=0, NONCE_SALT=0
7:privacy_files: 18442
```

Record:
- `clone head:` b036539528e4ecc9933be7c71c31263fa5fa4be5.
- The `privacy:` line shows every source at `=0` over 18442 files.
- The non-noreply author count is 0.

## accounts.md Block J2 step 5 (after the first push)

The maker set the About panel through the repo home page's About gear and confirmed "ok everything is done":
- Description: `Source snapshot of Section Editor Kit: the free plugin, its build and tests, and the records of how it was built`. This is the chapter's suggested text, given to the maker to copy.
- Website: `https://www.sectioneditorkit.com`.
- Releases, Packages and Deployments are unticked under "Include in the home page".

The maker reported no missing option. That settles the "(unconfirmed)" note on the Releases checkbox: it is present on the About panel.

## Chapter corrections

None reported by the maker. Two observations, not label differences:
- accounts.md Block J2's Pass: GitHub's anonymous repo API answered 404 for a short time after the repo was created and was already reachable over SSH. It answered 200 within about a minute. The chapter could say to retry the Pass after a minute before treating a fresh 404 as "not public".
- accounts.md Block J2 step 5: Releases is present among the About panel's "Include in the home page" options, so the step's "(unconfirmed)" can be dropped.

## Deviations

None. The blocks ran as written. The failed first attempts of Blocks C and D were the chapter's own guards stopping a run out of order (J2 not yet done), not departures. The order the chapter prescribes was then followed.

## Carry-forwards

- For psl-4-review: the two J2 observations above (the API propagation delay after creation, and the now-confirmed Releases checkbox).
- For psl-4-review: the maker ran Blocks C and D before J2 was done on the web, and both refused safely. operations/publish-source.md's "What must be true first" already states that J2 must be done first. The review may judge whether Block C should check the repo API first, for a clearer message than `Repository not found`.
- For psl-5-2: the source repo is live at https://github.com/worldofth/section-editor-kit-source, holding the snapshot commit b036539528e4ecc9933be7c71c31263fa5fa4be5. The sites' "Source on GitHub" links can now point at it.
- For psl-6-5: the closure re-export takes Block C's existing-working-copy branch (`/data/projects/section-editor-kit-source`, fetched and at `origin/main`). The repeat-run checks apply: the second publish must produce one new signed commit on top of b0365395, and `wc_removed`/`wc_written` reflect only the changed files.
