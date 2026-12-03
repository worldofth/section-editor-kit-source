pass
next_step: documentation

# Evaluator Result: psl-6-3 (verify, iteration 1)

d_images_rerun: exit 0; 22 lines; echo "SHARE IMAGES: all four pages have a reachable og:image"
share_meta: 4 pages; tags complete 4/4; images 1200x630 4/4
dmarc_now: "v=DMARC1; p=quarantine; rua=mailto:dmarc@sectioneditorkit.com"
dmarc_matches_decision: yes
spf_unchanged: yes
e_check_rerun: exit 0; _dmarc is at p=quarantine with the report address kept
check_prefix: [check-prefix] clean: 0 hits (1040 files scanned, 31 binary skipped); exit 0

## Phase 1: the record

| field | value | check | result |
|---|---|---|---|
| decision | deviated | agrees with `## Deviations` (D1, pre_approved, not counted); maker_reply "finished" follows it; routing `verify` | ok |
| preconditions | psl-6-2 passed; psl-6-1 check_exit 0 | both cited | ok |
| debugger | opengraphdebug.com; 2026-12-03 | names debugger and date | ok |
| previews | all four addresses, title/description/image 1200x630 yes; wrong or stale: none | covers all four | ok |
| d_images_exit / last line / fence lines | 0 / `SHARE IMAGES: all four pages have a reachable og:image` / 22 | match; non-zero lines | ok |
| dmarc_reports | 3 reports, 2026-11-19 to 2026-11-21, Fastmail 2 and Google 1, all passing, other-source failing 0 | counts and dates given | ok |
| weeks_since_p_none | 2.1 (15 days since 2026-11-18, as of 2026-12-03) | 15/7 = 2.14; consistent | ok |
| dmarc_decision_reply | quoted | present | ok |
| dmarc_decision | quarantine | D17 check: 2.1 weeks (at least 2.0), reports exist, no failing alignment row | ok (see Observations) |
| quarantine_earliest / reject_earliest | 2026-12-03 (applied) / 2026-12-17 | 14 days after the change | ok |
| dmarc_changed_on | 2026-12-03 | date | ok |
| test_message | first: spam (dmarc=pass, content-based, D1); second: inbox | D1 records the deviation | ok |
| e_check_exit / last line / fence lines | 0 / `_dmarc is at p=quarantine with the report address kept` / 14 | match; non-zero | ok |
| Chapter corrections | `operations/accounts.md Reference: DNS records _dmarc row` line present | required line | ok |
| Carry-forwards | four lines, three `For psl-6-4:` with decision, both dates, clean-report definition | present | ok |
| sections and counts | all four sections present; chapter_departures 1 = D1 (1 line); chapter_corrections 1 = 1 line | equal | ok |
| Record items | debugger/date, wrong previews, dates, weeks, report counts, test result, path differences (none reported) all present | covered | ok |

## Phase 2: fences re-run

Block D fence: extracted to a scratch file, 22 lines, last line `echo "SHARE IMAGES: all four pages have a reachable og:image"`.

```
exit=0
https://www.sectioneditorkit.com/ og:image https://www.sectioneditorkit.com/og/home.png -> 200 image/png
https://www.sectioneditorkit.com/compare/ og:image https://www.sectioneditorkit.com/og/compare.png -> 200 image/png
https://www.sectioneditorkit.com/starter-kit/ og:image https://www.sectioneditorkit.com/og/starter-kit.png -> 200 image/png
https://docs.sectioneditorkit.com/ og:image https://docs.sectioneditorkit.com/og/default.png -> 200 image/png
SHARE IMAGES: all four pages have a reachable og:image
```

Block E fence: 14 lines, `<DMARC_POLICY>` replaced by `quarantine`, no `<[A-Z_]+>` token left (rg exit 1), last line `echo "_dmarc is at p=${policy} with the report address kept"`.

```
exit=0
"v=DMARC1; p=quarantine; rua=mailto:dmarc@sectioneditorkit.com"
_dmarc is at p=quarantine with the report address kept
```

check:prefix: `[check-prefix] clean: 0 hits (1040 files scanned, 31 binary skipped)`, exit=0.

## Phase 3: served bytes

Each of og:title, og:description, og:image, og:image:width and og:image:height appears once on every page (property-anchored counts all 1). twitter:card present once on all four (recorded). Neither `x-robots-tag` nor a robots noindex meta on any page (0 and 0 each).

| address | og:title | og:description | og:image | status | type | pixels | result |
|---|---|---|---|---|---|---|---|
| www / | Section Editor Kit - a section editor for WordPress | present, matches record | www /og/home.png | 200 | image/png | 1200x630 (tags 1200/630) | ok |
| www /compare/ | Compare free and paid - Section Editor Kit | present, matches record | www /og/compare.png | 200 | image/png | 1200x630 | ok |
| www /starter-kit/ | Starter kit - Section Editor Kit | present, matches record | www /og/starter-kit.png | 200 | image/png | 1200x630 | ok |
| docs / | Documentation - Section Editor Kit | present, matches record | docs /og/default.png | 200 | image/png | 1200x630 | ok |

Pixel sizes read with `file -b`: `PNG image data, 1200 x 630, 8-bit/color RGBA, non-interlaced` for all four.

DNS (dig, quotes ignored): one `v=DMARC1` record, `"v=DMARC1; p=quarantine; rua=mailto:dmarc@sectioneditorkit.com"`; apart from the policy it equals `dmarc_before`; rua kept. Apex: one `v=spf1` record, `"v=spf1 include:spf.messagingengine.com ?all"`, equal to `apex_txt_before`; google-record count 1 (unchanged).

## Phase 4: nothing exposed

```
7
control exit=0
handoffs exit=1
release-run exit=1
```

The control hit all seven planted lines; the handoffs (runbook-result and verify-result files) and `build/release-run/psl-6-3/` have no hits.

## Phase 5: scope

`git status --porcelain` (monorepo): ` M .../psl-6-3/handoffs/index.yaml` and `?? .../psl-6-3/handoffs/runbook-result-1.md`, both this task's handoffs. `marketing-site` and `docs-site`: clean, 0 commits ahead of `origin/main`.

## Findings

None.

Observations (not findings): D17 sanctions `quarantine` only after "2 to 4 weeks of clean reports". The decision rests on 2.1 weeks since `p=none` but only three days of report data (2026-11-19 to 2026-11-21, 3 reports). It clears the verifier's threshold (at least 2.0 weeks, reports exist, no failing row), and the maker's stated reason (new domain, Fastmail the only sender) is recorded. The record does not itemise per-row counts ("all passing" is the maker's read). psl-6-review may weigh this.

For psl-6-4: DMARC is at `p=quarantine` as of 2026-12-03; `reject_earliest` is 2026-12-17; follow-up.md carries the `reject` step with Block E's clean-report reading, the report-folder watch, and the stale `operations/accounts.md` `_dmarc` row (chapter correction 1).

For psl-6-review: D1 (content-based spam placement of the first test message, `dmarc=pass`), and the thin report evidence behind the `quarantine` decision.
