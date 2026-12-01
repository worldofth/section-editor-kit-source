# Generator Result — skt-8-1

## What was implemented

Renamed the two starter-kit themes and every mutually-consistent reference to them —
`fieldwork` → `starterkit` and `fieldwork-classic` → `starterkit-classic` — across theme
directories, theme headers, the Sage `composer.json`, PHP/Blade text-domain calls, the demo
importer's constants + fixture, the importer's PHPUnit tests, `site/.gitignore`, and
`package.json`'s `lint:config` script. This is a pure identifier rename: no rendering, importer
logic, or behaviour changed. Both PHPUnit suites (free + premium) and `npm run lint:config` were
run against the renamed trees and are green, confirming nothing broke.

The catalogue's ten items were completed, plus a small set of extensions the
inventory-independent sweep surfaced (see Deviations) — all within the same "code/config
identifiers that name the theme" surface the catalogue targets, none behavior-changing.

**Directory + file renames (`git mv`, history preserved):**
- `site/web/app/themes/fieldwork` → `site/web/app/themes/starterkit`
- `site/web/app/themes/fieldwork-classic` → `site/web/app/themes/starterkit-classic`
- `site/web/app/plugins/section-editor-kit/demo-content/fixtures/fieldwork-showcase.json` →
  `.../starterkit-showcase.json`

Precondition verified before the renames: `git ls-files 'site/web/app/themes/starterkit*'`
returned nothing and `ls site/web/app/themes/` showed no `starterkit`/`starterkit-classic`
directory — no orphan target existed, so `git mv` performed a clean rename (confirmed via
`git status --short` showing `R`/`RM` for every moved path, not a nested move).

**Catalogue items 2–9** (theme headers, composer name, text-domain calls, importer
constants/fixture, importer tests, `.gitignore`, `package.json`) — all applied; see Files
changed below.

**Catalogue item 10** (spec docs) — investigated and found to require **zero edits**. Every
`fieldwork` occurrence remaining in `spec.md` and `project-plan.md` after the full sweep
resolves to a Class 1 confounder, a Class 2 historical record, the explicit Phase 8
naming-decision carve-out, or an out-of-scope artefact-name consistency case — see the
reconciliation table and the dedicated "Spec-doc edits: zero required" note under Deviations.

## Files changed

**Theme directories (renamed via `git mv`, contents also edited):**
- `/data/projects/wp-component-editor/site/web/app/themes/starterkit/` (was `fieldwork/`)
- `/data/projects/wp-component-editor/site/web/app/themes/starterkit-classic/` (was
  `fieldwork-classic/`)

**Theme headers + composer (catalogue items 2–3):**
- `site/web/app/themes/starterkit/style.css` — `Theme Name: Fieldwork` → `Starterkit`;
  description prose "Fieldwork is a Sage/Blade..." → "Starterkit is a Sage/Blade..." (the
  `"Fieldwork studio"` demo-company mention on the same line is untouched); `Text Domain:
  fieldwork` → `starterkit`
- `site/web/app/themes/starterkit/composer.json` — `"name": "sek/fieldwork"` →
  `"sek/starterkit"`; description "Fieldwork — a Sage/Blade..." → "Starterkit — a Sage/Blade..."
- `site/web/app/themes/starterkit-classic/style.css` — `Theme Name: Fieldwork Classic` →
  `Starterkit Classic`; description "Fieldwork Classic is the plain-PHP twin of the Blade
  "Fieldwork" starter kit" → "Starterkit Classic is the plain-PHP twin of the Blade "Starterkit"
  starter kit"; `Text Domain: fieldwork-classic` → `starterkit-classic`

**PHP/Blade text-domain calls (catalogue item 4, both trees swept with
`rg -n "'fieldwork'"` / `rg -n "'fieldwork-classic'"`):**
- `site/web/app/themes/starterkit/functions.php` — 2× `__(..., 'fieldwork')` →
  `'starterkit'`; comment "Register Fieldwork Theme Files" → "Register Starterkit Theme Files"
- `site/web/app/themes/starterkit/app/setup.php` — 3× `__(..., 'fieldwork')` → `'starterkit'`
- `site/web/app/themes/starterkit/app/filters.php` — 1× `__(..., 'fieldwork')` → `'starterkit'`
- `site/web/app/themes/starterkit/app/View/Composers/Post.php` — 4× `__(..., 'fieldwork')` →
  `'starterkit'`
- `site/web/app/themes/starterkit/resources/views/index.blade.php` — 1× domain arg →
  `'starterkit'`
- `site/web/app/themes/starterkit/resources/views/partials/entry-meta.blade.php` — 1× domain
  arg → `'starterkit'`
- `site/web/app/themes/starterkit/resources/views/layouts/app.blade.php` — 1× domain arg →
  `'starterkit'`
- `site/web/app/themes/starterkit-classic/functions.php` — 1× `__(..., 'fieldwork-classic')` →
  `'starterkit-classic'`; docblock "Fieldwork Classic — plain-PHP theme bootstrap" →
  "Starterkit Classic..."; "the Blade `fieldwork` kit" → "the Blade `starterkit` kit"
- `site/web/app/themes/starterkit-classic/header.php` — 1× `esc_html_e(..., 'fieldwork-classic')`
  → `'starterkit-classic'`
- `site/web/app/themes/starterkit-classic/index.php` — 1× `esc_html_e(..., 'fieldwork-classic')`
  → `'starterkit-classic'`

**Importer const + fixture + docblock (catalogue item 5):**
- `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` —
  `FIXTURE_PATH` `'demo-content/fixtures/fieldwork-showcase.json'` →
  `'starterkit-showcase.json'`; `SHOWCASE_PAGE_SLUG` `'fieldwork-showcase'` →
  `'starterkit-showcase'`; class docblock's fixture-path reference updated to match; **kept**
  `SHOWCASE_PAGE_TITLE = 'Fieldwork'` unchanged (Class 1)
- `site/web/app/plugins/section-editor-kit/demo-content/fixtures/starterkit-showcase.json` —
  `newsletterForm.atts.source` `"fieldwork-showcase"` → `"starterkit-showcase"` (catalogue item
  9, tracks the `SHOWCASE_PAGE_SLUG` rename); all demo-company copy (intro text, team
  emails/`fieldwork.studio` URLs, contact heading `"Fieldwork"`, `placeId`, `hello@` email) left
  untouched (Class 1)

**Importer tests (catalogue item 6):**
- `site/web/app/plugins/section-editor-kit/tests/DemoImporterTest.php` —
  `dirname(__DIR__, 3) . '/themes/fieldwork'` → `'/themes/starterkit'`; three
  `'fieldwork-showcase'` slug assertions → `'starterkit-showcase'` (post_name assertion, the
  pre-existing-page factory's `post_name`, and the `get_posts(['name' => ...])` readback); "REAL
  fieldwork theme's config tree" / "fieldwork theme's actual section field types" docblock prose
  → "starterkit"; `'post_title' => 'Fieldwork'` in the pre-existing-page factory call left
  unchanged (must match `SHOWCASE_PAGE_TITLE`, which stays `'Fieldwork'`)
- `site/web/app/plugins/section-editor-kit/tests/DemoImporterClassicThemeTest.php` —
  `dirname(__DIR__, 3) . '/themes/fieldwork-classic'` → `'/themes/starterkit-classic'`; docblock
  "the fieldwork-classic theme's ConfigLoader" / "the Sage fieldwork theme" prose → "starterkit";
  class name `DemoImporterClassicThemeTest` left unchanged (names the theme *variant*, not the
  slug, per the task prompt's explicit instruction)

**Config/build:**
- `site/.gitignore` — `!web/app/themes/fieldwork/` → `!web/app/themes/starterkit/`;
  `!web/app/themes/fieldwork-classic/` → `!web/app/themes/starterkit-classic/`
- `package.json` — `lint:config` script's hardcoded
  `site/web/app/themes/fieldwork-classic/blocks` → `site/web/app/themes/starterkit-classic/blocks`

**Extension: theme-self-referential prose and asset paths inside the renamed trees**
(see Deviations for the "why" — these are the sweep hits beyond the literal catalogue text,
all inside the renamed trees, all naming the theme itself rather than demo content):
- `site/web/app/themes/starterkit/package.json`,
  `site/web/app/themes/starterkit/package-lock.json` (both `"name"` fields) — `"fieldwork"` →
  `"starterkit"`
- `site/web/app/themes/starterkit/vite.config.js` — build-output `base:` path
  `/app/themes/fieldwork/public/build/` → `/app/themes/starterkit/public/build/`
- `site/web/app/themes/starterkit/resources/css/app.css`,
  `resources/css/tokens.css`, `resources/js/app.js` — self-referential comment prose ("the
  twelve Fieldwork sections", "Fieldwork theme — SEK design tokens", "the twelve Fieldwork
  blocks") → "Starterkit"
- `site/web/app/themes/starterkit/bin/build-icons.mjs` — header comment, the `cd
  site/web/app/themes/fieldwork` regenerate-instruction path, and both `[fieldwork build-icons]`
  log-message prefixes → `starterkit`
- `site/web/app/themes/starterkit/resources/views/blocks/cta.yaml`,
  `resources/views/blocks/callout.yaml` — the `fieldwork-local` convention term (naming *this*
  theme's local cta, as opposed to Sage's `cta-1`) → `starterkit-local`
- `site/web/app/themes/starterkit-classic/package.json`,
  `package-lock.json` (both `"name"` fields) — `"fieldwork-classic"` → `"starterkit-classic"`
- `site/web/app/themes/starterkit-classic/functions.php` — the PHP constant
  `FIELDWORK_CLASSIC_VERSION` → `STARTERKIT_CLASSIC_VERSION` (defined, unreferenced elsewhere —
  confirmed via `rg -n "FIELDWORK_CLASSIC_VERSION"` before the rename); the two
  `wp_enqueue_style`/`wp_enqueue_script` asset handles `'fieldwork-classic-app'` →
  `'starterkit-classic-app'` (confirmed via `rg -n "fieldwork-classic-app"` that no other file
  references the handle)
- `site/web/app/themes/starterkit-classic/page.php`, `index.php`, `inc/render.php` — the three
  global-namespace PHP function names `fieldwork_render_sections` / `fieldwork_render_section` /
  `fieldwork_include_block` → `starterkit_render_sections` / `starterkit_render_section` /
  `starterkit_include_block`, at both definition and every call site (confirmed via
  `rg -n "fieldwork_"` before and after that all 8 occurrences — 3 defs + 5 calls — were caught
  and no other file in the tree references these functions)
- `site/web/app/themes/starterkit-classic/public/js/app.js`,
  `resources/css/app.css`, `resources/css/tokens.css` — self-referential comment prose ("the
  twelve Fieldwork Classic blocks", "Fieldwork Classic theme — SEK design tokens", "the Blade
  `fieldwork` theme's Vite plugin", "Mirrors fieldwork's token/font layer", "the twelve Fieldwork
  Classic sections") → "Starterkit(-Classic)"
- `site/web/app/themes/starterkit-classic/bin/build-icons.mjs` — header comment, the regenerate
  path, and both `[fieldwork-classic build-icons]` log-message prefixes → `starterkit-classic`
- `site/web/app/themes/starterkit-classic/blocks/cta.yaml`, `blocks/callout.yaml` — the
  `fieldwork-classic-local` convention term and the "not sage's cta-1 or fieldwork's cta"
  cross-theme reference → `starterkit-classic-local` / "starterkit's cta"
- `site/web/app/themes/starterkit-classic/.gitignore` — comment "unlike the Blade `fieldwork`
  theme's `/public/*` blanket exclusion" → "the Blade `starterkit` theme's"

**Left unchanged (Class 1 confounders, verified individually):**
- `site/web/app/themes/starterkit/resources/views/blocks/find-us.blade.php:5` and
  `site/web/app/themes/starterkit-classic/blocks/find-us.php:6` — `"Fieldwork" heading, via
  sek_text()` (documents the demo data *value*, which stays "Fieldwork")
- `site/web/app/plugins/section-editor-kit/includes/Strings.php:476,500,527` — operator copy
  naming the "Fieldwork" showcase page in the importer admin panel
- `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` lines 8 (docblock quoting
  the page title), 59 (`SHOWCASE_PAGE_TITLE`), 202 (error-log message naming the page), 256, 298,
  305 (demo-company email/image titles)

## Reconcile table (exit-criterion sweep)

Ran `rg -oi 'fieldwork[a-z-]*' $(git ls-files) site/.gitignore | sort | uniq -c` after applying
every rename above. Full output: 1,753 occurrences across 17 distinct case-insensitive forms
(`fieldwork`, `fieldwork-`, `fieldwork-capabilities-deck`, `fieldwork-classic`,
`fieldwork-classic-`, `fieldwork-classic-app-css`, `fieldwork-classic-local`,
`fieldwork-classic-render`, `fieldwork-eval-check`, `fieldwork-local`, `fieldwork-native`,
`fieldwork-render`, `fieldwork-showcase`, `fieldwork-showcase-`, `fieldwork-theme`,
`fieldwork-tree`, `fieldwork-vocabulary`). Reconciled every surviving occurrence to exactly one
disposition:

| Bucket | Occurrence count | Disposition | Rationale |
|---|---|---|---|
| `site/web/app/themes/starterkit(-classic)/.../find-us.{php,blade.php}` (2), `Strings.php` (3), `DemoImporter.php` (6), `starterkit-showcase.json` (8) | 19 | **keep — Class 1** | Demo-company brand copy (fixture intro/team/contact/image-metadata) and the `SHOWCASE_PAGE_TITLE`/operator-copy chain that names the demo page "Fieldwork" by design — explicitly listed in the task's Confounders section |
| `spec.md` lines 12, 118, 139, 238; `project-plan.md` line 210; `.context/praxis/specs/active.yaml`; both `demo-images/manifest.yaml` copies (header comment) | 8 | **keep — Class 1** | "Fieldwork [studio] showcase" / "Fieldwork demo content" — names the demo-company-branded showcase, not the theme identity |
| `spec.md` lines 101, 108 (AVL table `Validation Method`/`Outcome` cells) | 2 | **keep — Class 2** | Past-tense evidence of what Phase 3/5/6 actually activated (`fieldwork-classic` live-activation record; "unreachable from fieldwork") — renaming falsifies the historical record per the task's explicit carve-out |
| `project-plan.md` lines 391–394 | 4 | **keep — Class 2 (explicit carve-out)** | The Phase 8 naming-decision paragraph itself — must keep both names for narrative coherence, per the task's explicit instruction |
| `project-plan.md` line 411 | 1 | **keep — Class 2 (reasoned extension)** | The skt-8-1 task-list entry documents the rename with explicit `` `fieldwork-showcase`→`starterkit-showcase` `` before→after notation — already states the go-forward name; collapsing it to `starterkit-showcase`→`starterkit-showcase` would be as nonsensical as collapsing the naming-decision paragraph, so it is treated as part of the same narrative-coherence carve-out. Flagged as ambiguous/reasoned rather than literal-carve-out — see Deviations. |
| `project-plan.md` line 10 ("canonical twelve-section 'Fieldwork' vocabulary") | 1 | **keep — out-of-scope artefact-name consistency** | Names the section vocabulary the way the (unrenamed, out-of-catalogue) `vocabulary/fieldwork-vocabulary.md` artifact itself is named; renaming the prose without renaming the artifact would create a *new* stale reference. See Deviations. |
| `.context/praxis/templates/generator/general.md` (1 line, historical lesson citation "starterkit-themes skt-5-6 — fieldwork `callout`'s...") | 1 | **keep — out-of-scope, historical citation** | Cross-task lesson-prose citing a past task by its then-current theme name; not in the catalogue, not spec.md/project-plan.md |
| `.context/praxis/specs/starterkit-themes/{tasks,progress,reviews,conventions,vocabulary}/**`, `.context/praxis/lessons/**`, `.context/frontend/**`, `playground/**` | 1,717 | **keep — out of scope (boundary-protected)** | Task-pipeline artefacts (`tasks/*/generator\|evaluator/prompt.md`, `handoffs/*`, `manifest.yaml`, `index.yaml`), the progress/audit trail, phase-review documents, the convention doc, the vocabulary doc, praxis lessons, frontend design-hierarchy docs, and playground pages/components. The task's Boundaries section explicitly forbids touching `progress/`/`handoffs/`; item 10 explicitly scopes the doc-prose sweep to `spec.md`/`project-plan.md` only, nothing else. `playground/src/**` is a separate design-corpus surface never named in the catalogue or Read-first list. |

**Verification**: every catalogue-scoped file (both theme trees, `DemoImporter.php`, both
importer tests, the fixture, `Strings.php`, `site/.gitignore`, `package.json`, `spec.md`,
`project-plan.md`) was individually re-swept with `rg -n "fieldwork" -i` after edits — zero
unaccounted hits; every remaining hit in those files matches a row above.

## Deviations

1. **Text-domain-sweep breadth.** The catalogue's item 4 named a translation-domain sweep; the
   inventory-independent sweep (per `enumerate-then-reconcile-for-completeness-contracts`)
   surfaced a wider set of theme-self-referential occurrences inside the renamed trees that are
   not translation-domain calls but are also not demo-company copy or spec history: npm
   `package.json`/`package-lock.json` `"name"` fields, the Sage `vite.config.js` build-output
   `base:` path, a PHP version constant (`FIELDWORK_CLASSIC_VERSION`), two `wp_enqueue_*` asset
   handles, three global-namespace PHP function names (`fieldwork_render_sections` /
   `_render_section` / `_include_block`), the `build-icons.mjs` header/regenerate-path/log-prefix
   comments, and assorted self-referential doc-comment prose in CSS/JS/YAML files ("the twelve
   Fieldwork sections", "fieldwork-local" convention term, etc.). Each was individually
   dispositioned as theme-identity (rename) rather than confounder before editing; see the "Files
   changed → Extension" section above for the full list. All are inert renames (no consumer
   outside the same file/tree referenced the old symbol — each was grep-confirmed before
   renaming, e.g. `FIELDWORK_CLASSIC_VERSION` and `fieldwork-classic-app` were confirmed
   unreferenced elsewhere, and `fieldwork_render_sections`/`_render_section`/`_include_block`
   were confirmed to have exactly the def+call sites renamed and no external caller).

2. **`vite.config.js` build-output path — treated as required, not optional.** The Sage theme's
   `base: '/app/themes/fieldwork/public/build/'` is a literal URL path pointing at the (now
   renamed) theme directory. Leaving it unrenamed would not be a "preserved confounder" — it
   would silently break asset URLs post-rename, which the Boundaries section's "do not change
   behaviour" instruction actually requires me to avoid by updating it. Renamed to
   `/app/themes/starterkit/public/build/`.

3. **Ambiguous occurrence: `project-plan.md` line 411.** The skt-8-1 task-list entry (the
   project-plan's own description of the task I am executing) documents the constant rename with
   `` `fieldwork-showcase`→`starterkit-showcase` `` before→after notation. This is not literally
   inside the Phase 8 naming-decision paragraph (lines 391–395) that the task explicitly
   carves out, but it shares the identical shape (a rename mapping that needs both names to
   remain legible). I kept it unchanged, reasoning that collapsing it to
   `starterkit-showcase`→`starterkit-showcase` would be exactly the kind of narrative-incoherence
   the explicit carve-out warns against. Disclosed per the task's "if genuinely ambiguous, don't
   guess — disclose and pick the disposition that keeps things internally consistent" instruction.

4. **Ambiguous occurrence: `project-plan.md` line 10 / vocabulary artifact.** "We build one
   canonical twelve-section 'Fieldwork' vocabulary" is not literally Class 1 (demo-company copy)
   or Class 2 (AVL/decision-paragraph). It names the section-vocabulary concept the same way the
   out-of-catalogue `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md`
   artifact is named. Since item 10 scopes the doc-prose sweep to `spec.md`/`project-plan.md`
   only (not `vocabulary/*.md`), and the vocabulary artifact's own filename stays `fieldwork-`,
   I left the prose reference unchanged for consistency with the artifact it names — renaming
   the prose alone would make it point at a differently-named concept than the file it actually
   refers to. Flagged here rather than silently resolved.

5. **Surgical spec-docs edits (item 10): zero edits, not a partial pass.** I expected item 10 to
   require at least one Approach/Architecture-prose edit in `spec.md` or `project-plan.md`.
   After enumerating every occurrence in both files (6 in spec.md, 9 in project-plan.md — see
   the two `rg -n` transcripts I ran with context) and dispositioning each individually, none
   qualify as a "forward-looking theme-slug/theme-dir reference that names the on-disk theme."
   A targeted double-check — `rg -n "themes/fieldwork|the fieldwork theme|fieldwork theme" -i`
   against both files — returned zero hits, confirming neither doc ever names the theme by its
   bare directory/slug form outside the AVL table and the Phase 8 decision paragraph. Both files
   are therefore untouched (`git status` confirms no `spec.md`/`project-plan.md` modification).

6. **PHPUnit + lint:config run as verification, not merely trusted.** Both PHPUnit suites (free:
   544 tests / 1,771 assertions, 1 skipped, unrelated; premium: 257 tests / 1,342 assertions) and
   `npm run lint:config` were run against the renamed trees via `make up` → `make test` →
   `make down`, confirming `DemoImporterTest`/`DemoImporterClassicThemeTest` pass against the
   renamed theme directories and fixture, and that all touched YAML block configs
   (`starterkit(-classic)/blocks/cta.yaml`, `callout.yaml`) still lint clean under the new
   `lint:config` path. Docker was brought up and back down (it was not running when the task
   started).

## Lessons applied

**`cross-source-schema-parity`** (weight 5) — the theme-slug/theme-dir/constant/test/config
rename had to stay byte-identical across six-plus sources: the two theme directory names, both
`style.css` Theme Name/Text Domain pairs, the Sage `composer.json` name, the importer's
`SHOWCASE_PAGE_SLUG`/`FIXTURE_PATH` constants, the fixture filename and its internal
`newsletterForm.atts.source` slug echo, both PHPUnit tests' theme-dir literals and slug
assertions, `site/.gitignore`'s negation lines, and `package.json`'s `lint:config` glob. I
cross-checked each pairing before editing (e.g., confirmed `FIXTURE_PATH`'s filename literally
matches the `git mv`'d fixture's new name; confirmed the fixture's `newsletterForm.atts.source`
literal was updated to track `SHOWCASE_PAGE_SLUG` rather than left stale) and ran the PHPUnit
suites as the cross-runner regression net — both green, confirming the rename held together
end-to-end rather than only passing a static grep. The lesson's "renamed-identifier sweep across
... doc-prose, not just data rows" sub-discipline is what drove the item-10 investigation in
Deviation #5 — I did not stop at "the catalogue said spec docs need updating" but actually
enumerated every doc-prose occurrence and verified none were stale bare-slug references.

**`enumerate-then-reconcile-for-completeness-contracts`** (weight 3) — ran the
inventory-independent `rg -oi 'fieldwork[a-z-]*' $(git ls-files) site/.gitignore | sort | uniq -c`
sweep (not an expansion of the task's catalogue) both mid-task, to discover the extension items
documented in Deviation #1 (function names, npm package names, build-output paths, asset
handles, self-referential prose the catalogue's item 4 alone would have missed), and again as
the final exit-criterion gate. Every one of the 17 distinct case-insensitive forms and all 1,753
occurrences were reconciled row-by-row to exactly one disposition in the table above — none were
sampled or assumed-clean by extrapolation from the catalogue. The catalogue functioned as the
floor, not the ceiling, per the lesson's core discipline.

## Coordination notes

None — this task's changes are self-contained to the files listed above; no sibling task in
Phase 8 shares these files (skt-8-1 is the sole Phase 8 task at time of writing per
`tasks/index.yaml`).
