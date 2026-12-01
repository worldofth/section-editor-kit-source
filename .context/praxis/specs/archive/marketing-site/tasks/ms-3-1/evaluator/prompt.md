# Evaluator: ms-3-1 — Assemble Home at /

You are the evaluator for task ms-3-1. Run mechanical checks, a browser road-test, and a qualitative review, then a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array first.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark repo-root `type-check`/`lint`/`test`/`build` `not-applicable` (the root suites do not traverse into `marketing-site`); run only the marketing-scoped tokens.

`validations` is `[marketing-type-check, marketing-test, marketing-build, browser]`. Read live `.context/praxis/config/commands.json` (relative to the working directory), then:

- `marketing-type-check` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check`
- `marketing-test` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run test`
- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`

(`cd marketing-site && npm install` first if `node_modules` absent; `--legacy-peer-deps` on `ERESOLVE`.) Capture output verbatim; read `$?`. Any red gate is `iterate`/`fail`, never `pass` (`test-failures-never-out-of-scope`, weight 5). On failure, skip Phases 2/3 and return `iterate`/`fail`. Notes: `marketing-test` is the always-on voice gate that scans `src/pages` (this task's file) — a U+2014 em dash or bare banned term anywhere in `index.astro` (including comments) reds it; `marketing-build` is what validates the `astro:assets` screenshot import.

## Phase 2: Browser testing — Astro preview server (NOT WordPress admin)

`browser` IS in validations and mechanical checks passed. Standalone static Astro site — ignore the base template's WP-admin browser guidance. Target the built `marketing-site/dist/` served by the preview server.

Setup: rebuild if needed (`cd marketing-site && npm run build`), start preview in background (`cd marketing-site && npm run preview`), note URL/port. `agent-browser --help`; `agent-browser set viewport 1280 900`. Screenshots → ABSOLUTE paths under `<task-folder>/handoffs/screenshots/` (`mkdir -p` first). `snapshot -i` first, then `@ref`.

Road-test `/` (screenshot each checkpoint):
1. The Home page renders end-to-end: SiteHeader, the asymmetric hero, the composed sections, ArticlesTeaser, Footer. The hero screenshot resolves (the `astro:assets` `<Image>` — a broken image is a finding).
2. Activating the hero enlarge `<button>` opens the shared Lightbox (BaseLayout's single dialog); focus moves into the dialog; Escape/close restores focus to the button.
3. `aria-current="page"` is present on the Home nav item (server-rendered active-route).
4. Reduced motion: `set media reduced-motion` FIRST, then confirm the hero entrance motion is suppressed.

After the road-test, STOP the preview server and confirm via port-probe (curl → connection refused), NOT `pgrep`. If the preview cannot start or the page cannot be exercised, capture the error verbatim and report a blocker — do not silently skip.

## Phase 3: Qualitative review

- **Design parity**: `src/pages/index.astro` reproduces `playground/.../home/designs/design-c.astro`'s composition (hero + section order + framing) faithfully under `BaseLayout`; no gratuitous redesign, no dropped sections. The placeholder scaffold is gone.
- **BaseLayout wrap, no second Lightbox**: the page is wrapped in `<BaseLayout>` and does NOT import or mount `Lightbox` (`rg -n 'Lightbox' marketing-site/src/pages/index.astro` → zero) — it relies on BaseLayout's single mount (ms-2-review M1). The hero enlarger is a real `<button type="button">` carrying `data-lightbox-full`/`data-lightbox-alt` (cross-check the attribute names against `Lightbox.astro`'s contract — a mismatched/invented scheme is a finding).
- **Screenshot converted, zero residual absolute paths**: `editor-live-preview-split-pane.png` lives at `marketing-site/src/assets/screenshots/` and is used via an imported `astro:assets` `<Image>`. Must-be-zero sweep: `cd /data/projects/wp-component-editor/ && rg -n "['\"(]/screenshots/" marketing-site/src ; echo "SWEEP exit=$?"` (a clean pass prints `SWEEP exit=1` — no hits; the sanctioned relative import specifier is not matched). Checkbox-hack fully removed: `rg -n 'lb-toggle|for="lb-|id="lb-' marketing-site/src/pages/index.astro` → zero.
- **ArticlesTeaser present, not prematurely hidden**: the page composes `ArticlesTeaser` and does NOT introduce a `SHOW_ARTICLES`/hide flag (that is ms-3-3). `rg -n 'SHOW_ARTICLES' marketing-site/src` → zero.
- **Reduced-motion ported**: the page-owned hero's `prefers-reduced-motion` handling is present (`rg -n 'prefers-reduced-motion' marketing-site/src/pages/index.astro`). No `determinism.css`, no Google-Fonts `@import`, no static-subset `<!doctype>`/`<head>` inside the page (`rg -n 'fonts.googleapis.com|determinism|<!doctype' marketing-site/src/pages/index.astro` → zero).
- **Imports relative, self-contained**: the page imports via relative paths (no `@/` alias); `rg -n '\.\./\.\./\.\.' marketing-site/src/pages` → zero (no cross-tree escape); no hardcoded external product host outside an intentional `urls.ts` consumption (`rg -n 'https?://' marketing-site/src/pages/index.astro` — any hit must be a token/namespace URL or routed via `urls.ts`, not a hardcoded product link).
- **Voice-gate disposition sound**: if the generator added `BANNED_TERM_ALLOWLIST` entries, each targets a genuine Tailwind-utility collision (not banned marketing prose) and carries an inline reason; em-dash substitutions are ASCII ` - `, not glyph reintroductions.

## Verdict

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): root tokens `not-applicable`, the three marketing tokens pass/fail with verbatim output, browser pass/fail with road-test evidence + screenshot paths, qualitative findings. `pass` only when all three mechanical gates AND the browser road-test are green and no High+ finding stands.

Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
