decision: deviated
maker_reply: "finished"
blocks_done: launch D steps 1, 2; launch E steps 1, 2, 3
preconditions: psl-6-2 passed; psl-6-1 check_exit 0; inbound notes presented: 1
fence_dir: build/release-run/psl-6-3/
debugger: opengraphdebug.com; 2026-12-03
previews: www /: title yes; description yes; image 1200x630 yes | www /compare/: title yes; description yes; image 1200x630 yes | www /starter-kit/: title yes; description yes; image 1200x630 yes | docs /: title yes; description yes; image 1200x630 yes; wrong or stale: none
d_images_exit: 0
d_images_last_line: SHARE IMAGES: all four pages have a reachable og:image
d_images_fence_lines: 22
dmarc_before: "v=DMARC1; p=none; rua=mailto:dmarc@sectioneditorkit.com"
apex_txt_before: "v=spf1 include:spf.messagingengine.com ?all" (1 record); google records 1
weeks_since_p_none: 2.1 as of 2026-12-03 (15 days since 2026-11-18)
dmarc_reports: reports 3; first 2026-11-19; last 2026-11-21; organisations: Fastmail 2, Google 1; all rows passing (maker: "all passing"; row counts not itemised); other-source rows failing alignment 0
dmarc_decision_reply: "well it's a brand new domain and email address, i have no external tools for sending except for the form on the marketing website. i've yet to really send and recieve many emails from this address, so the reason for the lack of reports is the last activity seen was around the time the form was setup and the email account was setup with testing. so based on this i would lean towards adding quarantine and then just keep an eye on the reports to know if a tool is not working."
dmarc_decision: quarantine
quarantine_earliest: 2026-12-03 (applied)
reject_earliest: 2026-12-17
dmarc_changed_on: 2026-12-03
test_message: first: spam (headers dmarc=pass; content-based, D1); second: inbox
e_check_exit: 0
e_check_last_line: _dmarc is at p=quarantine with the report address kept
e_check_fence_lines: 14
chapter_departures: 1
chapter_corrections: 1
routing: verify

# psl-6-3 runbook result, iteration 1

The maker ran every web step: the Open Graph debugger reads in their own browser, the Fastmail "DMARC reports" read, the `_dmarc` edit in Cloudflare and both test messages. The orchestrator ran the read-only checks: `dns-before.sh` in preflight, then, after the maker's answers, the Block D image check and the Block E `_dmarc` check. Both fences were extracted from `operations/launch.md` by heading (`## Block D: Share previews`, `## Block E: DMARC to`; first fenced `bash` block after each), with every `<DMARC_POLICY>` replaced by `quarantine` in the Block E file (no `<[A-Z_]+>` token left), and run unmodified. Run date: 2026-12-03.

## Preflight

- Iteration 1: `handoffs/index.yaml` held `entries: []`.
- `tasks/index.yaml:799` (psl-6-2): `status: passed`. `tasks/psl-6-1/handoffs/runbook-result-1.md:20`: `check_exit: 0`.
- Last session: `progress/index.yaml:326` `file: session-039.md`. Inbound note presented (session-039.md:72): `[psl-6-2 → psl-6-3]` the Search Console Domain property is verified (2026-12-03), both sitemaps read Success, noindex is off, so the share-preview checks run against indexable pages.
- DNS before (`build/release-run/psl-6-3/dns-before.sh`, exit=0):

```
dns via: dig
--- DMARC line(s):
"v=DMARC1; p=none; rua=mailto:dmarc@sectioneditorkit.com"
--- SPF line(s):
"v=spf1 include:spf.messagingengine.com ?all"
google-site-verification records on the apex: 1
```

- Dates: `p=none` live since 2026-11-18; 15 days (2.1 weeks) on 2026-12-03; two-week date 2026-12-02 passed; four-week date 2026-12-16.
- Fence files: `launch-D-images.sh` 22 lines, last line `echo "SHARE IMAGES: all four pages have a reachable og:image"`; `launch-E-check.sh` 14 lines, last line `echo "_dmarc is at p=${policy} with the report address kept"`, placeholders: none.

## launch.md Block D step 1

Maker, debugger `https://opengraphdebug.com`, read back per address (the maker pasted the title, description and `og:image` tags the debugger showed):

- `https://www.sectioneditorkit.com/`: "Section Editor Kit - a section editor for WordPress"; "Section Editor Kit keeps your WordPress sections in version-controlled config, so the meaning a section carries survives from design through to the client's site."; `og:image` `https://www.sectioneditorkit.com/og/home.png`, 1200 by 630, alt "Section Editor Kit".
- `https://www.sectioneditorkit.com/compare/`: "Compare free and paid - Section Editor Kit"; "Every SEK feature, grouped by what it does and marked free or paid, so you can see exactly where the boundary sits and pick the tier that fits."; `og:image` `https://www.sectioneditorkit.com/og/compare.png`, 1200 by 630.
- `https://www.sectioneditorkit.com/starter-kit/`: `og:title` "Starter kit - Section Editor Kit"; `og:description` "Download the starter kit, add the SEK plugin, and SEK is running in a real WordPress theme, with example sections composed onto a page you can read, edit, and build on."; `og:image` `https://www.sectioneditorkit.com/og/starter-kit.png`, 1200 by 630.
- `https://docs.sectioneditorkit.com/`: `og:title` "Documentation - Section Editor Kit"; `og:description` "Documentation for Section Editor Kit (SEK), a config-driven section editor for WordPress."; `og:image` `https://docs.sectioneditorkit.com/og/default.png`, 1200 by 630.

No preview was wrong or stale.

## launch.md Block D step 2

File `build/release-run/psl-6-3/launch-D-images.sh`, `wc -l` 22. Run 2026-12-03T12:54Z: `exit=0`.

```
https://www.sectioneditorkit.com/ og:image https://www.sectioneditorkit.com/og/home.png -> 200 image/png
https://www.sectioneditorkit.com/compare/ og:image https://www.sectioneditorkit.com/og/compare.png -> 200 image/png
https://www.sectioneditorkit.com/starter-kit/ og:image https://www.sectioneditorkit.com/og/starter-kit.png -> 200 image/png
https://docs.sectioneditorkit.com/ og:image https://docs.sectioneditorkit.com/og/default.png -> 200 image/png
SHARE IMAGES: all four pages have a reachable og:image
```

## launch.md Block E: the report read and the decision

Maker, Fastmail "DMARC reports": "3 reports, nov19 - nov 21 / first 2 are fastmail / last 1 is from google / all passing". No report arrived after 2026-11-21.

The maker asked what `p=quarantine` buys and why evidence is needed; the orchestrator explained (spoofed mail goes to spam; the risk is legitimate mail from an unaligned sender, which the reports reveal), noted the reports cover three days only and recommended handing on to 2026-12-16, and said quarantine now was also within D17. The maker's reply is `dmarc_decision_reply` above: a new domain with Fastmail as the only sender (the marketing form's notifications come from netlify.com), the thin reports reflect low activity, and the reports will be watched for a tool that fails.

## launch.md Block E step 1

The maker edited the one existing `_dmarc` TXT record in Cloudflare on 2026-12-03, changing `p=none` to `p=quarantine`. No label or menu path differing from **Cloudflare > DNS > Records** was reported.

## launch.md Block E step 2

Maker: "ok, so sent two emails. One was a plain test email with little text, that went into spam. I did a new test that felt like a natural email to someone, which came through in the normal inbox instead of spam. So the first test was spam based on content i think, not the dmarc change." Asked to read the spam message's `Authentication-Results`: "yes the first one shows dmarc pass even though it's in spam." Both were sent from `support@sectioneditorkit.com` to an address outside Fastmail. The maker kept `p=quarantine` (D1).

## launch.md Block E step 3

File `build/release-run/psl-6-3/launch-E-check.sh`, `wc -l` 14, `<DMARC_POLICY>` replaced by `quarantine`. Run 2026-12-03T12:54Z, first read: `exit=0`.

```
"v=DMARC1; p=quarantine; rua=mailto:dmarc@sectioneditorkit.com"
_dmarc is at p=quarantine with the report address kept
```

## Chapter corrections

- operations/accounts.md Reference: DNS records _dmarc row: chapter says "p=none"; live record reads "p=quarantine" since 2026-12-03

## Observations

- The DMARC reports cover 2026-11-19 to 2026-11-21 only (3 reports: Fastmail 2, Google 1, all passing): the domain sent little mail after setup, so 2.1 weeks since `p=none` held three days of report data. The maker chose `quarantine` on that evidence and the sender inventory (Fastmail only).
- A short, plain test message from `support@` landed in spam with `dmarc=pass`; a natural-reading one landed in the inbox. Block E step 2's single test message cannot separate a content-based spam placement from a DMARC one; reading `Authentication-Results` did.
- `operations/accounts.md` Block E's Pass fence asserts `p=none` and now fails; its own text says to run it "only before the DMARC tightening", and `launch.md` Block E step 3 replaces it, so it needs no correction.

## Deviations

- D1: Block E step 2 and its Pass expect the test message to land in the inbox, and the runbook's stop line names a spam placement. The maker's first test message (plain, little text) landed in spam; its headers read `dmarc=pass`, so the placement was content-based, not the DMARC change. The maker sent a second, natural-reading test message, which landed in the inbox, and kept `p=quarantine` ("So the first test was spam based on content i think, not the dmarc change."; "yes the first one shows dmarc pass even though it's in spam.").
  - pre_approved: true
  - budget_counted: false

## Carry-forwards

- For psl-6-4: DMARC moved to `p=quarantine` on 2026-12-03 (dmarc_decision: quarantine, after 2.1 weeks at `p=none` and 3 clean reports dated 2026-11-19 to 2026-11-21); `reject_earliest` is 2026-12-17 (quarantine date plus 14 days, Block E's handbook choice). Add to follow-up.md the `reject` step (`operations/launch.md` Block E with `<DMARC_POLICY>` = `reject`) on or after 2026-12-17, gated by Block E's clean-report reading: "no report shows a sender other than Fastmail's servers failing SPF and DKIM alignment".
- For psl-6-4: the maker will watch the "DMARC reports" folder for a sending tool that fails alignment ("keep an eye on the reports to know if a tool is not working"); add the watch to follow-up.md, and note that any new service sending as `@sectioneditorkit.com` needs SPF and DKIM set up before it sends.
- For psl-6-4: `operations/accounts.md` § Reference: DNS records still lists `_dmarc` at `p=none` (chapter correction 1); the documentation step corrects it if in its edit scope, otherwise follow-up.md carries it.
- For psl-6-review: D1 (a content-based spam placement of the first test message, `dmarc=pass`); Block E step 2's single-message test could gain an `Authentication-Results` read.
