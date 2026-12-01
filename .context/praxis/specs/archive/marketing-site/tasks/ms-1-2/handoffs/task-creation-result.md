# Task Creation Result: ms-1-2

## Task overview

ms-1-2 internalizes the design tokens into `marketing-site/` and builds the Tailwind v4 global layer. It is the load-bearing self-containment step of the phase: it copies the canonical `src/styles/tokens.generated.css` into the site tree and authors `global.css` (Tailwind import + local token import + `@theme` utility map), so the site resolves its tokens entirely from within its own tree — the precondition for the Phase-8 git extraction. It depends on ms-1-1 (the scaffold).

## Template catalogue patterns referenced

The generator adapts `generator/general.md` as a CSS/config brief (the template names CSS/theme-skin files as a first-class fit). It uses the Mode-B empty-`context[]` + runtime-read-list shape: three live files to read — the canonical token source, the playground layering idiom to reproduce, and the docs-site `skin.css` cross-tree import shown purely as the anti-pattern to avoid. The evaluator adapts `evaluator/prompt.md`'s Isolated Sub-Package Phase Profile; documentation uses `documentation/standard.md`.

## Validations rationale

`validations: [marketing-build]`. A successful `astro build` is the meaningful gate — it proves the local token import resolves and the `@theme` utilities compile. There are no `.ts`/`.tsx` files added (so no `type-check` value beyond what build covers) and no tests (ms-1-5), so `marketing-type-check` and `marketing-test` are omitted. The marketing-scoped token is used rather than the root `build` for the isolated-sub-package reason; `marketing-build` was added to `commands.json` by ms-1-1.

## Prompt design choices

The prompt is optimised for two disciplines that are the whole point of the task: copy the generated token artefact verbatim (never hand-edit — the `schema-generation-invariant` discipline is both prescribed in the task's `lessons` array, matching ms-8-1's identical docs-site token copy, and embedded in the generator prose), and import it locally so no path escapes `marketing-site/`. The docs-site `skin.css` is included in the runtime-read list specifically as the cross-tree-import anti-pattern to recognise and avoid. Boundaries explicitly fence off determinism.css, editor/admin scoping, font wiring (ms-1-3), and the layout (ms-1-4) to prevent scope bleed and edit collisions. The prompt also asks the generator to ensure `global.css` is actually consumed by the build so "utilities compile" is exercised rather than vacuously green. No static context files were staged — all references are canonical, versioned files best read live.

## Concerns and risks

The main risk is a subtle cross-tree import (copying the docs-site pattern by habit) that still "works" locally because the monorepo is present in the working tree — it would only break at Phase-8 extraction. The evaluator counters this with an explicit escape-path grep and a byte-diff of the token copy. A second risk is an orphaned `global.css` that compiles vacuously; the prompt and evaluator both require confirming the layer is genuinely consumed. Validation coverage (build only) is appropriate — there is no behavioural surface to browser-test yet.
