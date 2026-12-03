verdict: pass
next_step: documentation
precondition_script: exit=0; PRECONDITION: both platform hosts redirect
kit_zip_live_sha256: 28fd5c405922937c68230c8995b0c2d1d984dc0d29b5135b8cfab6aea63b2041
kit_zip_committed_sha256: 28fd5c405922937c68230c8995b0c2d1d984dc0d29b5135b8cfab6aea63b2041
served_diff: 20 pages compared (marketing 2, docs 18); 20 pages exit 0
check_prefix_docs: [check-prefix] clean: 0 hits (1161 files scanned, 64 binary skipped); exit=0
noindex_on: mkt yes; docs yes

# Verify Result: psl-5-3, iteration 1

## Phase 1: the record

| field | value | check | result |
|---|---|---|---|
| decision | deviated | finished run with two pre-approved Block B step 2 variants | ok |
| maker_reply | "finished" | recorded on next line | ok |
| routing | verify | | ok |
| preconditions | psl-5-1/5-2 passed, hand-overs cited with lines, each repo main and behind 0, unpushed lists, non_noreply empty | all five items cited | ok |
| usage_rule | last reading 2026-11-20, 373.1 MB of 100GB, 3 of 300 minutes, below 50% | no reading owed | ok |
| mkt_/docs_ origin_main_before | 72f3a68 / 43713f1 | short hash | ok |
| *_block_a_exit, b2, b3, b5, block_c, live_check, d2 exits | all 0, both sites | | ok |
| *_block_a_head, *_status_match | b5964c3 / c79f47b; yes | | ok |
| *_block_c_planned_deploys | 1 / 1 | | ok |
| fences quoted, fence files | each output in a fenced block; `build/release-run/psl-5-3/` holds every .sh and .log named | | ok |
| branch, branch_commits, pull_request, deploy_preview_url | psl-5-site-launch-prep; 3 / 4 commits; PR 5 / 2; both preview URLs | set | ok |
| preview_content | home 200 yes, source URL count 1, kit sha equal (mkt); 200 yes, needle 18, source count 1 (docs) | all yes | ok |
| *_block_c_commits | equal to branch_commits, behind 0 | | ok |
| *_block_d_route | 1 / 1 | | ok |
| *_production_deploy | 2026-12-02 published, deploy URLs | date and published | ok |
| *_deploy_log_noindex_line | "read by the maker ... matches the launch state (SITE_NOINDEX=true)" | the exact line is paraphrased, not quoted | ok (Low 1) |
| *_d2_after | main; HEAD = origin/main; ls-remote empty; clean | | ok |
| expect_noindex | yes (both) | | ok |
| production_deploys_this_task | 2 | | ok |
| mkt_purge_workflow_last_run | none since the deploy (Dec 1 21:30 GMT success, pre-v5) | report-only | ok |
| sections | Chapter corrections, Observations, Deviations present; D1 and D2 each pre_approved true, budget_counted false, fence as run, `switch -c`, no add/commit | | ok |
| chapter_departures | 2 = count of D{n} | | ok |

## Phase 2: repos and sweep

Commands run in a scratch script (`fetch origin`, then per site). Output as printed:

```
--- marketing-site
anc b5964c3 exit=0
anc 6739371 exit=0
anc 63b529e exit=0
head: main
d94895f99ef8bcaedbffb77e24cdf4502ed90dce
d94895f99ef8bcaedbffb77e24cdf4502ed90dce
branchref exit=1
d94895f99ef8bcaedbffb77e24cdf4502ed90dce	refs/heads/main
porcelain:
non-noreply=
--- docs-site
anc c79f47b exit=0
anc f03fef3 exit=0
anc 4854cb1 exit=0
anc a80ed71 exit=0
head: main
9306f49c782f0341629c785b5f81af7f09b37800
9306f49c782f0341629c785b5f81af7f09b37800
branchref exit=1
9306f49c782f0341629c785b5f81af7f09b37800	refs/heads/main
porcelain:
non-noreply=
```

`rg -vc` printed nothing (no non-noreply address) on both ranges. `npm run check:prefix -- --include-docs`:

```
[check-prefix] clean: 0 hits (1161 files scanned, 64 binary skipped)
exit=0
```

## Phase 3: live sites

Precondition script (launch.md Block B fence, run verbatim):

```
ok: https://sek-marketing-site.netlify.app/ answers 301 to https://www.sectioneditorkit.com/
ok: https://sek-docs-site.netlify.app/ answers 301 to https://docs.sectioneditorkit.com/
ok: actions/checkout is on @v5
ok: actions/setup-node is on @v5
PRECONDITION: both platform hosts redirect
exit=0
```

Deep-path redirects:

```
first 301 -> https://docs.sectioneditorkit.com/getting-started/download/
final 200 hops=1 https://docs.sectioneditorkit.com/getting-started/download/
first 301 -> https://www.sectioneditorkit.com/privacy/
final 200 hops=1 https://www.sectioneditorkit.com/privacy/
```

Source links (anchors with the source URL inside the footer / `aria-label="Section Editor Kit sites"` nav): marketing `/` 1, marketing `/privacy/` 1, docs `/` 1, docs `/defining-sections/render-sections-template-tag/` 1. Source URL: first status 200 (no redirect), final 200.

Kit ZIP: HTTP 200; live sha256 equals `marketing-site/public/downloads/starterkit-kit.zip` at `origin/main` and in the working tree (`28fd5c40…2041`); differs from the pre-deploy `8b930499…`.

Builds at HEAD = origin/main: marketing `10 page(s) built`, docs `36 page(s) built`, both exit 0; `git status --porcelain` empty after each build.

Served-text diff (strip.mjs, live vs fresh build):

| site | page | live lines | local lines | exit |
|---|---|---|---|---|
| marketing | / | 55 | 55 | 0 |
| marketing | /privacy/ | 61 | 61 | 0 |
| docs | / | 50 | 50 | 0 |
| docs | /changelog/ | 176 | 176 | 0 |
| docs | /getting-started/download/ | 288 | 288 | 0 |
| docs | /reference/field-types-catalogue/ | 786 | 786 | 0 |
| docs | /reference/json-schema/ | 199 | 199 | 0 |
| docs | /defining-sections/render-sections-template-tag/ | 340 | 340 | 0 |
| docs | /defining-sections/render-pipeline/ | 424 | 424 | 0 |
| docs | /getting-started/demo-sections/ | 385 | 385 | 0 |
| docs | /getting-started/install/ | 283 | 283 | 0 |
| docs | /getting-started/your-first-section/ | 604 | 604 | 0 |
| docs | /core-concepts/handles-and-blade/ | 388 | 388 | 0 |
| docs | /core-concepts/config-as-source-of-truth/ | 152 | 152 | 0 |
| docs | /core-concepts/global-sections/ | 156 | 156 | 0 |
| docs | /core-concepts/reconciliation/ | 172 | 172 | 0 |
| docs | /core-concepts/sections-and-fields/ | 245 | 245 | 0 |
| docs | /defining-sections/config-and-yaml/ | 435 | 435 | 0 |
| docs | /schema-evolution/reconciliation-in-depth/ | 343 | 343 | 0 |
| docs | /schema-evolution/mass-migration/ | 241 | 241 | 0 |

I compared stripped text only, not raw markup, so no raw differences were named.

Old names in served docs (stripped live text, all 18 docs pages): two hits, both on `/changelog/` in the 1.0.1 rename notice ("A theme that calls `sek()` or `sek_render_sections()` must call `sekeditor()`"): `changelog_.txt:97:sek()` and `:99:sek_render_sections()`. No other page has a hit. These are the allowlisted `rename-notice-old-calls` pair.

Headers: all 20 fetched pages (both hosts) carry `x-robots-tag: noindex` and `strict-transport-security`, and none carries `set-cookie`.

Workflow: `git -C marketing-site show origin/main:.github/workflows/purge-form-submissions.yml | rg -n 'uses:'` prints `32: actions/checkout@v5` and `33: actions/setup-node@v5`. The record's `mkt_purge_workflow_last_run` is "none since the deploy" (Dec 1 21:30 GMT, before the merge).

## Phase 4: nothing exposed

```
6
control exit=0
handoffs exit=1
build exit=1
```

The control hit all 6 planted lines. The handoffs and `build/release-run/psl-5-3/` (swept with `--hidden -uu`) have no hit.

## Phase 5: scope

`git status --porcelain` lists `M .../psl-5-3/handoffs/index.yaml` and `?? .../psl-5-3/handoffs/runbook-result-1.md` (this task's handoffs only; this verify result and the reflection are added after the status read).

## Findings

None that block. Low 1: the two `deploy_log_noindex_line` entries paraphrase the maker's confirmation instead of quoting the line `noindex header applied to dist/_headers (SITE_NOINDEX=true)`. The maker read the log, and the live `x-robots-tag: noindex` on both hosts agrees, so this is not an `iterate`. Low 2: the Block A, C, D and D2 Records do not each state "no label or menu path differed" (only Block B step 4 does). No difference is reported anywhere.

For psl-5-review: the first `@v5` run of `purge-form-submissions` is still to be read by the maker (the workflow file on `origin/main` names `@v5`; the only run on record, Dec 1 21:30 GMT, predates the deploy).
For psl-6-1: both hosts still send `x-robots-tag: noindex` (verified live 2026-12-02); the Block B precondition holds.
