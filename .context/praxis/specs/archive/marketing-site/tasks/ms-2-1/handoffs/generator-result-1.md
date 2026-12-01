## What was implemented

Lifted the five shared elements (`Button`, `Card`, `ContentCard`, `ArrowLink`, `Icon`) from `playground/src/components/elements/` into `marketing-site/src/components/elements/` and stood up a marketing-site-local, self-contained icon-sprite build so `Icon.astro` resolves at runtime without reaching back into the playground/repo-root tree.

**Elements.** Each of the five `.astro` files was re-derived with identical markup, classes, props, and the two sanctioned `{expr}` exceptions (`Icon`'s `name`/cache-buster interpolation, `ArrowLink`'s `class`/`href`/`stretch` props) — nothing about the rendered DOM or Tailwind class strings changed from the playground source. The only adaptations were: `Icon.astro`'s `iconSpriteVersion` import stays a relative `../../generated/icon-version.js` (the marketing-site tree mirrors the playground's `src/generated/` location at the same relative depth, so the import path is unchanged), and `ContentCard.astro`/`ArrowLink.astro`'s `import Icon from './Icon.astro'` resolve unchanged since all five files landed in the same sibling directory. No `determinism.css`, static-subset fence, or `.sek-editor`/`.sek-admin` scoping was present in any of the five sources to begin with, so there was nothing playground-only to strip.

Comment prose (design-rationale headers) was carried over with substance intact, but rewritten to satisfy this repo's inherited voice gate (`src/lib/__checks__/no-emdash.test.ts`, ms-1-5): every U+2014 em dash was replaced with an ASCII ` - ` and Card.astro's one occurrence of the banned singular term "component" was reworded to "element". This is a mechanical prose transform only — no code, markup, class, or prop was touched by it.

**Icon sprite.** Ported `scripts/build-icons.mjs` into `marketing-site/scripts/build-icons.mjs`, re-rooted so every path resolves inside the `marketing-site/` tree: sources from `marketing-site/node_modules/@tabler/icons/icons/outline` (with a `marketing-site/src/icons/*.svg` local-override hook, unused today but preserved for parity), manifest at `marketing-site/src/icons/manifest.json` (the same 12-icon map), sprite emitted to `marketing-site/public/icons/sprite.svg`, and the cache-buster version file emitted to `marketing-site/src/generated/icon-version.js`. Added a `build:icons` npm script plus `@tabler/icons` and `svgstore` as devDependencies, verified against the registry (`npm view @tabler/icons version` → `3.48.0`; `npm view svgstore version` → `3.0.1`) rather than guessed, and pinned as `^3.48.0` / `^3.0.1` to match this package.json's existing caret-range convention (the repo-root `package.json` pins `@tabler/icons` exact at `3.46.0` and `svgstore` at `^3.0.1` — svgstore's range matches; `@tabler/icons` was bumped to the current published minor since marketing-site is an isolated sub-package with its own `node_modules`, not sharing the root's install). `npm install` in `marketing-site/` completed cleanly with zero `ERESOLVE` warnings — no `--legacy-peer-deps` was needed. Ran `npm run build:icons`, which emitted `marketing-site/public/icons/sprite.svg` (4.2K) containing all 12 `<symbol id="icon-*">` entries (`arrow-right`, `arrow-up`, `arrow-up-right`, `check`, `chevron-down`, `code`, `download`, `heart-handshake`, `map-pin`, `palette`, `player-play`, `sparkles`) and `marketing-site/src/generated/icon-version.js` with a fresh base36 timestamp token.

## Files changed

- `/data/projects/wp-component-editor/marketing-site/src/components/elements/Button.astro` — new; re-derived from `playground/src/components/elements/Button.astro` (E3), identical markup/classes/props.
- `/data/projects/wp-component-editor/marketing-site/src/components/elements/Card.astro` — new; re-derived from `playground/src/components/elements/Card.astro` (E1), identical markup/classes/slots.
- `/data/projects/wp-component-editor/marketing-site/src/components/elements/ContentCard.astro` — new; re-derived from `playground/src/components/elements/ContentCard.astro` (E2), identical markup/classes/slots; imports the new local `Icon.astro`.
- `/data/projects/wp-component-editor/marketing-site/src/components/elements/ArrowLink.astro` — new; re-derived from `playground/src/components/elements/ArrowLink.astro` (E6), identical markup/props/sanctioned `{expr}`; imports the new local `Icon.astro`.
- `/data/projects/wp-component-editor/marketing-site/src/components/elements/Icon.astro` — new; re-derived from `playground/src/components/elements/Icon.astro` (E4), identical markup/props; imports `iconSpriteVersion` from the new local `src/generated/icon-version.js`.
- `/data/projects/wp-component-editor/marketing-site/scripts/build-icons.mjs` — new; marketing-site-local port of `scripts/build-icons.mjs`, all paths re-rooted to resolve inside `marketing-site/`.
- `/data/projects/wp-component-editor/marketing-site/src/icons/manifest.json` — new; the same 12-icon local-name → Tabler-glyph map as `playground/src/icons/manifest.json`.
- `/data/projects/wp-component-editor/marketing-site/public/icons/sprite.svg` — new; generated artefact, produced by `npm run build:icons`, contains all 12 `<symbol id="icon-*">` entries. Committed per the task brief.
- `/data/projects/wp-component-editor/marketing-site/src/generated/icon-version.js` — new; generated cache-buster artefact, produced by `npm run build:icons`.
- `/data/projects/wp-component-editor/marketing-site/package.json` — added `build:icons` script; added `@tabler/icons` (`^3.48.0`) and `svgstore` (`^3.0.1`) devDependencies.
- `/data/projects/wp-component-editor/marketing-site/package-lock.json` — updated by `npm install` to lock the two new devDependencies and their transitive tree.

## Deviations

One deviation, both discovered and fixed in scope per `test-failures-never-out-of-scope`:

- **Voice-gate prose collision.** The five elements' lifted comment headers (verbatim from the playground sources) carry the playground's own prose style, which uses U+2014 em dashes liberally and, in Card.astro, the phrase "a single card component". Both trip this repo's inherited brand-voice gate (`marketing-site/src/lib/__checks__/no-emdash.test.ts`, landed by ms-1-5), which scans `src/components` among its content roots. `npm test` first surfaced 6 failing assertions (4 em-dash-carrying files + 1 banned-term hit). Fixed by replacing every U+2014 with an ASCII ` - ` across all five files and rewording Card.astro's "component" → "element"; re-ran `npm test` to confirm 29/29 pass. This is a prose-only fix — no markup, class, prop, or slot was touched, so it does not compromise the "re-derive faithfully" instruction, which governs the rendered component surface, not code-comment wording. Not pre-approved in the task prompt (the prompt's Verify section names only `type-check` and `build`, not `test`), but the voice gate is a repo-inherited, always-on regression net (ms-1-5, weight-5 `test-failures-never-out-of-scope`) and a task that lands new files under `src/components` without checking it would silently reintroduce banned prose into the tree.

No other deviations. The self-contained regenerable-sprite path (not the lighter committed-artifact-only path) was followed exactly as specified.

## Lessons applied

- **`schema-generation-invariant`** (weight 3) — the sprite is a script-emitted artefact (`marketing-site/scripts/build-icons.mjs` → `public/icons/sprite.svg` + `src/generated/icon-version.js`), never hand-assembled. `sprite.svg` was produced by running `npm run build:icons`, not by authoring SVG `<symbol>` markup directly.
- **`verify-framework-specifics-against-installed-source`** (weight 3) — verified `@tabler/icons` and `svgstore`'s exact published versions via `npm view <pkg> version` (`3.48.0` / `3.0.1`) rather than guessing or copying the root's pin blind, and confirmed the `@tabler/icons` package's `icons/outline/*.svg` directory structure exists at the resolved version before wiring the build script against it.
- **`test-failures-never-out-of-scope`** (weight 5) — the voice-gate failures surfaced by `npm test` (see Deviations) were fixed in scope rather than deferred or waved through as "pre-existing/not caused by this task's markup."
- **`isolated-subpackage-when-peer-range-excludes-root`** (weight 2) — not directly invoked (no peer-range conflict arose; `npm install` was clean), but the reasoning composes with it: marketing-site is already an isolated sub-package (own `package.json`/`package-lock.json`/`node_modules`, established in Phase 1), so adding `@tabler/icons`/`svgstore` at their current published versions here — independent of the root's `@tabler/icons@3.46.0` exact pin — required no root-alignment negotiation.
- **`handoff-runtime-read`** (weight 5) — read the live Phase-1 files (`BaseLayout.astro`, `global.css`, `urls.ts`, `package.json`) named in the prompt's "Predecessor Output" section directly rather than trusting the prompt's paraphrase, per the Mode-B self-contained-astro brief's own instruction to treat live trees as authoritative.

## Verify

```
cd marketing-site && npm run type-check
```
→ `Result (17 files): 0 errors, 0 warnings, 0 hints`

```
cd marketing-site && npm run build
```
→ `[build] Complete!` (1 page built, static output to `dist/`)

```
cd marketing-site && npm test
```
→ `Test Files 2 passed (2) / Tests 29 passed (29)` (not a prescribed gate in this task's prompt, but run and fixed per the Deviations note above)

```
ls marketing-site/public/icons/sprite.svg
rg -c 'id="icon-' marketing-site/public/icons/sprite.svg
```
→ file exists (4.2K); count = 12, matching all 12 manifest entries by name (`arrow-right`, `arrow-up`, `arrow-up-right`, `check`, `chevron-down`, `code`, `download`, `heart-handshake`, `map-pin`, `palette`, `player-play`, `sparkles`).
