# Task Creation Result — bcf-1-2

## Task overview

`bcf-1-2` ("Author 3 category template files (verbal/visual/system)") is the second Phase 1 task. It authors three small markdown reference files under `.frameworks/brand/templates/categories/` — one per brand workshop category. Each file carries an H1 (category name), a `## Character` paragraph framing the category's role in the brand-creation process, and a `## Default ordering` paragraph naming the framework sequence verbatim with rationale. The files mirror discovery's four category templates (`identity.md`, `positioning.md`, `audience.md`, `messaging.md`) in shape exactly.

The task accomplishes three things in the deliverable structure. First, it establishes the canonical default ordering for each brand category — the `brand` orchestrator (Phase 5) reads these paragraphs to surface the first framework as the default suggestion when a user enters a category. Second, it pins the load-bearing rationale that token-architecture runs first within System because every downstream System framework's outputs are tokens conforming to its naming grammar, tier model, and lifecycle (this rationale is what makes the orchestrator's default ordering meaningful at the System category level). Third, it surfaces each category's consumption relationship in the Character paragraph — Verbal is self-contained, Visual consumes Verbal's Aaker dimensions and three-words, System consumes Verbal voice and Visual principles — so a future reader of the templates understands the lifecycle ordering at the category level.

## Template catalogue patterns referenced

The task draws from `templates/generator/general.md` — the general implementation template, per the spec's `advisory_template` field. `general.md` is the right backbone because the deliverables are static markdown reference files (data files, not skill prose). `skill-implementation.md` was considered but rejected: that template imports skill-authoring conventions (YAML frontmatter, dispatch-flow boundaries, etc.) that do not apply to a thin reference document. `general.md`'s discipline (read before writing, prefer surgical edits, keep it minimal) fits the task exactly.

The evaluator template adapts `templates/evaluator/prompt-markdown-only.md` — the markdown-only variant, because `validations: []`. The evaluator's structural verification phase is extended with per-file structural sub-checks (S1 presence, S2 length, S3 H1, S4 H2 spine), verbatim framework-id grep sweeps per category (S5), the default-not-prescription clause grep (S6), predecessor-artefact existence (S7), and scope containment (S8). The S5 sweep is **load-bearing** — every framework id named in the spec must appear at least once in its category's template, otherwise the orchestrator's default-ordering surface will skip a framework. Phase Po is skipped with the codified rationale (nineteenth-consecutive-precedent default-skip). Phase P compares H1/H2/length shapes against discovery's four category templates. Phase Q includes a verbatim verification of each category's framework sequence — out-of-order sequences are findings because the orchestrator's surface depends on the literal order.

The documentation template uses `templates/documentation/standard.md` — the standard variant applies because the generator prompt tightly bounds the deliverable structure.

## Validations rationale

The `validations` array is `[]`. The deliverables are three small markdown reference files; no `type-check`, `lint`, `test`, or `build` command in `.context/praxis/config/commands.json` applies. The evaluator's markdown-only variant handles structural review internally, with the per-category verbatim framework-id sweep (S5) as the load-bearing structural check.

## Prompt design choices

The generator prompt is optimised for **structural mirroring of discovery's category templates plus literal preservation of the spec's framework ordering**. The executing agent's most important success criteria are (a) reading all four discovery category templates (`identity.md`, `positioning.md`, `audience.md`, `messaging.md`) as the canonical shape reference and (b) reading the spec's Requirements / Workshop categories section to extract the framework ordering verbatim. The Step 1 prose was sharpened in review-fix to point the executing generator explicitly at `.frameworks/discovery/templates/categories/` with an `ls` instruction so the four-file shape reference is opened deterministically rather than discovered iteratively. The default-ordering paragraph for each category must name the spec's sequence in the exact order; out-of-order sequences would break the orchestrator's default-ordering surface.

The static context file `generator/context-references.md` carries the discovery reading list, the per-category framework ordering (verbatim from the spec), the load-bearing System rationale (token-architecture first because downstream outputs are tokens), the consumption relationships per category, and the predecessor reference (bcf-1-1 created the categories directory). The per-category structural contract in the briefing names the H1 / Character / Default ordering shape, the literal framework sequence, and the default-not-prescription clause.

The generator prompt's Step 7 (verification before handing off) enumerates per-file `rg` commands for every framework id in every category — the same load-bearing verbatim greps the evaluator runs at Phase S5. The generator runs them as a self-check before publishing the handoff; the evaluator runs them as the structural backstop. The double-layer defence catches any framework-id omission deterministically.

No lessons are prescribed for this task. The generator handoff's "Lessons applied" section names the empty-array state explicitly (per the enumeration discipline in the handoff template).

The task's `Predecessor Output` step (Step 2 in the prompt) instructs the generator to confirm the brand framework tree (created by bcf-1-1) exists before writing. If the tree is missing, the generator reads bcf-1-1's generator-result handoff to reconcile rather than improvising.

## Concerns and risks

One risk is **framework-id spelling drift between the spec and the templates**. The spec names each framework id once in the Requirements section; the templates must reproduce them verbatim. A spelling variant (e.g., `aaker-dimension` instead of `aaker-dimensions`, or `do-don't-pairs` with an apostrophe) would break downstream consumers — Phase 2's framework definition file authoring and Phase 5's orchestrator both read these ids to resolve framework definitions. The evaluator's S5 verbatim grep catches the documented spellings; the generator's Step 7 self-check pre-empts the iterate round.

A second risk is **the System Default ordering rationale being collapsed into a single sentence without the load-bearing token-architecture-first explanation**. The project plan explicitly calls out that token-architecture runs first because every downstream System framework's outputs are tokens. If the generator paraphrases this into a generic "we ordered them this way" sentence, the orchestrator's surface loses the operative reason. The generator prompt names the rationale verbatim; the evaluator's Phase Q sub-check 4 verifies its presence as a Medium finding if missing.

A third risk is **the default-ordering paragraph fragmenting into a bulleted list of framework ids**. The prose-over-lists convention requires the sequence to read as flowing prose; discovery's category templates all use `→` separators inline. A bulleted vertical list would be a Pattern-Parity finding and would also break the readability the convention aims for. The generator prompt names the inline-separator pattern explicitly; the evaluator's P3 catches drift.

There is one explicit predecessor risk: bcf-1-1 must have created `.frameworks/brand/templates/categories/` for the deliverables to land. If bcf-1-1's handoff records a deviation that skipped directory creation, bcf-1-2 must recover by reading the predecessor handoff and either creating the directory itself (documented as a recovery deviation) or stopping and flagging. The generator prompt's Step 2 handles this case.

The validation surface is thin (markdown-only, no commands), but that is appropriate for the deliverable type and is mitigated by the load-bearing S5 verbatim sweep across 24 framework ids.
