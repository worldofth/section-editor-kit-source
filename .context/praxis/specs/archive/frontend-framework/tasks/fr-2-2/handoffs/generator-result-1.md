# Generator Result — fr-2-2

## What was implemented

Built the navigation device that completes Phase 2 (Playground infrastructure): a generator script
that scans the `playground/` tree and writes the `target → page → variant` nav shell to
`playground/index.html` (replacing fr-2-1's placeholder), plus a determinism config that neutralises
CSS transitions/animations globally and documents the companion fixed-capture-viewport convention.

**Predecessor runtime read (handoff-runtime-read).** Before writing anything I read fr-2-1's
`generator-result-1.md` and all five live `playground/` files (`vite.config.ts`, `index.html`,
`playground.css`, `website/home/variant-a.html`, `website/home/variant-b.html`). The live tree matched
the handoff's description exactly — served entry is `playground/index.html` via `root: __dirname` in
`playground/vite.config.ts`; the stylesheet chain is `@import "tailwindcss"` → generated token layer →
a plain `@theme` block; the sample fixture is `playground/website/home/variant-a.html` and
`variant-b.html`, i.e. target `website`, page `home`, variants `variant-a`/`variant-b`. This confirmed
(rather than contradicted) the prompt's description, but the read was load-bearing for one concrete
decision: it told me the fixture's actual directory shape (`<target>/<page>/<variant>.html`, exactly
three levels deep under `playground/`) that the nav-generator script needed to scan for — a shape the
task prompt names in prose ("target → page → variant") but does not pin to a literal path pattern.

**Nav-generation approach: on-demand script, wired into `design:dev` as a pre-step (not a Vite plugin,
not a one-off static file).** New `scripts/generate-playground-nav.mjs` scans `playground/` for
directories two levels deep — every visible top-level directory under `playground/` is a *target*,
every visible directory inside a target is a *page*, every `*.html` file inside a page directory is a
*variant* (filename minus extension is the variant name) — and writes `playground/index.html` as a
generated artefact carrying a nested `<ul>` tree of links. Non-directory entries at the top level
(`index.html`, `playground.css`, `determinism.css`, `vite.config.ts`) are excluded automatically by the
directory filter, so no reserved-name list is needed. `npm run design:nav` runs the script standalone;
`npm run design:dev` was changed to `npm run design:nav && vite --config playground/vite.config.ts` so
the index is regenerated fresh every time the dev server starts, keeping it in sync with whatever
variants exist on disk without a human remembering a separate step. I chose this over (a) a Vite
`transformIndexHtml` plugin hook — more code for the same effect, and the resulting nav would only
exist at request time, not as an inspectable on-disk artefact a human or agent-browser could
open directly without the dev server running — and (b) a hand-authored static file — would silently
drift the moment a new target/page/variant is added, which is exactly the risk the task calls out
("keeps the index in sync with the `website/` target's actual variant files"). The generated file
carries a `GENERATED FILE — do not hand-edit` HTML comment naming the regeneration command, mirroring
this project's existing generated-artefact convention (`tokens.generated.css`,
`*.schema.json`) per the `schema-generation-invariant` pattern, though that lesson was not itself
prescribed for this task.

**Dual-consumer addressing (spec assumption A3).** The generated nav is one artefact serving both
consumers: a human clicks through nested `<h2>`/`<h3>`/`<a>` elements to roam, and each `<a>` resolves
to a stable, predictable static file at `./<target>/<page>/<variant>.html` — e.g.
`./website/home/variant-a.html` — which is also printed as plain text next to each link. This satisfies
the prompt's "construct the target route without scraping the page" requirement via the plain-nested-path
option it names (rather than a `#/hash-route`): the route *is* the file path fr-2-1's serve already
exposes, and the convention (`playground/<target>/<page>/<variant>.html`) is documented directly in an
HTML comment at the top of the generated file, so agent-browser can navigate straight to any variant's
URL by name without needing the nav page to resolve it dynamically.

**Determinism config.** New `playground/determinism.css`, imported by `playground/playground.css`
(`@import "./determinism.css";`, placed after the `tailwindcss` import per CSS's the
imports-must-precede-rules constraint) — applies unconditionally to every element:
`animation-duration`, `animation-delay`, `transition-duration`, `transition-delay` all zeroed, and
`scroll-behavior: auto`, all `!important`. Applied unconditionally rather than gated behind
`@media (prefers-reduced-motion: reduce)`: this playground has exactly two consumers (a human clicking
through, and agent-browser's headless capture), and headless browser contexts do not reliably carry the
OS `prefers-reduced-motion` signal by default, so a media-query gate would silently fail to fire under
the automated-capture consumer the config exists to serve. Because every variant page already links
`playground.css` (fr-2-1's existing convention, unchanged), the determinism rules apply to every current
and future variant with zero per-page opt-in. The fixed-viewport half of research §3's determinism
hygiene lives in the browser tool rather than page content (`agent-browser set viewport 1280 800`), so
it is documented — in `determinism.css`'s header comment and in the generated `index.html`'s header
comment — as the operational companion rather than implemented as CSS. Variant content itself is
already static/seeded (fr-2-1's fixture HTML has no time-varying or random content; confirmed by
re-reading both variant files), so no additional seeding mechanism was needed.

## Files changed

- `/data/projects/wp-component-editor/scripts/generate-playground-nav.mjs` — new. Scans
  `playground/<target>/<page>/<variant>.html`, builds the nav tree, writes `playground/index.html`.
  Plain ESM (`node:fs`, `node:path`), matching the style of the existing `scripts/generate-tokens.mjs` /
  `scripts/generate-schema.js` generators. Not covered by `tsconfig.node.json`'s `include` array or by
  ESLint's `**/*.{ts,tsx}` file glob (same as the other `scripts/*.js`/`*.mjs` generators) — no
  type-check/lint surface added.
- `/data/projects/wp-component-editor/playground/determinism.css` — new. Unconditional
  animation/transition/scroll-behaviour neutralisation (`*, *::before, *::after`), with a header comment
  documenting the companion fixed-viewport / `prefers-reduced-motion` agent-browser commands and citing
  research §3.
- `/data/projects/wp-component-editor/playground/playground.css` — added
  `@import "./determinism.css";` immediately after the existing `@import "tailwindcss";` line. No other
  change; the existing `@theme` map and `body` rule are untouched.
- `/data/projects/wp-component-editor/playground/index.html` — regenerated (overwrites fr-2-1's
  placeholder, per fr-2-1's own inline comment "fr-2-2 replaces this with the generated
  target/page/variant nav shell"). Now the generated nav shell: header comment documenting the
  generation command, direct-route convention, and capture-determinism guidance; a `<nav>` tree listing
  target `website` → page `home` → variants `variant-a`/`variant-b`, each linking to its actual static
  file (`./website/home/variant-a.html`, `./website/home/variant-b.html`).
- `/data/projects/wp-component-editor/package.json` — added `"design:nav": "node
  scripts/generate-playground-nav.mjs"` to the `scripts` block; changed `"design:dev"` from
  `"vite --config playground/vite.config.ts"` to `"npm run design:nav && vite --config
  playground/vite.config.ts"` so the nav regenerates fresh on every dev-server start. No other script,
  dependency, or devDependency entries touched; verified the file still parses as valid JSON after the
  edit.

No changes to `playground/vite.config.ts` (the `server.watch.ignored: ['**/site/**']` ELOOP guard is
untouched, per the Phase 2 constraint), the root `vite.config.ts`, `tsconfig.node.json`, or the sample
fixture files (`playground/website/home/variant-a.html`, `variant-b.html`).

## Deviations

None from the task prompt's requirements. The prompt explicitly left the nav-generation mechanism and
the determinism mechanism as open design decisions for the generator to resolve and record — both are
documented above (on-demand script wired as a `design:dev` pre-step; unconditional CSS neutralisation
plus a documented fixed-viewport browser-tool convention) rather than being deviations from a specified
approach, since the prompt named no specific approach to deviate from.

## Coordination notes

This task edits two files fr-2-1 created (`playground/index.html`, `playground/playground.css`), but
both edits are exactly what fr-2-1's own handoff and inline comments anticipated and explicitly deferred
to fr-2-2: fr-2-1's `index.html` placeholder carried an inline comment stating "fr-2-2 replaces this
with the generated target/page/variant nav shell; keep this simple and let fr-2-2 own the nav," and
`playground.css` was extended with a single new `@import` line rather than forked or restructured — the
existing `@theme` map, token import, and `body` rule fr-2-1 authored are unchanged. No sibling-task
coordination gap or cross-task prerequisite surfaced.

## Lessons applied

- **`handoff-runtime-read`** (weight 5, prescribed): read fr-2-1's `generator-result-1.md` and all five
  live `playground/` files before writing any code, per the task's "Predecessor Output" section. The
  live tree matched the handoff's description with no drift, but the read was load-bearing for pinning
  the exact directory-depth shape (`playground/<target>/<page>/<variant>.html`) the nav-generator script
  scans for — the task prompt names the shape in prose ("target → page → variant") without a literal
  path pattern, and the fixture's actual on-disk layout (confirmed by reading
  `playground/website/home/variant-a.html`'s and `variant-b.html`'s paths directly, not by trusting the
  prompt's `playground/website/` mention alone) is what the script's `listDirs`/`listVariants` two-level
  scan is built against. Cited per the task's "cite in the handoff how it fired" instruction.

The `lessons` array in `tasks/index.yaml` for `fr-2-2` contains exactly this one entry
(`[handoff-runtime-read]`); no other prescribed lessons were omitted.
