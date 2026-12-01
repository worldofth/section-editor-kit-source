# Generator Result — ms-1-4 (iteration 1)

## What was implemented

Built the two site-wide integration points the task names: the shared page shell
(`BaseLayout.astro`) and the single external-URL config module (`src/config/urls.ts`), then
wired the ms-1-1 placeholder page through the layout so both are exercised by the build
rather than sitting dead.

Before writing anything I read the live predecessor handoff
(`.context/praxis/specs/marketing-site/tasks/ms-1-2/handoffs/generator-result-1.md`) to
confirm where `global.css` lives (`marketing-site/src/styles/global.css`, a local copy of
tokens plus a Tailwind v4 `@theme` map, imported nowhere yet except the placeholder page)
and how ms-1-2 left `astro.config.mjs` and `index.astro`. I then read the live
`marketing-site/astro.config.mjs` and `marketing-site/src/pages/index.astro` directly rather
than trusting the task prompt's paraphrase, and confirmed `site` was already wired to
`process.env.SITE_URL ?? 'https://example.invalid'` by ms-1-2's own build-fix work (deviation
3's scope was mostly already satisfied; I only added a clarifying comment, see Deviations).
I also read `.context/praxis/research/marketing-site-research.md` §7 (the settled
BaseLayout/`Astro.site` shape and the single-swap-point decision) and `docs-site/astro.config.mjs`
for the reference config pattern — docs-site doesn't set `site` at all (Starlight handles its
own base internally), so I used the research doc's §7 idiom rather than mirroring docs-site.

**`src/config/urls.ts`** — a plain typed module (no framework imports) exporting four named
consts: `siteUrl`, `docsUrl`, `wpOrgUrl`, `freemiumUrl`. Each reads
`import.meta.env.<VAR> ?? '<placeholder>'`. Placeholder hosts use the `example.invalid` /
`docs.example.invalid` / `wordpress-org.example.invalid` / `freemium.example.invalid` pattern
(RFC 2606 `.invalid` TLD) so an un-swapped default is structurally impossible to mistake for
a real destination.

**`src/env.d.ts`** — new file, not named as a deliverable in the task prompt but required to
make `urls.ts` type-check under the project's `astro/tsconfigs/strict` preset. Astro's own
`ImportMetaEnv` interface (`node_modules/astro/client.d.ts`) declares only `SITE` and
`ASSETS_PREFIX`; without a declaration-merged augmentation, `import.meta.env.SITE_URL` (and
the other three keys) would be a TS error ("Property does not exist"), and `astro check`
would fail the task's own named gate. I added the four keys as an `interface ImportMetaEnv`
augmentation (global ambient merge, standard Astro idiom) rather than widening to an index
signature, so a future fifth URL added to `urls.ts` without a matching `env.d.ts` entry still
fails type-check loudly instead of silently typing as `any`.

**`src/layouts/BaseLayout.astro`** — the shared shell. `export interface Props` types `title`
and `description` as required, `ogImage` and `noindex` as optional, per the prompt's explicit
instruction. `<head>` derives `canonicalURL` and `ogImageURL` from `new URL(Astro.url.pathname,
Astro.site)` (not from `urls.ts`'s `siteUrl` — the prompt names `Astro.site` specifically as
the canonical/OG source, and `Astro.site` is itself populated from `SITE_URL` by
`astro.config.mjs`, so both paths trace back to the same env var without duplicating the
derivation logic). Emits `<meta name="robots" content="noindex">` only when `noindex` is
true, `<title>`/`<meta name="description">` from props, and the four standard OG tags
(`og:type`, `og:title`, `og:description`, `og:url`, conditional `og:image`). Imports
`../styles/global.css` once, at the layout level, so every page inheriting `BaseLayout`
picks up the token/utility layer without re-importing it per page. Provides a default
`<slot />` for body content and a named `<slot name="head" />` for per-page head additions.
Left an inline HTML comment (`<!-- ms-1-3 adds <Font> tags here. -->`) immediately above the
head slot as a structural marker for ms-1-3, per the task's instruction to keep the head
"structured so ms-1-3 can add `<Font>` tags without restructuring" — I did not add any font
tags myself.

**`astro.config.mjs`** — confirmed `site: process.env.SITE_URL ?? 'https://example.invalid'`
was already correct (ms-1-2 added it while making the Tailwind build non-vacuous); added only
an explanatory comment naming it as the single swap point and cross-referencing
`BaseLayout`'s canonical/OG derivation, since the prompt asked me to "confirm and refine if
needed" and the existing line had no comment explaining why it exists. No functional change.

**`src/pages/index.astro`** — rewritten to import and use `BaseLayout` instead of hand-rolling
its own `<html>`/`<head>`/`<body>` shell. Passes brand-neutral, em-dash-free `title` and
`description` props; body content is unchanged (`<h1 class="text-primary">Marketing Site</h1>`),
still exercising the Tailwind token chain ms-1-2 verified. The page no longer imports
`global.css` directly (that import moved into `BaseLayout`, avoiding a double import once a
second page exists).

## Files changed

- `/data/projects/wp-component-editor/marketing-site/src/config/urls.ts` — new: the single
  external-URL surface (`siteUrl`, `docsUrl`, `wpOrgUrl`, `freemiumUrl`), each an
  `import.meta.env.<VAR> ?? '<placeholder>'` plain typed export.
- `/data/projects/wp-component-editor/marketing-site/src/env.d.ts` — new: `astro/client`
  reference plus an `ImportMetaEnv` declaration-merge augmentation declaring the four env
  var keys `urls.ts` reads, so `astro check` type-checks `import.meta.env.SITE_URL` etc.
  without error.
- `/data/projects/wp-component-editor/marketing-site/src/layouts/BaseLayout.astro` — new:
  the shared page shell with typed `Props` (`title`, `description` required; `ogImage`,
  `noindex` optional), canonical/OG derived from `Astro.site`, conditional
  `noindex` robots meta, `global.css` import, default + named `head` slots.
- `/data/projects/wp-component-editor/marketing-site/astro.config.mjs` — modified: added an
  explanatory comment above the existing `site: process.env.SITE_URL ?? 'https://example.invalid'`
  line naming it the single swap point. No functional change (the value was already correct).
- `/data/projects/wp-component-editor/marketing-site/src/pages/index.astro` — modified:
  now imports and wraps its content in `BaseLayout` with `title`/`description` props instead
  of hand-rolling its own HTML shell; dropped its direct `global.css` import (now owned by
  the layout).

## Deviations

One addition beyond the four numbered deliverables: `src/env.d.ts`. Not named in the task
prompt, but required for deliverable 1 (`urls.ts`'s `import.meta.env.<VAR>` reads) to satisfy
deliverable's own stated gate (`npm run type-check` must exit green — "`type-check` (astro
check) is the gate that validates the typed props interface — do not skip it"). Astro's
built-in `ImportMetaEnv` type does not declare arbitrary env keys, so without this file
`astro check` would fail on every `urls.ts` env access. This is a mechanical type-plumbing
file, not a scope expansion — no external URL or behavior was added by it.

Everything else was implemented as specified. `astro.config.mjs`'s `site` value needed no
correction (ms-1-2 had already set the correct placeholder-default pattern while making its
own build non-vacuous); I only added a clarifying comment, which is a "refine if needed" no-op
functionally but documents the single-swap-point discipline inline where a future reader
would otherwise have to infer it.

## Coordination notes

`astro.config.mjs` and `src/pages/index.astro` are the same two files ms-1-1 created and
ms-1-2 also modified (per ms-1-2's own Coordination notes, it found no other in-flight task
touching them). This task modifies both again:

| Site | Owner task | Change | Reason |
|---|---|---|---|
| `astro.config.mjs` `site:` line | ms-1-1 (created) / ms-1-2 (set placeholder value) | Added explanatory comment only | Document single-swap-point discipline; no functional change |
| `src/pages/index.astro` | ms-1-1 (created) / ms-1-2 (added `global.css` import + `text-primary` class) | Rewritten to use `BaseLayout` | ms-1-4's own deliverable 4 explicitly requires wiring this page to the new layout |

No conflict: ms-1-2's `global.css` import and `text-primary` verification are preserved —
the CSS import now happens once, inside `BaseLayout`, and the `<h1 class="text-primary">`
utility-class exercise from ms-1-2's non-vacuous-build check is still present in the page
body, so the compiled-CSS evidence ms-1-2 documented (`.text-primary{color:var(--color-primary)}`
chain) still applies to this build.

Forward note for ms-1-3: the task prompt says ms-1-3 depends on this task and will add
`<Font>` tags to the `<head>`. I left a structural marker comment
(`<!-- ms-1-3 adds <Font> tags here. -->`) directly above the `<slot name="head" />` in
`BaseLayout.astro`'s `<head>` as the intended insertion point.

Forward note for later phases (nav/footer/CTA, Phase 2/3, and ms-7-2's sitemap integration):
`docsUrl`, `wpOrgUrl`, and `freemiumUrl` in `urls.ts` are unused by any current file (no
consumer exists yet in this phase) — `astro check` and `astro build` do not flag unused
named exports, so this is expected and not a build warning. Future tasks that add nav/footer
components must import these three named exports rather than hardcoding URLs, per the task's
Boundaries section.

## Verify

Ran both gates named in the task's Verify section, from `marketing-site/`:

- `npm run type-check` (`astro check`): `Result (7 files): 0 errors, 0 warnings, 0 hints`.
- `npm run build` (`astro build`): `1 page(s) built in 223ms`, `[build] Complete!`.

Confirmed non-vacuous wiring by inspecting the emitted `dist/index.html` directly — it
contains `<link rel="canonical" href="https://example.invalid/">`, `<title>Marketing
Site</title>`, `<meta name="description" content="...">`, all four `og:*` tags with the
same canonical URL, the `<!-- ms-1-3 adds <Font> tags here. -->` marker comment, and the
compiled `<link rel="stylesheet" href="/_astro/index.*.css">` from `BaseLayout`'s
`global.css` import — i.e. every prop, the `Astro.site`-derived URL, and the CSS import
chain all resolved through the full `BaseLayout` → `astro.config.mjs` → env-var-default
pipeline, not just parsed-and-discarded. The `noindex` meta tag is correctly absent (no page
currently passes `noindex`), confirming the conditional branch compiles without forcing the
tag unconditionally.

Also ran `npm run test` (`vitest run`) as the `fix-all-errors`/`test-failures-never-out-of-scope`
sibling check: exits 1 with "No test files found", identical to the state ms-1-2's handoff
already documented and flagged as a pre-existing structural scaffold gap (`vitest.config.ts`
scaffolded by ms-1-1 with no test files ever created). This task's Verify section names only
`type-check` and `build` as its gates; I did not add a placeholder test file to paper over an
unrelated, already-flagged gap — doing so would be scope creep against files this task does
not own, and the gap is already on record for a future task/human decision to resolve (e.g.
`passWithNoTests: true`, or the first real Vitest suite once there's testable logic to cover).

## Lessons applied

- `handoff-runtime-read` (weight 5) — read `ms-1-2`'s live `generator-result-1.md` handoff at
  session start (per the task prompt's explicit Predecessor context instruction) to confirm
  where `global.css` lives and how `astro.config.mjs`/`index.astro` were left, rather than
  trusting the task prompt's own paraphrase of those files. Then read the live files directly
  to verify the handoff's description still matched — it did (ms-1-2 was the only prior
  modifier).
- `spec-assumption-verification` — did not assume `astro.config.mjs`'s `site` value needed
  changing just because the task prompt said "confirm and refine if needed"; read the live
  file first and found it already correct, so the only change was a documentation comment.
  Also did not assume Astro's built-in `ImportMetaEnv` type would accept arbitrary env keys —
  read `node_modules/astro/client.d.ts` directly and found it declares only `SITE`/
  `ASSETS_PREFIX`, which is what drove the `env.d.ts` addition.
- `test-failures-never-out-of-scope` (weight 5) — ran all three available gates
  (`type-check`, `build`, `test`) rather than only the two named in the task's Verify
  section. `type-check` and `build` are green (this task's own gates). `test` is red but
  pre-existing and already flagged by ms-1-2's handoff as a structural scaffold gap outside
  either task's named deliverables; I re-confirmed the identical failure mode (not a new
  regression) and named it explicitly here rather than silently omitting the check.
- `acceptance-criteria` — did not stop at "both commands exit green"; inspected the actual
  built `dist/index.html` to confirm the canonical URL, OG tags, description, and CSS link
  are real resolved values (not empty/undefined), and that the `noindex` conditional
  correctly omits the tag when unset — the same non-vacuous-build discipline ms-1-2's handoff
  applied to its Tailwind utility class.

## Process reflection

See `handoffs/process-reflection-generator.md`.
