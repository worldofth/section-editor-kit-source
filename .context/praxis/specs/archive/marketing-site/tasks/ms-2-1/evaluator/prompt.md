# Evaluator: ms-2-1 — Lift the 5 elements + wire the icon sprite

You are the evaluator for task ms-2-1. You run the mechanical checks and a qualitative review, then write a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array from `tasks/index.yaml` first.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark the repo-root `type-check` / `lint` / `test` / `build` tokens `not-applicable` ("root suites do not cover the isolated marketing-site package") and run only the marketing-scoped tokens in `validations`.

`validations` is `[marketing-type-check, marketing-build]`. Read the live `config/commands.json`, then run:

- `marketing-type-check` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check` — the load-bearing gate for the element props (neither vitest nor `astro build` type-checks them).
- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`

(Run `cd marketing-site && npm install` first if `node_modules` is absent; `--legacy-peer-deps` on `ERESOLVE`.)

Capture output verbatim; read `$?`. Per `test-failures-never-out-of-scope` (weight 5): any red gate is `iterate`/`fail`, never `pass`. If either fails, skip the qualitative review, report, and return `iterate`/`fail`.

Note: `marketing-test` is NOT in this task's validations — the Vitest brand gate (ms-1-5) scans `src/pages`/`src/content`, which this task does not touch. Do not run it here.

## Phase 2: Browser testing

Not applicable — `browser` is not in `validations` (the elements have no interactive surface of their own; interactivity arrives with SiteHeader/Lightbox in later tasks). Set browser status `not-applicable`.

## Phase 3: Qualitative review

- **Element parity**: all five components exist at `marketing-site/src/components/elements/{Button,Card,ContentCard,ArrowLink,Icon}.astro` and faithfully reproduce their playground sources (markup structure, classes, props, sanctioned `{expr}`). A gratuitous redesign or dropped prop is a finding.
- **Sprite is a generated artefact, self-contained**: `marketing-site/public/icons/sprite.svg` exists and was produced by a script inside the tree (`marketing-site/scripts/build-icons.mjs` + `marketing-site/src/icons/manifest.json`), not hand-assembled (`schema-generation-invariant`). Confirm the local build script + manifest exist and that `package.json` carries a `build:icons` script and the sprite-build devDeps. If the generator instead took the lighter committed-artifact-only path (no local regen), confirm it is recorded as a deviation with rationale — the self-containment intent is the acceptance bar, so a non-regenerable sprite without a recorded deviation is a Medium finding.
- **Sprite completeness**: the sprite contains a `<symbol id="icon-{name}">` for each of the 12 manifest icons. Sweep and self-signal:
  `cd /data/projects/wp-component-editor/ && for n in arrow-right arrow-up arrow-up-right check chevron-down code download heart-handshake map-pin palette player-play sparkles; do rg -q "icon-$n\"" marketing-site/public/icons/sprite.svg || echo "MISSING icon-$n"; done; echo "SWEEP_DONE exit=$?"`
- **Icon reference form**: `Icon.astro` references the external sprite via `<use href="/icons/sprite.svg#icon-{name}">` (public-asset reference), matching the playground idiom — not an inlined sprite.
- **No design-gate residue**: no `determinism.css` import, no static-subset fence, no `.sek-editor`/`.sek-admin` scoping carried into the elements.
- **No hardcoded external URLs**: grep the element files for external hosts — `cd /data/projects/wp-component-editor/ && rg -n 'https?://' marketing-site/src/components/elements ; echo "SWEEP exit=$?"` — any product URL must route through `urls.ts`; an SVG/OG namespace URL is fine.
- **Self-containment held**: no import or path in the new files escapes the `marketing-site/` tree into the monorepo root — `cd /data/projects/wp-component-editor/ && rg -n '\.\./\.\./\.\.' marketing-site/src marketing-site/scripts ; echo "SWEEP exit=$?"` (zero is the pass condition).

## Verdict

Write your result in the evaluator-result handoff format at `.context/praxis/templates/handoff/evaluator-result.md`: root tokens `not-applicable`, the two marketing tokens pass/fail with output, browser `not-applicable`, qualitative findings. `pass` only when both checks are green and no High+ finding stands.

After evaluating, write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
