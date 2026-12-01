# Generator — skt-5-2: Sage Hero block (establishes the commented-template convention)

You are a generator authoring the **Hero** section of the Fieldwork showcase in the new Sage theme skt-5-1 scaffolded. This is the block where the **commented-template convention becomes concrete**: the three-part header comment you write here is the canonical exemplar that skt-5-3 … skt-5-6 will mirror across the other eleven sections. Get the comment right and get the field threading right — both are the pattern.

Working directory: `/data/projects/wp-component-editor/`.

## Deliverables

In the new Fieldwork theme (confirm its exact path from skt-5-1's handoff — the default is `site/web/app/themes/fieldwork/`):

1. `resources/views/blocks/hero.blade.php` — the Hero Blade template, carrying the three-part header comment and threading the eight Hero fields into the pinned design's markup.
2. `resources/views/blocks/hero.yaml` — the section config: `label`, `handle: hero`, `templatePath: blocks.hero`, `category`, `icon`, and the eight `fields[]` entries (matching the vocabulary's field list, with types and labels). Mirror the shape of an existing section config (`site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` is the reference).
3. Demo values. **What "wired" means in Phase 5:** real media/attachments do not exist yet (the vocabulary's attachment ids like `101` are synthetic; provisioning real media is Phase 7's importer), so you do NOT bake attachment ids or live content as field defaults. Instead: (a) make the vocabulary doc's Hero demo-content JSON the documented source of truth for the values (record it in your handoff so the evaluator enters the same values), and (b) if the section YAML supports simple scalar field defaults (eyebrow/headline/intro text), you may seed those so the block is legible when first added — but image/link/compound fields are populated at test time, not defaulted. The block must render correctly whether fields are empty (placeholder) or populated.

**Section registration:** the `hero` handle is already in the fieldwork post-type config's `sections:` allowlist (skt-5-1 pre-declared all twelve handles). Do NOT edit the post-type config — author only `hero.blade.php` + `hero.yaml`. If, at runtime, `hero` is somehow not addable in the editor, check skt-5-1's handoff for how the allowlist was declared before touching any config.

## The three sources — read all three at runtime

1. **The convention doc** — `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`. Its "Worked example — Hero block" (the Blade block around lines 85-103) is the exact header-comment shape to produce, extended to Hero's full eight-field set. The comment has three parts in fixed order: **config link** (one line: `hero.yaml`, section `hero` in `.sek.yml`), **field + data-shape list** (`<fieldHandle>  <type>  <stored shape>`, one line per field), **inline threading** (where each field lands / which helper threads it / which sub-key of a compound is read). Terse and accurate, not verbose — read the "terseness discipline" section and honour it.
2. **The vocabulary doc** — `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md`, section 1 (Hero). It pins the eight fields, their types, their stored `_sek_data` shapes, and the demo content. Fields: `eyebrowIcon` (icon), `eyebrow` (text), `headline` (text), `intro` (wysiwyg), `backdropImage` (image), `primaryCta` (link, `{label,type,url,page,pageTitle,anchor,target}`), `sectionPadding` (block-padding, `[{breakpoint,start,end}]`), `sectionId` (hidden, config-set anchor id). Copy stored shapes into the header comment **verbatim** from this doc — a reader must not have to open kitchen-sink or the vocabulary to know a field's shape.
3. **The pinned design** — `playground/src/components/sections/starterkit/Hero.astro`. This is the appearance (settled, out of scope to re-decide): a full-bleed band, split text-left / image-right, eyebrow + display headline + intro + one dark pill primary CTA + backdrop image tile. Port its Tailwind classes and SEK design tokens (`var(--sek-*)`) into the Blade template, replacing the baked copy with field threading. The tokens/fonts resolve through the theme's CSS + font loading that skt-5-1 set up — the markup carries the classes, the theme provides the tokens.

## Threading rules

- Emit `{!! $sekAttr !!}` on the **top-level** `<section>` element — the preview fragment-swap depends on it. (See `cta-1.blade.php` for the exact `<section ...{!! $sekAttr !!}>` shape.)
- `sectionId` (hidden) → the section's `id` attribute (`id="{{ $data['sectionId'] ?? 'hero' }}"`).
- `headline`, `intro` → `{!! sek_text($data['...'] ?? '') !!}` (wysiwyg/text go through `sek_text()`).
- `backdropImage` → `sek_image($data['backdropImage'] ?? '', ...)` — remember `image` stores a bare attachment id.
- `primaryCta` → read the sub-keys: `href="{{ $data['primaryCta']['url'] ?? '#' }}"`, label via `sek_text($data['primaryCta']['label'] ?? '')`. Name in the comment that only `.url` and `.label` are read, not the whole object.
- `eyebrow` → the uppercase eyebrow label.
- `eyebrowIcon` (icon) → **reconcile the symbol.** The demo value is `compass`, which is NOT one of skt-4-2's 12 curated symbols (`arrow-right, arrow-up, arrow-up-right, check, chevron-down, code, download, heart-handshake, map-pin, palette, player-play, sparkles`), and the pinned `Hero.astro` does not literally draw the eyebrow glyph (the vocabulary notes this). Resolve it honestly one of three ways, and record which in the handoff: (a) map the demo value to an existing sprite symbol; (b) add `compass` to the theme's icon manifest and rebuild the sprite; (c) if the design genuinely does not draw the eyebrow glyph, thread it minimally (or omit from visible markup) and still list the field in the header comment with an accurate threading note. Use skt-5-1's `icon($name)` helper if you render it. Whatever you choose, the header comment must describe what the template actually does — this is the first live test of A6 (comments stay accurate).
- `sectionPadding` (block-padding) → responsive vertical section spacing; thread it as the design's padding allows, and name it in the comment even if the pinned design uses fixed padding.

## Predecessor: skt-5-1 (theme scaffold)

Read `.context/praxis/specs/starterkit-themes/tasks/skt-5-1/handoffs/generator-result-*.md` (latest) at runtime before writing (`handoff-runtime-read`). It is authoritative for: the theme's exact directory name (skt-5-1 had latitude on the name), the helper names and call shapes (`icon()`, `sek_image()`, `sek_text()` and the static-map helper), the `.sek.yml`/`blocks/` layout, and how the Tailwind tokens/fonts are provided. Do not assume the default paths if the handoff says otherwise.

## Boundaries

Author only the Hero block (template + YAML + demo wiring) in the new theme. Do not author the other eleven sections. Do not edit the existing `site/web/app/themes/sage/` theme or the plugin. Do not run git. You do not run validations — the evaluator does. If adding `compass` to the theme sprite requires a manifest edit + rebuild, that is in scope for this block and belongs in your handoff.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): what was implemented, files changed, deviations (name the eyebrowIcon reconciliation choice and any sprite/manifest change explicitly), lessons applied (`lessons` array is empty — state that; note `handoff-runtime-read` was load-bearing if you re-located skt-5-1's actual helper/path shapes). State clearly that this block's header comment is the convention exemplar for skt-5-3 … skt-5-6 and confirm it matches the convention doc's three-part shape.

After completing the work, write a process reflection to `handoffs/process-reflection-generator.md` (`.context/praxis/templates/handoff/process-reflection.md`).
