decision: done
maker_reply: "none yet\nfinished"
blocks_done: launch B precondition, steps 1, 2, 3, 4; site-deploys C step 1, E steps 2-3 for marketing-site and docs-site
preconditions: psl-5-review passed; inbound notes presented: 4
usage_rule: last recorded reading 2026-11-20 (373.1 MB / 100GB; 3 / 300 build minutes); below 50%: no reading required
fence_dir: build/release-run/psl-6-1/
noindex_before: mkt x-robots-tag: noindex; docs x-robots-tag: noindex
precondition_exit: 0
precondition_last_line: PRECONDITION: both platform hosts redirect
precondition_fence_lines: 18
mkt_site_noindex_before: Production true; Deploy Previews true; Branch deploys true
mkt_site_noindex_after: Production false; Deploy Previews true; Branch deploys true
mkt_redeploy: 2026-12-02 published; Deploys > Trigger deploy > "Deploy project"
mkt_deploy_log_line: 4:14:50 PM: 16:14:50 [sek-site-headers] noindex header not applied (SITE_NOINDEX is not "true")
docs_site_noindex_before: Production true; Deploy Previews true; Branch deploys true
docs_site_noindex_after: Production false; Deploy Previews true; Branch deploys true
docs_redeploy: 2026-12-02 published; Deploys > Trigger deploy > "Deploy project"
docs_deploy_log_line: 4:14:06 PM: 16:14:06 [sek-site-headers] noindex header not applied (SITE_NOINDEX is not "true")
production_builds_this_task: 2
check_exit: 0
check_last_line: NOINDEX OFF: no x-robots-tag on either host
check_fence_lines: 21
check_404_only_fail: no
article_meta_noindex: ok
platform_hosts_after: mkt 301 -> https://www.sectioneditorkit.com/; docs 301 -> https://docs.sectioneditorkit.com/; PRECONDITION: both platform hosts redirect (exit=0)
mkt_purge_workflow_v5_run: none yet (carried to psl-6-4)
chapter_departures: 0
chapter_corrections: 0
routing: verify

# psl-6-1 runbook result, iteration 1

The maker ran every web step (the `SITE_NOINDEX` edits and both production redeploys on Netlify, and the GitHub Actions read). The orchestrator ran the read-only checks after the maker's go: the before-state header read, the Block B precondition fence (twice: before step 1 and after step 4) and the step 4 check fence. Both fences were extracted from `operations/launch.md` by heading (`## Block B: Official launch` at line 124; first and second fenced `bash` blocks after it) and run unmodified. Run date: 2026-12-02.

## Preflight

- Iteration 1: `handoffs/index.yaml` held `entries: []`, so this is a fresh step, not a resume.
- `tasks/index.yaml:764` (`psl-5-review`): `status: passed`.
- Last session: `progress/index.yaml` last entry `number: 37`, `file: session-037.md`. Inbound notes presented to the maker before Block B (session-037.md:97 to :100):
  - :97 `[psl-5-3 → psl-6-1]` both platform hosts redirect; re-run the precondition script before step 1.
  - :98 `[psl-5-3 → psl-6-1]` both live hosts still send `x-robots-tag: noindex`; the precondition holds.
  - :99 `[psl-5-3 → psl-6-1]` both hosts still send `x-robots-tag: noindex` (verified live 2026-12-02); the precondition holds.
  - :100 `[psl-5-review → psl-6-1]` the first `@v5` run of `purge-form-submissions` is still unread; read it in the marketing-site Actions tab when it exists.
- Usage cadence: `.context/praxis/specs/archive/go-live/tasks/gl-8-review/handoffs/human-decision-result-1.md:44` "Bandwidth 373.1 MB of 100GB account-wide; build minutes 3 of 300 account-wide"; repeated at `tasks/psl-5-3/handoffs/runbook-result-1.md:5`. No newer reading in this spec's records. Below 50% on both meters.
- Live state before (`build/release-run/psl-6-1/noindex-before.sh`, exit=0):

```
--- www.sectioneditorkit.com
200
x-robots-tag: noindex
--- docs.sectioneditorkit.com
200
x-robots-tag: noindex
```

## launch.md Block B: precondition

Maker: "go". File `build/release-run/psl-6-1/launch-B-precondition.sh`, `wc -l` 18, last line `echo "PRECONDITION: both platform hosts redirect"`. Run as `bash <file> > <file>.log 2>&1; echo "exit=$?"`: `exit=0`.

```
ok: https://sek-marketing-site.netlify.app/ answers 301 to https://www.sectioneditorkit.com/
ok: https://sek-docs-site.netlify.app/ answers 301 to https://docs.sectioneditorkit.com/
ok: actions/checkout is on @v5
ok: actions/setup-node is on @v5
PRECONDITION: both platform hosts redirect
```

## launch.md Block B step 1 (site-deploys.md Block C step 1)

The last recorded Block H reading (2026-11-20: 373.1 MB of 100GB; 3 of 300 build minutes) was below 50% of both meters, so no reading was taken. `operations/site-deploys.md` opening rules: "A deploy needs a Block H reading before it only when the last recorded reading was at or over 50% of either meter (150 build minutes or 50GB); below that, a deploy (a preview or a production build) needs no reading before or after it, and a run that takes none has not departed from this chapter." The mid-month reading is not yet due for December (run date 2026-12-02; meters reset 2026-11-29).

## launch.md Block B step 2

Maker, for both sites (`sek-marketing-site`, `sek-docs-site`), at **Project configuration > Environment variables**:

> for both sites
> all enviroments were set to true
> changed production only to false

So on each site, before: Production `true`, Deploy Previews `true`, Branch deploys `true`; after: Production `false`, Deploy Previews `true`, Branch deploys `true`. The Production value was set to `false` (not deleted). The per-context edit worked: the page did not change every context together.

## launch.md Block B step 3 (site-deploys.md Block E steps 2 and 3)

Maker, deploy log lines, verbatim:

```
docs 4:14:06 PM: 16:14:06 [sek-site-headers] noindex header not applied (SITE_NOINDEX is not "true")
marketing 4:14:50 PM: 16:14:50 [sek-site-headers] noindex header not applied (SITE_NOINDEX is not "true")
```

Asked whether both read Published and whether the trigger path was **Deploys > Trigger deploy > "Deploy project"**, the maker: "1 yes / 2 yes". Both deploys published on 2026-12-02; one production build per site (2 in total). No push, merge or commit to either site repo.

## launch.md Block B step 4

Maker: "3 go". File `build/release-run/psl-6-1/launch-B-check.sh`, `wc -l` 21, last line `echo "NOINDEX OFF: no x-robots-tag on either host"`. First run: `exit=0` (no re-read needed).

```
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

## Platform hosts after

The precondition fence file re-run read-only after step 4 (log `build/release-run/psl-6-1/launch-B-precondition.sh.after.log`): `exit=0`.

```
ok: https://sek-marketing-site.netlify.app/ answers 301 to https://www.sectioneditorkit.com/
ok: https://sek-docs-site.netlify.app/ answers 301 to https://docs.sectioneditorkit.com/
ok: actions/checkout is on @v5
ok: actions/setup-node is on @v5
PRECONDITION: both platform hosts redirect
```

## First @v5 purge run ([psl-5-review → psl-6-1])

The maker opened `worldofth/sek-marketing-site` > **Actions** > purge-form-submissions: "none yet". No run on `@v5` exists yet (schedule daily 03:17 UTC; the `@v5` change merged 2026-12-02). Not a failure; carried to psl-6-4.

## Chapter corrections

None.

## Observations

- `operations/launch.md` Block B step 2's unconfirmed per-context edit ran as written: on the legacy free plan the variable page let the maker change Production alone, leaving Deploy Previews and Branch deploys at `true`.
- The `/does-not-exist/` (404) line, the chapter's named weak check, passed on both hosts (no `x-robots-tag` on the 404 after noindex off).
- `site-deploys.md` Block E step 2's path **Deploys > Trigger deploy > "Deploy project"** was used as written on both sites.

## Deviations

None.

## Carry-forwards

- For psl-6-2: noindex is off on both hosts as of 2026-12-02 (check_exit 0); both `*.netlify.app` hosts still answer 301 to their custom domains, so Search Console can be added (`operations/launch.md` Block C).
- For psl-6-4: the first `@v5` run of `purge-form-submissions` (`worldofth/sek-marketing-site` > Actions) did not exist when read on 2026-12-02 ("none yet"; schedule daily 03:17 UTC); add it to follow-up.md as a read to make (date, conclusion, and whether its log shows `actions/checkout@v5` and `actions/setup-node@v5`).
- For psl-6-review: `SITE_NOINDEX` is Production `false` (not deleted) on both Netlify sites, with Deploy Previews and Branch deploys still `true`; the two redeploys cost 2 production builds on 2026-12-02.
