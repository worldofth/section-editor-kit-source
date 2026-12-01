# Generator — ds-2-2: Reusable Premium badge/aside component (product-tier label only)

You are a generator building one small, reusable documentation primitive: a consistent `Premium` marker the docs pages use to label a feature as belonging to the separately-sold premium download. It has two shapes — an inline badge (to tag a heading, a list item, a table row) and a block aside/callout (to wrap a paragraph or a section that documents a premium feature). This is a documentation component, authored the Starlight-native way (`.astro`, not React/JSX); it carries no plugin runtime code.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What this task accomplishes

The docs document premium features in-context — where the reader is already engaged — rather than hiding them in a separate section. Every such spot needs a consistent, recognisable `Premium` label. This task delivers that idiom once, so the content phases (Defining Sections, Schema Evolution, Reference, and the Global Sections concept) drop it in uniformly instead of each inventing its own badge. The deliverable is the reusable marker plus a small demo/usage page that exercises both shapes so `docs-build` renders them and future authors have a copy-paste reference.

## The one hard rule — product-tier label ONLY

The badge/aside answers exactly one question: **"is this feature in the free download or the premium download?"** Nothing else. The visible text and any built-in copy must never describe, hint at, or link to:

- build flags or build profiles (`build-profiles/*.yaml`, free vs premium builds),
- feature-flag groups or the field-group enablement mechanism,
- `global.yaml` gating or any config-level gating,
- cross-plugin mechanics (how `section-editor-kit-pro` layers onto the free plugin),
- the presence or absence of a licensing/activation layer.

The default visible label is simply `Premium` (optionally "Premium download" in the aside's body). If you add any default body text to the aside, it must stay at the tier-label register — e.g. "This feature ships in the premium download." — and go no further into mechanics. This constraint is the spec's Requirements, and it is the primary thing this task is judged on. When in doubt, say less.

## What to build

Build a reusable marker with two shapes. The recommended shape is a thin Astro component wrapping Starlight's built-in components, so the idiom inherits the brand skin and Starlight's dark/light handling for free:

1. **Inline badge** — for tagging a heading or an item. Wrap Starlight's built-in `<Badge>` (from `@astrojs/starlight/components`) with a fixed text (`Premium`) and a fixed variant, so every badge looks identical. Example intended authoring use in an MDX page: a `<Premium />` inline next to a heading, or Starlight's `<Badge text="Premium" />` if you document a bare-convention approach instead.

2. **Block aside/callout** — for wrapping a premium feature's prose. Wrap Starlight's built-in `<Aside>` with a fixed title (`Premium`) so the block reads consistently, and let the page author pass the body via a slot.

Decide between (a) a single component with a prop selecting inline-vs-block, (b) two small components (e.g. `Premium.astro` + `PremiumAside.astro`), or (c) a documented convention using Starlight's `<Badge>`/`<Aside>` directly with fixed props and no wrapper. A thin wrapper (a or b) is recommended because it makes the idiom a single source of truth — a later variant change (label wording, colour) happens in one place. If you choose the bare-convention approach (c), the "component" is the documented usage snippet plus the demo page; make the convention unambiguous.

Place components under `docs-site/src/components/` (a `_`-prefixed dir here would be fine — the underscore routing rule is a `src/pages/` concern only, and this is a component dir — but a plain `components/` dir is clearer; do not place the component under `src/content/docs/` where it would be treated as a routed page).

### Demo / usage page

Create a demo page that renders both shapes so the build exercises them and future authors have a reference. Put it at a self-standing route under `docs-site/src/content/docs/` — for example `docs-site/src/content/docs/_dev/premium-badge-demo.mdx` is NOT valid (a `_`-prefixed segment builds no route); use a routed slug such as `docs-site/src/content/docs/contributing/premium-badge.mdx` or `docs-site/src/content/docs/premium-badge-demo.mdx`. This page must not depend on ds-2-1's sidebar stub tree (ds-2-2 is an independent sibling of ds-2-1). It is acceptable for the demo page to be a temporary/reference page; state in the handoff whether it is intended to survive into the shipped site or be superseded — do not silently leave an orphan. If it should not appear in the reader-facing nav, note that the content phases / consistency sweep (ds-9-1) will place or prune it; do not wire it into the sidebar yourself (that is ds-2-1's file, and editing it would collide).

## Predecessor Output — the live state you build on

Phase 1 (ds-1-1 scaffold, ds-1-2 skin, ds-1-3 deploy) has run. ds-2-2 depends on ds-1-1 only; it does not depend on ds-2-1 (the sibling sidebar task) — do not assume ds-2-1's stub tree exists. Read the current state before writing:

- **`docs-site/astro.config.mjs`** — registers `starlight({ title, customCss: ['./src/styles/skin.css'], sidebar: [...] })`. You do not edit this file (the sidebar and its native badges are ds-2-1's; `customCss` is ds-1-2's).
- **`docs-site/src/styles/skin.css`** (ds-1-2) — maps Starlight `--sl-*` theme vars onto SEK `--sek-*` tokens, **light mode only** (Starlight's stock dark theme is left untouched). Because you wrap Starlight's built-in `<Badge>`/`<Aside>`, your marker inherits this skin automatically — do NOT hand-roll colours or fabricate a dark ramp; lean on the built-ins' variants.
- **Isolated sub-package.** Resolved `astro@7.3.2`, `@astrojs/starlight@0.42.0`. If `docs-site/node_modules` is absent in your session, run `cd docs-site && npm install` before building. There is no `src/pages/` directory.

## How to work

- **Read before writing.** Read `docs-site/astro.config.mjs` and `docs-site/src/styles/skin.css` to understand what is already skinned. Optionally read `.context/praxis/research/docs-site-research.md` §2 for which surfaces are premium (for your own understanding — do NOT copy tier-mechanics detail into the component).
- **Confirm the component API against the live 0.42 docs**, not from memory (WebFetch the Starlight components reference — `Badge`, `Aside`, and how to import them into MDX / an `.astro` component, plus available `variant`/`type` values). The import path and prop names drift between Starlight versions.
- **Build to verify locally**: `cd docs-site && npm install` (if needed) then `cd docs-site && npm run build`. Confirm the demo page renders both shapes (inspect the built HTML for the `Premium` label in both an inline badge and a block aside).
- **Keep the diff single-purpose.** The component file(s) under `src/components/` and the one demo page. Do NOT edit `astro.config.mjs`, `skin.css`, or any of ds-2-1's stub pages.
- `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg` directly (`rg -F` for literal-brace/metacharacter matches).

## Acceptance-gate self-checks (run before declaring done)

1. `cd docs-site && npm run build` exits 0 and produces `docs-site/dist/`; the demo page's route is emitted and its HTML contains the `Premium` label rendered in both the inline and the block shape.
2. The marker wraps Starlight's built-in `<Badge>`/`<Aside>` (or documents their fixed-prop use) rather than hand-rolling styling — no bespoke colour values, no fabricated dark ramp.
3. The visible/default text is a bare product-tier label (`Premium` / "premium download") with zero tier-mechanics wording. Grep your own component + demo for the forbidden stems to self-audit: `rg -in 'build-profile|feature.flag|global\.yaml|licen|activation|section-editor-kit-pro' docs-site/src/components docs-site/src/content/docs/<your-demo-page>` should return nothing (or only an intentional, tier-label-safe reference you can justify).
4. `git status` shows only the new component file(s) and the demo page (plus task-bookkeeping artefacts) — no edits to `astro.config.mjs`, `skin.css`, or ds-2-1's stubs, nothing under `docs-site/node_modules/` or `docs-site/dist/`.

## Boundaries

You do not edit the sidebar or its native badges (ds-2-1). You do not skin or restyle (ds-1-2). You do not author real feature documentation (Phases 5–8) — the demo page is a reference, not content. You do not run the project's other validation gates (none cover the isolated docs package). You do not write progress entries, update task status, or run git staging/commit commands. You do not spawn sub-agents.

## Process reflection

After completing the work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (Starlight component-API lookups, build/render verification, import-path drift), not on what you built.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the marker shape chosen (single component / two components / documented convention), the inline + block forms, and the demo page.
2. **Files changed** — paths with a one-line description each; state the intended fate of the demo page (survives vs superseded by the consistency sweep).
3. **Deviations** — the marker shape chosen if it departs from the recommended thin-wrapper approach; the resolved Starlight component-import API if it differed from expectation. "None" if it matched the recommendation.
4. **Product-tier-label compliance** — state explicitly that the visible/default text carries no build-flag / feature-flag / gating / cross-plugin / licensing wording, and cite the self-audit grep result.
