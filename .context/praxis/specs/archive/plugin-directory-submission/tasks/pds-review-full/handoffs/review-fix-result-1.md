# Review Fix Result — pds-review-full (iteration 1)

Scope source: `handoffs/human-decision-result-1.md` (the only and highest-numbered decision file) over `handoffs/review-result-1.md` (= `reviews/full-spec-review.md`). This is the first review-fix attempt (no earlier `review-fix-result-*.md`), so it is not a retry. Closure session NNN = `progress/index.yaml` `last_session` (32) + 1 = **033**. No git command that changes state was run in either repository; every change below is uncommitted.

## Findings Addressed

| Finding | Disposition (HD) | What was done |
|---|---|---|
| H1 Tailwind auto source detection | Task Creation Path (HD:21) | Created `pds-998-1` (context `tasks/pds-998-1.md`) and `pds-998-review` in phase 998; `pds-final` now depends on `pds-998-review`. See "Created closure-fix tasks". |
| M1 no durable home for wp.org items; Tier A missing from go-live | Review-fix (HD:22, 32-41) | Wrote `follow-up.md` (appendix F as amended). Edited go-live `project-plan.md` directly (four entries; see "go-live plan edits"). |
| M2 register not closure-clean | Review-fix (HD:23) | 97 copies flipped (90 merge, 7 closed); ownership sentence appended after `spec.md:184`; four closure tokens composed for documentation. |
| M3 AVL not terminal | Review-fix (HD:24, sign-off 1) | A1, A3, A5, A7 rewritten with appendix C.1-C.4 texts, verbatim. |
| M4 readme + 3 docs pages stale since pds-5-2 | Review-fix inline (HD:25) | One qualifying clause per surface: `FREE/readme.txt:61`, `docs-site/.../getting-started/demo-sections.mdx`, `defining-sections/config-editor.mdx`, `defining-sections/sek-yml.mdx`. Each clause says that under `DISALLOW_FILE_MODS` a notice to add `.sek.yml` by hand replaces the form (matches `AdminPages::renderCreateConfigForm()` and `Strings` `createConfigFileModsDisallowed`). |
| L1 Phase 6 plan banner | Review-fix inline (HD:26) | Banner line added under `project-plan.md` § Phase 6 (the reviewer's wording); the 1.2.0 text untouched. |
| L2 non-object JSON body TypeError | Review-fix inline (HD:27) | `FREE/includes/ConfigFormHandler.php`: after the `json_last_error()` check, `if (!is_array($data))` redirects with `Strings::get('invalidJsonData', 'expected a JSON object')` and returns, before `editorToConfig()`. No new translatable string (the `%s` detail is a literal, as `json_last_error_msg()` is), so the `.pot` is unchanged. PHPUnit: `ConfigFormHandlerTest::test_handleSubmission_redirects_with_error_for_a_non_object_json_body` with a data provider (`5`, `null`, `"a string"`, `true`), asserting the error redirect, the exact message and that `writeFile` is never called. free suite 849 → 853. follow-up.md P-6 is a "removed: fixed inline" stub. |
| L3 deviation-ledger metadata | Review-fix inline (HD:28) | `tasks/index.yaml` `deviation_tracking`: band comment now "22 passed here -> 6.6 expected, healthy band about 5-9"; `tasks_with_deviations` rule defined ("every task with a non-empty `deviations` list") and re-derived from the structured fields: 13 tasks, 34 entries (adds pds-2-1, pds-2-3, pds-2-4, pds-2-5, pds-4-3a). `current_count: 6` and `sanctioned_count: 14` re-verified, unchanged. |
| L4 `pcp-report.md` § 9 stale rows | Review-fix inline (HD:29) | One dated closure note appended under § 9 (table not rewritten): AC 6 settled at pds-5-review sign-off 2 (`tasks/pds-5-review/handoffs/human-decision-result-1.md:65`); the four "owned by pds-6-1" rows now owned by go-live gl-1-2 (swap) and gl-7-3 (live check); submission-time re-check → follow-up.md F-S5. |
| L5 marketing "YAML plus Blade" framing | go-live gl-4-1 scope (HD:30, 38) | Added to gl-4-1's copy scope and context list in go-live `project-plan.md`; go-live closure token item (4); follow-up.md G-4 (traceability). |

### Closure sign-offs executed

1. **AVL (sign-off 1):** appendix C texts applied (see "AVL row diffs").
2. **Seven review-addressed notes (sign-off 2):** rows 13 (form-handle keys) and 16 (children-stub behaviour) → `(closed: pds-review-full)`; rows 12, 14, 15, 17, 18 → product backlog token; svgPath additionally handed to go-live gl-4-5 (plan edit + go-live token item 5). Fix now: none.
3. **Closure tokens (sign-off 3):** go-live token amended as instructed (item 3 says the Tier A step is now in gl-5-2's plan; items 4 and 5 added; "close when all five"); future wp.org-submission and product backlog tokens as written in appendix D; a fourth token for `pds-998-1`. Ownership sentence appended after `spec.md:184` (line 184 byte-for-byte unchanged).
4. **go-live inbound pointer (sign-off 4):** replaced by the direct `project-plan.md` edits. No entry added to `go-live/spec.md`.
5. **follow-up.md (sign-off 5):** written with the modifications (G-3 without the marketing sentence and with Tier A recorded as in go-live's plan; G-2 and P-2 note the kit svgPath fix in gl-4-5; P-6 removed; the browser spot-check waiver in Process Notes; date 2026-10-13).
6. **Browser spot-check (sign-off 6):** waived here (option b); moved into `pds-998-review`'s scope (`tasks/pds-998-1.md` § pds-998-review step 3) and recorded as a waiver in follow-up.md Process Notes.
7. **Unrun gates (sign-off 7):** none from the review. Every gate this step owed was run (below).

### go-live plan edits (`.context/praxis/specs/go-live/project-plan.md`)

go-live has no task folders yet (`tasks/` holds only `index.yaml`), so the plan edits are sufficient; no prompt needed the same addition.

1. **gl-5-2** `release-free.md` shared section: new "Tier A step" bullet (re-derive pro-minus-free identifiers by pds-1-2's method at each release where Pro gained features; review new names into `TIER_A_IDENTIFIERS` in `scripts/check-package.mjs` before `npm run release:free`).
2. **gl-final**: the follow-up stub cites `.context/praxis/specs/plugin-directory-submission/follow-up.md` § Future wp.org-submission spec as its item list. Also added (so both tokens have a go-live-side owner now that the inbound pointer is not written): when the stub is written, flip this spec's session-033 future-submission token to `(closed: go-live gl-final)`, and flip the session-033 go-live token if no earlier go-live task did. These follow the tokens' own "close when" texts.
3. **gl-4-1**: the four Blade-framing lines added to its copy consumers (render-neutral rewording under the existing copy table and maker approval gate; `starter-kit.astro:70,99` may stay), and `MechanismGrid`, `MechanismSpine`, `ArticleReadingBody` added to its context files (`CompareMatrix` was already listed).
4. **gl-4-5**: new bullet, before the ZIP regeneration step, to replace the kit themes' relative `svgPath: icons/feature-icons.svg` at `starterkit-classic/blocks/{hero,feature-highlights}.yaml` (`:14`, `:34`) and `starterkit/resources/views/blocks/{hero,feature-highlights}.yaml` with a path that resolves on stock WordPress and on Bedrock, verified by a 200 sprite request; `useSvgSprite` is left alone (P-2). Files added to its context list. Note: the review cited the files as `hero.yaml`/`feature-highlights.yaml`; their real paths are under `blocks/` (classic) and `resources/views/blocks/` (Sage), which the plan now names.

## AVL row diffs

`git diff -- .context/praxis/specs/plugin-directory-submission/spec.md` shows exactly five hunks: `@@ -58` (A1), `@@ -60` (A3), `@@ -62` (A5), `@@ -64` (A7), and `@@ -184,0 +185` (the appended ownership bullet). No status cell holds the bare word `Pending` (`rg -n '\| Pending \|' spec.md` → no match). A7's backticked ``COORDINATION-NOTE [pds-5-2 → pds-6-3]`` citation is byte-for-byte; only the prose around it changed. A1's `Validated When` and `Validation Method` and A7's `dist/assets/main-DkLBzE7M.js` evidence are unchanged, per appendix C. Changed rows as they now read:

```
| A1 | Writing config/templates into the active theme via `WP_Filesystem` (explicit action, read-only degradation) is directory-acceptable (ACF acf-json precedent) | Assumed (medium confidence) | Confirmed (code-side); closed-with-deferral (wp.org human review → follow-up.md) | Phase 2 (pds-2-5), 2026-10-05 | Code-side: every theme write goes through `WP_Filesystem` only (`StarterInstaller`, pds-2-3); the write runs only from the explicit, nonce- and capability-checked `admin_post_sek_install_starter` action after a confirmation screen that itemises every change; read-only theme dir (agent-browser matrix step 6, `chmod a-w`) and block themes (step 7, `twentytwentyfive`) degrade to the create-config form with no Confirm; removal fully reverses (step 5: container `ls` shows stock theme dir, 0 starter-marked pages/attachments; teardown DB counts identical to baseline). Plugin Check Pass S: 4 findings, all baseline (B004/B005/B043/B044), none from the changed files. | Directory acceptability is confirmed on the code side; the wp.org human review is the remaining dimension and is not overclaimed here. It was originally pds-6-3's; after the Phase 6 supersession (2026-10-13) it is carried by the future wp.org-submission spec through follow-up.md. |
```

```
| A3 | A guarded `page.php` find/replace edit passes human review as user-initiated + reversible | Assumed (low confidence) | Refined (PHPUnit only); closed-with-deferral (live and wp.org human review → follow-up.md) | Phase 2 (pds-2-3, pds-2-5), PHPUnit only; the live and human-review dimensions were pds-6-3's and, after the Phase 6 supersession, are carried by the future wp.org-submission spec (follow-up.md) | PHPUnit (pds-2-3: guarded token-level detection, backup, hash-checked restore; pds-2-5: handler edits page.php only when the box is ticked and restores it on removal). No live-browser or human-review evidence exists in this spec. The A3 decision point is carried in go-live gl-5-2's release-wporg-svn.md. | Not validated beyond PHPUnit, and not overclaimed. The browser matrix could not exercise the edit because twentytwentyone's page.php renders through template-parts/, so the confirmation screen correctly did not offer it (evaluator step 2, pagePhpEditOffered: false). The wp.org human review decides it; if the reviewer rejects the edit, the offer is removed from StarterInstaller::plan() and the plugin ships template-only with no other rework. |
```

```
| A5 | Marketing + docs sites are live before submission, so `SEK_DOCS_BASE_URL` resolves | Assumed (medium confidence) | Unvalidated in this spec; closed-with-deferral (sites live → go-live gl-1-2 / gl-7-3; submission-time precondition → follow-up.md) | Not validated in this spec. The domain swap is go-live gl-1-2 and the live docs-link check is go-live gl-7-3 (both absorbed from the superseded pds-6-1); the precondition at submission time is carried by the future wp.org-submission spec. | Live curl of every DocsLinks path and readme link (go-live gl-7-3); the pre-submission checklist (pcp-report.md § 9) at submission (future wp.org-submission spec, follow-up.md). | No evidence in this spec. pds-5-2 confirmed, and pds-review-full re-confirmed at HEAD, that the artifact's only placeholder URL is SEK_DOCS_BASE_URL (section-editor-kit.php:31, the single placeholder-urls hit); the Plugin URI and readme links move with the same swap in go-live gl-1-2. |
```

```
| A7 | Un-minified source-in-plugin satisfies guideline #4 with no external repo required | Assumed (high confidence) | Confirmed (code-side); closed-with-deferral (wp.org human review → follow-up.md) | Code-side dimension confirmed in Phase 5 (pds-5-2), 2026-10-07; the wp.org human-review dimension is closed-with-deferral to the future wp.org-submission spec (follow-up.md) | Shipped artifact inspection: `vite.config.ts:83` has `minify: false`; `dist/assets/main-DkLBzE7M.js` is 728,993 characters over 20,524 lines (about 35 characters per line) with readable identifiers; the few 1-2 character function names are third-party code shipped pre-minified by its publishers (sonner, cmdk) or genuine names (`is`, `cn`); no `.map` file ships and `check:package` `no-source-maps` passes. The human-review dimension is deferred to the future wp.org-submission spec (follow-up.md). | The artifact ships human-readable, un-minified JavaScript, so guideline #4 is met on the code side with no external source repository. Whether the wp.org reviewer accepts it is the human-review dimension, originally routed to pds-6-3 by `COORDINATION-NOTE [pds-5-2 → pds-6-3]`; after the Phase 6 supersession it is carried by the future wp.org-submission spec through follow-up.md; not overclaimed here. |
```









Appended after `spec.md:184`:

```
  - **Ownership after closure (pds-review-full):** go-live gl-4-5 performs the swap, retargeted to the GitHub release, and closes marketing-site's copy (`.context/praxis/specs/go-live/project-plan.md`, gl-4-5); this spec's own copies of the note are merged into the session-033 go-live closure token.
```

## Note flips

Every copy was found per note (tag + body keyword, appendix D; `[ms-6-2]` by bare id), flipped by a script that changes only the state token, and verified: the 97 changed lines are byte-identical to the originals once the new state token is mapped back to `(open):` (`git diff -U0` +/- comparison), and each note's copy list equals appendix D's list exactly. Copy cross-check: no copy the table missed. The only other `ms-6-2` mentions in `progress/` are prose (`session-005.md:95` "(inbound note from another spec, ref: [ms-6-2])", sweep narratives in sessions 013, 015, 025, 027), none carrying the marker.

Before state for every row: `COORDINATION-NOTE (open):`. After state: as shown. Locations are `progress/session-NNN.md:line`.

| Row | Note (tag, keyword) | Copies | Locations | Flip |
|---|---|---|---|---|
| 1 | `[pds-4-2 → pds-6-1]` (docs-site and marketing-site links) | 6 | session-020:61, session-023:94, session-025:75, session-027:82, session-029:78, session-032:107 | open → `(closed: merged into the session-033 closure token)` |
| 2 | `[pds-4-2 → pds-6-2]` (Contributors) | 6 | session-020:63, session-023:95, session-025:76, session-027:83, session-029:79, session-032:108 | open → `(closed: merged into the session-033 closure token)` |
| 3 | `[pds-3-2 → pds-6-1]` (placeholder-urls) | 7 | session-017:108, session-018:93, session-023:97, session-025:78, session-027:85, session-029:81, session-032:109 | open → `(closed: merged into the session-033 closure token)` |
| 4 | `[pds-2-2 → pds-6-4]` (ZIP integrity) | 8 | session-009:78, session-015:116, session-018:97, session-023:99, session-025:80, session-027:87, session-029:83, session-032:110 | open → `(closed: merged into the session-033 closure token)` |
| 5 | `[pds-2-2 → pds-6-2]` (prefix inventory) | 8 | session-009:80, session-015:117, session-018:98, session-023:100, session-025:81, session-027:88, session-029:84, session-032:111 | open → `(closed: merged into the session-033 closure token)` |
| 6 | `[pds-2-5 → pds-6-3]` (page.php) | 8 | session-012:73, session-015:118, session-018:99, session-023:101, session-025:82, session-027:89, session-029:85, session-032:112 | open → `(closed: merged into the session-033 closure token)` |
| 7 | `ms-6-2` (README) | 8 | session-007:84, session-015:125, session-018:100, session-023:102, session-025:83, session-027:90, session-029:86, session-032:113 | open → `(closed: merged into the session-033 closure token)` |
| 8 | `[pds-1-review → pds-6-2]` (rationale) | 9 | session-005:99, session-007:85, session-015:126, session-018:101, session-023:103, session-025:84, session-027:91, session-029:87, session-032:114 | open → `(closed: merged into the session-033 closure token)` |
| 9 | `[pds-3-review → pds-6-1]` (release:free) | 6 | session-018:103, session-023:105, session-025:86, session-027:93, session-029:89, session-032:115 | open → `(closed: merged into the session-033 closure token)` |
| 10 | `[pds-3-review → pds-6-2]` (pro-minus-free) | 6 | session-018:104, session-023:106, session-025:87, session-027:94, session-029:90, session-032:116 | open → `(closed: merged into the session-033 closure token)` |
| 11 | `[pds-5-2 → pds-6-3]` (A7) | 2 | session-031:113, session-032:117 | open → `(closed: merged into the session-033 closure token)` |
| 12 | `[pds-4.5-2 → pds-review-full]` (sub-object) | 4 | session-026:71, session-027:80, session-029:76, session-032:118 | open → `(closed: merged into the session-033 closure token)` |
| 13 | `[pds-4.5-2 → pds-review-full]` (form handle) | 4 | session-026:73, session-027:81, session-029:77, session-032:119 | open → `(closed: pds-review-full)` |
| 14 | `[pds-4-review → pds-review-full]` (svgPath) | 5 | session-023:108, session-025:88, session-027:95, session-029:91, session-032:120 | open → `(closed: merged into the session-033 closure token)` |
| 15 | `[pds-4.5-3 → pds-review-full]` (Multiple switch) | 3 | session-028:132, session-029:93, session-032:121 | open → `(closed: merged into the session-033 closure token)` |
| 16 | `[pds-4.5-3 → pds-review-full]` (content-editor behaviour) | 3 | session-028:133, session-029:94, session-032:122 | open → `(closed: pds-review-full)` |
| 17 | `[pds-5-2 → pds-review-full]` (English labels) | 2 | session-031:114, session-032:123 | open → `(closed: merged into the session-033 closure token)` |
| 18 | `[pds-5-2 → pds-review-full]` (file-mod) | 2 | session-031:115, session-032:124 | open → `(closed: merged into the session-033 closure token)` |

Totals: 90 merged into the session-033 closure token, 7 closed by pds-review-full; 97 in all. `spec.md:184` (marketing-site's live copy citation) untouched. `marketing-site/progress/session-028.md` untouched.

## New register tokens for documentation

### Tokens

COORDINATION-NOTE (open): [pds-4-2, pds-3-2, pds-3-review, pds-2-2, pds-1-review, ms-6-2, pds-4-review, pds-review-full → go-live] Phase 6 items absorbed by go-live (plugin-directory-submission spec.md § Supersession of Phase 6; go-live D1), plus two closure additions: (1) gl-1-2: readme.txt docs and marketing links at the six anchors the pds-4-2 note lists, the SEK_DOCS_BASE_URL and Plugin URI swap so check:package's placeholder-urls passes with no flag, and a root release:free script (package:free then check:package, no flag); (2) gl-4-5: the kit README wp.org-placeholder swap (retargeted to the GitHub release) and the kit ZIP regeneration, whose unzip check confirms starterkit/app/filters.php carries the sek/render_mode opt-in (this spec's [ms-6-2] copies are closed by this merge; gl-4-5 closes marketing-site's own copy); (3) gl-5-2: release-wporg-svn.md carries the sek_ prefix-rationale table with all four theme-facing functions including sek_render_sections(), and release-free.md's shared section carries the Tier A step, re-deriving pro-minus-free identifiers by pds-1-2's method at each release where Pro gained features and reviewing new names into TIER_A_IDENTIFIERS in scripts/check-package.mjs (now in go-live's plan, added to gl-5-2 by pds-review-full review-fix); (4) gl-4-1: reword the marketing-site "YAML file plus a Blade template" framing at MechanismGrid.astro:37, MechanismSpine.astro:60, ArticleReadingBody.astro:38 and CompareMatrix.astro:89 under its copy approval gate (pds-review-full L5); (5) gl-4-5: replace the kit themes' relative svgPath (icons/feature-icons.svg) in starterkit-classic and starterkit hero.yaml:14 and feature-highlights.yaml:34 with a working path before the kit ZIP is regenerated, so the first public kit does not ship a 404ing icon. Close when all five have landed: the go-live task that lands the last of them, or gl-final, flips this token to (closed: go-live <task id>); see follow-up.md.
COORDINATION-NOTE (open): [pds-4-2, pds-2-5, pds-5-2 → future wp.org-submission spec] Phase 6 submission items with no go-live task (plugin-directory-submission spec.md § Supersession of Phase 6): (1) readme.txt Contributors: tomhopkins is unconfirmed until the wp.org account exists; confirm or correct it before the ZIP upload and re-package; (2) A3: the guarded page.php edit has PHPUnit evidence only; the wp.org human review decides it, and on rejection the offer is removed from StarterInstaller::plan() (template-only, no other rework; decision point in go-live gl-5-2's release-wporg-svn.md); (3) A7: whether the reviewer accepts the un-minified dist/ JavaScript (minify: false, no source maps) as guideline #4 human-readable code; plus the runbook and review loop, A5's sites-live precondition and Tested up to at submission, listed in follow-up.md. Close when the future wp.org-submission spec is created (its create-spec flips this token to (closed: <spec name>)) or when go-live gl-final writes that spec's follow-up stub and the stub references plugin-directory-submission/follow-up.md (gl-final flips it to (closed: go-live gl-final)); see follow-up.md.
COORDINATION-NOTE (open): [pds-4.5-2, pds-4-review, pds-4.5-3, pds-5-2 → product backlog (follow-up.md)] Product decisions deferred at closure, each a follow-up.md item: (1) the config editor drops unknown keys inside a field's options map and validation rules (showWhen and adornment are additionalProperties: false in the schema), stated in config-editor.mdx; (2) a relative svgPath such as icons/feature-icons.svg is fetched relative to wp-admin and 404s; the starter-kit themes' hero and feature-highlights YAML use it and ship in go-live's kit ZIP; (3) the children form's Multiple switch shows off for a field stored with multiple: true (display only); (4) the config editor's field labels and descriptions in includes/AdminPages.php renderEditorPage() are bare English literals; (5) wp_is_file_mod_allowed() gates the starter install and the manual setup form but not ConfigFileManager writes or StarterInstaller::uninstall(). Close when a spec takes any item up: its create-spec flips this token to (closed: <spec name>) and the untaken items stay listed in follow-up.md; see follow-up.md.
COORDINATION-NOTE (open): [pds-review-full → pds-998-1] H1 closure fix (tasks/pds-998-1.md): Tailwind v4's automatic source detection makes the shipped free and premium admin CSS, and so the free ZIP sha256, depend on .context/ praxis prose and the .ignore-re-included docs-site and marketing-site repos (a go-live plan edit added .focus\:not-sr-only:focus to the shipped CSS); restrict src/index.css to an explicit source set, add vite-plugins and any other real build input to package:free's SOURCE_STATUS_PATHS, diff the old and new selector sets against src/, both plugins' PHP and starter/, and prove the sha is stable across a throwaway .context edit; pds-998-review re-runs the closure re-proof gate set and the browser spot-check moved from pds-review-full. Close when the fix lands: pds-998-1's documentation step flips this token to (closed: pds-998-1).

### Expected post-fix sweep

Expected result of `rg -n 'COORDINATION-NOTE \(open' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md` after documentation emits the tokens:

1. `spec.md:184`: citation of marketing-site's live copy (not this spec's token). The appended ownership bullet at `:185` does not contain the marker.
2. `progress/session-011.md:74`: prose mention (not a token).
3. `progress/session-015.md:20`: prose mention (not a token).
4. `progress/session-033.md:<n>`: the go-live closure token, to be emitted by documentation.
5. `progress/session-033.md:<n>`: the future wp.org-submission spec closure token, to be emitted by documentation.
6. `progress/session-033.md:<n>`: the product backlog closure token, to be emitted by documentation.
7. `progress/session-033.md:<n>`: the `pds-998-1` closure token, to be emitted by documentation (pds-998-1's documentation step later flips it to `(closed: pds-998-1)`).

Verified now (before documentation): the sweep returns exactly lines 1-3. No `(open)` copy of the 18 notes remains, at line start or list-embedded (`session-005.md:99`, `session-007.md:84-85` flipped). Session-033's own prose must not quote the marker with `(open` beyond the four tokens.

The pds-998-1 token omits "; see follow-up.md" because H1 is fixed in this spec, not deferred; follow-up.md mentions it only as a Process Note.

## Created closure-fix tasks (Task Creation Path, H1)

- **`pds-998-1`** — "Fix: restrict Tailwind's sources so the shipped admin CSS depends only on release inputs (and widen package:free's release-input snapshot)". Phase 998, opus, 4hr, depends on `pds-review-full`, advisory template `generator/node-build-script.md`, validations `[type-check, lint, test, build:free, build:premium, php-test, package-free, check-package, plugin-check, browser]`. Context file: `tasks/pds-998-1.md` (the defect and evidence, required outcome: explicit `source(none)`/`@source` allow-list replacing the `@source not` lines, `vite-plugins` and any other real input added to `SOURCE_STATUS_PATHS`, a selector-set diff against `src/`, both plugins' `includes/`, `starter/` and `configs/`, sha stability across throwaway `.context` and `docs-site` edits using freshly invented strings, a cheap Vitest lock; gate list; register instruction). Not a data-loss defect, so no probe domain is needed.
- **`pds-998-review`** — Phase 998 review, opus, depends on `pds-998-1`, `review/phase-review.md`. Its scope is written in `tasks/pds-998-1.md` § pds-998-review: it **must re-run the closure re-proof gate set from `tasks/pds-review-full/review/prompt.md` § Closure re-proof at HEAD (appendix G), steps 1-12, in the same order and strictly sequentially**, because `pds-final` closes the spec on its green; re-baseline the ZIP sha256; run the browser spot-check moved here at sign-off 6; and confirm the pds-998-1 token is closed.
- **`tasks/index.yaml`**: `meta.phases` gained `{phase: 998, title: "Closure fix"}` (before 999); `meta.total_tasks` 39 → 41; a `meta.notes` entry for phase 998; both tasks appended under a Phase 998 block with a provenance comment; `pds-final.dependencies` is now `[pds-review-full, pds-998-review]`.
- **Register:** the fourth closure token names `pds-998-1`; the task context states that **pds-998-1's documentation step flips it to `(closed: pds-998-1)`** when the fix lands.
- **Routing:** `next_task` should point at **`pds-998-1`** (the first new task) when documentation closes this task; `current_phase` and `next_task` were not edited here. Task folders (`tasks/pds-998-1/`, `tasks/pds-998-review/`) are not created by this step; the precedent (pds-4.5-*, pds-2.5-1) is that create-next-tasks authors them from the context file.

## Lesson Changes Applied (Decision 2, all approved)

1. **New** `lessons/build-input-set-is-what-the-toolchain-reads.md` (platform, weight 4), then appended to `lessons/index.yaml`; `total_lessons` 95 → 96 (index now holds 96 entries).
2. **Supersession facet** added to `enumerate-then-reconcile-for-completeness-contracts` (detail file section + index summary), as a facet, not a new id.
3. **Review-observation facet** added to the same lesson (detail + summary).
4. `lossless-transform-boundaries-pass-unknown-keys-through` weight **3 → 4** (index; detail file gains a dated weight note).
5. `spec-trajectory-decisions-in-spec-durable-records` weight **3 → 4** (+1), cross-referencing the supersession facet (index summary + detail file).

## Template Catalogue Changes Applied (Decision 3, all seven)

Applied by a delegated sub-step under this review-fix (edits confined to `.context/praxis/templates/` and `.frameworks/praxis/`):

1. **Rec 1** — `create-next-tasks/SKILL.md`: R1 live-tree fact-check table; findings carry H/M/L ids; each round saved to `handoffs/task-creation-review-<n>.md`; R2 stop rule (no High/Medium → recommend APPROVE, Lows become generator notes unless the human names them); R3 delta re-review (RESOLVED/UNRESOLVED/REGRESSED, changed hunks only). `phase-review.md` and `full-spec-review.md` read the round files.
2. **Rec 2** — new `templates/shared/shell-hazards.md` (separator, word-splitting, coloured `ls`, `rg` vs container `grep`, `make` exit codes, `curl -g`, pathspec `:!` ordering); reference line at the top of the nine named templates; per-template copies removed from `general.md`, `evaluator/prompt.md`, `phase-review.md`, `documentation/standard.md` (template-specific guidance kept); new "Shared Include" category in `composition-diagram.md`.
3. **Rec 3** — `php-evaluator.md`: all 13 `docker exec sek_premium_php_cli` uses → `docker compose -f docker/<site>-site/docker-compose.yml exec -T php-cli …`.
4. **Rec 4** — `node-build-script.md` § "Enumerate the Build's Real Input Set" (+ acceptance/evaluator items); `phase-review.md` "Build reproducibility" rule (an unexplained hash change with an empty source diff is a finding to root-cause).
5. **Rec 5** — `full-spec-review.md` §5c superseded-owner sweep (also checks the phases-table Status column); `documentation/standard.md` Step 3d and `deviation.md` Step 3b re-address-on-supersession rule; `manage-tasks/SKILL.md` § Mark Task as Superseded; `create-tasks/SKILL.md` and create-next-tasks: `*-final` sets every phases-table Status cell.
6. **Rec 6** — `phase-review.md` (and, for the identical contradiction, `full-spec-review.md` and `content-phase-review.md`): all numbered findings fixed by default, APPROVE = empty list, data-loss calibration (High/Critical), Lows separated from note-only Observations; `human-decision.md` Decision 1 default = fix the numbered list with explicit opt-outs.
7. **Rec 7** — documentation selection made runtime (`standard.md` switches to `deviation.md` when the generator handoff lists deviations; manifests always name `standard.md`); new `templates/base/human-gate-pipeline.yaml` (generator → evaluator → `type: human` gate → documentation), wired into `manifest-schema.md`, `task-folder-schema.md`, create-next-tasks and the diagram's Pipeline Types; one evaluator-selection rule (by validations) at `composition-diagram.md` and in review-fix's Template Selection.

`composition-diagram.md` verification checklist: every H3 points to an existing file, every H3 is in the Template Reference list, every reference entry exists, both new files are catalogued. Pre-existing uncatalogued templates (`evaluator/content-copy-audit.md`, `generator/coding/catalogue-entry.md`, `generator/content-copy-with-path-rewrites.md`, `generator/playwright-spec-with-mu-plugin.md`, `generator/refactor-discipline.md`, `handoff/task-creation-result.md`, and `base/co-authoring-pipeline.yaml` missing from the reference list) were left as found, out of scope. The Customisation Frequency "incorporate" candidates were not applied (not approved, HD:83).

## Validation

Product files changed (M4 readme + docs-site, L2 PHP + test), so this step ran the gate set itself, strictly sequentially, each exit code read from `$?` with logs in the session scratchpad. Docker stack: `make up SITE=free && make up SITE=premium` rc 0; `make isAccessible` free rc 0 (HTTP 200), premium rc 0 (HTTP 200).

| # | Gate | Exit | Key output |
|---|---|---|---|
| 1 | `make test` | 0 | free `Tests: 853, Assertions: 8258, Skipped: 1` (849 + the 4 new data-provider cases; the skip is the known pre-existing WPSEO_VERSION one); premium `OK (317 tests, 1659 assertions)` |
| 2 | `make check-pot` | 0 | both `.pot` up to date (no string added) |
| 3 | `docs-build` | 0 | 34 page(s) built |
| 4 | `docs-test` | 0 | 3 files, 101 tests passed |
| 5 | `docs-type-check` | 0 | 0 errors, 0 warnings, 0 hints |
| 6 | `docs-check-field-reference` | 0 | up to date (43 fragment(s)) |
| 7 | `npm run type-check` | 0 | — |
| 8 | `npm run lint` | 0 | — |
| 9 | `npm run test -- --run` | 0 | 137 files, 2272/2272 |
| 10 | `npm run package:free` | 0 | 411 files, 474 entries, `Version: 1.2.0`, sha256 **`1a669ee5bf4477cde0525d1fb1fee01875fe0562828ee490747c603967750067`** (expected move from `8b92dce8…`: the readme edit; uncommitted-source WARNING expected). Re-baselined by pds-998-review. |
| 11 | `npm run check:package -- --allow-placeholder-urls` | 0 | every rule PASS incl. `source-parity` and `freshness`; BYPASSED list exactly `section-editor-kit.php:31` |
| 12 | `make plugin-check` | 0 | Pass A / A_repo 0 items (so `plugin_readme` clean on the edited readme); V 559, K 3; `gate: plugin_repo_errors=0 sek_core_plugin_repo_errors=0 sek_core_stub_plugin_repo_errors=0`; third-party 490/490; `SMOKE DONE`; `[plugin-check] exit=0 PASS: zero plugin_repo errors on the artifact, clean activation and smoke, teardown complete` |
| 12b | Teardown files (free php-cli container) | 0 | `pcp-wp=1 stub=1 tmp=0` |
| 12c | Teardown DB (free mysql container) | 0 | no `wordpress_pcp` row, no `pcp_harness` row, `COUNT(*)` 5 |
| 13 | `npm run build:free` / `npm run build:premium` | 0 / 0 | `main-DpzGzcKO.js` / `main-DdgWE3QP.js` (unchanged names) |
| 14 | `npx playwright test --project=spot-check-free --output=test-results/pds-review-full-fix/free` | 0 | 25 passed, 2 skipped |
| 15 | then `--project=spot-check-premium --output=test-results/pds-review-full-fix/premium` | 0 | 33 passed; `test-results/pds-review-full-fix` removed |
| 16 | Post-gate state | — | `git status --porcelain -- site/web/app/themes/` empty; active free: `starterkit-classic` + contact-form-7, plugin-check, section-editor-kit; premium: `starterkit` + section-editor-kit, section-editor-kit-pro (unchanged); `docs-site` shows only the three intended `.mdx` edits |

No red gate. The Playwright spot-checks ran although the L2 change is a POST handler, not a rendered screen, because the H1 mechanism means any `.context` edit can change the shipped admin CSS. No rendered admin surface was changed by this step's source edits; the admin browser evidence (agent-browser) still predates the pds-5-2 change and is owed by pds-998-review (sign-off 6).

## Per-repository changed-files list

### Monorepo

Product (outside `.context/`):
- `site/web/app/plugins/section-editor-kit/includes/ConfigFormHandler.php` (L2)
- `site/web/app/plugins/section-editor-kit/tests/ConfigFormHandlerTest.php` (L2)
- `site/web/app/plugins/section-editor-kit/readme.txt` (M4)
- `.frameworks/praxis/routes/create-next-tasks/SKILL.md`, `.frameworks/praxis/routes/create-tasks/SKILL.md`, `.frameworks/praxis/routes/manage-tasks/SKILL.md`, `.frameworks/praxis/references/manifest-schema.md`, `.frameworks/praxis/references/task-folder-schema.md` (template recs)

This spec (`.context/praxis/specs/plugin-directory-submission/`):
- `spec.md` (AVL A1/A3/A5/A7; ownership bullet after :184)
- `project-plan.md` (L1 banner)
- `pcp-report.md` (L4 closure note)
- `follow-up.md` (new)
- `tasks/index.yaml` (phase 998, two tasks, `total_tasks`, `pds-final` deps, meta note, L3 ledger)
- `tasks/pds-998-1.md` (new)
- `progress/session-005.md`, `-007`, `-009`, `-012`, `-015`, `-017`, `-018`, `-020`, `-023`, `-025`, `-026`, `-027`, `-028`, `-029`, `-031`, `-032` (state-token flips only)
- `tasks/pds-review-full/handoffs/review-fix-result-1.md`, `tasks/pds-review-full/handoffs/process-reflection-review-fix.md` (new; this step's outputs)
- Already untracked before this step (written by earlier steps, commit with this task): `reviews/full-spec-review.md`, `tasks/pds-review-full/handoffs/{review-result-1,human-decision-result-1,process-reflection-review}.md`, and the modified `tasks/pds-review-full/handoffs/index.yaml`.

Other `.context` paths:
- `.context/praxis/specs/go-live/project-plan.md` (gl-5-2, gl-final, gl-4-1, gl-4-5)
- `.context/praxis/lessons/index.yaml`, `lessons/build-input-set-is-what-the-toolchain-reads.md` (new), `lessons/enumerate-then-reconcile-for-completeness-contracts.md`, `lessons/lossless-transform-boundaries-pass-unknown-keys-through.md`, `lessons/spec-trajectory-decisions-in-spec-durable-records.md`
- `.context/praxis/templates/shared/shell-hazards.md` (new), `templates/base/human-gate-pipeline.yaml` (new), `templates/composition-diagram.md`, `templates/documentation/{standard,deviation,review}.md`, `templates/evaluator/{prompt,php-evaluator}.md`, `templates/generator/{general,node-build-script,canonical-file-rework-against-predecessor}.md`, `templates/review/{phase-review,full-spec-review,content-phase-review,human-decision,review-fix}.md`

Not touched: `active.yaml`, `completed.yaml`, `progress/index.yaml`, any `tasks/*/handoffs/*.md` other than this step's new files, `go-live/spec.md`, `marketing-site/` (register or repo).

### docs-site (nested repo)

- `src/content/docs/getting-started/demo-sections.mdx` (M4)
- `src/content/docs/defining-sections/config-editor.mdx` (M4)
- `src/content/docs/defining-sections/sek-yml.mdx` (M4)

## Deferred Findings

None beyond the human-decided routings above (H1 → pds-998-1; product-backlog and future-submission items → follow-up.md and their closure tokens; L5 → go-live gl-4-1).

## Re-review recommendation

A re-review **is recommended, and is already scheduled**: product source changed (L2 PHP, readme, docs) and a closure-fix task was created. `pds-998-review` re-runs the whole appendix G gate set after pds-998-1, which also covers this step's product edits, so no separate re-review of pds-review-full is needed. Every gate this step owed ran green above.
