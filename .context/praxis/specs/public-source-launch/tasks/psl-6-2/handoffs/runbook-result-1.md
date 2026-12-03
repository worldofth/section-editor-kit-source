decision: deviated
maker_reply: "finished"
blocks_done: launch C steps 1, 2, 3, 4, 5, 6
preconditions: psl-6-1 passed; its check_exit 0; inbound notes presented: 1
fence_dir: build/release-run/psl-6-2/
noindex_off_now: mkt yes; docs yes
spf_before: "v=spf1 include:spf.messagingengine.com ?all"; 1 record
dmarc_before: "v=DMARC1; p=none; rua=mailto:dmarc@sectioneditorkit.com"
google_txt_before: 0
property: Domain sectioneditorkit.com; added 2026-12-03; labels not recalled by the maker (D1)
txt_record_added: 2026-12-03; apex; new record, added by Search Console's Cloudflare automation (chapter correction 1); SPF untouched yes (1 v=spf1 record, text unchanged; DMARC unchanged)
verify_attempts: not recalled (the maker reported "many internet issues on my end"); succeeded on the last attempt
verified_on: 2026-12-03
mkt_sitemap_status: Success, 7 discovered pages; submitted 2026-12-03; read 2026-12-03 (sitemap-0.xml first showed "couldn't fetch", then Success about 5 minutes after submission)
docs_sitemap_status: Success, 35 discovered pages; submitted 2026-12-03; read 2026-12-03 (sitemap-0.xml first showed "couldn't fetch", then Success about 5 minutes after submission)
docs_property_needed: no (the Domain property accepted it)
acceptance_pending: no
acceptance_time: about 5 minutes from submission to Success, both sitemaps
indexing_requested: home page https://www.sectioneditorkit.com/ (and https://docs.sectioneditorkit.com/, beyond the chapter); 2026-12-03; "Indexing requested"; label path not recalled (D1)
home_index_status: "URL is not on Google"; 2026-12-03 (both home pages)
bing: not done
check_exit: 0
check_lines: apex TXT: a google verification record is present, exactly one SPF record; https://www.sectioneditorkit.com/sitemap-0.xml: 7 URLs, 0 on another host; https://docs.sectioneditorkit.com/sitemap-0.xml: 35 URLs, 0 on another host; fence wc -l 27, last line "done"
chapter_departures: 1
chapter_corrections: 1
routing: verify

# psl-6-2 runbook result, iteration 1

The maker ran every web step (the Search Console Domain property, its verification through Search Console's Cloudflare automation, both sitemap submissions and the two indexing requests). The orchestrator ran the read-only checks: the state-before file (before step 1 and again after verification) and, after the maker's answers to the last open items, the Block C step 6 check fence. The fence was extracted from `operations/launch.md` by heading (`## Block C: Search Console and sitemaps`, first fenced `bash` block after it) and run unmodified. Run dates: preflight 2026-12-02, web steps and check 2026-12-03.

## Preflight

- Iteration 1: `handoffs/index.yaml` held `entries: []`.
- `tasks/index.yaml:782` (psl-6-1): `status: passed`. `tasks/psl-6-1/handoffs/runbook-result-1.md:20`: `check_exit: 0`.
- Last session: `progress/index.yaml:318` `file: session-038.md`. Inbound note presented (session-038.md:41): `[psl-6-1 → psl-6-2]` noindex is off on both hosts as of 2026-12-02, robots.txt stays open on both, and both `*.netlify.app` hosts still 301 to their custom domains, so Search Console can be added.
- Live state before (`build/release-run/psl-6-2/state-before.sh`, exit=0, 2026-12-02):

```
--- www.sectioneditorkit.com answers 200; x-robots-tag lines (none expected):
--- docs.sectioneditorkit.com answers 200; x-robots-tag lines (none expected):
dns via: dig
google-site-verification records on the apex: 0
v=spf1 records on the apex: 1
--- SPF line(s):
"v=spf1 include:spf.messagingengine.com ?all"
--- DMARC line(s):
"v=DMARC1; p=none; rua=mailto:dmarc@sectioneditorkit.com"
```

## launch.md Block C steps 1 to 3

Maker: "ok after many internet issues on my end, i've managed to verify sectioneditorkit.com with google search console, because we are using cloudflare it had a nice automation to add the txt record easily."

Asked for the add-property control and Domain type labels, the automation's appearance, the Verify label and the date, the maker: "don't remeber". The verification date is recorded as 2026-12-03 (the session date of the maker's report; not corrected when stated back).

The state-before file re-run read-only after verification (log `state-before.sh.after-verify.log`, exit=0, 2026-12-03T12:16Z):

```
--- www.sectioneditorkit.com answers 200; x-robots-tag lines (none expected):
--- docs.sectioneditorkit.com answers 200; x-robots-tag lines (none expected):
dns via: dig
google-site-verification records on the apex: 1
v=spf1 records on the apex: 1
--- SPF line(s):
"v=spf1 include:spf.messagingengine.com ?all"
--- DMARC line(s):
"v=DMARC1; p=none; rua=mailto:dmarc@sectioneditorkit.com"
```

One new verification record; SPF and DMARC text unchanged; exactly one SPF record. The verification value is not recorded.

## launch.md Block C step 4

Maker: "ok it successfully fetched the top level sitemap-index.xml for both, but it's currently reporting it couldn't fetch sitemap-0.xml for both", then, before any read was run: "i lie it's worked now, discovered 35 for docs and discovered 7 for marketing site". Asked for the status text, time and property: "1 Success, about 5 mins, yes". Both sitemaps were accepted under the one Domain property; no separate docs property was asked for.

## launch.md Block C step 5

Maker: "i requested for both https://www.sectioneditorkit.com/ and https://docs.sectioneditorkit.com/". Asked for URL Inspection's result and status: "URL is not on Google" / "Indexing requested". Bing Webmaster Tools: "skip".

## launch.md Block C step 6

File `build/release-run/psl-6-2/launch-C-check.sh`, `wc -l` 27, last line `done`. Run 2026-12-03T12:24Z: `exit=0`.

```
apex TXT: a google verification record is present, exactly one SPF record
https://www.sectioneditorkit.com/sitemap-0.xml: 7 URLs, 0 on another host
https://docs.sectioneditorkit.com/sitemap-0.xml: 35 URLs, 0 on another host
```

## Acceptance

Both sitemaps read Success on 2026-12-03, about 5 minutes after submission (7 and 35 discovered pages, matching the fence's URL counts and psl-6-1's verifier). Both home pages read "URL is not on Google" on 2026-12-03 with indexing requested; this is recorded as found and is not a departure.

## Chapter corrections

- operations/launch.md Block C step 2: chapter says "In **Cloudflare > DNS > Records** add a TXT record on the apex (`@`) with that value, as a new record"; live UI shows Search Console offering an automated Cloudflare setup that added the verification TXT record itself (one new apex record; SPF and DMARC untouched, read back by state-before.sh after verification)

## Observations

- Search Console first reported "couldn't fetch" for `sitemap-0.xml` on both hosts while showing the `sitemap-index.xml` fetched, then Success within about 5 minutes; a brief child-sitemap "couldn't fetch" right after submission cleared without any change.
- The maker also requested indexing of `https://docs.sectioneditorkit.com/` (the chapter names only the marketing home page); result "Indexing requested", status "URL is not on Google".
- Bing Webmaster Tools was skipped by the maker's choice ("skip"); Block C's Record asks only whether it was done.
- Spec open questions answered: Search Console accepted both sitemaps about 5 minutes after submission; the docs subdomain needs no property of its own (the Domain property covers it).

## Deviations

- D1: Block C's Record asks for "any label or menu path that differed from this block", and steps 1, 3 and 5 mark their labels unconfirmed (the add-property control, the Domain type, "Verify", URL inspection). The maker did not recall them ("don't remeber"), after a run interrupted by internet issues, and the verify attempt count is also unrecalled. These labels stay unconfirmed in the chapter.
  - pre_approved: true
  - budget_counted: false

## Carry-forwards

- For psl-6-3: Search Console is verified for the Domain property sectioneditorkit.com (2026-12-03) and both sitemaps read Success; noindex is off on both hosts, so the share-preview checks (Block D) run against indexable pages.
- For psl-6-4: both home pages read "URL is not on Google" on 2026-12-03 with indexing requested; add to follow-up.md a re-read of URL Inspection for https://www.sectioneditorkit.com/ and https://docs.sectioneditorkit.com/ until each shows indexed (the phase goal "both sites are indexed").
- For psl-6-4: Bing Webmaster Tools was not done (maker skipped it on 2026-12-03); list it in follow-up.md as optional.
- For psl-6-review: the two spec open questions are answered by this run (acceptance about 5 minutes; no separate docs property); the Block C labels in steps 1, 3 and 5 remain unconfirmed (D1).
