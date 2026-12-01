# Evaluator: ms-2-5 — Lift signature/media sections; convert screenshots to astro:assets; port motion

You are the evaluator for task ms-2-5. Run mechanical checks, a browser spot-check, and a qualitative review, then a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array first.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark repo-root `type-check`/`lint`/`test`/`build` `not-applicable`; run only the marketing-scoped tokens.

`validations` is `[marketing-type-check, marketing-build, browser]`. Read live `config/commands.json`, then:

- `marketing-type-check` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check`
- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`

(`cd marketing-site && npm install` first if `node_modules` absent; `--legacy-peer-deps` on `ERESOLVE`.) Capture verbatim; read `$?`. Any red gate is `iterate`/`fail`, never `pass` (`test-failures-never-out-of-scope`, weight 5). On failure, skip Phases 2/3 and return `iterate`/`fail`. Note: `marketing-build` is the gate that validates `astro:assets` image imports — a bad import path fails here.

## Phase 2: Browser testing — Astro preview server (NOT WordPress admin)

`browser` IS in validations and mechanical checks passed. Standalone static Astro site — ignore the base template's WP-admin browser guidance. Target the built `marketing-site/dist/` served by the preview server.

Setup: rebuild if needed (`cd marketing-site && npm run build`), start preview in background (`cd marketing-site && npm run preview`), note URL/port. `agent-browser --help`; `agent-browser set viewport 1280 900`. Screenshots → ABSOLUTE paths under `<task-folder>/handoffs/screenshots/` (`mkdir -p` first). `snapshot -i` first, then `@ref`.

Because pages aren't assembled until Phase 3, mount ONE media section (e.g. `ProductShowcase`) on a throwaway probe page to spot-check it (rebuild, road-test), then delete the probe WITHOUT committing it — OR verify against the generator's documented probe evidence + code read. Prefer the live probe.

Spot-check (screenshot each):
1. The media section renders its optimized screenshot (the `astro:assets` `<Image>` resolves — a broken image is a finding).
2. Activating the enlarge `<button>` opens the shared Lightbox; focus moves into the dialog; Escape/close restores focus to the button.
3. Reduced motion: `set media reduced-motion` FIRST, then confirm the section's motion is suppressed.

After the spot-check, delete any throwaway probe page (confirm not committed), STOP the preview server, confirm via port-probe (curl → refused), not `pgrep`. If the preview cannot start or the section cannot be exercised, capture the error verbatim and report a blocker — do not silently skip.

## Phase 3: Qualitative review

- **Section parity**: all seven components exist at `marketing-site/src/components/sections/{ProductShowcase,LivePreview,StarterKitHero,MechanismSpine,CompareMatrix,ArticleHero,ArticleReadingBody}.astro` and faithfully reproduce their playground sources; elements imported from ms-2-1, not re-implemented.
- **Screenshots converted, zero residual absolute paths**: the three PNGs live at `marketing-site/src/assets/screenshots/` and are used via imported `astro:assets` `<Image>`. Must-be-zero sweep: `cd /data/projects/wp-component-editor/ && rg -n "['\"(]/screenshots/" marketing-site/src ; echo "SWEEP exit=$?"` (a clean pass prints `SWEEP exit=1` — no hits; any hit is a finding). The pattern is attribute-scoped (a `/screenshots/` immediately preceded by a quote or `url(` paren — an absolute `public/`-style `src=`/`href=`/`url()` reference) so it is self-certifying: the sanctioned relative `astro:assets` import specifiers into `src/assets/screenshots/` are not matched, so a clean conversion returns a genuine zero rather than 2 benign hits requiring a hand reconcile. Confirm the three imports resolve (`rg -n "assets/screenshots" marketing-site/src/components`).
- **Lightbox wired to ms-2-4's contract**: `ProductShowcase`/`LivePreview` import the shared `Lightbox` and open it via ms-2-4's documented `data-*` trigger scheme (cross-check the attribute names against ms-2-4's handoff — a mismatched/invented scheme is a finding). The checkbox-hack enlarge mechanism from the source is gone.
- **Per-component reduced-motion present**: each section that carried a motion block still does — `rg -l 'prefers-reduced-motion' marketing-site/src/components/sections` cross-checked against the sources. No `determinism.css`.
- **No hardcoded external product URLs / self-containment**: `rg -n 'https?://' marketing-site/src/components/sections` (product URLs via `urls.ts`); `rg -n '\.\./\.\./\.\.' marketing-site/src` → zero.

## Verdict

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): root tokens `not-applicable`, the two marketing tokens pass/fail with output, browser pass/fail with spot-check evidence + screenshot paths, qualitative findings. `pass` only when both mechanical checks AND the browser spot-check are green and no High+ finding stands.

Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
