# Evaluator: ms-2-2 — Lift the shared simple sections + site-wide vertical rhythm

You are the evaluator for task ms-2-2. Run mechanical checks + a qualitative review, then a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array first.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark repo-root `type-check`/`lint`/`test`/`build` `not-applicable` ("root suites do not cover the isolated marketing-site package"); run only the marketing-scoped tokens.

`validations` is `[marketing-type-check, marketing-build]`. Read live `config/commands.json`, then:

- `marketing-type-check` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check`
- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`

(`cd marketing-site && npm install` first if `node_modules` absent; `--legacy-peer-deps` on `ERESOLVE`.) Capture verbatim; read `$?`. Any red gate is `iterate`/`fail`, never `pass` (`test-failures-never-out-of-scope`, weight 5). On failure, skip qualitative review and return `iterate`/`fail`. `marketing-test` is not in validations (these sections are not under the brand gate's `src/pages`/`src/content` scan) — do not run it.

## Phase 2: Browser testing

Not applicable — `browser` is not in `validations` (these are non-interactive presentational sections). Set browser status `not-applicable`.

## Phase 3: Qualitative review

- **Section parity**: all eight components exist at `marketing-site/src/components/sections/{Footer,CtaBand,ConvertBand,ProseBand,ProseCardDark,CardGrid,MechanismGrid,ArticlesTeaser}.astro` and faithfully reproduce their playground sources (markup, classes, props, `{expr}`). Elements are imported from `marketing-site/src/components/elements/`, not re-implemented inline.
- **Per-component reduced-motion present**: for each source section that carried a `prefers-reduced-motion` block, the lifted component carries it too. Spot-check with `cd /data/projects/wp-component-editor/ && rg -l 'prefers-reduced-motion' marketing-site/src/components/sections` and compare against which sources have one. A dropped motion guard is a finding.
- **Vertical rhythm relocated to global.css**: the `--sek-section-gap`/`--sek-strip-pad`/`--sek-header-gap` tokens (with the `max-width:48rem` mobile override) and the `.section`/`.background-strip` rules now live in `marketing-site/src/styles/global.css` — `cd /data/projects/wp-component-editor/ && rg -n 'sek-section-gap|sek-strip-pad|background-strip|48rem' marketing-site/src/styles/global.css ; echo "SWEEP exit=$?"`. Confirm they were NOT left behind in (or duplicated into) any section component, and that the existing token import / `:root` font wiring / `@theme` map in `global.css` are intact.
- **No determinism / design-gate residue**: no `determinism.css` import, no static-subset fence, no `.sek-editor`/`.sek-admin` scoping in the lifted sections.
- **No hardcoded external product URLs**: `cd /data/projects/wp-component-editor/ && rg -n 'https?://' marketing-site/src/components/sections ; echo "SWEEP exit=$?"` — a real external product URL must route through `urls.ts`; SVG/OG namespace URLs are fine, and in-site `#`/relative placeholders are acceptable at this phase (Phase 3 threads them).
- **Self-containment held**: `cd /data/projects/wp-component-editor/ && rg -n '\.\./\.\./\.\.' marketing-site/src ; echo "SWEEP exit=$?"` (zero is pass).

## Verdict

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): root tokens `not-applicable`, the two marketing tokens pass/fail with output, browser `not-applicable`, qualitative findings. `pass` only when both checks are green and no High+ finding stands.

Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
