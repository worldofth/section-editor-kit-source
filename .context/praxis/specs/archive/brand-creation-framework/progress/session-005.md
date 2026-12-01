## Session 5 — 2026-06-05T00:00:00Z

### Task: bcf-2-1 - Author 9 Verbal framework definition files
**Status**: passed
**Complexity**: 2hr

### What was done

The generator task authored nine Verbal framework definition files under `.frameworks/brand/templates/frameworks/`. Each file follows a consistent five-section structural spine: H1 framework title in Title Case, then `## Purpose` (two to three prose paragraphs grounding the framework in its intellectual lineage and upstream/downstream dependencies), `## Coverage map` (three to five kebab-case lens entries), `## Facilitator notes` (one to two prose paragraphs of practical workshop guidance), and `## Primary sources` (bulleted citations with author, work title, year, and publisher).

The nine frameworks authored are: brand-architecture, naming, aaker-dimensions, archetype-expression, voice-system, terminology-bank, do-dont-pairs, messaging-hierarchy, and ai-voice. All nine slugs match the Verbal category template's Default ordering paragraph verbatim.

Two load-bearing structural requirements were implemented precisely. The voice-system framework consolidates Podmajersky's five-row Voice Chart, Nielsen Norman Group's four-dimension tone spectra, and per-channel tone-by-context mapping into one framework with exactly five Coverage map lens ids (concepts-vocabulary, verbosity-rhythm, grammar-punctuation, spectra-positions, context-tone-map) as prescribed. The ai-voice framework uses the output-driven framing with three Coverage map lenses (persona-definition, content-type-coverage, eval-case-design) and explicitly names in its Facilitator notes that the deliverable mass lives in the brand-framework runner's session-close generated artefacts at Phase 5, not in the conversation transcript.

All files carry substantive primary-source citations — no generic attribution. The files range from 24 to 26 lines, within the established band established by discovery's reference files.

The evaluator assessed all structural requirements, pattern parity, and qualitative completeness across eleven verification phases (structural file presence, file length, H1 count, five-section H2 spine, per-section presence, voice-system five-lens confirmation, ai-voice three-lens confirmation, framework-id slug matching, primary-sources citation density, predecessor-artefact existence, and scope containment). All phases passed. No deviations were recorded. The scope remained clean — only the nine deliverable framework files and the handoffs index were modified.

### Decisions Made

- Preserved the five-section spine from discovery's reference files (ikigai, storybrand, three-word-brief) as the foundational shape, confirming inter-framework consistency across both discovery and brand frameworks.
- Consolidated the voice-system consolidation (Podmajersky chart + NN/G spectra + tone-by-context) into one unified framework with five lenses rather than three separate frameworks, reducing cognitive load for workshop participants and aligning with the spec's load-bearing requirement.
- Authored ai-voice with output-driven framing and explicit delegation of deliverable mass to Phase 5 (bcf-5-2), establishing clear responsibility boundaries between the conversational workshop session and the batch artefact generation step.

### Validations

- Structural verification: PASS — all nine files exist, follow H1 + four H2 spine, carry substantive content in all sections
- Pattern parity: PASS — brand files follow discovery reference file shape and length band
- Qualitative review: PASS — all frameworks intellectually correct, citations verified, lens ids stable and kebab-case
- Load-bearing contracts: PASS — voice-system five-lens ids (concepts-vocabulary, verbosity-rhythm, grammar-punctuation, spectra-positions, context-tone-map) confirmed exact; ai-voice three-lens ids (persona-definition, content-type-coverage, eval-case-design) confirmed exact
- Scope containment: PASS — no source code changes, no modifications to existing `.frameworks/brand/` directories, only new framework definition files

### Issues encountered and fixed

None. The generator and evaluator both ran cleanly in iteration 1. All structural requirements were met, all load-bearing contracts were honoured, and the files were authored with no backtracking.

### Learnings

- The five-section prose-over-lists pattern established by discovery's reference files is proving robust across brand frameworks as well, suggesting the pattern is generalizable to future framework sibling projects.
- The consolidation of three separate voice-related bodies of work (Podmajersky chart, NN/G spectra, tone-by-context) into one unified framework with five lenses demonstrates that load-bearing consolidation requirements can be implemented cleanly without fractioning content across multiple files.
- Load-bearing lens ids in frameworks that are consumed downstream (voice-system's five lenses, ai-voice's three lenses) must be protected from drift after authoring; bcf-2-2 (the question-corpus task) will key its `coverage_lenses` arrays against these exact ids, so any post-authoring change would require a Layer 2 live-files-win override in bcf-2-2.

### Next action

Proceed to bcf-2-2 (Author 9 Verbal question corpora). The nine framework definitions are now in place and locked. The question-corpus author will load these framework definitions at runtime to extract lens ids and ensure complete coverage map alignment.
