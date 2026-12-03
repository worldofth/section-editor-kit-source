# Code Review: public-source-launch - Phase 5: Sites ready for launch

## Summary

Phase 5 put the `sek` to `sekeditor` rename on the public docs, linked both sites to the public source repo, made both `*.netlify.app` hosts redirect, and deployed both sites. Three tasks did the work, all `passed` at iteration 1:

- **psl-5-1** renamed the 73 old-form hits in 16 docs-site files. Each hit took the form its `mapping.yaml` row gives, and each name was traced to the code that defines it. The task also rewrote the download page's update section for the 1.0.1 GitHub updater and refreshed the docs-site schema copy from free's, which deleted the `global-section` fragment. It fixed that fragment's consumers (the catalogue, the authoring page and `generate.test.ts`) and three sibling pages that quoted the old count of 43 (D1). It showed that no slug changed and closed the docs stratum of `check:prefix`.
- **psl-5-2** added a footer "Source on GitHub" link to both sites and a `public/_redirects` with `launch.md` Block B's 301 rule to both sites. It moved the purge workflow to `actions/checkout@v5` and `actions/setup-node@v5`, and proved its tests with 14 mutants.
- **psl-5-3** deployed both sites through `operations/site-deploys.md` Blocks A to D2. Block B step 2 ran in the pre-approved already-committed variant (D1, D2), and documentation added that variant to the chapter as a second fence. The verifier read the served bytes.

This review re-ran every gate and re-traced the 19 distinct renamed identifiers independently. It re-derived the slug answer from two scratch builds and ran `launch.md` Block B's precondition script verbatim, which ends `PRECONDITION: both platform hosts redirect`. It compared the stripped served text of **every** built page on both hosts (44 pages, not only the 20 the verifier compared) with a fresh build of `origin/main`, and each diff exits 0. Everything Phase 5 claims holds on the live hosts. Nothing private is in a Phase 5 record or on a served page.

Three Low findings remain, all records-only: the slug answer in `spec.md`, the docs-stratum evidence in A3's row, and a maker instruction the chapter did not take up. No live page needs a change, so nothing blocks psl-6-1.

## Changes Overview

Monorepo range `76183185..38e03a4e` (4 commits: `3209869d` [ce] task folders, `c047083f` [psl-5-1], `321a30d0` [psl-5-2], `38e03a4e` [psl-5-3]). Outside `.context/`, only `operations/site-deploys.md` changed. Nested repos, deployed ranges: marketing-site `72f3a68..d94895f` and docs-site `43713f1..9306f49`.

| File | Changes | Assessment |
|------|---------|------------|
| docs-site: 18 `.mdx` pages under `src/content/docs/` (rename pass, download page, catalogue, json-schema, field-types, authoring page) | +157/-87 | PASS (19/19 names defined; served = built) |
| docs-site `astro.config.mjs` (sidebar label only) | +1/-1 | PASS (no `slug` changed) |
| docs-site `src/lib/field-reference/section.schema.json` | -90 | PASS (`cmp` with free's committed schema exit 0) |
| docs-site `_generated/global-section.mdx` (deleted) | -9 | PASS (no importer, anchor or test left) |
| docs-site `generate.mjs` (`PREMIUM_ALLOWLIST = []`, comment) | +7/-5 | PASS (comment true) |
| docs-site `generate.test.ts` (replacement tier-label tests) | +24/-2 | PASS (5 of 5 mutants tripped at this review) |
| docs-site `src/assets/screenshots/RECIPE.md`, `manifest.yaml` (text only) | +5/-5 | PASS (no `id`/`path`/`consumedBy` moved) |
| docs-site `src/config/urls.ts` (new), `src/components/Footer.astro` | +8 | PASS (see O3 on the component comment) |
| docs-site `public/_redirects` (new) | +3 | PASS (live 301 with `:splat`) |
| docs-site `src/lib/__checks__/built-output.test.ts` | +46/-1 | PASS |
| marketing-site `src/config/urls.ts`, `Footer.astro` | +7/-1 | PASS |
| marketing-site `public/_redirects` (new) | +3 | PASS |
| marketing-site `.github/workflows/purge-form-submissions.yml` | +2/-2 | PASS (`@v5` at lines 32, 33 on `origin/main`) |
| marketing-site `src/lib/__checks__/built-output.test.ts` | +51/-1 | PASS |
| marketing-site deployed earlier commits: `6739371` [psl-2-6] kit ZIP, `63b529e` [gl-review-full] test-only | n/a | PASS (out-of-pipeline sweep below; ZIP digest live = committed = fresh rebuild) |
| `operations/site-deploys.md` (Block B step 2 second fence + paragraph) | +13 | PASS (as-run fence body equal; see L3) |
| `.context/praxis/specs/public-source-launch/` (task folders, handoffs, sessions 034 to 036, indexes) | 87 files, +6392/-125 | PASS |

**Out-of-pipeline-commit sweep.** Monorepo `git log --oneline 76183185..HEAD | rg -v '\[psl-'`: one line, `3209869d [ce]: chore - Create task folders for public-source-launch phase 5`. That commit is the create-next-tasks step for this phase, and it touches only `.context/`, since `git show --stat 3209869d -- . ':!.context'` is empty. marketing-site `72f3a68..origin/main`: `d94895f` (the GitHub merge of PR 5) and `63b529e [gl-review-full]` (the go-live closure's one-line privacy test assertion, test-only, deployed here by design). docs-site `43713f1..origin/main`: `9306f49` (the merge of PR 2) only. Nothing unreviewed.

## Validation Results

Every gate was re-run from one background script (`NO_COLOR=1`, a log and an exit code per gate). The recorded values come from the evaluators and the verifier.

| Check | Status | Notes |
|-------|--------|-------|
| marketing type-check | PASS | 0 errors, 0 warnings, 0 hints (61 files) |
| marketing test | PASS | 6 files, 148/148 (= psl-5-2 and psl-5-3 Block A) |
| marketing build | PASS | 10 pages; `git -C marketing-site status --porcelain` empty after |
| kit ZIP by content | PASS | `KIT_ZIP_OUT_DIR=<scratch> npm run build:kit` exit 0; scratch, working-tree and `origin/main` ZIP all `28fd5c405922937c68230c8995b0c2d1d984dc0d29b5135b8cfab6aea63b2041` |
| docs type-check | PASS | 0 errors (27 files; psl-5-1 read 26 before psl-5-2's `src/config/urls.ts`) |
| docs test | PASS | 6 files, 181/181 (psl-5-1's 178 plus psl-5-2's 3) |
| docs build | PASS | 36 pages; `git -C docs-site status --porcelain` empty after (no `_generated/` rewrite) |
| docs check:field-reference | PASS | "up to date (42 fragment(s))" |
| root `check:docs-links` | PASS | "docs-links.json is up to date." |
| root `check:prefix -- --include-docs` | PASS | `clean: 0 hits (1161 files scanned, 64 binary skipped)`, exit 0 (= verifier and psl-5-3 documentation) |
| root `check:prefix` | PASS | `clean: 0 hits (1040 files scanned, 31 binary skipped)` (= psl-5-1) |
| root `check-prefix-sweep.test.ts` | PASS | 1 file, 65/65 |
| Root lint / type-check / test / build | N/A | Phase 5 changed no root source: `git diff --stat 76183185..HEAD -- site src pro scripts packages cli` is empty; the only non-record file is `operations/site-deploys.md`, which `check-prefix-sweep.test.ts` reads (green) |
| Monorepo `git status --porcelain` | PASS | empty after every gate |

## What's Good

- **The docs rename holds against the live code, name by name.** This review's extraction (psl-5-1's evaluator regex, run over `git -C docs-site diff -U0 4854cb1..origin/main`) gives 19 distinct new names, and each has an executing definition in the plugin its mapping row names. A Pro page (`core-concepts/global-sections.mdx`) uses free's `_sekeditor_data`, and no `sekeditorp` form of it, which is right. The free render-pipeline page documents free's `render-content` route, and the Pro mass-migration page (badged `Premium`) documents Pro's `migrations/*` routes. Neither plugin registers the other's route.
- **The download page re-traces cleanly along the reader's steps.** The updater registers only under the GitHub `Update URI` (`GitHubUpdater.php:117-125`, loaded under `file_exists` at `section-editor-kit.php:31`). The cache times are the constants (`SUCCESS_TTL = 43200` and `FAILURE_TTL = 3600` at `:84-85`). Check again bypasses the cache only for a user who may update plugins (`:260-266`, `:287`). Any failure reports no update (`:143-145`). The page makes no frequency promise and no "only"/"never" claim. `demo-sections.mdx:81` equals `StarterInstaller::PAGE_PHP_REPLACEMENT` byte for byte (`cmp` exit 0 after un-escaping `\$`).
- **The schema refresh was carried through to every consumer.** The copy equals free's schema, and 42 fragments remain. No fragment, import or `#global-section` anchor survives. The catalogue's prose entry carries only the `<Premium />` badge and says nothing about gating. D1 found three count sentences that the prompt had not named, and fixed them.
- **The pre-commit exit-2 design worked.** psl-5-1 could not get `check:prefix --include-docs` to exit 0 while git still indexed the deleted fragment, so it proved the stratum in process: the 73/16 baseline reproduced, a planted control hit, and the result read 0/0. The full gate's exit 0 was then re-proved after the commit by psl-5-2, the psl-5-3 verifier and this review.
- **psl-5-2's tests are scoped and mutant-proved.** The footer link is asserted inside the footer region on every built page, the plugin-link guard excludes exactly the source URL by whole-`href` equality, and the docs `FOOTER_HREFS` check was narrowed to the nav. The generator and evaluator ran 14 mutants each, and all tripped.
- **psl-5-3 is a clean rule (i) run.** Every maker-run step is a fence file with its log, and the already-committed variant keeps both guards. The verifier read served bytes, and the documentation step added the variant fence with its placeholders restored. The as-run fence and the chapter's fence differ only in the fence markers.
- **The live sites equal the committed trees on every page.** That covers 9 marketing and 35 docs pages: status 200, stripped-text `diff` exit 0, and `x-robots-tag: noindex` on every one.

---

## Section 1: Code Findings

Every numbered finding, at every severity, is a change review-fix makes by default. Items that need no change are under Observations (no action).

### Critical (C)

None. The privacy shape sweep had a planted control file under a hidden directory, and all 8 control lines hit. It found nothing in the Phase 5 task folders, sessions 034 to 036, `operations/site-deploys.md`, `build/release-run/psl-5-3/` or either site's Phase 5 diff. The 44 served pages carry one token-shaped value: the PostHog project key (`phc_` shape, one distinct value). That key is the analytics client key, public by design and unchanged by Phase 5 (O6).

### High (H)

None. All 19 documented names are defined, no slug changed, the precondition passes, and the served text equals the build.

### Medium (M)

None.

### Low (L)

**L1. The spec's open question on slugs is answered but not recorded in `spec.md`** (`.context/praxis/specs/public-source-launch/spec.md:75`).
The What We Don't Know bullet "Whether any docs-site page slug changes with the rename and so needs a redirect." still reads as open. psl-5-1 answered it: no slug changed and no redirect is needed (generator, evaluator and session-034). This review re-derived the answer by building docs-site from `git archive` at `4854cb1` (psl-5-1's `docs_head_before`) and at `origin/main` (`9306f49`, deployed), each in a scratch copy with a copied `node_modules`. Both builds exit 0 and list 35 routes, and `diff` exits 0. The task prompt assigns recording this answer to this review's review-fix.
*Fix:* keep the bullet and append this text to it: "Resolved at psl-5-1 and confirmed at psl-5-review: no. The rename changed identifiers and one sidebar label, never a page file name or `slug`. Route lists built from docs-site at `4854cb1` (before the rename pass) and at the deployed `9306f49` hold the same 35 routes (`diff` exit 0), so no redirect was needed. `docs-site/public/_redirects` holds only the platform-host rule."

**L2. A3's row does not cite the docs-site stratum, which closed in this phase** (`spec.md:94`, A3 Validation Method).
Acceptance criterion 3 names docs-site in the sweep's domain. A3's evidence is from Phase 2, whose sweep excluded docs-site (task index note: "Phase 2 sweep domain excludes docs-site/; psl-5-1 closes that stratum"). The docs stratum now reads clean at the deployed commits, and A3's row is the record a later reader checks for criterion 3. A3 is terminal (`Refined`), and its status and Outcome do not change.
*Fix:* append this sentence to A3's Validation Method cell and leave Current Status and Outcome as they are: "Docs-site stratum (Phase 5): `npm run check:prefix -- --include-docs` went from `FAILED: 73 hits in 16 files` (exit 1, psl-5-1 baseline) to `clean: 0 hits (1161 files scanned, 64 binary skipped)` (exit 0) at the deployed commits (psl-5-3 verifier, psl-5-review); the 19 distinct renamed docs identifiers each have an executing definition in the plugin or theme their mapping row names, and the served docs text holds only the allowlisted `rename-notice-old-calls` pair on `/changelog/`."

**L3. A maker instruction recorded in psl-5-3's Observations was neither applied to the chapter nor routed** (`operations/site-deploys.md:134`, Block B **Record**).
At docs-site Block B step 4 the maker said: "no it never does, it only builds after the pull request is created, so you don't need to keep asking this" (`runbook-result-1.md:282`, and Observations line 1). The chapter's source paragraph already records the same fact from gl-7.5-2 (`site-deploys.md:78`). The documentation step left the Record question in place, "left to a later chapter edit", with no owner and no note (`documentation-result-1.md:98`). So the next deploy will ask the maker the question they asked not to be asked again. The edit is prose outside a fence, so Block B stays run and the frontmatter does not change. The lesson's edit boundary (`runbook-corrections-follow-the-record`) covers it, because the record names the file.
*Fix:* in `site-deploys.md:134`, remove "whether a pushed branch alone also built (a branch deploy), " from the Record line. In `:78`, extend "Confirmed on the first run (gl-7.5-2, 2026-11-19)" to "Confirmed on the first run (gl-7.5-2, 2026-11-19) and again on both sites at psl-5-3 (2026-12-02), so the Record no longer asks it". Keep each edit on its own line so the line count does not change. Then run `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts` and `npm run check:prefix -- --include-docs`.

### Observations (no action)

- **O1. The replacement tests in `generate.test.ts` are proved per attribute.** The evaluator ran 3 mutants against the 5 asserted attributes, and its mutant (a) proved only the first expect of "labels an allowlisted arm and no other". This review ran one mutant per attribute on a scratch copy at `origin/main` with a real `node_modules`. The baseline was 21/21. A (label push removed), B (`isPremium: premium.size > 0`, which labels every arm when the list is non-empty), C (`… || premium.size === 0`), D (`PREMIUM_ALLOWLIST = ['text']`) and E (schema replaced by the `4854cb1` copy with the arm) all exit 1, each failing its own assertion, and the restored copy reads 21/21. The tests hold, so nothing needs to change (see Section 2 on lesson facet (b)).
- **O2. The verifier's served-text comparison covered 20 pages; this review covered all 44.** psl-5-1's hand-over list left out two pages it changed (`/defining-sections/field-types/` and `/defining-sections/global-sections-authoring/`), and psl-5-2's footer change touched every page on both sites. Every page is now proven equal (Appendix B), so nothing needs to change. The template lesson is Section 3 Rec 2.
- **O3. The docs-site footer component's header comment is incomplete.** `docs-site/src/components/Footer.astro:2-4` still describes "a quiet link row to the marketing site, its contact page and its privacy notice" and does not name the new source link. The marketing-site comment was updated. The sentence is incomplete, not false, and it is not served. Fold it into the next docs-site change rather than spend a site commit on it.
- **O4. The variant fence does not check that `HEAD` is `main`.** The added paragraph says "cut the branch from that `main`", but the fence cuts from whatever branch is checked out, as the original fence does. The fence's own `log --oneline origin/main..HEAD` output and Block C step 3 both list the carried commits before any merge, so a wrong base shows up before Block D. This run was on `main` (preflight `main`, behind 0).
- **O5. The two verifier Lows stand as recorded.** The deploy-log noindex lines are paraphrased, and Blocks A, C, D and D2 do not each restate "no label differed". Both live hosts serve `x-robots-tag: noindex`, so the paraphrase hides nothing.
- **O6. The PostHog project key in served HTML is the client key, public by design.** It is injected at build time, and Phase 5 did not change it.
- **O7. `json-schema.mdx:45-47` states the premium type's schema gap in user terms.** It reads: "A schema-aware editor therefore flags a `type: global-section` entry, even though SEK accepts it when the premium plugin is active." That is the psl-1-review M1 decision (no Pro-side schema extension) described truthfully. "When the premium plugin is active" says which download has the type, not how the split is engineered, so it is inside Discipline 4. The maker decision psl-5-1 asked for (`[psl-5-1 → psl-5-review]`, second note) is already made. It is a sign-off confirmation, not a new choice.
- **O8. Screenshots.** This review viewed the three captures most likely to show an identifier: `editor-source-json-view.png` (the editor's JSON view: `id`, `handle`, `templatePath`, values), `premium-mass-migration-scope-and-preview.png` and `premium-section-usage-list.png`. None shows a pre-rename name. Admin-UI captures show labels and values, never PHP, REST or meta identifiers. Every manifest `source.url` already uses the renamed slugs (psl-5-1).
- **O9. The deviation budget is within the band and the review trigger did not fire.** `meta.deviation_tracking` reconciles exactly: `current_count` 13 equals the 13 `budget_counted: true` entries, `sanctioned_count` 12 equals the 12 `pre_approved: true` entries, and the derived `tasks_with_deviations` equals the written list. In Phase 5, psl-5-1 has D1 (counted) and D2 (sanctioned), psl-5-3 has D1 and D2 (both pre-approved, `budget_counted: false`), and psl-5-2 has none. Only one budget-counted deviation landed this phase, in two of three tasks, so "three or more tasks deviate from plan" did not fire. 13 is the top of the 6-13 band written for 32 implementation tasks (36 now).
- **O10. A1 to A8 are unchanged.** `git log 76183185..HEAD -- spec.md` is empty, and no row was planned to flip in Phase 5. A3's added evidence is L2.

### Process Observations

#### Common Friction Points

- **Mutant harnesses that never reached an assertion.** In psl-5-1's evaluator, `rsync --exclude dist` dropped `node_modules/vitest/dist`, and a totals filter hid four silent crashes. In psl-5-2's evaluator, mutant M4 broke the Astro build, producing a collection failure rather than an assertion trip. Both reflections ask for the same rule: the baseline must print its totals, and a mutant counts as tripped only when an assertion fails.
- **The coordination-note register is large.** psl-5-1's documentation flipped 104 copies of five notes. psl-5-2's documentation lost a call to an unbounded sweep (about 140 KB) that its prompt prescribed. psl-5-3's documentation wrote a scratch script to re-carry 12 notes verbatim. That is three documentation steps with the same cost.
- **Shell hazard 2 recurred despite the read.** psl-5-1's generator held a file list in a string variable, so `rg` received one path. Its reflection says hazard 2 was read but the loop was written from habit.
- **An extracted fence can be empty.** psl-5-3's verifier pulled `launch.md`'s precondition fence by line range. Two ranges missed the fence and produced an empty script, which exits 0 and reads like a pass. Only the third range worked.

#### Effective Patterns

- Long gate and mutant runs from script files started in the background, with an `rc` file per command, recorded in every Phase 5 evaluator and generator reflection.
- Running the in-process stratum script on the baseline first (73/16) made the later 0 trustworthy.
- `cp -a` scratch copies with a real `node_modules`, `perl \Q…\E` or Python `assert count == 1` edits, and quoting the mutated line before each run.
- Fence files with logs for every maker-run step (lesson `maker-run-fences-keep-their-guards`), which let this review diff the as-run fence against the chapter.

#### Prompt Improvement Recommendations

- **Mutant validity:** require a baseline totals line in the copy, and count a mutant as tripped only on a failed assertion. Evidence: psl-5-1 `process-reflection-evaluator.md` frictions 1 and 2, and psl-5-2 `process-reflection-evaluator.md` friction 1. Template: Section 3 Rec 4.
- **Bounded register sweeps** against the newest session, plus a re-carry helper. Evidence: the psl-5-1, psl-5-2 and psl-5-3 `process-reflection-documentation.md` files. Template: Section 3 Rec 5.
- **The extracted-fence guard:** check the script is non-empty and ends with the expected last line before running it. Evidence: psl-5-3 `process-reflection-verify.md` friction 1. Template: Section 3 Rec 3.
- **Derive served-page lists from the diff, not from hand-over lists.** Evidence: O2. Template: Section 3 Rec 2.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Task | Prescribed (`tasks/index.yaml`) | Self-reported (`lessons_applied`) | Code evidence |
|---|---|---|---|
| psl-5-1 | `trace-docs-claims-per-execution-path`, `nested-repo-extraction-inheritance-breaks`, `detector-must-not-contain-its-own-token` | the same three (session-034) | **Confirmed.** Facet (a) per identifier: 19/19 re-traced here, and the Pro page names free's meta key correctly. Facet (d) on the download page: re-traced along the reader's steps. Nested repo: `git -C`, explicit paths, and the root couplings (`check:docs-links`, sweep test) green. Detector: the em-dash test uses `—`, and the sweep reads its tokens from `mapping.yaml`. |
| psl-5-2 | `verify-framework-specifics-against-installed-source`, `one-mutant-per-asserted-attribute`, `nested-repo-extraction-inheritance-breaks` | the same three (session-035) | **Confirmed.** It read Starlight's `SocialIcons.astro` (`config.social \|\| []`) and both v5 `action.yml` files, which this review re-confirmed: deployed workflow lines 32 and 33. 14 mutants, one per attribute, each with its assertion quoted. |
| psl-5-3 | `live-checks-read-served-bytes`, `deployed-html-is-the-hosts-rewrite`, `maker-run-fences-keep-their-guards`, `runbook-corrections-follow-the-record` | the same four (session-036) | **Confirmed, with one gap.** Served-text diffs, quote-tolerant footer counts and fence files with logs are all present. `runbook-corrections-follow-the-record`: D1 and D2 were applied as one chapter fence, but a maker instruction in Observations was left unrouted (L3). |

Effectiveness: `trace-docs-claims-per-execution-path` (weight 5) worked as intended. Its facet (a) wording ("in the plugin the document ships with"), sharpened per identifier at task creation (round 1 M1), stopped a `_sekeditorp_data` that does not exist. `one-mutant-per-asserted-attribute` (weight 5) worked fully in psl-5-2. psl-5-1 did not prescribe it, and its evaluator's mutants covered 3 of 5 attributes, missing two later expects (facet (b)). This review's mutants B and C closed that gap (O1).

### Suggested Actions

1. **Sharpen `schema-generation-invariant` (weight stays 4) with a removed-output facet.** Its type-move facet already says a union change reaches "docs-site's byte-identical copy". Phase 5 shows the next step: a regeneration that **removes** an output (here `generate.mjs` deleting `_generated/global-section.mdx`) breaks three kinds of consumer. These are importers and anchors (two `.mdx` pages, round 1 H1), tests that pinned the removed output (`generate.test.ts`), and prose that quotes the generated set's size ("43 variants", "43 generated fragments" and "generated in full" on three sibling pages, psl-5-1 D1, found only by a run-time `rg '43'`). Proposed facet text: "Removed-output facet (public-source-launch psl-5-1 D1, psl-5-review): when a regeneration deletes an output, sweep for its importers, anchors and pinning tests, and for prose that states the generated set's count or completeness, before the regeneration lands; a fragment's importers are not the only consumers." The seeded candidate is a facet of this lesson, not a new lesson.
2. **Sharpen `runbook-corrections-follow-the-record` (weight stays 4) with an observation facet.** psl-5-3's maker said "you don't need to keep asking this" about a Record question. The documentation step treated it as an Observation and left it, so the chapter still asks (L3). Proposed facet text: "Observation facet (psl-5-3, psl-5-review L3): a maker instruction about what the chapter asks or records is a correction even when the runbook-result files it under Observations; apply it, or address a note to the next task that edits the chapter."
3. **No new lesson for "a deploy runbook must allow changes already committed by earlier tasks".** It arose once, in one chapter. It was settled at task creation (the maker's pre-approved variant) and is now a documented second fence in `site-deploys.md` Block B step 2, so the next deploy meets it as a chapter path. The task-creation probe that found it is Section 3 Rec 6.
4. **No new lesson yet for "an analytics event whose host match outgrows its name".** The github.com breadth was accepted at gl-4-1. psl-5-2's task creation saw the new source link fall into it, and the maker decided on that before dispatch, so nothing slipped. One handled occurrence is not enough for a lesson. Recommend weighing it at the full-spec review if a third github.com link (or another host-keyed event) lands.
5. **Weights unchanged otherwise.** `trace-docs-claims-per-execution-path` stays 5, `one-mutant-per-asserted-attribute` stays 5, and `live-checks-read-served-bytes` stays 4. Each was applied and confirmed this phase, and none needs a summary rewrite.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **psl-5-1** (`generator/product-docs-content.md` as a named rename-pass departure, `evaluator/prompt.md`, `documentation/standard.md`).
  - *Prompt effectiveness:* high. The generator delivered every named surface, and the three task-creation round-1 fixes that mattered were the second fragment importer (H1), the pre-commit exit-2 proof (H2) and the per-identifier facet (a) (M1).
  - *Prompt issues:* step 4.3 named only the fragment importers, so the count sentences surfaced as D1 at run time (generator suggestion 2). The step 5/7 loops invited a string-variable file list (generator suggestion 1).
  - *Catalogue usage:* the line-edit adaptation's pin ("never change identifiers") is the opposite of a rename pass, so the manifest had to name a departure and re-keep Disciplines 3 and 4. That is Rec 1.
  - *Validations:* correct. Widening by `docs-check-field-reference` was right, because the task regenerated fragments.
  - *Evaluator:* thorough (an independent name table and the route re-derivation), but its mutants covered 3 of 5 attributes (O1).
- **psl-5-2** (`generator/general.md` self-contained Astro sub-profile).
  - *Prompt effectiveness:* high: no deviations, and 14 of 14 mutants tripped at both steps.
  - *Prompt issues:* the documentation prompt's Step 3d sweep form overflowed (about 140 KB), and the generator's anchor-by-memory Edit failed once.
  - *Catalogue usage:* the sub-profile fitted both nested repos.
  - *Validations:* correct. `check-prefix` was added (Phase 3 Rec 4) and stayed green.
- **psl-5-3** (`human-gate-pipeline.yaml` rule (i)).
  - *Prompt effectiveness:* high. The round 1 H7 fix (every finished run is `deviated`) matched the template, and the pre-approved variant ran exactly as specified.
  - *Prompt issues:* the verifier had to find `launch.md`'s precondition fence by trial line ranges, and two empty extractions exited 0. The rename-page list it compared was hand-curated from psl-5-1's hand-over, which left out two changed pages and the footer-wide change (O2).
  - *Validations:* `[check-prefix]` was right, because the documentation step edited `operations/`.
- **Prompt-review rounds.** Three rounds, run once for the whole phase (the same round files are saved in each of the four task folders), conforming to Steps R1 to R3. Round 1 carried an 85-row live-tree fact table and found 8 Highs and 7 Mediums, among them the second importer (H1), the pre-commit exit 2 (H2), `gh` missing (H6) and the `deviated` rule (H7). Round 2 was a delta (REQUEST_CHANGES on R2-M1, a redaction of two literal sweep shapes). Round 3 approved with no High or Medium open. One prompt fact that proved incomplete at execution is missing from the table: row 14 checked `check-field-reference` ("43 fragment(s)", TRUE) but no row enumerated the prose that quotes that count, and D1 found three sentences. This is the fact-table gap that Rec 1's "sweep count prose" bullet closes.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| psl-5-1 | templates/base/standard-pipeline.yaml | 11 | product-docs-content.md run as a rename-pass departure from its line-edit adaptation (Disciplines 3 and 4 kept); scope widened to the fragment consumers; in-process stratum proof before the docs-site commit |
| psl-5-2 | templates/base/standard-pipeline.yaml | 11 | general.md self-contained Astro sub-profile over two nested repos; analytics/privacy no-change maker decision; v5 `action.yml` read by `curl` (no `gh`) |
| psl-5-3 | templates/base/human-gate-pipeline.yaml | 12 | rule (i) with Blocks A to D2 per site; pre-approved already-committed Block B step 2 variant (every finished run `deviated`); verifier adapted from evaluator/prompt.md's live served-bytes and live link shapes |

### Pattern Observations

- **Customisation candidates:** the served-bytes comparison's page domain was hand-specified in psl-5-3's verifier and in this review's prompt (Rec 2). The rename-pass departure from the line-edit adaptation was spelled out in full in psl-5-1's manifest (Rec 1).
- **Context removal candidates:** none. All three tasks used Mode B (empty `context[]`, runtime reads), and no reflection reports an unused read.
- **Optional step candidates:** none. Every step ran in every task.
- **Handoff format candidates:** the hand-over page lists ("Rename pages", "LIVE_CHECK_PATH") were curated by hand, and the curated list was smaller than the changed set (O2). Derive such lists mechanically (Rec 2).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/generator/product-docs-content.md` § `## Selection Guidance`, a new `### Rename-pass adaptation` sibling after `### Line-edit adaptation (repurposing this template to edit existing prose)`.
- **Change**: name the rename-pass shape. A rename pass is driven by a sweep (the gate's own hit list is the work list, and its baseline count is reproduced in process before any edit). It applies facet (a) per identifier: the mapping row decides the prefix, a Pro page may name a free-owned name, and a REST route must be registered by the plugin the page documents. Theme helpers take the theme the sentence names. Quoted constants are copied from the live source and compared byte for byte. Slugs are proved by diffing the route lists of two builds (before and after), and any changed route gets a `301` line in `public/_redirects`. When a regenerated artefact changes size, sweep the prose for the old count and for "generated in full". When a deleted file is still indexed, prove the stratum in process until the commit lands. Keep Disciplines 3, 4 and 5, and reduce Discipline 2 to text-only edits.
- **Evidence**: psl-5-1's manifest customisations 1, 3 and 5 re-derived all of this, and D1 found three count sentences that the prompt did not name.
- **Rationale**: the line-edit adaptation forbids identifier changes, so every rename pass has to write a departure. A named shape removes that re-derivation and the count-prose miss.

**Recommendation 2** (priority: medium)
- **Template**: `templates/evaluator/prompt.md` § `#### Live served-bytes comparison`.
- **Change**: add a domain bullet. The pages to compare are every built page whose source the deployed range changed, enumerated from the diff (`git -C <site> diff --name-only <origin_main_before>..origin/main` mapped to routes). A change to a component every page renders (a header, footer or layout) puts every built page in the domain. A hand-over list is a minimum, never the domain. Record the count compared next to the count built.
- **Evidence**: psl-5-3's verifier compared 20 pages from psl-5-1's and psl-5-2's hand-overs, and psl-5-1's list left out `field-types` and `global-sections-authoring`. psl-5-2's footer change touched all 44 served pages. This review compared all 44 (O2).
- **Rationale**: the AC Domain Rule applied to live checks. A curated list can miss exactly the page that differs.

**Recommendation 3** (priority: medium)
- **Template**: `templates/evaluator/prompt.md` § `### Bespoke Executable Phase (Empty validations Array)`.
- **Change**: add a guard for running a chapter fence verbatim when the task requires it (a precondition script). Extract it by its heading and the fence markers that follow, never by a remembered line range. Before running it, assert that the file is non-empty and that its last line equals the fence's expected final `echo` (for example `PRECONDITION: …`). Record `wc -l` and the last line beside the run.
- **Evidence**: psl-5-3's verifier (`process-reflection-verify.md` friction 1): two range extractions of `launch.md`'s precondition fence were empty and exited 0 ("an empty script exiting 0 reads like a pass"). This review extracted lines 140 to 157 and checked the first and last lines before the run.
- **Rationale**: an empty script that exits 0 is a false pass on a gate psl-6-1 depends on.

**Recommendation 4** (priority: low)
- **Template**: `templates/evaluator/prompt.md` § `### Isolated Sub-Package Phase Profile`.
- **Change**: add a scratch-copy mutant rule. Copy with `cp -a` (never an `rsync` exclude that can reach `node_modules`). Run the baseline in the copy first and require its totals line. Count a mutant as tripped only when the test run reports a failed assertion (not a build, import or collection error). For an `it` with several expects, give each later expect its own mutant (lesson `one-mutant-per-asserted-attribute` facet (b)).
- **Evidence**: psl-5-1's evaluator (a crash hidden behind a totals filter; 3 mutants for 5 attributes), psl-5-2's evaluator (M4 broke the build and had to be redone), and this review's mutants B and C.
- **Rationale**: a mutant that never reaches an assertion proves nothing, and two of three Phase 5 evaluators hit that.

**Recommendation 5** (priority: low)
- **Template**: `templates/documentation/standard.md` § `### Step 3d: Coordination-Note Carry-Forward Register (Conditional)`.
- **Change**: make the bounded form the only prescribed sweep. Read the newest session's tokens with `rg -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*\]' progress/session-<last>.md`, and read full lines only by number. Flip inbound copies with one anchored `sed` per owner, followed by an open/closed count. Re-carry by copying lines verbatim from the newest session (`sed -n '<a>,<b>p'`) and rewriting only the trailing newest-token citation.
- **Evidence**: psl-5-1's documentation (104 copies, one anchored `sed`), psl-5-2's documentation (an unbounded sweep of about 140 KB lost a call), psl-5-3's documentation (a hand-written re-carry script).
- **Rationale**: three steps in one phase met the same cost, and the bounded and verbatim forms each worked first time once found.

**Recommendation 6** (priority: low)
- **Template**: `.frameworks/praxis/routes/create-next-tasks/SKILL.md` § `### Step R1 — Spawn Review Subagent` (the live-tree fact table).
- **Change**: for a task that deploys a nested site repo, the fact table records each repo's `git -C <site> log --oneline origin/main..main` and `rev-list --count main..origin/main`, together with the deploy-range page list. With stacked commits present, the task uses `site-deploys.md` Block B step 2's already-committed fence, which is now a chapter path and no longer a `D{n}`.
- **Evidence**: psl-5-3's task creation found 3 + 4 unpushed commits from five earlier tasks and wrote a pre-approved variant. The probe was ad hoc.
- **Rationale**: it makes the probe standing, so the next deploy task does not plan a fence that commits nothing.

**Considered and not recommended:** a stacked-commits variant in `templates/base/human-gate-pipeline.yaml` rule (i). The variant belongs to one chapter, `site-deploys.md`, which now carries it as a second fence, so a generic template change would only duplicate the chapter.

---

## Phase 5-Specific Analyses

### Appendix A: Phase 5 closure under the AC Domain Rule

**(a) The Phase 5 goal**, "Both sites reflect the renamed API, link to the source repo, redirect their `*.netlify.app` hosts, and are deployed."

| Clause | Verdict | Domain, command and count |
|---|---|---|
| reflect the renamed API | MET | docs-site: `npm run check:prefix -- --include-docs` at the deployed commits, 0 hits over 1161 files. 19 distinct renamed names extracted from `git -C docs-site diff -U0 4854cb1..origin/main`, 19 defined. Old-name sweep of the stripped served text of all 35 docs and 9 marketing pages: 2 hits, both the allowlisted pair on `/changelog/` (control: 14 hits on the `4854cb1` build of the template-tag page). |
| link to the source repo | MET | Every served page (9 marketing, 35 docs) holds exactly one anchor to `https://github.com/worldofth/section-editor-kit-source` (quote-tolerant match), labelled "Source on GitHub": inside `<footer>` on marketing and inside the "Section Editor Kit sites" nav on docs. The URL answers 200 with no redirect. |
| redirect their `*.netlify.app` hosts | MET | `launch.md` Block B's precondition, run verbatim (`bash <file>`), exit 0, ending `PRECONDITION: both platform hosts redirect`. 3 deep paths: first hop 301 with the path kept, final 200 after 1 hop. |
| are deployed | MET | Each repo has `main` = `origin/main` (`d94895f`, `9306f49`). All 44 served pages diff 0 against a fresh build of `origin/main`. The live kit ZIP sha256 equals the committed one. |

**(b) Spec § Requirements, "Sites and launch".**

- Bullet 1, "Docs-site reflects the renamed API; any changed page slug redirects; `check:docs-links` and docs-site's own tests pass": **MET**. Rename as in (a). Slugs: 35 = 35 routes, `diff` exit 0, so no redirect is owed. `check:docs-links` exit 0, and docs tests 181/181.
- Bullet 2, "Both sites link to the source repo, and the README links back": **MET**. Links as in (a). The public repo's README (anonymous GET, 200) links both sites on line 3, as does `release-source/README.md:3`.
- Bullet 3, "Both `*.netlify.app` hosts redirect to the custom domains": **MET**, as in (a).
- Bullet 4 (noindex off, sitemaps accepted, share previews) is Phase 6's and **out of phase**. Both custom domains still send `x-robots-tag: noindex`, as decided.

**(c) Spec acceptance criteria.**

- Criterion 3, "The rename sweep returns zero hits outside the allowlist, …", now with docs-site included and judged at the deployed commits: **MET**. The domain is the gate's own enumeration (`git ls-files` of the monorepo plus the docs-site stratum): 1161 files, 64 binary skipped, 0 hits. The served docs text agrees, with only the allowlisted pair. The Plugin Check clause rests on psl-2-7 and psl-2-review. Phase 5 changed no plugin code (`git diff --stat 76183185..HEAD -- site src pro scripts packages cli` is empty), so that evidence still stands.
- Criterion 6, the Phase 5 clauses "link to the source repo, redirect their `*.netlify.app` hosts": **MET**, as in (a). The remaining clauses (serve without noindex, sitemaps accepted, share previews) are Phase 6's.

**(d) Spec Testing Strategy items for Phase 5.**

- The `check:docs-links` gate: **MET**. psl-5-1's generator and evaluator (`docs-links.json is up to date.`, exit 0) and this review's re-run.
- "Live checks for … each launch block, reading served bytes", as applied to the deploys: **MET**. Evidence: psl-5-3's `runbook-result-1.md` (Block B step 5 preview checks and content reads, Block D live checks and platform-host reads), `verify-result-1.md` (precondition script, 20 served-text diffs, ZIP digest, headers) and this review (44 served-text diffs, 3 deep paths, ZIP digest, headers, footer link per page).

**(e) The spec's open question**, "Whether any docs-site page slug changes with the rename and so needs a redirect": **answered, no.** Evidence: docs-site built from `git archive` at `4854cb1` and at `origin/main` (`9306f49`) in scratch copies with a copied `node_modules`, both exit 0, 35 routes each, `diff` exit 0. The same answer came from psl-5-1's generator (before and after the edits) and evaluator (a `HEAD` archive against the working tree). The only page-level change outside page bodies is one sidebar label in `astro.config.mjs`, and its `slug` is unchanged. Recording the answer in `spec.md` is **L1**, which gives the exact wording.

### Appendix B: The live sites, read from served bytes

All probes ran on 2026-12-02 as read-only GETs, with every body written to a file before it was read.

| Public fact | Probe today | Result |
|---|---|---|
| marketing-site deployed commit | `git -C marketing-site rev-parse HEAD origin/main`; fresh build; stripped-text `diff` per page | `d94895f` = `origin/main`; 9/9 pages status 200, diff exit 0 (`/` 55 lines, `/privacy/` 61 lines, all equal) |
| docs-site deployed commit | the same | `9306f49` = `origin/main`; 35/35 pages status 200, diff exit 0 (including `/changelog/` 176, `/getting-started/download/` 288, `/reference/field-types-catalogue/` 786, `/defining-sections/field-types/` 442, `/defining-sections/global-sections-authoring/` 298) |
| Footer source link, marketing | `footer.mjs` over the served `/`, `/privacy/`, `/starter-kit/` and every other page | 1 anchor inside `<footer>` per page, 1 per page in total, label "Source on GitHub" (9/9) |
| Footer source link, docs | the same, over the "Section Editor Kit sites" nav | 1 anchor inside the nav per page, 1 per page in total, same label (35/35) |
| Source repo URL | `curl` without and with `-L` | first 200, final 200, 0 redirects |
| `sek-marketing-site.netlify.app` | precondition script; `/privacy/` deep path | `301`, `location: https://www.sectioneditorkit.com/`; deep path 301 to `/privacy/`, final 200, 1 hop |
| `sek-docs-site.netlify.app` | precondition script; two deep paths | `301`, `location: https://docs.sectioneditorkit.com/`; `/getting-started/download/` and `/reference/field-types-catalogue/` each 301 with the path kept, final 200, 1 hop |
| Precondition script (`launch.md` Block B, lines 140 to 157, run as a file) | `bash precondition.sh` | exit 0; four `ok:` lines; last line `PRECONDITION: both platform hosts redirect` |
| Kit ZIP | live `curl` of `/downloads/starterkit-kit.zip` sha256; `git show origin/main:` sha256; `KIT_ZIP_OUT_DIR` rebuild | all three `28fd5c405922937c68230c8995b0c2d1d984dc0d29b5135b8cfab6aea63b2041` (live status 200) |
| Noindex header | headers of both roots and of all 44 pages | `x-robots-tag: noindex` on every response |
| Purge workflow on `origin/main` | `git -C marketing-site show origin/main:.github/workflows/purge-form-submissions.yml \| rg -n 'uses:'` | `32: actions/checkout@v5`, `33: actions/setup-node@v5`; schedule `17 3 * * *` (daily 03:17 UTC) |
| Purge workflow's latest run | psl-5-3 record line (the repo is private and `gh` is absent) | `mkt_purge_workflow_last_run: none since the deploy (latest run Dec 1, 21:30 GMT, success, before the 2026-12-02 08:40 merge, so on the pre-v5 actions; actions at v5 no)`. The first `@v5` run is due at the next schedule, 2026-12-03 03:17 UTC or later. Only the maker can read it. |
| Public source README back-links | anonymous GET of `raw.githubusercontent.com/worldofth/section-editor-kit-source/main/README.md` | 200; line 3 links `https://www.sectioneditorkit.com` and `https://docs.sectioneditorkit.com` |

---

## Recommendation: REQUEST_CHANGES (review-fix: 3 items, ~small: 2 `spec.md` edits + 1 chapter prose edit; none touches a site)

There are no Critical, High or Medium findings. All of the gating conditions hold:

- no secret or personal value is on a live page or in a committed Phase 5 record;
- every renamed docs identifier is defined in the plugin its mapping row names (19/19);
- no slug changed;
- `launch.md` Block B's precondition ends `PRECONDITION: both platform hosts redirect`;
- every served page equals its committed build;
- psl-5-3's two `D{n}` are applied to the chapter, and the run had no `## Chapter corrections` lines.

The three Lows are record edits in the monorepo. L1 is the spec's open-question answer (owed by this review's review-fix), L2 adds the docs-stratum evidence to A3, and L3 routes the maker's settled Record question. None needs a site change or a deploy, and none gates psl-6-1.

### Coordination-note dispositions

Sweep: `rg -n 'COORDINATION-NOTE \((open|closed)' progress/session-036.md spec.md` (session-036 is the newest, `last_session: 36`). It returns 17 open notes in session-036 and none in `spec.md`. Per-owner anchored counts over all of `progress/`: psl-5-1 0 open (109 closed), psl-5-2 0 open (6 closed), psl-5-3 0 open (3 closed). Every note addressed to a Phase 5 implementation task is closed.

Addressed to this review (five live copies in session-036, lines 59, 63, 73 and 74, plus the second `[psl-5-3 → psl-5-review]`). The older `(open)` copies at `session-034.md:144-145` and `session-035.md:56,70,71` are superseded duplicates of the same notes and are dispositioned with them.

- `[psl-5-1 → psl-5-review]` (screenshot pixels): **(a) resolved by this review.** Three highest-risk captures were viewed and show no pre-rename name (O8). Close when the documentation step records the screenshot sign-off answer.
- `[psl-5-1 → psl-5-review]` (the schema-aware editor decision and the slug answer): **the decision was already made** at psl-1-review M1, and the docs sentence states it truthfully (O7). **The slug answer is routed as L1 (b).** Close when review-fix lands L1, or record the opt-out if the maker opts it out.
- `[psl-5-2 → psl-5-review]` (the analytics breadth and the privacy wording): **a sign-off point.** Both served sentences are true (below). Close at the documentation step with the maker's answer.
- `[psl-5-3 → psl-5-review]` ×2 (deployed, both hosts 301, first `@v5` run not yet read): the deploy and redirect items are **(a) resolved**, re-proved in Appendix B. The first `@v5` run is a **sign-off point**: read it now, or re-carry it as a note to psl-6-1 (whose precondition already names the workflow) or to psl-6-4 (follow-up.md).

Confirmed open and correctly addressed, with no action here:

- `[psl-5-3 → psl-6-1]` ×3 (precondition holds; noindex still on). psl-6-1 is pending and acts on these. The three overlap, so psl-6-1's task creation may close them as one.
- `[psl-4-4 → psl-6-5]` ×2 and `[psl-4-review → psl-6-5]` (the closure re-export; psl-6-5 is pending).
- `[psl-4-2 → psl-6-4 (follow-up.md)]`, `[psl-4-2b → psl-6-4 (follow-up.md)]` and `[psl-3-review → psl-6-4 (follow-up.md)]` ×3 (post-spec owner tokens; psl-6-4 writes `follow-up.md`).
- `[psl-4-4 → maker (render owed)]`: the release-pipeline diagram render is still owed by the main thread or the maker.

### Sign-off points for the human-decision gate

- **The analytics breadth and the privacy wording** (psl-5-2's `For psl-5-review:` line). The reviewer's reading:
  - Both listeners (`marketing-site/src/lib/analytics/index.ts:133` and its byte-identical docs copy, `diff` = the drift-guard header line only) fire `outbound_plugin_click` with `{ source: 'github' }` for any anchor whose host is `github.com`. So a footer source-link click is counted.
  - `privacy.astro:71`, "On both sites, an event records a click on a link to GitHub, where the plugin is downloaded", is **true** as served. The source link is a link to GitHub, and the relative clause describes GitHub.
  - `privacy.astro:59`, "Following the plugin's download link takes you to github.com, which sets its own cookies under GitHub's own privacy statement", is **true** but **incomplete**: the source link also takes the reader to github.com.
  - The event counts **are now ambiguous** between plugin downloads and source visits. The event carries no `href` or label property, and on docs pages both kinds of link can appear on the same page, so `$current_url` does not separate them.
  - No served sentence is false, so this is not a finding. Options: accept as is (record-only), or route an analytics change (for example, a link-kind property) or a privacy-copy change naming the source link (task-creating, a rule (h) copy gate, then a site deploy in a phase 5.5).
- **Screenshots showing pre-rename names** (psl-5-1's capture question). The reviewer's reading: none found in the three highest-risk captures, and admin-UI captures do not show the renamed identifiers (O8). Options: accept (record-only), or route a reshoot (task-creating).
- **The purge workflow's first `@v5` run.** The deployed file names `@v5` and the schedule is daily at 03:17 UTC. No run has happened on `@v5` yet: psl-5-3's record says the latest run was Dec 1, 21:30 GMT, before the merge. The first is due 2026-12-03 03:17 UTC or later. This is an observation, not a finding. Options: the maker reads the Actions tab now (if a run exists by then) and the documentation step records it, or the read is carried as a note to psl-6-1 or to psl-6-4 (follow-up.md).
- **Readiness for Phase 6.** Nothing must land first. Block B's precondition passes today, and every Phase 5 fact holds on the live hosts (Appendix B). L1 to L3 are monorepo records and do not touch either site. psl-6-1 may start once this review's review-fix and documentation are committed, and it re-runs the precondition script before its step 1, as the chapter requires.
