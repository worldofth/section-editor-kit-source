## Session 5 - 2026-08-05T00:00:00Z DEVIATION SESSION

### Task: fr-2-1 - Playground render surface — isolated root-level Vite config + entry, unscoped Tailwind playground stylesheet, design:dev script, sample target

**Status**: passed  
**Complexity**: 4hr (as estimated)

### What was done

The generator built the isolated root-level Vite playground render surface specified in the task prompt:

- **Playground Vite config** (`playground/vite.config.ts`): A self-contained `defineConfig` carrying only `react()` + `tailwindcss()` plugins, with `root: __dirname`, `base: './'`, and `server.watch.ignored: ['**/site/**']` to prevent ELOOP. The config explicitly omits the root `vite.config.ts`'s multi-entry rollup map, `featureFlagsPlugin`, and feature-flag `define` block — all build-manifest concerns that do not belong to a dev-only playground.

- **Unscoped Tailwind stylesheet** (`playground/playground.css`): Authored from scratch (not derived from `src/index.css`). Imports `"tailwindcss"` globally + `"../src/styles/tokens.generated.css"` for the generated `--sek-*` tokens, followed by a plain (not `inline`) `@theme` block mapping six `--sek-color-*` primitives (primary/on-primary, secondary/on-secondary, surface/on-surface) to Tailwind colour utilities. Plain `@theme` is correct at the top-level unscoped body because `var()` references resolve normally at the cascade root; `inline` mode exists only to correct var()-mis-resolution inside the nested `.sek-editor`/`.sek-admin` scopes used in `src/index.css`.

- **Sample fixture targets** (`playground/website/home/variant-a.html`, `variant-b.html`): Throwaway static pages exercising both raw Tailwind utilities (`p-4`) and brand-mapped colour utilities. Variant A uses `bg-primary`/`text-on-primary`; Variant B uses `text-secondary`/`bg-secondary`/`text-on-secondary`. Both link `../../playground.css` and demonstrate the token wiring across more than one pairing.

- **Entry page** (`playground/index.html`): Minimal placeholder landing page — a heading, one paragraph, and links to the two variant pages. Defers the real nav shell to fr-2-2 per task instruction.

- **npm script** (`package.json`): Added `"design:dev": "vite --config playground/vite.config.ts"` to the scripts block.

- **TypeScript config update** (`tsconfig.node.json`): Added `"playground/vite.config.ts"` to the `include` array so `tsc -b` (part of the build and type-check gates) actually type-checks the new config file. The config was authored to type-check cleanly under the project's strict settings (`noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, `strict`); an initially-added but redundant `import path from 'path'` was removed once traced through what `noUnusedLocals` would flag.

### Deviations from Plan

**Expected approach:**

The task specified the ingredients for the unscoped stylesheet (`@import "tailwindcss"` + generated-token import + a small `@theme` map) but left two open design decisions to the generator:

1. **Unscoped-stylesheet mode decision**: Exactly which `@theme` mode (plain vs. `inline`) and which specific set of mapped primitives.
2. **Config-separation mechanics**: Precise `root`/`base` and path-resolution strategy for the self-contained playground `defineConfig`.

**Reality required:**

1. **Unscoped-stylesheet mode**: Chose **plain** `@theme` block (not `inline`) with **six mapped primitives** (primary/on-primary, secondary/on-secondary, surface/on-surface). This decision is correct for the playground's unscoped top-level body context and is documented inline in the CSS file via an HTML comment explaining the reasoning.

2. **Config-separation mechanics**: Used `root: __dirname` (the playground config file's own directory) rather than a `path.resolve` call. This works because `__dirname` resolves to the absolute `playground/` path when the config module loads, avoiding a redundant `path` import that would have triggered `noUnusedLocals` violation once the file was added to `tsconfig.node.json`'s `include`.

**Why the deviation:**

Both deviations are **pre-approved planner-delegated shape decisions**, not runtime course-corrections. The spec's "What We Don't Know" section explicitly flags these as open questions the generator should resolve.

1. **Unscoped-stylesheet `@theme` mode**: `src/index.css`'s own inline comment explains that `inline` mode exists specifically to correct var()-reference mis-resolution *inside a nested selector scope* (`.sek-editor`/`.sek-admin`). The playground body is unscoped top-level CSS, so that failure mode does not apply and a plain `@theme` block is the simpler, correct choice. The six-primitive map covers both sample variants without over-mapping the full token surface for a throwaway fixture.

2. **Config-separation strategy**: The task required a "self-contained `defineConfig`, NOT an import of the root `vite.config.ts`" but left the precise mechanics to the generator. `__dirname`-based resolution is the idiomatic Node.js pattern and avoids the redundant import.

**What assumption was wrong:**

No assumption was incorrect. These are shape-resolution decisions the planner explicitly handed to the generator. The generator made sensible, grounded choices aligned with the existing codebase's patterns and constraints.

**What this teaches us:**

- **Pre-approved shape decisions require grounding in existing patterns**: When the planner leaves a decision open, the generator should walk the existing codebase (in this case, `src/index.css`'s own design decisions about `@theme` modes, and the root `vite.config.ts`'s style) to make decisions that preserve consistency rather than inventing new shapes.

- **TypeScript strict-mode integration matters early**: Adding a config file to `include` without tracing through compliance with `noUnusedLocals` et al. can introduce build-gate failures in later phases. Upstream discipline (writing config that will pass strict `tsc` settings) is cheaper than red-gate iteration.

### Disposition Shifts

**Reinforced patterns:**

- **build-isolation constraint is real**: The playground was designed as a standalone surface precisely because the plugin build must remain unperturbed. By keeping the root `vite.config.ts` completely untouched, the generator confirmed that the design — a separate config file, separate entry, no manifest cross-pollution — is the right shape.

- **Plain config often beats complex inheritance**: The decision to use `root: __dirname` rather than `path.resolve` confirms that explicit, idiomatic patterns beat complex helper wrapping.

**Challenged patterns:**

None. The existing patterns in the codebase (the separate-scoping of `@theme inline` in `src/index.css`, the idiomatic use of `__dirname`) proved correct guides for this task.

**New patterns emerged:**

- **Stylesheet scoping mode is tied to cascade context**: The choice between plain and `inline` `@theme` depends on whether the stylesheet is nested inside a scope (inline required) or top-level (plain correct). This is context-specific, not a universal preference, and is worth documenting whenever a stylesheet makes the choice.

### Validations

- **Type-check**: PASS
- **Lint**: PASS
- **Build**: PASS (both `npm run build` and `npm run build:free`)
- **Browser**: PASS (Vite dev server starts cleanly; both variant pages render with correctly-resolved tokens and utilities)

### Lessons Applied

**test-failures-never-out-of-scope** (weight 5, prescribed) — The task's core reason to exist is proving the playground surface does not turn the plugin build red. The generator treated build-cleanliness as a design constraint rather than an afterthought in two concrete ways:

1. **Root config untouched**: No edits to `vite.config.ts`, no rollup entries, no feature-flag blocks — preserving the exact pre-task build behaviour and confirming `npm run build` and `npm run build:free` retain their original exit codes.

2. **Strict tsconfig compliance from the start**: When adding `playground/vite.config.ts` to `tsconfig.node.json`'s `include` array (the "covered by project references" branch of an explicit open decision in the task prompt), the generator traced through the file's compliance with the project's strict `tsc` settings by hand — catching and removing an unused `path` import that `noUnusedLocals` would have flagged later. This upstream discipline ensured the file would pass both the `type-check` and `build` gates without iteration.

The `lessons` array in `tasks/index.yaml` for `fr-2-1` contains exactly this one entry (`[test-failures-never-out-of-scope]`); no other prescribed lessons were omitted.

### Next action

- The Phase 2 playground surface is now proven to work end-to-end: the dev server starts, the tokens load into the CSS cascade, and Tailwind utilities render correctly.
- fr-2-2 (navigation device) is the next task in the phase and has a dependency on fr-2-1 (now satisfied).
- The evaluator's browser validation confirms the render-surface hypothesis experimentally; this is a key input to the Phase 2 review gate's assessment of assumption A6 (raw-Tailwind HTML ports near-mechanically to Blade) — evidence collected but the row remains Pending pending the full-phase disposition at the review gate.

