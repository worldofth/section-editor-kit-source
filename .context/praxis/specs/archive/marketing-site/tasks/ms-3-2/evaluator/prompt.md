# Evaluator: ms-3-2 — Assemble Starter kit, How it works, Compare

You are the evaluator for task ms-3-2. Run mechanical checks, a browser road-test of all three routes, and a qualitative review, then a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array first.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark repo-root `type-check`/`lint`/`test`/`build` `not-applicable`; run only the marketing-scoped tokens.

`validations` is `[marketing-type-check, marketing-test, marketing-build, browser]`. Read live `.context/praxis/config/commands.json` (relative to the working directory), then:

- `marketing-type-check` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check`
- `marketing-test` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run test`
- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`

(`cd marketing-site && npm install` first if `node_modules` absent; `--legacy-peer-deps` on `ERESOLVE`.) Capture output verbatim; read `$?`. Any red gate is `iterate`/`fail`, never `pass` (`test-failures-never-out-of-scope`, weight 5). On failure, skip Phases 2/3. `marketing-test` is the always-on voice gate scanning `src/pages` (all three new files).

## Phase 2: Browser testing — Astro preview server (NOT WordPress admin)

`browser` IS in validations and mechanical checks passed. Standalone static Astro site — target the built `marketing-site/dist/` served by the preview server.

Setup: rebuild if needed (`cd marketing-site && npm run build`), start preview in background (`cd marketing-site && npm run preview`), note URL/port. `agent-browser set viewport 1280 900`. Screenshots → ABSOLUTE paths under `<task-folder>/handoffs/screenshots/` (`mkdir -p` first). `snapshot -i` first, then `@ref`.

Road-test EACH of the three routes (screenshot each):
1. `/starter-kit`, `/how-it-works`, `/compare` each render end-to-end (SiteHeader, page-owned parts, composed sections, Footer) — no broken layout or missing section.
2. Navigating to `/how-it-works` and `/compare` lights up `aria-current="page"` on the matching SiteHeader nav item (server-rendered active-route).
3. Any screenshot enlarger (e.g. on `/starter-kit` via `LivePreview`) opens the shared Lightbox; focus moves in; Escape/close restores focus.
4. Reduced motion: `set media reduced-motion` FIRST, then confirm page-owned motion is suppressed on at least one page that carries it.

After the road-test, STOP the preview server and confirm via port-probe (curl → connection refused), NOT `pgrep`. If a route cannot be exercised, capture the error verbatim and report a blocker — do not silently skip.

## Phase 3: Qualitative review

- **Design parity**: each page reproduces its canonical variant (`starter-kit/variant-c`, `how-it-works/variant-c`, `compare/variant-b`) faithfully under `BaseLayout` — section order, framing, page-owned parts intact; no gratuitous redesign, no dropped sections.
- **BaseLayout wrap, no second Lightbox**: each page is wrapped in `<BaseLayout>` and none imports/mounts `Lightbox` (`rg -n 'Lightbox' marketing-site/src/pages` → zero). Any enlarger is a real `<button type="button">` with `data-lightbox-full`/`data-lightbox-alt` matching `Lightbox.astro`'s contract (a mismatched scheme is a finding).
- **Route names correct for active-route + CTA wiring**: files exist at `src/pages/starter-kit.astro`, `how-it-works.astro`, `compare.astro` (exactly the paths SiteHeader references and the Phase-6 Download CTA will target).
- **Screenshots converted, zero residual absolute paths**: `rg -n "['\"(]/screenshots/" marketing-site/src ; echo "SWEEP exit=$?"` → `SWEEP exit=1`. Any new screenshot PNG lives under `src/assets/screenshots/` and is imported. Checkbox-hack removed: `rg -n 'lb-toggle|for="lb-|id="lb-' marketing-site/src/pages` → zero.
- **No premature article-hide flag**: `rg -n 'SHOW_ARTICLES' marketing-site/src` → zero (that is ms-3-3).
- **Shell artefacts absent**: `rg -n 'fonts.googleapis.com|determinism|playground.css|<!doctype' marketing-site/src/pages` → zero across the three new pages.
- **Imports relative, self-contained**: no `@/` alias; `rg -n '\.\./\.\./\.\.' marketing-site/src/pages` → zero; no hardcoded external product host outside an intentional `urls.ts` consumption (`rg -n 'https?://' marketing-site/src/pages` — any hit must be a token/namespace URL or via `urls.ts`).
- **Voice-gate disposition sound**: any `BANNED_TERM_ALLOWLIST` entries target genuine Tailwind-utility collisions with inline reasons; em-dash fixes are ASCII ` - `.

## Verdict

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): root tokens `not-applicable`, the three marketing tokens pass/fail with verbatim output, browser pass/fail with per-route evidence + screenshot paths, qualitative findings. `pass` only when all three mechanical gates AND all three routes' browser checks are green and no High+ finding stands.

Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
