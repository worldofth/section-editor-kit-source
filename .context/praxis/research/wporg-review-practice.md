---
title: wporg-review-practice
spec: public-source-launch
created: 2026-11-23
source: create-spec Phase 2 research agent (web research)
---

> wp.org review practice as of 2026-11-23: queue, slug rules, prefix rules, guideline 4 source access, theme-file and library-plugin rules, Freemius SDK, Plugin Check 2.2.0. Recovered from the 2026-11-23 session transcript; corrections in wporg-rules-gaps.md take precedence.

## wp.org submission research for Section Editor Kit (SEK)
All sources were fetched on 2026-11-23. Nothing in the repo was edited or committed. Working files are in the scratchpad.
**Main finding:** the risks the runbook highlights (the `page.php` edit and un-minified JS) are real, but four bigger ones are not in it:
- **The plugin's basic design.** It needs the theme to hold its config and call `sek_render_sections()`, and the reviewers' checklist lists "Plugins that require themes or plugins to be edited for use" as generally not permitted.
- **The `sek` prefix.** The official Common Issues page now says not to use 3-letter prefixes, and it applies to namespaces, constants and options as well as functions.
- **Plugin Check 2.2.0.** The repo pins 2.1.0. Version 2.2.0 reports an ERROR on SEK's bundled React chunk.
- **Freemius for updates.** It cannot deliver updates to the wp.org build, and guideline 8 forbids it.
---
## 1. Queue length and process for new submissions
**Current figures**
- **Queue, 2026-11-16** (team post): 4,702 in the queue; 727 unprocessed; 1,000 new submissions that week; 627 awaiting a reviewer; 3,163 awaiting the author.
- **Queue, 2026-11-02:** 316 unprocessed.
- **Third-party report, about 2026-11-21:** "621 plugins were waiting for a first review when I submitted" (dev.to, durianlive).
- **Submission volume:** about 700 a week in May 2026, 2.7 times 2025.
- **History:** the queue peaked at about 1,050 in April 2026 and was cleared in May with "AI-assisted checks", which the team says "support reviewers; they don't replace them" (team post, 2026-06-13).
- **2025 retrospective:** the target is a first-review queue under one week. 69.5% of reviewed plugins were approved, and 38.7% of authors never replied (team post, 2026-01-07).
**Official timing statements**
- Add page: "anywhere between 1 and 10 days … within 5 business days".
- FAQ, last updated **2026-11-10**: "approved within fourteen days of initial review" for a small, correct plugin; "We aim to reply to all reviews within ten (10) business days"; "all plugins get an initial review within four weeks".
- Limit: one pending submission per account (up to 10 only for authors with over one million installs). Extra accounts get suspended.
**Changes since mid-2025**
- **Plugin Check at upload** (team post 2024-10-01, still in force): a `plugin_repo` error blocks submission. Meta ticket #7840 (fixed 2024-12-05) set the threshold: errors with severity **below 7** are shown "with a disclaimer" and do not block. Two-factor authentication has been mandatory for owners and committers since 2024-10-01.
- **Plugin Check on all updates** since 2025-10-27 (team post).
- **Release cooldown and automated security review** (official). Since June 2026 every release waits in a cooldown before the update API serves it. During the cooldown "several AI models together with Jetpack Scan" score it, and a high score blocks the release and emails all committers (handbook page "Automated Security Review", published 2026-09-09). The cooldown is "currently at 6 hours" (team post, 2026-09-09). The "Protect The Shire" announcement (2026-06-05) said "up to 24 hours".
- **New FAQ section "Are there plugins you don't accept?"** Missing from the runbook. Compared with Wayback snapshots, the framework/library sentence was already in the May 2025 copy; the other two first appear in the 2026-10-01 snapshot (FAQ dated 2026-09-01):
  - no "framework plugins or library plugins. If your plugin has to require other plugins or themes to edit themselves in order to use your plugin, it's a library";
  - no "arbitrary code insertion … PHP or JavaScript editors, file managers";
  - generally no plugins whose function already has "hundreds of comparable alternatives, unless they provide clear, meaningful differentiation".
- **Submission form:** an optional "additional information" box is "the only place to talk to a human" (third-party report). I found no other new fields or attestations. The form needs a login, so its exact fields are still unknown.
- **FAQ edit on 2026-11-10** (diffed against the 2026-10-01 snapshot): "more than 4000 people mid-review" (was 3500). The three-month-rejection step is now "find the review email, make sure to fix the issues found and submit it again"; the "reply to the email" instruction was removed.
**Confidence:** official pages and team posts.
## 2. Slug: when it is reserved, and naming rules
- **The slug comes at submission.** FAQ: "When you submit a plugin, you get an automated email telling you what the slug will be." This sentence was already in the October 2024 FAQ, so the runbook's "not confirmed" note on where the slug first appears is resolved: it is in the receipt email.
- **It can change before approval.** "You can update your slug once after submitting it." After that, write to the team; they "can make the change as long as the plugin has not yet been approved." Once approved, it is permanent.
- **Nothing is reserved before then.** Guideline 16: "Names cannot be 'reserved' for future use". A free slug in the API therefore guarantees nothing.
- **After approval, commit promptly.** "Directory names for approved plugins that are not used may be given to other developers" (guideline 16). The team closed plugins approved more than 6 months earlier with no code (team posts, 2018).
- **Status today:** `section-editor-kit`, `sek`, `section-editor` and `section-kit` all return 404 from the plugins API. Nothing similar shows in search.
- **The name itself:** "Section Editor Kit" contains no trademark (guideline 17). The FAQ bans "WordPress" or "Plugin" in slugs and version numbers. Since 2025 the team runs automated "plugin name conflict detection, branding compliance, ownership verification" (2025 retrospective). Submitting from an `@sectioneditorkit.com` address helps the ownership check (FAQ: "your email address mostly").
**Confidence:** official pages and team posts.
## 3. Why first reviews come back, and the prefix rules
**Most common reasons.** The Add page lists unescaped output, unsanitized input and missing nonces. The FAQ adds custom copies of core JS libraries, calling external files, and phoning home. The Common Issues page (last modified 2026-03-20) holds the standard email texts.
**Prefixes.** The Common Issues section "Generic function/class/define/namespace/option names" says:
> "Don't try to use two (2) or three (3) letter prefixes anymore. We host nearly 100-thousand plugins … Believe us, you're going to run into conflicts."
Its examples are `ecpt_`, `ECPT_`, `namespace ECPT;`, options, defines and globals, all 4 letters. The checklist (updated 2026-10-14) requires a unique prefix for "everything the plugin defines in the public namespace (options, functions, global variables, constants, post meta, etc.)".
What this means for SEK:
- **WPCS sets a 4-character minimum.** It merged a 4-letter minimum (PR #2479, 2025-07-22). Plugin Check's bundled WPCS 3.4.1 has `MIN_PREFIX_LENGTH = 4` and errors "The "%s" prefix is too short".
- **Plugin Check's clean result proves little.** Its own prefix scanner drops inferred prefixes shorter than 4 characters (`Prefix_Scanner.php:547-553`), and `sek_` with its underscore is exactly 4. So the clean Pass A does not show that a reviewer will accept `sek`.
- **No acronym exception.** I found nothing that exempts a 3-letter product acronym.
- **Namespacing does not help here.** A namespace is itself held to the prefix rule, and `SEK\` is 3 letters.
- **Global functions** must be prefixed and must not start with `__`, `wp_` or `_`.
The runbook's framing (only the eight global functions) understates the exposure. A reviewer applying this text can also ask for changes to the `SEK\` namespace, the `SEK_*` constants, the `sek_*` options, `_sek_data` and JS globals. The PublishPress audit dated 2026-09-29 shows reviewers flag even an unprefixed `window.copyKey`.
**No real collision found.** Nimble Page Builder (closed 2026-09-08 for a security issue) has about 220 `sek_` functions, but all are inside `namespace Nimble;`.
**Confidence:** the rule is official. How strictly reviewers apply it to `sek` is unknown. Several third-party pages quote reviewers saying prefixes must be "over 4 characters", but I could not trace that wording to a primary email.
## 4. Guideline 4: built JS and source access
- **Guideline 4:** "We require developers to provide public, maintained access to their source code and any build tools" either by "Include the source code in the deployed plugin" or "A link in the readme to the development location".
- **Common Issues email template "GPL: No publicly documented resource":** "we cannot find a non-compiled version of your javascript … If you include a link, this may be in your source code, however we require you to also have it in your readme"; source must be "a public maintained source that can be reviewed, studied, and yes, forked".
- **FAQ:** "It's fine to minify, but it's not okay to hide it."
For SEK:
- The un-minified Vite output is still compiled from TypeScript/JSX.
- The release mirror has no `src/`, no build tools and no history, so it does not meet "source code and any build tools".
- A private repo does not count.
- **Expect the reviewer to ask.** Fix it before submitting: either publish the source with `package.json`, the lockfile and `vite.config.ts` in a public repo and add a readme section naming it, or ship `src/` and the build config inside the plugin.
**Confidence:** official page and team template. I found no 2025-2026 report of build output alone being accepted.
## 5. Plugins that modify theme files
Review Checklist, last modified **2026-10-14**:
- Under "Themes and other Plugins":
  - "Don't include any themes. A theme can be required but not included or auto-installed."
  - "Don't do things in a plugin considered theme territory."
  - "Do not require other themes or plugins be edited for use as those changes would be erased on updates."
- Under "Subject Matter", generally not permitted: "Frameworks, boilerplates, and libraries plugins" and "Plugins that require themes or plugins to be edited for use."
- FAQ: requiring themes to edit themselves makes a plugin a "library".
For SEK:
- **Core design.** SEK needs YAML and templates in the theme plus a `sek_render_sections()` call (readme "Config lives in the theme"). That is the biggest judgement call in the review, larger than A3.
- **The demo install** writes PHP templates (`sek-starter-template.php` and the section `.php` files) into the active theme.
- **The config editor** writes YAML into the theme with `file_put_contents`, not `WP_Filesystem`, at `ConfigFileManager.php:226` and `:286`, and the manual setup form does the same at `AdminPages.php:1118`. The config editor never checks `wp_is_file_mod_allowed()` (pcp-report finding P064 and the theme-write sweep). Plugin Check does not test for this.
- **Precedent cuts both ways.** Field plugins whose values the theme must output (ACF, Meta Box) are listed, so the rule is applied with judgement. I found no 2025-2026 report of a review decision on theme-writing installers.
**Confidence:** the rules are official; how they will be applied to SEK is unknown.
## 6. Freemius SDK in the free plugin
- **Guideline 8** forbids "Serving updates or otherwise installing plugins, themes, or add-ons from servers other than WordPress.org's".
- **Common Issues "Update checker":** "We do not permit plugins to phone home to other servers for updates."
- **The stated purpose cannot work.** In the vendored SDK 2.13.4 (`class-freemius.php:4675-4691`), `FS_Plugin_Updater` starts only when the build is premium or the premium plugin is installed, and the product has a release on Freemius. A wp.org free build therefore keeps getting its updates from wp.org.
- **The SDK would add review surface:**
  - guideline 7 opt-in, default off, with no `anonymous_mode` (a third-party audit, 2026-08-12, records this as a violation);
  - a readme "External services" entry;
  - an up-to-date SDK (Common Issues "Libraries: Out of Date");
  - no premium-only or locked code (guideline 5);
  - limited upgrade nags (guideline 11).
- **Recommendation:** do not add Freemius to the wp.org build. If it is ever added for another reason, keep `is_org_compliant`, show the stock opt-in, and document it.
**Confidence:** the guideline is official; the SDK behaviour comes from reading its source; the review flags are third-party reports.
## 7. Readme, assets and SVN since 2026-10-16
**Unchanged:** the readme page (2026-03-11), Subversion (2025-03-26), Assets (2025-01-31), Planning (2022-07-05) and the guidelines (2026-03-11). Release Confirmation is still opt-in.
**Changed:**
- the FAQ edit of 2026-11-10 (section 1);
- the release cooldown and security review;
- **Plugin Check 2.2.0, released 2026-11-06:** adds a `react_usage` check, the `menu_image_icon` check (SEK uses a dashicon, fine), `.pcpignore`, and makes "Tested up to" readme-only.
**What Plugin Check 2.2.0's `react_usage` check does to SEK.** I ran its own regexes against the shipped `dist/assets/vendor-react-Bx4iE92f.js`:
- The pre-React-19 marker matches: React 19.2's react-dom still defines `Symbol.for("react.element")` as `REACT_LEGACY_ELEMENT_TYPE`.
- The react-dom pattern `__reactFiber$` matches, and there is no `window.ReactDOM`.
- The result is an **ERROR `inlined_react_dom`, severity 5**, in the general and `plugin_repo` categories.
- It is a false positive: the message says the bundled copy "predates React 19", but it is React 19.2.4.
- At upload, severity 5 should show as low-severity and not block (per #7840).
- The repo's gate (`scripts/plugin-check.sh` at the `site/composer.json:50` pin 2.1.0) treats any `plugin_repo` ERROR as red, so bumping the pin turns the gate red.
- Bundling React also runs against guideline 13 and the FAQ's "custom versions of packaged JavaScript libraries". Externalizing is not a simple swap: core still ships React 18 (React 19 was "punted beyond WordPress 7.1").
- I replicated the regexes but did not run Plugin Check 2.2.0 in WordPress.
**"Tested up to" timing.** In Plugin Check 2.2.0, an outdated value on a new submission is a **severity-7 ERROR (it blocks the upload)**. A value up to latest+0.1 is accepted.
- Latest WordPress today is 7.1.5, and the readme says `Tested up to: 7.1`, so it passes now.
- WordPress 7.2 is scheduled for about 2026-12-08/09. Submit before then, or test against the 7.2 RC and set 7.2.
- The runbook's Block E exits on a value "ahead of" the latest release.
**Contributors:** still "case sensitive … WordPress.org usernames" (F-S2 is still open).
**Readme:** the short description is 147 characters, within the 150 limit.
---
## Pre-submission hardening, ranked by likely review impact
1. **Source access (W-3).** Publish the TS/React source and build tooling in a public, maintained repo and add a readme "Source code / build" section naming it, or ship `src/` with the build config. This is almost certain to be raised otherwise.
2. **Theme writes and "requires theme edits".**
   - (a) Remove the `page.php` edit offer before submitting. The Block G case 4 change is already designed and is cheap.
   - (b) Consider making the demo run without writing to the theme. The plugin could serve the starter configs from its own folder through the existing `sek/theme_directory` route, and register its page template with `theme_page_templates` and `template_include`.
   - (c) Move the config editor and setup form to `WP_Filesystem` and gate them with `wp_is_file_mod_allowed()`, like `StarterInstaller`.
   - (d) Use the "additional information" box to explain the developer-tool model (theme templates consume data, as with field plugins) and the classic-theme focus.
3. **Prefix decision before submitting.** The official text says no 3-letter prefixes and covers namespace, constants, options, meta and JS globals. Each review round costs about 1-2 weeks, and the plugin has almost no users yet, so a rename (for example `sekit` or `SectionEditorKit\`) is cheapest now. If the maker keeps `sek`, extend Block J's reply to cover the namespace, constants, options and meta, not only the functions.
4. **Plugin Check.** Bump `site/composer.json` to plugin-check 2.2.0, re-run `make plugin-check`, and decide on the `inlined_react_dom` false positive. Options: a reviewer note plus an upstream report, adding `window.ReactDOM`-style externalization when core ships React 19, or a `.pcpignore` locally. A local ignore does not change what wp.org runs.
5. **Prefix the plugin's own JS globals:** `window.__googleMapsCallback__` (in `GoogleMapsProvider`) and `window.sekCurrentValues`.
6. **Do not add the Freemius SDK** to the wp.org build (section 6).
7. **Readme and timing.** Fix Contributors (F-S2). Submit before WordPress 7.2 (about 2026-12-08), or re-test and bump `Tested up to` to 7.2.
8. **Contact email.** The guidelines say "Auto-replies and emails that route to a support system are not permitted". The `accounts.md` Fastmail rules file "Any other mail" into "Correspondence", which purges after 180 days. Add a rule that keeps `plugins@wordpress.org` mail in the Inbox, unpurged: a rejected review is resubmitted by finding that thread, even months later.
9. **Pre-empt "Included Unneeded Folders: … demos".** Have a note ready that `demo-content/` and `starter/` are runtime inputs of the demo installer.
10. **Reviewer note for the "arbitrary code / file manager" exclusion.** The config editor edits YAML only, and section `templatePath` is allowlisted (`SectionRenderer::isAllowedPath` and `resolveTemplateFile`).
## Time from submission to approval
**Estimate: about 4-8 weeks. The tail runs to 3 months, and outright rejection is possible on the theme-edit point.**
- **First review:** about 1-2 weeks. The basis is the 5-business-day target, the under-one-week goal, and roughly 600-730 waiting against 900-1,000 submissions a week.
- **Rounds:** SEK should expect 2-3, given prefix, source, theme writes and React. Each costs the maker's fix time plus the team's "ten (10) business days" reply aim.
- **December:** the 7.2 release and holidays may slow things; this is not documented.
- **After approval:** search visibility takes 6-14 days after the first SVN commit. Later updates sit in the cooldown (currently 6 hours) and can be blocked by the security review.
## Corrections the runbook needs
- **Front matter and Reference: Sources.** Add the Common Issues page, the Review Checklist, the Automated Security Review page, the 2024-10-01 Plugin Check and 2FA post, and the "Protect The Shire" post. Update the FAQ date to 2026-11-10.
- **Blocks D, F and G, and the "Not confirmed" list (where the slug first appears).** The FAQ confirms the slug arrives in the automated email at submission, and that it can be updated once after submitting.
- **Block B, step 1.** Add the guideline that contact email must not auto-reply or route to a support system, and the Fastmail filing problem (hardening item 8).
- **Block E.**
  - The Plugin Check pin (2.1.0) is stale; 2.2.0 is current.
  - An outdated "Tested up to" is a severity-7 upload blocker for new submissions.
  - Plugin Check accepts latest+0.1, while Block E rejects any value ahead of the latest release.
- **Block F.**
  - Add the upload gate: `plugin_repo` errors of severity 7 or more block the upload; lower ones are shown with a disclaimer.
  - Add the FAQ's "initial review within four weeks" line.
  - Add the "Are there plugins you don't accept?" section (frameworks/libraries, arbitrary-code editors and file managers, saturated categories).
- **Block G.**
  - Replace "after a three-month rejection, submit again and reply to the old email" with the 2026-11-10 wording: "find the review email, make sure to fix the issues found and submit it again". Note "more than 4000 people mid-review".
  - Case 4 is framed too narrowly: add the checklist items on themes and theme edits.
- **Block J.**
  - The `sek_` prefix note should quote Common Issues ("two (2) or three (3) letter prefixes") and the WPCS 4-character minimum, and cover the namespace, constants, options, meta and JS globals.
  - The human-readable note should quote the "No publicly documented resource" template, which requires the link in the readme and expects build tools as well as source.
  - Add a React and Plugin Check 2.2.0 note.
- **Blocks H2, I2 and K.**
  - Since June 2026, releases go through a cooldown (6 hours now) and an AI plus Jetpack Scan review that can block a release by email.
  - Block I2 should watch for a "blocked" email.
  - Block K's A11 update check must wait out the cooldown before calling `wp_update_plugins()`.
  - It is unclear whether the first release goes through the cooldown; the info-API listing check in Block H2 may not be affected.
## Surprises and concerns
- The **library and theme-edit rules** are the largest unaddressed risk. They concern what SEK is, not a code fix, and could end in rejection rather than a revision request.
- The **Freemius-for-updates idea** cannot work for the wp.org build and is prohibited.
- **Plugin Check 2.2.0's false positive** on React 19 will show to reviewers as "predates React 19".
- **AI-assisted review** now runs on both new submissions (the internal scanner) and every release. Theme-writing code may score as risky. This is speculative and unverified.
- **Contradictory official timings** remain: 1-10 days (Add page), fourteen days and four weeks (FAQ).
