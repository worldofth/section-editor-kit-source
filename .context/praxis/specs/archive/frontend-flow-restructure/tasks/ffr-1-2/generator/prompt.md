# Generator — ffr-1-2: Rework generate-playground-nav.mjs for the built-output model

You are a generator reworking the playground navigation generator so it scans the **built Astro output** (from ffr-1-1) instead of the retired plain-Vite `playground/<target>/<page>/<variant>.html` tree, and so it accommodates the deeper altitude nesting the restructure introduces.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## Predecessor Output (read this before editing — ffr-1-1)

ffr-1-1 migrated `playground/` to an Astro build-then-serve project and landed a concrete built-output path shape that this script must scan. **Read `.context/praxis/specs/frontend-flow-restructure/tasks/ffr-1-1/handoffs/generator-result-*.md` (latest iteration) first** — it is authoritative for the actual built directory (e.g. a `dist/` tree), the per-variant file layout, and any altitude nesting ffr-1-1 introduced. Do not assume the plan's predicted shape; work from what ffr-1-1 actually built. Line numbers in this prompt are advisory — re-locate every edit site by its structural marker.

## The script today (runtime-read: `scripts/generate-playground-nav.mjs`)

Read the live file. Current shape:

- It scans `PLAYGROUND_DIR` for a fixed three-level `target → page → variant` tree. `listVariants` filters by `extname(name) === '.html'`; `scanTargets` walks exactly `listDirs(target) → listDirs(page) → listVariants(page)`; `renderNav` hard-codes hrefs as `./${target}/${page}/${variant}.html`; it writes `playground/index.html`.
- It exports **nothing** and runs `main()` on import.
- It carries a `DRIFT-GUARD` header marking it as mirrored inline in `.frameworks/frontend/routes/init/SKILL.md` (Step 3, File 5). Do NOT edit that mirror — the lockstep update is Phase 7 (ffr-7-1). Carry a `COORDINATION-NOTE (open)` for it.

## What to change

1. **Scan the built output, not the source tree.** Point the scan at the built directory ffr-1-1 produced (resolve it from the ffr-1-1 handoff / `astro.config.mjs`). Preserve the "regenerate, never hand-edit" invariant — the nav index stays a generated artefact; do not hand-edit the output.
2. **Accommodate altitude nesting.** The restructure promotes altitude (page/section/element) to a folder dimension; the built tree may be deeper than the old fixed three levels. Rework the scan and the href construction so they derive from the actual built tree depth rather than a hard-coded 3-level walk. Keep the direct-route convention: every variant must resolve to a stable, predictable static route the nav constructs directly.
3. **Reconcile the output location and href base** with the built-output serving model (a `dist/`-relative index, per the ffr-1-1 handoff).

## Add Vitest coverage (validations include `test`)

There is currently **no** spec for this script, and it exports nothing. Mirror the pattern of `scripts/design-floor.mjs` / `scripts/design-motion.mjs`, which export their pure functions and guard the CLI entry:

- Export the pure scan/render functions (the `scanTargets`/`renderNav` equivalents) so they are unit-testable in isolation, and guard the `main()` invocation so importing the module for tests does not write `index.html` (e.g. only run `main()` when invoked as the entry script).
- Author `scripts/generate-playground-nav.test.ts` covering: the built-tree scan produces the expected target/page/variant structure against a fixture built tree; href construction matches the built-output route shape; altitude nesting deeper than three levels is handled; and the empty-tree case renders the "no targets found" message. Build the fixture tree in a temp directory — never scan or write into the real built output from a test.

## Boundaries

You do not run the validation gates or the phase review. You do not edit the `init/SKILL.md` mirror (Phase 7). You do not rework `design-floor.mjs` or `design-motion.mjs` (ffr-1-3/1-4). You do not run git commit. Keep changes minimal and surgical; export only what the tests genuinely need.

## Lessons to apply

The task's `lessons` array is empty. Two universal disciplines still bind and should be named in your handoff if load-bearing: `test-failures-never-out-of-scope` (fix any type-check/lint/test failure you encounter, including pre-existing) and `handoff-runtime-read` (the ffr-1-1 handoff, not this prompt's line numbers, is authoritative for the built path shape).

## Output format

Write your result to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`: what changed, files changed (absolute paths), the built directory you scan, how altitude nesting is handled, Deviations (adapting to ffr-1-1's actual built shape is expected), the `COORDINATION-NOTE (open)` for `init/SKILL.md`, and Lessons applied. Then write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
