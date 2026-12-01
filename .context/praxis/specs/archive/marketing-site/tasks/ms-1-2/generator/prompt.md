# Generator: ms-1-2 — Internalize design tokens + build the Tailwind v4 global layer

You are a generator implementing task ms-1-2 of the `marketing-site` spec. You internalize the design tokens into the `marketing-site/` tree and build the Tailwind v4 global CSS layer that exposes those tokens as utilities. This is the load-bearing self-containment step: after this task, `marketing-site/` resolves its tokens entirely from within its own tree, with no reference to the monorepo root.

Working directory: `/data/projects/wp-component-editor/`. All paths are relative to that root unless absolute.

## Predecessor context

ms-1-1 scaffolded `marketing-site/` (package.json pinned to astro `^7.3.2`, tsconfig, vitest config, a minimal `astro.config.mjs`, a placeholder `src/pages/index.astro`) and added the `marketing-*` tokens to `config/commands.json`. Read `.context/praxis/specs/marketing-site/tasks/ms-1-1/handoffs/generator-result-*.md` (latest iteration) at the start of your session to confirm the actual scaffold shape and the astro version that landed, then read the current `marketing-site/` tree — do not assume its contents from this prompt.

## Read first (runtime-read list — read the live files)

The `context` array is intentionally empty; read these live and treat the live file as authoritative:

- `src/styles/tokens.generated.css` — the canonical design-token source to copy. This is a GENERATED artefact (emitted by `scripts/generate-tokens.mjs`). Copy it byte-for-byte into the site tree; do NOT hand-edit it, reformat it, or prune it. If it ever needs regenerating, that is done by running the generator, never by editing the copy (per the `schema-generation-invariant` discipline — a generated committed artefact stays in sync only when produced by its generator).
- `playground/playground.css` — the token + Tailwind v4 layering idiom to reproduce. Reproduce its `@import "tailwindcss"` + token-import + `@theme` map structure, MINUS the parts named under Boundaries below.
- `docs-site/src/styles/skin.css` — read this ONLY to see the cross-tree import you must AVOID: it imports `../../../src/styles/tokens.generated.css` from the monorepo root, which is exactly the self-containment blocker this spec exists to remove. Your `global.css` must import the LOCAL copy, never reach up the tree.

## Deliverables

1. `marketing-site/src/styles/tokens.generated.css` — an exact copy of `src/styles/tokens.generated.css`. Copy the file contents verbatim.

2. `marketing-site/src/styles/global.css` — the global Tailwind v4 layer, mirroring `playground/playground.css`'s structure:
   - `@import "tailwindcss";`
   - Import the LOCAL tokens file (`@import "./tokens.generated.css";` or the equivalent relative path from `global.css`'s location) — never a path that escapes `marketing-site/`.
   - A `@theme` block mapping the `--sek-*` custom properties into Tailwind's theme so they compile to utilities, mirroring the playground's map.

## Boundaries (what to strip from the playground idiom)

- Do NOT copy or `@import` `playground/determinism.css` — it is a screenshot-determinism capture artefact, wrong for a deployable site. Its absence is an acceptance criterion.
- Do NOT carry over any `.sek-editor` / `.sek-admin` scoping wrappers from the playground CSS — the marketing site is not the plugin admin surface; the tokens apply at the document root.
- Do NOT reach into the monorepo root for the token import (the docs-site `skin.css` anti-pattern). The import must resolve inside `marketing-site/`.
- Do NOT wire fonts here (`--sek-font-family-*` gets pointed at the Astro Fonts API cssVariables in ms-1-3) and do NOT create `BaseLayout.astro` (ms-1-4). Keep this task to tokens + the global layer.

## Verify

The global layer is validated by a successful build (tokens resolve, utilities compile):

```
cd marketing-site && npm run build
```

The build must exit green before you declare the task complete (per `test-failures-never-out-of-scope`: a red gate is not a pass-eligible state). If `global.css` is not yet consumed by any page/layout in the current scaffold, ensure it is imported somewhere the build processes it (e.g. imported from the placeholder page or wired via `astro.config` per the playground idiom) so that "utilities compile" is actually exercised rather than vacuously true — note in your handoff how you confirmed the layer compiles.

## Output

Return your result in the generator-result handoff format at `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed (absolute paths), deviations ("None." if you followed the task exactly), and lessons applied — name `schema-generation-invariant` and how you applied it (copied the generated `tokens.generated.css` verbatim from the canonical source rather than hand-editing). Then write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
