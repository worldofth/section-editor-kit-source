# Review: pds-4-review — Phase 4 (readme + directory assets)

You are conducting the single-phase code review of Phase 4 of the `plugin-directory-submission` spec.

- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Phase number: `4`
- Phase title: readme + directory assets
- Task-ID prefix for commit sweeps: `pds`
- Report output path: `.context/praxis/specs/plugin-directory-submission/reviews/phase-4-review.md` (or `phase-4-re-review.md` if a prior report exists)
- Working directory for all commands: `/data/projects/wp-component-editor/`

Phase 4 makes the free plugin's listing and directory assets submission-ready:

- **pds-4-1** pinned Bedrock's `roots/wordpress` to the latest stable release, aligned PHPUnit's WordPress test library with that core (and may have changed the `Makefile`'s `test`/`test-install` recipes so the library version follows the pin), and verified both plugins with the full gate set, both Playwright spot-check projects and Plugin Check Pass S.
- **pds-4-2** rewrote `site/web/app/plugins/section-editor-kit/readme.txt` to the wp.org standard (header block, short description, Description, Installation, FAQ, Screenshots, Changelog, Upgrade Notice, External services), set `Tested up to` from pds-4-1's version, bumped the version to `1.2.0` in the readme, the header and `SEK_VERSION`, replaced the header Description, and regenerated the free `.pot`.
- **pds-4-3** created the repo-root `wporg-assets/`: SVG sources and bundled fonts, `scripts/build-wporg-assets.mjs` with `npm run build:wporg-assets` and a `--check` mode (`npm run check:wporg-assets`), the icon and banner PNGs, and `screenshot-N.png` captures from the free site. In the nested `docs-site/` repo it added a confirmation-screen capture, its manifest record and an embed on `getting-started/demo-sections.mdx`. The maker approved the visuals at an in-pipeline gate.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. Honour these verbatim:

- The **three-section spine**: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, in that order, each equally prominent.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding IDs (`C1`, `H1`, `M1`, `L1`).
- The sub-headers inside Sections 2 and 3.
- The Context Loading Procedure, including:
  - the out-of-pipeline-commit sweep with prefix `pds`, run for the monorepo **and** for the nested repo (`git -C docs-site log`), since pds-4-3 committed there;
  - the open coordination-note sweep (`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md`; record each note's disposition as found, never assuming a state);
  - the AVL terminal-state checkpoint.
- The Lesson Alignment Verification, the AC Domain Rule, and the closing `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Do not re-state the base template's output scaffold here. The sections below ADD Phase-4 focus areas on top of the spine.

Load each task's `handoffs/task-creation-result.md`, `manifest.yaml`, latest generator, evaluator and documentation handoffs, its progress session, and for pds-4-3 every `handoffs/visual-approval-result-*.md` and every `handoffs/capture-runbook-<n>.md` if present.

## Decided scope — judge these as decisions, not gaps

These were maker or task-creation decisions (2026-10-06), recorded in the task manifests:

1. **pds-4-1**: the PHPUnit test library is reinstalled pinned to the core version (task-creation finding: `make test` loaded Bedrock's core but installed the test library at `latest`). A `Makefile` change that derives the version from the pinned core, if made, is a recorded deviation.
2. **pds-4-2**: the version bump updates the two `SEK_VERSION` test assertions to `1.2.0` (the minimum-version constant `SEK_PRO_REQUIRES_SEK_VERSION` stays `1.1.0`, D6(b)); WordPress's own feature names ("block theme(s)", "block editor") are exempt from the banned-term list where they name that feature, while "block" for SEK's sections and "custom" anywhere stay banned; `Contributors: tomhopkins` stays (no wp.org account yet; `[pds-4-2 → pds-6-2]` confirms it later); the generator chose at most five voice-conformant tags; the readme carries no docs or marketing URLs until pds-6-1 (`[pds-4-2 → pds-6-1]`); and the DoS FAQ drops the `sek_migrations_sweep_chunk_size` / migrations-sweep paragraph because that filter exists only in the pro plugin (a plan correction).
3. **pds-4-3**: the maker visual-approval gate sits after the evaluator (the plan said after the generator), with revise rounds limited to the maker's notes; an alternative icon candidate is kept under `wporg-assets/source/` for the gate; the icon and banner use the existing `SEK` wordmark (Bitter 600, `tracking-tight`, as in `marketing-site/src/components/sections/SiteHeader.astro`) rendered from SVG text, with no new logo; no `icon.svg` is shipped; and a `--check` freshness mode was added.

A decision implemented as decided is not a finding. A decision implemented wrongly or incompletely is. **Artwork taste is out of scope**: the maker approved it at the gate. You do review the brand's hard rules.

**Out of scope:** Plugin Check against the packaged artifact in a stock WordPress (Phase 5's harness, pds-5-1/pds-5-2), and the docs/marketing URL swap (pds-6-1).

**Shell facts for every command below:**

- **ripgrep skips `dist/` under `build/`** (the root `.gitignore`'s unanchored `dist` rule). Use `rg -uu` for sweeps over the packaged artifact, with a positive control.
- **Scratch convention.** Create one scratch dir outside the repo with `mktemp -d`, print it, and use its literal path in every later call (shell variables do not persist).
- **Never run two `check:package` runs, or two Playwright projects, in parallel.** Each `check:package` rebuilds `FREE/dist`; each Playwright invocation force-recreates the `php_fpm` containers (lesson `playwright-concurrent-dispatch-shared-docker-race`).

## Phase-4-specific focus areas (fold into Section 1 findings and the appendix)

- **The WordPress version is real and current.** Re-resolve the latest stable `roots/wordpress` (`cd /data/projects/wp-component-editor/docker/premium-site && docker compose exec -T -w /var/www/html php-cli composer show -a roots/wordpress`, and `curl -s https://api.wordpress.org/core/version-check/1.7/`). Record whether the pin is still the latest; a newer release since pds-4-1 is an observation for the human (it changes `Tested up to`), not automatically a defect. Confirm `make wp-cli SITE=free CMD='core version'` and the premium equivalent print the pin, and that the PHPUnit test library in each php-cli container matches it. The library carries no version of its own and `install-wp-tests.sh` silently installs trunk when a tag does not download, so read the `/tmp/wordpress-tests-lib/.sek-wp-tests-version` marker pds-4-1 wrote (it must equal the pin normalised to three parts, `7.1` → `7.1.0`) and pds-4-1's `handoffs/wp-tests-install-*.txt` (no `trying trunk`). If the `Makefile` now derives the version, confirm it reads the pinned core, normalises to three parts, reinstalls on a marker mismatch, and fails on `trying trunk`. `git diff <last commit before pds-4-1>..HEAD -- site/composer.lock` (find that commit with `git log --oneline -- .context/praxis/specs/plugin-directory-submission/tasks/pds-4-1` and take the parent of the earliest `[pds-4-1]` commit) moves only `roots/wordpress` and its requirements.
- **Regression surface.** After `make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`, run `make test`, `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build:free`, `npm run build:premium`, the four docs gates (`cd docs-site && npm run build`, `npm test`, `npm run type-check`, `npm run check:field-reference`), `make check-pot`, and `npm run check:wporg-assets`. Then run `npx playwright test --project=spot-check-free --output=test-results/pds-4-review/free`, and only after it exits, the premium project with its own output dir. Record every result in `## Validation Results` (lesson `test-failures-never-out-of-scope`: red is never yellow). Compare Playwright counts with pds-4-1's. The 1.2.0 bump changed two version assertions (`FREE/tests/DocsLinksTest.php`, `site/web/app/plugins/section-editor-kit-pro/tests/VersionGateTest.php`) to `1.2.0` as decided scope; confirm with `--testdox` (one file per invocation) that both ran, and that `SEK_PRO_REQUIRES_SEK_VERSION` and its assertion still read `1.1.0`.
- **The readme, claim by claim.** Read `site/web/app/plugins/section-editor-kit/readme.txt` in full and build your own claim list. For each claim, cite the executing `file:line` in the free plugin on every path that reaches the behaviour (lesson `trace-docs-claims-per-execution-path`). A row backed only by a docblock, the docs site or the plan is UNVERIFIED. Give particular weight to:
  - the "what the demo install writes and creates" list against `StarterInstaller::plan()` and `starter/`, in both directions;
  - every degradation path (read-only theme dir, `DISALLOW_FILE_MODS`, block theme, filesystem method);
  - the FAQ's per-request bounds (each must exist in the **free** plugin; `rg -n 'sek_migrations_sweep_chunk_size' site/web/app/plugins/section-editor-kit -g '!tests/**'; echo "SWEEP_DONE exit=$?"` gives `exit=1`);
  - the External services disclosure (re-run an outbound-call sweep over the free plugin's PHP and the free build's TS sources, and classify every hit);
  - the Upgrade Notice's `sek/render_mode` statement against `SectionRenderer.php`;
  - the changelog's sources.
- **wp.org format and agreement.** Version three-way agreement (`Stable tag`, `Version:`, `SEK_VERSION` all `1.2.0`); `Requires at least` and `Requires PHP` equal in the readme and the header; `Tested up to` equals the pin's major.minor; at most 5 tags; a short description of at most 150 characters with no markup. Run Plugin Check restricted to the readme check (slug from `make wp-cli SITE=free CMD='plugin list-checks'`) and Pass S verbatim from `pcp-baseline.md` § 2 (slice from the first `[{`): exactly B004, B005 and B044, with B043 gone.
- **Zero Pro mention and no placeholders in the listing.** Sweep the readme with `scripts/check-package.mjs`'s `TIER_B_TOKENS` and a broader `-e 'pro' -e 'premium' -e 'upgrade' -e 'migration' -e 'global section'` read-and-classify sweep. Then `npm run package:free` followed by `npm run check:package`: it must exit 1 with only `placeholder-urls` failing, on `SEK_DOCS_BASE_URL` alone; `npm run check:package -- --allow-placeholder-urls` exits 0. `cmp build/section-editor-kit/readme.txt site/web/app/plugins/section-editor-kit/readme.txt`. Confirm `wporg-assets/` is not in the artifact (`unzip -Z1 build/section-editor-kit.zip | rg -F 'wporg'; echo "SWEEP_DONE exit=$?"`).
- **Voice.** Zero U+2014 in the readme and in the new docs alt text; no banned term (list in `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`, the "Banned terms (19)" paragraph) in prose or tags, other than the decided WordPress-feature-name exemption; serial commas, sentence-case FAQ questions, exact `WordPress`/`SEK` casing.
- **The asset pipeline.** Run `npm run build:wporg-assets` twice and compare `sha256sum` of the four PNGs (and against HEAD's committed bytes: `git status --porcelain -- wporg-assets` must be empty after the runs). Prove both gates yourself with cases different from the generator's and evaluator's (read both first): a dimension violation through the exported render function on a scratch source, and a stale PNG in a **scratch copy** of the repo's `wporg-assets/` if the script accepts a directory argument, otherwise a copy-backup perturbation restored with `git checkout -- <file>` (the deliverable is committed now). `file wporg-assets/*.png` gives exact sizes. `cmp` the bundled fonts against `marketing-site/scripts/og-source/fonts/`. Read the script against `marketing-site/scripts/build-og-images.mjs`: fontconfig before the `sharp` import, an explicit source table, documented exit codes, and the five-pattern subprocess sweep.
- **Brand hard rules.** Extract colours by attribute (`fill`, `stroke`, `stop-color`, `color`, `flood-color`), so 3-digit hex, `rgb()` and named colours are caught, from `wporg-assets/source/icon.svg` and `banner.svg`, and map every one to a token in `src/styles/tokens.generated.css`; no amber or orange anywhere (invariant I6); green as identity only; the wordmark's font, weight and letter-spacing match `SiteHeader.astro`; any body line in Manrope; the banner's lower-left third clear. View the PNGs.
- **Screenshots.** Two-way reconcile between the readme's Screenshots lines and `wporg-assets/screenshot-*.png`; view each against its caption. Confirm the generator's recorded `STATE-IDENTICAL`, and independently that the free site's active theme, the `sek_starter_install` option (present or absent) and `_sek_demo_content` counts match the recorded "before" and `git status --porcelain -- site/web/app/themes/` is empty. A capture showing an error page, a different screen, or a secret is a finding.
- **The docs addendum.** The new `docs-site/src/assets/screenshots/manifest.yaml` record has its siblings' shape; the whole-manifest two-way `consumedBy` reconcile holds; the built `demo-sections` page renders the image inside "What the install writes". The change is committed in the nested repo (`git -C docs-site log --oneline -3`), not the monorepo.
- **Wiring.** `package.json` scripts (`build:wporg-assets`, `check:wporg-assets`) and the `sharp` dev dependency (range matches `marketing-site/package.json`). The root already had `sharp@0.34.5` as an optional dependency of `astro` (`^0.34.0`), so the lock legitimately re-hoists sharp and nests astro's copy under `node_modules/astro/node_modules/`, with extra `@img/*` entries; every changed lock entry must be one of those, and no other package's version may change. Check it by comparing the `packages` maps, not key lines (in lockfile v3 an in-place bump changes only `"version"` lines): run pds-4-3's `lockdiff.cjs` script (in its generator prompt, § Step 3 wiring) with the pre-phase commit as its argument, `node <scratch>/lockdiff.cjs <last commit before pds-4-1>`, and classify every line; `commands.json` tokens and notes; `wporg-assets/README.md` accurate.
- **Coordination notes.** At authoring time, `progress/session-018.md` carried 13 open notes (plus the inbound `[ms-6-2]` register copy in `spec.md`):
  - two addressed to Phase 4: `[pds-1-1 → pds-4-2]` (B043, `Tested up to`) and `[pds-2.5-1 → pds-4-3]` (the docs confirmation-screen shot);
  - eleven addressed to later phases: `[pds-3-1 → pds-5-2]`, `[pds-3-2 → pds-6-1]`, `[pds-1-4 → pds-5-2 / A6]`, `[pds-2-2 → pds-6-4]`, `[pds-2-2 → pds-6-2]`, `[pds-2-5 → pds-6-3]`, `[ms-6-2]`, `[pds-1-review → pds-6-2]`, `[pds-3-review → pds-5-2]`, `[pds-3-review → pds-6-1]` and `[pds-3-review → pds-6-2]`.

  The Phase 4 documentation steps were expected to close the two Phase-4 notes across every copy, and pds-4-2's to emit `[pds-4-2 → pds-6-1]` and `[pds-4-2 → pds-6-2]`. Record the disposition of each note you actually find. A closure must be backed by evidence in the code, the readme, the assets or the docs build, not by narrative.

## Phase 4-Specific Analyses (appendix: after Section 3, before the Recommendation)

Add this under a single `## Phase 4-Specific Analyses` header, per the base template's appendix pattern. The three-section spine stays dominant.

### Appendix A — Readme and Assets Acceptance Closure

Give MET/UNMET for each clause of spec Acceptance Criterion 5, applying the AC Domain Rule (enumerate the domain, record the command and the count):

- (a) `readme.txt` passes the wp.org readme checks (Plugin Check's readme check is the local proxy for the online validator; say so);
- (b) `Requires PHP`, `Requires at least`, `Tested up to`, `Stable tag`, license, at most 5 tags and contributors are correct, and authoritative in the main plugin file where wp.org reads them from there;
- (c) `/assets/` (here `wporg-assets/`) carries a compliant icon, banner and screenshots.

Name explicitly what is MET only provisionally: `Contributors` is unconfirmed until the wp.org account exists (pds-6-2/pds-6-3), and the readme's docs links arrive with pds-6-1. Also record the matching Success Criteria line (`project-plan.md` § Success Criteria: "header and readme agree on `Requires PHP`, `Requires at least`, `Tested up to`, `Stable tag` and license …; `wporg-assets/` carries a compliant icon, banner and screenshots") with the same split. Read "agree" per wp.org's convention: `Requires PHP` and `Requires at least` live in both files and must match, while `Tested up to` and `Stable tag` are readme-only fields that wp.org never reads from the header (pds-4-2 kept them out of the header on purpose). Their absence from the header is not UNMET.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a red gate or a Playwright regression on the new core;
- a FALSE readme claim about what the install writes, deletes or sends;
- an undisclosed external service;
- any premium mention in the readme;
- a version disagreement between readme and header;
- B043 still present;
- a non-reproducible PNG or a gate that does not fire;
- amber in the artwork;
- a screenshot that does not show its caption;
- residue on the free site.

Record these under a `### Sign-off points for the human-decision gate` sub-heading at the end of the Recommendation, as matters for the human rather than code findings:

- **Tags.** List the readme's tags with the generator's reason for each and your read.
- **Contributors.** `tomhopkins` is unconfirmed. Confirm the `[pds-4-2 → pds-6-2]` note carries it, or propose another route.
- **DoS FAQ correction.** The plan's migrations paragraph was dropped from the free readme because the filter is pro-only. Does the pro plugin need its own documentation of `sek_migrations_sweep_chunk_size` (a coordination note to a docs owner), or is it enough as is?
- **WordPress version currency.** If a newer stable release exists than the pin, should Phase 5 re-run the bump before Plugin Check, or proceed?
- **The visual-approval gate shape.** pds-4-3 used a custom `type: human` gate (approve / revise → generator / abort) after the evaluator. Should it become a catalogue note (see Section 3)?
- **Alternative icon files.** pds-4-3 kept `wporg-assets/source/icon-alternative.svg` and `icon-alternative-256.png` for the maker gate. They are outside the build table and SVN. Keep them as a record of the rejected option, or delete them now that the gate has decided (a review-fix item)?

Also record under `### Observations (no action)` two stale `1.1.0` strings that no Phase 4 task owned: the docblock at the top of `site/web/app/plugins/section-editor-kit-pro/tests/VersionGateTest.php` ("moved to 1.1.0 in lockstep"), and the pro header's informational `SEK tested up to: 1.1.0` in `section-editor-kit-pro.php`, which no code reads. Say whether either should be routed (for example to a pro release task) or left.

## Section 2 and Section 3 considerations

Weigh these when writing Sections 2 and 3. Recommend only those the phase's evidence supports, and add others you find:

- **Lesson candidates** (Section 2):
  - **WordPress test-library versus core drift.** `install-wp-tests.sh … latest` pins nothing, and the library is cached per container, so PHPUnit can silently test a different release from the one under `web/wp`. Decide whether this is a new platform lesson or a sharpening of an existing testing lesson.
  - **A docs claim inherited from a pre-split feature.** A free-plugin readme paragraph described a pro-only filter for months, and the Tier B denylist could not catch it because the filter name was not a token. Consider whether `trace-docs-claims-per-execution-path` should name "verify the claim exists in **this** product's code" for a free/pro split.
  - **A brand mark rendered from font text** through bundled fonts instead of a screenshot: reproducible, scalable, and reviewable as source.
- **Template catalogue candidates** (Section 3):
  - a note-level catalogue entry for the **maker visual-approval gate** (generator → evaluator → `type: human` approve/revise/abort → documentation), at single-instance note level unless you find a second instance;
  - whether `generator/node-build-script.md` should name the image-rasteriser shape (bundled-font fontconfig, explicit source table, dimension gate, `--check` mode) as a second worked example beside the packager;
  - whether `generator/product-docs-content.md` needs a "wp.org readme" adaptation note (inverted tier discipline, External services section, the screenshot-captions contract with an asset task).

Save the report to the output path above.
