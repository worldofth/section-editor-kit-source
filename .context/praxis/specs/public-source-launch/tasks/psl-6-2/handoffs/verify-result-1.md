verdict: pass
next_step: documentation

apex_txt: google records 1; spf records 1; spf equals before yes
dmarc_unchanged: yes
check_rerun: exit=0; 27; done
sitemaps: mkt 7 urls, non-200 0, noindex 0; docs 35 urls, non-200 0, noindex 0
acceptance_pending: no
check_prefix: [check-prefix] clean: 0 hits (1040 files scanned, 31 binary skipped); exit=0

# psl-6-2 verify result, iteration 1

Read-only verification. Scratch directory `/tmp/tmp.d40WY4RmKO`. DNS read with `dig` (`command -v dig` succeeded). Record texts compared with surrounding quotes removed (round 4 O2); no quoting difference arose.

## Phase 1: the record is complete

| field | value | check | result |
|---|---|---|---|
| decision | deviated | agrees with `## Deviations` (one D1); `maker_reply` "finished" follows; `routing: verify` | ok |
| preconditions | psl-6-1 passed; its check_exit 0; inbound notes presented: 1 | cites psl-6-1 pass and `check_exit: 0` | ok |
| noindex_off_now | mkt yes; docs yes | both hosts yes | ok |
| property | Domain sectioneditorkit.com; added 2026-12-03; labels not recalled (D1) | recorded | ok |
| txt_record_added | 2026-12-03; apex; new record via Cloudflare automation; SPF untouched yes | recorded with `SPF untouched yes` | ok |
| verify_attempts | not recalled; succeeded on the last attempt | recorded (as unrecalled, covered by D1) | ok |
| verified_on | 2026-12-03 | a date | ok |
| mkt_sitemap_status | Success, 7 discovered pages; submitted 2026-12-03; read 2026-12-03 | status text, submission date, read date | ok |
| docs_sitemap_status | Success, 35 discovered pages; submitted 2026-12-03; read 2026-12-03 | status text, submission date, read date | ok |
| docs_property_needed | no | answered | ok |
| acceptance_pending | no | `no`, so no `For psl-6-4:` sitemap carry-forward needed | ok |
| acceptance_time | about 5 minutes, both sitemaps | recorded per sitemap | ok |
| indexing_requested | home page (and docs home); 2026-12-03; "Indexing requested" | recorded | ok |
| home_index_status | "URL is not on Google"; 2026-12-03 | status text and date | ok |
| bing | not done | recorded | ok |
| check_exit / check_lines | 0; apex line, one line per sitemap, fence wc -l 27, last line "done" | complete | ok |
| prose sections | `## Chapter corrections`, `## Observations`, `## Deviations`, `## Carry-forwards` present | all four | ok |
| chapter_departures / chapter_corrections | 1 / 1 | equal section line counts (1 D line; 1 correction line) | ok |
| Block C Record items | verification date, TXT exists, sitemap statuses, Bing, differing labels | header lines, plus D1 for labels | ok |
| "(unconfirmed)" labels | steps 1, 3, 5 labels; step 2 differed | step 2 has correction 1; steps 1, 3, 5 unrecalled and in D1 (maker did not see them) | ok |

## Phase 2: DNS and the chapter fence

```
dns via dig
google: 1
spf records: 1
spf text: "v=spf1 include:spf.messagingengine.com ?all"
dmarc count: 1
dmarc text: "v=DMARC1; p=none; rua=mailto:dmarc@sectioneditorkit.com"
```

SPF text equals `spf_before`; DMARC text equals `dmarc_before`.

Fence: extracted from `operations/launch.md` Block C (heading, first fenced `bash` block); non-empty, `wc -l` 27, last line `done`. Run with `bash <file> > <file>.log 2>&1`:

```
exit=0
apex TXT: a google verification record is present, exactly one SPF record
https://www.sectioneditorkit.com/sitemap-0.xml: 7 URLs, 0 on another host
https://docs.sectioneditorkit.com/sitemap-0.xml: 35 URLs, 0 on another host
```

`npm run check:prefix`:

```
[check-prefix] psl-2-5: 0 hits
[check-prefix] psl-2-6: 0 hits
[check-prefix] clean: 0 hits (1040 files scanned, 31 binary skipped)
exit=0
```

## Phase 3: the sitemaps are crawlable

robots.txt, www: 200, line 4 `Sitemap: https://www.sectioneditorkit.com/sitemap-index.xml`, no `Disallow:`. robots.txt, docs: 200, line 3 `Sitemap: https://docs.sectioneditorkit.com/sitemap-index.xml`, no `Disallow:`. Both `/sitemap-index.xml` answered 200.

| host | sitemap | urls | non-200 | x-robots-tag | meta noindex |
|---|---|---|---|---|---|
| www.sectioneditorkit.com | https://www.sectioneditorkit.com/sitemap-0.xml | 7 | 0 | 0 | 0 |
| docs.sectioneditorkit.com | https://docs.sectioneditorkit.com/sitemap-0.xml | 35 | 0 | 0 | 0 |

## Phase 4: nothing exposed

```
control: 7, exit=0
handoffs (runbook-result-*, verify-result-*): no output, exit=1
build/release-run/psl-6-2/: no output, exit=1
```

## Phase 5: scope

`git status --porcelain` (monorepo):

```
 M .context/praxis/specs/public-source-launch/tasks/psl-6-2/handoffs/index.yaml
?? .context/praxis/specs/public-source-launch/tasks/psl-6-2/handoffs/runbook-result-1.md
```

Only this task's `handoffs/` files. `marketing-site` and `docs-site`: `git status --porcelain` empty, 0 commits ahead of `origin/main` (after `git fetch`). The monorepo reads `main...origin/main`.

## Findings

None.

## Carry-forwards

For psl-6-3: the Domain property is verified and both sitemaps read Success; noindex is off, and both hosts serve all listed pages 200 with no `x-robots-tag` and no robots meta, so Block D runs against indexable pages.
For psl-6-4: both home pages read "URL is not on Google" on 2026-12-03 with indexing requested; follow-up.md should re-read URL Inspection for both until indexed. Bing Webmaster Tools was not done (optional).
For psl-6-review: Block C labels in steps 1, 3 and 5 remain unconfirmed (D1); the spec open questions are answered (about 5 minutes to Success; no separate docs property).
