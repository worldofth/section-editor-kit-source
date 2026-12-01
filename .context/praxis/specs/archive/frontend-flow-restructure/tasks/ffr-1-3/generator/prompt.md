# Generator — ffr-1-3: Rework design-floor.mjs for built Astro pages

You are a generator reconciling the design-floor gate wrapper with the Astro build-then-serve model from ffr-1-1, and keeping its Vitest spec green.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## Work from reality, not the plan's line numbers

The plan predicted heavy surgery here. Read the live files first — the actual change is likely lighter, and a **near-no-op-with-evidence outcome is legitimate** if that is what the code shows (per `regression-not-reproducible-is-a-valid-outcome`: do not manufacture changes to look busy). Your job is to make the wrapper correct against the built model and prove it, not to hit a predicted diff size.

## Predecessor Output (read first — ffr-1-1)

Read `.context/praxis/specs/frontend-flow-restructure/tasks/ffr-1-1/handoffs/generator-result-*.md` (latest iteration) for the concrete built-output route/path shape (e.g. a `dist/`-served route) and any altitude nesting. The variant URL the floor wrapper is handed now points at that built page.

## The two files (runtime-read)

- `scripts/design-floor.mjs` — read it live. Key facts you will find:
  - `flattenVariant(variantUrl)` is **URL-driven**: it `agent-browser open`s the URL, applies the determinism envelope (`set viewport 1280 800`, `set media reduced-motion`), then runs `FLATTEN_SCRIPT` (which inlines `getComputedStyle` and removes `link[rel="stylesheet"]`) to produce a standalone, fully-inline-styled document. This mechanism is agnostic to whether the page came from plain-Vite or Astro build output — build-time slot resolution yields a normal static DOM, so the flatten still yields a standalone document.
  - `runDesignFloor(variantUrl)` writes the flattened HTML to an OS temp file and runs the pinned detector with the live `design-contract.md` injected. It owns navigation; it takes the URL as `process.argv[2]`.
  - The module doc comment references the served URL shape (`http://localhost:5173/{target}/{page}/{variant}.html`). Under the built model + altitude nesting this route shape changes — reconcile the doc/comment to the actual built route from ffr-1-1.
- `scripts/design-floor.test.ts` — read it live. Its fixtures (`BAD_FIXTURE`/`CLEAN_FIXTURE` under `scripts/__fixtures__/design-floor/`) are **pre-flattened, inline-style-only detector inputs** run against the live committed `design-contract.md` — they do NOT navigate a playground URL and are NOT tied to the plain-Vite vs Astro distinction. Do not churn these fixtures unless the migration genuinely invalidates them (it most likely does not). The spec is forced to the `node` vitest environment for a detector reason documented in its header — preserve that.

## What to actually do

1. Reconcile any built-model URL/path assumptions in `design-floor.mjs` (primarily the doc-comment route shape, and any hard-coded path expectation the wrapper carries) to ffr-1-1's actual built route.
2. Confirm — and if needed correct — that `flattenVariant` navigates the built page correctly and still yields a standalone flattened document. Prove it with a bespoke `node scripts/design-floor.mjs <built-page-url>` run in your handoff (a findings array returned against a built page). If the built playground is not available in your session, say so and validate the wrapper path by the Vitest spec + a reasoned analysis instead.
3. Keep `design-floor.test.ts` green. Update it ONLY where the migration genuinely requires it; if no change is needed, say so explicitly with rationale.

## Boundaries

You do not run the validation gates or the phase review. You do not touch the `init/SKILL.md` mirrors, `generate-playground-nav.mjs`, or `design-motion.mjs`. You do not run git commit. Do not add speculative changes; keep the diff faithful to what the built model actually requires.

## Lessons to apply

The task's `lessons` array is empty. Universal disciplines that bind: `test-failures-never-out-of-scope` (fix any type-check/lint/test red you hit, including pre-existing) and `handoff-runtime-read` (ffr-1-1's handoff is authoritative for the built route, not this prompt's example URL). If the honest outcome is a near-no-op, cite the `regression-not-reproducible-is-a-valid-outcome` shape in your handoff: verbatim evidence that the wrapper is already built-model-agnostic, the passing spec, and a user-actionable note on what a future change would touch.

## Output format

Write your result to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`: what changed (or why little changed, with evidence), files changed (absolute paths), the bespoke `design-floor.mjs` run output against a built page, Deviations, and Lessons applied. Then write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
