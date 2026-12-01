# Generator Result — skt-6.5-6

## What was implemented

Swept every non-section comment surface in both starter-kit themes (the classic PHP render loop,
both themes' `helpers.php`, the Blade `sek-section.blade.php` partial, the Blade `app.blade.php`
envelope, and the classic theme's `functions.php`/`header.php`/`footer.php`/`page.php`) for
build/decision narration, rewriting each into the end-user teaching voice per
`.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`'s
keep-vs-cut razor. The HEAVY file (`fieldwork-classic/inc/render.php`) got a full docblock rewrite;
the seven MILD files got targeted line/paragraph cuts inside otherwise-fine comments. Every CLEAN
surface named in the map, plus a handful of additional non-section files the map didn't enumerate
(Sage scaffold boilerplate), was verified clean by grep and left untouched.

The razor applied throughout: keep the fact a copying developer needs (which helper does what, the
`$sekAttr` contract, the `__global_wrapper__` handling, the allow-gate, the `</body>` literal
anchor, the render-mode registration, the closure-scope include contract), rephrased without
citing *how* the fact was established; cut task-ids, contract-doc paths (`phase-3-preview-contract.md`
§N), assumption-letter notes (`spec A5`, `assumption A4`, `A8 note`), lesson-id/weight citations,
cross-template/cross-theme precedent citations ("Mirrors the Blade content-page.blade.php
condition", "matches hero.blade.php's primaryCta precedent"), the classic-twin parity paragraphs,
and "see this/that task's handoff" cross-references.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/inc/render.php` — HEAVY
  rewrite. Cut: the `generator/phase-3-preview-contract.md` + `skt-6-1/generator/prompt.md` paths,
  the `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) lesson-id/weight
  citation, "see this task's handoff for the explicit cross-check". Kept, rephrased as a bulleted
  teaching list: the `data-sek-sections` wrapper contract, the `__global_wrapper__` resolution +
  recursion, the allow-gate (`isAllowedPath()` + `resolveTemplateFile()`), the closure-scoped
  `$data`+`$sekAttr`-only include contract, the passed-vs-computed `$sekAttr` precedence, the
  preview-error fallback, and the "recurses by walking `$sections`, does not enumerate fixed
  locations, does not descend into a section's own nested sections/children/tabs" contract. Also cut
  two inline citations inside the function bodies: `phase-3-preview-contract.md §2, spec Data
  Models` (in `fieldwork_render_section`'s `$sekAttr` comment) and
  `SectionRenderService::includeClassicTemplate()`'s closure contract exactly (phase-3-preview-contract.md
  §2)` (in `fieldwork_include_block`'s docblock) — both kept their underlying facts, just without the
  build citation. Docblock delimiters (`/** ... */`, `// ...`) verified intact; no code/logic lines
  touched (confirmed via `git diff` — every changed line is inside a comment).

- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/inc/helpers.php` — MILD.
  Cut the "Plain-PHP port of the Blade `fieldwork` theme's app/helpers.php, with behavioural parity"
  file-header paragraph and its "Mirrored here for parity" closing line; cut `skt-4-2` and the
  "see skt-5-1's icon-name reconciliation note ... which applies equally here" clause from `icon()`'s
  docblock; cut the "Byte-for-byte behavioural mirror of the Blade `fieldwork` theme's
  sek_static_map()" clause and the `spec Requirement + A4` citation from `sek_static_map()`'s
  docblock. Kept every helper's own description of what it does and how to call it, standing on its
  own rather than by reference to its Blade twin.

- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/app/helpers.php` — MILD. Cut
  `skt-4-2` and "see skt-5-1 handoff's icon-name reconciliation note" from `icon()`'s docblock; cut
  the "design choice among the acceptable options the spec names (static tile image URL / inline
  styled card / key-free OSM embed)" paragraph and the `spec Requirement + assumption A4` citation
  and "skt-5-6 (find-us) is the consumer; this task only builds the helper" from `sek_static_map()`'s
  docblock. Kept the "no Google Maps JS / no API key / no network call, reproducible for
  screenshots/CI" fact and the icon-helper reuse fact.

- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/partials/sek-section.blade.php`
  — MILD. Cut `spec Data Models` and `spec A5` from the `$sekAttr` inline comment; kept the contract
  itself (default-vs-passed precedence, the `__global_wrapper__` recursion's reliance on it).

- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/layouts/app.blade.php`
  — MILD. Cut "Discovered missing during skt-5-2 (see tokens.css)" from the fonts comment; kept the
  fact that the theme loads Bitter+Manrope theme-wide via this `<head>`.

- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/functions.php` — MILD.
  Cut `phase-3-preview-contract.md §1` from the render-mode-flip docblock and the
  "mirroring the `sek/theme_directory` precedent the plugin's own bootstrap sets" cross-reference;
  kept the render-mode-filter mechanics and the "without this line, preview cannot render this
  theme" consequence. Also found and cut a second archaeology reference the map's MILD entry did not
  name: `spec A5` in the asset-enqueue docblock ("Enqueue the shipped, pre-compiled CSS/JS (spec A5
  — build-optional: ...)"); kept the build-optional fact (shipped CSS/JS is sufficient without a
  rebuild) without the spec citation.

- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/header.php` — MILD. Cut
  `phase-3-preview-contract.md §3` from the envelope-split docblock; kept the "full-page preview
  buffer captures combined get_header()/get_footer() output" teaching note (the class-name
  reference to the plugin's preview controller was dropped along with the citation — the "full-page
  preview buffer" framing carries the same teaching value without naming a specific class). Also cut
  a second reference the map's MILD entry didn't call out explicitly: the fonts comment's "Mirrors
  the Blade `fieldwork` theme's layouts/app.blade.php `<head>` exactly (see that file's comment for
  the skt-5-2 discovery note)" cross-template precedent citation; kept the Bitter+Manrope
  theme-wide-loading fact.

- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/footer.php` — MILD,
  LOAD-BEARING. Cut `phase-3-preview-contract.md §3` and the specific
  `PreviewController::injectDetectionWarnings()`/`injectPreviewScripts()` class/method names,
  rephrased as "the plugin's preview injectors anchor on `str_replace('</body>', ...)`". Kept the
  full load-bearing warning intact: the literal `</body>` string is required or both injectors
  silently no-op, and the instruction not to reformat the closing tag onto any templating shorthand.

- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/page.php` — MILD. Cut
  `PreviewController::renderClassicTemplate()` and `phase-3-preview-contract.md §3` from the
  file-header docblock; kept the template-hierarchy-resolution fact and the no-view-share /
  own-data-fetch teaching note. Also cut the inline "Mirrors the Blade content-page.blade.php
  condition (`!empty($sections) || isset($_sek_data)`)" cross-template precedent citation and the
  "see inc/render.php" cross-reference from the sections-render branch comment; kept the reason the
  branch exists (render the sections wrapper during preview even when empty, so the preview isn't
  swallowed by the `the_content()` fallback).

## CLEAN surfaces verified-clean-and-skipped

Grepped for the full archaeology-token set (`skt-N-N`, `phase-3-preview-contract.md`, `spec [A-Z]N`,
`assumption AN`/`AN note`, `iteration N`, `discovered live/missing`, `weight N)`, `see this/that
task`, `see/per sktN-N`, `handoff`, cross-template precedent phrasing) against every surface the map
listed CLEAN, plus every additional non-section PHP/Blade file in both theme trees the map did not
enumerate (standard Sage scaffold boilerplate from skt-5-1). All returned zero matches; none were
touched:

- `site/web/app/themes/fieldwork/.sek.yml`, `site/web/app/themes/fieldwork-classic/.sek.yml`
- Every `blocks/*.yaml` in `fieldwork-classic/blocks/` and `fieldwork/resources/views/blocks/`
  (13 files each) — see one **discrepancy** noted below
- `site/web/app/themes/fieldwork/resources/views/partials/sek-sections.blade.php`
- `site/web/app/themes/fieldwork/resources/views/partials/content-page.blade.php`
- `site/web/app/themes/fieldwork/functions.php`
- `site/web/app/themes/fieldwork-classic/index.php`
- `site/web/app/themes/fieldwork/resources/views/index.blade.php`,
  `site/web/app/themes/fieldwork/resources/views/page.blade.php`
- Additional files not in the map, verified clean: `fieldwork/app/filters.php`,
  `fieldwork/app/Providers/ThemeServiceProvider.php`, `fieldwork/app/setup.php`,
  `fieldwork/app/View/Composers/App.php`, `fieldwork/app/View/Composers/Post.php`,
  `fieldwork/index.php`, `fieldwork/resources/views/partials/content.blade.php`,
  `fieldwork/resources/views/partials/entry-meta.blade.php`,
  `fieldwork/resources/views/partials/page-header.blade.php`,
  `fieldwork/resources/views/sections/{footer,header,sidebar}.blade.php`.

**Discrepancy from the map (not fixed — out of scope by this task's own boundaries):** both
`callout.yaml` files (`fieldwork-classic/blocks/callout.yaml` line 6 and
`fieldwork/resources/views/blocks/callout.yaml` line 6) carry a top-level `description:` YAML **data**
field containing "Block 12 reworked per assumption A8 (global-section dropped, stays premium)". This
is genuinely stale build narration by the convention's own razor, but it lives in a YAML data value
(the editor-facing section-picker description), not a comment — and this task's boundaries explicitly
forbid YAML-data edits ("No code/logic/YAML-data edits"). The map's CLEAN classification for these
files is accurate for *comments* (there are none to sweep); the data-field narration is a distinct,
out-of-scope finding. Flagging per `discovery-first-scope-expansion-vs-phase-boundary-deferral` as a
named discrepancy rather than silently fixing (would violate the explicit boundary) or silently
ignoring (would let a real archaeology leak stand undocumented). Recommend a follow-up task or a
review-fix note to strip the `assumption A8`/`Block 12 reworked` clause from both `description:`
values, leaving "Full-bleed dark closing-CTA band -- an embedded cta heading/body, a newsletter
shortcode, and a primary link button."

## Deviations

1. **Two additional MILD hits inside already-listed files, not named by the map**: `functions.php`'s
   asset-enqueue docblock carried a second `spec A5` citation, and `header.php` carried a second
   cross-template precedent citation in its fonts comment (both documented in Files changed above).
   The map said "verify each entry against the live file before editing" — this is exactly that
   verification catching two sub-paragraph hits the recon pass missed within files it had otherwise
   correctly flagged. Fixed in scope, same razor.
2. **The callout.yaml `description:` data-field narration** (above) — discovered but explicitly left
   unfixed because fixing it would edit YAML data, which this task's Boundaries section forbids. Named
   as a discrepancy rather than silently absorbed, per `discovery-first-scope-expansion-vs-phase-boundary-deferral`.
3. **Live render verification was performed** (upgraded from an initial static-only pass). No
   WordPress Docker container for this project was running at task start (`docker ps -a` returned
   none matching `sek_free`/`sek_premium`), and no local `php` binary was available for `php -l`.
   Rather than stop at the static checks below, I brought both sites up (`make up SITE=free`,
   `make up SITE=premium`), confirmed reachability (`make isAccessible`), and drove a real render:
   - Static checks first: a full manual re-read of every edited file confirming docblock delimiters
     (`/** ... */`, `<?php /* ... */ ?>`, `{{-- ... --}}`, `@php ... @endphp`) remain balanced and no
     stray tokens were introduced; `git diff` filtered to isolate every changed line and confirm
     every one is comment-shaped — no executable-code line appears in the diff on either side.
   - Live checks: temporarily activated `fieldwork-classic` on the free site and hit
     `?page_id=5` — HTTP 200, correct `<title>`, `site-header`/`site-footer` markup present, literal
     `</body>` intact, zero `fatal error`/`parse error` matches (`/tmp/free-classic.html`). That page
     carries no `_sek_data`, so `render.php`'s section loop wasn't exercised there.
   - Activated `fieldwork-classic` on the premium site (whose page 5 *does* carry `_sek_data`) and
     hit `?page_id=5` — HTTP 200, `data-sek-sections` wrapper present, zero fatal/parse errors, and
     four `sek-preview-error` divs for `blocks.header-5`/`blocks.cta-1`/`blocks.feature-layout-3`/
     `sections.showcase` (`/tmp/premium-classic.html`). This is expected, not a regression: that
     page's demo section data was authored with Sage/Blade `templatePath` values that don't exist in
     `fieldwork-classic/blocks/`, so the allow-gate correctly rejects them and the preview-error
     fallback fires — exactly the code path `render.php`'s rewritten docblock documents. This is a
     stronger confirmation than a clean render would have been: it exercised the allow-gate,
     `resolveTemplateFile()` miss path, AND the fallback markup, all without a PHP error.
   - Activated `fieldwork` (Blade) on the premium site and hit the same page — HTTP 200, correct
     `<title>`, `data-sek-sections` wrapper present, zero fatal/parse errors
     (`/tmp/premium-blade.html`), confirming `sek-section.blade.php` and `app.blade.php` with their
     edited comments render cleanly too.
   - **Cleanup**: reactivated `sage` on both sites (their original active theme) and ran `make down`
     for both `free` and `premium`, confirmed via `docker ps -a` that no `sek_free_*`/`sek_premium_*`
     containers remain — the docker/theme-activation state is restored to exactly what it was before
     this task touched it.

## Coordination notes

None — this task only touches files no sibling skt-6.5-N task edits (those are all `blocks/*.blade.php`
/ `blocks/*.php` section templates); no cross-task file overlap.

## Lessons applied

- **`cross-source-schema-parity`** — applied directly: the two `helpers.php` files and the
  render-loop/`sek-section.blade.php` pair are the cross-theme mirror pair this sweep had to converge.
  Both `icon()` docblocks now read identically (same "renders `<svg>...<use>`" line, same
  degrade-gracefully paragraph) minus only the syntax dialect; both `sek_static_map()` docblocks now
  read identically (same "no Google Maps JS / no API key / no network call... reproducible for
  screenshots/CI" framing) instead of one describing itself and the other describing itself as "a
  byte-for-byte mirror of" the first. `render.php`'s rewritten docblock and `sek-section.blade.php`'s
  rewritten `$sekAttr` comment now state the same contract in the same words (adjusted for comment
  syntax), with neither asserting parity as a citation — the parity is achieved by convergent content,
  not by one file pointing at the other. This directly applies the convention's "The classic-twin
  parity-source paragraph... is a build fact; the classic comment stands on its own" rule and the
  task prompt's explicit "Do not reintroduce a 'port of the other theme' sentence to assert it."
- **`handoff-runtime-read`** — read the live convention doc, the live map, and the live target files
  at runtime rather than trusting only the map's line-number references (which the map itself warns
  may have shifted); this surfaced the two additional archaeology hits noted in Deviations #1.
- **`discovery-first-scope-expansion-vs-phase-boundary-deferral`** — applied to the callout.yaml
  discovery: rather than silently fixing (violates the YAML-data boundary) or silently dropping the
  finding, it is named explicitly as a discrepancy with a concrete recommended fix for a follow-up.
- **`test-failures-never-out-of-scope`** — not directly applicable (no test suite gates this
  documentation-only sweep); the analogous discipline was applied to the missing-browser-check gap
  (named explicitly in Deviations #3 rather than silently passed over).
