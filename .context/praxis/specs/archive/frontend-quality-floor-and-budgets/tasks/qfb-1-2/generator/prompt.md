# Generator — Transclude the prose craft-floor into the design-contract generator

You are a generator extending the design-contract generator built by the predecessor task `qfb-1-1`. That task authored the value-layer half (detector-parseable frontmatter compiled from brand tokens); your task adds the **prose craft-floor body** — the layer the model reads at variant fan-out — by transcluding scattered brand material into the contract's body. Because the body is compiled by the same generator and guarded by the same freshness gate, it stays drift-checkable.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## Predecessor Output — read before you edit

You are editing `scripts/generate-design-contract.mjs`, a file the predecessor created. **Before making any edits, read qfb-1-1's latest generator-result handoff** at `.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-1-1/handoffs/generator-result-*.md` (read the latest iteration; if it is a carry-forward from an earlier iteration, read both per the iter-N carry-forward discipline). Then read the **live** `scripts/generate-design-contract.mjs` — line numbers and internal structure reflect qfb-1-1's actual implementation, not this prompt's assumptions, and may have shifted across its iterations. Lesson `handoff-runtime-read` (weight 5) is prescribed precisely for this shape: locate the edit site (where `computeArtifacts` assembles the contract text) by structural marker — the function name and the frontmatter-assembly point — never by a line number. The live file wins over any description here.

What you specifically need from the predecessor's output: how `computeArtifacts` assembles the contract string (so you append the prose body below the frontmatter without disturbing the value layer), whether it already emits a minimal body heading you extend, and the exact on-disk artefact path (`.context/frontend/subjects/wp-component-editor/design-contract.md`). Record which predecessor handoff you read in your process reflection's `predecessor_reads` field, naming `qfb-1-1` by id.

## What you build

Extend `scripts/generate-design-contract.mjs` so its `computeArtifacts` output carries a prose craft-floor body below the frontmatter. The body **transcludes verbatim blocks** from brand's scattered craft material. Then regenerate the committed `design-contract.md` and confirm the freshness gate stays green.

You do not create new scripts and you do not change the checker or the test unless a genuine defect blocks you — the trio's contract (`computeArtifacts` pure, checker imports it, exit‑1/exit‑2, vitest shells the checker) already holds from qfb-1-1. Your change is additive inside the generator.

## Transclusion sources — read live, copy verbatim

Read these brand files at runtime (verbatim transclusion REQUIRES reading the live sources — a frozen snapshot would risk byte-drift, and byte-identity is exactly what keeps the body freshness-checkable):

- `.context/brand/subjects/wp-component-editor/system/rules.json` — copy the component do/dont statements and the `_global` invariants verbatim. Each rule carries a `brandWeight` (substrate / functional / expressive); preserve that classification in the transcluded block so the model can read the weight at fan-out.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — copy the `terminology-bank.banned` list (the banned-vocabulary blocklist) verbatim.
- `.context/brand/subjects/wp-component-editor/sessions/distilled-principles-v1.md` — copy the **preamble plus the four distilled principles** verbatim. The set is a preamble ("The tool never competes with the user's work") that is the operational parent, and the four principles ("The field is quiet; the moments earn their noise", etc.) are the four ways the preamble is enforced. The preamble is in-scope and load-bearing — transclude it with the four principles, not the four principles alone. Include each principle's testable body; the per-principle junior-designer-test / pass / fail / rationale sub-blocks are part of the principle — carry the block as authored rather than truncating to the one-line headings.

## Decision A — deterministic transclusion, verbatim, no paraphrase

The transclusion is a **copy**, not a summary. Do NOT paraphrase, re-order, or "improve" the source text — verbatim copying is what makes `check:design-contract` able to verify the body against its named brand sources (the checker recomputes the contract in memory from the same sources and diffs). Paraphrase would break freshness-checkability and defeat the entire drift-guard. The generator reads each source, extracts the load-bearing block, and emits it byte-for-byte into the body under a clear heading that names its source.

Structure the body so each transcluded block is attributable to its source file — a reviewer (and the evaluator) will assert each block is byte-identical to the named brand source, so keep the boundaries clean.

## Discipline

Lesson `schema-generation-invariant` (weight 3): the committed `design-contract.md` is generator-authored and freshness-guarded — regenerate it by running `npm run generate:design-contract`, never hand-edit it. Idempotence is the proof: run the generator twice and confirm a byte-clean tree (zero `git status` lines). Since the body is verbatim-copied from deterministic sources, a second run must be byte-identical.

Lesson `handoff-runtime-read` (weight 5): covered above — read the predecessor handoff + live generator before editing, re-locate by marker, and record `predecessor_reads`.

Lesson `test-failures-never-out-of-scope` (weight 5): done means green type-check, lint, and test. If the project is red at HEAD, that is part of this task — fix it in scope or surface it as a blocker; never leave a red gate.

## Boundaries

Leave the tree in a passing state: run the generator, run `npm run check:design-contract`, confirm idempotence and that the transcluded blocks match their sources before you finish. You do not run the evaluator's full check suite as your deliverable. You do not write progress entries or update task status. You do not run `git add`/`git commit` — the orchestrator commits after all steps return. You do not spawn sub-agents. In-scope override for a blocking latent bug applies (self-contained fix, recorded as a Deviation).

## Output format

Return the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the transcluded body, which blocks came from which source, how you extended `computeArtifacts` without disturbing the value layer.
2. **Files changed** — each path with a brief description (primarily `scripts/generate-design-contract.mjs` and the regenerated `design-contract.md`).
3. **Deviations** — any divergence and why.
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim (`schema-generation-invariant`, `handoff-runtime-read`, `test-failures-never-out-of-scope`) with concrete evidence (the idempotence proof, the predecessor handoff you read + re-location by marker, the green-gate confirmation). Do not open with "No lessons were prescribed".

After completing implementation, write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, including the `predecessor_reads` field naming `qfb-1-1` and the handoff iteration you read.
