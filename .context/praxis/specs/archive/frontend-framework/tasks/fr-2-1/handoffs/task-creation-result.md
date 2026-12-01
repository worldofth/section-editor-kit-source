# Task Creation Result — fr-2-1

## Task overview

fr-2-1 (Phase 2, Playground infrastructure) builds the isolated root-level Vite playground that serves
raw-Tailwind-HTML design variants inheriting the real SEK `--sek-*` tokens. It is the first
runtime-code task in the spec and is deliberately built before any route depends on it, so the render
surface is reality-tested. Deliverables: a self-contained `playground/vite.config.ts`, a placeholder
`playground/index.html` entry, a new unscoped `playground/playground.css`, a sample `playground/website/`
target with two dummy variant pages, and a `design:dev` npm script.

## Template catalogue patterns referenced

- Generator: `templates/generator/general.md` — adapted. General.md is the config/HTML/CSS/TS backbone
  (Vite config + static HTML, no JSX component work), which matches fr-2-1's shape. The prompt embeds
  the two load-bearing constraints (Tailwind scoping; build isolation) as hard rules and uses the
  general.md "static context declined for canonical project files" + self-contained-prompt disciplines
  to carry an annotated runtime-read list instead of staged snapshots.
- Evaluator: `templates/evaluator/prompt.md` — adapted. Kept type-check / lint / build; added an
  explicit `build:free` arm under the build gate (Phase 1 `npm run build` compiles premium only, and
  the playground must not perturb either profile); stripped `test` and `php-test`; kept the browser
  phase as the agent-browser INTERACTIVE flow (explicitly NOT the Playwright-Dispatch Variant, since
  the deliverable is a dev server, not an e2e spec). Qualitative section tuned to config isolation, the
  unscoped-stylesheet decision, and the ELOOP guard.
- Documentation: `templates/documentation/deviation.md` — chosen over standard.md because the generator
  resolves design decisions the plan left open (stylesheet + config shape) and the plan names Phase 2
  as the deviation concentration.

## Validations rationale

`[type-check, lint, build, browser]`, all confirmed present in `.context/praxis/config/commands.json`
(`type-check`, `lint`, `build`, `build:free`; browser via agent-browser). `test` is excluded — the
deliverable is a Vite config plus static HTML with no unit-test surface. `php-test` is excluded — no
PHP. The `build:free` arm is added inside the evaluator's build gate rather than as a separate
validations entry, because the composition contract keys the browser/mechanical split on the four
canonical names; `build:free` is the free-profile arm of the same `build` gate.

## Prompt design choices

The generator prompt is optimised around the phase's single biggest risk — the Tailwind-scoping
gotcha. It states plainly that the playground body is a plain `<body>` (not `.sek-editor`/`.sek-admin`),
that `src/index.css` must NOT be imported (its utilities are scope-nested), and that the playground
gets its own unscoped stylesheet importing `src/styles/tokens.generated.css` + `@import "tailwindcss"`
+ a small `@theme` map. The build-isolation constraint is the second hard rule: separate config, root
`vite.config.ts` build untouched, `npm run build` and `build:free` both stay green. The prompt also
corrects the plan's stale SEK-rename dist paths (`section-editor-kit{,-pro}`, not
`wp-component-editor`). Context is declined in favour of a runtime-read list of canonical versioned
files (vite.config.ts, package.json, src/index.css, tokens.generated.css, sage vite.config.js) plus
the research doc §2/§3, per the general.md canonical-file discipline — a static snapshot would go
stale and these files are the authoritative current state.

## Concerns and risks

- The Tailwind-scoping reality-test is genuinely empirical; the `@theme` mapping may need iteration to
  get brand-coloured utilities resolving on a plain body. The evaluator's two browser assertions
  (`--sek-color-*` resolves on body; a raw utility applies) are the gate that catches a wrong scoping
  decision. This is the expected locus of any Phase 2 deviation.
- Type-check coverage of the new playground TypeScript: `tsc -b` runs the project's build references;
  the generator must ensure the playground config/entry TS is type-clean and lint-clean without
  loosening the plugin's tsconfig. Flagged in the prompt.
- No predecessor dependencies (Phase 2 is independent of Phase 1), so there is no Predecessor Output
  section and no predecessor-deviation carry-forward.

## Post-review revisions (fr-2-review iter-1 REQUEST_CHANGES)

- [Low] The evaluator's browser phase now explicitly neutralises the `harness-url` note in
  `commands.json` (which forbids using the removed app-editor harness for browser testing) — the note
  does not apply to the playground `design:dev` server, which IS this task's browser-test target.
