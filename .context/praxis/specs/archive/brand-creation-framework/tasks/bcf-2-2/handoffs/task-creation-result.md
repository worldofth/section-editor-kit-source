# Task Creation Result — bcf-2-2

## Task overview

`bcf-2-2` ("Author 9 Verbal question corpora (index.yaml + per-question detail files)") is the second Phase 2 implementation task. It authors nine question-corpus directories under `.frameworks/brand/templates/questions/{framework-id}/`, one per Verbal framework named in the spec's Requirements section. Each corpus is one `index.yaml` plus N per-question detail markdown files. Total deliverable volume: nine directories + nine index.yaml files + approximately 55–70 detail markdown files (5–8 per framework for the eight standard Verbal frameworks; 3–4 for ai-voice).

After this task lands, the first of the init route's three recursive copy operations becomes meaningful: `cp -r .frameworks/brand/templates/questions/* .context/brand/questions/` will copy the nine corpora into a fresh `.context/brand/` tree on `init`. The Visual and System corpora land in Phases 3 and 4, bringing the total to 24 corpora — matching the framework registry already enumerated in bcf-1-3's File 1 and the question-corpus contract documented in bcf-1-3's File 5 (per-framework question-index schema).

The task accomplishes four things. First, it realises AC9 progress from 0/24 → 9/24 question corpora seeded (`bcf-2-1` realised the matching 9/24 framework definitions in lockstep). Second, it enforces the **cross-source schema parity** discipline (the prescribed lesson, weight 5) on two axes: (a) the index.yaml schema mirrors the spec's Data Models / Question corpus section byte-for-byte; (b) each corpus's `coverage_lenses[]` array mirrors the corresponding framework definition's (bcf-2-1's) Coverage map lens ids byte-for-byte. Third, it embeds the depth-surface question discipline — each question must anchor in a specific observable phenomenon, recent moment, concrete artefact, or productive constraint, surfacing depth on its target lens rather than collecting surface-level answers. Fourth, it calibrates initial question weights (2 default, 3 for foundational like Aaker primary-dimension and archetype-pair identification) so the brand-framework runner (Phase 5; bcf-5-2) can deploy questions in weighted order from the start.

## Template catalogue patterns referenced

The generator draws from `templates/generator/general.md` per the project plan's recommendation, **combined with** the new `templates/generator/cross-source-schema-parity-briefing.md` pattern that bcf-1-3 codified during its review-fix. The combination shape:

- `general.md` provides the static-markdown / static-YAML authoring discipline.
- `cross-source-schema-parity-briefing.md` provides the four-sub-section briefing-block shape (canonical source citation, verbatim quote of the canonical schema, key enumeration table, pin sentence + paired-grep self-check). The briefing block lives in `context-references.md`'s Surface 2.

The `templates/generator/context-references-conventions.md` checklist is also applied — the static-context file carries all four surfaces (predecessor-output runtime reads, anchor facts + verbatim-quote anchors, live-files-win override, per-deliverable structural contract). This is the second worked example of the four-surface convention (the first being bcf-1-3, where the convention was codified).

The evaluator adapts `templates/evaluator/prompt-markdown-only.md` — the markdown-only variant, because `validations: []`. The evaluator's structural verification phase is extended with fourteen sub-checks tuned to the nine-corpus surface: S1 nine subdirectories present, S2 nine index.yaml files, S3 index.yaml schema verification (canonical key set), S4 framework_id consistency with directory name, S5 total_questions consistency with `questions[]` count, **S6 cross-source coverage_lenses parity** (the load-bearing lesson check — paired greps for each framework definition's Coverage map lens ids against the corpus's `coverage_lenses[]`), S7 per-question lens membership in `coverage_lenses`, S8 per-question detail-file presence, S9 detail-file H2 spine, S10 History block citation + generic-attribution anti-pattern grep, S11 per-corpus question-count plausibility, S12 foundational-weight calibration, S13 predecessor-artefact existence, S14 scope containment. Phase Po is skipped with the codified rationale (approximately twenty-second-consecutive-precedent default-skip). Phase P (Pattern-Parity) compares index.yaml key order and detail-file H1+H2 spine and prose-over-lists style against discovery's ikigai corpus. Phase Q includes seven qualitative sub-checks tuned to question-corpus correctness, including voice-system five-lens coverage, ai-voice output-driven shape, foundational weight-3 placement, and depth-surface anchoring.

The documentation template uses `templates/documentation/standard.md` — the standard variant applies because the generator prompt tightly bounds the deliverable structure across all nine corpora.

## Validations rationale

The `validations` array is `[]`. The deliverables are markdown and YAML reference content; no `type-check`, `lint`, `test`, or `build` command in `.context/praxis/config/commands.json` applies. The evaluator's markdown-only variant handles structural review internally, with the **cross-source coverage_lenses parity grep (S6)** as the single most load-bearing structural check — drift here is a Critical finding because the brand-framework runner's coverage-tracking will be unable to map questions to lenses at workshop runtime.

## Prompt design choices

The generator prompt is optimised for **cross-source schema parity (the prescribed lesson), depth-surface question authoring, voice-system five-lens coverage, ai-voice smaller-scope realisation, and per-question source-citation specificity**. The executing agent's most important success criteria are:

1. Reading each of bcf-2-1's nine framework definitions directly to extract the canonical Coverage map lens ids (the live source for each corpus's `coverage_lenses[]` array — live-files-win applies if the briefing diverges).
2. Authoring questions that surface depth on their target lens, anchored in specific observable phenomena.
3. Honouring the voice-system five-lens coverage and the ai-voice smaller-scope (3–4 questions; output-driven framing) without padding.
4. Citing specific authors and works in History `source:` blocks, avoiding generic attribution.

The static context file `generator/context-references.md` carries the four content surfaces named in `templates/generator/context-references-conventions.md`:

- **Surface 1** — predecessor-output runtime reads (the nine framework definitions, the spec's Data Models section, discovery's reference corpus).
- **Surface 2** — anchor facts with the load-bearing cross-source-schema-parity briefing block carrying the canonical schema verbatim, the key enumeration table, two pin sentences (one for the index.yaml schema, one for the per-corpus coverage_lenses parity), and the paired-grep self-check. Surface 2 also carries the depth-surface question discipline + question-count target + initial-weight calibration.
- **Surface 3** — live-files-win override clause, naming the two consequential override surfaces (spec.md's Data Models section and the framework definitions' Coverage maps).
- **Surface 4** — per-deliverable structural contract for index.yaml and per-question detail files.

The generator prompt's Step 2 (Predecessor Runtime Read) explicitly instructs the agent to extract the lens ids from each framework definition's live Coverage map and use those exact strings — anticipating the live-files-win case and pre-empting drift between the briefing and the live file.

The generator prompt's Step 7 enumerates eleven `rg` / `ls` / count checks the generator runs against the deliverables before publishing. Each corresponds to one or more of the evaluator's Phase S sub-checks. The cross-source paired-grep verification (Step 7 item 4) and the voice-system five-lens verbatim check (Step 7 item 5) are the load-bearing pre-publish checks. The total_questions consistency check (Step 7 item 6) is the most likely catcher of a copy-paste authoring error.

The Acceptance Reasoning enumeration in Step 8 is required because the spec's AC9 (question corpus seeded for all 24 workshop frameworks at init) advances from 0/24 → 9/24 partial closure. The per-corpus byte-parity verification evidence (each `coverage_lenses[]` value list matched against the corresponding framework definition's Coverage map) must be enumerated explicitly in the Acceptance Reasoning section — this is the lesson-load-bearing surface and the reviewer's primary check at phase review.

The prescribed lesson `cross-source-schema-parity` (weight 5) is realised through the three-layer defence (prompt directive in Step 4 + briefing in Surface 2 + evaluator S6). The generator prompt's Step 5 names the lesson explicitly and instructs the agent to cite the three layers in the handoff's "Lessons applied" section, plus the byte-parity verification evidence per framework.

## Concerns and risks

One risk is **`coverage_lenses[]` drifting from the framework definition's Coverage map**. If the generator authors a corpus's `coverage_lenses[]` from the briefing (Surface 2) without reading the live framework definition, and the framework definition diverges from the briefing (because bcf-2-1 produced different lens ids than the briefing anticipated), the corpus will be wrong. The mitigation: the generator prompt's Step 2 (Predecessor Runtime Read) explicitly instructs the agent to read each framework definition's live Coverage map and extract the lens ids from there, and the live-files-win clause in Surface 3 names this exact case. The evaluator's S6 paired-grep catches drift at evaluation time as a backstop.

A second risk is **the depth-surface discipline being violated** by surface-level questions ("what's your voice?"). The briefing's Surface 2 carries the verbatim quote from `project-plan.md` Phase 2 Gotchas line 199 plus a pin sentence anchoring depth-surface against the project-plan's canonical wording ("anchor in a specific observable phenomenon, a recent moment, a concrete artefact, or a productive constraint"), with four operational surfaces enumerated and a worked example per surface. The generator prompt's Step 4 names the discipline and gives more examples; the evaluator's S10 + Phase Q runs an anti-pattern grep and re-reads a sample of detail files. Three-layered defence, but the discipline relies on intellectual quality of the questions — the structural greps catch the most blatant violations only. The qualitative re-read in Phase Q is the load-bearing check for depth-surface adherence. The verbatim-quote-plus-pin pattern was added during the bcf-2-review pre-execution review (L1 finding) to anchor the discipline against the canonical project-plan source rather than leaving the examples as illustrative-only.

A third risk is **voice-system corpus missing one or more of the five lenses**. The triple-layered defence (Surface 2's voice-system five-lens section names the lens ids; Step 4's "Voice-system five-lens coverage" subsection requires at least one question per lens; evaluator's S6 verbatim grep + Phase Q's voice-system lens-coverage check). The corpus targets 5–8 questions; if the generator authors only five questions and one lens is uncovered, that is a Medium finding.

A fourth risk is **ai-voice corpus being padded to 5–8 questions** (treating it like the eight standard frameworks). The triple-layered defence (briefing's Surface 2 names the smaller scope explicitly; Step 4's "Ai-voice smaller-scope" subsection requires 3–4 questions; evaluator's S11 question-count plausibility check flags counts outside 3–4 for ai-voice as findings).

A fifth risk is **total_questions integer mismatching the `questions[]` count**. The most common authoring slip-up — easy to add a question and forget to bump the total. The triple-layered defence (Step 4's index.yaml structural contract requires the match; Step 7's item 6 runs the count check pre-publish; evaluator's S5 catches it at evaluation time). The verification is mechanical and reliable.

A sixth risk is **initial weight calibration drift** — the generator authoring some questions at weight 1 (emerging) or weight 4+ (core/fundamental) instead of the canonical 2 or 3. The discipline is named in the briefing (Surface 2) and the prompt (Step 4) and verified by the evaluator (S12). The two foundational weight-3 questions (Aaker primary dimension; archetype pair) must be present; misplaced weight-3 (in a non-foundational corpus) or missing weight-3 (in aaker-dimensions or archetype-expression) is a Medium finding.

A seventh risk is **scope expansion across the bcf-2-1 boundary**. If the generator finds an issue in a framework definition while reading it (e.g., a Coverage map lens id seems wrong), the temptation is to fix the framework definition. The generator prompt's Boundaries section explicitly forbids editing the framework definitions; deviations should be flagged in the handoff but not fixed in scope. The evaluator's S14 catches edits to `.frameworks/brand/templates/frameworks/` as Critical findings.

The validation surface is thin (markdown-only, no commands) but appropriate for the deliverable type, mitigated by the fourteen Phase S sub-checks plus the Phase P parity checks plus the Phase Q qualitative coverage. The cross-source-schema-parity discipline is the load-bearing lesson and is realised through the canonical three-layer defence.
