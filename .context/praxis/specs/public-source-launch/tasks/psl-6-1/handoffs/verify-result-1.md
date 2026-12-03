verdict: pass
next_step: documentation

precondition_rerun: exit=0; PRECONDITION: both platform hosts redirect; 18 lines
check_rerun: exit=0; NOINDEX OFF: no x-robots-tag on either host; 21 lines
sitemap_domain: mkt 7 urls (1 sitemap); docs 35 urls (1 sitemap); x-robots-tag hits 0; meta noindex hits 0
article_meta_noindex: ok (200, no x-robots-tag, exactly one robots noindex meta)
robots_txt_open: mkt yes; docs yes
platform_hosts: mkt 301 -> https://www.sectioneditorkit.com/privacy/ (final 200); docs 301 -> https://docs.sectioneditorkit.com/getting-started/download/ (final 200)
check_prefix: [check-prefix] clean: 0 hits (1040 files scanned, 31 binary skipped); exit=0

# Verifier result: psl-6-1 (iteration 1)

Run date 2026-12-02. Read-only: GETs only, no file edited apart from this handoff and the process reflection. Scratch directory `/tmp/tmp.uuE1wu7kLE`.

## Phase 1: the record is complete

| field | value | check | result |
|---|---|---|---|
| decision / maker_reply / routing | `done`; reply on line 2 ("none yet\nfinished"); `verify` | `deviated` iff a `D{n}`: `## Deviations` is "None." | ok |
| preconditions | psl-5-review passed; inbound notes presented: 4 | cites the pass and the notes (:97 to :100 of session-037) | ok |
| usage_rule | last reading 2026-11-20 (373.1 MB / 100GB; 3 / 300 build minutes); below 50% | names date and figures, below 50%, no reading owed | ok |
| precondition_exit / check_exit | 0 / 0 | 0 | ok |
| precondition_last_line / check_last_line | `PRECONDITION: both platform hosts redirect` / `NOINDEX OFF: no x-robots-tag on either host` | exact | ok |
| precondition_fence_lines / check_fence_lines | 18 / 21 | non-zero; my extraction matches (18, 21) | ok |
| mkt_site_noindex_before / after | Production true; Previews true; Branch true / Production false; Previews true; Branch true | all three contexts; after Production false, others true | ok |
| docs_site_noindex_before / after | same values | same | ok |
| mkt_redeploy / docs_redeploy | 2026-12-02 published; Deploys > Trigger deploy > "Deploy project" (each) | date, published, trigger path | ok |
| mkt_deploy_log_line / docs_deploy_log_line | `[sek-site-headers] noindex header not applied (SITE_NOINDEX is not "true")` with time prefixes | contains the exact required text | ok |
| production_builds_this_task | 2 | 2 | ok |
| check_404_only_fail | no | `no` | ok |
| article_meta_noindex | ok | `ok` | ok |
| platform_hosts_after | mkt 301 -> https://www.sectioneditorkit.com/; docs 301 -> https://docs.sectioneditorkit.com/ | both 301 to custom domains | ok |
| mkt_purge_workflow_v5_run | none yet (carried to psl-6-4) | recorded, with a `For psl-6-4:` carry-forward | ok (report-only) |
| chapter_departures / chapter_corrections | 0 / 0 | sections read "None." (0 lines) | ok |
| prose sections | Chapter corrections, Observations, Deviations, Carry-forwards present; both fence logs quoted with files under `build/release-run/psl-6-1/` | Block B and Block E Record items all present (date, precondition output, set-to-false in which contexts, two deploy dates, script output, menu paths) | ok |

## Phase 2: fences re-run, and the sweep

Extracted by heading (`## Block B: Official launch`, line 124) and fence markers; both byte-identical (`cmp`) to the maker's `launch-B-precondition.sh` and `launch-B-check.sh`.

```
fence1 wc=18 last=echo "PRECONDITION: both platform hosts redirect"
fence2 wc=21 last=echo "NOINDEX OFF: no x-robots-tag on either host"
exit=0
ok: https://sek-marketing-site.netlify.app/ answers 301 to https://www.sectioneditorkit.com/
ok: https://sek-docs-site.netlify.app/ answers 301 to https://docs.sectioneditorkit.com/
ok: actions/checkout is on @v5
ok: actions/setup-node is on @v5
PRECONDITION: both platform hosts redirect
exit=0
ok: https://www.sectioneditorkit.com/ has no x-robots-tag
ok: https://www.sectioneditorkit.com/robots.txt has no x-robots-tag
ok: https://www.sectioneditorkit.com/sitemap-index.xml has no x-robots-tag
ok: https://www.sectioneditorkit.com/.well-known/security.txt has no x-robots-tag
ok: https://www.sectioneditorkit.com/does-not-exist/ has no x-robots-tag
ok: https://www.sectioneditorkit.com/_astro/Footer.2PC49t2H.css has no x-robots-tag
ok: https://docs.sectioneditorkit.com/ has no x-robots-tag
ok: https://docs.sectioneditorkit.com/robots.txt has no x-robots-tag
ok: https://docs.sectioneditorkit.com/sitemap-index.xml has no x-robots-tag
ok: https://docs.sectioneditorkit.com/.well-known/security.txt has no x-robots-tag
ok: https://docs.sectioneditorkit.com/does-not-exist/ has no x-robots-tag
ok: https://docs.sectioneditorkit.com/_astro/common.KwB3P1FE.css has no x-robots-tag
ok: /article/ keeps its own meta noindex
NOINDEX OFF: no x-robots-tag on either host
```

`npm run check:prefix; echo "exit=$?"`: last line `[check-prefix] clean: 0 hits (1040 files scanned, 31 binary skipped)`, `exit=0`.

## Phase 3: live sites, every page (served bytes)

Sitemaps: marketing `sitemap-index.xml` lists 1 sitemap (`/sitemap-0.xml`) with 7 URLs; docs lists 1 with 35. Every URL is on its own host (off-host count 0 on both).

| host | url | status | x-robots-tag | meta noindex | result |
|---|---|---|---|---|---|
| www | / | 200 | 0 | 0 | ok |
| www | /compare/ | 200 | 0 | 0 | ok |
| www | /contact/ | 200 | 0 | 0 | ok |
| www | /how-it-works/ | 200 | 0 | 0 | ok |
| www | /privacy/ | 200 | 0 | 0 | ok |
| www | /starter-kit/ | 200 | 0 | 0 | ok |
| www | /terms/ | 200 | 0 | 0 | ok |
| www | /robots.txt | 200 | 0 | n/a (0) | ok |
| www | /sitemap-index.xml | 200 | 0 | n/a (0) | ok |
| www | /sitemap-0.xml | 200 | 0 | n/a (0) | ok |
| www | /.well-known/security.txt | 200 | 0 | n/a (0) | ok |
| www | /_astro/Footer.2PC49t2H.css | 200 | 0 | n/a (0) | ok |
| www | /article/ | 200 | 0 | 1 (expected: exactly one) | ok |
| www | /does-not-exist/ | 404 | 0 | 1 (the 404 page's own meta) | ok (weak check passes) |
| docs | / and the 34 other sitemap pages (changelog, core-concepts/6, defining-sections/8, editing/5, getting-started/5, reference/5, schema-evolution/4 with the home page = 35) | 200 each | 0 each | 0 each | ok (35 of 35) |
| docs | /robots.txt | 200 | 0 | n/a (0) | ok |
| docs | /sitemap-index.xml | 200 | 0 | n/a (0) | ok |
| docs | /sitemap-0.xml | 200 | 0 | n/a (0) | ok |
| docs | /.well-known/security.txt | 200 | 0 | n/a (0) | ok |
| docs | /_astro/common.KwB3P1FE.css | 200 | 0 | n/a (0) | ok |
| docs | /does-not-exist/ | 404 | 0 | 0 | ok (weak check passes) |

(The 404 rows printed `FAIL` in my script only because it expects 200; the 404 status and zero `x-robots-tag` are the correct outcome. The `/article/` row printed `FAIL` for the same reason in reverse: its one meta noindex is the required state.) The per-page rows for docs are in the scratch log `/tmp/tmp.uuE1wu7kLE/p3.log`: all 35 sitemap URLs `200 | 0 | 0 | ok`.

robots.txt, both hosts: no `Disallow:` line, `Allow: /`, and `Sitemap: https://<host>/sitemap-index.xml` (marketing `User-agent: *`, `Allow: /`, blank, `Sitemap: https://www.sectioneditorkit.com/sitemap-index.xml`; docs the same without the blank line).

Platform hosts, deep paths:

```
https://sek-docs-site.netlify.app/getting-started/download/ first=301 location: https://docs.sectioneditorkit.com/getting-started/download/ final=200 https://docs.sectioneditorkit.com/getting-started/download/
https://sek-marketing-site.netlify.app/privacy/ first=301 location: https://www.sectioneditorkit.com/privacy/ final=200 https://www.sectioneditorkit.com/privacy/
```

Both home pages: `strict-transport-security` present (count 1 each), `set-cookie` count 0 each.

## Phase 4: nothing exposed

```
6
control exit=0
handoffs exit=1
release-run exit=1
```

The control (six planted lines) printed `6`, exit 0. The six patterns over `handoffs/` (runbook-result and verify-result files) and over `build/release-run/psl-6-1/` (with `-uu`) both exit 1 with no output.

## Phase 5: scope

`git status --porcelain` (monorepo): ` M .context/praxis/specs/public-source-launch/tasks/psl-6-1/handoffs/index.yaml` and `?? .../handoffs/runbook-result-1.md` only (both this task's handoffs). `git -C marketing-site status --porcelain` and `git -C docs-site status --porcelain` empty; `git -C <site> log --oneline origin/main..main` empty for both.

## Findings

None. No iterate or fail finding. Report-only: `mkt_purge_workflow_v5_run` is "none yet", carried to psl-6-4 by the record.

For psl-6-2: noindex is off on both hosts (verified from served bytes across all 7 + 35 sitemap URLs on 2026-12-02), robots.txt stays open on both, and both `*.netlify.app` hosts still 301 to their custom domains, so Search Console can be added.
For psl-6-4: add the first `@v5` run of `purge-form-submissions` (`worldofth/sek-marketing-site` > Actions) to follow-up.md as a read to make (it did not exist on 2026-12-02).
For psl-6-review: `SITE_NOINDEX` is Production `false` (not deleted) on both sites with Deploy Previews and Branch deploys `true`; two production builds spent; `check:prefix` clean at HEAD before the documentation step's `operations/` edits.
