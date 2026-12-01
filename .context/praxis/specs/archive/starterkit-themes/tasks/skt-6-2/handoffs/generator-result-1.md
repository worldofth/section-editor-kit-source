# Generator Result — skt-6-2

## What was implemented

Authored the first three section templates of the Fieldwork showcase in the classic PHP
starter-kit theme, `site/web/app/themes/fieldwork-classic/` (path confirmed via
`handoff-runtime-read` against skt-6-1's `generator-result-1.md`): **hero**,
**feature-highlights**, and **showreel** — each as a `blocks/<handle>.yaml` config plus a
`blocks/<handle>.php` template. These are the plain-PHP parity mirror of the Sage Blade
blocks `skt-5-2` (hero) and `skt-5-3` (feature-highlights/showreel) already authored in
`site/web/app/themes/fieldwork/resources/views/blocks/`; per `cross-source-schema-parity`
(weight 5, the prescribed and load-bearing lesson for this task), every field access, every
nesting level, and every helper call was authored by direct, line-by-line cross-check against
the Sage twin — never re-derived from the vocabulary doc's prose alone — and additionally
verified against the source-of-truth React field component for the two loop shapes
(`features` repeater, `gallery`).

The YAML configs are content-identical to their Sage twins (same fields, same options, same
validation) — the parity contract states fields/shapes/demo content are shared and fixed, only
the render idiom differs, and `templatePath` itself is the same dot-notation string
(`blocks.hero`, `blocks.feature-highlights`, `blocks.showreel`) in both themes; the plugin's
`resolveTemplateFile()` maps that same string to a `.blade.php` view in Sage mode and a
`blocks/<handle>.php` file in classic mode. Nothing in `.sek.yml` or
`config/post-types/main.yaml` was touched — both were pre-declared by `skt-6-1`.

**Icon reconciliation (hero eyebrowIcon, feature-highlights features[].icon).** Confirmed the
classic theme's curated 12-icon manifest
(`site/web/app/themes/fieldwork-classic/resources/icons/manifest.json`) is byte-identical to
the Sage theme's — same 12 Tabler-outline symbols, `code`/`map-pin` curated,
`compass`/`layout`/`life-buoy` not. Applied the exact reconciliation `skt-5-2`/`skt-5-3`
already made (option (c) — minimal threading through `icon()`, which degrades to `''` for any
uncurated name): no manifest/sprite edit, no demo-value remap. Live-verified (see Validation)
that `code` renders a real `<svg><use>#icon-code</use></svg>` and `compass`/`layout`/`life-buoy`
correctly render nothing while leaving the icon-box shell intact.

**oembed resolution (showreel `reel`).** The plugin stores only the raw embed URL —
resolving it to embeddable HTML is the theme's job. Mirrored the Sage
`showreel.blade.php` exactly: `wp_oembed_get($url)`, guarded for a falsy/failed return (falls
back to a plain link to the raw URL) and for an empty stored value (falls back to a
placeholder tile). Live-verified: the demo `https://vimeo.com/000000000` URL does not resolve
in this sandboxed environment (no real Vimeo video at that id), which correctly exercises the
`$reelEmbed === false` branch — the plain-link fallback rendered, not a fatal or a blank tile.

**`@relume` max-width classes.** The Sage twins already converted `max-w-6xl`/`max-w-3xl` to
arbitrary rem values (`max-w-[72rem]` in `feature-highlights.blade.php`/`showreel.blade.php`)
after `skt-5-3`'s iter-2 discovered the Relume Tailwind preset overrides (not extends) the
`maxWidth` scale. Mirrored the already-converted `max-w-[72rem]` form verbatim in both classic
templates — did not reintroduce the non-compiling named form. `hero.blade.php`'s own
`max-w-6xl` defect (flagged by `skt-5-3` as out-of-boundary, never fixed on the Sage side) was
likewise mirrored as `max-w-[72rem]` on the classic side, since `hero.blade.php`'s *actual*
markup (read at runtime) already uses `max-w-[72rem]`, not `max-w-6xl` — the class is
byte-identical between the two hero twins.

**Escaping-decision parity.** Per the dialect translation rule ("match the Sage escaping
decision per field"), every `{{ $x }}` interpolation was translated to `<?= esc_html($x) ?>`
verbatim, including in attribute positions (`id="<?= esc_html($heroId) ?>"`,
`href="<?= esc_html($data['primaryCta']['url'] ?? '#') ?>"`) — matching the Sage source's own
choice not to wrap those particular fields in `esc_attr()`/`esc_url()`. Where the Blade source
does compose `esc_url()` inside `{{ }}` (showreel's `reel` fallback link and `deckFile` href:
`{{ esc_url($reelUrl) }}`, `{{ esc_url($deckFile['url']) }}`), the classic twin reproduces that
exact composition (`<?= esc_html(esc_url($reelUrl)) ?>`) rather than "improving" it to a single
`esc_url()` call — this is a deliberate byte-symmetric mirror of the Sage source's own per-field
decision, not a new escaping policy invented for the classic theme.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/hero.yaml` — new. Content-identical to `site/web/app/themes/fieldwork/resources/views/blocks/hero.yaml` (eight fields: `eyebrowIcon` icon, `eyebrow` text, `headline` text w/ required validation, `intro` wysiwyg, `backdropImage` image, `primaryCta` link, `sectionPadding` block-padding, `sectionId` hidden w/ `value: hero`).
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/hero.php` — new. Header comment (config link / eight-field shape table matching `hero.blade.php`'s exemplar convention) + markup translated dialect-for-dialect from `hero.blade.php`: split text-left/image-right band, eyebrow (optional icon + label), H1 headline, wysiwyg intro, dark pill primary CTA, backdrop image tile with `[ backdrop image ]` placeholder, `sectionPadding` threaded as a scoped inline `<style>` block (mobile base + `@media (min-width: 768px)` desktop override) — identical technique to the Sage twin, same rationale (Tailwind JIT cannot generate utilities for per-instance runtime values). `<?= $sekAttr ?>` emitted directly after the `<section ...>` opening tag's class attribute (no `esc_attr()`/extra space — `$sekAttr` is already pre-escaped and carries its own leading space per the plugin contract).
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/feature-highlights.yaml` — new. Content-identical to the Sage twin (three fields: `eyebrow` text, `heading` text w/ required validation, `features` repeater w/ `maxEntries: 6` and sub-fields `icon`/`title`/`description`).
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/feature-highlights.php` — new. Header comment + markup translated from `feature-highlights.blade.php`: tan `bg-[var(--sek-color-surface-variant)]` band, eyebrow, heading, `<?php foreach ($features as $row): ?>` over `features` rendering an icon box + title + description per row in a 3-column grid.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/showreel.yaml` — new. Content-identical to the Sage twin (five fields: `eyebrow` text, `reel` oembed, `gallery` gallery w/ `max: 6`, `deckFile` file, `posterImage` image).
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/showreel.php` — new. Header comment + markup translated from `showreel.blade.php`: dark `bg-on-surface text-surface` band, eyebrow, large reel tile (resolved via `wp_oembed_get()`, guarded), 2×2 gallery grid (first 4 `gallery` items via `array_slice($gallery, 0, 4)`, guarded empty-state placeholder), deck-download link (`deckFile.url`, guarded on presence).

No files outside `site/web/app/themes/fieldwork-classic/blocks/` were touched. `blocks/.gitkeep` was left in place (skt-6-1's handoff explicitly notes it becomes moot once real pairs land — "no action needed from this task").

## Parity table

Per `cross-source-schema-parity`: for each section (and each loop within it), the Sage Blade
line mirrored, the source-of-truth verification, the confirmed shape, and the classic PHP
access pattern used.

| Section | Field / loop | Sage Blade line mirrored | Source-of-truth verified | Confirmed shape | Classic PHP access |
|---|---|---|---|---|---|
| hero | `eyebrowIcon` | `hero.blade.php:24` `$eyebrowIcon = icon($data['eyebrowIcon'] ?? '');` | `fieldwork-classic/inc/helpers.php`'s `icon()` — byte-identical signature/manifest-lookup to `fieldwork/app/helpers.php`'s `icon()` (read both, diffed: identical except doc-comment wording) | scalar string (icon symbol name) | `icon($data['eyebrowIcon'] ?? '')` |
| hero | `eyebrow` | `hero.blade.php:40` `{!! sek_text($data['eyebrow'] ?? '') !!}` | plugin global `sek_text()` (not redefined by either theme) | scalar string | `sek_text($data['eyebrow'] ?? '')` |
| hero | `headline` | `hero.blade.php:42` | same | scalar string | `sek_text($data['headline'] ?? '')` |
| hero | `intro` | `hero.blade.php:43` | same (wysiwyg HTML through `sek_text()`) | scalar string (HTML) | `sek_text($data['intro'] ?? '')` |
| hero | `backdropImage` | `hero.blade.php:48` `sek_image($backdropImage, 'full', [...])` | `fieldwork-classic/inc/helpers.php`'s `sek_image()` (delegates to `sek()->imageTag()`, identical to Sage's) | attachment id (int) | `sek_image($backdropImage, 'full', ['class' => ...])` |
| hero | `primaryCta` | `hero.blade.php:44` `$data['primaryCta']['url']` / `['label']` | vocabulary doc's link shape legend, cross-checked against `hero.blade.php`'s own access (only `.url`/`.label` read, no other link keys) | `{label,type,url,page,pageTitle,anchor,target}` | `$data['primaryCta']['url'] ?? '#'`, `sek_text($data['primaryCta']['label'] ?? '')` |
| hero | `sectionPadding` | `hero.blade.php:14-22` | vocabulary doc's block-padding shape legend + `hero.blade.php`'s own breakpoint-keying logic (`$paddingByBreakpoint[$entry['breakpoint']] = $entry`) | `[{breakpoint,start,end}]` | identical `foreach`-into-assoc-array translation, byte-for-byte logic port |
| hero | `sectionId` | `hero.blade.php:23` `$data['sectionId'] ?? 'hero'` | vocabulary doc (hidden, config-set) | scalar string | `$data['sectionId'] ?? 'hero'` |
| feature-highlights | `eyebrow`/`heading` | `feature-highlights.blade.php:13-14` | plugin global `sek_text()` | scalar string | `sek_text($data['eyebrow'] ?? '')` / `sek_text($data['heading'] ?? '')` |
| feature-highlights | `features` (repeater loop) | `feature-highlights.blade.php:16` `@foreach ($features as $row)` → `$row['icon']`/`$row['title']`/`$row['description']` | **`src/components/fields/RepeaterField.tsx`** (repo-root editor source, `src/components/fields/`, not `site/web/app/plugins/`) — `toExternalEntries()` destructures out only the internal `_id` key (`entries.map(({ _id, ...rest }) => rest)`), confirming each stored row is a flat object keyed by the repeater's declared sub-field handles, never `values`-nested (that nesting is `children`/`sections` only). Independently re-verified by direct read of `RepeaterField.tsx` in this task (not just trusting `skt-5-3`'s cited line numbers) | `{icon, title, description}` — flat row object | `$row['icon'] ?? ''`, `$row['title'] ?? ''`, `$row['description'] ?? ''` inside `foreach ($features as $row): ... endforeach;` |
| showreel | `eyebrow` | `showreel.blade.php:18` | plugin global `sek_text()` | scalar string | `sek_text($data['eyebrow'] ?? '')` |
| showreel | `reel` (oembed) | `showreel.blade.php:11-12` `$reelEmbed = $reelUrl ? wp_oembed_get($reelUrl) : false;` | vocabulary doc + cluster gotcha ("oembed front-end resolution is the theme's job") | scalar string (embed URL) | `$reelEmbed = $reelUrl ? wp_oembed_get($reelUrl) : false;` — byte-identical guard logic |
| showreel | `gallery` (loop) | `showreel.blade.php:30-36` `@forelse (array_slice($gallery, 0, 4) as $item)` → `$item['thumbnail']`/`$item['url']`/`$item['alt']` | **`src/components/fields/GalleryField.tsx`** — `toExternalImages()` destructures out only the internal `_id` key (`images.map(({ _id, ...rest }) => rest)`); `GalleryImage` interface confirms `{id, url, alt, thumbnail}` land flat, no nesting. Independently re-verified by direct read in this task | `[{id, url, alt, thumbnail}]` | `foreach (array_slice($gallery, 0, 4) as $item): ... $item['thumbnail'] ?? '' ?: $item['url'] ?? '', $item['alt'] ?? '' ... endforeach;` (translated `@forelse`/`@empty` to an `if (empty($gallery))`/`else` guard around the same `foreach`, since classic PHP has no `forelse` primitive — behaviourally identical: empty-state placeholder vs. populated loop) |
| showreel | `deckFile` | `showreel.blade.php:39-40` `$deckFile && !empty($deckFile['url'])` | `src/components/fields/FileField.tsx` (cited via `skt-5-3`'s handoff — real stored shape `{id,url,filename,mime,filesize,icon}`, superset of the vocabulary's four-key shape; only `.url` is read here, so the extra keys don't affect correctness) | `{id, url, filename, mime}` (four keys read: only `.url`) | `$deckFile && ! empty($deckFile['url'])`, `esc_html(esc_url($deckFile['url']))` |
| showreel | `posterImage` | Not drawn — `showreel.blade.php`'s header comment names it as intentionally omitted (matches `Showreel.astro`'s simplified placeholder) | vocabulary doc section 3, explicit note | attachment id (int) | Declared in `showreel.yaml`, named in the header comment's threading line, not rendered — same non-gap as the Sage twin |

**`@forelse`→classic-PHP translation note.** Classic PHP has no `@forelse`/`@empty` primitive.
The Blade `@forelse (array_slice($gallery, 0, 4) as $item) ... @empty ... @endforelse` was
translated to `if (empty($gallery)): <placeholder> else: foreach (array_slice($gallery, 0, 4)
as $item): ... endforeach; endif;` — behaviourally identical (empty gallery shows the
placeholder tile, non-empty gallery renders up to 4 items), not a shape or access-pattern
change, purely a dialect accommodation for a Blade directive classic PHP doesn't have a
one-line equivalent for.

## Deviations

None. All three sections were authored exactly as scoped: three `blocks/<handle>.yaml` +
`blocks/<handle>.php` pairs, no edits to `.sek.yml` or `config/post-types/main.yaml` (all three
handles were already pre-declared by `skt-6-1`), no edits to `site/web/app/themes/sage/` or
`site/web/app/themes/fieldwork/`, no plugin edits. The live crucible (agent-browser exercise of
the classic per-section fragment/preview path — the first real exercise of the plugin's
`includeClassicTemplate()` closure) surfaced **no latent plugin bug** — see Validation below —
so there was no in-scope preview fix to record as a Deviation.

## Validation performed

Per the prompt's boundaries ("You do not run the validation gates... you do run agent-browser
during implementation to confirm parity"), the following were run directly:

- **PHP syntax** — `docker exec sek_free_php_cli php -l` against all three new `.php` files: `No syntax errors detected` for all three.
- **YAML parse** — `yaml.safe_load()` against all three new `.yaml` files: clean parse, all three.
- **`node scripts/lint-config.js site/web/app/themes/fieldwork-classic/blocks`** — `✓ feature-highlights.yaml`, `✓ hero.yaml`, `✓ showreel.yaml` — 3/3 passed (confirms `skt-6-1`'s `lint:config` glob extension for `fieldwork-classic/blocks` is live and this task's YAMLs pass the same schema gate the Sage section YAMLs pass).
- **Live-render smoke test (populated state)** — `make up SITE=free`, activated `fieldwork-classic`, set post 5's `_sek_data` (as `wp_json_encode()`'d JSON — `SectionRenderer::loadValuesRecord()` `json_decode()`s the stored meta string; an earlier attempt storing a raw PHP array via `update_post_meta()` without `wp_json_encode()` threw an uncaught `TypeError` in `SectionRenderer.php:190`, confirming the stored-meta format contract empirically rather than assuming it) to the vocabulary's exact hero/feature-highlights/showreel demo content, then `curl`'d the live page. Confirmed: `data-sek-sections` wrapper present; headline/intro/CTA text correct; `[ backdrop image ]` placeholder correct (no real attachment); `code` icon rendered a real `<svg><use>#icon-code</use></svg>`, `compass`/`layout`/`life-buoy` correctly rendered nothing; `padding-block: 48px 48px` (mobile) / `112px 112px` (desktop, inside the `@media` block) both correct; showreel's reel URL fell back to the plain-link branch (oembed doesn't resolve for the synthetic demo URL, as expected); 4 gallery `<img>` tags rendered with correct `thumbnail` src; deck-download link present with the static label copy. Zero PHP fatals/warnings/deprecations attributable to the new templates.
- **Live-render smoke test (empty state)** — reset `_sek_data` to all three sections with `values: []`. Confirmed every field-empty fallback renders cleanly with zero fatals: hero's eyebrow/headline/intro/CTA collapse to empty text (not errors), backdrop placeholder shows, `sectionPadding` falls back to the hard-coded `48px 48px` default in both mobile and (since no desktop entry exists) desktop `@media` block (matches the Sage twin's identical fallback logic — `$desktopPad = $paddingByBreakpoint['desktop'] ?? $mobilePad`); feature-highlights renders eyebrow/heading empty with a zero-card grid (no PHP notice from an empty `foreach`); showreel renders both the `[ embedded studio reel ]` and `[ project gallery ]` placeholders, no deck link (guarded on `$deckFile` truthiness).
- **agent-browser preview-fragment crucible** — logged into the free site, opened the SEK editor for post 5 (`post.php?post=5&action=edit`) with the populated-state `_sek_data` from above already set. Screenshot confirmed the live preview iframe renders hero correctly (headline, intro, CTA, backdrop placeholder) with the theme's real header chrome. `agent-browser eval` against `document.querySelector('iframe').contentDocument`: `body.innerText` contains all three sections' full expected text (hero copy, "Design, build, and care" + all three feature cards, "Selected work" + the reel fallback URL + deck link); `querySelectorAll('[data-section-id]').length === 3` with values `["hero-1","feature-highlights-1","showreel-1"]` — confirms `$sekAttr`'s `data-section-id="{id}"` contract fires correctly on all three block roots in preview context (the fragment-swap mechanism's load-bearing signal); `querySelectorAll('svg use').length === 1` (only the curated `code` icon renders a `<use>`, matching the reconciliation decision exactly); no `Fatal error`/`Warning:` substring anywhere in the iframe's buffered HTML. **This is the first real exercise of the plugin's classic per-section fragment path (`includeClassicTemplate()`) against real, non-scaffold block content, and it passed clean — no plugin bug surfaced, so no in-scope fix was needed.**
- **Cleanup** — deleted post 5's `_sek_data` meta (`wp post meta delete 5 _sek_data`, restoring the empty/`the_content()`-fallback state `skt-6-1` left it in), switched the active theme back to `sage`, closed the agent-browser session, brought the free-site Docker containers down (`make down SITE=free`). Final `git status --porcelain` shows only the six new files under `site/web/app/themes/fieldwork-classic/blocks/` — no plugin file, no `sage/` file, no `fieldwork/` file, no infrastructure file changed.

## Lessons applied

- **`cross-source-schema-parity`** (weight 5, prescribed, load-bearing) — applied directly and
  exhaustively: every field access in all three classic templates was authored by first reading
  the corresponding line(s) in the Sage Blade twin at runtime (`hero.blade.php`,
  `feature-highlights.blade.php`, `showreel.blade.php`, all re-read fresh in this task rather
  than trusted from the task prompt's paraphrase), then, for the two loop shapes
  (`features` repeater, `gallery`), independently re-verified the stored shape against the
  source-of-truth React field component (`src/components/fields/RepeaterField.tsx`'s
  `toExternalEntries()`, `src/components/fields/GalleryField.tsx`'s `toExternalImages()`) rather
  than trusting `skt-5-3`'s cited line numbers alone. The full candidate/decision/reason parity
  table above makes every field's Sage-line/source-verification/shape/access-pattern quadruple
  auditable at a glance, per the lesson's "embed a parity table... the evaluator re-greps field
  access across the Blade/PHP pair" instruction. The escaping-decision mirror (matching Blade's
  exact `{{ }}`/`esc_url()` composition per field rather than "improving" it) and the
  `@forelse`→`if`/`foreach` dialect translation (documented explicitly as a non-shape-changing
  accommodation) are both direct applications of "byte-symmetric in behaviour... differing ONLY
  in dialect."
- **`handoff-runtime-read`** (weight 5, not formally prescribed but honoured per its own
  discipline) — read `skt-6-1`'s `generator-result-1.md` (theme path, `icon()`/`sek_image()`
  helper signatures, the `blocks/<handle>.yaml`+`.php` discovery convention, the
  `$sekAttr`/`$data`-only include contract) and both `skt-5-2`'s and `skt-5-3`'s
  `generator-result-*.md` (including `skt-5-3`'s iter-2 fix, which is what surfaced the
  `max-w-[72rem]` conversion this task mirrors) at runtime rather than relying on the task
  prompt's summary.
- **`discovery-first-scope-expansion-vs-phase-boundary-deferral`** (weight 3, not formally
  prescribed) — the live crucible (agent-browser exercise of the classic fragment/preview path)
  was run to completion rather than stopping once the templates parsed. No bug surfaced, so this
  is the discipline's honest clean-pass outcome, not a shortcut.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4) — agent-browser
  was the sole browser-gate for the preview-fragment crucible (login → post-edit navigation →
  iframe `contentDocument` inspection). No Playwright spec was authored.
