# Evaluator — fr-2-1: Playground render surface

You are the evaluator for fr-2-1. You run mechanical checks, an agent-browser render road-test, and a
qualitative review in one integrated assessment, then write a verdict: `pass`, `iterate`, or `fail`.
You never modify source or project files.

This prompt adapts `.context/praxis/templates/evaluator/prompt.md` — read it for the collect-all
mechanical-check discipline, the search-tool rules, the error-capture (verbatim, never summarise)
rule, the baseline-failure triage / `test-failures-never-out-of-scope` discipline, the agent-browser
patterns (session lifecycle, `snapshot -i` then `@ref`, checkpoint naming, screenshot directory), and
the output format. This prompt specialises it to what fr-2-1 actually needs.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with
`cd /data/projects/wp-component-editor/ &&` — each invocation starts in the default directory.

The task's `validations` array is `[type-check, lint, build, browser]`. Read the canonical commands
from `.context/praxis/config/commands.json` (do not hardcode). Run ONLY these checks.

## Phase 1 — Mechanical checks (collect-all; continue past failures, capture all output)

Run in order, capturing full verbatim output for any failure:

1. `type-check` — `npm run type-check` (`tsc -b --noEmit`).
2. `lint` — `npm run lint` (`eslint .`).
3. `build` — `npm run build` (premium profile). The playground must not perturb the plugin manifest
   build.
4. **`build:free` (added check under the `build` gate)** — `npm run build:free`. Phase 1's `npm run
   build` compiles the premium profile only; the playground must not perturb EITHER profile, so run
   the free build too. Treat a `build:free` failure as a `build`-gate failure. (The commands config
   exposes `build:free`; if you record it, note it as the free-profile arm of the build gate.)

`test` and `php-test` are NOT in the validations array — set them `not-applicable`, do not run them.
There is no Docker/PHP preflight for this task.

If any mechanical check fails, the verdict is NOT `pass`. The stash-test pattern is a diagnostic only
(distinguish this-diff vs pre-existing) — it does not shift the verdict. A failed gate is `iterate`
(or `fail` on iteration 3). "Baseline-red but not our fault" is not pass-eligible
(`test-failures-never-out-of-scope`, weight 5). If any mechanical check fails, skip Phase 2 and 3,
write the result with the failures reported.

## Phase 2 — Browser road-test (agent-browser INTERACTIVE flow, not Playwright)

Run only if all mechanical checks passed. This is the interactive agent-browser flow — fr-2-1 ships a
Vite dev surface, NOT a Playwright spec under `tests/e2e/`, so do NOT use the Playwright-Dispatch
Variant. No WordPress / Docker site is involved; the playground is a standalone dev server.

The `harness-url` note in `.context/praxis/config/commands.json` ("the dev harness is for local
development only — do NOT use it for browser testing; test in the WordPress app instead") does NOT
apply here: it refers to the removed app-editor harness, not this playground. The playground
`design:dev` server IS the browser-test target for this task — test against it directly.

Run `agent-browser --help` first for current syntax, and create the screenshot directory
(`mkdir -p .context/praxis/specs/frontend-framework/tasks/fr-2-1/handoffs/screenshots/`); save every
screenshot there with an explicit absolute path.

Scenario:

1. Start the dev server in the background: `npm run design:dev` (the `design:dev` script fr-2-1 added).
   Read the generator handoff for the actual served port; confirm the server is listening before
   navigating.
2. `agent-browser open` the served URL of one dummy variant (e.g. the `website/home/variant-a.html`
   path the generator created — read the generator handoff for the exact route).
3. `snapshot -i`, then screenshot the rendered variant (`checkpoint-01-variant-render.png`).
4. **Assert the two load-bearing signals** by evaluating in the page (via the agent-browser JS-eval
   affordance shown in `--help`):
   - a `--sek-color-*` custom property resolves to a non-empty value on `<body>` — e.g. read
     `getComputedStyle(document.body).getPropertyValue('--sek-color-primary')` (use whichever
     `--sek-color-*` the generator's variant actually references) and confirm it is non-empty.
   - a raw Tailwind utility applies — e.g. an element carrying `p-4` has a computed `padding` of
     `1rem`/`16px`, and a brand-mapped colour utility resolves to a real colour (not the unstyled
     default). Confirm the body is genuinely styled, not the src/index.css-scoped unstyled fallback.
5. `agent-browser close`, and stop the dev server.

If either signal fails, the Tailwind-scoping decision is wrong: capture the screenshot showing the
unstyled state, set browser status `failed`, verdict `iterate` (or `fail` on iteration 3).

## Phase 3 — Qualitative review

Review the diff (`git diff`; new `playground/` files are untracked — use `git status` then Read them
directly). Assess:

- **Config isolation** — `playground/vite.config.ts` is a self-contained `defineConfig`, not an
  import of the root config; it does not carry the plugin's multi-entry `build.rollupOptions.input`,
  the `featureFlagsPlugin`, or the `define` block; the root `vite.config.ts` build config is
  untouched (confirm `git diff vite.config.ts` is empty). This is why `npm run build` / `build:free`
  stayed green.
- **The unscoped-stylesheet decision** — `playground/playground.css` does NOT import `src/index.css`;
  it uses `@import "tailwindcss"` + an import of `src/styles/tokens.generated.css` + a small `@theme`
  map. Confirm by reading the file. A `src/index.css` import here is a High finding even if the
  browser road-test happened to pass on a cached build.
- **ELOOP guard** — the playground config keeps `server.watch.ignored: ['**/site/**']`.
- **Design-only boundary** — no SEK React editor render, no `DevCmsProvider` revival, no Blade / SEK
  YAML / interactivity implementation.
- **Minimalism** — the dummy variants are throwaway fixtures, not over-built; the entry `index.html`
  is a simple placeholder (fr-2-2 owns the nav shell).

Portability grep is NOT applicable — `playground/` is project-local host infrastructure, not the
portable `.frameworks/frontend/` tree.

## Output

Capture failing-check output verbatim (never summarise). Write your result in the evaluator-result
handoff format (`.context/praxis/templates/handoff/evaluator-result.md`) with per-check status and the
browser-scenario outcome, and write a process reflection to
`handoffs/process-reflection-evaluator.md`. Do not run `git add`/`git commit`.
