# Generator — Evolve the pin schema with an additive `budget-profile` key (four-source parity)

You are a generator making a **coordinated four-source schema change**: adding an additive `budget-profile` key to the pin schema in lockstep across the two pin templates, the two route SKILLs that write and read the pin, and this spec's Data Models. This is the canonical trigger for lesson `cross-source-schema-parity` (weight 5): a pin-schema key that drifts between its sources silently breaks the `library` route's read at runtime and fails the Phase 7 parity audit. This template adapts `generator/skill-implementation.md`; read it at runtime for the SKILL/template-authoring conventions and its Cross-Source Schema Parity Directive.

Working directory: `/data/projects/wp-component-editor/`.

## Read the canonical-sources briefing first

Your static context file `generator/canonical-sources.md` quotes each parity source verbatim as of task-creation time and names the parity contract. **Read it, then re-read each live source** — the briefing carries a live-files-win override: if a quote disagrees with the live file (a predecessor iterated, e.g. `qfb-3-2` just edited `design/SKILL.md`), the live file wins and the briefing has drifted; note the drift in your handoff and follow the live file.

## The parity surface (edit all four sources + the Data Models in lockstep)

Add `budget-profile` as an **additive sixth key**, placed **after `provenance`**, keeping the existing five keys and `variant-basis`'s role as the coarse in/out-of-box anchor unchanged. The five sources:

| Source | File | What to change |
|---|---|---|
| pin-meta template (canonical byte-shape) | `.frameworks/frontend/templates/pin-meta.yaml` | Add the `budget-profile:` key after `provenance`, with its value shape (a map over the five axes → level). |
| pin-rationale template | `.frameworks/frontend/templates/pin-rationale.md` | Add a `## Budget profile` section **only if warranted** (decide against whether `## Tokens and decisions it embodies` already covers the allocation); if added, all sources must agree it exists. |
| design SKILL Element 4 (writer) | `.frameworks/frontend/routes/design/SKILL.md` | "exactly five keys" → six; add the `budget-profile` description after `provenance`; extend the four-source parity note to acknowledge the extension is anchored to this spec's Data Models. |
| library SKILL Element 3 (reader — pure consumer) | `.frameworks/frontend/routes/library/SKILL.md` | "exactly five keys" → six; add the `budget-profile` bullet after `provenance`; extend the hyphenation guard to name `budget-profile`. |
| spec Data Models (canonical for this key) | `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` | The Data Models paragraph already describes `budget-profile` in prose; add a one-line value-shape clarification only if needed to stay byte-symmetric with the templates. |

## The value shape — read the producer, then mirror it

`budget-profile` is the **persisted form of the allocation** that `qfb-3-2`'s Phase 2 direction-contract declares per variant, over the five axes `qfb-3-1` defined. Before choosing the byte-level value shape, read the producers live:

- `.context/frontend/subjects/wp-component-editor/design-contract.md` — `qfb-3-1`'s generated budget block: the canonical five axis names and the per-axis level vocabulary.
- `.frameworks/frontend/routes/design/SKILL.md` Phase 2 — `qfb-3-2`'s direction-contract: the per-variant declaration shape (how the budget-profile is expressed in the fan-out comment).

Make `pin-meta.yaml`'s `budget-profile` value a mapping over the five axis names, each to a level drawn from the contract's vocabulary — mirroring the producer shape so the winning variant's declared allocation persists onto its pin without transformation. If the fan-out direction-contract and the generated contract disagree on the axis vocabulary when you read them live, that is a real cross-task drift — surface it in your handoff (the Phase 3 review reconciles it) and mirror the generated contract's axis names as canonical.

## Hyphenation is load-bearing

`budget-profile` is hyphenated, never `budget_profile`. The five axis names — `color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight` — are hyphenated, never underscored. The `library` route reads live key names; a de-hyphenated key or axis would silently fail to match at runtime and fails the parity audit. Apply the hyphenation uniformly across all five sources.

## Cross-source-schema-parity discipline (the three layers)

1. **Draft against the canonical text, not memory.** For each source, edit against the verbatim quote in `canonical-sources.md` reconciled with the live file. The templates and this spec's Data Models are canonical; the two SKILLs align to them — never edit a template or the Data Models to match a SKILL.
2. **Byte-symmetry.** The `budget-profile` key name, its value shape, and the five axis names must be byte-identical across all five sources (modulo each source's surrounding prose form — a YAML key in the template, a prose description in the SKILLs and Data Models). After editing, run a per-source `rg -F 'budget-profile'` and confirm a hit in each of the five sources, and a per-axis `rg -F` for each of the five axis names; run `rg -F 'budget_profile'` (and each underscored axis form) across all five and confirm **zero** hits.
3. **Acceptance-Reasoning parity claim.** Your `generator-result` handoff must carry an Acceptance Reasoning section with an explicit per-source parity claim: for `budget-profile` and for each of the five axis names, state "present in pin-meta.yaml / pin-rationale.md (if a section was added) / design Element 4 / library Element 3 / spec Data Models" with the verbatim form, so the evaluator's Pin-Parity grep can confirm it. Do not write a boilerplate "all sources match" — enumerate.

## Disciplines

- **Negative-assertion grep-collision** (skill-implementation.md): the library route's Element 3 and the design route's Boundaries may carry "does NOT" assertions; if you add one naming a swept surface, phrase it without the verbatim prohibited token.
- **variant-basis preserved.** Do not move, rename, or repurpose `variant-basis` — it stays the coarse in/out-of-box anchor; `budget-profile` is the fine-grained allocation. The two coexist.
- Lesson `test-failures-never-out-of-scope` (weight 5): `npm run test` must stay green (this is a markdown/YAML change touching no source, so there should be no change — confirm it). A red gate is not a pass.

## Boundaries

You edit the two pin templates, the two route SKILLs (Element 4 of `design`, Element 3 of `library`), and this spec's `spec.md` Data Models. You do NOT edit the generated `design-contract.md` (`qfb-3-1` owns it), do NOT edit the `qfb-3-2` Phase 2 fan-out prose beyond what a schema-parity alignment strictly requires (if the fan-out's direction-contract shape needs to change to match the pin, that is a cross-task drift to surface for the review, not a silent edit here), do NOT touch the *frontend-framework* spec's Data Models (that spec is closed; the existing five keys stay anchored there, and the new key is anchored to this spec), and do NOT write real pins. You do not write progress entries or update task status. You do not run `git add`/`git commit`. You do not spawn sub-agents.

## Output format

Return the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`): the `budget-profile` value shape you chose and why (mirroring the producer), whether you added a `pin-rationale.md` section and the reasoning, the five files changed, and the **Acceptance Reasoning** section with the per-source parity claim enumerated (`budget-profile` + each axis name, per source, verbatim form). Enumerate each prescribed lesson by id verbatim (`cross-source-schema-parity`) with concrete evidence (the per-source grep results; the byte-symmetry confirmation; the underscored-variant zero-hit sweep). Then write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (friction only), naming `qfb-3-1` and `qfb-3-2` in `predecessor_reads`.
