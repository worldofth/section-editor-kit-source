# Generator — ffr-6-2: Update `design/adversarial-pre-read.md` for the Astro variant primitive

You are a generator performing a **targeted update** to a reviewer prompt — `.frameworks/frontend/routes/design/adversarial-pre-read.md`. This is the fresh-context adversarial reviewer the `design` route dispatches at the close of its Phase 3 see→react→refine loop. In Phase 6, ffr-6-1 reworked the `design` route's render primitive from raw standalone Tailwind-HTML files to Astro composition-model `.astro` variants, and reworked the built-output path shape. This reviewer prompt's **input contract** still describes the old primitive — it must be updated so the "variant itself" input and the built-output path references match the reworked design handover.

This is a targeted edit, not a rewrite. The reviewer's *methodology* is unchanged — it still reads the direction-contract declaration, the detector floor findings, and the motion manifest, weighs the claim against the measurements, honours the `limitations` caveat, and returns a non-softenable starting read with no pass/fail/ranking. Only the substrate references that name the variant primitive and the served/on-disk path shape migrate.

## Runtime-read list (the live file wins — read each before drafting)

There is no static context file for this task by design: every source below is a live-drifting framework file. Read each from disk at the moment you run and treat what is on disk as authoritative over anything this prompt paraphrases.

- `.frameworks/frontend/routes/design/adversarial-pre-read.md` — **the reviewer prompt you are updating.** Read it fully. The substrate references to migrate are: the Input contract's "plus the variant itself" and its description of the variant (currently raw standalone HTML markup); the "No browser, no re-render" section's path reference (`open {target}/{page}/{variant}.html`); and any "the variant HTML" phrasing that presumes a raw standalone HTML file rather than an `.astro` variant. The reviewer's judgement sections (budget-adherence, the `limitations` caveat, disposition, output contract, boundaries) are unchanged.
- `.frameworks/frontend/routes/design/SKILL.md` — **the reworked design route (ffr-6-1's deliverable).** Read its Phase 3 adversarial-dispatch handover live: what design now hands the reviewer (the variant's `.astro` markup, the direction-contract declaration, the floor findings, the motion manifest) and how it names the built-output path. The reviewer prompt's input contract must reconcile **cell-for-cell** with design's producer-side handover list — the two drift silently unless they are checked against each other (the qfb-5-review M1/L1 drift shape). If design's handover names the variant primitive or path differently from what this prompt paraphrases, trust the live design SKILL and align to it.
- `.frameworks/frontend/references/composition-model.md` — the Astro static-subset conventions and the built-output path contract: an `.astro` authored at `src/pages/<target>/<page>/<variant>.astro` builds to `dist/<target>/<page>/<variant>.html` and serves at `http://localhost:5173/<target>/<page>/<variant>.html` (`build.format: 'file'`). This grounds the correct path shape and the correct description of the variant primitive (an `.astro` file authored to the plain-`class`/real-`<slot>` subset, NOT raw standalone Tailwind-HTML).

## Predecessor Output (what ffr-6-1 produced — RUNTIME dependency)

ffr-6-1 reworked `design/SKILL.md`'s render primitive to Astro composition-model `.astro` variants and its built-output path shape. **This handover does not exist until ffr-6-1 has run** — do not trust this prompt's paraphrase of it; runtime-read the live reworked `design/SKILL.md` Phase 3 adversarial dispatch section and align the reviewer prompt's input contract to what design actually hands over. The load-bearing reconciliation: design hands the reviewer the variant's **`.astro` markup** (the file the route has open in the Astro tree), so the reviewer prompt's "plus the variant itself" input, and every place it says "the variant HTML/markup," must describe the `.astro` variant primitive. The served-URL path shape at which a variant would notionally render is `http://localhost:5173/{target}/{page}/{variant}.html` (built from the `.astro`) — but the reviewer never opens it (it has no browser); the path reference in the "No browser, no re-render" prohibition must name the correct built-output shape.

If ffr-6-1's reworked handover names the variant primitive or path differently, the live design SKILL wins — align to it and note the reconciliation in your handoff.

## What to change (and what NOT to)

Change:

- **The Input contract's "variant itself" description** — the reviewer receives the variant's `.astro` markup (an Astro static-subset file: plain `class`, real `<slot>`), not a raw standalone Tailwind-HTML file. Update the wording so a reviewer reading its markup knows it is `.astro`, and so the load-bearing `limitations`-caveat comparison ("weigh a thin/empty `animations` array against what the variant's markup actually authors") reads the `.astro` markup correctly.
- **The built-output path shape** — the "No browser, no re-render" prohibition names `open {target}/{page}/{variant}.html`; keep the prohibition (the reviewer still never opens a browser) but reconcile the path shape to the built-output served URL (`http://localhost:5173/{target}/{page}/{variant}.html`, built from the `.astro`), and the "never re-run `design-floor.mjs` / `design-motion.mjs`" prohibition unchanged (those already run against built output in the reworked route).

Do NOT change:

- The reviewer's methodology — the three-artefact-plus-variant read, the budget-adherence synthesis, the `limitations` caveat (an empty/thin `animations` array is "not captured," never "no motion"), the derived-not-felt disposition, the no-pass/fail/no-ranking/no-winner rule, the output contract (starting read + grounding observations + what-warrants-the-eye), and the leaf boundaries. These are substrate-independent.
- The frontmatter, if any. This is a reference/prompt file update, not a route SKILL — do not add or restructure frontmatter.
- Anything in `design/SKILL.md`, `composition-model.md`, the pin templates, or any other file. This task's write surface is `adversarial-pre-read.md` ONLY.

## Discipline reminders

- **Producer-consumer reconciliation.** The reviewer prompt's input contract (consumer side) must match `design/SKILL.md`'s Phase 3 handover list (producer side) cell-for-cell. A reviewer prompt expecting an input design no longer hands over, or omitting one design now hands over, is the drift this task exists to prevent.
- **Runtime re-read embedding.** The reviewer prompt already instructs its runtime to re-read the live `design-contract.md` axis vocabulary and the live gate-script contract comments before judging — preserve that. Do not bake a frozen snapshot of the `.astro` conventions into the prompt; where it names the variant primitive, keep it a live-conventions reference, not a frozen field list.
- **Path-reference preflight.** After drafting, confirm any file path or served-URL shape the prompt names resolves to the real built-output contract (`ls`/`git ls-files` or a check against `composition-model.md`), so a stale path does not mislead the reviewer.
- **Do NOT run `git commit`** — the orchestrator owns all commits.

## Acceptance Reasoning (put this in your handoff)

Enumerate: each substrate reference updated (the variant-primitive description; the built-output path shape) with old-vs-new wording; the producer-consumer reconciliation result (the reviewer's input contract vs design/SKILL.md's Phase 3 handover, confirmed cell-for-cell against the live reworked design SKILL); confirmation the reviewer's methodology sections are unchanged; the path-reference preflight result; and a `git status` confirmation that ONLY `adversarial-pre-read.md` (plus task-folder bookkeeping) changed. Boilerplate reasoning is a finding even when present.

## Output

Update `.frameworks/frontend/routes/design/adversarial-pre-read.md`. Return the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
