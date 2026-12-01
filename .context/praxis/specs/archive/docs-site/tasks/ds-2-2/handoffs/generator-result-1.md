## What was implemented

A reusable `Premium` product-tier marker for the docs, built as two thin Astro components wrapping Starlight's built-in `<Badge>` and `<Aside>` — the recommended shape (b) from the task prompt (`Premium.astro` + `PremiumAside.astro`), not the single-component-with-a-prop shape (a) or the bare-convention shape (c).

- **`Premium.astro`** — the inline shape. Wraps `<Badge text="Premium" variant="default" size="small" />` with no props of its own, so every inline marker in the docs is byte-identical. Authors use it as `<Premium />` next to a heading or inside a list item.
- **`PremiumAside.astro`** — the block shape. Wraps `<Aside type="note" title="Premium"><slot /></Aside>`, so every premium callout has the same fixed title; the page author supplies the body via the default slot.

Both components inherit the SEK brand skin for free, because they wrap Starlight's own `<Badge>`/`<Aside>` rather than hand-rolling markup or colour — `docs-site/src/styles/skin.css` (ds-1-2) already remaps the `--sl-*` theme variables these built-ins consume, and neither new file introduces a bespoke colour value or a fabricated dark ramp.

A demo/usage page (`premium-badge-demo.mdx`) renders both shapes: an inline `<Premium />` next to an `### heading` and inside a list item, plus a `<PremiumAside>` block with one sentence of tier-label-safe body copy ("This feature ships in the premium download."). It is a self-standing route at `docs-site/src/content/docs/premium-badge-demo.mdx` — not under a `_`-prefixed segment, not depending on ds-2-1's sidebar stub tree, and not wired into `astro.config.mjs`'s sidebar (so it currently builds a live route but does not appear in the reader-facing nav).

Before writing any code, the exact Starlight 0.42.0 component API was confirmed against the installed package source (not memory, not WebFetched prose) — see Deviations/verification below for specifics.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/components/Premium.astro` — new. Inline badge wrapper; fixed `text="Premium"`, `variant="default"`, `size="small"`, no props.
- `/data/projects/wp-component-editor/docs-site/src/components/PremiumAside.astro` — new. Block aside wrapper; fixed `type="note"`, `title="Premium"`, body via default slot.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/premium-badge-demo.mdx` — new. Demo/reference page exercising both shapes. **Intended fate: does not survive as reader-facing content as-is.** It is a copy-paste reference for future authors and a build-exercising smoke page, explicitly not wired into the sidebar. The consistency sweep (ds-9-1) or the content phases (5–8) should either fold its two usage snippets into a real "authoring conventions" doc (e.g. a contributing page) or delete it once the idiom is in active use elsewhere — left as-is it is an intentional, temporary orphan, not a silent one.

No other files were touched. `astro.config.mjs`, `skin.css`, and ds-2-1's 31 stub `.mdx` files are unmodified.

## Deviations

None from the recommended thin-wrapper approach — built (b), the two-component shape the prompt named as an example.

On the Starlight component-import API: matched expectation, confirmed rather than assumed. Read directly from `docs-site/node_modules/@astrojs/starlight/dist/`:
- `components.ts` confirms the import path: `import { Badge, Aside } from '@astrojs/starlight/components';`.
- `user-components/Badge.astro` + `schemas/badge.js`: `Badge` props are `{ text: string; variant?: 'note'|'danger'|'success'|'caution'|'tip'|'default' (default 'default'); size?: 'small'|'medium'|'large' (default 'small'); class?: string }` plus passthrough `HTMLAttributes<'span'>`.
- `user-components/Aside.astro` + `integrations/aside-utils.js`: `Aside` props are `{ type?: 'note'|'tip'|'caution'|'danger' (default 'note'); title?: string; icon?: StarlightIcon }`. Note `Aside`'s variant enum does NOT include `'default'` (unlike `Badge`'s) — `PremiumAside.astro` therefore fixes `type="note"`, the most neutral/informational of the four available variants, since "Premium" is a tier label, not a warning or a tip.

This confirms the ds-2-1 precedent (`verify-framework-specifics-against-installed-source`, applied there via the sidebar/badge zod schema) generalises cleanly to the component-API surface.

## Product-tier-label compliance

The visible/default text in both components is exactly `Premium` (badge) and `Premium` as the aside title with body "This feature ships in the premium download." — a bare product-tier label and nothing more. Neither component nor the demo page names build flags, build profiles, feature-flag groups, `global.yaml` gating, cross-plugin mechanics, or a licensing/activation layer anywhere in rendered/visible copy.

Self-audit grep (run from `docs-site/`):

```
rg -in 'build-profile|feature.flag|global\.yaml|licen|activation|section-editor-kit-pro' src/components src/content/docs/premium-badge-demo.mdx
```

Result: 4 matches, all inside code-comment header blocks in `Premium.astro` and `PremiumAside.astro` (not rendered output) — and all of them are the guardrail comments themselves, restating the constraint ("Do not add build-flag, feature-flag, gating, cross-plugin, or licensing wording to the label") for future maintainers. These are intentional, self-justifying developer-facing notes, not visible copy; no forbidden term appears in any user-facing string, prop value, or slot content. The demo page (`premium-badge-demo.mdx`) itself returned zero matches.

## Validation results

- **`docs-build`**: `cd docs-site && npm run build` — exit code 0. `docs-site/dist/` produced; 34 pages built including `dist/premium-badge-demo/index.html` (new route successfully emitted; not present before this task). Pre-existing `[WARN] Entry docs → 404 was not found` warning is unrelated baseline noise (present before this task, tied to the `404.html` special route, not to anything touched here).
- **HTML inspection** of `dist/premium-badge-demo/index.html` confirms both shapes rendered:
  - Inline: `<span class="sl-badge default small ...">Premium</span>` appears twice — once next to the `<h3>` heading, once inside the list item.
  - Block: `<aside aria-label="Premium" class="starlight-aside starlight-aside--note">...<p class="starlight-aside__title" ...>...Premium</p><div class="starlight-aside__content"><p>This feature ships in the premium download.</p></div></aside>`.
- **`git status --porcelain`** (repo root) shows exactly two new paths: `docs-site/src/components/` and `docs-site/src/content/docs/premium-badge-demo.mdx`. No edits to `astro.config.mjs`, `skin.css`, or any ds-2-1 stub; nothing under `docs-site/node_modules/` or `docs-site/dist/` (both gitignored).

## Lessons applied

No lessons were prescribed for this task (`lessons: []` in `tasks/index.yaml`). The `verify-framework-specifics-against-installed-source` discipline (established at weight 3 in `ds-1-review`, reapplied by `ds-2-1`) was followed anyway as good practice — see Deviations section for the specific source files read.
