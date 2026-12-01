# Code Review: plugin-directory-submission - Phase 2.5: Review Fix: Docs-site render default, template tag and first-run install pages

## Summary

Sub-phase 2.5 is one docs-only task, pds-2.5-1. The pds-2-review review-fix created it from the human's "Docs-site notes" sign-off. In the nested `docs-site/` repo (commit `4adb9f6`), it:

- rewrote the "Classic PHP vs Blade" section of `render-pipeline.mdx` for the `'classic'` default and the `fn () => 'sage'` opt-in;
- added two prose-only pages, `render-sections-template-tag.mdx` and `getting-started/demo-sections.mdx`, both in the sidebar;
- corrected one stale fixture path in a `manifest.yaml` comment.

The monorepo bookkeeping commit `12e065d7` touches only `.context/`. It closes the four routed notes, registers session 14 and updates the indexes.

The work is strong. I re-traced the claims on the two new pages and the corrected section to live source myself, and almost all of them hold. The first-run page describes the post-review-fix behaviour correctly:

- blockers plus manual setup only;
- the parent theme named under a child theme;
- the child-theme `page.php` rule;
- intact-backup-only restore;
- the "See how it works" CTA.

All four docs-site gates are green on my own runs.

The re-trace found two claims that are false on part of their domain:

- **M1.** The error message a Blade theme gets without the opt-in "names the unresolvable template path". It does not on the editor's preview-update path.
- **M2.** "Any template that calls `sek_render_sections()` previews live". The full-page preview only renders a small fixed set of templates.

The pages the Sage audience follows to set up a theme by hand still never mention the now-required opt-in (M3). The new deferred-screenshot note never reached the register: `session-014.md` carries it as a bullet, not a `COORDINATION-NOTE (open)` token, and its owner has no task (M4). Four Lows are small precision and record fixes.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `docs-site/src/content/docs/defining-sections/render-pipeline.mdx` (`4adb9f6`) | +26/-3 | WARN (M1: error-message detail false for preview fragments) |
| `docs-site/src/content/docs/defining-sections/render-sections-template-tag.mdx` (`4adb9f6`, new) | +125 | WARN (M2: "any template previews live" overbroad; L3 wording) |
| `docs-site/src/content/docs/getting-started/demo-sections.mdx` (`4adb9f6`, new) | +160 | PASS with L1, L2 (edge states) |
| `docs-site/astro.config.mjs` (`4adb9f6`) | +2 | PASS (both entries in the stated groups and positions) |
| `docs-site/src/assets/screenshots/manifest.yaml` (`4adb9f6`) | +1/-1 | PASS (comment path only; `tests/e2e/fixtures/views/blocks/mass-migration-test.blade.php` exists) |
| `progress/session-009.md`, `progress/session-012.md` (`12e065d7`) | +4/-4 | PASS (four tokens flipped to `(closed: pds-2.5-1)`, bodies verbatim, `resolved:` clauses) |
| `progress/session-014.md` (`12e065d7`, new) | +80 | WARN (M4: deferred note not tokenised; L4: four record errors) |
| `progress/index.yaml`, `tasks/index.yaml` (`12e065d7`) | +12/-4 | PASS with L4 (`lessons_applied` omits one applied lesson) |
| `tasks/pds-2.5-1/handoffs/*` (`12e065d7`, new) | +355 | PASS (frozen records) |
| `docs-site/src/content/docs/getting-started/install.mdx`, `your-first-section.mdx` (unchanged) | 0 | WARN (M3: the Sage path omits the now-required opt-in) |

**Out-of-pipeline-commit sweep:**

- Monorepo: `git log --oneline 79cdbe20~1..HEAD | rg -v '\[pds-'` printed nothing (exit 1). The only commit after the review-fix is `12e065d7`.
- docs-site: `git -C docs-site log --oneline de24602..HEAD | rg -v '\[pds-'` printed nothing (exit 1). The only new commit is `4adb9f6`.
- marketing-site: the last commit is `1c50813` (2026-10-02), before the phase.

No unreviewed phase material.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| docs-build (`cd docs-site && npm run build`) | PASS | exit 0; 34 page(s) built. `dist/defining-sections/render-sections-template-tag/index.html` and `dist/getting-started/demo-sections/index.html` exist. The built install page links demo-sections (2 hits) and the built render-pipeline page links the tag page (4 hits). The anchors `#plugin-only-path`, `#classic-php-vs-blade` and `#the-recursive-descent` exist in the built HTML. |
| docs-test (`npm test`) | PASS | exit 0; 3 files, 101/101 tests |
| docs-type-check (`npm run type-check`) | PASS | exit 0; 14 files, 0 errors / 0 warnings / 0 hints |
| docs-check-field-reference | PASS | exit 0; 43 fragments up to date |
| Stale-default sweep | PASS | `rg -n -i "default[^.]*'sage'\|fn \(\) => 'classic'" docs-site/src/content/docs; echo "sweep-done"` printed only `sweep-done`. Positive control: `rg -n render_mode docs-site/src/content/docs` lists `render-pipeline.mdx:66` and `:72`. |
| Monorepo type-check / lint / test / build / php-test | N/A | No code change. `git diff --name-only 79cdbe20..HEAD \| rg -v '^\.context/'` printed nothing (exit 1). `git status --porcelain` is empty in both repos. |
| Marketing-site sweep (report only) | PASS for the default | `rg -n -i "render_mode\|render mode\|default[^.]{0,60}'sage'\|fn \(\) => 'classic'" marketing-site` gave 0 hits. Blade-only framing is reported under Sign-off points. |

## What's Good

- **Post-review-fix behaviour documented, not the pre-fix behaviour.** The first-run page gets the four review-fix changes right:
  - The blocked screen shows only the reasons plus manual setup (`AdminPages::renderStarterInstallScreen()` returns before the intro).
  - The theme named is the one receiving the files, the parent under a child theme (`targetThemeName()`).
  - The `page.php` edit is not offered when a child theme has its own `page.php` (`activeThemeOverridesPagePhp()`).
  - Restore happens only while both files match the recorded hashes (`uninstall()` `editedSha1`/`originalSha1`).

  `handoff-runtime-read` did its job.
- **UI strings are quoted exactly.** The card description, "Review the changes", the checkbox label, the manual-setup intro, the installed-panel text and the showcase-unavailable message all match `Strings.php` byte for byte.
- **The `renderPage()` deltas are faithfully carried.** The three stated deltas (orphan skip, config `templatePath` precedence, missing-file error text) and the `''`-vs-empty-wrapper preview rule match `SectionRenderService::renderPage()` and its docblock.
- **The manifest fix is surgical.** Only the comment path changed, and the new path exists.
- **The voice discipline held.** There are no em dashes and no banned terms in prose across the three pages.
- **Register closure was done in place.** All four routed tokens are flipped at their single register copy. The `session-013.md` mentions are prose lists, not tokens.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1: `render-pipeline.mdx:78-81` says the no-opt-in error message names the unresolvable template path, which is false on the editor's preview-update path.**

The new text reads: "Without the filter that lookup finds nothing, so each section renders the inline `sek-preview-error` div in place of its markup, with a "Template render failed" message that names the unresolvable template path."

Live source, by path:
- **Fragment updates** (the per-section live-preview path a Sage developer sees first in the editor): `PreviewController::renderFragments()`'s catch (`PreviewController.php:610-614`) emits the bare text `Template render failed`, with no message and no path.
- **`render()` (REST render-content)**: `SectionRenderService::renderSectionInstance()` (`SectionRenderService.php:276-281`) emits `Template render failed: Unresolvable classic template path "blocks.hero"`. This path does name it.
- **`renderPage()` / `sek_render_sections()`**: `renderPageInstance()` (`:686-688`) emits `Template render failed: ...` and also names it.

The failure also lands only on the plugin's render paths. A Sage theme that renders the page through its own Blade partial (`themes/sage/resources/views/partials/sek-section.blade.php:20-21` `@include`s directly) does not route through `renderMode()`.

The prompt's truthfulness bar ("a false claim is at least Medium") applies.

**Fix:** reword the last sentence so it is true on every path. For example: "Without the filter that lookup finds nothing, so every section the plugin renders (live preview updates, `sek_render_sections()`, the REST render route) comes out as the inline `sek-preview-error` div with a "Template render failed" message; on the server-rendered paths the message also names the unresolvable template path."

**M2: `render-sections-template-tag.mdx:72-73` "Any template that calls `sek_render_sections()` previews live in the editor; the theme needs no extra wiring" is false for most of the template hierarchy.**

Live preview needs the full-page preview to render a template that emits `[data-sek-sections]`. The preview client queries for it at `src/preview/preview.ts:50`, `:194` and `:263`, and does nothing without it. The full-page preview renders only a fixed candidate list:
- Classic, for pages: the assigned page template, then `page.php`, `singular.php`, `index.php` (`PreviewController::renderClassicTemplate()`, `:502-519`).
- Classic, for other post types: `single.php`, `singular.php`, `index.php`.
- Blade: the `page`/`singular`/`index` views (`renderTemplate()`, `:412-416`), with no page-template support at all.

So a `front-page.php`, `page-{slug}.php`, `home.php`, `single-{type}.php` or Blade custom template that calls the tag is never what the preview renders. A theme author who follows the sentence and puts the tag in `front-page.php` gets no live updates on the front page unless `page.php` also calls it.

The claim came from upstream. The task's generator prompt prescribed it (`tasks/pds-2.5-1/generator/prompt.md:41`), copying `helpers.php:124-126`'s docblock ("works on any template that calls this tag"). The evaluator marked it TRUE against that docblock.

**Fix:** scope the sentence to the templates the preview renders, and list them. Optionally align the `helpers.php:124-126` docblock in the same wave (comment-only) so source and docs do not diverge.

**M3: the Sage audience's hand-setup path never mentions the now-required `sek/render_mode` opt-in.**

`getting-started/install.mdx` addresses Sage themes explicitly in its plugin-only path:
- `:81`: "a Sage theme, for instance, commonly uses `sections: resources/views/blocks`".
- `:89`: "or a Blade template in a Sage theme".

`getting-started/your-first-section.mdx:107-118` shows the Blade form of the template.

Neither page says that a Blade theme must now register `add_filter('sek/render_mode', fn () => 'sage')`. A Sage developer following the install page step by step gets the error divs pds-2-review called "actively wrong for an existing audience". The stale-default sweep cannot catch this, because it searches for statements of the old default, not for missing statements of the new requirement.

**Fix:**
- Add one sentence to install step 4 linking `/defining-sections/render-pipeline/#classic-php-vs-blade`, e.g. "A Sage/Acorn theme also opts in to Blade rendering with one filter; see …".
- Add a one-line note under the Blade tab in `your-first-section.mdx`.

**M4: the new deferred-screenshot note is not in the register, and its owner has no task.**

`session-014.md:66-71` records the note as a bullet under a `## Deferred Tokens` header (``- `[pds-2.5-1 → docs-site]` deferred-screenshot: …``) followed by "Token emitted as literal line-start", which it is not. `rg -n 'COORDINATION-NOTE \(open\)' progress/session-014.md` exits 1. The only token copy is `tasks/pds-2.5-1/handoffs/generator-result-1.md:71`, a frozen handoff that the register sweep excludes. The next review's sweep cannot see the note, so the deferred screenshot would be lost silently.

The task's documentation prompt ("Emit … as literal line-start tokens. Self-grep the session and record the count") and `templates/documentation/standard.md` (line-start token rule and the mandatory self-grep) both required the token. The handoff records no self-grep.

The owner `docs-site` is a valid owner shape, but no spec task owns docs-site captures, so nothing will ever close the note.

**Fix:**
- Re-emit the note in `session-014.md` as a line-start `COORDINATION-NOTE (open): [pds-2.5-1 → <owner>] …` token, with the owner the human picks (see Sign-off points: Screenshots).
- Self-grep the session and confirm the count is 1.

### Low (L)

**L1: `demo-sections.mdx:55-57` "everything it wrote is undone, the theme is left as it was" is unconditional.**

The undo itself can fail:
- `StarterInstaller::install()` reports `rollback-incomplete`.
- `DemoContentHandler::rollBackStarterInstall()` returns leftovers.
- The plugin then shows `starterUndoIncompleteNotice`: "Undoing the failed install did not finish. These files are still in the theme: … Delete them from the theme folder."

I rate this Low rather than Medium (the bar for a false claim) for two reasons. It is the failure of a failure path. The plugin's own notice tells the user exactly which files remain and what to do, so the docs sentence cannot lead to a wrong action.

**Fix:** add one clause, e.g. "If the undo itself cannot finish, the notice lists the files still in the theme so you can delete them."

**L2: `demo-sections.mdx:16-28` describes only the fresh-state card.**

The theme can be unconfigured while an install is still recorded for it: an earlier removal deleted the untouched `.sek.yml` but kept edited files. In that state the empty-state card is titled **Demo sections**, shows `starterKeptFilesCardDescription`, and offers **Remove demo install** instead of **Review the changes** (`AdminPages::renderStarterInstallCard()`, `:1342-1350`). The "already installed" blocker has the matching kept-files variant `starterBlockerAlreadyInstalledKeptFiles`. The pds-2.5-1 evaluator flagged this as non-blocking.

**Fix:** add a short paragraph under "Where the card appears", or under "Removing the demo install" beside the kept-file bullet.

**L3: `render-sections-template-tag.mdx:79-80` "Outside preview `$sekAttr` is an empty string, so the live page carries no editor markup" overstates.**

The tag's `<div data-sek-sections>` wrapper is emitted on live pages too (`renderPage()` `:236`). The page's own opening paragraph says so.

**Fix:** "…so the live page carries no section markers" (or "no `data-section-id` markers").

**L4: four factual errors in the `session-014.md` record, plus one index omission.**

- (a) `:64` says the open-note sweep "returns 4 open notes (two in session-009…, two in session-012…)". `session-012.md` holds one open token (`:73`), and the progress tree holds 11 distinct open notes (the 8 Phase 1 notes plus `session-009.md:78`, `:80` and `session-012.md:73`).
- (b) `:38` says "evaluator traced 50 claims". The evaluator's table has 20 rows.
- (c) `:48` AVL table says "A1-A4 | Already Confirmed". A3 is `Pending` (`spec.md:60`).
- (d) `lessons_applied` (`session-014.md` § Lessons Applied, `progress/index.yaml:127`) omits `verify-framework-specifics-against-installed-source`. The lesson was prescribed, and the generator applied it: `generator-result-1.md` § Lessons applied checks the sidebar and slugs against built `dist/`.

**Fix:** correct the three lines and add the lesson id to both places.

### Observations (no action)

- **Register closure verified.** `session-009.md:72`, `:74`, `:76` and `session-012.md:72` all read `COORDINATION-NOTE (closed: pds-2.5-1): …` with bodies verbatim and `resolved:` clauses. Each resolution is in `4adb9f6`. `rg -n -F '[pds-2-2 → docs-site]'` and `rg -n -F '[pds-2-5 → docs-site]'` over `progress/` find no other token copy; the `session-013.md:94-99` mentions are prose lists.
- **Bold blocker labels paraphrase the UI.** The bold reason labels in `demo-sections.mdx:97-113` paraphrase rather than quote the blocker strings (e.g. "The theme's folder could not be found." vs "The active theme's folder could not be found."). The evaluator recorded the same. They read as explanatory headings, and the page quotes UI strings exactly everywhere it uses quotation marks. No change needed.
- **Attribution line.** `documentation-result-1.md`'s proposed commit messages fill in "Co-Authored-By: Claude Haiku 4.5", contrary to `standard.md`'s placeholder rule. The committed `4adb9f6` and `12e065d7` carry the orchestrator's attribution, so the audit trail is correct. The handoff is frozen. This is noted as process evidence under Section 3.
- **Sibling-page wording.** "a Sage theme's sections partial" (`render-sections-template-tag.mdx:103`) refers to the repo's own Sage themes. It is accurate as an example.

### Process Observations

#### Common Friction Points

- **Large-file output truncation.** Both the generator and the evaluator hit the tool-output cap on `StarterInstaller.php` (939 lines) and fell back to line-range reads (`process-reflection-generator.md`, `process-reflection-evaluator.md`). This is 2 of 3 reflections.
- **zsh shell hazards.** The generator's unquoted `=====` separator ran as a command. The evaluator's multi-path variable was quoted as one word, the `${=ROOTS}` hazard the templates already document.
- **Voice-rulebook location.** The evaluator had to search for the banned-term list (`voice-rulebook.md:111-117`); its prompt did not name the path.

#### Effective Patterns

- Positive-control sweeps (the `render_mode` control beside the zero-match default sweep) ran first time in both steps.
- Built-`dist/` verification of sidebar and slugs instead of trusting config, applied by both generator and evaluator.
- Running all four docs gates in one chained command with per-gate logs and exit codes.

#### Prompt Improvement Recommendations

- For docs tasks, name the voice-rulebook path in the evaluator prompt, as the generator template already does. Evidence: `process-reflection-evaluator.md`. Target: the task-creation authoring of `evaluator/prompt.md` for `product-docs-content` tasks (Section 3 Recommendation 3).
- For source files over about 500 lines, tell the generator to index first (`rg -n 'function '`) and then read slices. Evidence: generator and evaluator reflections. Target: `templates/generator/product-docs-content.md` § `## How to Work`. The evaluator template already carries `### Large Output Handling (Bash Preview Truncation)`.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**pds-2.5-1.** Prescribed: `handoff-runtime-read`, `test-failures-never-out-of-scope`, `verify-framework-specifics-against-installed-source`.

- `handoff-runtime-read`
  - Self-report: generator and documentation step.
  - Code evidence: **confirms**. The first-run page documents the post-review-fix behaviour, not the pds-2-5-era behaviour the task-context prose described: child-theme `page.php` rule, blocked screen without intro, intact-backup restore, "See how it works". The lesson prevented the most likely error for this task.
- `test-failures-never-out-of-scope`
  - Self-report: all steps.
  - Evidence: **confirms**. All four gates were green in the generator, evaluator and my re-run.
- `verify-framework-specifics-against-installed-source`
  - Self-report: generator (built-`dist` sidebar and slug check).
  - Evidence: **confirms** for the generator. The documentation step says "not applied in this step" and drops it from `lessons_applied` (L4d). This is a self-report discrepancy, not a lesson violation.

**Lesson-shaped gap.** M1 and M2 share a root cause that no prescribed lesson covers. Each claim was traced to one source (a docblock, or one render path) when the behaviour is reached through several paths. The evaluator's truthfulness table marked both TRUE against that one source.

### Suggested Actions

- **New lesson** `trace-docs-claims-per-execution-path` (weight 3, category process). A docs claim about runtime behaviour that several entry points reach must be traced on each path. Examples are an error message reached via preview fragments, the REST render and the template tag, or "previews live" across the template hierarchy. A source docblock is a claim to verify, not ground truth. A universally quantified claim ("any template", "each section") needs its domain enumerated, per the review template's AC Domain Rule. Evidence: M1 (three render paths, two message shapes) and M2 (`helpers.php:124-126` docblock copied into the generator prompt, then into the page, then verified against the docblock).
- **No weight changes.** `handoff-runtime-read` is already 5 and was effective. `verify-framework-specifics-against-installed-source` was applied and effective; it stays at 3.
- **No deprecations or merges.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

pds-2.5-1 has no `task-creation-result.md`. It was created by the pds-2-review review-fix Task Creation Path, and the reasoning is in `tasks/pds-2-review/handoffs/review-fix-result-1.md` § Task Creation Path and `tasks/pds-2.5-1/manifest.yaml` customisations.

- **Prompt effectiveness: high.** The generator produced everything the task author intended: the corrected section, two pages, sidebar entries and the manifest comment. It traced most claims to live source and documented the post-review-fix behaviour as instructed.
- **Prompt issues.**
  - The generator prompt's coverage list prescribed the over-broad "any template that calls the tag previews live" claim (`generator/prompt.md:41`), which became M2. A task-author prompt that hands the generator a claim to write lends it authority that the evaluator then rubber-stamps.
  - The prompt's Sage-without-opt-in instruction ("each section renders the inline error div") was correct. The generator added the false "names the path" detail on its own (M1).
  - The sweep instruction scoped the search to statements of the old default, so it could not surface M3 (missing statements of the new requirement).
- **Template catalogue usage: correct.** `product-docs-content.md` fit the prose-against-shipped-code shape. The unified evaluator with the docs gate set and a bespoke truthfulness audit was right. `standard.md` documentation fit, but see the model choice below.
- **Validations accuracy.** The docs gate set was correct and complete. The truthfulness audit was the right check, but it was run against docblocks and single paths, so it cleared M1 and M2. The documentation step ignored two explicit instructions (line-start token, self-grep), and no gate catches that; nothing downstream checks the documentation step except this review.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pds-2.5-1 | `templates/base/standard-pipeline.yaml` | 7 (review-fix Task Creation Path origin; product-docs-content generator, prose-only + token; nested-repo two-commit split; four routed notes owned; unified evaluator with docs gates + truthfulness audit + stale-default sweep; standard.md docs; Mode B runtime-read) | Generator and evaluator: none structural; the evaluator skipped optional Phase 3 (browser) with a stated reason. Documentation (haiku): the deferred note was written as a bullet instead of a line-start token, no self-grep was recorded, the proposed commit messages filled in a model identity instead of the placeholder, and four factual errors are in the session record (M4, L4). |
| pds-2.5-review | `templates/base/review-pipeline.yaml` | per its manifest | This review. Its own documentation step is also `model: haiku`. |

### Pattern Observations

- **Customisation candidates.** The haiku documentation model fails on register work, and this is now a cross-phase pattern in this spec:
  - pds-1.5-1: path confusion and an AVL misread (`reviews/phase-1.5-review.md:157`).
  - pds-2-2: a free-text coordination-note owner (pds-2-review L9).
  - pds-2.5-1: a dropped token, no self-grep and record errors (M4, L4).

  pds-2-5's documentation step was raised to sonnet and produced a clean register (pds-2-review noted its arrow form as correct). Three haiku failures against one clean sonnet run, all on register or AVL work.
- **Context removal candidates.** None observed.
- **Optional step candidates.** Evaluator Phase 3 (browser) was skipped for a docs-only task. It is already optional and was correctly skipped. No change.
- **Handoff format candidates.** None. The generator handoff's truthfulness table format was useful, and the reviewer could re-trace from it.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `templates/base/standard-pipeline.yaml` § `step: documentation` (`model:`), and the same field in `templates/base/review-pipeline.yaml` (documentation step).
- **Change**: Add a comment on the documentation step's `model: haiku` stating that task creation raises it to `sonnet` whenever the task closes, re-addresses or emits coordination notes, or edits the AVL. Mirror the rule in the composition guidance that task creators read.
- **Evidence**: pds-1.5-1 (haiku: path confusion, AVL misread), pds-2-2 (haiku: free-text owner, pds-2-review L9), pds-2.5-1 (haiku: the M4 token never landed despite explicit prompt and template instructions; L4 record errors; the attribution placeholder ignored). pds-2-5 (sonnet) produced a clean register.
- **Rationale**: The register is the only mechanism that carries deferred work across phases, and the failures are instruction-compliance failures, not knowledge gaps. The template already says everything needed, so a stronger model is the effective lever.

**Recommendation 2** (priority: medium)
- **Template**: `templates/generator/product-docs-content.md` § `### The Five Docs-Specific Disciplines (load-bearing)`, extending Discipline 3 ("Source-of-definition helper attribution").
- **Change**: Add a per-path clause. When documented behaviour is reached through more than one entry point (render paths, template-hierarchy candidates, admin screens), trace the claim on each path and either state the common truth or name the path-specific difference. Treat a docblock as a claim to verify against the executing code, not as ground truth. For a universally quantified claim ("any", "every", "each"), enumerate the domain first.
- **Evidence**: pds-2.5-1 M1 (error text differs across fragment/REST/template-tag paths) and M2 (`helpers.php` docblock "any template", copied by the task prompt and verified against itself).
- **Rationale**: Discipline 3 already guards against attributing a value to a plausible-looking neighbour. These two failures are the same mistake applied to behaviour instead of values.

**Recommendation 3** (priority: medium)
- **Template**: `templates/evaluator/prompt.md` § `## How to Work`. Add a new `### Docs Truthfulness Audit (product-docs tasks)` subsection after `### Positive-Confirmation Count Sweeps — Self-Documenting APIs Overcount`.
- **Change**:
  - Each truthfulness-table row cites executing code (`file:line` of the statement that produces the behaviour), not only a docblock.
  - Quantified claims record their enumerated domain and member count.
  - The evaluator reads the voice rulebook from `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` (banned-term list).
  - When the task flips a default or adds a requirement, the evaluator also sweeps for pages addressed to the affected audience (e.g. `rg -n -i 'sage|blade' docs-site/src/content/docs`) and checks each states the new requirement, not only for statements of the old one.
- **Evidence**: pds-2.5-1 evaluator marked M1 and M2 TRUE against docblocks; M3 survived because the sweep was only for the old default; `process-reflection-evaluator.md` (rulebook location).
- **Rationale**: The evaluator is the independent check on docs truth. Citing executing code makes a docblock-only trace visible at review time.

**Recommendation 4** (priority: low)
- **Template**: `templates/generator/product-docs-content.md` § `## How to Work`.
- **Change**: Add one line: for source files over about 500 lines, list the functions first (`rg -n 'function ' <file>`), then read only the needed ranges.
- **Evidence**: generator and evaluator both truncated on `StarterInstaller.php` (process reflections).
- **Rationale**: This saves a failed read per large file, and the evaluator template already carries the equivalent.

---

## Phase 2.5-Specific Analyses

### Appendix A — Truthfulness Re-Trace (reviewer, independent of the evaluator table)

| Page / claim | Executing source | Verdict |
|---|---|---|
| render-pipeline: default `'classic'`; only literal `'sage'` selects Blade; opt-in `add_filter('sek/render_mode', fn () => 'sage')` in `app/filters.php` | `SectionRenderer::renderMode()` `:91-95`; `themes/{sage,starterkit}/app/filters.php:21` | TRUE |
| render-pipeline: classic lookup maps `blocks.hero` to `blocks/hero.php` under the theme dir, so a Blade theme finds nothing | `SectionRenderer::resolveTemplateFile()` `:131-139`; `includeClassicTemplate()` throws | TRUE |
| render-pipeline: error message "names the unresolvable template path" | `PreviewController.php:610-614` (bare, no path) vs `SectionRenderService.php:276-281`, `:686-688` (with path) | **FALSE on the fragment path (M1)** |
| tag: signature, returns not prints, `$postId` defaults to `get_the_ID()` | `helpers.php:144-157` | TRUE |
| tag: `''` cases (no data or no instance outside preview; post missing; no config; plugin not loaded) | `helpers.php:146-154`; `renderPage()` `:212-234` | TRUE |
| tag: one wrapper, top-level instances as direct children; empty wrapper in preview | `renderPage()` `:222-236`; `descendPageFields()` | TRUE |
| tag: "any template that calls the tag previews live" | `PreviewController::renderClassicTemplate()` `:502-519`, `renderTemplate()` `:412-416`; `src/preview/preview.ts:50,194,263` | **FALSE beyond the preview's candidate list (M2)** |
| tag: `data-section-id` via `$sekAttr` in preview, `''` outside | `pageSekAttr()` `:636-645` | TRUE |
| tag: "live page carries no editor markup" | wrapper emitted live, `:236` | Overstated (L3) |
| tag: global wrapper resolves children without marker; error div in place | `renderPageInstance()` `:658-689` | TRUE |
| tag: three deltas | `renderPage()` docblock; `descendPageFields()` orphan `continue`, `templatePath` precedence; `:680`/`:688` texts | TRUE |
| tag: starter template example + `function_exists` guard | `starter/page-templates/sek-starter-template.php` | TRUE (comments and ABSPATH guard omitted as an excerpt) |
| demo: card location, title, description, button | `renderEmptyState()` `:938-950`; `renderStarterInstallCard()`; `Strings::starterInstall*` | TRUE (fresh state; L2 for the kept-files state) |
| demo: files written, target = parent under child, never overwrites | `StarterInstaller::fileMap()`; class docblock; `target-exists` blocker; `find starter/` | TRUE |
| demo: demo page title, slug, template, one image, CTA "See how it works" to the features section | `DemoDescriptor::starter()`; `starter-demo.json:12,32` | TRUE |
| demo: all or nothing, rollback, import-failure undo | `install()` rollback; `handleInstallStarter()`; `rollBackStarterInstall()` | TRUE except the undo-incomplete path (L1) |
| demo: `page.php` offer rules incl. child-theme rule; replacement statement; backup verify; restore only while both files as left | `editedPagePhp()`, `activeThemeOverridesPagePhp()`, `editPagePhpSource()`, `PAGE_PHP_REPLACEMENT`, `install()` `backup-verify-failed`, `uninstall()` sha1 gate | TRUE |
| demo: blocked screen = reasons + manual setup + create-config form, no Confirm; seven reasons | `renderStarterInstallScreen()` `:1226-1240`; `blockers()`; `renderStarterBlocker()`; `renderStarterManualSetup()` | TRUE |
| demo: installed panel; showcase-import message | `renderStarterInstalledPanel()`; `renderDemoContentPanel()` | TRUE |
| demo: removal itemisation; kept files keep the record; page and image removed even when files are kept; other-theme refusal | `renderStarterRemoveScreen()`; `uninstall()`; `handleRemoveStarter()`; `starterKeptFilesNotice`; `starterRemoveOtherTheme` | TRUE |
| demo: plain-PHP install needs no render-mode setting | `renderMode()` default | TRUE |

Result: 21 claim groups re-traced, with 2 FALSE on part of their domain (M1, M2) and 2 overstated (L1, L3). This is the second layer of re-trace after the evaluator; its table recorded 0 FALSE.

### Appendix B — Stale-Default and Audience Sweep

- **Old default** (docs-site): 0 hits, with positive control (Validation Results). Old default (marketing-site): 0 hits.
- **Audience sweep** (new in this review): `rg -n -i 'sage|acorn' docs-site/src/content/docs --glob '*.mdx'` lists every page that addresses Blade/Sage authors.
  - Pages that state or link the opt-in: `render-pipeline.mdx` only. `render-sections-template-tag.mdx` links it.
  - Pages that address Sage authors without it: `getting-started/install.mdx:81,89`, `getting-started/your-first-section.mdx:107-129` (M3).
  - Out of scope (they describe file layout, not rendering): `core-concepts/handles-and-blade.mdx`, `defining-sections/{config-and-yaml,sek-yml,cli}.mdx`, `reference/cli.mdx`.

### Appendix C — Coordination-Note Sweep and AVL Checkpoint

`rg -n 'COORDINATION-NOTE \(open\)' progress spec.md`, dispositioned as found:

| Note | Disposition |
|---|---|
| `session-009.md:72`, `:74`, `:76` `[pds-2-2 → docs-site]`; `session-012.md:72` `[pds-2-5 → docs-site]` | Found `(closed: pds-2.5-1)`. Each resolution landed in `4adb9f6`, so the closures are verified. Residual completeness gaps on the same surfaces are raised as M1, M3. |
| New `[pds-2.5-1 → docs-site]` deferred screenshot | **Not in the register** (bullet only, `session-014.md:69`). (b) Routed as **M4**. |
| `session-009.md:78` `[pds-2-2 → pds-6-4]` starter-kit ZIP carries the filter | (c) Re-carried; pds-6-4 not run. |
| `session-009.md:80` `[pds-2-2 → pds-6-2]` `sek_render_sections()` in the prefix inventory | (c) Re-carried; pds-6-2 not run. |
| `session-012.md:73` `[pds-2-5 → pds-6-3]` A3 live evidence | (c) Re-carried; pds-6-3 not run. |
| Phase 1: `session-001.md:102` (→ pds-3-1), `:104` (→ pds-4-2); `session-002.md:82` (→ pds-3-1), `:84`, `:86` (→ pds-3-2); `session-004.md:108` (→ pds-5-2 / A6); `session-007.md:84` / `spec.md:171` inbound `[ms-6-2]` (→ pds-6-4); `session-007.md:85` `[pds-1-review → pds-6-2]` | (c) Re-carried unchanged; every owner is pending. The `session-005.md`/`session-007.md` numbered-list copies are the known re-carry lists from Phase 1. |

**AVL checkpoint:** no row names Phase 2.5 in `Validated When`. `spec.md`'s last change is `79cdbe20` (pds-2-review review-fix); neither `12e065d7` nor `4adb9f6` touches it. No row was flipped. A1 keeps its closed-with-deferral string, A2/A4 stay Confirmed, and A3/A5/A6/A7 stay Pending. This is correct.

---

## Recommendation: REQUEST_CHANGES (review-fix: 8 items, ~small; all prose edits, no code: M1-M3 and L1-L3 in docs-site pages, M4 + L4 in session-014.md / progress index)

The phase is coherent. The gates are green, scope is clean in both repos, the four routed notes are honestly closed, and the first-run page is a faithful, well-quoted account of the post-review-fix flow.

I recommend fixing before Phase 3 for two reasons:
- **The task's purpose was truthfulness.** Docs are the theme author's contract, and two claims on that contract are false on part of their domain (M1, M2). One of them (M2) will mislead any theme author who puts the tag in `front-page.php`.
- **M3 leaves the exact failure this sub-phase was created to prevent** (a Sage developer without the opt-in) reachable from the install page.

M4 must land, or the deferred screenshot drops out of the ledger. Every fix is a sentence or two. The docs-site edits need one docs-site commit and a re-run of the four docs gates.

### Sign-off points for the human-decision gate

- **AVL**: confirmed. No assumption validates in sub-phase 2.5 and no row was flipped (Appendix C).
- **Screenshots**: the deferred-screenshot note **has no realistic owner as written**. `docs-site` is a valid owner shape, but no spec task captures docs-site screenshots, so the note could only be re-carried to spec closure. It is also not yet in the register (M4). Recommended owner: **pds-4-3**. pds-4-3 already runs agent-browser on the free site after a starter install and captures "the confirmation screen" (project-plan § pds-4-3). Adding one docs-sized capture of that screen, a `manifest.yaml` record and the embed on `demo-sections.mdx` is a small scope addendum on the same run. The pds-2-review task creator rejected pds-4-3 because it produces wp.org SVN assets, not docs captures. That is true of its current scope, which is why this needs your decision. Fallback: route the note explicitly to the spec-closure `follow-up.md`, so it is dispositioned rather than re-carried indefinitely.
- **Marketing site (report only, out of spec scope)**: there are no render-mode default claims. Three general product claims still frame sections as "a YAML file plus a Blade template", while the default is now plain PHP:
  - `marketing-site/src/components/sections/MechanismGrid.astro:37`
  - `MechanismSpine.astro:60`
  - `ArticleReadingBody.astro:38`

  `CompareMatrix.astro:89` lists "Blade templates" as a feature. `pages/starter-kit.astro:70,99` describe the Sage starter kit, which is Blade, so they are accurate. Your call whether to route a messaging update (e.g. as a note to the marketing-site owner); this review does not edit it.
