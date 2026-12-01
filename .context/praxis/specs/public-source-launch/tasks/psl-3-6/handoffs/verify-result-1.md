verdict: pass
next_step: documentation
a4_live_fetch: the sandbox's WordPress fetched the live update.json (stable URL `releases/latest/download/update.json`: first hop 302, chain 302, 302, 200, sha256 equal to the release digest) and `wp_update_plugins()` filed the plugin as `no_update 1.0.1 slug=section-editor-kit`; `wp plugin list --fields=name,version,update` read `update none`
a7_migration: none shipped: the 1.0.1 changelog entry (served in the details modal) says "There is no compatibility layer, so the old names stop working, and anything saved under the old names is not carried over"; this verify only exercised a clean install, so no upgrade path from a 1.0.0 copy was run (1.0.1 notes say a 1.0.0 copy needs one manual update)
head_before: f3e071fb24fbc8ebe215319ce42110788fc941ae
head_after: f3e071fb24fbc8ebe215319ce42110788fc941ae

# Evaluator Result: psl-3-6 verify (iteration 1)

status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: passed (details modal, Description and Changelog)
  overall: passed

## Phase 1: the record is complete

| field | value | check | result |
|---|---|---|---|
| decision / routing | execute / verify | `decision: execute`, `routing: verify` | pass |
| irreversible_done | K, M, O | reads `K, M, O` | pass |
| blocks_done | release-free A, B, C, D, E, A (re-run), F, G, H, I, J, K, L, M, N, O, P | every block A to P present | pass |
| compare_f | match (github 5c5346f7…a61842, wporg 5d432c84…62644c, update.json 5628f9bf…09f950) | equals evaluator-result `e1_*` lines 2 to 4 | pass |
| compare_i | match (files 416, tree 51cb281c…3aeb, removed 33, mirror files 449) | equals `rehearsal_files/tree_hash/removed/mirror_files` (416, 51cb281c…, 33, 449) | pass |
| compare_j | tree 9f24ec4c…, executables 2, start tree db6e9119…; match | equals `rehearsal_git_tree`, `rehearsal_executables`, `clone_start_tree` | pass |
| release_sha256 | 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842 | same value in `o_published`, `n_assets`, `p_zip` | pass |
| update_json_sha256 | 5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950 | same value in `n_assets`, `o_published`, `p_update_json` | pass |
| tag / mirror_commit / k_remote_main | 1.0.1 -> 3261f0af…, 3261f0af…, 3261f0af… | tag, mirror_commit and k_remote_main are one sha | pass |
| o_published | `latest yes` | present | pass |
| prose sections | Comparisons, Chapter corrections, Deviations, Carry-forwards | all four present; each block's Pass output quoted in a fence | pass |

## Phase 2: published release (public API and git), verbatim

```
--- releases/latest status: 200
{
  "tag_name": "1.0.1",
  "draft": false,
  "prerelease": false,
  "immutable": true,
  "published_at": "2026-11-27T09:36:50Z",
  "assets": [
    {
      "name": "section-editor-kit.zip",
      "state": "uploaded",
      "size": 2018226,
      "digest": "sha256:5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842"
    },
    {
      "name": "update.json",
      "state": "uploaded",
      "size": 4005,
      "digest": "sha256:5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950"
    }
  ]
}
--- releases: status 200; count 2; tags 1.0.1,1.0.0
--- commits status: 200; count: 2
3261f0afa4521f078ff9a1cb78e2a9d3f5a51ca8 parent=7ce46ec948b2961eb50f57d79156a886123e16d8 verified=true reason=valid
7ce46ec948b2961eb50f57d79156a886123e16d8 parent=none verified=true reason=valid
non-noreply author or committer emails: 0
ls-remote exit=0
3261f0afa4521f078ff9a1cb78e2a9d3f5a51ca8	HEAD
3261f0afa4521f078ff9a1cb78e2a9d3f5a51ca8	refs/heads/main
f0264bc46b12a52288c882289f81ee8e2282dead	refs/tags/1.0.0
7ce46ec948b2961eb50f57d79156a886123e16d8	refs/tags/1.0.0^{}
c6562c563a8466a6776344e8f2d3083c77796915	refs/tags/1.0.1
3261f0afa4521f078ff9a1cb78e2a9d3f5a51ca8	refs/tags/1.0.1^{}
```

Judged: all expectations met. `immutable` is exposed and true. Commits are `verified=true`. `ls-remote` lists `HEAD` and `refs/heads/main` at `mirror_commit` (the `HEAD` line is the symref the prompt did not list; same sha), the two tags with peeled lines, nothing else.

## Phase 3: downloads and tree, verbatim

```
--- section-editor-kit.zip
first hop: 302
HTTP/2 302 
HTTP/2 302 
HTTP/2 200 
downloaded sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
--- update.json
first hop: 302
HTTP/2 302 
HTTP/2 302 
HTTP/2 200 
downloaded sha256: 5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950
{
  "version": "1.0.1",
  "package": "https://github.com/worldofth/section-editor-kit/releases/download/1.0.1/section-editor-kit.zip",
  "sha256": "5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842",
  "tested": "7.1",
  "requires": "6.7",
  "requires_php": "8.2",
  "last_updated": "2026-11-26T14:21:52Z"
}
--- package URL
first hop: 302
HTTP/2 302 
HTTP/2 200 
package sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
top-level folders: section-editor-kit 
updater in zip: 1
Update URI lines: 0; Version: 1.0.1
clone commits: 2
clone non-noreply emails: 0
diff exit=0
.github/README.md: equal
.github/SECURITY.md: equal
.github/CONTRIBUTING.md: equal
clone tree: 9f24ec4c5ce02432878389ba5fb0c89b5209e09d
clone executables: 2; tracked: 416
```

The `Update URI lines: 0` is a defect in the prompt's pattern, not the release. The header is column-aligned (`Update URI:` followed by eight spaces), and the pattern expected a single space. A follow-up read of the same served ZIP's main file gave exactly one header line, `14: * Update URI:        https://github.com/worldofth/section-editor-kit` (the only other `Update URI` hit is a prose comment at line 31, which the anchored header pattern does not match). So exactly one `Update URI` header is present.

Judged: both chains end 200 (first hops 302, the 1.0.0 shape); downloaded sha256s equal `release_sha256` and `update_json_sha256`; `version` 1.0.1; package URL as expected, chain 302 then 200, package sha256 and the `sha256` field both equal `release_sha256`; only top folder `section-editor-kit`; `GitHubUpdater.php` present; `Version: 1.0.1`; clone has 2 commits, no non-noreply email; `diff exit=0`; three `.github` files equal; clone tree `9f24ec4c…` = `rehearsal_git_tree`, executables 2, tracked 416.

## Phase 4: the wporg build, by content

```
-rw-r--r-- 1 tom tom 2013455 Nov 27 09:09 build/wporg/section-editor-kit.zip
mtime 2026-11-27 09:09:45.399083958 +0000
wporg sha256: 5d432c84ea8082446899c3d4052cfd9ca2c88496288bd3fc721bf2b39662644c
entries: 475
includes/Updater entries: 0
Update URI header lines: 0
Update URI any: 1
```

sha256 equals `wporg_sha256`; the build was not rebuilt since (mtime precedes the 09:27 push); 475 entries as recorded; no `includes/Updater/` entry; no `Update URI` header (the one `any` hit is the same prose comment as in the github build).

## Phase 5: installed GitHub-channel 1.0.1 in a throwaway WordPress

1. Port 8089 check printed nothing.
2. `up`: `exit=0`; WordPress 7.1.2 at `http://127.0.0.1:8089`; egress to api.freemius.com HTTP 200.
3. Install from the stable URL (WordPress itself fetched it), `exit=0`:

```
Downloading installation package from https://github.com/worldofth/section-editor-kit/releases/latest/download/section-editor-kit.zip...
Unpacking the package...
Installing the plugin...
Plugin installed successfully.
Activating 'section-editor-kit'...
Plugin 'section-editor-kit' activated.
Success: Installed 1 of 1 plugins.
```

4. Plugin list and folders:

```
name	status	version
akismet	inactive	5.7.2
hello	inactive	1.7.2
section-editor-kit	active	1.0.1
akismet,section-editor-kit
```

5. No update (transient deleted first, then a live fetch):

```
Success: Transient deleted.
no_update 1.0.1 slug=section-editor-kit
name	version	update
akismet	5.7.2	none
hello	1.7.2	none
section-editor-kit	1.0.1	none
```

6. View details, server side: `Section Editor Kit 1.0.1 sections=description,changelog`.
7. View details, browser. `siteurl` confirmed `http://127.0.0.1:8089`. Logged in as a throwaway administrator `sekverify` with a runtime-generated password in a `chmod 600` scratch file (deleted afterwards), Plugins page, clicked "More information about Section Editor Kit" (the row's details link, ref `e91`). The modal rendered: title "Section Editor Kit", Description tab with the readme text, sidebar Version 1.0.1, Author Tom Hopkins, Requires WordPress 6.7 or higher, Compatible up to 7.1, Requires PHP 8.2 or higher, Plugin Homepage link. The Changelog tab was verified by opening the modal's own iframe URL (`plugin-install.php?tab=plugin-information&plugin=section-editor-kit&section=changelog&TB_iframe=true`) in the same logged-in session (the iframe could not be targeted through `snapshot -i`); the changelog shows the `1.0.1` entry (renamed `sek` to `sekeditor`; GitHub-release copies find later updates; Yoast integration fix) and `1.0.0 The first public release.`
8. Teardown: `down` exit 0 (`down: no sek-pro-sandbox container, no volume, port 8089 refuses`); `curl: (7) Failed to connect to 127.0.0.1:8089 after 0 ms: Could not connect to server`, `000`, `curl exit=7`; `docker ps --filter name=sek-pro-sandbox` empty; `ss -ltn 'sport = :8089'` empty. The scratch password file was deleted.

Screenshots (all under `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-3-6/handoffs/screenshots/`):

- `verify-01-plugins-list.png`
- `verify-02-details-modal.png` (modal, Description tab)
- `verify-03-changelog-tab.png` (the same details page, Changelog section)

## Phase 6: nothing exposed, nothing else changed

```
4
control exit=0
task folder exit=1
```

The control printed 4; the task-folder sweep printed nothing (exit 1). `git status --porcelain` listed only this task's `handoffs/` (the index, the five result and reflection files, `rehearse-release.sh`, `screenshots/`); no Block D/E file is dirty (their work is in commit `f3e071fb`, HEAD unchanged). `docs-site` and `marketing-site` are clean. The sweep was run before this file was written; my own files quote no secret, token or personal address.

## Findings

Blocking: none.

Low (informational, not a release defect):

1. The prompt's `Update URI` pattern (`^ \* Update URI: https://…`) assumes a single space; the shipped header is column-aligned, so the check printed `0`. The release has exactly one header line. A future copy of this fence needs `Update URI:\s+https://…`.
2. The details modal (sandbox WordPress 7.1.2) shows "Warning: This plugin has not been tested with your current version of WordPress". The readme and `update.json` say `Tested up to: 7.1`, and core compares the full version (7.1.2) against `7.1`. This does not affect the spec requirement (no update, working View details) and the readme matches the spec's `Tested up to` rule; it is worth a look at the next release or in psl-6-4 (the wp.org directory handles `Tested up to` by its own rule).
3. `wp user create --prompt=user_pass` echoed the generated throwaway password to the Bash tool output (WP-CLI prints the prompt answer when stdin is not a terminal). It lived only in this disposable sandbox, which is destroyed, and no file records it. Any later copy of this step could add `--porcelain` handling or redirect that output to `/dev/null`.

For psl-3-review: the Phase 5 `live` scenario carried from psl-3-3 is closed by steps 3 to 7 above (stable-URL install, live `update.json` fetch, `no_update`, working View details), run against the published 1.0.1. Findings 1 to 3 above are chapter and prompt notes; the Update URI fence note belongs with the verify prompt template.

For psl-4-2: nothing new beyond the execute-result's reproducibility values, all re-confirmed from public surfaces (github ZIP `5c5346f7…`, `update.json` `5628f9bf…`, mirror commit `3261f0af…`, tree `9f24ec4c…`, wporg `5d432c84…`).

For psl-6-4: the wporg build was verified by content (475 entries, no updater, no `Update URI` header), sha256 `5d432c84ea8082446899c3d4052cfd9ca2c88496288bd3fc721bf2b39662644c`; see Low finding 2 on `Tested up to`.

iteration: 1
