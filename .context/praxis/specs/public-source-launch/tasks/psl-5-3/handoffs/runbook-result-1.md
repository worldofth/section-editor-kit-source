decision: deviated
maker_reply: "finished"
blocks_done: site-deploys A, B, C, D, D2 for marketing-site; A, B, C, D, D2 for docs-site
preconditions: psl-5-1 passed; psl-5-2 passed; both hand-overs present (psl-5-1 documentation-result-1.md:168, psl-5-2 documentation-result-1.md:125); each repo on main, 0 behind origin/main, unpushed commits listed (marketing b5964c3, 6739371, 63b529e; docs c79f47b, f03fef3, 4854cb1, a80ed71); noreply author on every commit to publish (non-noreply count empty in both)
usage_rule: last recorded reading 2026-11-20 (373.1 MB / 100GB; 3 / 300 build minutes); below 50%: no reading required
fence_dir: build/release-run/psl-5-3/
mkt_expect_noindex: yes, live header read 2026-12-01 (`x-robots-tag: noindex` on https://www.sectioneditorkit.com/); launch.md Block B (noindex off) is psl-6-1's
mkt_origin_main_before: 72f3a68
mkt_platform_host_before: 200
mkt_block_a_exit: 0
mkt_block_a_head: b5964c3
mkt_block_a_status_match: yes
mkt_branch: psl-5-site-launch-prep
mkt_branch_commits: b5964c3 [psl-5-2], 6739371 [psl-2-6], 63b529e [gl-review-full]
mkt_b2_exit: 0
mkt_b3_exit: 0
mkt_pull_request: 5
mkt_deploy_preview_url: https://deploy-preview-5--sek-marketing-site.netlify.app
mkt_preview_check: status=200, preview is noindexed; noindex present yes
mkt_b5_exit: 0
mkt_preview_content: home 200 yes; source URL count 1; kit ZIP sha equal yes (28fd5c40…2041)
mkt_branch_deploy_built: no
mkt_block_c_commits: b5964c3, 6739371, 63b529e; behind 0
mkt_block_c_exit: 0
mkt_block_c_planned_deploys: 1
mkt_block_d_route: 1 web merge (merge commit d94895f, parents 72f3a68 b5964c3, 2026-12-02 08:40:28 +0000)
mkt_production_deploy: 2026-12-02 published; https://app.netlify.com/projects/sek-marketing-site/deploys/6b0fd97e2f5b093dafe45f40
mkt_deploy_log_noindex_line: read by the maker ("yes says the noindex line"); matches the launch state (SITE_NOINDEX=true)
mkt_live_check_exit: 0
mkt_platform_host_after: 301; location: https://www.sectioneditorkit.com/
mkt_purge_workflow_last_run: none since the deploy (latest run Dec 1, 21:30 GMT, success, before the 2026-12-02 08:40 merge, so on the pre-v5 actions; actions at v5 no)
mkt_d2_exit: 0
mkt_d2_after: HEAD branch main; HEAD = origin/main d94895f; ls-remote empty yes; status clean yes
docs_expect_noindex: yes, live header read 2026-12-01 (`x-robots-tag: noindex` on https://docs.sectioneditorkit.com/); launch.md Block B is psl-6-1's
docs_origin_main_before: 43713f1
docs_platform_host_before: 200
docs_block_a_exit: 0
docs_block_a_head: c79f47b
docs_block_a_status_match: yes
docs_branch: psl-5-site-launch-prep
docs_branch_commits: c79f47b [psl-5-2], f03fef3 [psl-5-1], 4854cb1 [psl-3-5], a80ed71 [psl-2-5]
docs_b2_exit: 0
docs_b3_exit: 0
docs_pull_request: 2
docs_deploy_preview_url: https://deploy-preview-2--sek-docs-site.netlify.app/
docs_preview_check: status=200, preview is noindexed; noindex present yes
docs_b5_exit: 0
docs_preview_content: 200 yes; needle sekeditor_render_sections count 18 on /defining-sections/render-sections-template-tag/; source URL count 1 on /
docs_branch_deploy_built: no
docs_block_c_commits: c79f47b, f03fef3, 4854cb1, a80ed71; behind 0
docs_block_c_exit: 0
docs_block_c_planned_deploys: 1
docs_block_d_route: 1 web merge (merge commit 9306f49, parents 43713f1 c79f47b, 2026-12-02 08:48:30 +0000)
docs_production_deploy: 2026-12-02 published; https://app.netlify.com/projects/sek-docs-site/deploys/6b0fdb60fd43733da61f01f3
docs_deploy_log_noindex_line: read by the maker ("yes no index line is still there as always"); matches the launch state (SITE_NOINDEX=true)
docs_live_check_exit: 0
docs_platform_host_after: 301; location: https://docs.sectioneditorkit.com/
docs_d2_exit: 0
docs_d2_after: HEAD branch main; HEAD = origin/main 9306f49; ls-remote empty yes; status clean yes
production_deploys_this_task: 2
chapter_departures: 2
chapter_corrections: 0
routing: verify

# psl-5-3 runbook result, iteration 1

The maker ran every push, pull request, merge, GitHub branch deletion and Netlify read, and ran Block B steps 2 and 3, Block C step 3 and Block D2 step 2 as fence files. The orchestrator ran Block A (Who: maker or AI) on the maker's go, the read-only Block B step 5 check and preview content read, the read-only Block D live check and platform-host read, and the read-only D2 confirmations. Every fence is written placeholder-substituted under `build/release-run/psl-5-3/` with its `.log` beside it.

## Preflight

Iteration 1: `handoffs/index.yaml` had `entries: []`.

- `tasks/index.yaml`: `psl-5-1` `status: passed` (line 698), `psl-5-2` `status: passed` (line 722).
- Hand-overs: `tasks/psl-5-1/handoffs/documentation-result-1.md:168` `## For psl-5-3` (docs `<LIVE_CHECK_PATH>` `/defining-sections/render-sections-template-tag/`, `<LIVE_CHECK_NEEDLE>` `sekeditor_render_sections`, rename-page list); `tasks/psl-5-2/handoffs/documentation-result-1.md:125` `## For psl-5-3` (both sites `/` with the source URL needle; the two redirect rule lines).
- Repo state, read 2026-12-01 after `git -C <site> fetch origin`:

```
--- marketing-site
main
behind=0
unpushed:
b5964c3 [psl-5-2]: feat - Link the source repo, redirect the platform host, bump purge actions to v5
6739371 [psl-2-6]: chore - Rebuild starter-kit ZIP for the sekeditor rename
63b529e [gl-review-full]: test - Assert the AWS purposes clause in privacy test
origin_main=72f3a68
heads:
72f3a68fe887262b56214a6253179a1c726924b9	refs/heads/main
porcelain_lines=0
non_noreply=
--- docs-site
main
behind=0
unpushed:
c79f47b [psl-5-2]: feat - Link the source repo and redirect the platform host
f03fef3 [psl-5-1]: docs - Rename the documented API to sekeditor and refresh the field reference
4854cb1 [psl-3-5]: docs - Add the 1.0.1 changelog entry
a80ed71 [psl-2-5]: chore - Rename admin page slugs in screenshot manifest
origin_main=43713f1
heads:
43713f1a9c13df81851bbbea448217d6441b3eea	refs/heads/main
porcelain_lines=0
non_noreply=
```

- Usage cadence: `.context/praxis/specs/archive/go-live/tasks/gl-8-review/handoffs/human-decision-result-1.md:44` "Bandwidth 373.1 MB of 100GB account-wide; build minutes 3 of 300 account-wide". No later reading in this spec's records (`rg` over `progress/` returned no Block H reading). Below 50% on both meters, so per `operations/site-deploys.md` opening rules ("a deploy needs a Block H reading before it only when the last recorded reading was at or over 50% of either meter") no reading was taken and none is a departure.
- Noindex: the register sweep `rg -n 'launch.md Block B|SITE_NOINDEX' progress/` returned no hit; the live headers read:

```
www.sectioneditorkit.com: x-robots-tag: noindex
docs.sectioneditorkit.com: x-robots-tag: noindex
```

- Platform hosts before: `sek-marketing-site 200`, `sek-docs-site 200`.
- Live kit ZIP before: sha256 `8b930499f579c9da…`; committed `28fd5c405922937c…`.
- Node: `v24.9.0`, both `.nvmrc` `v24.9.0`.
- Open notes presented to the maker: `session-035.md:55` `[psl-5-2 → psl-5-3]` (deploy both sites, both `*.netlify.app` hosts must answer 301, each `/` carries the source URL, first `@v5` workflow run to read) and `session-035.md:69` `[psl-5-1 → psl-5-3]` (deploy docs from the main containing psl-5-1; no slug redirect; live check path and needle).
- `<BRANCH>`: proposed `psl-5-site-launch-prep` for both repos; the maker: "yes to both" (which also gave the go for marketing-site Block A).

## marketing-site

### site-deploys Block A

Fence `build/release-run/psl-5-3/marketing-site-A-1.sh`, run by the orchestrator on the maker's go; `exit=0`. From the log:

```
branch: main
status before the gates:

- 0 errors
 Test Files  6 passed (6)
      Tests  148 passed (148)
[build] Complete!
status after the gates:

```

Head `b5964c3`; both status listings empty (match).

### site-deploys Block B

Step 2, pre-approved variant (D1), `marketing-site-B-2.sh`, maker-run, `exit=0`:

```
Switched to a new branch 'psl-5-site-launch-prep'
b5964c3 [psl-5-2]: feat - Link the source repo, redirect the platform host, bump purge actions to v5
6739371 [psl-2-6]: chore - Rebuild starter-kit ZIP for the sekeditor rename
63b529e [gl-review-full]: test - Assert the AWS purposes clause in privacy test
commit b5964c3bc4d05cdfda593e4f610306c75b5e8c77
```

followed by the `log -1 --stat` of `b5964c3` (5 files changed, 63 insertions, 4 deletions).

Step 3, `marketing-site-B-3.sh`, maker-run, `exit=0`:

```
To github.com:worldofth/sek-marketing-site.git
 * [new branch]      psl-5-site-launch-prep -> psl-5-site-launch-prep
branch 'psl-5-site-launch-prep' set up to track 'origin/psl-5-site-launch-prep'.
```

Step 4: the maker opened pull request 5; Deploy Preview `https://deploy-preview-5--sek-marketing-site.netlify.app`. Pushed branch alone built: "no". Labels differed: "no".

Step 5, `marketing-site-B-5.sh`, orchestrator, `exit=0`:

```
https://deploy-preview-5--sek-marketing-site.netlify.app status=200
preview is noindexed
```

Preview content read, `marketing-site-B-5-content.sh`, orchestrator, `exit=0`:

```
home status=200
source URL occurrences on /: 1
kit ZIP status=200
committed kit sha256: 28fd5c405922937c68230c8995b0c2d1d984dc0d29b5135b8cfab6aea63b2041
preview kit sha256:   28fd5c405922937c68230c8995b0c2d1d984dc0d29b5135b8cfab6aea63b2041
kit ZIP sha equal: yes
```

The maker's visual check of the preview: "yes looked good".

### site-deploys Block C

Step 1: last reading 2026-11-20, below 50%; no reading. Step 2: one production deploy planned. Step 3, `marketing-site-C-3.sh`, maker-run, `exit=0`:

```
commits on psl-5-site-launch-prep that are not on origin/main:
b5964c3 [psl-5-2]: feat - Link the source repo, redirect the platform host, bump purge actions to v5
6739371 [psl-2-6]: chore - Rebuild starter-kit ZIP for the sekeditor rename
63b529e [gl-review-full]: test - Assert the AWS purposes clause in privacy test
commits on origin/main that psl-5-site-launch-prep lacks: 0
```

Equal to the preflight's unpushed list.

### site-deploys Block D

Route: "web" (route 1). Merge commit read by the orchestrator after `git -C marketing-site fetch origin`:

```
d94895f 72f3a68 b5964c3 2026-12-02 08:40:28 +0000 Merge pull request #5 from worldofth/psl-5-site-launch-prep
```

Production deploy: published 2026-12-02, `https://app.netlify.com/projects/sek-marketing-site/deploys/6b0fd97e2f5b093dafe45f40`. Noindex log line: the maker, "yes says the noindex line".

Live check, `marketing-site-D-live.sh` (`<LIVE_HOST>` `www.sectioneditorkit.com`, `<LIVE_CHECK_PATH>` `/`, `<LIVE_CHECK_NEEDLE>` the source URL, `<EXPECT_NOINDEX>` `yes`), orchestrator, `exit=0`:

```
https://www.sectioneditorkit.com/ status=200
x-robots-tag noindex present: yes (expected: yes)
```

Platform host, `marketing-site-D-platform-host.sh`, orchestrator, `exit=0`:

```
301
location: https://www.sectioneditorkit.com/
```

Live kit ZIP after: sha256 `28fd5c405922937c…` (was `8b930499…`).

Purge workflow (maker read on GitHub Actions): "Dec 1, 21:30 GMT success [purge-form-submissions] DONE: listed 2 verified and 3 spam, 0 older than 180 days, 0 deleted". That run predates the 2026-12-02 08:40 merge, so it ran on the pre-v5 actions: none since the deploy.

### site-deploys Block D2

Step 1: the maker deleted the branch on GitHub after the merge ("i've deleted the branch after merge"). Step 2, `marketing-site-D2-2.sh`, maker-run, `exit=0`:

```
 - [deleted]         (none)     -> origin/psl-5-site-launch-prep
Switched to branch 'main'
Updating b5964c3..d94895f
Fast-forward
Deleted branch psl-5-site-launch-prep (was b5964c3).
branch: main
main = origin/main: d94895f
```

Orchestrator's read-only confirmation: `rev-parse --abbrev-ref HEAD` `main`; `rev-parse HEAD origin/main` both `d94895f99ef8bcaedbffb77e24cdf4502ed90dce`; `ls-remote --heads origin psl-5-site-launch-prep` empty; `status --porcelain` empty.

## docs-site

### site-deploys Block A

Fence `build/release-run/psl-5-3/docs-site-A-1.sh` (the marketing fence with only `site="docs-site"`), orchestrator, `exit=0`:

```
branch: main
status before the gates:

- 0 errors
 Test Files  6 passed (6)
      Tests  181 passed (181)
[build] 36 page(s) built in 1.56s
status after the gates:

```

Head `c79f47b`; both listings empty (match); no `_generated/*.mdx` rewritten.

### site-deploys Block B

Step 2, pre-approved variant (D2), `docs-site-B-2.sh`, maker-run, `exit=0`:

```
Switched to a new branch 'psl-5-site-launch-prep'
c79f47b [psl-5-2]: feat - Link the source repo and redirect the platform host
f03fef3 [psl-5-1]: docs - Rename the documented API to sekeditor and refresh the field reference
4854cb1 [psl-3-5]: docs - Add the 1.0.1 changelog entry
a80ed71 [psl-2-5]: chore - Rename admin page slugs in screenshot manifest
commit c79f47ba334793e859b5f028ecff0f60a09e2587
```

Step 3, `docs-site-B-3.sh`, maker-run, `exit=0`:

```
To github.com:worldofth/sek-docs-site.git
 * [new branch]      psl-5-site-launch-prep -> psl-5-site-launch-prep
branch 'psl-5-site-launch-prep' set up to track 'origin/psl-5-site-launch-prep'.
```

Step 4: pull request 2; Deploy Preview `https://deploy-preview-2--sek-docs-site.netlify.app/`. Pushed branch alone built: "no it never does, it only builds after the pull request is created, so you don't need to keep asking this". Labels differed: "no".

Step 5, `docs-site-B-5.sh`, orchestrator, `exit=0`:

```
https://deploy-preview-2--sek-docs-site.netlify.app/ status=200
preview is noindexed
```

Preview content read, `docs-site-B-5-content.sh`, orchestrator, `exit=0`:

```
home status=200
source URL occurrences on /: 1
/defining-sections/render-sections-template-tag/ status=200
sekeditor_render_sections occurrences: 18
```

The maker's visual check: "yes looks good".

### site-deploys Block C

Step 1: no reading (as for marketing). Step 2: one production deploy. Step 3, `docs-site-C-3.sh`, maker-run, `exit=0`:

```
commits on psl-5-site-launch-prep that are not on origin/main:
c79f47b [psl-5-2]: feat - Link the source repo and redirect the platform host
f03fef3 [psl-5-1]: docs - Rename the documented API to sekeditor and refresh the field reference
4854cb1 [psl-3-5]: docs - Add the 1.0.1 changelog entry
a80ed71 [psl-2-5]: chore - Rename admin page slugs in screenshot manifest
commits on origin/main that psl-5-site-launch-prep lacks: 0
```

Equal to the preflight's unpushed list.

### site-deploys Block D

Route: "web" (route 1). Merge commit:

```
9306f49 43713f1 c79f47b 2026-12-02 08:48:30 +0000 Merge pull request #2 from worldofth/psl-5-site-launch-prep
```

Production deploy: published 2026-12-02, `https://app.netlify.com/projects/sek-docs-site/deploys/6b0fdb60fd43733da61f01f3`. Noindex log line: the maker, "yes no index line is still there as always".

Live check, `docs-site-D-live.sh` (`<LIVE_HOST>` `docs.sectioneditorkit.com`, `<LIVE_CHECK_PATH>` `/defining-sections/render-sections-template-tag/`, `<LIVE_CHECK_NEEDLE>` `sekeditor_render_sections`, `<EXPECT_NOINDEX>` `yes`), orchestrator, `exit=0`:

```
https://docs.sectioneditorkit.com/defining-sections/render-sections-template-tag/ status=200
x-robots-tag noindex present: yes (expected: yes)
```

Platform host, `docs-site-D-platform-host.sh`, orchestrator, `exit=0`:

```
301
location: https://docs.sectioneditorkit.com/
```

### site-deploys Block D2

Step 1: branch deleted on GitHub by the maker. Step 2, `docs-site-D2-2.sh`, maker-run, `exit=0`:

```
 - [deleted]         (none)     -> origin/psl-5-site-launch-prep
   43713f1..9306f49  main       -> origin/main
Switched to branch 'main'
Updating c79f47b..9306f49
Fast-forward
Deleted branch psl-5-site-launch-prep (was c79f47b).
branch: main
main = origin/main: 9306f49
```

Orchestrator's read-only confirmation: `main`; `rev-parse HEAD origin/main` both `9306f49c782f0341629c785b5f81af7f09b37800`; `ls-remote` empty; `status --porcelain` empty.

## Chapter corrections

None.

## Observations

- `operations/site-deploys.md` Block B Record asks "whether a pushed branch alone also built (a branch deploy)". The maker, at docs-site step 4: "no it never does, it only builds after the pull request is created, so you don't need to keep asking this". The Block B source paragraph already records this from gl-7.5-2 ("a pushed branch alone built nothing on these sites"); psl-5-3 confirms it on both sites again. The maker considers the Record item settled; dropping or rewording it is a chapter edit for the documentation step (prose and Record wording outside a fence, so it does not unrun Block B).
- Route 1 web merges on both sites made merge commits (`d94895f`, `9306f49`), as the Block D route 1 text says.
- The marketing purge workflow's latest run (Dec 1, 21:30 GMT, success) predates the deploy; the first `@v5` run comes on the next schedule.

## Deviations

- D1: marketing-site Block B step 2 ran in the pre-approved variant (maker decision at task creation, 2026-12-01): every change was already committed on local `main`, so the `add` and `commit` lines were replaced with `git -C "$site" log --oneline origin/main..HEAD`, keeping `set -euo pipefail`, the `cd`, `site=`, both guards, `switch -c` and `log -1 --stat`. Fence as run: `build/release-run/psl-5-3/marketing-site-B-2.sh`; `exit=0`.
  - pre_approved: true
  - budget_counted: false
- D2: docs-site Block B step 2 ran in the same pre-approved variant. Fence as run: `build/release-run/psl-5-3/docs-site-B-2.sh` (the marketing fence with only `site="docs-site"`); `exit=0`.
  - pre_approved: true
  - budget_counted: false

## Carry-forwards

For psl-5-review: both sites deployed 2026-12-02 (marketing merge `d94895f`, docs merge `9306f49`); both platform hosts answer 301 to their custom domains; the marketing purge workflow has not yet run on `@v5` (latest run Dec 1, 21:30 GMT, before the deploy).
For psl-6-1: both live hosts still send `x-robots-tag: noindex` and both deploy logs carry the `SITE_NOINDEX=true` line; turning noindex off (`operations/launch.md` Block B) is psl-6-1's, and its precondition (both `*.netlify.app` hosts answer 301; each `/` carries `https://github.com/worldofth/section-editor-kit-source`) now holds.
