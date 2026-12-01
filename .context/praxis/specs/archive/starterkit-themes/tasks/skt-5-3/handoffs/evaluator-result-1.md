# Evaluator Result: skt-5-3

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  lint-config: passed
  browser: failed
  overall: failed

`validations` array confirmed as `[lint-config, browser]` at `.context/praxis/specs/starterkit-themes/tasks/index.yaml` (skt-5-3 entry). Ran only these two per the prompt. `lessons` array confirmed `[sweep-table-in-handoff]` — verified below, not just taken on the generator's word.

## Phase 1 — Mechanical

**lint-config** (`npm run lint:config`):

```
node scripts/lint-config.js site/web/app/themes/sage/resources/views/blocks && ...
11 files checked, 11 passed, 0 failed
...
3 files checked, 3 passed, 0 failed
```

Exit 0, but confirmed (again) this is a hardcoded scan of `site/web/app/themes/sage/` — does not reach `site/web/app/themes/fieldwork/` at all (same coverage gap skt-5-1/skt-5-2's evaluators already recorded — non-blocking, pre-existing, out of boundary). Per the prompt's fallback instruction, ran the linter pointed directly at the new theme's tree:

```
node scripts/lint-config.js site/web/app/themes/fieldwork/resources/views/blocks
✓ feature-highlights.yaml
✓ hero.yaml
✓ showreel.yaml
✓ testimonial.yaml
4 files checked, 4 passed, 0 failed
```

Also independently re-parsed all three new YAML files with `yaml.safe_load` (clean) and confirmed `feature-highlights`/`showreel`/`testimonial` are pre-declared in `site/web/app/themes/fieldwork/config/post-types/main.yaml`'s `sections:` allowlist (no edit made there, matching the "Do NOT edit the post-type config" boundary).

## Phase 2 — Browser

Free site. `make up SITE=free` → containers up; `make isAccessible SITE=free` → `OK`. Theme state before test: `fieldwork` inactive, `sage` active — activated `fieldwork` via the Themes screen.

Logged in via `wp-login-flow`, created a page ("SKT-5-3 Evaluator Test"), added all three sections via the free editor's "Add a section" picker (all three appear correctly in the picker: Feature Highlights, Showreel, Testimonial). Populated scalar fields through the real form controls (`eyebrow`/`heading`/repeater `title`+`description` for feature-highlights; `eyebrow`/`reel` for showreel; `attribution` for testimonial; `rating` via the slider, confirmed `aria-valuenow="5"`). The `quote` wysiwyg field required a direct-DOM `tinymce.get(...).save()` workaround to commit text from the Visual-tab iframe (an agent-browser/TinyMCE interaction quirk, not a template defect — Code-tab entry alone did not persist to `_sek_data` on first attempt). The icon sub-field's "Select icon" popover reproduced the same **pre-existing, plugin-wide `svgPath` 404** skt-5-2's evaluator already documented (`Failed to fetch SVG sprite: 404`, screenshot `screenshots/debug-icon-picker.png`) — non-blocking, out of boundary, worked around identically to skt-5-2's precedent by writing compound-field values (`features[].icon`, `gallery`, `deckFile`) directly to `_sek_data` via `wp eval`, matching the vocabulary's demo JSON.

browser_checkpoints:
  - description: "All three new sections appear in the free editor's 'Add a section' picker and accept field input"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-5-3/handoffs/screenshots/debug-icon-picker.png"
  - description: "Preview iframe: all three section roots carry data-section-id (from {!! $sekAttr !!})"
    status: passed
  - description: "Live render, initial state (CSS bundle as shipped by the generator)"
    status: failed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-5-3/handoffs/screenshots/03-feature-highlights-grid.png"
    expected: "feature-highlights renders a 3-column card grid (md:grid-cols-3); showreel renders a 2-col reel + 2x2 gallery grid, per FeatureHighlights.astro/Showreel.astro"
    observed: "Both render as a single stacked column at 1280px viewport width. The compiled CSS bundle (`public/build/assets/app-ClZ4t1cr.css`, timestamped 12:26) predates all three new blade templates (timestamped 12:47-12:48) — classes exclusive to these templates (`md:grid-cols-3`, `lg:grid-cols-3`, `lg:col-span-2`, `grid-cols-2`, `gap-10`, `min-h-28`, `py-28`, …) are entirely absent from it. The generator's 'Validation performed' section does not mention running the theme's asset build."
  - description: "Live render, after evaluator ran `npm run build` (Vite/Tailwind) in the theme root — a gitignored `public/build/` artifact regen, not a source edit"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-5-3/handoffs/screenshots/04-after-css-rebuild.png"
    expected: "3-column feature grid; 2-col reel + 2x2 gallery grid"
    observed: "Both now render correctly matching the pinned designs' structure. Confirms the Phase-2 failure above was a stale-build artifact, not a markup defect — but see the two structural defects below, which a rebuild does NOT fix."
  - description: "feature-highlights/showreel `max-w-6xl` and testimonial `max-w-3xl` width constraint"
    status: failed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-5-3/handoffs/screenshots/04-after-css-rebuild.png"
    expected: "Central content column capped and centred at 72rem (feature-highlights/showreel) / 48rem (testimonial), matching the pinned `.astro` designs and the `mx-auto max-w-*` classes ported into the templates"
    observed: "`max-w-6xl`/`max-w-3xl` are absent from the compiled CSS even after a clean rebuild (confirmed: `grep`/AST-search of the rebuilt `app-QFBTH0wi.css` finds zero occurrences of either selector). Root cause: `node_modules/@relume_io/relume-tailwind/dist/tailwind.config.js` sets `theme.maxWidth` as a full **override** (not `extend`) — `{xxs,xs,sm,md,lg,xl,xxl,full}` — which drops Tailwind's default `3xl`/`6xl` keys entirely. No amount of rebuilding will generate these utilities; the theme's Tailwind config genuinely does not define them. All three of skt-5-3's sections render full-bleed/unconstrained instead of the boxed-width layout the designs show."
  - description: "testimonial `quote` (wysiwyg) large centred pull-quote styling"
    status: failed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-5-3/handoffs/screenshots/02-testimonial-quote-bug.png, 05-gallery-sizing.png"
    expected: "A single styled `<p class=\"... font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-2xl)] leading-snug\">` wrapping `&ldquo;{quote}&rdquo;`, per the header comment and Testimonial.astro"
    observed: "`sek_text($data['quote'])` outputs WP's TinyMCE-wrapped `<p>They handed over...</p>` (wysiwyg fields are stored as HTML, always `<p>`-wrapped for any non-empty entry — this is not an edge case). The template nests that `<p>` inside its own `<p class=\"mt-8 font-...\">`, which is invalid HTML5 (`<p>` cannot contain block content). Confirmed live via `document.querySelector('section.bg-surface').outerHTML`: the browser auto-closes the outer `<p>` at the nested tag, splitting the intended single element into three DOM siblings — `<p class=\"mt-8 font-...\">&ldquo;</p>` (keeps the styling, but only wraps the opening quote mark), a bare `<p>quote text</p>` (the actual quote, in **default** paragraph styling — no display font, no text-2xl, no leading-snug), and a stray `&rdquo;` + empty `<p></p>`. Visually confirmed in `02-testimonial-quote-bug.png`/`05-gallery-sizing.png`: the quote text renders small and left-flowing instead of as the large centred pull-quote."

## Phase 3 — Qualitative Review

**Sweep-table-in-handoff (lesson, verified live, not just read):**
- `features` repeater — populated `{icon:"layout", title:"Design",...}`, `{icon:"code", title:"Build",...}`, `{icon:"life-buoy", title:"Care",...}` via direct `_sek_data` write, reloaded the published page: all three `title`/`description` pairs rendered correctly via `$row['title']`/`$row['description']`; icon column confirmed below.
- `gallery` — populated a 4-item array with `{id,url,alt,thumbnail}`; reloaded: all 4 `<img>` tags rendered with the correct `src` (from `thumbnail`, matching the sweep table's stated fallback logic) and `alt` text. Sweep table's claimed access pattern (`$item['thumbnail']`/`$item['url']`/`$item['alt']`) confirmed correct against live output, not just against `GalleryField.tsx` source as claimed.
- Sweep table is present, correctly formatted (candidate/decision/reason columns, one row per loop), and both cited React components/line ranges are real (spot-checked `RepeaterField.tsx`'s `toExternalEntries`, `GalleryField.tsx`'s `toExternalImages` exist at the stated locations). `sweep-table-in-handoff` is genuinely applied, not performatively cited.

**Icon reconciliation (feature-highlights) — verified live, comment accurate:**
`code` (curated, in `resources/icons/manifest.json`) rendered a real `<svg class="inline-block h-[1em] w-[1em] shrink-0" ...><use href=".../sprite.svg?v=...#icon-code"></use></svg>` — confirmed the `#icon-code` symbol exists in the built sprite. `layout`/`life-buoy` (not curated) rendered an empty glyph box, no `<use>` element at all (matches `icon()`'s `array_key_exists` guard — no dangling `<use href="#icon-layout">` pointing at a non-existent symbol). Header comment's claim matches actual behavior exactly.

**oembed resolution (showreel) — verified both branches live:**
- Guarded-fallback branch: the synthetic demo URL (`https://vimeo.com/76979871`, not a real video) → `wp_oembed_get()` returned `false` → template correctly fell back to a plain `<a>` link, not a raw dump of the URL as an iframe src or similar.
- Happy-path branch: swapped in a real, resolvable URL (`https://www.youtube.com/watch?v=dQw4w9WgXcQ`) → `wp_oembed_get()` returned real oEmbed HTML → template rendered a genuine `<iframe>` inside the `[&_iframe]:h-full [&_iframe]:w-full` wrapper, confirming the theme-side resolution path actually works end-to-end (not just guarded against failure). Confirms network access inside the Docker php-cli container is fine — the fallback path is a correct, intentional guard, not an environment artifact.

**`rating` (testimonial) — verified live:** stored `"5"` (plain number string, not a `"min,max"` band, confirmed via the raw `_sek_data` JSON) rendered as `5 / 5` with 5 filled square glyphs, matching the single-range shape the generator's handoff claims.

**`{!! $sekAttr !!}` / `data-section-id`:** present on the single top-level `<section>` of all three templates by direct grep, and confirmed live: all three preview-iframe section roots carry `data-section-id="<uuid>"` (`SECTION` tag, correct uuids matching each section instance); the published front-end page correctly omits the attribute entirely (matches `SectionRenderService`'s preview-only design, same precedent skt-5-2's evaluator already confirmed).

**Convention adherence (three-part header comment):** present, ordered (config link → field/shape list → threading), terse, on all three templates. Stored shapes copied verbatim from the vocabulary doc (`{icon,title,description}`, `[{id,url,alt,thumbnail}]`, `{id,url,filename,mime}`, number string). The one comment-accuracy gap: none of the three comments name or acknowledge the `quote`/wysiwyg `<p>`-nesting defect described above — the testimonial comment claims "wrapped in literal curly quotes, via sek_text()" without noting that the wrap target is itself a `<p>`, which is exactly the kind of non-obvious threading detail part 3 of the convention exists to flag (kitchen-sink.blade.php's own wysiwyg field already avoids this by using a `<div>`, and the convention explicitly directs authors to note non-literal/conditional renders).

## Findings

1. **[Blocking] `testimonial.blade.php` nests wysiwyg HTML output inside a literal `<p>`, breaking the pull-quote's typography for any real quote value.** See Phase 2 checkpoint above for the full live-DOM evidence. `kitchen-sink.blade.php`'s `ksWysiwyg` field already establishes the fix pattern in this codebase — wrap wysiwyg output in a block-level `<div>` (or `<blockquote>`, which is more semantically correct for a pull-quote), not a `<p>`. The literal curly quotes can stay, just need to move outside/around a non-`<p>` wrapper so the nesting is valid.
   - File: `site/web/app/themes/fieldwork/resources/views/blocks/testimonial.blade.php:23`

2. **[Blocking] `max-w-6xl`/`max-w-3xl` are not valid utilities in this theme's Tailwind config and will never compile, in any of the three new templates.** Root cause: `@relume_io/relume-tailwind`'s `theme.maxWidth` override drops Tailwind's default `3xl`/`6xl` keys. Fix within this task's boundary: swap to arbitrary-value syntax (`max-w-[72rem]` / `max-w-[48rem]`) in the three new templates — consistent with how the templates already use arbitrary-value syntax elsewhere (`text-[length:var(--sek-font-size-xs)]`) and does not require touching shared `tailwind.config.js`. Note: `hero.blade.php` (skt-5-2, already passed) has the identical `max-w-6xl` defect and is out of this task's boundary to fix, but worth flagging forward so it isn't silently propagated into skt-5-4/5/5/6 too.
   - Files: `feature-highlights.blade.php:12`, `showreel.blade.php:17`, `testimonial.blade.php:15`

3. **[Non-blocking, process/documentation] The generator's "Validation performed" section omits the theme's asset build.** As delivered, the live site served a CSS bundle that predated all three new templates (build artifact timestamp 12:26 vs. template timestamps 12:47-12:48) — none of the new templates' exclusive utility classes were compiled, which is what caused the single-column/unstyled render in the first Phase-2 checkpoint above. `npm run build` (Vite, in `site/web/app/themes/fieldwork/`) is a gitignored artifact regen the evaluator ran to unblock testing, mirroring skt-5-2's own precedent of running `npm run build:icons` as a documented validation step. Recommend the generator's re-run explicitly runs and documents this build (and skt-5-4/5/5/6 do the same after authoring their own new blade files), rather than relying on a stale bundle from a prior task.

4. **[Non-blocking, pre-existing, out of boundary]** Icon-picker `svgPath` 404 (`useSvgSprite.tsx` relative-fetch bug) — identical to the finding skt-5-2's evaluator already recorded; not introduced by this task; plugin-wide; correctly worked around via direct `_sek_data` writes for testing purposes.
5. **[Non-blocking, pre-existing, out of boundary]** `lint:config` npm script does not scan the `fieldwork` theme tree at all — same coverage gap skt-5-1/skt-5-2's evaluators recorded.

# Verdict
verdict: iterate
iteration: 1
