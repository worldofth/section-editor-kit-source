# Generator: ms-2-3 — Lift + harden SiteHeader (mobile nav a11y + server-rendered active-route)

You are a generator implementing task ms-2-3 of the `marketing-site` spec (Phase 2, component lift + hardening). You lift the site header from the playground and harden it out of the static design subset: a keyboard-accessible mobile nav with production focus treatment, and server-rendered active-route highlighting with zero JavaScript.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to that root unless absolute.

## Mode-B self-contained astro brief

Empty `context[]` by design (see `generator/general.md` § "Mode-B"). Read the live files in the runtime-read list at session start; the live trees are authoritative. Re-locate by structural marker, not line number.

## Predecessor Output (read live before editing)

Depends on ms-2-1 (elements). It also has a hard sequencing relationship with ms-2-2, which runs before it: **ms-2-2 relocated the vertical-rhythm `is:global` block (the `--sek-section-gap`/`--sek-strip-pad`/`--sek-header-gap` system + `.section`/`.background-strip` rules) out of the playground SiteHeader into `marketing-site/src/styles/global.css`.** Therefore you lift SiteHeader WITHOUT that block — it now lives in the global stylesheet and reaches the header through BaseLayout's site-wide `global.css` import.

Read at runtime before editing:
- `.context/praxis/specs/marketing-site/tasks/ms-2-2/handoffs/generator-result-*.md` (latest iteration) — confirm exactly where the rhythm block landed in `global.css` and its final shape, so you do not re-introduce or duplicate it.
- `.context/praxis/specs/marketing-site/tasks/ms-2-1/handoffs/generator-result-*.md` (latest iteration) — confirm the element paths/API for any element the header composes (e.g. `Button`, `ArrowLink`, `Icon`).

Phase-1 surface:
- `marketing-site/src/config/urls.ts` — `siteUrl`/`docsUrl`/`wpOrgUrl`/`freemiumUrl`. Route any external product `href` in the header through this module. In-site nav links (`/`, `/starter-kit`, `/how-it-works`, `/compare`) are relative routes, resolved in Phase 3; you may keep them as relative `href`s here.
- `marketing-site/src/layouts/BaseLayout.astro` — the header renders inside pages that use this layout; `global.css` (with the rhythm block) is already imported site-wide.

## Read first (runtime-read list — read the live files)

- `playground/src/components/sections/SiteHeader.astro` — the source. Read the whole file, but treat its `is:global` `<style>` vertical-rhythm block as OUT of scope for the lift (ms-2-2 owns it). The `determinism` mention in a code comment is not an import — there is nothing determinism-related to carry or drop. The source also carries the annotated hardening backlog (the static active-route underline stand-in, the mobile-disclosure notes) — read those annotations; they are your hardening checklist.
- `.context/praxis/research/marketing-site-research.md` — §7 (server-rendered `aria-current` active-route pattern) and §8 (SiteHeader hardening backlog).

## Deliverables

`marketing-site/src/components/sections/SiteHeader.astro`, re-derived from the playground source and hardened:

1. **Faithful lift minus the rhythm block.** Reproduce the header's markup, classes, brand mark, and nav structure. Do NOT re-add the vertical-rhythm `is:global` block (ms-2-2 relocated it to `global.css`). Compose ms-2-1 elements where the source does.

2. **Hardened mobile nav (accessibility).** Keep the pure-CSS mobile disclosure mechanism from the source (no `client:*` island, no framework), but harden it for production:
   - Add a visible focus treatment (`:focus-visible`) on the disclosure toggle and the nav links, so keyboard users can see focus.
   - Ensure the toggle is a real, labelled control operable by keyboard (a `<button>` with an accessible name / `aria-expanded` if the source used a bare checkbox-hack label, upgrade it to an accessible pattern; if a checkbox-hack is retained, ensure it is keyboard-reachable and labelled). The mobile nav must open and close via keyboard alone.
   - Unmask the reduced-motion collapse: any open/close transition must be gated behind `prefers-reduced-motion` so motion-sensitive users get an instant (non-animated) disclosure.

3. **Server-rendered active-route highlighting (zero JS).** Replace the playground's static active-route underline stand-in with real `aria-current="page"` computed at render time from `Astro.url.pathname`: for each nav link, when its `href` matches the current path, emit `aria-current="page"` and the active visual treatment. No client-side JavaScript — this is computed in the component frontmatter and rendered into the HTML. Handle the home route (`/`) exactly (do not let `/` match every path).

## Boundaries

- Do NOT re-add the vertical-rhythm block (ms-2-2 owns it in `global.css`).
- Do NOT introduce a `client:*` island, a framework, or jQuery — the header is native HTML/CSS + server-rendered state only.
- Do NOT assemble pages or build the nav's outbound CTAs beyond routing existing external hrefs through `urls.ts` (Phase 3 does full URL threading).
- Do NOT copy `determinism.css` or the static-subset fence.

## Verify

```
cd marketing-site && npm run type-check
cd marketing-site && npm run build
cd marketing-site && npm run preview   # serve the built dist/ for the browser road-test
```

Both `type-check` and `build` must exit green (`test-failures-never-out-of-scope`, weight 5). Because `browser` is in this task's validations and you modified a rendered component, the browser reality-test runs against `npm run preview` of the built `dist/` — **not** the `.astro` source (which is inert until built). Drive it with `agent-browser` against the local preview URL:

- Mobile nav: open and close via keyboard (Tab to the toggle, Enter/Space to open, Escape or re-activate to close); confirm focus is visible on the toggle and links.
- Active route: navigate to `/` and to at least one other route; confirm the current nav link carries `aria-current="page"` and the active treatment, and that `/` does not spuriously mark every link active.
- Reduced motion: run the reduced-motion check by setting `set media reduced-motion` FIRST (the capture must request reduced motion before observing), then confirm the disclosure has no animated transition.
- Screenshots (if captured) use ABSOLUTE output paths.

When you finish source edits, the preview must be serving the freshly-built `dist/` (rebuild before the road-test; a `.astro` edit is inert until `astro build`). Stop any backgrounded preview server before finishing, and confirm it is stopped by probing the port (curl → connection refused), not by `pgrep`.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): implementation, files changed (absolute paths), the browser road-test evidence (what you drove, what you observed), deviations ("None." if followed exactly), lessons applied. Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the ms-2-2 + ms-2-1 handoffs and playground source you read under `predecessor_reads`.
