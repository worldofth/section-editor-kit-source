# Research — Frontend Flow Restructure

Captured during `create-spec` for the `frontend-flow-restructure` spec (2026-08-17). Four research agents ran in parallel: a web-research composition-format shootout and three codebase-analysis passes (playground/gate machinery, blast radius, Blade-port congruence). Findings are consolidated below; they underwrite the spec's HIGH-confidence claims.

## 1. Composition-format shootout (web research) — Astro wins decisively

Of Astro components, Vue SFC templates, native web components / `<template>`, and a minimal custom include-plugin, only `.astro` satisfies every hard constraint at once:

- Plain `class="..."` (no `className`), so Tailwind strings stay portable.
- Real named slots with genuine swap-a-child-variant-into-a-parent-slot projection — the load-bearing requirement.
- File-based routing, so every page/variant keeps a direct URL for the headless screenshot gate.
- Pure static HTML output, zero client JS — deterministic screenshots.
- Astro *is* Vite; adopting it replaces the plain-Vite dev server rather than layering over it, removing config rather than adding it.
- Component-with-slots maps closest to Blade anonymous components.

Rejections, with reasons: native web components are disqualified because native `<slot>` requires Shadow DOM and Tailwind's global utilities cannot cross the shadow boundary — you cannot have both native slots and portable Tailwind classes. Vue SFCs (even template-only) drag in an SPA runtime, so components are not URL-addressable without a router/mount harness and hydration introduces screenshot-timing nondeterminism. A custom include-plugin is the lightest and maps cleanly to Blade `@include`, but cannot express true swappable named slots, so it is a fallback only.

Discipline to encode: fence off Astro's non-portable sugar — forbid `class:list={...}`, `{expr}` interpolation, and `client:*` hydrated islands. Author only the static plain-`class` + static `<slot>` subset. Minor gotcha: an Astro `<slot>`'s fallback content is not rendered if the parent mentions but does not fill the slot (withastro/astro#13110) — relevant for default/empty states.

## 2. Playground + visual-gate machinery (codebase) — deeply wired to standalone `.html`

Dev server: `playground/vite.config.ts` sets `root: __dirname`, `base: './'`, plugins `react()` + `tailwindcss()`; no custom middleware or HTML transforms. A URL pathname maps 1:1 onto an on-disk file under `playground/`.

Token layer: `playground/playground.css` `@import`s `tailwindcss`, `./determinism.css`, and `../src/styles/tokens.generated.css` (the `--sek-*` tokens), plus a `@theme` block mapping brand utilities onto `var(--sek-*)`. Unscoped/top-level so a bare `<body>` renders styled.

Determinism: `playground/determinism.css` zeroes animation/transition durations and delays on `*, *::before, *::after` with `!important`, unconditionally.

On-disk variant contract: a variant is a standalone HTML document linking the stylesheet with exactly `<link rel="stylesheet" href="../../playground.css" />` — a relative path hard-coding two directory levels. Shape is fixed: `playground/{target}/{page}/{variant}.html`.

PRESERVE-list (must keep working through the migration): URL→file 1:1 direct-URL addressability (both `design-floor.mjs` and `design-motion.mjs` own navigation and take a URL as sole input); `--sek-*` token injection at first paint; a single linked `playground.css` per document (`design-motion.mjs` hard-depends on finding exactly one such link and rewriting it); the determinism rule present and regex-matchable (motion script strips it by regex to escape it); a flattenable static DOM (floor walks `querySelectorAll('*')`, reads `getComputedStyle`, inlines declarations, strips linked stylesheets); static, seed-free, asset-free content.

BREAK-list (must change for a composable primitive): `generate-playground-nav.mjs` assumes a `.html` extension and a fixed three-level scan and emits hard-coded `./{target}/{page}/{variant}.html` hrefs; the floor/motion scripts navigate by direct `.html` URL; `design-motion.mjs` `fetch()`es the served response as raw HTML, regex-finds the single `playground.css` link, and writes temp siblings next to the on-disk variant file, assuming URL→on-disk-file 1:1; "one file == one variant" is baked into the nav count and the pin/gate loop; the determinism-rule regex is brittle to how/where determinism CSS is injected; test fixtures hard-code `playground/website/home/variant-a.html`.

Note: all five playground infra files carry a DRIFT-GUARD header stating they are mirrored inline in `init/SKILL.md` (Step 3, Files 1–5) with no automated sync — any infra restructure is a paired edit.

## 3. Blast radius (codebase) — large; reopens two closed specs

Nineteen files participate. Heaviest surfaces:

- The six-file byte-symmetric pin-schema lockstep: `frontend-framework/spec.md` Data Models (canonical for the five original keys), `frontend-quality-floor-and-budgets/spec.md` Data Models (canonical for `budget-profile`), `pin-meta.yaml`, `pin-rationale.md`, `design/SKILL.md` Element 4, `library/SKILL.md` Element 3. Any key add/drop/rename must land across all six in one change under the anchor-split discipline.
- The two-level `playground/{target}/{page}/{variant}.html` contract, asserted in the framework spec, the design SKILL (Context Loading step 7), the adversarial-pre-read, and hard-coded in init's inline nav-generator mirror.
- `page` is the *sole* cross-artefact join key (sitemap `page` ↔ wireframe `page`/`sitemap-ref` ↔ pin `meta.yaml.page`). A dependency graph needs section/element reference keys that exist in zero files today.
- The "wireframe never renders" invariant, stated flatly in `wireframe/SKILL.md` ("Does not render HTML variants or touch the `playground/` tree"), directly contradicts the planned rendered stage; its gate structure is two-stage.
- Altitude is encoded in `pin-id` (`{page}-{altitude}-{nn}`) and as a `meta.yaml` scalar, not as folders — collides with altitude-as-folder-dimension.
- Both specs are closed and both flow diagrams are flipped to `implemented`; the quality-floor spec explicitly states it "modifies the shipped routes but does not reopen that spec." The restructure reopens both, so that relationship must be restated.
- Pre-existing drift to fix in passing: `design/SKILL.md` says "meta.yaml's five keys" in Phase 4 but "exactly six keys" in Element 4.

## 4. Blade port + SEK section congruence (codebase) — port stays out of scope

`SectionRenderer.php` is a data layer, not a renderer: it loads `_sek_data`, guards `templatePath` via a `blocks.`/`sections.` allowlist, and dispatches through `partials/sek-section.blade.php`, which `@include`s the section's Blade view with `['data' => $section['values'], 'sekAttr' => $sekAttr]`. A concrete example (`blocks/cta-1.blade.php`) shows the consumption rules: field data is `$data['<handle>'] ?? default`; text/rich fields go through `sek_text()` emitted unescaped `{!! !!}`; images through `sek_image()`; scalar attrs escaped `{{ }}`; `{!! $sekAttr !!}` marks the top-level element only; repeaters normalize-then-`@foreach` over `$entry['values']['<childHandle>']`. A section's YAML config sits beside its template; each field `handle` is exactly the `$data` key, agreed by hand.

Two findings that re-base the spec's rationale:

- The "raw Tailwind class strings port near-mechanically" premise is already false in this repo. Every production section template uses Relume/Webflow semantic classes (`padding-global`, `heading-style-h2`, `cta1_component`); a grep for raw Tailwind utilities across `blocks/*.blade.php` returns zero hits. So the workshop's `bg-primary`/`grid-cols-*` output already requires translation regardless of format.
- Slots specifically buy almost nothing for the Blade port, because Blade sections compose by data (`children`/`repeater` → `@foreach`) and by registry (global-section handle references), not by lexical slots. A design-time slot maps to a repeater field plus a loop — a transform, not a paste.

But the section-*unit* congruence is real: a SEK section is one Blade template + one YAML field schema — a reusable, parameterized unit — so "the final output is sections, one pin ↔ one section" genuinely aligns the workshop's mental model with the product. Verdict: importable-component design narrows the workshop→Blade gap on the *unit* axis (modestly) but not on the *slot* axis; the dominant port costs (Tailwind→Relume translation, static→data-bound conversion) are invariant to composition format. The raw-HTML→Blade+SEK-config translation is therefore a good future test case, explicitly outside this framework.
