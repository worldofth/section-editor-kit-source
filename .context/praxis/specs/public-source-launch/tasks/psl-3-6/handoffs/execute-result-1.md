decision: execute
maker_reply: "done"
blocks_done: release-free A, B, C, D, E, A (re-run after the overnight restart), F, G, H, I, J, K, L, M, N, O, P
irreversible_done: K, M, O
pre_gate_commit: none (no reversible edits outside .context/)
version: 1.0.1
release_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
wporg_sha256: 5d432c84ea8082446899c3d4052cfd9ca2c88496288bd3fc721bf2b39662644c
update_json_sha256: 5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950
release_commit: f3e071fb24fbc8ebe215319ce42110788fc941ae
zip_entries: github 477; wporg 475
tier_a: pro-minus-free tokens: 390; already in TIER_A_IDENTIFIERS: 57; new candidates: 333; names added: 38 (GLOBAL_SECTION_WRAPPER_CONFIG, GLOBAL_WRAPPER_SECTION_LIST, GlobalSectionField, GlobalSectionOrphanReconciliation, GlobalSectionsTab, __globalWrapper, __global_wrapper__, readGlobalSectionsExtension, affectedPages, globalSections, globalSectionsStrings, globalSectionsTabLabel, lastIndexed, lastIndexedLabel, maxUpdatedAt, scopeHandleAriaLabel, scopeHandleEmptyMessage, scopeHandleErrorInputPlaceholder, scopeHandleErrorMessage, scopeHandleFieldLabel, scopeHandleLoadingPlaceholder, scopeHandlePlaceholder, sekeditorp, dialog__error, dialog__fetch, dialog__iframe, dialog__loading, migration__action, migration__applied, migration__content, migration__delete, migration__deleted, migration__edit, migration__edited, migration__inline, migration__last, migration__preview, migration__section); names removed: 7 (GreyedOutTab, upsellStrings, isGlobalSectionEditContext, globalSectionsUpsellDescription, installProCta, learnMoreLabel, learnMoreUrl); list 64 -> 95
plugin_check: exit 0; gate result: pass (gate: plugin_repo_errors=0 sek_core_plugin_repo_errors=0 sek_core_stub_plugin_repo_errors=0 third_party_vendor_items=490 (V) / 490 (V_repo))
e_commit: f3e071fb [release]: chore - Prepare free 1.0.1
mirror_wc: /data/projects/section-editor-kit-mirror
h_branch: existing working copy (.git present): neither the clone nor the empty-remote init ran; origin checked, local identity set, fetch origin main, HEAD equal to origin/main (7ce46ec Release 1.0.0)
i_assembler: files 416; tree 51cb281c15dbf99969aaf74ad10a8e3738ec0f5d7c807a67b1fa78c033813aeb; removed 33
i_mirror_files: 449
compare_f: match (github 5c5346f7…a61842, wporg 5d432c84…62644c, update.json 5628f9bf…09f950, each equal to e1_*)
compare_i: match (files 416, tree 51cb281c…3aeb, removed 33, mirror files 449, each equal to rehearsal_*)
compare_j: git tree 9f24ec4c5ce02432878389ba5fb0c89b5209e09d; executables 2; start tree db6e91195b7ddffa0d35b686f8b866b2049d89b9; match
mirror_commit: 3261f0afa4521f078ff9a1cb78e2a9d3f5a51ca8
k_remote_main: 3261f0afa4521f078ff9a1cb78e2a9d3f5a51ca8
commit_verified: yes (orchestrator's read-only API confirmation: commit.verification.verified true, reason valid)
tag: 1.0.1 -> 3261f0afa4521f078ff9a1cb78e2a9d3f5a51ca8 (tag object c6562c563a8466a6776344e8f2d3083c77796915); pushed 2026-11-27
n_assets: section-editor-kit.zip sha256 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842; update.json sha256 5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950 (draft page showed a digest for each: yes)
o_published: 2026-11-27 (2026-11-27T09:36:50Z); digests 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842, 5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950; latest yes (orchestrator's read-only API confirmation: releases/latest is 1.0.1, draft false, prerelease false, immutable true)
p_zip: HTTP/2 302, HTTP/2 302, HTTP/2 200; downloaded sha256 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842; top folder section-editor-kit (477 files)
p_update_json: HTTP/2 302, HTTP/2 302, HTTP/2 200; downloaded sha256 5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950; version 1.0.1; package status chain HTTP/2 302, HTTP/2 200; package sha256 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
chapter_departures: 1
chapter_corrections: 7
routing: verify

# Execute result: psl-3-6 (iteration 1), free 1.0.1 release run

Recorded by the orchestrator from the main-thread transcript. The run spanned two days: Blocks A to D on 2026-11-26, Block E onward on 2026-11-27. Between them the machine restarted: `/tmp` was cleared, taking the session's scratch fence files and Block A to D logs (their outputs are quoted below from the transcript), and the SEK Docker stacks stopped. Block A was re-run before Block F to restart both stacks, and from Block E on the fences and logs lived in the gitignored `build/release-run/`. Values marked "orchestrator's read-only confirmation" were read by the orchestrator (git `ls-remote`, the public GitHub API), not pasted by the maker.

## Preflight

- `evaluator-result-1.md` line 1: `verdict: pass`. Reference values quoted from its header: `e1_github_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842`, `e1_wporg_zip_sha256: 5d432c84ea8082446899c3d4052cfd9ca2c88496288bd3fc721bf2b39662644c`, `e1_update_json_sha256: 5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950`, `rehearsal_files: 416`, `rehearsal_tree_hash: 51cb281c15dbf99969aaf74ad10a8e3738ec0f5d7c807a67b1fa78c033813aeb`, `rehearsal_removed: 33`, `rehearsal_git_tree: 9f24ec4c5ce02432878389ba5fb0c89b5209e09d`, `rehearsal_executables: 2`, `rehearsal_mirror_files: 449`, `clone_start_tree: db6e91195b7ddffa0d35b686f8b866b2049d89b9; equals_1_0_0: yes`.
- From gl-7-2 `execute-result-1.md`: `release_commit: d7d0ab72a9363dc037a7d6e32df479e0432c6cd3` (`<LAST_RELEASE_COMMIT>`), `mirror_wc: /data/projects/section-editor-kit-mirror`, `git_user_name: worldofth`. From gl-6-1 `runbook-result-1.md`: the noreply address (a `users.noreply.github.com` address) and `signing_key_public_path: /home/tom/.ssh/id_ed25519.pub`.
- Open notes addressed here, presented at the gate: `[psl-3-5 → psl-3-6]` Block B item 5 docs-changelog paragraph; `[psl-3-5 → psl-3-6]` record the committed-tree shas; `[psl-3-4 → psl-3-6]` `unrun_blocks` D, F, G, I, N, O, P; `[psl-3-4 → psl-3-6]` the Block F and Block N Lows; `[psl-3-3 → psl-3-6]` re-run the `live` updater scenario after publishing (owned by verify Phase 5).
- Pre-gate commit: `git status --porcelain` listed only `.context/` paths, so `pre_gate_commit: none`.
- Maker's gate reply: `execute`.

## Block A

```
exit=0
branch: main
head: 7f715d149f38580101c889a1b399f50f3c6a364c
```

The plugin-path `if` printed nothing. Re-run on 2026-11-27 after the restart (both stacks started; `sek_free_*` and `sek_premium_*` containers up):

```
exit=0
 Container sek_free_nginx Started 
branch: main
head: f3e071fb24fbc8ebe215319ce42110788fc941ae
```

## Block B

`<VERSION>` 1.0.1; no edit (psl-3-5 moved every surface; Pro's minimum already 1.0.1).

```
exit=0
Version header: 1.0.1
SEKEDITOR_VERSION: 1.0.1
Stable tag: 1.0.1
newest changelog entry: 1.0.1
SEKEDITORP_REQUIRES_SEKEDITOR_VERSION: 1.0.1
4:Requires at least: 6.7
5:Tested up to: 7.1
6:Requires PHP: 8.2
```

`make test`, exit 0:

```
OK, but incomplete, skipped, or risky tests!
Tests: 939, Assertions: 8400, Skipped: 1.
OK (342 tests, 1736 assertions)
```

## Block C

Exit 0. `[make check-pot] section-editor-kit: languages/section-editor-kit.pot is up to date.` and `[make check-pot] section-editor-kit-pro: languages/section-editor-kit-pro.pot is up to date.` The diff stat printed nothing (psl-3-5 had committed the regenerated free `.pot`).

## Block D

Run. Step 1 (`<LAST_RELEASE_COMMIT>` = `d7d0ab72`), exit 0, 14 commits, newest `7f715d14 [psl-3-5]: chore - Version 1.0.1, Pro minimum 1.0.1`, oldest `9c55cef2 [gl-7.5-1]: …`.

Step 2, exit 0:

```
pro-minus-free tokens: 390; already in TIER_A_IDENTIFIERS: 57; new candidates: 333
TIER_A_IDENTIFIERS entries that are not Pro-only in this build: 7
  not Pro-only: GreyedOutTab
```

The 333 names matched the generator's Appendix A. Step 3, the maker's decision (the maker replied `agree` to the orchestrator's recommendation): add the 38 names of the generator's three strong keep groups less `post_id`, `unique_id`, `updated_at`; leave out the 89 UI string keys; remove the 7 not-Pro-only upsell names (the code they named was deleted by psl-1-5, the step's own exception). Step 4: `TIER_A_IDENTIFIERS` 64 → 95 (95 unique), length assertions 64 → 95. Step 5 first run exited 1 on one existing test (`premium-denylist > does not denylist the global-section tab/field names (code-only, stay in free)`: expected `[]`, received `["premium-denylist"]`); see D1. After D1, step 5 exited 0: `Test Files  1 passed (1)`, `Tests  262 passed (262)`. Also run after the edit: `npm run type-check` exit 0, `npm run lint` exit 0, `npm run test -- --run` exit 0 (`Test Files  136 passed (136)`, `Tests  3447 passed (3447)`).

## Block E

Maker-run, `exit=0`:

```
 scripts/check-package.mjs     | 47 ++++++++++++++++++++++++++++++++++++-------
 scripts/check-package.test.ts | 10 +++++----
 2 files changed, 46 insertions(+), 11 deletions(-)
[main f3e071fb] [release]: chore - Prepare free 1.0.1
 2 files changed, 46 insertions(+), 11 deletions(-)
f3e071fb [release]: chore - Prepare free 1.0.1
```

The maker's first attempt failed before running (`zsh: no such file or directory: …/scratchpad/rel/block-e.sh.log`) because `/tmp` had been cleared; the fence was rewritten to `build/release-run/block-e.sh` and re-run.

## Block F

No `VITE_*` variable set. First fence, exit 0; `OK: every rule passed` twice:

```
release sha256 (github zip): 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
wporg zip sha256: 5d432c84ea8082446899c3d4052cfd9ca2c88496288bd3fc721bf2b39662644c
update.json sha256: 5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950
release commit: f3e071fb24fbc8ebe215319ce42110788fc941ae
update.json version: 1.0.1
update.json last_updated: 2026-11-26T14:21:52Z
github zip entries: 477
wporg zip entries: 475
```

Second fence (later release, `<LAST_RELEASE_COMMIT>` `d7d0ab72`), exit 0: `files added since the last release: 3`; no `not in the ZIP:` line.

## Block G

```
exit=0
[plugin-check] WordPress pinned 7.1.2, latest offer 7.1.5 (latest major.minor 7.1, readme Tested up to '7.1'); Plugin Check pin 2.1.0
gate: plugin_repo_errors=0 sek_core_plugin_repo_errors=0 sek_core_stub_plugin_repo_errors=0 third_party_vendor_items=490 (V) / 490 (V_repo)
gate result: pass
plugin-check exit: 0
```

`jq '.gate.plugin_repo_errors.count' build/pcp-report.json` → `0`.

## Block H

Maker-run, `exit=0`. `<MIRROR_WC>` already existed; the existing-copy path ran (see Chapter corrections). `<GIT_USER_NAME>` worldofth.

```
From github.com:worldofth/section-editor-kit
 * branch            main       -> FETCH_HEAD
local	user.email <noreply address>
local	user.name worldofth
local	user.signingkey /home/tom/.ssh/id_ed25519.pub
local	gpg.format ssh
local	commit.gpgsign true
local	tag.gpgsign true
```

The printed email was the `users.noreply.github.com` address. Orchestrator's read-only confirmation afterwards: mirror HEAD `7ce46ec Release 1.0.0`, `HEAD^{tree}` `db6e91195b7ddffa0d35b686f8b866b2049d89b9`.

## Block I

Run by the orchestrator, exit 0:

```
[mirror-free] artifact zip sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
[mirror-free] files: 416
[mirror-free] tree: 51cb281c15dbf99969aaf74ad10a8e3738ec0f5d7c807a67b1fa78c033813aeb
[mirror-free] removed: 33
 M .github/README.md
 M composer.json
 M demo-content/fixtures/starterkit-showcase.json
 M demo-content/images/manifest.yaml
 M dist/.vite/manifest.json
 D dist/assets/AddressField-DAXqQjqr.js
 D dist/assets/BlockPaddingField-CMMe3Z6y.js
 D dist/assets/CalendarField-CoDnPsau.js
 D dist/assets/ColorField-B1jTvcCu.js
 D dist/assets/DateRangeField-BVkmVgYO.js
 D dist/assets/DatetimeField-kEZTzqqb.js
 D dist/assets/FileField-CoxbmkwM.js
 D dist/assets/GalleryField-BJgQwfwt.js
 D dist/assets/GoogleMapsProvider-yjUJ4IMF.js
 D dist/assets/IconField-BIW5wOB9.js
 D dist/assets/ImageField-DQ9ocxGt.js
 D dist/assets/LinkField-Debbln1P.js
 D dist/assets/LocationField-BBuLtMSC.js
 D dist/assets/MapField-CUQ-wdbc.js
 D dist/assets/MenuField-ZRuLV49Y.js
status lines: 119
mirror files: 449
```

The `.github` `cmp` loop and the `diff -rq` against the unzipped ZIP printed nothing. 119 status lines = the rehearsal's A 33 + M 53 + D 33.

## Block J

Maker-run (plainly, for the passphrase prompt); maker replied "done". Orchestrator's read-only confirmation: `3261f0afa4521f078ff9a1cb78e2a9d3f5a51ca8 Release 1.0.1`, author the noreply address, `gpgsig -----BEGIN SSH SIGNATURE-----` present (count 1), `git status --porcelain` empty.

## Comparisons

1. After Block F: github `5c5346f7…a61842` = `e1_github_zip_sha256`; wporg `5d432c84…62644c` = `e1_wporg_zip_sha256`; update.json `5628f9bf…09f950` = `e1_update_json_sha256`. Match. (Block E's commit touched only the unshipped checker, and `update.json`'s `last_updated` follows the last plugin-path commit, so nothing moved.)
2. After Block I: `files: 416` = 416; `tree:` `51cb281c…3aeb` = `rehearsal_tree_hash`; `removed: 33` = 33; `mirror files: 449` = 449. Match.
3. After Block J (orchestrator, read-only):

```
tree: 9f24ec4c5ce02432878389ba5fb0c89b5209e09d
executables: 2
start tree: db6e91195b7ddffa0d35b686f8b866b2049d89b9
```

Equal to `rehearsal_git_tree`, `rehearsal_executables`, `clone_start_tree`. Match.

## Block K

Maker's explicit go given by running it after the orchestrator's irreversibility warning; maker replied "done". Orchestrator's read-only confirmation:

```
remote main: 3261f0afa4521f078ff9a1cb78e2a9d3f5a51ca8
{ "verified": true, "reason": "valid", "author": "<noreply address>", "date": "2026-11-27T09:27:33Z" }
```

## Blocks L and M

The maker first ran Block M without a tag present; its guard stopped before any push:

```
fatal: ambiguous argument '1.0.1^{commit}': unknown revision or path not in the working tree.
tag 1.0.1 does not point at the commit from Block J
```

Orchestrator's read-only check then: local tags `1.0.0` only; no remote `refs/tags/1.0.1`; remote main `3261f0af…`; mirror clean. The maker re-ran Block L, then Block M ("done"). Orchestrator's read-only confirmation:

```
--- local tag
3261f0afa4521f078ff9a1cb78e2a9d3f5a51ca8
1          (BEGIN SSH SIGNATURE count in the tag object)
object 3261f0afa4521f078ff9a1cb78e2a9d3f5a51ca8
tag 1.0.1
--- remote tag
c6562c563a8466a6776344e8f2d3083c77796915	refs/tags/1.0.1
3261f0afa4521f078ff9a1cb78e2a9d3f5a51ca8	refs/tags/1.0.1^{}
```

## Block N

Local check (orchestrator), exit 0: `both release assets are the recorded files`. Maker drafted from the existing tag `1.0.1`, title `Section Editor Kit 1.0.1`, notes = the readme 1.0.1 entry plus the ZIP sha256, two assets, pre-release unticked, latest ticked, saved as draft. The draft page showed a digest for each asset (maker-pasted):

```
sha256:5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
sha256:5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950
```

The download fallback fence was not needed.

## Block O

Maker published ("done"). Orchestrator's read-only confirmation from `api.github.com/repos/worldofth/section-editor-kit/releases/latest`:

```
"tag": "1.0.1", "name": "Section Editor Kit 1.0.1", "draft": false, "prerelease": false, "immutable": true,
"published_at": "2026-11-27T09:36:50Z",
assets: section-editor-kit.zip sha256:5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842 (uploaded);
        update.json sha256:5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950 (uploaded)
```

`releases/latest` resolving to 1.0.1 is the `Latest` evidence.

## Block P

Orchestrator, both fences exit 0:

```
HTTP/2 302 
HTTP/2 302 
HTTP/2 200 
downloaded sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
top-level folders: section-editor-kit
  5422787                     477 files
```

```
HTTP/2 302 
HTTP/2 302 
HTTP/2 200 
update.json first hop: HTTP/2 302 
update.json final status: HTTP/2 200 
downloaded update.json sha256: 5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950
update.json version: 1.0.1
update.json package: https://github.com/worldofth/section-editor-kit/releases/download/1.0.1/section-editor-kit.zip
HTTP/2 302 
HTTP/2 200 
package final status: HTTP/2 200 
package sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
```

A HEAD request on the asset host answered (the `curl -sSIL` chains ended in `HTTP/2 200`).

## Chapter corrections

- release-free.md Block D step 1: chapter says the trigger pathspec is `src build-profiles vite-plugins site/web/app/plugins/section-editor-kit-pro`; live shows Pro's TypeScript now lives in `pro/` (psl-1-5), so a `pro/`-only change would skip the refresh. Add `pro` (this release: 14 commits with or without it).
- release-free.md Block D step 4: chapter says to raise only "the two length assertions"; live shows an existing test (`does not denylist the global-section tab/field names (code-only, stay in free)`) asserted that two names now Pro-only were exempt, so a refresh can invalidate other `premium-denylist` tests too. Say to update any test whose premise the refresh changes.
- release-free.md Block F: chapter says `ok_lines="$(rg -o -F 'OK: every rule passed' … | wc -l)"`; under `pipefail` a zero-match `rg` exits 1 and stops the block before its "expected 2, saw 0" message prints (the psl-3-4 evaluator's Low; not triggered this run).
- release-free.md Block H: chapter's prose and Record describe two `ls-remote` branches, "empty remote or clone"; live shows a third, the existing working copy (`.git` present), which ran neither and only fetched and checked `origin/main`. Record it as its own branch.
- release-free.md Block I Pass: chapter says `files` "equals the `mirror files:` count" on a clean first release; live shows a later release counts the deleted paths still in the index, so `mirror files: 449` = `files: 416` + `removed: 33`. State the later-release relation.
- release-free.md Block N: chapter's download-fallback fence only echoes on a file-name mismatch and does not exit (the psl-3-4 evaluator's Low; the fence was not needed this run).
- release-free.md Block B item 5: chapter says to move the `(current)` marker; live shows the docs changelog's "version above is read from the plugin header" paragraph also moves to the new current entry (psl-3-5 note).

## Deviations

- D1: Block D step 4 departure. The chapter says to raise the two length assertions only; the orchestrator also inverted one existing test in `scripts/check-package.test.ts`, `does not denylist the global-section tab/field names (code-only, stay in free)` → `denylists the global-section tab/field names (Pro-only since psl-1-5)`, expecting `['premium-denylist']`, with a two-line comment. Reason: pds-3-2 wrote it when free `src/components/GlobalSectionsTab.tsx` existed (`git grep` at `fc0f1906`); psl-1-5 moved both components to `pro/src/globalSections/`, and the free `dist/` no longer contains them, so the maker's Tier A decision made the old premise false and step 5 failed without it. Committed in Block E. pre_approved: false, budget_counted: true.

## Carry-forwards

- For psl-3-review: gate fences and logs written to the session scratchpad under `/tmp` were lost when the machine restarted overnight mid-run (the maker's Block E command failed on the missing file); from Block E the run used the gitignored `build/release-run/`. A gate that can span sessions should keep its fences in a repo-local gitignored folder from the start (execute prompt § 4 says "a scratch file").
- For psl-3-review: the maker ran Block M before Block L had created the tag; Block M's `rev-parse "$tag^{commit}"` guard stopped it with nothing pushed. The guard works; the chapter could say outright that Block L's last line must be confirmed before Block M.
- For psl-3-review: Tier A step 4's test-premise gap (D1) and the 89 UI string keys left out of `TIER_A_IDENTIFIERS` (a later release may revisit them).
- For psl-4-2: the reproducibility gate compares against free 1.0.1: monorepo `release_commit` `f3e071fb24fbc8ebe215319ce42110788fc941ae`; github ZIP `5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842`; wporg ZIP `5d432c84ea8082446899c3d4052cfd9ca2c88496288bd3fc721bf2b39662644c`; `update.json` `5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950`; mirror commit `3261f0afa4521f078ff9a1cb78e2a9d3f5a51ca8`, tree `9f24ec4c5ce02432878389ba5fb0c89b5209e09d`.
- For psl-6-4: the wp.org build of 1.0.1 is `build/wporg/section-editor-kit.zip` sha256 `5d432c84ea8082446899c3d4052cfd9ca2c88496288bd3fc721bf2b39662644c` (`<WPORG_ZIP_SHA256>` for `release-wporg-svn.md`); readme `Tested up to: 7.1` (WordPress 7.2 not released, latest offer 7.1.5 on 2026-11-27).
