# Generator Result — skt-6-2 (iter-2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate`
with one blocking finding: `site/web/app/themes/fieldwork-classic/public/css/app.css` was never
rebuilt after `hero.php`/`feature-highlights.php`/`showreel.php` were authored in iter-1, so 45
of 69 unique Tailwind class tokens the three templates reference were absent from the shipped,
committed stylesheet — leaving the live front-end render fully unstyled (wrong H1 font size,
no backgrounds, no grid layout, no responsive spacing) despite the underlying PHP/HTML being
byte-parity-correct with the Sage twin (independently confirmed by the iter-1 evaluator via an
A/B render of identical `_sek_data`). iter-1 deliverable preserved at `generator-result-1.md`;
this handoff documents only the delta — no PHP/YAML/markup file changed in this iteration.

## What Was Fixed

### The blocking finding — stale `public/css/app.css`

Root cause matched the evaluator's diagnosis exactly: `fieldwork-classic` is a build-optional
theme (skt-6-1's A5 deviation) whose only shipped styling asset is the committed
`public/css/app.css` — there is no dev server or build step at deploy/runtime. iter-1 authored
the three block templates (`blocks/hero.php`, `blocks/feature-highlights.php`,
`blocks/showreel.php`, all committed 2026-09-03 12:14:53) but never re-ran `npm run build:css`
against the theme's Tailwind entry (`resources/css/app.css`, which already had the correct
`@source "../../blocks/"` directive — the evaluator confirmed this was not a missing-glob bug,
purely a missing build step), so the compiled CSS's `mtime` (2026-09-03 11:54:07, skt-6-1's
scaffold build) predates the templates that reference 45 of its would-be classes.

**Fix applied**: ran `npm run build:css` (wraps `tailwindcss -i resources/css/app.css -o
public/css/app.css --minify`) inside `site/web/app/themes/fieldwork-classic/`. Build succeeded
(exit 0; two pre-existing Lightning CSS minify-optimizer warnings about `@media (width >=
100%)` percentage tokens, unrelated to this task's classes, not new). Verified the regenerated
`public/css/app.css`'s `mtime` (2026-09-03 12:32:48) now postdates all three block templates'
`mtime` (12:14:53).

**Coverage verification (independent of the evaluator's 45-class list)**: wrote a script that
extracted every literal `class="..."` attribute value across all three `.php` files (skipping
PHP-interpolated attributes), producing 69 unique class tokens — matching the evaluator's own
count exactly — then regex-matched each token's CSS-escaped form (Tailwind backslash-escapes
CSS-special characters — `.`, `:`, `[`, `]`, `(`, `)`, `%`, `,`, `&`, space — in emitted
selectors, e.g. `max-w-[72rem]` compiles to the literal selector `.max-w-\[72rem\]{...}`) against
the rebuilt `public/css/app.css`. Result: **0 of 69 missing** — full coverage, including every
class from the evaluator's 45-item list (`bg-surface`, `bg-on-surface`,
`bg-[var(--sek-color-surface-variant)]`, `max-w-[72rem]`, `md:grid-cols-[1.1fr_1fr]`,
`lg:grid-cols-3`, all seven `text-[length:var(--sek-font-size-*)]`/`text-[color:var(--sek-color-*)]`
variants, `font-[family-name:var(--sek-font-family-display)]`, `rounded-[2px]`/`rounded-[4px]`,
`tracking-[0.18em]`, `leading-[1.05]`, `h-80`/`h-96`/`h-10`, every `mt-*`/`gap-*` token, `py-24`,
`px-7`, `col-span-2`/`lg:col-span-2`, `grid-cols-2`, `min-h-28`, `max-w-md`,
`border-[var(--sek-color-outline)]`/`border-[var(--sek-color-outline-variant)]`, and
`[&_iframe]:h-full`/`[&_iframe]:w-full`).

**Live re-verification (the evaluator's prescribed re-check)**: brought up the free Docker site
(`make up SITE=free`, `make isAccessible SITE=free` → HTTP 200), confirmed pre-task theme state
(`sage` active, matching the generator's/evaluator's claimed restore point), set post 5's
`_sek_data` to the vocabulary's exact hero/feature-highlights/showreel demo content in the
`{page_tabs: {content_tab: {content: [{id, handle, templatePath, values}, ...]}}}` shape `getData()`
reads (confirmed by reading `SectionRenderer::loadValuesRecord()` directly — it returns the raw
decoded meta record with no config-side merge, so each section instance must carry its own
`id`/`handle`/`templatePath`, not just `handle`; the vocabulary doc's per-field JSON supplied the
`values` payload for each), activated `fieldwork-classic`, and rendered the live front end via
`curl` + `agent-browser`:

- `getComputedStyle()` on the hero `<h1>`: `{"fontSize":"45px","fontFamily":"Bitter, serif","fontWeight":"600"}` — matches the evaluator's expected 45px (`--sek-font-size-4xl`) exactly, correcting the iter-1 evaluator's observed 16px.
- `getComputedStyle()` on the first section root: `{"bg":"rgb(244, 240, 233)","paddingTop":"112px"}` — the tan surface-variant background and the desktop `sectionPadding` value both render correctly.
- Full-page screenshot (`checkpoint-04-frontend-styled.png`): hero split band with backdrop tile + dark CTA pill, feature-highlights 3-column icon-card grid, showreel dark band with 2×2 gallery grid + reel fallback link + deck-download pill — visually matches the pinned `.astro` designs and, critically, is no longer the "no backgrounds, no grid, wrong font size" failure state the iter-1 evaluator screenshotted.
- **Sage-twin visual A/B** (the evaluator's "parity with the Sage rendering" requirement): switched the active theme to `fieldwork` (Sage) with the identical `_sek_data` still in place, re-rendered the same URL, and screenshotted (`checkpoint-05-sage-reference.png`). Layout, background colors, spacing, typography, CTA styling, icon-box shells, and gallery grid are visually identical between the two themes' renders (the only visible difference is Sage's WordPress-default sidebar/archives widget in the footer — theme chrome unrelated to the three section templates).
- Zero PHP fatals/warnings in either render.

Cleanup: deleted post 5's `_sek_data` meta, switched the active theme back to `sage` (confirmed via `wp theme list`), closed the agent-browser session, brought the free-site Docker containers down (`make down SITE=free`).

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/public/css/app.css` | Rebuilt via `npm run build:css`; now includes all 69 Tailwind class tokens referenced by `blocks/hero.php`, `blocks/feature-highlights.php`, `blocks/showreel.php` (previously 45 were absent). `mtime` now postdates all three templates. |

No `.php`, `.yaml`, or other source file changed in this iteration — the blocking finding was
purely a missing-build-step gap, not a markup/field-access defect (the iter-1 evaluator's
structural/content-parity checks, `$sekAttr` audit, and cross-source-parity audit all already
passed and are unaffected by this fix).

## No Changes to Other Files

`blocks/hero.yaml`, `blocks/hero.php`, `blocks/feature-highlights.yaml`,
`blocks/feature-highlights.php`, `blocks/showreel.yaml`, `blocks/showreel.php` are byte-identical
to iter-1 — see `generator-result-1.md`'s "Files changed" section (lines 65–74) and its embedded
parity table (lines 76–98) for the full field-access/parity documentation, which is unchanged and
still accurate. No edits to `.sek.yml`, `config/post-types/main.yaml`, any plugin file, or
`site/web/app/themes/sage/`/`site/web/app/themes/fieldwork/` — confirmed via `git status
--porcelain` showing only `public/css/app.css` (modified, tracked) plus the six iter-1 block files
(untracked, unchanged) and this task's own handoff bookkeeping.

## Deviations

None beyond what iter-1 already recorded (`generator-result-1.md`: "None"). The CSS rebuild is
the evaluator-mandated fix for the blocking finding, not a scope deviation — it is the exact
remediation the evaluator's `suggestion` field prescribed ("Run `npm run build:css` ..., verify
the regenerated `public/css/app.css` now contains the 45 previously-missing classes ..., re-run
the browser check ..., and commit the updated `public/css/app.css` alongside the block
templates"). All four of those prescribed steps were carried out in this iteration.

## Standing note for skt-6-3/6-4/6-5 (carried forward per the evaluator's suggestion)

The evaluator flagged this as a recurring risk across the remaining classic-theme section tasks,
which share the same `lessons: [cross-source-schema-parity]` and the same build-optional-theme
architecture: **rebuild-and-commit `public/css/app.css` as part of each section-authoring task,
not just at scaffold time.** Recorded here so the pattern is visible to whichever
generator/evaluator picks up skt-6-3 onward; no task-index edit was made (out of scope for this
task, and the standing note is better captured in the handoff trail than by editing
task-creation-time YAML).

## Lessons applied

- **`cross-source-schema-parity`** (weight 5, prescribed) — unaffected by this iteration; the
  parity table and field-access audit from `generator-result-1.md` (lines 76–98) remain the
  authoritative record and were not touched by the CSS rebuild.
- **`test-failures-never-out-of-scope`** (weight 5, not formally prescribed for this task but
  directly on-point) — the evaluator's `browser` check was red (`overall: failed`) with a
  concretely diagnosed root cause (stale compiled CSS, not a flaky/environmental failure); this
  iteration fixed it in scope within the same task rather than passing it through or treating the
  build-optional theme's committed-CSS contract as someone else's problem.
- **`schema-generation-invariant`** (weight 3, not formally prescribed but directly applicable by
  analogy) — `public/css/app.css` is a script-generated committed artefact (`npm run build:css`)
  guarded by a freshness expectation (the theme's build-optional contract requires the committed
  CSS to be current); the fix ran the generator (`npm run build:css`) rather than hand-editing the
  compiled CSS, consistent with the lesson's "run the generator rather than hand-editing the
  artefact" discipline even though this lesson's canonical examples are `generate:schema`/
  `generate:tokens`, not a Tailwind build.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4) — agent-browser
  was the sole browser-gate for the re-verification (computed-style checks, full-page screenshot,
  Sage-twin visual A/B). No Playwright spec was authored.
- **`handoff-runtime-read`** (weight 5) — re-read `evaluator-result-1.md` and
  `generator-result-1.md` in full before making any change, and re-derived the `_sek_data` section
  shape (`id`/`handle`/`templatePath`/`values` per instance) by reading
  `SectionRenderer::loadValuesRecord()` and `page.php` directly at runtime rather than assuming
  the shape from the vocabulary doc's field tables alone — the vocabulary doc documents field
  values, not the section-instance envelope, and a first attempt using only
  `{handle, values}` (omitting `templatePath`) produced three "Template 'missing' not found or
  disallowed" errors on the live render, caught and corrected within this iteration before the
  final re-verification screenshots were taken.
