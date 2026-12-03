# Follow-Up — public-source-launch

Items this spec hands on, written at `psl-6-4` on 2026-12-03, before the closure re-export (`psl-6-5`), the Phase 6 review and the full-spec review. Each item names one owner that can still act, its source, priority and rough scope. This stub seeds future create-spec invocations and the successor specs' plans; it is not a plan.

**Not a closure summary.** The `completed.yaml` entry records what public-source-launch built; the items below are out of its scope.

Paths: `progress/`, `tasks/`, `spec.md` and `project-plan.md` are relative to `.context/praxis/specs/public-source-launch/`. `DCM` means `.context/praxis/specs/database-config-mode/spec.md`. `operations/` chapters are relative to the repository root. Session citations such as `session-040.md:102` are the newest copy of a coordination note in `progress/`. Go-live items are cited from `.context/praxis/specs/archive/go-live/follow-up.md` (as `go-live W-1`) and wp.org-submission items from `.context/praxis/specs/archive/plugin-directory-submission/follow-up.md` (as `pds F-S1`); they are cited by ID and not restated, so the records cannot diverge.

**The owners.** `.context/praxis/specs/active.yaml` names this spec's successor as "wp.org compliance (database config mode) and submission". That successor is two owners here. `database-config-mode` exists as a draft spec and ends with free 1.1.0 released and the wp.org build "ready to submit" (`DCM` D1, D20 and Phase 9). The submission itself, the first run of `operations/release-wporg-svn.md`, belongs to a wp.org submission spec that does not exist yet and is called the submission spec below. Items with neither owner go to launch and handbook upkeep, which the maker acts on. The next free release is `database-config-mode`'s 1.1.0 (`DCM` D20).

## database-config-mode (draft spec; ends at 1.1.0 and a wp.org build ready to submit)

### DC-1. The readme source and build section (go-live W-3, guideline 4)
- **Owner**: `database-config-mode`, Phase 8 (docs and readme), through `DCM` D19.
- **Source**: go-live W-3 (`go-live/follow-up.md:25`); `spec.md:240`; `spec.md:17` ("guideline 4 source access is met by the public repo"); `DCM:46` (D19, "The readme is rewritten to match (source and build section, real wp.org username in Contributors, block-theme support, external services)").
- **Priority**: high (a wp.org review risk until the readme points at the source).
- **Scope**: go-live W-3 asked whether to add a source link or ship sources. This spec settled the first half: the public repo `worldofth/section-editor-kit-source` exists, so the answer is a link. `readme.txt` (`site/web/app/plugins/section-editor-kit/readme.txt`) has no such section today, and D19's readme rewrite is the place to add one that names the public repo and the build commands, and then to re-package the wp.org build. Block J of `operations/release-wporg-svn.md` carries the reviewer-note side (see DC-9).
- **Rationale for deferral**: the readme is rewritten once, in `database-config-mode`'s Phase 8, so a separate edit here would be overwritten.

### DC-2. Contributors with the real wp.org username (pds F-S2)
- **Owner**: `database-config-mode`, Phase 8, through `DCM` D19.
- **Source**: `spec.md:240` ("Contributors with the real wp.org username"); pds F-S2 (`plugin-directory-submission/follow-up.md:45`); `DCM:46` (D19, "real wp.org username in Contributors").
- **Priority**: high (submission-blocking).
- **Scope**: `readme.txt:2` carries a `Contributors:` value written before any wp.org account existed. Confirm it against the created wp.org username and re-package after the edit. If no wp.org account exists when the Phase 8 readme task runs, that task stops and asks the maker for the username; it does not guess one.
- **Rationale for deferral**: the wp.org account is the maker's to create, and the value is only checkable once it exists.

### DC-3. `uninstall.php` against D14
- **Owner**: `database-config-mode`, through `DCM` D14 and Phase 9's Plugin Check gate.
- **Source**: `spec.md:240` (the `uninstall.php` hand-off); `DCM:41` (D14, "Uninstall keeps everything. No destructive uninstall and no delete-data setting."); `.context/praxis/research/wporg-rules-gaps.md:15,110,112,113`.
- **Priority**: medium (a severity-7 upload blocker only if a guardless file ships).
- **Scope**: the free plugin has no `uninstall.php` today. The research notes that any `uninstall.php` without a `WP_UNINSTALL_PLUGIN` check raises `uninstall_missing_constant_check` at severity 7 and blocks the upload, that the handbook asks plugins to clean up their options and settings, and that it recommends deleting options and transients while keeping content. D14 keeps everything. The task that lands the `sekeditor_configs` table and the settings toggles (Phases 2 and 5) records one of two outcomes: no `uninstall.php`, or a guarded one that deletes nothing, consistent with D14; or an amendment to D14 that deletes options and transients only. Phase 9's Plugin Check run on the wp.org build is the check that the outcome is not a blocker.
- **Rationale for deferral**: it depends on tables and options that `database-config-mode` creates, and D14 is that spec's decision.

### DC-4. `Tested up to` check at the 1.1.0 release (pds F-S6, first half)
- **Owner**: `database-config-mode`, Phase 9, through its line "`Tested up to` checked against the current release" (`DCM:128`).
- **Source**: `spec.md:240`; `tasks/psl-3-5/handoffs/generator-result-1.md:122`; `session-023.md:128` and `session-023.md:124` (the psl-3-5 and psl-3-6 notes); pds F-S6 (`plugin-directory-submission/follow-up.md:69`).
- **Priority**: medium (the check depends on the release date).
- **Scope**: `readme.txt:5` reads `Tested up to: 7.1`, kept because WordPress 7.2 was not released when 1.0.1 was prepared (latest offer 7.1.5 on 2026-11-26, scheduled 7.2 on 2026-12-08, from the psl-3-5 record). At the 1.1.0 release, re-read `https://api.wordpress.org/core/version-check/1.7/`; if the latest is 7.2 or later, run both suites against it before moving the line (`bash scripts/plugin-check.sh` also prints a loud line when the latest major.minor is newer than `Tested up to`). The psl-3-6 record adds that on a 7.1.2 sandbox the details modal says the plugin "has not been tested with your current version" because core compares 7.1.2 with `7.1`; that is core's own comparison, and the wp.org directory applies its own rule. `DCM:42` (D15) raises `Requires at least` to 6.8 in the same readme.
- **Rationale for deferral**: the right value depends on what WordPress has released at the release date, which is after this spec.

### DC-5. Plugin Check 2.2.0 pinned
- **Owner**: `database-config-mode`, Phase 9 ("Plugin Check 2.2.0 pinned and green on the wp.org-channel build apart from `inlined_react_dom`", `DCM:128`).
- **Source**: `project-plan.md:642` ("Plugin Check 2.1.0 (dev pin) for the `wporg` build gate; the successor spec pins 2.2.0"); `project-plan.md:533`.
- **Priority**: medium.
- **Scope**: this spec gated the wp.org build on the installed 2.1.0 dev copy. Phase 9 moves the pin to 2.2.0 and re-runs `bash scripts/plugin-check.sh` on the wp.org build. When it does, re-transcribe the updater rule's pattern set in `scripts/check-package.mjs` from the installed 2.2.0 `Plugin_Updater_Check.php`, not from this spec's records: `tasks/psl-3-1/handoffs/generator-result-1.md:108` notes that one pattern differs between the two versions (`#auto_update_plugin#` in the installed file, `auto_update_plugin\b` in 2.2.0).
- **Rationale for deferral**: `database-config-mode` ends at a green 2.2.0 run on its own wp.org build, and a pin moved earlier would be re-run there anyway.

### DC-6. The Yoast plugin handle rename, a `dist/`-changing edit in the next free release
- **Owner**: `database-config-mode`, through the 1.1.0 release (`DCM:47`, D20: "1.1.0 ships both channel builds from one tree").
- **Source**: `[psl-3-review → psl-6-4]` at `session-040.md:103`.
- **Priority**: low (cosmetic identifier, but it names the pre-rename product).
- **Scope**: `src/integrations/yoast/index.ts:222` still reads `const YOAST_PLUGIN_HANDLE = 'WPComponentEditor'`. Rename it to the product's current name before the 1.1.0 build and rebuild the free bundle (a `dist/`-changing edit, so run `npm run build:free` and the free suites).
- **Rationale for deferral**: no free release happens inside this spec after 1.0.1, and changing the handle without releasing it would only make the source differ from the published build.

### DC-7. Fixes already in source that 1.1.0 must ship: the M1 validator fix and the `gallery-03.jpg` replacement
- **Owner**: `database-config-mode`, through the 1.1.0 release (`DCM:47`, D20).
- **Source**: `[psl-3-review → psl-6-4]` M1 note at `session-040.md:104` (and its fuller earlier copy at `session-024.md:117`); `[psl-4-2b → psl-6-4]` at `session-040.md:101`; `spec.md:97` (A6, "the published free 1.0.1 ZIP still carries the old `gallery-03.jpg` until the next free release").
- **Priority**: low (the M1 gap is low threat: the manifest is the maker's own immutable asset over TLS).
- **Scope**: two edits are committed but not released. The M1 fix makes `GitHubUpdater::validate()` and the `scripts/build-update-json.mjs` port require the exact package path, with three new `cases.json` rows; installed 1.0.1 copies carry the dot-segment gap until a release ships it. The `gallery-03.jpg` replacement (Picsum 1059, Clark Street Mercantile, in the free plugin and its archive copy) removes the one demo photo whose licence page the published 1.0.1 ZIP lacks. At the 1.1.0 build, confirm both are in the built GitHub and wp.org ZIPs (the new `bad-package-path` rule in the GitHub build's updater, and the replacement photo's bytes in both) and say so in the 1.1.0 release record.
- **Rationale for deferral**: they were fixed after 1.0.1 was published, and published releases are immutable.

### DC-8. MIT text in the two starter themes and the kit ZIP
- **Owner**: `database-config-mode`, through its starterkit theme change (`DCM:45`, D18, "The starterkit themes stop looping over section data themselves and call `sekeditor_render_sections()`") and the kit ZIP rebuild that change forces.
- **Source**: `[psl-4-2 → psl-6-4]` at `session-040.md:100`; `spec.md:97` (A6, "the downloadable kit ZIP and the two starter themes carry no MIT text of their own (only `style.css` headers)").
- **Priority**: low (the `style.css` headers name the licence, and `THIRD-PARTY.md` covers the repo).
- **Scope**: when D18's theme edits make the committed kit ZIP stale, rebuild it (`scripts/build-kit-zip.mjs`) with an MIT licence file in each starter theme and one in the ZIP, and the Sage licence text where Sage code is inside the ZIP. Update `release-source/THIRD-PARTY.md` to say the ZIP carries them.
- **Rationale for deferral**: the kit ZIP is rebuilt by the first task that changes the themes, which is not in this spec.

### DC-9. Reviewer notes beyond the prefix (pds F-S4)
- **Owner**: `database-config-mode`, through `DCM:47` (D20, "Reviewer notes are drafted in `operations/release-wporg-svn.md` Block J for the submission spec") and Phase 9.
- **Source**: pds F-S4 (`plugin-directory-submission/follow-up.md:57`); go-live W-3 (`go-live/follow-up.md:25`).
- **Priority**: medium.
- **Scope**: Block J carries the prefix table and the composer sentence. F-S4 names two things still without a line: the generated production `composer.json` with the non-Packagist first-party `section-editor-kit/sek-core`, and the account of third-party vendor Plugin Check items that the maker keeps for the human review. Draft both in Block J at Phase 9, and add the public source repo as the guideline 4 answer (DC-1).
- **Rationale for deferral**: reviewer notes are drafted against the build that will be submitted, which is 1.1.0.

### DC-10. The re-export rule (D15, P7)
- **Owner**: `database-config-mode`, Phase 9 ("the public source repo re-exported", `DCM:128`; D20, `DCM:47`).
- **Source**: `spec.md:41` (D15: "the export runs at the 1.0.1 release, at this spec's closure, and after the successor spec. Paths added since the last run fail closed until classified, and the reproducibility gate compares against the current release for its channel"); `project-plan.md:38` (P7); `spec.md:240`; `spec.md:96` (A5, "A value added to the sources later needs a new scan of the next snapshot").
- **Priority**: high (the public repo stays behind this spec's last records until it runs).
- **Scope**: D15 names three runs: the 1.0.1 release, this spec's closure at `psl-6-5`, and after the successor spec, which is `database-config-mode`'s last step. Each run is `operations/publish-source.md` Blocks A to F with every gate: the privacy scan, ignore-rule parity and the reproducibility check against the release for the channel. Per P7, every record written after `psl-6-5`'s export (`psl-6-5`'s own records, the Phase 6 review, the full-spec review and the closing bookkeeping) reaches the public repo only with this later re-export. New paths fail closed until classified in the export manifest, so the Phase 9 task budgets for classifying `database-config-mode`'s new files. A new private value (for example a new `.env` key) is added to the scan's value sources before the run, because the scan finds only the values it is given.
- **Rationale for deferral**: D15 designs the re-export as a run after each release, and the next release is not in this spec.

## wp.org submission spec (does not exist yet; first run of `operations/release-wporg-svn.md`)

### WS-1. First run of `operations/release-wporg-svn.md`, with A11's live half (go-live W-1, pds F-S1)
- **Owner**: the submission spec, created after `database-config-mode` closes.
- **Source**: go-live W-1 (`go-live/follow-up.md:13`); pds F-S1 (`plugin-directory-submission/follow-up.md:39`); `spec.md:240`.
- **Priority**: high (for the listing).
- **Scope**: run the chapter for real (its frontmatter lists every block as unrun), including Block E's behaviour on a failing gnu.org and Block K's A11 check: a GitHub-installed copy older than the listed version, `wp_update_plugins()`, then the `update` and `update_version` columns of `wp plugin list`. The input build is `database-config-mode`'s 1.1.0 wp.org build (`<WPORG_ZIP_SHA256>` is its digest); the digest of the 1.0.1 build in `tasks/psl-3-6/handoffs/execute-result-1.md:324` is superseded by it. `Tested up to` is re-checked first (WS-5). Flip A11's live dimension in go-live's record as W-1 asks.
- **Rationale for deferral**: it needs a live wp.org listing and a finished 1.1.0.

### WS-2. The `PLUGIN_SOURCE` flip with its privacy sentence and test pin (go-live W-2)
- **Owner**: the submission spec, at listing.
- **Source**: go-live W-2 (`go-live/follow-up.md:19`); `spec.md:240`.
- **Priority**: high (flipping the constant alone leaves a false privacy sentence).
- **Scope**: `marketing-site/src/config/features.ts:44` holds `PLUGIN_SOURCE: 'github' | 'wporg' = 'github'` today. At listing, flip it to `wporg` together with the privacy-notice sentence naming GitHub as the download source and the built-output test that pins it (locate with `rg -n 'link to GitHub' marketing-site/src`), and the kit README and theme notice links, as go-live W-2 and `launch.md` Block F describe.
- **Rationale for deferral**: it runs only at listing (go-live D11).

### WS-3. The A3 and A7 human-review dimensions (pds F-S3)
- **Owner**: the submission spec.
- **Source**: pds F-S3 (`plugin-directory-submission/follow-up.md:51`).
- **Priority**: high.
- **Scope**: A7 is the un-minified `dist/` JavaScript as guideline 4 human-readable code, which only the wp.org reviewer can judge; the public source repo (`spec.md:17`) is the answer the reviewer notes give. A3 was the guarded `page.php` edit; `DCM:39` (D12) removes that edit and the starter installer's theme writes, so A3 is closed by D12 once Phase 5 lands, and the submission spec records it as moot instead of waiting for a verdict. Record both outcomes in the submission spec's own validation log.
- **Rationale for deferral**: only the wp.org reviewer can validate A7.

### WS-4. A5 precondition at submission (pds F-S5)
- **Owner**: the submission spec.
- **Source**: pds F-S5 (`plugin-directory-submission/follow-up.md:63`).
- **Priority**: high.
- **Scope**: the docs and marketing sites live and every docs link returning 200 at upload time. Both sites are live and indexable as of 2026-12-03 (noindex off at `psl-6-1`); re-check the links before upload with `check:docs-links` and a live read.
- **Rationale for deferral**: the submission is not in this spec.

### WS-5. `Tested up to` re-check at upload (pds F-S6, second half)
- **Owner**: the submission spec.
- **Source**: pds F-S6 (`plugin-directory-submission/follow-up.md:69`); `session-023.md:128`.
- **Priority**: medium.
- **Scope**: the psl-3-5 note says "the successor spec's submission check re-reads" the WordPress latest version. Do it again at upload, after DC-4's 1.1.0 check: a newer major.minor than `readme.txt:5` means a Bedrock bump and a re-test (`bash scripts/plugin-check.sh` prints the comparison) before the upload.
- **Rationale for deferral**: depends on the submission date.

## Launch and handbook upkeep (the maker acts on these)

### LU-1. DMARC `reject`, earliest 2026-12-17
- **Owner**: launch and handbook upkeep (the maker), using `operations/launch.md` Block E.
- **Source**: `[psl-6-3 → psl-6-4]` at `session-040.md:89`; `tasks/psl-6-3/handoffs/runbook-result-1.md:115` (`dmarc_decision: quarantine`, `quarantine_earliest`, `reject_earliest`); `spec.md:43` (D17: "`reject` is always handed on"); `spec.md:78`.
- **Priority**: medium (a policy tightening that protects the domain, with no deadline).
- **Scope**: DMARC went to `p=quarantine` at `psl-6-3` on 2026-12-03 (`quarantine_earliest` is 2026-12-03 and it was applied), on the maker's reasoning that Fastmail is the only sender, after 2.1 weeks at `p=none` and 3 reports dated 2026-11-19 to 2026-11-21. `reject_earliest` is 2026-12-17, the two-week end of Block E's 2-to-4-week handbook interval, so `reject` runs on or after 2026-12-17 by Block E with `<DMARC_POLICY>` set to `reject`. The gate is Block E's clean-report reading (`operations/launch.md:284`): "no report shows a sender other than Fastmail's servers failing SPF and DKIM alignment". That reading is the handbook's own and unconfirmed by any source. The reports that count are the ones in the "DMARC reports" folder dated after 2026-12-03, because none arrived after 2026-11-21 before the `quarantine` decision. A problem found in a report becomes a new spec (D17). `launch.md` keeps Block E on its unrun list until `reject` runs.
- **Rationale for deferral**: D17 hands `reject` on, and weeks of reports beyond this spec have to exist first.

### LU-2. The DMARC report watch, and SPF and DKIM before any new sender
- **Owner**: launch and handbook upkeep (the maker).
- **Source**: `[psl-6-3 → psl-6-4]` at `session-040.md:90`; `tasks/psl-6-3/handoffs/runbook-result-1.md:116`.
- **Priority**: medium.
- **Scope**: the maker watches the "DMARC reports" folder (reports go to `dmarc@sectioneditorkit.com`) for a sending tool that fails alignment, in the maker's words "keep an eye on the reports to know if a tool is not working". Any new service that sends as `@sectioneditorkit.com` needs SPF and DKIM set up before it sends, or its mail fails alignment and is quarantined, and later rejected.
- **Rationale for deferral**: an ongoing watch, not a task.

### LU-3. URL Inspection until both home pages show indexed
- **Owner**: launch and handbook upkeep (the maker), using Search Console URL Inspection.
- **Source**: `[psl-6-2 → psl-6-4]` at `session-040.md:92`; `tasks/psl-6-2/handoffs/runbook-result-1.md:115`.
- **Priority**: medium (the phase goal "both sites are indexed" is not yet observed).
- **Scope**: both home pages read "URL is not on Google" on 2026-12-03 with indexing requested. Re-read URL Inspection for `https://www.sectioneditorkit.com/` and `https://docs.sectioneditorkit.com/` until each shows indexed, and record the date each did. Both sitemaps read Success on 2026-12-03 and one Domain property covers the docs host, so no sitemap or property work is owed (`acceptance_pending: no`).
- **Rationale for deferral**: indexing time is Google's and outside any task.

### LU-4. Bing Webmaster Tools (optional)
- **Owner**: launch and handbook upkeep (the maker).
- **Source**: `[psl-6-2 → psl-6-4]` at `session-040.md:93`; `tasks/psl-6-2/handoffs/runbook-result-1.md:116`.
- **Priority**: low (optional; the maker skipped it on 2026-12-03).
- **Scope**: add both sites to Bing Webmaster Tools if wanted. No chapter gives its steps (Block C's Record asks only whether it was done), so the first run writes them into `operations/launch.md` Block C.
- **Rationale for deferral**: optional, and no source gives its steps.

### LU-5. The first `@v5` run of the purge workflow
- **Owner**: launch and handbook upkeep (the maker), reading `worldofth/sek-marketing-site` > Actions > `purge-form-submissions`.
- **Source**: `[psl-5-review, re-addressed → psl-6-4]` at `session-040.md:95`; `tasks/psl-6-1/handoffs/runbook-result-1.md:147` (`mkt_purge_workflow_v5_run: none yet`).
- **Priority**: low (a read to make, with a lapsed purge as the risk if it fails).
- **Scope**: the `@v5` change merged on 2026-12-02 and the workflow runs daily at 03:17 UTC; no run existed when read that day. Read the first run: its date, its conclusion, and whether its log shows `actions/checkout@v5` and `actions/setup-node@v5`. A failure reopens go-live L-1's change in `.github/workflows/purge-form-submissions.yml`.
- **Rationale for deferral**: no run on `@v5` existed at `psl-6-1`.

### LU-6. The A4 reliability watch for `update.json`
- **Owner**: launch and handbook upkeep (the maker); a reopened A4 becomes a new spec.
- **Source**: AVL A4 (`spec.md:95`, closed-with-deferral); `[psl-3-review → psl-6-4]` at `session-040.md:102` and `[psl-3-6 → psl-6-4]` at `session-023.md:110`, merged here.
- **Priority**: low (one live fetch passed; behaviour over time is unobserved).
- **Scope**: watch for `update.json` fetch failures on GitHub-channel installs, at update-check frequency. The updater caches a failure for about an hour and fails soft, so a failure shows as a missing update notice, not an error. GitHub's asset-download rate limits are unpublished. The reopen trigger is "a 1.0.1+ GitHub copy did not see a newer release within a day of publishing". On that evidence, reopen A4 as a new spec; the first check is at the 1.1.0 release, where an installed 1.0.1 copy should see 1.1.0.
- **Rationale for deferral**: `psl-3-6` proved one fetch on one day, and behaviour over weeks is not observable inside this spec.

### LU-7. Five pre-brand diagrams and the `wce-config*` template lines
- **Owner**: launch and handbook upkeep (the maker).
- **Source**: `[psl-2-review, re-carried → psl-6-4]` at `session-023.md:154` (original at `session-016.md:130`).
- **Priority**: low (the maker chose to keep the diagrams outdated at sign-off 4).
- **Scope**: `.context/praxis/diagrams/architecture/overall-architecture.md`, `crud-operations.md`, `wordpress-integration-bridge.md`, `reconciliation-flow.md` and `recursive-nesting.md` are `status: outdated` and still name `wce-*` identifiers; rewrite them against the current `sekeditor_*`, `SEKEditor\` and `sekeditor/*` names. The same backlog item covers the pre-brand `wce-config*` admin slugs in the live-instruction text of `.context/praxis/templates/generator/audit-procedure-template.md`, `generator/integration-sites-multi-surface.md`, `generator/react-island-on-php.md` and `evaluator/prompt-markdown-with-browser-roadtest.md` (`evaluator/prompt.md` holds an origin story and stays). Locate them with `rg -n 'wce-config' .context/praxis/templates`.
- **Rationale for deferral**: the maker kept the diagrams outdated for this spec.

## Process Notes (no successor-spec work owed)

- **Discharged inside this spec.** Go-live L-1 (the `*.netlify.app` redirects and the `@v5` bump) was done by `psl-5-2` and `psl-5-3` and read back by `psl-6-1`'s precondition output `PRECONDITION: both platform hosts redirect`; the only part left is LU-5's read. Go-live L-2's Blocks B, C and D ran at `psl-6-1` to `psl-6-3`, and Block E's `quarantine` half ran at `psl-6-3`, leaving `reject` as LU-1. Go-live W-4 (free release gates) was folded into 1.0.1 by D16 and done by `psl-3-2` (`progress/session-017.md`). Search Console sitemap acceptance and the docs property question were answered at `psl-6-2` (about 5 minutes; no separate property) and owe nothing. `operations/accounts.md`'s `_dmarc` row was corrected at `operations/accounts.md:604` by `psl-6-3`'s documentation step.
- **Not carried here because another owner holds them.** The notes addressed to `psl-6-5` (the closure re-export's Block C branch, the `rehearse-publish.sh` drift check, and the C1 follow-up on a guard for the account address in the privacy gate) and to `psl-6-review` (Appendix A evidence, the DMARC decision evidence, and Block C's unconfirmed labels) stay with those tasks. Go-live's own follow-up items S-1, S-2, B-1, B-2 and H-1 to H-5 stay in `.context/praxis/specs/archive/go-live/follow-up.md`; this spec does not change them, and Freemius waits until the wp.org listing is live (D1).
- **Privacy.** This file ships in the public source snapshot at `psl-6-5`. It names only the project's role addresses already public in the chapters, and it holds no secret, no personal address and no verification value.
