# Review: pds-2-review — Phase 2 (First-run install)

You are conducting the single-phase code review of Phase 2 of the `plugin-directory-submission` spec.

- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Phase number: `2`
- Phase title: First-run install
- Task-ID prefix for commit sweeps: `pds`
- Report output path: `.context/praxis/specs/plugin-directory-submission/reviews/phase-2-review.md` (or `phase-2-re-review.md` if a prior report exists)

Phase 2 lets the free plugin demonstrate itself on a classic theme that has no SEK configuration:

- **pds-2-1** authored the bundled starter tree. It holds two self-contained classic sections (`sek-hero` and `sek-feature-highlights`, scoped `sek-starter-` CSS, no theme helpers), a `sek.yml` config root, a flat `page.yaml`, and the `starter-demo.json` fixture. It also gave `ConfigLoader` an optional config-filename argument.
- **pds-2-2** flipped the default render mode to `classic` (D2), with the Sage themes opting in through `sek/render_mode`. It added `SectionRenderService::renderPage()` and the theme-facing `sek_render_sections()` template tag (read through an explicit `$GLOBALS['sek_section_render_service']` slot). It also made the classic full-page preview honour an assigned page template.
- **pds-2-3** built `StarterInstaller`. `plan()` returns item and blocker codes. Writes go through `WP_Filesystem`. A token-detected `page.php` edit is backed up first. Failures roll back, a sha1 manifest is kept, and hash-checked uninstall reverses the install.
- **pds-2-4** parameterised `DemoImporter` with `DemoDescriptor`. `showcase()` is unchanged; `starter()` uses the bundled loader, the hero image only, no menu, and the page template. Demos are scoped by marker value.
- **pds-2-5** wired the admin flow: the empty-state card, the hidden `sek-starter-install` confirmation screen (install and remove modes), the admin-post handlers, read-only and block-theme degradation, the strings, and an eight-step browser matrix. Its documentation step made the A1/A2/A4 AVL flips and authored `architecture/first-run-install-flow.md`.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. Honour these verbatim:

- The **three-section spine**: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, in that order, each equally prominent.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding IDs (`C1`, `H1`, `M1`, `L1`).
- The sub-headers inside Sections 2 and 3.
- The Context Loading Procedure, including:
  - the out-of-pipeline-commit sweep with prefix `pds`;
  - the open coordination-note sweep (`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md`; record each note's disposition as found, never assuming a state);
  - the AVL terminal-state checkpoint.
- The Lesson Alignment Verification, the AC Domain Rule, and the closing `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Do not re-state the base template's output scaffold here. The sections below ADD Phase-2 focus areas on top of the spine.

Load each task's `handoffs/task-creation-result.md`, `manifest.yaml`, latest generator/evaluator/documentation handoffs, and its progress session.

## Decided scope — judge these as decisions, not gaps

Five maker decisions were taken at task-creation time (2026-10-05). The phase's tasks implemented them, and each is recorded in that task's manifest (and, where the prompt required it, in `spec.md` § Planning Decisions):

1. The bundled config root is `starter/sek.yml`, with a `ConfigLoader` filename argument, because `plugin_repo` `hidden_files` forbids dotfiles (pds-2-1).
2. `sek_render_sections()` calls the new `renderPage()`, not `render()`, because `render()` is the Point B content walker. It double-renders nested instances and carries no preview ids (pds-2-2).
3. The classic preview honours `get_page_template_slug()` (pds-2-2).
4. There is no public `sek_render_service()` accessor; an explicit `$GLOBALS` slot is used instead (pds-2-2).
5. The starter creates no nav menu, and demos are scoped by marker value; the starter never adopts a page by slug (pds-2-4).

A decision implemented as decided is not a finding. A decision implemented wrongly or incompletely is.

## Phase-2-specific focus areas (fold into Section 1 findings and the appendices)

- **The default flip left nothing behind.** Run `rg -n -i "default.{0,12}'sage'|defaults? to 'sage'|'sage'\)" site/web/app/plugins site/web/app/themes site/web/app/mu-plugins tests/e2e -g '!vendor' -g '!node_modules' -g '!*.blade.php'` and `rg -n "sek/render_mode" site/web/app tests/e2e`, and reconcile both against pds-2-2's sweep table. Confirm the test inversion was a rename-and-flip, not a delete: compare the renderMode test count against the pre-phase file. Derive the pre-phase base as the parent of the first Phase 2 commit: `BASE=$(git log --format=%H --grep='^\[pds-2-' | tail -1)^`, in the same Bash call as `git show "$BASE":site/web/app/plugins/section-editor-kit/tests/SectionRendererTest.php`. Shell variables do not survive between Bash calls, so re-derive `$BASE` at the start of **every** Bash call that uses it. Use it wherever this prompt says "before the phase". Rebuild (`npm run build:free && npm run build:premium`) and run `npx playwright test --project=spot-check-free --output=test-results/pds-2-review/free`, then `--project=spot-check-premium --output=test-results/pds-2-review/premium`. Run them **sequentially** (lesson `playwright-concurrent-dispatch-shared-docker-race`) and record your own counts.
- **`renderPage()` is a faithful page twin and a documented, not silent, fork.** Build Appendix B. Then judge the private walker against lesson `section-callsites-must-mirror-reconciliations-recursive-descent`. It must recurse through `tabs` and find `sections`/`children` instances by discriminator, stop at instance boundaries, and carry a callsite comment that states the delta from `descendFields()`. Confirm `render()`, `renderSectionInstance()` and `descendFields()` are byte-identical to before the phase.
- **Installer safety.** Read `StarterInstaller` in full. Check:
  - containment against the `realpath` of the theme dir, including not-yet-created paths;
  - symlink refusal;
  - `install()` recomputing blockers itself (TOCTOU);
  - backup before edit and restore only on a hash match;
  - rollback to a byte-identical theme;
  - writes only via `$wp_filesystem`;
  - the `page.php` detection being token-based, with every not-offered variant tested.

  Spot-run one install and uninstall on a **throwaway** classic theme you create under the container's temp dir, via `wp eval-file`. Never use a committed theme. Diff the theme before and after.
- **Demo scoping and back-compat.** Confirm every `deleteMarked*()` and the attachment-reuse lookup filter on key and value. Confirm `showcase()` uses `'1'` and the original option names. Confirm the cross-demo isolation tests exist in both removal orders. `DemoImporterTest.php` and `DemoImporterClassicThemeTest.php` must be unchanged since before the phase.
- **Admin security.** On the new screen and handlers, check:
  - the nonce is sanitised before verification;
  - `manage_options` is checked before any service call;
  - every exit redirects;
  - escaping is applied at every output;
  - the `mode` routing arg is whitelisted;
  - no Confirm button appears while blockers exist;
  - the import-failure rollback is in place;
  - the showcase-import guard is in place.

  Check the new `Strings` keys for global uniqueness, translators comments and numbered placeholders, and confirm that the `.pot` only gained msgids.
- **Plugin Check, third run.** Run Pass S from `pcp-baseline.md` § 2 verbatim. The result must be exactly B004, B005, B043 and B044. Every annotation added in Phase 2 must be line-scoped, on the reported line, naming the reported sniff, with a true reason (in particular the page template's `OutputNotEscaped` line).
- **Regression surface.** Run `make test`, `make check-pot`, `npm run type-check`, `npm run lint`, `npm run test`, `npm run build:free` and `npm run build:premium` yourself, and record them in `## Validation Results` (lesson `test-failures-never-out-of-scope`: red is never yellow).
- **Coordination notes.** Phase 2 was expected to emit notes to docs-site (the render-pipeline page and the template-tag page), pds-6-4 (the Sage starterkit ZIP filter), pds-6-2 (`sek_render_sections()` in the prefix inventory), and notes between pds-2-1/2-3/2-4/2-5. Record the disposition of each note you actually find; do not assume which exist. Phase 1's eight open notes (four to Phase 3, one each to pds-4-2 and pds-5-2, two to Phase 6) should be re-carried untouched.

## Phase 2-Specific Analyses (appendices: after Section 3, before the Recommendation)

Add these under a single `## Phase 2-Specific Analyses` header, per the base template's appendix pattern. The three-section spine stays dominant.

### Appendix A — First-Run Acceptance Closure

Give MET/UNMET for each clause of spec Acceptance Criterion 3, applying the AC Domain Rule (enumerate the domain, record the command and the count):

- (a) on a stock classic theme with no `.sek.yml`, the confirmation screen itemises **every** change (diff the screen against `plan()`);
- (b) confirming writes the config, templates and render invocation, and creates the demo page and media;
- (c) the two sections render on the front end;
- (d) removal reverses all of it (files, page, media, options, and `page.php` if edited);
- (e) a read-only theme degrades to instructions without error.

Re-run the core browser steps yourself on the free site with `twentytwentyone`: install, render, live preview through the assigned template, remove, and read-only degradation. Install the theme via `docker compose exec`, record and restore the active theme, the file permissions and the `_sek_demo_content` counts by marker value, and use absolute screenshot paths (`agent-browser screenshot --full <absolute-path>`). Do not merely trust pds-2-5's matrix.

Then verify the AVL dispositions in `spec.md` against the evidence:

- A2 and A4 are terminal;
- A1 reads `Confirmed (code-side); closed-with-deferral (human review → Phase 6)`;
- A3 is `Pending`, with an explicit deferral to pds-6-3;
- A5–A7 are unchanged.

### Appendix B — `renderPage()` ↔ theme-loop contract parity

Build a table with a row per contract element: wrapper; `sekAttr` in preview vs live; global-wrapper action and child `sekAttr`; error-div shape and `sekAttr`; allow-gate; value source (preview override vs stored); nested-instance handling; empty values in preview (the empty wrapper, as `starterkit-classic/page.php` prints) vs live (`''`). The columns are `starterkit-classic/inc/render.php`, the Sage `sek-sections`/`sek-section` partials, and `renderPage()`, plus a verdict per row. A divergence without a stated reason is a finding.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. An UNMET clause in Appendix A, a Plugin Check finding beyond the four owned rows, a theme write outside `WP_Filesystem`, or a path-containment gap is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low.

Record these under a `### Sign-off points for the human-decision gate` sub-heading at the end of the Recommendation, as matters for the human rather than code findings:

- **A4 aesthetic**: do the two starter sections look convincing on a stock theme? Link your screenshots and give your own read; the maker decides.
- **A3 / the `page.php` path**: it was proven only in PHPUnit and not offered on `twentytwentyone`. Recommend keeping it for submission or shipping template-only.
- **Child themes**: the install writes into `get_template_directory()` (the parent) to match the bootstrap `ConfigLoader`. Is that acceptable, or should a child theme be a blocker?
- **Docs-site notes**: the render-pipeline page still documents the old default, and the template tag needs a page. Should they be scheduled now, or left as open notes?

Save the report to the output path above.
