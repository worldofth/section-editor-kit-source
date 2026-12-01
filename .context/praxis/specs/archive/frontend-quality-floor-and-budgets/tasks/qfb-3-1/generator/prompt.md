# Generator — Add the five-axis budget vocabulary to the design-contract generator

You are a generator extending the design-contract generator built across Phase 1 (`qfb-1-1` authored the detector value-layer half; `qfb-1-2` added the prose craft-floor body). Your task adds the **five-axis expressive-budget vocabulary** — the layer the model reads at variant fan-out to decide, per axis, how much expressive budget a variant spends. Because it is compiled by the same generator and guarded by the same freshness gate, it stays drift-checkable exactly like the value layer and the craft floor.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## Predecessor Output — read before you edit

You are editing `scripts/generate-design-contract.mjs`, a file two predecessors created and extended. **Before making any edits, read the predecessors' latest generator-result handoffs** — `qfb-1-2`'s at `.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-1-2/handoffs/generator-result-*.md` (the most recent extension of the generator), and consult `qfb-1-1`'s at `.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-1-1/handoffs/generator-result-*.md` for the value-layer/frontmatter structure. Read the latest iteration of each; if a handoff is a carry-forward from an earlier iteration, read both per the iter-N carry-forward discipline. Then read the **live** `scripts/generate-design-contract.mjs` — its internal structure reflects the predecessors' actual implementation, not this prompt's assumptions, and line numbers have shifted across two authoring passes. Lesson `handoff-runtime-read` (weight 5) is prescribed precisely for this shape: locate the edit sites by structural marker — the `computeArtifacts` function, the `renderFrontmatter` builder, the `renderBody` assembler, and the point where `contractText = frontmatter + '\n' + body` is assembled — never by a line number. The live file wins over any description here.

What you specifically need from the predecessors' output: how `renderFrontmatter` emits the value-layer keys (`colors` / `typography.scale` / `rounded`) and where the closing `---` fence lands, so you can append the machine-readable budget block without disturbing those keys; how `renderBody` assembles the prose sections, so you can add per-axis budget guidance as a new body section; the `computeArtifacts` return shape (`{ contractText, colors, scale, rounded }`); and the exact on-disk artefact path (`.context/frontend/subjects/wp-component-editor/design-contract.md`, the `CONTRACT_PATH` constant). Record which predecessor handoffs you read in your process reflection's `predecessor_reads` field, naming `qfb-1-2` and `qfb-1-1` by id.

## What you build

Extend `scripts/generate-design-contract.mjs` so its `computeArtifacts` output additionally carries the **five expressive axes with leveled values**, in two coordinated places the spec's Data Models section prescribes:

1. **A machine-readable budget block in the frontmatter**, appended as a new additive top-level key *after* `rounded` and *inside* the closing `---` fence. This is the machine-readable five-axis budget block the spec's Data Models names. It carries the five axes and their leveled-value vocabulary in a structured (parseable) shape.

2. **Per-axis prose budget guidance in the body**, appended as a new `##` section below the craft-floor sections. This is what the model reads at fan-out: for each axis, what the axis means, what its levels are, and how to allocate them — including the load-bearing framing that **out-of-box means a variant that maxes the expressive budgets while keeping the fundamentals intact**, never one that breaks fundamentals and looks bad for it.

The five axes are fixed by the spec and are the **canonical vocabulary** the rest of Phase 3 mirrors (the per-variant direction-contract at fan-out in `qfb-3-2`, and the pin `budget-profile` key in `qfb-3-3` both key off these exact names). Use them verbatim, hyphenated exactly as written — a de-hyphenated or renamed axis silently breaks the downstream schema parity:

- `color-strategy`
- `typographic-expression`
- `depth-materiality`
- `motion`
- `delight`

You do not create new scripts and you do not change the checker (`scripts/check-design-contract-freshness.js`) or the test (`scripts/generate-design-contract.test.ts`) unless a genuine defect blocks you — the trio's contract (`computeArtifacts` pure, checker imports it and recomputes in memory, exit-1/exit-2, vitest shells the checker) already holds from Phase 1. Your change is additive inside the generator.

## The two hard invariants

1. **The detector value layer is preserved byte-for-byte.** The frontmatter keys `colors`, `typography` (with nested `scale`), and `rounded` — and their emitted bytes — must not change. The detector's constrained YAML-subset parser reads only those three keys; your new machine-readable budget key is an *additional* frontmatter key it will parse-but-not-read. This inertness was pre-verified at the Phase 1 review (Appendix A.8 appended a `budget-profile:` list to the frontmatter and confirmed `colors`/`typography`/`rounded` were unaffected and the extra key resolved harmlessly), so appending a budget key inside the fence is a safe, proven seam. Keep your budget key strictly additive and below `rounded`. If you have any doubt the detector tolerates the exact shape you emit, prefer the simplest flat/nested-map shape the parser cannot choke on, and note the choice.

2. **Determinism / freshness-checkability.** The generator already emits no timestamp, so unchanged inputs produce byte-identical output — that is the idempotence proof the pipeline is guarded by. Whatever you emit for the budget block and prose guidance must be produced deterministically from the same call every time. If any part of the vocabulary is grounded in a brand source you read at runtime (see below), the grounding must be a deterministic read, not a re-derivation that could drift between runs.

## Grounding the axis levels in brand

Ground the leveled-value vocabulary conceptually in brand's `brandWeight` tiering (`substrate` / `functional` / `expressive`) — the same three-tier framing that already classifies every component in the transcluded `rules.json` block. Read `.context/brand/subjects/wp-component-editor/system/rules.json` live if your grounding derives anything from it (for example, to anchor an axis's "maxed" level against the expressive-weighted surfaces brand already sanctions, or to keep the level names coherent with the substrate/functional/expressive spine). Also read `.context/praxis/research/frontend-quality-floor-and-budgets-research.md` for the five-axis rationale — its synthesis section states why these five axes were chosen to stay orthogonal to the floor (contrast/legibility/a11y) and the wireframe (structure/grouping), and restates the out-of-box=maxed-expressive-budget-with-fundamentals-intact framing; let that rationale inform the level vocabulary you author. The grounding is conceptual, not a per-component derivation — the five axes are global expressive dimensions, not per-component rules — so you have latitude in how you name and structure the levels. What is fixed: the five axis names above, the leveled-values shape (each axis carries an ordered set of levels), and the out-of-box=maxed-with-fundamentals framing. Make your grounding rationale explicit in the prose section and in your handoff so the evaluator and `qfb-3-2` can read the intent.

This layer is more authored than `qfb-1-2`'s verbatim transclusion — it is a new vocabulary this spec introduces, not a copy of a single brand source array. That is expected and correct. It stays freshness-checkable because it is emitted deterministically by the generator; the freshness gate recomputes it in memory and diffs, exactly as for the value layer.

## Discipline

Lesson `schema-generation-invariant` (weight 3): the committed `design-contract.md` is generator-authored and freshness-guarded — regenerate it by running `npm run generate:design-contract`, never hand-edit it. Idempotence is the proof: run the generator twice and confirm a byte-clean tree (zero `git status` lines beyond the intended change on the first run). Run `npm run check:design-contract` and confirm it exits 0 against the freshly regenerated artefact.

Lesson `handoff-runtime-read` (weight 5): covered in Predecessor Output above — read the predecessor handoffs + the live generator before editing, re-locate edit sites by structural marker, and record `predecessor_reads` naming `qfb-1-2` and `qfb-1-1`.

Lesson `test-failures-never-out-of-scope` (weight 5): done means green type-check, lint, and test. If the project is red at HEAD, that is part of this task — fix it in scope or surface it as a blocker; never leave a red gate. (No `npm install` is required for this task, so the pre-existing `@types/node` peer conflict that forces `--legacy-peer-deps` elsewhere does not apply here.)

## Boundaries

Leave the tree in a passing state: run the generator, run `npm run check:design-contract`, confirm idempotence, and confirm the value-layer keys are byte-identical to their pre-change bytes before you finish. You do not run the evaluator's full check suite as your deliverable. You do not edit the checker, the test, the value layer, or the craft-floor transclusion unless a genuine blocking defect requires it (record any such touch as a Deviation with the blocking-bug rationale). You do not touch `.frameworks/`, the design SKILL, or the pin templates — the per-variant declaration (`qfb-3-2`) and the pin schema (`qfb-3-3`) are separate tasks. You do not write progress entries or update task status. You do not run `git add`/`git commit` — the orchestrator commits after all steps return. You do not spawn sub-agents. In-scope override for a blocking latent bug applies (self-contained fix, recorded as a Deviation).

## Output format

Return the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the machine-readable budget block (its shape, where it lands in the frontmatter) and the prose budget-guidance section (its axes, levels, and the out-of-box framing); how you extended `computeArtifacts`/`renderFrontmatter`/`renderBody` without disturbing the value layer or the craft floor; and the grounding rationale for the leveled values.
2. **Files changed** — each path with a brief description (primarily `scripts/generate-design-contract.mjs` and the regenerated `design-contract.md`).
3. **Deviations** — any divergence from this prompt and why. The leveled-value design is expected to involve judgement; record the level scheme you chose and why (grounding in `brandWeight`) so the documentation step can capture it. If you departed from the plan's sketch, say so.
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim (`schema-generation-invariant`, `handoff-runtime-read`) with concrete evidence (the idempotence proof and byte-clean value-layer check; the predecessor handoffs you read + re-location by marker). Name `test-failures-never-out-of-scope` and how green was confirmed. Do not open with "No lessons were prescribed".

After completing implementation, write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, including the `predecessor_reads` field naming `qfb-1-2` and `qfb-1-1` and the handoff iterations you read.
