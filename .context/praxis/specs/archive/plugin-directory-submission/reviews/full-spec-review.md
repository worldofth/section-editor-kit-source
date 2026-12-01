# Full-Spec Review: plugin-directory-submission

## Executive Summary

Phases 1–5 deliver what the spec set out to build, and the product is green at HEAD (`c0ac9950`). The free bundle carries no upsell, `GreyedOutTab`, Pro string or source map. The first-run install writes, renders and reverses cleanly on stock WordPress (22/22 smoke assertions). `package:free`, `check:package` and the stock-WordPress Plugin Check harness run as one guarded pipeline, and `plugin_repo` reports zero errors on the packaged artifact. Every re-proof gate ran and matched its baseline, except the ZIP sha256: it moved from `ae9b91ab…ef71` to `8b92dce8…cb7a5` with no product commit in between.

Chasing that sha led to the one substantive cross-phase defect (H1). Tailwind v4's automatic source detection builds the shipped admin CSS from every non-ignored file in the repository. That includes the 17,494 praxis files under `.context/` and, through `.ignore`, the nested `docs-site/` and `marketing-site/` repos. So any praxis commit that introduces a new utility-shaped string changes the "byte-deterministic" release artifact. `31a93f9d` did exactly that: go-live's plan text added a `.focus\:not-sr-only:focus` rule to the shipped free CSS. The packager's not-from-a-commit warning cannot see it, and go-live's sha256 stop-checks would trip on it. The rest is closure bookkeeping that the Phase 6 supersession left behind:

- 18 live coordination notes (97 `(open)` copies) still address superseded or closing owners;
- AVL A3 and A5 still read `Pending`, and A1 and A7 point at the superseded Phase 6;
- the future wp.org-submission items have no durable home, because no `follow-up.md` exists and go-live's gl-final stub is coarser;
- since pds-5-2, the readme and three docs pages describe a manual setup form that `DISALLOW_FILE_MODS` now replaces with a notice.

Recommendation: **REQUEST_CHANGES**, scoped to H1 (a phase-998 closure-fix task, or a hand-off to go-live gl-1-2) and to documentary review-fix.

## Changes Overview

**Monorepo, product (outside `.context/`)**: `git diff 4e73ba70~1..HEAD --stat -- . ':!.context'` → 145 files, +16,555/−1,184. Grouped by area:

| Area | Files | Changes | Assessment |
|------|-------|---------|------------|
| Free plugin PHP (`FREE/section-editor-kit.php`, `includes/` 27 files: `StarterInstaller` +939, `AdminPages` +598, `ConfigTransformer` +521, `Strings` +418, `DemoContentHandler` +331, `SectionRenderService` +307, `DemoImporter` +304, new `DemoDescriptor`) | 29 | ≈+4,300 | PASS. One stale-doc seam (M4), and two product seams deferred (D:124, D:123) |
| Free plugin `starter/` mini-theme tree (sek.yml, 2 sections, page template, post type) + `demo-content/fixtures/starter-demo.json` | 8 | +344 | PASS |
| Free plugin bundled fonts (`assets/fonts/` 3 woff2, `fonts.css`, 3 OFL) | 7 | +326 | PASS (AC 2 font clause) |
| Free plugin `readme.txt`, `.pot`, `configs/field-types/block-padding.yaml` | 3 | +666 | WARN: `readme.txt:61` stale since pds-5-2 (M4) |
| Free plugin PHPUnit (`tests/`, 21 files; new `StarterInstallerTest`, `TemplateTagTest`, `StarterDemoImporterTest`, `StarterSourceRenderTest`, …) | 21 | ≈+5,300 | PASS (849 tests at HEAD) |
| Pro plugin (`AdminPages`, `AssetLoader` bundled fonts, tests) | 5 | +115 | PASS |
| `packages/sek-core` (ABSPATH guards, `ArrayRegistry` error_log removal) | 5 | +40 | PASS |
| React `src/` (upsell gate in `ComponentSelectorModal`/`GreyedOutTab`, `sectionsDataLayer`/`ChildrenField`/`SectionsField` for the 4.5 data-loss fixes, strings, tests) | 22 | ≈+1,200 | PASS |
| Release tooling (`scripts/package-free.mjs` 847, `check-package.mjs` 901 + test 988, `plugin-check.sh` 716, `build-wporg-assets.mjs` 258, `Makefile`, `package.json`, `package-lock.json`, `.gitignore`, `eslint.config.js`) | 11 | ≈+4,800 | WARN: determinism depends on non-source inputs (H1) |
| Themes (`sage`/`starterkit` `app/filters.php` render-mode opt-in; `starterkit-classic` filter removal and block guards; block templates) | 13 | +54 | PASS |
| Bedrock (`site/composer.json`/`.lock`: WordPress 7.1.2, Plugin Check 2.1.0 dev pin) | 2 | +71 | PASS |
| `wporg-assets/` (icon 128/256, banner 772/1544, 4 screenshots, SVG sources, bundled fonts, README) | 14 | binary + 219 | PASS (`check:wporg-assets` fresh) |
| e2e fixtures (`tests/e2e/fixtures/**`, `tests/e2e/free/inactive-fields.spec.ts`) | 6 | +151 | PASS |
| `.frameworks/praxis/routes/{create-next-tasks,create-plan,work-next}/SKILL.md` | 3 | +13 | PASS (phase-review remediation, all `[pds-*-review]` commits) |

**Monorepo, praxis side**: `git diff 4e73ba70~1..HEAD --stat -- .context` → 637 files, +44,152/−222. Of these, 584 are this spec's tree (tasks, handoffs, progress, reviews, `pcp-baseline.md`, `pcp-report.md`). The rest are templates (generator 4, evaluator 3, base 3, review 2, documentation 2, `composition-diagram.md`), the diagrams `first-run-install-flow.md` and `release-pipeline.md`, lessons, `config/commands.json`, `active.yaml`, the go-live spec tree and research files (from `31a93f9d`), and 2 starterkit-themes files. Assessment: PASS, except the register and AVL closure gaps (M1–M3).

**docs-site (nested repo, touched in part)**: 10 `[pds-` commits, `4adb9f6 [pds-2.5-1]` → `34e39c2 [pds-4.5-re-review-2]`. They cover the render-mode default, the template-tag and first-run pages, the Sage opt-in and demo edge states, the screenshot, the readme/CLI claims, and the config editor's Inactive Fields, unknown-key and form-less-field rules. Assessment: PASS, except `getting-started/demo-sections.mdx:104-108`, `defining-sections/config-editor.mdx:91-95` and `defining-sections/sek-yml.mdx:76-80`, which went stale after pds-5-2 (M4).

**Out-of-pipeline commits (untagged spec-range work).** Each was run as a separate sweep:

| Commit | Repo | Sweep | Classification | Assessment |
|---|---|---|---|---|
| (none) | monorepo product | `git log --oneline 4e73ba70~1..HEAD -- . ':!.context' \| rg -v '\[pds-'` → empty (rc 1); positive control: the same log without `-v` lists 29 `[pds-` commits | Pass | PASS |
| `31a93f9d [gl]` | monorepo spec tree | spec-tree sweep | go-live creation. It also edited this spec's `spec.md` (Phase 6 row → `superseded (go-live)`, new § Supersession of Phase 6) and `tasks/index.yaml` (Phase 6 `meta.phases` title, two notes, five `status: superseded` with reason comments, `current_phase: 999`, `next_task: pds-review-full`). No review has seen it before now. It is reviewed in appendix H and is accurate, apart from the gaps H records. | PASS (gaps → M1, L1) |
| `54182e62 [ce]` | monorepo spec tree | spec-tree sweep | pds-6-* task folders, authored and then superseded. Scaffolding only. Their prompts carry the knowingly stale 1.2.0 references (spec.md § Supersession). | PASS |
| `c0ac9950 [ce]` | monorepo spec tree | spec-tree sweep | Phase 999 scaffolding (this task's prompts, the pds-review-full dependency correction and its `meta.notes` entry). | PASS |
| `9b2c3cdf`, `cda43dd3`, `3a615bc9`, `6a29138c` `[ce]` | monorepo spec tree | spec-tree sweep | Phase 5/4/3/2 scaffolding, already covered by those phase reviews' sweeps. | PASS |
| `b2f1d58` | docs-site | `git -C docs-site log --oneline --since=2026-10-02 \| rg -v '\[pds-'` | Untagged follow-on to pds-4-3a, reviewed by pds-4-review (PASS). Drift check: `handles-and-blade.mdx:108` (`sek_image()` takes the stored `{id, url, alt, thumbnail}` object) still matches the code. pds-4.5-1's docs (`41e9cb4`) concern the config editor's section-level Image field, not the value shape, and `render-pipeline.mdx:111-113` (`sek()->imageTag()` takes an attachment id) matches `SectionRenderer.php:215`. No drift. | PASS |
| `[gl-*]` commits | both | `git log --oneline 31a93f9d..HEAD \| rg '\[gl-'` and `git -C docs-site log --oneline \| rg '\[gl-'` → both empty | No go-live product work has landed, so the Phase 5 / pds-4.5-re-review-2 baselines hold. | n/a |

## What's Good

- **A real free/pro boundary, enforced in three places.** The compile-time flag removes the tab and `GreyedOutTab` from the free bundle. `check:package` holds a Tier A denylist, Tier B scanning and a `source-parity` rule that re-derives the kept set from the packager's own `classifyTrackedPaths`. Plugin Check then runs on the artifact, not the dev tree. A sweep at HEAD over the shipped `dist/` (`rg -uu`) finds 0 `GreyedOutTab` and 0 "Install Section Editor Kit Pro", with the premium `dist/` as positive control.
- **pds-3-review H1 was fixed at the root.** `source-parity` now covers every first-party component the packager assembles: the kept tracked set, the generated production `composer.json`, `vendor/section-editor-kit/sek-core/src` against `packages/sek-core/src`, and `dist/` through `freshness`. Third-party `vendor/` is deliberately judged by `vendor-no-dev`, and the rationale is stated (`scripts/check-package.mjs:15-33`).
- **The first-run flow honours the product thesis.** Config and templates are written into the theme, never owned by the plugin at runtime. The flow has a confirmation screen, `WP_Filesystem`-only writes, a manifest with sha1-checked removal, a guarded `page.php` edit (child-theme rule), and blockers for a read-only theme, a block theme, `DISALLOW_FILE_MODS`, an existing target and an occupied config dir. The harness re-proved install and remove on stock `twentytwentyone` at HEAD.
- **The harness is honest.** Plugin Check's default ignores would have hidden first-party code in `vendor/` (lesson `scanner-default-ignores-hide-first-party-code`), so the harness runs three passes (A, V, K) and gates on `sek-core`. It also attributes debug-log lines, runs a starter smoke and tears down with an EXIT trap. Teardown was verified from inside the containers at HEAD.
- **The data-loss defect was chased to its edges.** Phase 4.5's three fixes plus two re-reviews turned "the config editor drops unknown keys" into a documented contract (`config-editor.mdx:45-78`). The remaining unknown-key cases are narrow: `showWhen` and `adornment` are `additionalProperties: false` in `schemas/section.schema.json`, and 42 of the 43 field-type branches are as well.
- **The supersession was recorded durably and promptly.** `spec.md` § Supersession, the `tasks/index.yaml` statuses with reason comments, and go-live D1 all landed in one commit (`31a93f9d`) before closure. That is lesson `spec-trajectory-decisions-in-spec-durable-records` working as intended.
- **The re-proof is clean.** Every gate ran and every count matches its baseline: PHPUnit 849/317, Vitest 2,272, Playwright 25+2 skipped and 33, the four docs gates, `plugin_repo` 0 errors, and 58/58 annotations with written reasons.

---

## Section 1: Code Findings

All severities are actionable. The routing column shows where each fix belongs; "review-fix" means it can be fixed inline in this task's review-fix step.

### Critical (C)

None.

### High (H)

**H1. The shipped free artifact depends on non-source repository content. Tailwind v4's automatic source detection reads `.context/`, other tracked prose and the nested `docs-site`/`marketing-site` repos, so the "byte-deterministic" release ZIP changes whenever praxis or nested-repo text introduces a new utility-shaped string.**

- **Evidence (re-proof).** `npm run package:free` at HEAD produced sha256 `8b92dce852f183f2860b6b18802416f7605918697621e2228157ed9f51dcb7a5`. pds-5-review recorded `ae9b91ab…ef71`. `git diff --stat 7d620d3d..HEAD -- . ':!.context'` is empty, and the only commits since are `.context`-only (`54182e62`, `31a93f9d`, `c0ac9950`; +6,936 lines). The bundle went from `main-DkLBzE7M.js` to `main-DpzGzcKO.js` at identical size (729,083 bytes, 20,524 lines): Vite's CSS plugin folds the entry's CSS hash into the JS chunk hash. A second `package:free` on the same tree gave the same `8b92dce8…`, so the packager is deterministic for a given repo state. What it is not is a function of the release inputs.
- **The specific cause of this sha change.** The shipped CSS now contains `:is(.sek-editor, .sek-admin) .focus\:not-sr-only:focus { clip-path: none; … position: static; … }`. Its only source in the scanned tree is `.context/praxis/specs/go-live/project-plan.md:382`, a marketing-site skip-link instruction (`class="sr-only focus:not-sr-only …"`) added by the `.context`-only commit `31a93f9d`. `git grep -F 'focus:not-sr-only' 7d620d3d` over the scanned paths finds nothing, and neither do `src`, `packages`, `docs-site/src` or `marketing-site/src`. A go-live planning edit therefore changed the free plugin's shipped CSS.
- **A negative control.** Writing this report (two new `.context` files with no new utility-shaped strings) and re-running `package:free` left the sha at `8b92dce8…`. The dependence is on new class candidates, not on every byte.
- **Root cause.** `src/index.css:12-16` excludes only `../site`, `../.claude`, `../docker`, `../system-design` and `../archive` from Tailwind's scan. Everything else under the repo root that is not ignored is scanned for class candidates:
  - `.context/` (17,494 tracked files), `.frameworks/`, `playground/`, `plans/`, `skill-analysis/`, `tests/`, `scripts/`;
  - `docs-site/` and `marketing-site/`, through the root `.ignore` negations (`!/docs-site/`, `!/marketing-site/`), which the scanner honours like `.gitignore`.
- **Evidence (shipped CSS).** `build/section-editor-kit/dist/assets/main-BmrHV__i.css` holds 1,314 distinct class selectors. 207 of them are strings found in `.context/` and in no product source (`src`, `packages`, `scripts`, `tests`, `cli`, `public`, the shadcn/tw-animate/tailwind CSS). They include unmistakable prose artefacts:
  - `:is(.sek-editor, .sek-admin) .\[evt\:destroy\,true\(bubbles\)\] { evt: destroy, true(bubbles); }`, from `.context/praxis/specs/archive/live-preview-lifecycle/reviews/phase-3-review.md`;
  - `.\[--sek-card-surface\:\.\.\.\] { --sek-card-surface: . . . ; }`, from a frontend design rationale.

  Nine more exist only in the nested repos, for example `group-has-[#site-nav:focus-visible]:outline-offset-2` from `marketing-site/src`.
- **Why it matters across phases.**
  1. **The release contract (Phase 3).** `package-free.mjs:85-96` promises "the same inputs must produce the same ZIP bytes". Its not-from-a-commit warning watches only `SOURCE_STATUS_PATHS` (`:188-196`: the plugin, `packages`, `src`, `public`, `build-profiles`, `vite.config.ts`, `package*.json`). That list misses `vite-plugins/`, which holds the feature-flag plugin itself (`vite.config.ts:6`), and every scanned prose path. An uncommitted handoff file therefore changes the artifact silently. The nested repos are not pinned by the monorepo commit at all.
  2. **The successor's checks.** The salvaged runbook's hard stop says "the packager is byte-deterministic, so re-running `package:free` at the approved commit reproduces it" (`pds-6-2/generator/prompt.md` Block H, salvaged by go-live gl-5-2). go-live gl-2-3 validates "free sha256 identical before and after the export edits" (`go-live/project-plan.md:261`), while a generator is writing handoffs between the two runs. gl-7's release blocks compare a recorded sha256 to the uploaded asset (`:868-878`). Each of these can fail or mislead for reasons that have nothing to do with the plugin.
  3. **`check:package` cannot see it.** `freshness` rebuilds from the same repo state, so it always agrees.
  4. **Payload hygiene.** The free and premium admin CSS ship rules made from review prose. Browsers drop the invalid declarations, so there is no runtime defect, but these are rules no source asked for.
- **History.** pds-1-review saw the symptom ("Free-bundle hash identity": `main-D5rPvyjM.js` vs `main-9AKGdIvh.js` with an empty source diff, `reviews/phase-1-review.md:149`). It routed the symptom to pds-3-2 ("compare a fresh build's content, not a remembered filename"). That made the gate robust but left the cause undiagnosed.
- **Fix shape.**
  - Restrict Tailwind's sources. Either use `@import "tailwindcss" source(none)` with explicit `@source` entries for `src/` (and any genuinely class-bearing path), or add `@source not` for `.context`, `.frameworks`, `docs-site`, `marketing-site`, `playground`, `plans`, `skill-analysis`, `tests` and `scripts`.
  - Add `vite-plugins` to `SOURCE_STATUS_PATHS`.
  - Then diff the old and new selector sets, and confirm every removed selector is absent from `src/`, both plugins' `includes/` PHP and `starter/`. `../site` is already excluded, so PHP-only classes never came from the scan, but a class used in PHP might so far have been rescued by prose.
  - Re-run the closure gate set (both builds, Vitest, `package:free` twice across a throwaway `.context` edit to prove sha stability, `check:package`, `plugin-check`, both Playwright projects).
- **Routing.** This changes the shipped CSS and touches admin visuals, so it is beyond an inline edit. Recommended: a phase-998 closure-fix task (`pds-998-1`) with a `pds-998-review` that re-runs appendix G. Acceptable alternative (the human's call): hand it to go-live gl-1-2, which already re-packages for 1.0.0, through the go-live closure token and a `follow-up.md` item. The fix must land before go-live's first public ZIP and before gl-2-3's sha-identity check.

### Medium (M)

**M1. The Phase 6 items routed to the future wp.org-submission spec have no durable home.**

- No `follow-up.md` exists.
- go-live's gl-final stub is planned to cover only "pds-6-2/6-3 content, A11, the `PLUGIN_SOURCE` flip, Pro on sale" (`go-live/project-plan.md:958`).
- These items survive only as `(open)` tokens addressed to superseded tasks, as session prose, or as text inside the frozen pds-6-2 prompt:
  - Contributors confirmation (`session-032.md:108`);
  - the A3 and A7 human-review dimensions (`:112`, `:117`);
  - the A5 submission precondition;
  - `Tested up to` at submission (pds-5-review sign-off 6, `pcp-report.md` § 9);
  - the composer.json and non-Packagist `sek-core` reviewer note and the third-party vendor account (pds-5-review sign-offs 1 and 4);
  - the runbook and review loop themselves.
- One item is missing from go-live although go-live does a public release: the Tier A re-derive step (`:116`). gl-5-2's `release-free.md` has no such step; it was only salvaged into the unproven wp.org chapter.
- **Routing:** review-fix. Write `follow-up.md` (appendix F), emit the closure tokens (appendix D), and add the go-live inbound pointer (sign-off 4). The pointer is the only way the Tier A step reaches gl-5-2's prompt author.

**M2. The register is not closure-clean.**

- All 18 live notes (`session-032.md:107-124`) are `(open)`. So are 79 older `(open)` copies across 14 earlier sessions, two of them list-embedded (`session-005.md:99`, `session-007.md:84-85`). That is 97 note copies in all.
- 11 notes address superseded pds-6-* owners (10 tasks plus the inbound `[ms-6-2]`), and 7 address this review, which cannot own them after it passes.
- **Routing:** review-fix applies appendix D. That means 97 flips plus 3 closure tokens, which documentation emits in session-033. The `spec.md:184` citation stays byte-for-byte, with one appended ownership sentence.

**M3. The AVL is not terminal.**

- A3 (`spec.md:60`) and A5 (`:62`) read the bare `Pending`.
- A1 (`:58`) and A7 (`:64`) are terminal in form, but their deferral target, "human review → Phase 6", is superseded.
- **Routing:** review-fix applies the exact texts in appendix C (sign-off 1). This blocks APPROVE (template 5b).

**M4. The readme and three docs pages went stale after pds-5-2's file-mod fix.**

- `FREE/readme.txt:61` says that where the install cannot run, including "when `DISALLOW_FILE_MODS` is set", "the screen then lists the reasons and shows the manual setup form instead".
- Since pds-5-2, `AdminPages::renderCreateConfigForm()` (`includes/AdminPages.php:1003-1010`) renders the `createConfigFileModsDisallowed` notice in place of the form under `DISALLOW_FILE_MODS` ("…so SEK cannot create the .sek.yml config file here. Add it to the theme by hand instead.", `Strings.php:209-211`).
- The same unconditional "standard config creation form" claim sits in `docs-site/src/content/docs/getting-started/demo-sections.mdx:104-108`, and the "shows a one-time setup form" claim in `defining-sections/config-editor.mdx:91-95` and `defining-sections/sek-yml.mdx:76-80`.
- pds-5-review did not catch it: its file-mod analysis covered the code paths, not the claims about them.
- `readme.txt` ships in the artifact and is what the wp.org reviewer reads.
- **Routing:** review-fix, inline, with one qualifying clause per surface. For example, readme `:61`: "…shows the manual setup form instead (or, when `DISALLOW_FILE_MODS` is set, a notice to add `.sek.yml` by hand)".
- **Gates:** the readme edit changes the artifact, so re-run `package:free`, `check:package -- --allow-placeholder-urls` and `make plugin-check` (its `plugin_readme` check). Also run the four docs gates. go-live gl-1-1 and gl-1-2 also edit `readme.txt`, at other lines, so there is no conflict.

### Low (L)

**L1. `project-plan.md` § Phase 6 (`:310`) has no supersession marker.**

A reader of the plan meets an un-flagged Phase 6, with pds-6-1's `Plugin URI` steps and the 1.2.0 SVN tag, and no pointer to `spec.md` § Supersession. Add one banner line under the heading, without editing the stale 1.2.0 text, for example:

> **Superseded 2026-10-13 by `go-live` (see `spec.md` § Supersession of Phase 6). The text below is kept as history; its 1.2.0 references are knowingly stale.**

Routing: review-fix.

**L2. A non-object JSON body still raises a `TypeError` (a 500) in the config editor save.**

- `ConfigFormHandler::handleSubmission()` (`includes/ConfigFormHandler.php:54-75`) checks only `json_last_error()`, then passes `$data` to `editorToConfig(array …)`. A body of `5` or `null` therefore throws.
- pds-4.5-review recorded it as "Recorded so pds-review-full can weigh it" (`reviews/phase-4.5-review.md:157`), but no token was emitted.
- It is reachable only by a hand-crafted POST behind the nonce and `manage_options`, so this is hygiene, not security.
- **Routing:** product backlog (`follow-up.md`), or inline review-fix (`if (!is_array($data))`, reusing `invalidJsonData`, plus a PHPUnit case and `make test`/`check-pot`) if the human prefers.

**L3. The deviation ledger metadata drifted and was never reconciled.**

- `tasks/index.yaml:44` still says "20 here -> healthy band 4-8". 22 implementation tasks actually passed, so the band at 3 per 10 is about 5–9 (6.6 ± 2).
- `tasks_with_deviations` (`:47`) follows no stated rule. It includes pds-1-4 and pds-5-2, which hold only pre-approved deviations, and omits pds-2-4 and pds-4-3a, which hold the same. It also omits pds-2-1, pds-2-3 and pds-2-5, which carry `pre_approved: false, budget_counted: false` entries. session-032.md:56 recorded this and left it.
- Counted from the structured fields, `current_count: 6` and `sanctioned_count: 14` are correct (`pds-5-2` D1 has `budget_counted: false`, although its notes text contains the string "budget_counted: true").
- **Routing:** review-fix. Update the comment and either define the rule (for example "every task with a non-empty `deviations` list") and re-derive the list, or drop the field.

**L4. `pcp-report.md` § 9 still shows "AC 6 sign-off pending" and four "Open, owned by pds-6-1" rows.** The AC 6 reading was settled at pds-5-review sign-off 2, and pds-6-1 is superseded. **Routing:** review-fix. Append one dated closure line under § 9 that names gl-1-2/gl-7-3 as the owners of the domain rows and records the AC 6 settlement. Do not rewrite the table, because it records the Phase 5 run.

**L5. The marketing-site "YAML file plus a Blade template" framing is still live.**

- The copy sits at `marketing-site/src/components/sections/MechanismGrid.astro:37` ("A section is a YAML file plus a Blade template"), `MechanismSpine.astro:60`, `ArticleReadingBody.astro:38` and `CompareMatrix.astro:89`.
- `src/pages/starter-kit.astro:70,99` describes the Sage kit, so it may be accurate there.
- For the product generally, the classic render default (D2) makes the framing inaccurate.
- pds-2.5-review left it "report-only" (`tasks/pds-2.5-review/handoffs/human-decision-result-1.md:25`), and no decision was ever taken. go-live launches the site but has no copy task for it.
- **Routing:** a `follow-up.md` item under go-live, and the go-live pointer, because the marketing-site spec is completed.

### End-to-End Data Flow Analysis

**Free/pro boundary.** Each stage was checked:

1. `build-profiles/free.yaml` sets `__FEATURE_FIELD_GLOBAL_SECTION__` false, and `ComponentSelectorModal` gates the tab and `GreyedOutTab` on it (pds-1-2).
2. Free bundle: `rg -uu` over `build/section-editor-kit/dist` finds 0 `GreyedOutTab`, 0 "Install Section Editor Kit Pro" and 0 `section-editor-kit-pro`. The premium `dist/` and `src/strings/upsell.ts` hold them (positive control).
   - The four `editorStrings` global-section entries (`main-DpzGzcKO.js:2771-2797`) remain as dead object properties. pds-1-review classified them as code-only, neither a Pro mention nor a lock or teaser (`reviews/phase-1-review.md:144-148`), and Tier A deliberately excludes them.
   - `example.com` appears only at the two allowlisted `dist` lines (a LinkField placeholder and the api-fetch parse base) and as `you@example.com` in an input placeholder (`includes/DemoShortcodes.php:81`). None of these is a link.
3. `package:free`'s keep list: 101 of 150 tracked files kept, 49 stripped, 0 maps, 33 `sourceMappingURL` comments removed, and 411 files in the artifact.
4. `check:package`: Tier A, Tier B, `source-parity` and `freshness` all PASS.
5. `make plugin-check`: Pass A and A_repo report 0 items, and the gate shows 0/0/0.

**The seam is intact. The one break is upstream of the boundary (H1):** Tailwind's input set is wider than the release-input set.

**First run.** The seam was traced through each stage:

1. `starter/sek.yml` is not a dotfile, so it passes `hidden_files`.
2. A second `ConfigLoader(SEK_PLUGIN_DIR.'starter','sek.yml')` reads it, with no fallback in the bootstrap loader, so a real theme's config wins by construction.
3. `StarterInstaller::plan()/install()` writes through `WP_Filesystem` only (`initFilesystem`, `:879-886`). The blockers are listed at `:542-588`: no theme dir, block theme, a non-`direct` filesystem method, `wp_is_file_mod_allowed('sek_starter_install')`, target exists, config dir occupied, already installed. The `page.php` edit uses token-level detection plus the child-theme rule (`activeThemeOverridesPagePhp`, `:616`).
4. `DemoImporter` runs with the starter `DemoDescriptor`, scoped by marker value `'starter'`.
5. `sek-starter-template.php` renders the page.
6. `uninstall()` deletes files by sha1 and restores `page.php` (`:313-430`).

HEAD evidence is the harness smoke on stock WordPress 7.1.2 and `twentytwentyone`: `plan-has-no-blockers`, `install-ok` (7 files, `pagePhpEdited:false`), `demo-page-marked-starter`, `uninstall-ok`, `demo-page-gone`, `no-starter-marked-entities-left` and `theme-dir-restored`, 22/22 plus DONE. PHPUnit (849) covers the degradation and `page.php` branches. The front-end render and live preview have no HEAD browser run; their evidence is the pds-2-5 matrix, and no render-path source has changed since (sign-off 6 decides on a spot-check).

Claims re-checked against the code:

- `readme.txt` is accurate on writes, removal, the child theme, the block-theme probe and "never overwrites except `page.php`" (pds-4-review M1 fix intact at `:59`), except `:61` (M4).
- docs-site's demo-sections reason list matches the blockers. Its fallback sentence and the setup-form claims are stale (M4).

**Seam assessment (`session-032.md:123-124`):**

- **File-mod consistency (`:124`).** The spec requires `DISALLOW_FILE_MODS` to "degrade the install to instructions" (D6), and that holds. It requires nothing of the pre-existing config editor (`ConfigFileManager`) or of removing a demo the user already installed. Letting removal run under `DISALLOW_FILE_MODS` is arguably right, because it restores the user's theme. **This is a product decision, not a defect of this spec.** Recommend Defer.
- **English labels (`:123`).** `AdminPages.php:470-500` has 11 bare `'label' => '…'` and 4 `'description' => '…'` literals. wp.org and Plugin Check do not require them to be translatable, and the spec's i18n scope was the `.pot` and the Strings reshape. **This is an i18n completeness decision for later.** Recommend Defer.

### Cross-Phase Consistency

- The render-mode default is `classic` everywhere: the plugin, both Sage themes opting in through `sek/render_mode` (`site/web/app/themes/{sage,starterkit}/app/filters.php`), `starterkit-classic`'s redundant filter removed, and docs-site and readme agreeing.
- One leftover: the manual setup form still defaults its inputs to Sage paths (`resources/views/blocks`, `config/post-types`, `AdminPages.php:1022,1029`). pds-2-review noted it "for the human" (`reviews/phase-2-review.md:175`) and no decision followed. This is not a defect, because the user edits the fields. It is a candidate `follow-up.md` product item.
- The file-mod contexts are consistent and filterable (`sek_starter_install`, `sek_create_config`). The remaining inconsistency is the deferred `:124`.
- Phase 1 swept the annotation discipline, and Phase 5 re-derived it on the artifact. All 58 `phpcs:ignore` lines in the artifact (46 in `includes/`, 12 in `starter/`) carry a ` -- reason`, and the third-party vendor holds 0. That matches pds-5-2's corrected count; the earlier source-root count was 46.
- `release:free`, Tier A and the SVN ritual were designed in Phase 3 for Phase 6. After the supersession they split between go-live (gl-1-2, gl-5-2) and the future spec. That split is consistent, except that the Tier A step is missing from go-live (M1).

### Completeness Check

- **Planned and built:** everything in Phases 1–5.
- **Unplanned additions:** Phases 1.5 (bootstrap-globals prefixing), 2.5 (docs) and 4.5 (config-editor data loss, three tasks). There was also `pds-4-3a` (the demo importer's image shape) and the K-pass/stub harness design. Each was recorded in sessions and reviews.
- **Dropped:** Phase 6 (superseded; see appendix H). The spec-level "demo menu" was replaced by the showcase's menu (recorded at `spec.md:104`).
- **Concept-in-N-files:** the file-mod claim lives in 5 surfaces: the readme, `demo-sections.mdx`, `config-editor.mdx`, `sek-yml.mdx` and the `Strings` notice. Only the code and `Strings` were updated in pds-5-2 (M4).

### Component Boundary Analysis

- **Plugin vs theme:** the boundary is clean. The plugin writes into the theme only on explicit action and owns no markup at runtime.
- **Packager vs checker:** shared classification (`classifyTrackedPaths`, `productionComposerJsonText`) means no drift between them. That was the pds-3-review H1 lesson, well applied.
- **Harness vs dev site:** the harness never touches `/var/www/html`. It tears down `wordpress_pcp`, `pcp_harness`, `/tmp/pcp-wp` and `/tmp/pcp-sek-core-check`, all verified absent in-container at HEAD. Positive controls: `/tmp` present, 5 MySQL users.
- **This spec vs go-live:** a stale reference remains. `scripts/check-package.mjs:12-14` and `:801`, and `commands.json` `notes.check-package`, say "until pds-6-1 swaps the placeholder domains". go-live gl-1-2 owns that rewrite (`go-live/project-plan.md:97,100`), so this needs no action here and is recorded for traceability.
- **Build tooling vs repository:** the Tailwind scan crosses into praxis, framework and nested-repo content (H1).

### Previous Review Integration

All ten phase reviews passed. The maker answered "code fix all" at every gate, and every finding was fixed; the dispositions are verified at HEAD. pds-3-review H1 (`check-package.mjs` `source-parity`) and pds-4-review H1/M1 (`readme.txt:59`, `:98`, `:143-145`) are intact. Items marked "observation", "noted", "report-only" or "address later", checked at HEAD:

| Item (origin) | State at HEAD | Disposition here |
|---|---|---|
| Free-bundle hash drift with empty source diff (pds-1-review, `phase-1-review.md:149`) | Recurred (sha changed again) | Root-caused: H1 |
| Global-section strings in the free JS (pds-1-review) | Present, code-only | Accepted, no action |
| Non-object JSON body `TypeError` (pds-4.5-review `:157`) | Still true | L2 |
| Sage-shaped setup-form defaults (pds-2-review `:175`) | Still true | `follow-up.md` product item (no finding: user-editable) |
| Marketing Blade framing (pds-2.5-review, report-only) | Still live in 4 `src/components/sections/*.astro` | L5 |
| `handles-and-blade.mdx:77-95` has no opt-in link (`session-015.md:65`) | Still true | Process note in `follow-up.md` (docs polish) |
| Phase 3 Prompt Rec 2 (`tsc -b` type-checks tests) deferred (`session-018.md:52`) | Landed only after pds-4.5-2 hit it (`generator/general.md:120`) | Section 3 evidence |
| `php-evaluator.md` hardcodes `docker exec sek_premium_php_cli` (`session-032.md:52`) | 13 hits (`:55-171`) | Section 3 Rec 3 |
| `tasks_with_deviations` inconsistency (`session-032.md:56`) | Still true | L3 |
| Pro `error_log` in `RestController.php:1003,1078,1125,2670` (pds-1, "out of scope": Pro is not submitted) | Still true | Process note (Pro is outside this spec; go-live's `check:package-pro` may care) |
| Inactive Fields copy reads oddly for kept keys (pds-4.5-review, "maker labelling matter") | Unchanged, never asked | `follow-up.md` product item |
| Pro `SEK tested up to: 1.1.0` lockstep (pds-4-review, deferred to the next Pro release) | Owned by go-live gl-1-1 (`go-live/project-plan.md:74`) | Closed by ownership |

### Spec Fidelity

- **Intentional and recorded:**
  - D1–D6, including the `classic` default (D2) and the mini-theme `starter/` with a second `ConfigLoader` (D3);
  - `starter/sek.yml` rather than a dotfile (pds-2-1);
  - no starter menu (pds-2-4);
  - Option 2 production `composer.json` (pds-5-2);
  - the AC 6 reading (pds-5-review sign-off 2);
  - the Phase 6 supersession (`spec.md` § Supersession).
- **Silent drift:** none in product behaviour. In documentation, M4 (the readme went stale after pds-5-2).
- **Spec text left stale by design:** the 1.2.0 references (`spec.md:88`). Note that the shipped plugin still says `Version: 1.2.0` (`section-editor-kit.php:6`, `readme.txt:7`, `Stable tag: 1.2.0`). go-live gl-1-1 owns the 1.0.0 move, and `spec.md:88` already names go-live D7.
- **Phases-table Status column.** `spec.md:70-74` still reads `pending` for Phases 1–5. This column is **not maintained in this project**: both closed precedents left their planned phases `pending` (`docs-site/spec.md` Phases 1–9 and `marketing-site/spec.md` Phases 1–8), and marked only inserted phases. So this is not a closure gap. Section 3 Rec 5 proposes making `*-final` set it.

### Process Observations

This section aggregates 76 `process-reflection-*.md` files. 29 of them are not in the template's YAML shape: 7 of 13 in Phase 1, 7 of 12 in Phase 4.5 and 0 of 7 in Phase 5. Across the ten review tasks, the review, human-decision and review-fix steps wrote no reflections; only documentation did.

#### Systemic Friction Points

1. **zsh separator hazard.** Labelling output with a `=====` separator breaks under zsh. It hit 8 steps across Phases 1, 2, 2.5, 3, 4, 4.5 and 4.5-re-review-2: pds-1-3 gen, 2-1 eval, 2.5-1 gen, 3-1 gen, 4-3 gen, and the 4.5-review, 4.5-3 and re-review-2 documentation steps. It recurred after `generator/general.md:112` gained the warning, because the warning lives per template. It is still missing from `documentation/deviation.md`, `documentation/review.md`, `review/review-fix.md`, `evaluator/php-evaluator.md` and `review/full-spec-review.md`.
2. **zsh word-splitting of a command held in a variable** (`$dc`). Six evaluator steps: 2-5, 2.5-1, 4-1, 4-3, 4-3a and 5-2. The pds-5-2 occurrence came after the pds-4-review Rec 5 fix.
3. **Template and lesson files too large to read in one call.** About 14 steps. Current sizes: `evaluator/prompt.md` 144 KB, `generator/general.md` 115 KB, `lessons/index.yaml` 111 KB, `documentation/deviation.md` 68 KB.
4. **Hunting the coordination register across sessions.** At least 9 documentation steps. This review also needed 100 sweep lines to reconcile 18 notes. The re-carry-every-session model multiplies copies: one note has 9.
5. **Prompt facts wrong against the live tree despite many review rounds.** Examples: the readme path (pds-4-3), 46 versus 58 annotations (pds-5-2), and Pass V duplicates (pds-5-2).
6. **`make` collapses exit codes 1 and 2.** pds-5-1, and again in this task's authoring.

#### Phase-over-Phase Improvement

Some feedback loops closed:

- The php-evaluator baseline-pass override was needed in Phase 1 and never again, after pds-1-review Rec 1.
- Haiku documentation failures stopped once register work moved to sonnet (pds-2.5-review Rec 1).
- Shell hazards accreted into `general.md`.

The create-next-tasks review rounds grew instead of shrinking: 2, then 5, 3, 7, 7, 10 (Phase 6) and 7. Reflection format compliance improved, from 7 of 13 failing in Phase 1 to 0 of 7 in Phase 5.

#### Step-Specific Patterns

- **Generators** report environment friction, and report that probing past the brief paid off. pds-4.5-1 and pds-4.5-2 found missing transform directions that way.
- **Evaluators** write terse, often free-form reflections dominated by shell friction.
- **Documentation** reflections are dominated by register work and template size.
- **Review steps** leave no reflection. That includes the pds-4-review review-fix that discovered the data loss.

#### Prompt Improvement Recommendations

1. Move a single shell-hazards block (separators, variable word-splitting, coloured `ls`, no `rg` in containers, make exit codes) into one shared include, referenced from the top of every step template. Evidence: friction items 1, 2 and 6 across five phases. This is Section 3 Rec 2.
2. Require create-next-tasks round 1 to verify facts against the live tree, and make later rounds delta reviews with a stop rule. Evidence: Phases 4, 5 and 999. This is Section 3 Rec 1.
3. Require `process-reflection-review-fix.md` in `review/review-fix.md`. This task's own review-fix prompt already asks for it.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

The prescribed lessons come from the `lessons` arrays in `tasks/index.yaml`; the applied ones come from `lessons_applied` in `progress/index.yaml`.

- Every prescribed lesson was applied, and the code confirms each self-report that was spot-checked:
  - `lossless-transform-boundaries-pass-unknown-keys-through`: `ConfigTransformer.php:290,323,514,547,579`, plus the `FIELD_FORM_HANDLES` and `ENTRY_EDITOR_MARKERS` exclusions.
  - `enumerate-then-reconcile-for-completeness-contracts`, gate-scope facet: `check-package.mjs` scans every non-third-party file.
  - `schema-generation-invariant`, gitignored-artefact facet: `source-parity` and `compareSource`.
  - `scanner-default-ignores-hide-first-party-code`: Pass K in `plugin-check.sh`.
  - `docker-exec-container-name-hardcoding-coupling`: `plugin-check.sh` has 0 `docker exec`.
- Several lessons were applied more often than they were prescribed. `handoff-runtime-read` was prescribed 8 times and applied 18; `test-failures-never-out-of-scope` 10 and 18; `fixture-isolation-for-round-trip-tests` 9 and 11. These weight-5 habits are internalised.
- The one apparent miss is an artefact. `trace-docs-claims-per-execution-path` shows as prescribed at pds-2.5-review but applied as `[]`, because its own review-fix created the lesson and back-filled it.
- Review sessions record `lessons_applied: []` even where the review verified the lessons (sessions 013, 015, 025 and 032). The field under-reports for reviews.
- `flip-avl-row-at-validating-phase-not-closure` worked where a phase validated something: A1, A2 and A4 flipped in Phase 2, and A6 and A7 at pds-5-2. It did not cover rows whose validating phase was **superseded**. That gap is the same mechanism as Lesson Rec 1 below.
- **No lesson covers H1.** The lessons index has nothing on a build tool's content detection making a build depend on non-source files. The only Tailwind hit is `portal-container-radix.md`. The existing lessons `schema-generation-invariant` and `bundle-rebuild-precondition-for-typescript-regressions` assume the build inputs are known.
- Relevant lessons that were never prescribed: `two-layer-data-loss-fix` fits pds-4.5-3 (PHP plus client), and `cross-source-schema-parity` fits the `ConfigTransformer.php` ↔ `sectionsDataLayer.ts` mirror. Both fit Phase 4.5, but that phase skipped the create-next-tasks gate, so no author prescribed them.

### Suggested Actions

1. **New lesson: `build-input-set-is-what-the-toolchain-reads`** (category platform, weight 4).
   - Summary: "A release artifact's inputs are whatever the toolchain actually scans, not the source dirs you list. Enumerate them (Tailwind v4 auto source detection reads every non-ignored file, including docs, praxis files and `.ignore`-re-included nested repos), pin them with an explicit `source()`/`@source` list, and include them in the packager's not-from-a-commit snapshot. An unexplained bundle-hash change with an empty source diff means the input set is wider than you think; diagnose it, don't route around it."
   - Evidence: H1, and pds-1-review's unexplained hash drift (`phase-1-review.md:149`), which pds-3-2 routed around.
2. **New lesson, or a facet of `enumerate-then-reconcile-for-completeness-contracts`: "supersession re-addresses the register in the same change".**
   - Rule: when a phase or task is superseded, re-address every open coordination note and AVL deferral target that names it, to the absorbing task id or a follow-up record, in the same commit that records the supersession.
   - Evidence: `31a93f9d` recorded the supersession durably, but left 11 notes and 4 AVL rows pointing at dead owners. The closure review then had to reconcile 97 copies.
   - Recommendation: add it as a facet of the existing lesson, beside its ds-9-review "land it in the greppable register" facet, rather than as a new id.
3. **Sharpen `enumerate-then-reconcile-for-completeness-contracts`** with a review-observation facet: "an observation a review addresses to a later review ('recorded so X can weigh it') must be a token, or it drops."
   - Evidence: pds-4.5-review's `TypeError` note (L2), pds-2-review's setup-form defaults, pds-2.5-review's marketing Blade framing (L5) and pds-5-review's `php-evaluator.md` observation. All four fell through and were found only by this review's integration sweep.
4. **Weight change: `lossless-transform-boundaries-pass-unknown-keys-through` 3 → 4.** It took three review rounds, each finding a new entry class, and the lesson was sharpened twice. It now has 4 applications plus 3 reviews of evidence.
5. **Weight change: `spec-trajectory-decisions-in-spec-durable-records` +1.** The supersession record in `spec.md` and `tasks/index.yaml` carried this closure, and every successor mapping was verifiable from it. If the facet in Rec 2 is adopted, this lesson should cross-reference it.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### Per-Task Analysis

- **Phase 1 (pds-1-1…1-4).** The prompts did their job. Two weaknesses:
  - pds-1-2 used `react-component.md` for a build-gating move, a borderline pick.
  - project-plan.md:103 made the bootstrap-global rename conditional on a Plugin Check ERROR, but that check is WARNING-only by construction. The condition could never fire, so the rename fell to Phase 1.5.
- **Phase 2 (pds-2-1…2-5).** These are the strongest prompts in the spec. Task-creation maker decisions (`starter/sek.yml`, marker-value scoping) prevented runtime surprises. Each task had 2–5 review rounds; the early rounds caught real defects.
- **Phase 2.5 and 1.5.** Both were authored by review-fix with no prompt-review gate. They executed cleanly, but 2.5 exists because the plan gave docs-site edits no owner (project-plan.md:140).
- **Phase 3 (pds-3-1, 3-2).** `node-build-script.md` fitted. pds-3-review H1 (a gutted artifact passed) was a validation-scope gap, and it is now fixed. The prompt did not ask "what does the build read?", so H1 of this review slipped through.
- **Phase 4 (pds-4-1…4-3, 4-3a).** pds-4-3 took 7 rounds. Rounds 4–7 built undetermined, not-ready and abort routing that never fired, and still missed that the prompt named a non-existent readme path. The real problem (the bare-ID image) needed an orchestrator insertion, pds-4-3a, which had no manifest until review.
- **Phase 4.5.** Three tasks, authored by review-fix. The probe-domain guidance now in `review/review-fix.md:288-292` would have caught all three layers up front. Caveat: that guidance was distilled from these rounds, and it lives only in review-fix's Task Creation Path.
- **Phase 5 (pds-5-1, 5-2).** Rounds 1–2 caught real defects (Pass K, the routing holes) and round 5 one more (`renderStarterManualSetup()`). Rounds 3–7 were mostly self-inflicted or defensive; none of the routes they built fired.
- **Phase 999 (this task).** Of seven revisions, the first two were substantive. Revision 4 (fix all Lows after an APPROVE) introduced the pathspec regression that revision 5 fixed. The prompt was still the most complete closure prompt so far, and it held up: the expected values, sweeps and controls all matched reality.
- **Validations accuracy.** It was good throughout. The exception is `freshness`, which validates a build against a build and so cannot detect input-set drift (H1).

#### Cross-Phase Task Design Patterns

- **Prompt quality evolution.** It improved. The later prompts carry controls, exact commands and runtime-read lists. The weak spot persists: prompts are reviewed for structure, not checked against the live tree.
- **Task-creation handoff usefulness.** It was high: later prompts cite earlier handoffs. The drift is that overlays copy their predecessor ("same shape as pds-3/4/5-review") instead of the template.
- **create-next-tasks review loop effectiveness.** Rounds 1–2 catch defects that would otherwise reach execution. Later rounds mostly revise earlier rounds' own additions, or harden contingencies that never fire. Re-review is a full fresh review with no delta tracking and no stop rule (`.frameworks/praxis/routes/create-next-tasks/SKILL.md:356-366`), and no round's review output is saved. The rounds grew over the spec (2 → 7, and 10 in Phase 6). Fix-phase tasks skip the loop entirely (0 rounds), yet those are the tasks that held the hardest defects.
- **The "fix all" pattern.** The human overrode an APPROVE at 6 of 10 phase gates, and at two create-next-tasks gates. Over the spec, 2 H, 12 M and 40 L were fixed, and `findings_deferred: []` everywhere. marketing-site had 7/7 such overrides; this spec's reviewers discriminated better (4 REQUEST_CHANGES, 2 Highs), and the rate persists anyway.
  - `review/phase-review.md` contradicts itself: Low means "Nice to have" (:177) and APPROVE means "minor issues can be addressed later" (:222), yet the scaffold says "All severities are equally actionable — do not skip" (:362, :374). In practice APPROVE means "approve after fixing the list".
  - Data loss was under-rated: both Phase 4.5 data-loss findings were Medium, although the template's Critical includes "data loss risks" (:174).
  - The "standing preference" provenance is an orchestrator gloss. pds-1.5-review's human decision (`:17`) refers to defaulting the sign-offs. The maker's verbatim words were only "code: fix all / lessons and templates approve".
- **Deviation budget.** The band no longer measures plan fidelity:
  - 34 deviation entries, 14 of them neither counted nor sanctioned;
  - 6 budget-counted against a band of about 5–9 for the 22 implementation tasks that ran;
  - the real plan departures (three fix phases, an inserted task, 27% of executed implementation tasks unplanned) are invisible to it.
  
  marketing-site (19 against 6–8) showed the same thing. Track inserted tasks and fractional phases instead.

### Manifest Summary

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| pds-1-1, 1-3 | 1 | standard | 8 / 6 | php-evaluator baseline exception overridden |
| pds-1-2 | 1 | standard | 7 | `react-component.md` for build gating |
| pds-1-4 | 1 | standard | 10 | rejects `audit-driven-coordinated-fix.md`; deviation doc with standard fallback |
| pds-1-review, 2-review, 3-review, 4-review, 5-review | 1–5 | review | 8 / 10 / 10 / 10 / 15 | spine-preserving overlay plus appendices and sign-offs |
| pds-1.5-1, 2.5-1, 4.5-1/2/3 | 1.5–4.5 | standard | 6 / 7 / 7 / 10 / 12 | authored by review-fix, 0 review rounds; unified evaluator |
| pds-1.5-review, 2.5-review, 4.5-review/re/re-2 | — | review | 5–6 | re-review mode |
| pds-2-1…2-5 | 2 | standard | 10–12 | maker decisions recorded as customisations; Pass S |
| pds-3-1, 3-2 | 3 | standard | 11 | `node-build-script.md` with discipline 5 dropped |
| pds-4-1, 4-2 | 4 | standard | 11 / 13 | 4-2 uses `evaluator/prompt.md` despite PHP-only validations |
| pds-4-3 | 4 | standard + custom human visual gate | 18 | 7 rounds |
| pds-4-3a | 4 | standard (reconstructed) | 6 | no manifest until pds-4-review L4 |
| pds-5-1 | 5 | standard | 13 | shell-harness brief on `general.md` |
| pds-5-2 | 5 | evaluator-first | 17 | loop rules in index.yaml comments |
| pds-6-1…6-4, 6-review | 6 | standard / custom human / review | 11–17 | superseded, never executed |
| pds-final | 999 | standard | 13 | revision log out of order |
| pds-review-full | 999 | review | 19 | appendices A–H; Context Loading step 6 replaced |

### Cross-Phase Template Usage

**Template: generator/general.md** (17 tasks, plus 3 combined, across every phase)
- It has become the catch-all brief: a dependency bump (4-1), a shell harness (5-1), cross-repo edits (6-4), YAML (pds-final).
- Evolution assessment: well-evolved in content (shell hazards accreted), but poorly evolved in size (115 KB, read in chunks).

**Template: evaluator/php-evaluator.md (10) vs evaluator/prompt.md (14)**
- `composition-diagram.md:1138` says to select by validations, while `review/review-fix.md` says to always use the unified evaluator. The result is inconsistent selection: pds-4-2 broke the rule deliberately.
- php-evaluator still hardcodes `docker exec sek_premium_php_cli` in 13 places (`:55-171`). This was observed at pds-5-review and is still unaddressed.
- Evolution assessment: poorly evolved.

**Template: documentation/deviation.md (16) vs documentation/standard.md (11)**
- Chosen ahead of time and wrong in both directions. `deviation.md` was picked with no deviations at 3-1, 3-2 and 4-2; `standard.md` was picked where deviations occurred at 4.5-2, 4.5-3 and 5-1.
- Evolution assessment: systematic misselection.

**Template: review/phase-review.md** (11 reviews)
- Output compliance is high: every review has `### Observations (no action)` and a stated Recommendation.
- The overlays drift toward copying their predecessor rather than the template.

**Template: base/evaluator-first-pipeline.yaml** (1 task, pds-5-2)
- Its loop rules were reused ad hoc on a standard pipeline (pds-6-1).

### Customisation Frequency

| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| Documentation model haiku→sonnet for register work | 21 | most implementation and review tasks | incorporate: make sonnet the default in `base/standard-pipeline.yaml:56` and `base/review-pipeline.yaml:89` |
| Mode B context delivery (empty `context[]` + runtime-read list) | 23 | most | incorporate as the documented default for this repo |
| Human gate asks inline, with no question-picker | 7 | the 1/2/3/4/5/6-review gates and review-full | incorporate into `review/human-decision.md` |
| Spine-preserving overlay, decided scope and sign-off points | 11 | every review | incorporate as named slots in `review/phase-review.md` |
| Sign-off answers that change files make Decision 1 REQUEST_CHANGES | 3 | 4-review, 5-review, 6-review | incorporate into `review/human-decision.md` |
| Live check folded into the generator under a state bracket; evaluator verifies, not re-runs | 5 | 4-3, 4-3a, 4.5-1/2/3 | incorporate into `generator/general.md` |
| Custom `type: human` gate step | 3 (+ ms-8-2) | 4-3, 6-1, 6-3 | promote to a base pipeline, as `composition-diagram.md:74` already says to on a second instance |
| Failure-path documentation (no pass-only steps; still re-carry the ledger) | 4 | 6-1…6-4 | incorporate into `documentation/standard.md` and `documentation/deviation.md` |
| `curl -g` for bracketed API URLs | 4 | 6-2, 6-3, 6-4, 6-review | add to the shell hazards |
| "Post-review (fix all)" revision entries listed as customisations | 33 | most | keep the revision history only in `task-creation-result.md`; drop it from `customisations` |

### Composition Diagram Accuracy

- **Documentation template.** `composition-diagram.md:1348` says documentation selects its template autonomously, but manifests pre-select it and hedge, and get it wrong both ways. Merge the two templates into one with a deviation branch.
- **Evaluator rule conflict.** See above.
- **Human-gate step type.** Not promoted despite the diagram's own trigger at :74.
- **Unlisted step.** The diagram has no step that asks "what does the build read?" for build or packaging tasks (H1).

### Specific Recommendations

**Recommendation 1** (priority: high; scope: cross-template, `.frameworks/praxis/routes/create-next-tasks/SKILL.md` + `templates/review/phase-review.md` prompt-review guidance)
- **Template**: `.frameworks/praxis/routes/create-next-tasks/SKILL.md` (Steps R1–R3)
- **Change**:
  - R1 must include a live-tree fact check of every path, count and tool behaviour the prompt asserts, with a table of checked facts.
  - From R2 on, run a **delta** re-review: list every prior finding as RESOLVED or REGRESSED, and review only the changed hunks.
  - Stop rule: when no High or Medium remains, dispatch, and record Lows as notes for the generator unless the human names them.
  - Save each round's output to `handoffs/task-creation-review-<n>.md`.
- **Evidence**:
  - pds-5-2/5-review: 7 rounds, R3–R7 mostly self-inflicted or defensive, unused routes.
  - pds-4-3: 7 rounds, still a wrong readme path.
  - pds-review-full: revision 4's "fix all Lows" introduced the regression that revision 5 fixed.
  - pds-6-*: 10 rounds, then superseded.
- **Rationale**: the early rounds earn their cost; the later ones do not, and they introduce regressions.

**Recommendation 2** (priority: medium; scope: cross-template)
- **Template**: new `templates/shared/shell-hazards.md`, referenced from `generator/general.md`, `evaluator/prompt.md`, `evaluator/php-evaluator.md`, `documentation/{standard,deviation,review}.md`, `review/{phase-review,review-fix,full-spec-review}.md`. Update `composition-diagram.md`.
- **Change**: one canonical block (zsh `=cmd` separators, variable word-splitting, coloured `ls`, no `rg` in containers, `make` collapsing exit codes 1 and 2, `curl -g`, the pathspec `:!` exclude ordering). Remove the per-template copies.
- **Evidence**: the separator hazard recurred in 8 steps across 7 phases after the `general.md` fix; `$dc` in 6 evaluator steps; the `make` exit codes at pds-5-1 and in this task's authoring.
- **Rationale**: per-template copies drift, and the hazards recur.

**Recommendation 3** (priority: medium; scope: single-template)
- **Template**: `templates/evaluator/php-evaluator.md`
- **Change**: replace the 13 `docker exec sek_premium_php_cli` examples (`:55-171`) with `docker compose -f docker/<site>-site/docker-compose.yml exec -T php-cli …`, matching `general.md`.
- **Evidence**: an observation at pds-5-review (`session-032.md:52`) that nothing carried forward. It contradicts lesson `docker-exec-container-name-hardcoding-coupling`.
- **Rationale**: lesson-template consistency.

**Recommendation 4** (priority: high; scope: single-template + guidance)
- **Template**: `templates/generator/node-build-script.md` (packaging and generator tasks) and `templates/review/phase-review.md` (Analysis Dimensions)
- **Change**:
  - Add "Enumerate the build's real input set": what the bundler and CSS toolchain scan, including Tailwind auto-detection and `.ignore` re-includes. Pin it explicitly, and include it in any not-from-a-commit snapshot.
  - Add a review rule: an unexplained artifact-hash change with an empty source diff is a finding to root-cause, never a filename to stop comparing.
- **Evidence**: H1; pds-1-review `:149` routed the symptom away.
- **Rationale**: closes the gap that let H1 run through four phases.

**Recommendation 5** (priority: medium; scope: cross-template)
- **Template**: `templates/review/full-spec-review.md` (5c), `templates/documentation/standard.md` § Coordination Notes, and the praxis supersession practice (the create-spec and spec-edit guidance that records a supersession)
- **Change**:
  - When a phase is superseded, the same change re-addresses every open note and AVL deferral target naming that phase's tasks to the absorbing task id or a `follow-up.md` item.
  - The full-spec review gains a "superseded-owner sweep" step.
  - The `*-final` task sets the phases-table Status column (complete, superseded) so a closed spec's table is not left `pending`.
- **Evidence**: `31a93f9d` left 11 notes and 4 AVL rows with dead owners. docs-site and marketing-site also left their planned phases `pending`.
- **Rationale**: closure should verify a supersession, not reconstruct it.

**Recommendation 6** (priority: medium; scope: single-template)
- **Template**: `templates/review/phase-review.md` (severity definitions, :170-230) and `templates/review/human-decision.md`
- **Change**:
  - Reconcile the Low and APPROVE definitions with "all severities are equally actionable".
  - Make Decision 1's default "fix the numbered list", with an explicit opt-out, so APPROVE means "nothing to fix".
  - Add a calibration example: a save path that silently deletes user data is High or Critical (pds-4.5 M1s).
  - Ask the reviewer to separate "fix in review-fix" Lows from "note only" observations.
- **Evidence**: 6 of 10 APPROVEs overridden here, 7 of 7 in marketing-site; both data-loss findings rated Medium.
- **Rationale**: severity and verdict should predict what the human does.

**Recommendation 7** (priority: low; scope: diagram + documentation templates)
- **Template**: `templates/composition-diagram.md` (:1348, :74, :1138) and `templates/documentation/{standard,deviation}.md`
- **Change**:
  - Merge the documentation templates into one with a deviation branch, or make the selection truly runtime.
  - Promote the `type: human` gate step to a base pipeline (three instances here, plus ms-8-2).
  - Reconcile the evaluator-selection rule with review-fix's "always the unified evaluator".
- **Evidence**: misselection in both directions (3-1, 3-2 and 4-2 vs 4.5-2, 4.5-3 and 5-1); the custom gates at 4-3, 6-1 and 6-3.
- **Rationale**: removes three recurring sources of manifest-time hedging.

---

## Phase 999-Specific Analyses

### A. Acceptance-Criteria Closure Matrix

Every universally quantified domain below was enumerated from the shipped artifact (`build/section-editor-kit`, `rg -uu`), not from the source roots. No row rests on an `UNRUN` gate.

| # | Acceptance criterion (spec.md:156-162) | Phase(s) | Evidence verified at HEAD | Verdict |
|---|---|---|---|---|
| 1 | Free build has no upsell UI, no `GreyedOutTab`, no "Install Section Editor Kit Pro", no `example.com` link; bundle grep confirms zero premium identifiers | 1, 3 | `rg -uu -c` over `build/section-editor-kit/dist`: `GreyedOutTab` 0, "Install Section Editor Kit Pro" 0, `section-editor-kit-pro` 0. The premium `dist/main-DdgWE3QP.js` and `src/strings/upsell.ts` hit (positive control). `example.com`: 2 allowlisted non-link `dist` lines and one `you@example.com` input placeholder (`includes/DemoShortcodes.php:81`); no link. `check:package` `premium-denylist` PASS (Tier A). The dead `editorStrings` global-section entries (`main-DpzGzcKO.js:2771-2797`) are code-only by pds-1-review's classification. | **Met** |
| 2a | No remote-CDN font load; fonts served from bundled assets | 1 | `rg -uu -i 'fonts\.googleapis\|fonts\.gstatic\|typekit\|bunny\|jsdelivr\|unpkg\|cdnjs'` over the artifact: 0 hits (the pattern hits `project-plan.md` twice, the control). `assets/fonts/fonts.css:27,36,45` use `url('./*.woff2')`, and 3 woff2 files plus OFL texts ship. | **Met** |
| 2b | `SEK_DOCS_BASE_URL` resolves to the real docs domain | 1→6 | Still `http://localhost:4321/` (`section-editor-kit.php:31`, the only BYPASSED and the only failing `placeholder-urls` hit at HEAD) | **Superseded → go-live gl-1-2** (`go-live/project-plan.md:83-86`; spec.md § Supersession) |
| 2c | No docs link is broken | 6 | No live domain yet | **Superseded → go-live gl-7-3** (`go-live/project-plan.md:888-896`) |
| 2d | No `error_log` in a production path | 1 | `rg -uu -w error_log build/section-editor-kit`: 0 hits, vendor included. Positive control: `site/web/wp/wp-includes/class-wpdb.php`. | **Met** |
| 3 | On a stock classic theme with no `.sek.yml`: the confirmation itemises every change; confirm writes config, templates and invocation and creates the page and media; the sections render; removal reverses; a read-only theme degrades without error | 2 | HEAD: harness smoke on stock WP 7.1.2 + `twentytwentyone`, 22/22 + DONE (`install-ok` 7 files, `demo-page-created`, `uninstall-ok`, `demo-page-gone`, `no-starter-marked-entities-left`, `theme-dir-restored`). PHPUnit 849 (StarterInstaller plan/blockers/read-only/page.php/rollback). The confirmation-screen render, front-end render and read-only browser steps are the pds-2-5 agent-browser matrix (historical, steps 2-7); no render-path source changed since, and the pds-5-2 admin change is covered by Playwright 25+2 at HEAD. | **Met** (browser evidence historical; sign-off 6) |
| 4 | `package:free` makes a runnable artifact: main file at root, no `.map`, no dev cruft, `--no-dev` vendor with `sek-core` real; `check:package` passes and flags leakage | 3 | `section-editor-kit.php` at root; 0 `.map`, 0 `sourceMappingURL`; none of `tests bin cli docs phpunit.xml.dist .phpunit.result.cache composer.lock .gitignore dist/vite.svg` present; `vendor/section-editor-kit/sek-core` is a real directory, not a symlink; `vendor-no-dev` PASS; activation and autoload smoke PASS. `check:package -- --allow-placeholder-urls` exit 0. Flag-free exit 1 on `placeholder-urls` only, owned by gl-1-2. Leak flagging is mutation-tested (`scripts/check-package.test.ts`, Vitest 2272 green). Caveat H1: the artifact's CSS depends on non-release inputs. | **Met** (flag-free green → gl-1-2; reproducibility caveat → H1) |
| 5a | `readme.txt` passes the wp.org readme validator | 4 | Plugin Check `plugin_readme` runs in Pass A, which reports 0 items at HEAD. (No separate web validator run in-spec; Pass A is the recorded proxy since pds-5-2.) | **Met** |
| 5b | Header metadata correct and authoritative: Requires PHP/at least in the main file; Tested up to, Stable tag, license, ≤5 tags | 4 | `section-editor-kit.php:12-13` `Requires PHP: 8.2`, `Requires at least: 6.7`. `readme.txt:3-9`: 5 tags, `Tested up to: 7.1` (pin 7.1.2, latest offer 7.1.3, same major.minor per the harness line), `Stable tag: 1.2.0`, GPL-2.0-or-later. The 1.0.0 move is go-live gl-1-1 (D7). `Tested up to` at submission → future spec. | **Met** (submission-time currency → follow-up.md F-S6) |
| 5c | Contributors correct | 4→6 | `Contributors: tomhopkins`, unconfirmed: the wp.org account does not exist (`session-032.md:108`) | **Superseded → future wp.org-submission spec** (follow-up.md F-S2; future-submission closure token) |
| 5d | `/assets/` has compliant icon, banner and screenshots | 4 | `icon-128x128` 128×128, `icon-256x256` 256×256, `banner-772x250`, `banner-1544x500` (PNG IHDR read); `screenshot-1..4.png` map to `readme.txt:102-105`; `check:wporg-assets` "4 PNG(s) match a fresh render" | **Met** |
| 6 | Plugin Check `plugin_repo` 0 errors on the packaged artifact; remaining warnings resolved or justified by `phpcs:ignore` | 5 | `make plugin-check` exit 0: Pass A/A_repo 0 items; gate `plugin_repo_errors=0 sek_core_plugin_repo_errors=0 sek_core_stub_plugin_repo_errors=0`; third-party 490 counted, not gated (pds-5-review sign-off 4). The domain from the artifact: 58 `phpcs:ignore` lines (46 `includes/`, 12 `starter/`), 58/58 with a ` -- reason`, 0 in vendor. AC 6 reading accepted at pds-5-review sign-off 2. | **Met** |
| 7a | Submission runbook complete, with the SVN trunk/tags/assets layout and the `Stable Tag` ritual documented | 6 | Not authored in this spec | **Superseded → go-live gl-5-2** (`release-wporg-svn.md`, salvaged and marked unproven, `go-live/project-plan.md:743-746`) |
| 7b | Followed through to a listed plugin | 6 | Not done | **Superseded → future wp.org-submission spec** (follow-up.md F-S1; future-submission closure token) |

No criterion is Unmet. The superseded clauses are recorded in `spec.md` § Supersession, and each owner carries them as cited. 5c and 7b depend on `follow-up.md` being written (M1, sign-off 5).

### B. Dual-Write Retroactive Sweep

```
OK phase-1-review  OK phase-1.5-review  OK phase-2-review  OK phase-2.5-review  OK phase-3-review
OK phase-4-review  OK phase-4.5-review  OK phase-4.5-re-review  OK phase-4.5-re-review-2  OK phase-5-review
```

All ten canonical reviews exist and are non-empty (`test -s`). Phase 6 has no review by design, because pds-6-review is superseded and was not run; that is not a finding. Phase 999 is this report, written to both `reviews/full-spec-review.md` and `tasks/pds-review-full/handoffs/review-result-1.md`.

### C. Assumption Validation Log Terminal-State Audit

Each row was read live from `spec.md:58-64`. The disposition texts below assume `follow-up.md` is written (sign-off 5). If it is declined, replace "follow-up.md" with "the session-033 future-submission closure token".

| Assumption | Status at HEAD (quoted) | Terminal? | Disposition / exact replacement text |
|---|---|---|---|
| A1 | "Confirmed (code-side); closed-with-deferral (human review → Phase 6)" | Form yes, target stale | See C.1 |
| A2 | "Confirmed" | Yes | No change |
| A3 | "Pending" | **No** | See C.2 |
| A4 | "Confirmed" | Yes | No change (the maker's aesthetic sign-off is already in Outcome) |
| A5 | "Pending" | **No** | See C.3 |
| A6 | "Confirmed" | Yes | No change |
| A7 | "Confirmed (code-side); closed-with-deferral (human review → Phase 6)" | Form yes, target stale | See C.4 |

**C.1 A1** (evidence: code-side, Phase 2; wp.org human review never happened).
- `Current Status` → `Confirmed (code-side); closed-with-deferral (wp.org human review → follow-up.md)`
- `Validated When`: unchanged.
- `Validation Method`: unchanged.
- `Outcome` → `Directory acceptability is confirmed on the code side; the wp.org human review is the remaining dimension and is not overclaimed here. It was originally pds-6-3's; after the Phase 6 supersession (2026-10-13) it is carried by the future wp.org-submission spec through follow-up.md.`

**C.2 A3** (evidence: PHPUnit only; no live, browser or human-review evidence).
- `Current Status` → `Refined (PHPUnit only); closed-with-deferral (live and wp.org human review → follow-up.md)`
- `Validated When` → `Phase 2 (pds-2-3, pds-2-5), PHPUnit only; the live and human-review dimensions were pds-6-3's and, after the Phase 6 supersession, are carried by the future wp.org-submission spec (follow-up.md)`
- `Validation Method` → `PHPUnit (pds-2-3: guarded token-level detection, backup, hash-checked restore; pds-2-5: handler edits page.php only when the box is ticked and restores it on removal). No live-browser or human-review evidence exists in this spec. The A3 decision point is carried in go-live gl-5-2's release-wporg-svn.md.`
- `Outcome` → `Not validated beyond PHPUnit, and not overclaimed. The browser matrix could not exercise the edit because twentytwentyone's page.php renders through template-parts/, so the confirmation screen correctly did not offer it (evaluator step 2, pagePhpEditOffered: false). The wp.org human review decides it; if the reviewer rejects the edit, the offer is removed from StarterInstaller::plan() and the plugin ships template-only with no other rework.`

**C.3 A5** (evidence: none in-spec).
- `Current Status` → `Unvalidated in this spec; closed-with-deferral (sites live → go-live gl-1-2 / gl-7-3; submission-time precondition → follow-up.md)`
- `Validated When` → `Not validated in this spec. The domain swap is go-live gl-1-2 and the live docs-link check is go-live gl-7-3 (both absorbed from the superseded pds-6-1); the precondition at submission time is carried by the future wp.org-submission spec.`
- `Validation Method` → `Live curl of every DocsLinks path and readme link (go-live gl-7-3); the pre-submission checklist (pcp-report.md § 9) at submission (future wp.org-submission spec, follow-up.md).`
- `Outcome` → `No evidence in this spec. pds-5-2 confirmed, and pds-review-full re-confirmed at HEAD, that the artifact's only placeholder URL is SEK_DOCS_BASE_URL (section-editor-kit.php:31, the single placeholder-urls hit); the Plugin URI and readme links move with the same swap in go-live gl-1-2.`

**C.4 A7** (evidence: code-side, Phase 5).
- `Current Status` → `Confirmed (code-side); closed-with-deferral (wp.org human review → follow-up.md)`
- `Validated When` → `Code-side dimension confirmed in Phase 5 (pds-5-2), 2026-10-07; the wp.org human-review dimension is closed-with-deferral to the future wp.org-submission spec (follow-up.md)`
- `Validation Method`: replace the final sentence "Human review gate (pds-6-3) for the remaining dimension." with `The human-review dimension is deferred to the future wp.org-submission spec (follow-up.md).`
- `Outcome`: replace the final sentence with `Whether the wp.org reviewer accepts it is the human-review dimension, originally routed to pds-6-3 by `COORDINATION-NOTE [pds-5-2 → pds-6-3]`; after the Phase 6 supersession it is carried by the future wp.org-submission spec through follow-up.md; not overclaimed here.`
- The backticked token citation stays byte-for-byte.
- The Validation Method's `dist/assets/main-DkLBzE7M.js` filename is historical evidence and stays. The bundle is now `main-DpzGzcKO.js` with the same size and line count (H1 explains the rename).

No other row embeds a token reference.

### D. Coordination-Note Closure Sweep

**Sweep at HEAD.** `rg -n 'COORDINATION-NOTE \(open' progress spec.md` returns 100 lines:

- 97 note copies: the 18 live copies plus 79 older ones, two of them list-embedded;
- 1 citation of marketing-site's live copy (`spec.md:184`), kept byte-for-byte;
- 2 prose mentions (`session-011.md:74`, `session-015.md:20`).

`last_session` = 32, so the closure session is **033**.

Copies were found per note with `rg -n -F '<tag>' progress spec.md | rg '<keyword>'`. Use **`rationale`**, not `prefix`, for `[pds-1-review → pds-6-2]`: `prefix` misses `session-005.md:99`. Search `[ms-6-2]` by its bare id with keyword `README`, which leaves `spec.md:184` out.

| # | Live copy | Keyword | Origin tag | Current owner | Proposed disposition | Successor owner | Copies to flip (all `(open)` → new state) |
|---|---|---|---|---|---|---|---|
| 1 | session-032.md:107 | `docs-site and marketing-site links` | `[pds-4-2 → pds-6-1]` | pds-6-1 (superseded) | Re-address | go-live gl-1-2 | 020:61, 023:94, 025:75, 027:82, 029:78, 032:107 |
| 2 | session-032.md:108 | `Contributors` | `[pds-4-2 → pds-6-2]` | pds-6-2 (superseded) | Re-address | future wp.org-submission spec | 020:63, 023:95, 025:76, 027:83, 029:79, 032:108 |
| 3 | session-032.md:109 | `placeholder-urls` | `[pds-3-2 → pds-6-1]` | pds-6-1 | Re-address | go-live gl-1-2 | 017:108, 018:93, 023:97, 025:78, 027:85, 029:81, 032:109 |
| 4 | session-032.md:110 | `ZIP integrity` | `[pds-2-2 → pds-6-4]` | pds-6-4 | Re-address | go-live gl-4-5 (`go-live/project-plan.md:672`) | 009:78, 015:116, 018:97, 023:99, 025:80, 027:87, 029:83, 032:110 |
| 5 | session-032.md:111 | `prefix inventory` | `[pds-2-2 → pds-6-2]` | pds-6-2 | Re-address | go-live gl-5-2 (prefix table, `:744`; pds-6-2 Block J already lists `sek_render_sections()`) | 009:80, 015:117, 018:98, 023:100, 025:81, 027:88, 029:84, 032:111 |
| 6 | session-032.md:112 | `page.php` | `[pds-2-5 → pds-6-3]` | pds-6-3 | Re-address | future wp.org-submission spec | 012:73, 015:118, 018:99, 023:101, 025:82, 027:89, 029:85, 032:112 |
| 7 | session-032.md:113 | `README` (bare id `ms-6-2`) | `[ms-6-2, re-carried → plugin-directory-submission]` | this spec (closing) | Re-address | go-live gl-4-5 (`:649-668`; it also closes marketing-site's copy) | 007:84 (list-embedded `[ms-6-2]`), 015:125, 018:100, 023:102, 025:83, 027:90, 029:86, 032:113. **Not** `spec.md:184` |
| 8 | session-032.md:114 | `rationale` | `[pds-1-review → pds-6-2]` | pds-6-2 | Re-address | go-live gl-5-2 (salvaged table) | 005:99 (list-embedded), 007:85 (list-embedded), 015:126, 018:101, 023:103, 025:84, 027:91, 029:87, 032:114 |
| 9 | session-032.md:115 | `release:free` | `[pds-3-review → pds-6-1]` | pds-6-1 | Re-address | go-live gl-1-2 (`:96`) | 018:103, 023:105, 025:86, 027:93, 029:89, 032:115 |
| 10 | session-032.md:116 | `pro-minus-free` | `[pds-3-review → pds-6-2]` | pds-6-2 | Re-address | go-live gl-5-2 (`release-free.md` shared section; **not in go-live's plan today**, carried by the go-live pointer) | 018:104, 023:106, 025:87, 027:94, 029:90, 032:116 |
| 11 | session-032.md:117 | `A7` | `[pds-5-2 → pds-6-3]` | pds-6-3 | Re-address | future wp.org-submission spec | 031:113, 032:117 |
| 12 | session-032.md:118 | `sub-object` | `[pds-4.5-2 → pds-review-full]` | pds-review-full | **Defer** (only `options` maps and `validation` rule entries are open; `showWhen`/`adornment` are `additionalProperties: false`; documented at `config-editor.mdx:64-66`) | product backlog | 026:71, 027:80, 029:76, 032:118 |
| 13 | session-032.md:119 | `form handle` | `[pds-4.5-2 → pds-review-full]` | pds-review-full | **Close** (accepted documented limitation: such keys are schema-invalid on 42 of 43 field branches, which are `additionalProperties: false`; stated at `config-editor.mdx:58-63`) | — | 026:73, 027:81, 029:77, 032:119 → `(closed: pds-review-full)` |
| 14 | session-032.md:120 | `svgPath` | `[pds-4-review → pds-review-full]` | pds-review-full | **Defer** (product decision; the starter-kit themes' `hero.yaml:14` and `feature-highlights.yaml:34` use the relative path and ship in go-live's kit ZIP, so the priority is medium) | product backlog | 023:108, 025:88, 027:95, 029:91, 032:120 |
| 15 | session-032.md:121 | `Multiple switch` | `[pds-4.5-3 → pds-review-full]` | pds-review-full | **Defer** (display only, the save is correct) | product backlog | 028:132, 029:93, 032:121 |
| 16 | session-032.md:122 | `content-editor behaviour` | `[pds-4.5-3 → pds-review-full]` | pds-review-full | **Close** (maker accepted, pds-4.5-re-review-2 sign-off 5; locked by Vitest) | — | 028:133, 029:94, 032:122 → `(closed: pds-review-full)` |
| 17 | session-032.md:123 | `English labels` | `[pds-5-2 → pds-review-full]` | pds-review-full | **Defer** (i18n completeness; not a wp.org requirement) | product backlog | 031:114, 032:123 |
| 18 | session-032.md:124 | `file-mod` | `[pds-5-2 → pds-review-full]` | pds-review-full | **Defer** (product decision; D6 is met for the install) | product backlog | 031:115, 032:124 |

None of the seven review-addressed notes is recommended as fix-now. Every re-addressed copy (rows 1–12, 14, 15, 17, 18) flips to `COORDINATION-NOTE (closed: merged into the session-033 closure token): …`, with only the state token changing. The list-embedded copies keep their list prefix and backticks, for example ``8. `COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-1-review → pds-6-2]` — …``. Totals: 90 copies merge-flip, and 7 (rows 13 and 16: 4 + 3) flip to `(closed: pds-review-full)`. That makes 97, which equals the sum of the per-row copy counts (6+6+7+8+8+8+8+9+6+6+2+4+4+5+3+3+2+2), the 3 list-embedded copies included.

If the human chooses differently at sign-off 2: a Defer→Close moves the note's copies to `(closed: pds-review-full)` and drops its item from the backlog token; a Close→Defer does the reverse.

**Ownership sentence for `spec.md` § Inbound Coordination Notes, appended after `spec.md:184`.** Keep line 184 byte-for-byte and add as a new sub-bullet:

> - **Ownership after closure (pds-review-full):** go-live gl-4-5 performs the swap, retargeted to the GitHub release, and closes marketing-site's copy (`.context/praxis/specs/go-live/project-plan.md`, gl-4-5); this spec's own copies of the note are merged into the session-033 go-live closure token.

**Closure tokens.** These are complete lines for documentation to emit verbatim in `progress/session-033.md`.

go-live:

```
COORDINATION-NOTE (open): [pds-4-2, pds-3-2, pds-3-review, pds-2-2, pds-1-review, ms-6-2 → go-live] Phase 6 items absorbed by go-live (plugin-directory-submission spec.md § Supersession of Phase 6; go-live D1): (1) gl-1-2: readme.txt docs and marketing links at the six anchors the pds-4-2 note lists, the SEK_DOCS_BASE_URL and Plugin URI swap so check:package's placeholder-urls passes with no flag, and a root release:free script (package:free then check:package, no flag); (2) gl-4-5: the kit README wp.org-placeholder swap (retargeted to the GitHub release) and the kit ZIP regeneration, whose unzip check confirms starterkit/app/filters.php carries the sek/render_mode opt-in (this spec's [ms-6-2] copies are closed by this merge; gl-4-5 closes marketing-site's own copy); (3) gl-5-2: release-wporg-svn.md carries the sek_ prefix-rationale table with all four theme-facing functions including sek_render_sections(), and release-free.md adds the Tier A step, re-deriving pro-minus-free identifiers by pds-1-2's method at each release where Pro gained features and reviewing new names into TIER_A_IDENTIFIERS in scripts/check-package.mjs (not yet in go-live's plan). Close when all three have landed: the go-live task that lands the last of them, or gl-final, flips this token to (closed: go-live <task id>); see follow-up.md.
```

Future wp.org-submission spec:

```
COORDINATION-NOTE (open): [pds-4-2, pds-2-5, pds-5-2 → future wp.org-submission spec] Phase 6 submission items with no go-live task (plugin-directory-submission spec.md § Supersession of Phase 6): (1) readme.txt Contributors: tomhopkins is unconfirmed until the wp.org account exists; confirm or correct it before the ZIP upload and re-package; (2) A3: the guarded page.php edit has PHPUnit evidence only; the wp.org human review decides it, and on rejection the offer is removed from StarterInstaller::plan() (template-only, no other rework; decision point in go-live gl-5-2's release-wporg-svn.md); (3) A7: whether the reviewer accepts the un-minified dist/ JavaScript (minify: false, no source maps) as guideline #4 human-readable code; plus the runbook and review loop, A5's sites-live precondition and Tested up to at submission, listed in follow-up.md. Close when the future wp.org-submission spec is created (its create-spec flips this token to (closed: <spec name>)) or when go-live gl-final writes that spec's follow-up stub and the stub references plugin-directory-submission/follow-up.md (gl-final flips it to (closed: go-live gl-final)); see follow-up.md.
```

Product backlog (emitted only if at least one review-addressed note is deferred; the items follow the sign-off 2 outcome):

```
COORDINATION-NOTE (open): [pds-4.5-2, pds-4-review, pds-4.5-3, pds-5-2 → product backlog (follow-up.md)] Product decisions deferred at closure, each a follow-up.md item: (1) the config editor drops unknown keys inside a field's options map and validation rules (showWhen and adornment are additionalProperties: false in the schema), stated in config-editor.mdx; (2) a relative svgPath such as icons/feature-icons.svg is fetched relative to wp-admin and 404s; the starter-kit themes' hero and feature-highlights YAML use it and ship in go-live's kit ZIP; (3) the children form's Multiple switch shows off for a field stored with multiple: true (display only); (4) the config editor's field labels and descriptions in includes/AdminPages.php renderEditorPage() are bare English literals; (5) wp_is_file_mod_allowed() gates the starter install and the manual setup form but not ConfigFileManager writes or StarterInstaller::uninstall(). Close when a spec takes any item up: its create-spec flips this token to (closed: <spec name>) and the untaken items stay listed in follow-up.md; see follow-up.md.
```

If H1 is routed to a phase-998 task, review-fix composes a fourth token naming `pds-998-1` in the same shape. The task's documentation step flips it to `(closed: pds-998-1)` when the fix lands. If H1 is instead handed to go-live, add it as item (4) of the go-live token, "gl-1-2: restrict Tailwind sources and widen package:free's release-input set (pds-review-full H1)", and remove nothing else.

**go-live inbound pointer (sign-off 4): recommended.** Without it, nothing in go-live's plan points at this spec's register. The Tier A step (row 10) and H1, if handed over, would not reach gl-5-2's or gl-1-2's prompt author. The pointer should add one more line: "gl-final's follow-up stub for the future wp.org-submission spec should reference `.context/praxis/specs/plugin-directory-submission/follow-up.md` § Future wp.org-submission spec as its item list", so the two records do not diverge.

**Expected post-fix sweep.** After review-fix and documentation, `rg -n 'COORDINATION-NOTE \(open' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md` should return exactly:

1. `spec.md:184`: citation of marketing-site's live copy (not this spec's token). The appended ownership bullet does not contain the marker.
2. `progress/session-011.md:74`: prose mention (not a token).
3. `progress/session-015.md:20`: prose mention (not a token).
4. `progress/session-033.md:<n>`, the go-live closure token: to be emitted by documentation.
5. `progress/session-033.md:<n>`, the future wp.org-submission spec closure token: to be emitted by documentation.
6. `progress/session-033.md:<n>`, the product backlog closure token, if anything was deferred: to be emitted by documentation.
7. `progress/session-033.md:<n>`, the `pds-998-1` token, only if H1 goes to a phase-998 task: to be emitted by documentation.

Session-033's own prose must not quote the marker with `(open` unless it is listed here. No `(open)` copy of the 18 notes may remain, whether at line start or list-embedded.

### E. Untokenized Deferral Reconciliation

| Caveat (source) | Condition | Durable home after closure |
|---|---|---|
| WordPress currency at submission: `Tested up to: 7.1` vs pin 7.1.2 vs latest 7.1.3 (`tasks/pds-5-review/handoffs/human-decision-result-1.md`, sign-off 6; `pcp-report.md` § 9) | Re-check major.minor before upload | follow-up.md F-S6. For go-live's GitHub 1.0.0 the harness already prints the comparison on every `make plugin-check` (`[plugin-check] WordPress pinned 7.1.2, latest offer 7.1.3`), and gl-5-2's shared section runs it, so a Process Note suffices there. |
| `composer.json` ships (Option 2) plus the non-Packagist `sek-core` reviewer sentence (pds-5-review sign-off 1) | A reviewer note at submission | follow-up.md F-S4 (pds-6-2 Block J carries it; gl-5-2 salvages Block J) |
| Third-party vendor findings kept (pds-5-review sign-off 4) | "The report's account stands for the human review" | follow-up.md F-S4. **Currently untokenized:** pds-6-2 Block J has no vendor line |
| Stale 1.2.0 references in `project-plan.md` and the pds-6-* prompts | Deliberately not edited | `spec.md:88` (durable). Plus L1's banner. The shipped `Version: 1.2.0` → go-live gl-1-1. |
| `sek()`/`sek_text()` non-rename and its rationale (pds-1-review; pds-1.5-review) | Runbook carries the rationale | go-live closure token item (3) plus gl-5-2; overlaps rows 5 and 8 |
| Children-stub acceptance (pds-4.5-re-review-2 sign-off 5) | None | Row 16 Close; the Vitest lock |
| Phase 2 "convincing" aesthetic sign-off for A4 (pds-2-review) | Restyle landed | AVL A4 Outcome (durable) |
| Marketing Blade framing (pds-2.5-review, report-only, never decided) | The maker's call | L5 → follow-up.md G-3 |
| A3 child-theme rule (pds-2-review) | Code item | Implemented (`StarterInstaller.php:594-616`); none needed |
| Sage-shaped setup-form defaults (pds-2-review observation) | — | follow-up.md P-7 |

Before closure, the vendor-review line and the currency re-check survived only as handoffs or pcp-report prose. Appendix F gives each one an item, so the finding is M1. Nothing launch- or submission-gating is left in prose only once F is written.

### F. Deferral Record (proposed `follow-up.md`)

~~~markdown
# Follow-Up — plugin-directory-submission

Items deferred at closure (`pds-review-full`, <date +%F>). Each item names its source, priority and rough scope. This stub seeds a future create-spec invocation; it is not a plan.

**Not a closure summary.** The `completed.yaml` entry (written by `pds-final`) records what plugin-directory-submission built; the items below are out of its scope.

Paths: `FREE` = `site/web/app/plugins/section-editor-kit`. `progress/`, `tasks/`, `spec.md` are relative to `.context/praxis/specs/plugin-directory-submission/`.

## go-live (absorbed Phase 6 items; traceability only, go-live owns them)

### G-1. Domain swap, readme docs links, no-bypass `release:free`
- **Source**: go-live closure token, pds-review-full closure session (session-033); spec.md § Supersession of Phase 6.
- **Priority**: high (blocks a releasable `check:package`).
- **Scope**: go-live gl-1-2 (`.context/praxis/specs/go-live/project-plan.md:83-121`). The live link check is gl-7-3 (`:888-896`). No work is owed here.
- **Rationale for deferral**: domains bought by go-live (D1/D2).

### G-2. Kit README swap, kit ZIP regeneration, `sek/render_mode` unzip check, `[ms-6-2]`
- **Source**: go-live closure token, session-033; `spec.md` § Inbound Coordination Notes `[ms-6-2]`.
- **Priority**: medium.
- **Scope**: go-live gl-4-5 (`project-plan.md:649-693`), retargeted to the GitHub release; it also closes marketing-site's register copy.
- **Rationale for deferral**: superseded with Phase 6.

### G-3. Release handbook: prefix rationale (incl. `sek_render_sections()`), Tier A re-derive step, SVN chapter
- **Source**: go-live closure token, session-033.
- **Priority**: medium (Tier A: high before any release where Pro gained features).
- **Scope**: go-live gl-5-2. `release-wporg-svn.md` salvages pds-6-2 Blocks A–J, including the prefix table and the A3 decision point. **`release-free.md` must add the Tier A step, which go-live's plan does not yet name.** Also: the marketing-site copy still frames sections as "YAML plus a Blade template" (`marketing-site/src/components/sections/{MechanismGrid,MechanismSpine,ArticleReadingBody,CompareMatrix}.astro`), which go-live launches (pds-review-full L5).
- **Rationale for deferral**: superseded with Phase 6.

## Future wp.org-submission spec (not yet created)

go-live's gl-final plans the stub for this spec. It should take its item list from this section.

### F-S1. Submission runbook and review loop (AC 7)
- **Source**: future-submission closure token, session-033; spec.md § Supersession.
- **Priority**: high (for the wp.org listing).
- **Scope**: run go-live's `operations/release-wporg-svn.md` (unproven) for real. Account, slug check, the pre-submission checklist (`pcp-report.md` § 9), upload, review loop with fractional review-fix phases, first SVN release, `Stable tag` ritual. Inputs: `tasks/pds-6-2/generator/prompt.md`, `tasks/pds-6-3/`.
- **Rationale for deferral**: maker decision, live sites and a GitHub release first.

### F-S2. Contributors confirmation
- **Source**: future-submission token, session-033 (origin `[pds-4-2 → pds-6-2]`).
- **Priority**: high (submission-blocking).
- **Scope**: confirm `FREE/readme.txt` `Contributors: tomhopkins` against the created wp.org username; re-package after any edit.
- **Rationale for deferral**: the account does not exist.

### F-S3. A3 and A7 human-review dimensions
- **Source**: future-submission token, session-033; AVL A3/A7 (spec.md).
- **Priority**: high.
- **Scope**: A3, the guarded `page.php` edit (on rejection, remove the offer from `StarterInstaller::plan()`). A7, un-minified `dist/` JS as guideline #4. Flip both AVL dimensions in that spec.
- **Rationale for deferral**: only the wp.org reviewer can validate them.

### F-S4. Reviewer notes beyond the prefix
- **Source**: `tasks/pds-5-review/handoffs/human-decision-result-1.md` sign-offs 1 and 4.
- **Priority**: medium.
- **Scope**: the generated production `composer.json` and the non-Packagist first-party `section-editor-kit/sek-core`. The third-party vendor Plugin Check items (`pcp-report.md` § 8) are an account the maker keeps, and pds-6-2 Block J has no line for them yet.
- **Rationale for deferral**: reviewer-facing material for the submission.

### F-S5. A5 precondition at submission
- **Source**: AVL A5 (spec.md); future-submission token.
- **Priority**: high.
- **Scope**: the docs and marketing sites live and every docs link 200 at the time of submission. go-live gl-7-3 proves it once; re-check before upload.
- **Rationale for deferral**: the submission is not in go-live.

### F-S6. `Tested up to` at submission
- **Source**: pds-5-review sign-off 6; `pcp-report.md` § 9.
- **Priority**: medium.
- **Scope**: compare WordPress's latest major.minor with `Tested up to` before upload; a newer major.minor means a Bedrock bump and re-test first (pds-4-1's procedure). `make plugin-check` prints the comparison.
- **Rationale for deferral**: depends on the submission date.

## Product backlog

### P-1. Unknown keys inside `options` maps and `validation` rules dropped on save
- **Source**: product-backlog token, session-033 (origin `[pds-4.5-2 → pds-review-full]`).
- **Priority**: low. Documented at `docs-site/.../config-editor.mdx:64-66`; `showWhen`/`adornment` are schema-closed.
- **Scope**: merge pass-through into already-transformed sub-objects in `FREE/includes/ConfigTransformer.php` and `src/lib/sectionsDataLayer.ts`, carrying the data-loss probe domain from `templates/review/review-fix.md`.
- **Rationale for deferral**: a second mechanism outside the Phase 4.5 design.

### P-2. Relative `svgPath` resolution
- **Source**: product-backlog token, session-033 (origin `[pds-4-review → pds-review-full]`).
- **Priority**: medium (the kit themes ship it).
- **Scope**: decide theme URL vs plugin `dist` URL vs absolute-only for `useSvgSprite` (`src/hooks/useSvgSprite.tsx:24`). Fix `starterkit{,-classic}` `hero.yaml:14` and `feature-highlights.yaml:34` and `tests/e2e/fixtures/sections/kitchen-sink-free.yaml:257`.
- **Rationale for deferral**: a product decision outside this spec.

### P-3. Children form's Multiple switch display
- **Source**: product-backlog token, session-033. Priority: low. Scope: `src/components/fields/ChildrenField.tsx` form state. Rationale for deferral: display only.

### P-4. Config-editor labels not translatable
- **Source**: product-backlog token, session-033. Priority: low. Scope: `FREE/includes/AdminPages.php` renderEditorPage() configs → `Strings`/`__()`, plus the `.pot`. Rationale for deferral: not a wp.org requirement.

### P-5. File-mod policy for the config editor and the demo removal
- **Source**: product-backlog token, session-033.
- **Priority**: low.
- **Scope**: decide whether `DISALLOW_FILE_MODS` locks `ConfigFileManager` writes and `StarterInstaller::uninstall()`. pds-5-review advised treating the two separately.
- **Rationale for deferral**: a product decision; D6 is met for the install.

### P-6. Non-object JSON body → `TypeError` in the config save (pds-review-full L2, if not fixed inline)
- **Source**: `reviews/phase-4.5-review.md:157`. Priority: low. Scope: `FREE/includes/ConfigFormHandler.php:54-75` `is_array` guard plus a translatable error.
- **Rationale for deferral**: reachable only with a crafted POST behind nonce and capability.

### P-7. Setup-form defaults are Sage paths; Inactive Fields copy
- **Source**: `reviews/phase-2-review.md:175`; `reviews/phase-4.5-review.md:159`.
- **Priority**: low.
- **Scope**: classic-friendly defaults at `FREE/includes/AdminPages.php:1022,1029`; the panel copy in `src/strings/editor.ts`.
- **Rationale for deferral**: UX polish.

## Process Notes (no successor-spec work owed)

- The phases-table Status column is not maintained for planned phases (docs-site and marketing-site precedent).
- `pcp-report.md` § 9 is a Phase 5 record; its "owned by pds-6-1" rows are superseded by G-1 (pds-review-full L4 closure line).
- `docs-site/.../core-concepts/handles-and-blade.mdx:77-95` could link the `sek/render_mode` opt-in (`session-015.md:65`).
- Pro `RestController.php` still has `error_log` calls (Pro is outside this spec).
- <closure gate waivers from sign-off 7, if any: "none" at this review, since every gate ran>
~~~

### G. Closure Re-Proof Gate Results

Re-proof ran against **`git rev-parse HEAD` = `c0ac995060b67468e104a05156b6e38b3b5159ca`**. It ran strictly sequentially, with logs in the session scratchpad and exit codes read directly. No `[gl-` commit exists in either repository, so the baselines hold unchanged.

| # | Gate | Exit code | Key output | Matches baseline? |
|---|---|---|---|---|
| 1 | `make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium` | 2 at first, then 0/0 | All 8 containers started. The first `isAccessible` ran 1 s after `up` and saw HTTP 404 on free while php-fpm was starting; the standalone re-run gave free `HTTP 200`, premium `HTTP 200`. | Yes (startup race, not a defect) |
| 2 | `npm run package:free` | 0 | 411 files, 474 entries, `Version: 1.2.0`, sha256 **`8b92dce852f183f2860b6b18802416f7605918697621e2228157ed9f51dcb7a5`**. A repeat run on the same tree gave the same sha. | File count and Version yes. **sha no**: Phase 5 was `ae9b91ab…ef71` with no product change since. Explained by H1 (Tailwind scans `.context`). |
| 3 | `npm run check:package -- --allow-placeholder-urls` | 0 | BYPASSED list exactly `section-editor-kit.php:31`; every other rule PASS | Yes |
| 4 | `npm run check:package` (no flag) | 1 | `FAILED rules: placeholder-urls` (only `:31`) | Yes. Expected red, owned by go-live gl-1-2 (appendix H) |
| 5 | `make plugin-check` | 0 | A/A_repo 0; V 559; K 3; gate 0/0/0; third-party 490/490; 22 smoke + DONE; `[plugin-check] exit=0 PASS: zero plugin_repo errors on the artifact, clean activation and smoke, teardown complete` | Yes |
| 5b | Teardown files (in container) | 0 | `pcp-wp=1 stub=1 tmp=0` | Yes |
| 5c | Teardown DB (in container) | 0 | no `wordpress_pcp` row, no `pcp_harness` row, `COUNT(*)` 5 | Yes |
| 6 | `make test` | 0 | free `Tests: 849, Assertions: 8242, Skipped: 1`; premium `OK (317 tests, 1659 assertions)`. The skip is `AssetLoaderTest::test_enqueue_yoast_integration_enqueues_when_wpseo_current` (WPSEO_VERSION is already defined at 20.0 by a prior test; pre-existing since Phase 2). The 10 `wp_is_block_theme` notices are also pre-existing. | Yes |
| 7 | `make check-pot` | 0 | both `.pot` up to date | Yes |
| 8a | `npm run type-check` | 0 | — | Yes |
| 8b | `npm run lint` | 0 | — | Yes |
| 8c | `npm run test -- --run` | 0 | 137 files, 2272/2272 | Yes |
| 8d | `npm run build:free` | 0 | `main-DpzGzcKO.js` 729.13 kB | Yes (name moved, H1) |
| 8e | `npm run build:premium` | 0 | `main-DdgWE3QP.js` | Yes |
| 9 | `npm run check:wporg-assets` | 0 | "4 PNG(s) match a fresh render byte for byte" | Yes (Phase 4) |
| 10a | `npx playwright test --project=spot-check-free --output=test-results/pds-review-full/free` | 0 | 25 passed, 2 skipped | Yes |
| 10b | `npx playwright test --project=spot-check-premium --output=…/premium` (after 10a) | 0 | 33 passed. `test-results/pds-review-full` removed afterwards. | Yes |
| 11a | `docs-build` | 0 | 34 page(s) built | Yes (pds-4.5-re-review-2) |
| 11b | `docs-test` | 0 | 3 files, 101 tests | Yes |
| 11c | `docs-type-check` | 0 | 0 errors, 0 warnings, 0 hints | Yes |
| 11d | `docs-check-field-reference` | 0 | "up to date (43 fragment(s))" | Yes |
| 11e | `git -C docs-site status --porcelain` | 0 | empty | Yes |
| 12a | `git status --porcelain` | 0 | empty at the end of the gate run (before this report was written) | Yes |
| 12b | `git status --porcelain -- site/web/app/themes/` | 0 | empty | Yes |
| 12c | Active themes and plugins | 0 | free: `starterkit-classic`; contact-form-7, plugin-check, section-editor-kit. premium: `starterkit`; section-editor-kit, section-editor-kit-pro. | Yes |

**Unrun rows: none.** Every gate ran. The only red is #4, which is expected and owned. The only mismatch is the sha in #2, which is H1.

**H1 confirmation.**
- **Cause.** The sha move from `ae9b91ab…` to `8b92dce8…` traces to one new shipped CSS rule, `.focus\:not-sr-only:focus`. Its only source is `go-live/project-plan.md:382`, added by `31a93f9d`, a `.context`-only commit.
- **Negative control.** After this report was written to both paths, `package:free` was re-run (log `02d`). The sha was unchanged at `8b92dce8…`: the report adds no new utility-shaped strings. The artifact was left at this sha in `build/`.

### H. Supersession Integrity

| Phase 6 item | Disposition in spec.md | Successor owner | Verified at | OK? |
|---|---|---|---|---|
| pds-6-1 domain swap, `Plugin URI`/`Author URI`, `DocsLinksTest` refactor | `spec.md:83` | go-live gl-1-2 | `go-live/project-plan.md:83-121`; `go-live/tasks/index.yaml:68` | OK |
| pds-6-1 readme docs links (`:107` note) | `:83` | gl-1-2 | `project-plan.md:88-93` (same six anchors) | OK |
| pds-6-1 no-bypass `release:free` (`:109`, `:115`) | `:83` | gl-1-2 | `:96,99-100,113` | OK |
| pds-6-1 live docs-link curl | `:83` | gl-7-3 | `:888-896`; `tasks/index.yaml:601` | OK |
| pds-6-1 A5 flip | `:88` "carried by the future submission spec" | future spec (submission-time); go-live gl-7-3 (sites live) | Appendix C.3; follow-up.md F-S5 | OK once C/F land (M1, M3) |
| pds-6-2 runbook (SVN, Stable tag, prefix table, A3 decision point) | `:85` | go-live gl-5-2 (salvage, unproven) + future spec (executes) | `:737-750`; `release-wporg-svn.md` at `:743-746` | OK |
| pds-6-2 `sek_render_sections()` in the prefix table (`:111`) | — | gl-5-2 | pds-6-2 prompt Block J `:136-139` lists it; gl-5-2 re-verifies "the seven global functions" (`:744`) | OK |
| pds-6-2 Contributors (`:108`) | — | future spec | follow-up.md F-S2 only (go-live has no task) | **Gap until F lands** (M1) |
| pds-6-2 Tier A re-derive step (`:116`) | — | go-live gl-5-2 `release-free.md` (proposed) | **Not in go-live's plan** (`:737-741` has no Tier A step); salvaged only into the wp.org chapter | **Gap** (M1) → go-live token item (3) + pointer |
| pds-6-2 reviewer notes (composer.json, vendor) | — | future spec | Block J `:143` (composer only); follow-up.md F-S4 | Gap until F lands (M1) |
| pds-6-3 submission and review loop (AC 7b) | `:85` | future spec | gl-final stub, coarse ("pds-6-2/6-3 content", `:958`); follow-up.md F-S1 | OK once F lands; gl-final stub should cite F (pointer) |
| pds-6-3 A3 flip / A7 human review (`:112`, `:117`) | AVL rows | future spec | follow-up.md F-S3; AVL C.2/C.4 | Gap until C/F land (M1, M3) |
| pds-6-4 kit README swap + ZIP + render_mode check (`:110`, `:113`) | `:84` | go-live gl-4-5 | `:649-693` incl. `:670-673`; closes marketing-site `session-028.md` copy (`:668`) | OK |
| pds-6-review | `:86` not run | — | `tasks/index.yaml:815` `status: superseded` with comment | OK |
| `status: superseded` ×5 with reasons | — | — | `tasks/index.yaml:747,764,781,798,815` | OK |
| `meta.phases` Phase 6 title | — | — | `tasks/index.yaml:25` "SUPERSEDED 2026-10-13 by go-live; see spec.md § Supersession of Phase 6" | OK |
| `meta.notes` supersession entry | — | — | `tasks/index.yaml:40` | OK |
| pds-review-full dependency correction | — | — | `tasks/index.yaml:835-837` (pds-6-review dropped, pds-2.5-review added; the comment cites the pds-5-review gate); `meta.notes` `:41` agrees. The 10 dependencies equal the 10 run phase reviews. | OK |
| `project-plan.md` § Phase 6 | not marked | — | `project-plan.md:310` has no banner | **L1** |
| 1.0.0 vs 1.2.0 | `:88` (stale refs not edited, D7) | go-live gl-1-1 | `go-live/project-plan.md:55-77` | OK |
| `release-pipeline.md` SVN stage | — | go-live (stays dashed, planned) | `go-live/project-plan.md:965` | OK |
| go-live's record of this spec | go-live D1 (`go-live/spec.md:27`), closure AC `:303` | — | go-live `spec.md` has no Inbound Coordination Notes section | Sign-off 4 (recommended) |

**How the future-submission items connect to gl-final.** gl-final's stub is planned to write "pds-6-2/6-3 content, A11, the `PLUGIN_SOURCE` flip, Pro on sale". This spec's `follow-up.md` § Future wp.org-submission spec holds the finer items (F-S1…F-S6). The go-live pointer (sign-off 4) should ask gl-final to cite that section as the item list rather than restate it, and the future-submission closure token names gl-final as a closer. That gives one list and two references to it, so the records cannot diverge.

---

## Recommendation: REQUEST_CHANGES

The spec's product goals for Phases 1–5 are met at HEAD:

- every acceptance criterion is Met or Superseded with a verified owner;
- every re-proof gate ran, with no `UNRUN` row;
- `plugin_repo` is 0;
- the free bundle is premium-clean;
- the first-run flow installs and reverses on stock WordPress.

The Phase 6 supersession is recorded durably and its absorption into go-live is real, with one exception: the Tier A step has no go-live task.

APPROVE is not available, for four reasons:

1. **H1.** The shipped artifact depends on praxis and nested-repo prose through Tailwind's source detection. That breaks the release pipeline's reproducibility contract, which go-live's sha256 checks rely on. Route it to a phase-998 closure-fix task (recommended), or hand it to go-live gl-1-2 through the go-live closure token. Either way, it must land before the first public ZIP.
2. **Non-terminal AVL rows (M3).** A3 and A5 read `Pending`, which blocks APPROVE under template 5b.
3. **The register is not closure-clean (M2).** 18 notes and 97 `(open)` copies remain.
4. **No durable home for the future wp.org-submission items (M1).**

Review-fix scope:

- M1–M4 and L1–L5;
- appendix C's AVL texts, appendix D's flips and closure tokens, appendix F's `follow-up.md`, the `spec.md:184` ownership sentence and the go-live pointer, as the human signs them off.

M4's readme edit and any L2 inline fix touch product files. Review-fix must then re-run `package:free`, `check:package -- --allow-placeholder-urls`, `make plugin-check` (with container teardown checks), `make test` and `check-pot`, plus the four docs gates for the docs-site edits. If H1 becomes `pds-998-1`, `pds-998-review` re-runs the whole appendix G set, and `pds-final` depends on it.
