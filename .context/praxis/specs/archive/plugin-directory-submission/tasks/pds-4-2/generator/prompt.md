# Generator: pds-4-2 — wp.org `readme.txt`, header metadata, and the 1.2.0 version bump

You are a generator writing the free plugin's WordPress.org listing text and finalising its release metadata. The deliverables are a rewritten `readme.txt` that conforms to the wp.org standard and is true against the shipped code, a main plugin file header that agrees with it, a version bump to `1.2.0` in all three places, and a regenerated `.pot`. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/product-docs-content.md` for the content disciplines: the truthfulness pin, Discipline 3 with its per-path clause, Discipline 5 (voice conformance), "index large source files", and the Output Format's truthfulness table. Discipline 2 (screenshot manifest) does not apply: the readme embeds no images, and its Screenshots captions are a contract with pds-4-3 instead (Step 5). Discipline 4 is **inverted** here (Step 4). Follow `.context/praxis/templates/generator/general.md` for the PHP header edit, the Docker preflight before `make test`, and § Shell (zsh) hazards. Prose-only abbreviations: `FREE/` = `site/web/app/plugins/section-editor-kit/`. Runnable commands use full repo-relative paths.

Every codebase fact in this prompt (line numbers, file contents, behaviour) was true at authoring time and is a hypothesis at dispatch time. Verify each against the live tree before relying on it. Where the tree disagrees, the tree wins and you record the difference in the handoff.

**Scratch convention.** At the start, create one scratch dir outside the repo with `mktemp -d`, print its path, and use that **literal** path in every later Bash call (shell variables do not persist between calls). It is written `<scratch>` below.

## Why (read first)

Read `spec.md` (§ What We Know, the wp.org rules bullets; Requirements § readme + assets; Acceptance Criterion 5; § Planning Decisions D1 and D6) and `project-plan.md` § Phase 4 (pds-4-2). The readme is the first thing a wp.org reviewer and every prospective user reads. A claim the code does not back is a review problem and a trust problem, so the truthfulness pin is load-bearing. Since WordPress 5.8, `Requires PHP` and `Requires at least` are read from the main plugin file header, while `Tested up to` and `Stable tag` are read from `readme.txt`. The two files must agree wherever they overlap.

## Decided scope (maker decisions at task creation, 2026-10-06)

Treat these five as settled:

1. **Contributors stays `tomhopkins`.** The wp.org account does not exist yet (plan decision D6(d) assumed it would). Keep `Contributors: tomhopkins` and record in the handoff that the username is unconfirmed, so the documentation step can emit a note for the submission runbook (pds-6-2) to confirm or correct it before the ZIP is uploaded.
2. **Tags: at most 5, chosen by you, voice-conformant.** Replace today's `page builder, sections, blocks, component editor`. "page builder" and "block" are banned brand terms, and `blocks` misdescribes a plugin that is not a block-editor plugin. Choose up to five tags that describe what the plugin does, in the terms a WordPress user would search for, and that pass the banned-term list. Record your choice with a one-line reason per tag. The maker signs them off at the Phase 4 review.
3. **No docs or marketing URLs in the readme yet.** The production domains are not bought (D1), and `check:package`'s `placeholder-urls` rule scans `readme.txt`, so a placeholder link would add a second expected failure. Write the readme without links to the docs or marketing sites, and record in the handoff where pds-6-1 should add them (which sections, which pages). Links to third-party terms and privacy pages (Step 3, External services) are real URLs and are required.
4. **The DoS FAQ drops the migrations paragraph (plan correction).** The plan said to keep "the `sek_migrations_sweep_chunk_size` filter details exact". At task creation that filter and the "content-type migration sweeps" were found to exist only in the pro plugin (`site/web/app/plugins/section-editor-kit-pro/includes/RestController.php`, the `apply_filters('sek_migrations_sweep_chunk_size', …)` call); the free plugin has neither. Today's free readme therefore makes a claim the free code does not back and alludes to a premium feature. The maker chose to keep the FAQ's reasoning, list only bounds the free code applies, and drop the migrations paragraph (Step 2). Confirm the filter is absent from the free plugin's code with `rg -n 'sek_migrations_sweep_chunk_size' site/web/app/plugins/section-editor-kit -g '!tests/**' -g '!readme.txt'; echo "SWEEP_DONE exit=$?"` (expect `exit=1`; the readme is excluded because today's readme is the one place it appears) and record it. After Step 2, re-run it without the `-g '!readme.txt'` exclusion: it must also give `exit=1`. This is lesson `spec-assumption-verification` applied to the plan: a plan instruction is a hypothesis until the code backs it.
5. **WordPress's own terms are exempt from the banned-term list, narrowly.** The rulebook bans `block` and `custom`, but a WordPress user must recognise WordPress's own feature names. The readme may say "block theme" / "block themes" and "block editor" when it names that WordPress feature (the same footing as the rulebook's H2 exception for genuine UI labels), and nowhere else: never "block" for SEK's sections, never "custom" anywhere ("page template", not "custom page template"; "your own sections", not "custom sections"). Record every exempted hit in the voice sweep with this rule as the reason.

## Step 0 — Predecessor output and runtime reads

Your dependency is pds-4-1, which pinned Bedrock to the latest WordPress release. Read its latest `handoffs/generator-result-*.md` and `handoffs/evaluator-result-*.md` under `.context/praxis/specs/plugin-directory-submission/tasks/pds-4-1/`. The `## For pds-4-2` block in the generator result gives the exact pinned version, the `Tested up to` value (major.minor) and Plugin Check's B043 message. Use the evaluator's confirmed values if the two differ. If pds-4-1's Deviations section reports anything that affects the readme (for example a feature that behaves differently on the new core), honour it.

Then read these live:

- `FREE/readme.txt` (23 lines at authoring time). The `== Availability & DoS Scope ==` section's reasoning survives in the FAQ, corrected per decided scope item 4 (Step 2).
- `FREE/section-editor-kit.php` header and constants: `Version: 1.1.0`, `define('SEK_VERSION', '1.1.0')`, `Requires PHP: 8.2`, `Requires at least: 6.7`, `Description: A component-based section editor for WordPress, powered by React.` Leave `Plugin URI` and `SEK_DOCS_BASE_URL` alone: pds-6-1 owns both.
- `FREE/languages/section-editor-kit.pot` (`Project-Id-Version: Section Editor Kit 1.1.0`, and the `Description of the plugin` msgid).
- `Makefile` → `make-pot` and `check-pot`, and `FREE/bin/generate-pot.sh`.
- `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § 2 (the Plugin Check command shape and the "Output shape" note) and row B043.
- The voice authority, read live: `.context/brand/subjects/wp-component-editor/system/voice.yaml` and `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` (hard rules H1–H8, the banned-term bank, the terminology bank).
- The register note addressed to you: `rg -n -F '[pds-1-1 → pds-4-2]' .context/praxis/specs/plugin-directory-submission/progress/` (B043, `Tested up to`).
- `scripts/check-package.mjs`: its Tier B token list and the `placeholder-urls` regex, both of which scan `readme.txt`.
- The source of every claim you will make. Starting points (index any file over about 500 lines with `rg -n 'function ' <file>` first):
  - the first-run install: `FREE/includes/StarterInstaller.php` (`plan()`, `install()`, `uninstall()`, the read-only and block-theme blockers, `DISALLOW_FILE_MODS`), `FREE/includes/AdminPages.php` (the Sections empty state and the confirmation screen), `FREE/includes/DemoContentHandler.php`, `FREE/starter/` (what is written into the theme), `FREE/starter/page-templates/sek-starter-template.php`;
  - rendering: `FREE/includes/SectionRenderer.php` (the `classic` default and the `sek/render_mode` filter), `FREE/includes/helpers.php` (`sek_render_sections()`);
  - the editor and config editor: `FREE/includes/MetaBox.php`, `FREE/includes/AdminPages.php`, `build-profiles/free.yaml` (which field groups the free build enables);
  - Google Maps: `src/components/maps/GoogleMapsProvider.tsx` (loads `@vis.gl/react-google-maps`' `APIProvider` only when a key is set), `src/components/fields/AddressField.tsx`, `LocationField.tsx`, `MapField.tsx`, `FREE/includes/Settings.php` (`sek_google_maps` option), `FREE/includes/MetaBox.php` (passes the key to the editor), and `build-profiles/free.yaml` (`google-maps: true`);
  - availability: `FREE/includes/ClipboardRepository.php` (`MAX_ENTRIES_PER_USER`, the `LIMIT` queries), `FREE/includes/RestController.php`, `FREE/includes/SectionDataSanitizer.php` and `FREE/includes/PostMeta.php` for any input-size cap (decided scope item 4).

The docs-site pages `docs-site/src/content/docs/getting-started/install.mdx` and `demo-sections.mdx` describe the same flows in docs register. Read them for consistency, but the code wins where they differ.

## Step 1 — The header block

Write the standard wp.org header, in this order:

```
=== Section Editor Kit ===
Contributors: tomhopkins
Tags: <up to 5>
Requires at least: 6.7
Tested up to: <major.minor from pds-4-1>
Requires PHP: 8.2
Stable tag: 1.2.0
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

<short description>
```

- **Short description:** one line, 150 characters or fewer (count it from the file, not by retyping it, because a single-quoted `printf '%s' '<line>'` breaks on any apostrophe: `sed -n '<N>p' site/web/app/plugins/section-editor-kit/readme.txt | tr -d '\n' | wc -m`, where `<N>` is the short description's line number; record the count), with no markup. It says what the plugin does for a site owner. It must not be the current React-centred line ("component-based … powered by React"): "component" is a banned term, and React is an implementation detail.
- `Requires at least` stays `6.7` and `Requires PHP` stays `8.2` (spec: "`Requires at least` stays 6.7").

## Step 2 — The sections

Use the standard section names the wp.org readme parser recognises, which are genuine directory labels (the voice rulebook's H2 exception): `== Description ==`, `== Installation ==`, `== Frequently Asked Questions ==`, `== Screenshots ==`, `== Changelog ==`, `== Upgrade Notice ==`, plus `== External services ==` (Step 3). FAQ questions use `= Question? =` and sentence case.

- **Description.** What the plugin is and who it is for, in the brand's terms (sections defined in theme files, content stored as JSON in post meta, presentation owned by the theme's templates; check `voice.yaml`'s terminology bank for the right words). State plainly that it **targets classic themes** and that **block themes are not supported**. Name the first-run demo install as the way to see it working on a theme with no configuration. No marketing superlatives (banned-term list).
- **Installation.** Installing and activating, then the two paths: the demo install (where the card appears, that a confirmation screen lists every change before anything is written, what it writes into the active theme and creates in the database, how removal works, and that a read-only theme, `DISALLOW_FILE_MODS`, or a block theme falls back to instructions), and configuring a theme by hand. Every item in the "what it writes" list must match `StarterInstaller::plan()` and the files under `FREE/starter/`, traced per path (Discipline 3).
- **Frequently Asked Questions.** Include at least:
  - "Does it work with block themes?" (no, with the reason the code gives);
  - "What does the demo install change in my theme?" (short, pointing back to Installation);
  - "Does the plugin rate-limit requests?" This folds in today's `== Availability & DoS Scope ==` text, **corrected** (decided scope item 4). Keep the reasoning about application-level throttles (counters persisted to `wp_options` or transients turn a CPU spike into a write flood) and where volumetric protection belongs (host, CDN, WAF, reverse proxy). Replace the "what the plugin does contribute" paragraph with only the per-request bounds the **free** plugin actually applies, each traced to an executing `file:line` in `FREE/` (at authoring time: `ClipboardRepository`'s `LIMIT`-bounded queries and its `MAX_ENTRIES_PER_USER = 50` cap; enumerate the rest yourself, for example REST input caps in `FREE/includes/RestController.php` or `SectionDataSanitizer.php`, and claim nothing you cannot cite). Drop the migrations-sweep and `sek_migrations_sweep_chunk_size` paragraph entirely. Rewrite the punctuation for the voice rules: today's text contains U+2014 em dashes, which H1 bans.
  - Any question whose answer a reviewer is likely to want: for example, "Does it send data anywhere?" (point to External services).
- **Screenshots.** A numbered list whose line `N` is the caption of `screenshot-N.png`. See Step 5.
- **Changelog.** A `= 1.2.0 =` entry describing this release truthfully (it is the first WordPress.org release). Derive the entries from shipped code and this spec's completed tasks (`tasks/index.yaml` titles, `progress/` sessions), not from memory: the first-run demo install, the `classic` default render mode, bundled fonts, and whatever else is real. You may summarise the pre-wp.org history under `= 1.1.0 =` only if you can source it (git history of `FREE/section-editor-kit.php`'s `Version` line); otherwise omit earlier versions.
- **Upgrade Notice.** A `= 1.2.0 =` entry of one or two sentences. If the `classic` default render-mode flip (plan decision D2) affects anyone upgrading from 1.1.0 (a Sage/Blade theme must now return `'sage'` from the `sek/render_mode` filter), say so; verify the filter name and value in `SectionRenderer.php`.

Write the whole readme in the brand voice: zero U+2014, serial commas, sentence-case questions, identifiers in backticks, `WordPress` and `SEK` cased exactly.

## Step 3 — External services

wp.org requires a readme section disclosing every external service the plugin calls, what is sent, when, and links to the service's terms and privacy policy. Trace every path before writing:

- **Google Maps JavaScript API.** At authoring time, `GoogleMapsProvider.tsx` mounted `APIProvider` (which loads the Maps JavaScript API from `maps.googleapis.com`) only when a Maps API key is configured, and rendered a "key not configured" notice otherwise. It was used by the address, location and map fields in the editor. Verify: which screens load it (editor only, or also the front end? sweep `FREE/includes` and `FREE/starter` for any front-end Maps load), what is sent (the site's API key; and for address/place search, whatever the user types; read `AddressField.tsx` and the search component it uses), and when (only when a site owner has saved a key in the Google Maps settings and an editor opens a page with such a field). Link Google's terms (`https://cloud.google.com/maps-platform/terms`) and privacy policy (`https://policies.google.com/privacy`); open both with `curl -sI` and record the status codes.
- **Anything else.** Sweep for other outbound calls in the shipped plugin (`rg -n -e 'wp_remote_' -e 'https://' -e 'http://' site/web/app/plugins/section-editor-kit/includes site/web/app/plugins/section-editor-kit/section-editor-kit.php` and the free bundle's sources under `src/`), and classify each hit as a service call, a link the user clicks, or a non-call (a schema URI, a license URL). Only real service calls go in the section. Record the classification table in the handoff. The bundled fonts load locally (Phase 1), so no font service is disclosed; confirm that with `rg -n 'fonts.googleapis' site/web/app/plugins/section-editor-kit -g '!tests/**'; echo "SWEEP_DONE exit=$?"`.

## Step 4 — Zero Pro mention

The free plugin's listing must not mention, advertise or allude to the premium plugin (spec: "zero Pro mention"; wp.org guideline #5, trialware). This inverts product-docs Discipline 4: there is no tier badge, and no premium feature is named at all, including global sections and mass migration. Read the `TIER_B_TOKENS` array in `scripts/check-package.mjs` (do not run the script for this), then sweep the readme for each token with `rg -n -i -F -e '<token>' … site/web/app/plugins/section-editor-kit/readme.txt; echo "SWEEP_DONE exit=$?"`, plus `-e 'pro' -e 'premium' -e 'upgrade to'` as a broader manual sweep whose hits you read and classify. The expected result is zero premium hits.

## Step 5 — The Screenshots contract with pds-4-3

pds-4-3 captures `screenshot-1.png` … `screenshot-N.png` to match your captions, on the free site after a starter install. So each caption must describe a screen that exists and is reachable on a stock classic theme after the demo install. The plan's suggested set was four shots: the editor on the demo page, the install confirmation screen, the rendered front end of the demo page, and the config editor. Choose between 3 and 6 shots. Verify each screen's route in code before writing its caption (lesson `spec-assumption-verification`, URL facet: an assumed admin route can resolve to a fallback) (an `add_menu_page`/`add_submenu_page` slug, the demo page's editor, the front end) and write each caption as one sentence.

Add a `## For pds-4-3` block to your handoff listing, for each `N`: the caption verbatim, the screen, the route or URL shape (for example `wp-admin/admin.php?page=…` or "the demo page's edit screen"), and the state it must be in (for example "the confirmation screen before Confirm", "the editor with the hero section expanded").

## Step 6 — Header metadata, version bump, `.pot`

- In `FREE/section-editor-kit.php`: `Version: 1.2.0`, `define('SEK_VERSION', '1.2.0')`. Set the header `Description:` to your short description, or a shortened form of it (the header Description is shown on the Plugins screen and is extracted into the `.pot`; it must not carry the banned "component"). Do not add `Tested up to` or `Stable tag` to the header (they are readme fields).
- Regenerate the `.pot` with `make make-pot` (it runs in the premium php-cli container by default because only that container mounts both plugins), never by hand (lesson `schema-generation-invariant`). Then `make check-pot` must exit 0. Inspect `git diff site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot`: the expected changes are `Project-Id-Version` (`1.2.0`) and the `Description of the plugin` msgid. The pro plugin's `.pot` must be unchanged (`git diff --stat` shows no `section-editor-kit-pro/languages` change). Any other msgid change is a finding to explain.

## Step 7 — Validate

Run each separately, capturing the exit code off the command (`cmd > <scratch>/x.log 2>&1; echo "exit=$?"`), with both stacks up (`make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`):

- **Version agreement:** `rg -n -e 'Stable tag' -e 'Version:' -e 'SEK_VERSION' site/web/app/plugins/section-editor-kit/readme.txt site/web/app/plugins/section-editor-kit/section-editor-kit.php` shows `1.2.0` in all three places. `Requires at least` and `Requires PHP` match between the readme and the header.
- **Plugin Check readme checks.** Read `make wp-cli SITE=free CMD='plugin list-checks'` (or `wp plugin check --help`) to find the readme check's current slug; do not assume `plugin_readme`. Run Plugin Check restricted to it, in the Pass S command shape from `pcp-baseline.md` § 2 with `--checks=<slug>`, and record the JSON verbatim (slice from the first `[{`; an empty result prints no array, so record the raw output). Every readme finding is fixed. Then run Pass S verbatim: B043 must be gone, leaving exactly B004, B005 and B044.
- **Voice:** `rg -c '—' site/web/app/plugins/section-editor-kit/readme.txt` prints nothing (zero), and a banned-term sweep built from the rulebook's list (`voice-rulebook.md`, the "Banned terms (19)" paragraph) returns no prose hits other than decided scope item 5's WordPress feature names (identifiers in backticks are also exempt; classify every hit).
- **Short description length and tag count**, recorded.
- **Release gate:** `npm run package:free`, then `npm run check:package`. It must exit 1 with **only** `placeholder-urls` failing, and that rule's only hit must still be `SEK_DOCS_BASE_URL` in `section-editor-kit.php` (the readme adds none). Then `npm run check:package -- --allow-placeholder-urls` must exit 0. Never run two checks at once (each rebuilds `FREE/dist`). Sweeps over `build/` use `rg -uu`.
- `make test` and `make check-pot` green. Two PHPUnit tests pin the old version and fail on the bump: `FREE/tests/DocsLinksTest.php` (`test_sek_version_is_1_1_0`, `assertSame('1.1.0', SEK_VERSION)`) and `site/web/app/plugins/section-editor-kit-pro/tests/VersionGateTest.php` (the `assertSame('1.1.0', SEK_VERSION)` assertion). Update both to `1.2.0` and rename the free test method to `test_sek_version_is_1_2_0` (and the pro one if its name carries the version). Leave `SEK_PRO_REQUIRES_SEK_VERSION` and its assertion at `1.1.0`: it is a minimum-version gate (`version_compare … '<'`), and plan decision D6(b) keeps it. Confirm the renamed tests ran with `--testdox`, one file per invocation (the pro file needs the cross-dir bootstrap shape in `.context/praxis/templates/evaluator/prompt.md` § PHPUnit Dot-Progress vs Named-Test Verification).

## Boundaries

Edit `FREE/readme.txt`, the `Version` and `Description` header lines and `SEK_VERSION` in `FREE/section-editor-kit.php`, and `FREE/languages/section-editor-kit.pot` (via `make make-pot` only). You may also edit the two version assertions named in Step 7 (`FREE/tests/DocsLinksTest.php` and `site/web/app/plugins/section-editor-kit-pro/tests/VersionGateTest.php`), and nothing else in either test suite. Do not edit `Plugin URI`, `SEK_DOCS_BASE_URL`, `SEK_PRO_REQUIRES_SEK_VERSION`, any other plugin source, any other pro-plugin file, the docs site, `spec.md`, or other tasks' files. Do not create `wporg-assets/` or screenshots (pds-4-3). Do not commit.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`, following product-docs-content.md's Output Format. Its Acceptance Reasoning includes:

- the truthfulness table: each load-bearing claim in the readme → the executing `file:line` per entry path, with the domain enumerated for any "every/any/each" claim;
- the External services classification table and the two `curl -sI` status codes;
- the tags with a reason each, the short description with its character count, and the Contributors note (unconfirmed username, for pds-6-2);
- where pds-6-1 should add docs and marketing links;
- the zero-Pro sweep, the voice sweep and the version-agreement output, verbatim;
- the Plugin Check readme-check output and the Pass S row list, verbatim;
- the `.pot` diff summary and `make check-pot` exit code;
- the `check:package` results (both runs);
- the `## For pds-4-3` block.

Record departures in Deviations with `pre_approved`/`budget_counted` per item (the five decided-scope items above, and the two version-test updates, are task-creation decisions, not deviations). In "Lessons applied", enumerate `schema-generation-invariant` and `spec-assumption-verification` by id (this task's prescribed lessons), plus `trace-docs-claims-per-execution-path` and `handoff-runtime-read` if you applied them.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
