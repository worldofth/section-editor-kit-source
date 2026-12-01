## Session 5 - 2026-04-23T18:30:00Z

### Task: disc-2-2 - Research and author seed questions for Category 2 (Positioning & Differentiation)
**Status**: passed
**Complexity**: 2hr
**Iteration**: 2 (1 retry cycle; failure_count: 1)

### What was done

The generator authored a complete seed question corpus for Category 2, comprising three frameworks (dunford-positioning, three-word-brief, jobs-to-be-done) grounded in specific, named primary sources. The corpus includes three framework-definition files (purpose, coverage map, facilitator notes, and primary sources), three index.yaml files (total_questions declarations and question metadata), and 19 question detail files distributed across the three frameworks.

Framework deliverables:

- **dunford-positioning**: 7 questions covering all five lenses (competitive-alternatives, unique-attributes, value, target-customers, market-category), sourced exclusively from April Dunford's "Obviously Awesome" (2019) with chapter-level specificity.
- **three-word-brief**: 5 questions covering both lenses (brand-filter-words, trade-offs-declared), sourced from a convergent-practice synthesis: Marty Neumeier's "Zag" (2006, positioning-word and onliness discipline), Frank Luntz's "Words That Work" (2007, word-choice precision), and Ann Handley's three-word content-voice practice documented via Content Marketing Institute. This framework represents a multi-source synthesis rather than a single canonical text; Luhn and Ze Frank were actively researched via web search but did not yield viable primary-source material for brand-filter-words questions and were not cited.
- **jobs-to-be-done**: 7 questions covering all three lenses (situation, motivation, outcome), sourced from four named JTBD authorities: Clayton Christensen et al. "Competing Against Luck" (2016), Bob Moesta "Demand-Side Sales 101" (2020), Alan Klement "When Coffee and Kale Compete" (2016), and Tony Ulwick "What Customers Want" (2005).

Total file count landed: 3 framework definition files + 3 index.yaml files + 19 question detail files = 25 new files. Every question has weight 2 and status active. All 19 questions carry `## History` sections with explicit source citations to named authors and works.

Files created under `.frameworks/discovery/templates/`:
- `frameworks/dunford-positioning.md`, `three-word-brief.md`, `jobs-to-be-done.md`
- `questions/dunford-positioning/index.yaml` (7 questions + 7 `.md` files)
- `questions/three-word-brief/index.yaml` (5 questions + 5 `.md` files)
- `questions/jobs-to-be-done/index.yaml` (7 questions + 7 `.md` files, including one file renamed during iteration 2)

**Iteration 1 findings**: Evaluator identified two targeted issues in a single file (`jtbd-statement-draft.md`):
1. **Phase C (generic attribution)**: The `## Purpose` section contained the phrase "widely used working template in the JTBD community" — a community attribution rather than named-author attribution. The `## History` field correctly named Moesta and Klement; the Purpose section needed to match that specificity.
2. **Phase Q (filename convention)**: The filename `jtbd-statement-draft.md` described the deliverable (a draft statement) rather than the question being asked. The 18 other files followed a question-oriented naming pattern (e.g., `what-would-customers-do-without-you.md`); this file broke convention.

**Iteration 2 fixes**: Generator applied both fixes in a single targeted pass:
1. Replaced generic attribution phrase in `## Purpose` with: "The JTBD statement format... is a working template developed in Bob Moesta's and Alan Klement's facilitation practice — drawn from Moesta's _Demand-Side Sales 101_ (2020) and Klement's _When Coffee and Kale Compete_ (2016)." The phrase "JTBD community" was removed entirely; attribution now names both authors and both specific works.
2. Renamed file from `jtbd-statement-draft.md` to `draft-the-jtbd-statement.md` and updated both the `id:` and `file:` fields in `jobs-to-be-done/index.yaml` to match.

Evaluator confirmed both fixes landed correctly in iteration 2. Portability grep (full run across all Category 2 files) returned zero hits. Generic-attribution grep returned zero hits (no "JTBD community" phrase anywhere in the corpus). No scope-containment violations. File counts unchanged at 7 for jobs-to-be-done.

### Decisions Made

- **Multi-source synthesis for three-word-brief**: The spec named four candidate sources (Neumeier, Luntz, Luhn, Ze Frank); web research during this session confirmed that Luhn's "The Best Story Wins" focuses on narrative storytelling for business rather than brand-filter-word selection, and Ze Frank's public work is largely video-based with no citeable written primary source for three-word brand articulation. Rather than force non-viable sources or abandon the framework, the generator authored from three solid sources (Neumeier, Luntz, Handley) and documented this synthesis explicitly in the framework definition. The 5-question count meets the spec's 4–7 lower bound and represents an honest assessment of source material rather than an artificial limitation.

- **Enforced named-author attribution from the start**: The evaluator's iteration-1 finding on generic attribution was resolved by removing the "JTBD community" phrase entirely and replacing it with named authors. This decision reinforces that the corpus maintains source specificity throughout, not just in the History sections but in all explanatory prose where frameworks are introduced.

- **Consistent question-oriented filename pattern**: The rename to `draft-the-jtbd-statement.md` aligns the last file with the 18 others (all descriptive question-based kebab-case) rather than deliverable-based names. This consistency makes the corpus more discoverable — each filename describes an inquiry, not an output.

### Validations

All mechanical checks not applicable (no validations array on task). Evaluator performed structural verification, pattern-parity, portability grep, source-citation spot-check, qualitative review, and generic-attribution grep across two iterations. All phases passed in iteration 2 without findings.

**Iteration 1 results:**
- Structural: pass (25 files, correct structure, file counts matching declarations)
- Pattern-parity (Phase P): pass (schema matches Category 1 exactly; same top-level fields, same questions-array fields, same field-name spellings; framework_category correctly set to `positioning` vs Category 1's `identity`)
- Portability (Phase Po): pass (zero project-identifier hits)
- Source-citation spot-check (Phase C): iterate — one generic-attribution phrase found; one finding
- Qualitative (Phase Q): iterate — one filename breaks question-oriented convention; one finding

**Iteration 2 confirmation:**
- Targeted-fix confirmation: both fixes verified as landed correctly
- Portability re-run: zero hits (no regression)
- Generic-attribution re-run: zero hits (phrase "JTBD community" no longer present)
- Structural spot-check: scope containment verified; no Category 1 files modified; 7 files in jobs-to-be-done directory; 7 index entries; 7 `.md` files; count matches

### Issues encountered and fixed

**Issue 1: Generic attribution language in jtbd-statement-draft.md Purpose section**
- Why it happened: The generator authored a compound sentence that attributed the JTBD statement format to "the JTBD community" as a named authority, which violated the generic-attribution discipline. The History field correctly named Moesta and Klement, but the Purpose prose fell short of that specificity.
- How fixed: Iteration 1 evaluator flagged the issue; iteration 2 generator removed the "JTBD community" phrase entirely and rewrote to name both authors and both works directly in the Purpose section, achieving parity with the History field's citation precision.
- Learning: Generic-attribution grep during evaluation revealed that source citations must be consistent across all prose sections of a question detail file, not just relegated to the History section. A question's Purpose or Expectation can inadvertently revert to community-level attribution if not reviewed for specificity.

**Issue 2: Filename broke question-oriented naming convention**
- Why it happened: The `jtbd-statement-draft.md` filename describes the exercise output (a synthesised statement) rather than the question being asked. The evaluator's prompt calls for "descriptive (e.g., `what-would-customers-do-without-us` not `q1` or `dunford-question-1`)" — the file named its deliverable, not its inquiry.
- How fixed: Iteration 2 generator renamed the file to `draft-the-jtbd-statement.md` (inverting the word order to lead with the inquiry verb "draft") and updated the corresponding `id:` and `file:` fields in `jobs-to-be-done/index.yaml`.
- Learning: Filename conventions matter not just for consistency but for discoverability. A question corpus where files are named after their inquiries (not outputs) is immediately readable and maintainable; a single deliverable-named file stands out and signals a schema break that may confuse future maintainers.

### Learnings

- **Source research discipline prevents false starts**: The generator's explicit research into Matthew Luhn and Ze Frank — documenting why they were not viable rather than assuming absence — revealed that source-verification is an iterative discipline. Starting with four candidate sources, researching all four, and selecting only the viable three is more rigorous than relying on a priori knowledge of source contents. The documentation of this research in the Deviations section gives the phase-2 human-review gate (disc-2-4) the evidence it needs to understand why three sources rather than four.

- **Consistency is self-enforcing**: The 18 question files followed a question-based naming pattern; the 1 file that broke the pattern was immediately flagged by the evaluator. This teaches that consistency in a corpus is self-enforcing — once 18 examples establish a pattern, the 19th outlier becomes obvious. Future question files will naturally follow the established naming convention without requiring explicit re-statement of the rule.

- **Generic-attribution grep is a corpus-wide tool**: The grep pattern caught "JTBD community" in the Purpose section, not just in a dedicated attribution spot. This reveals that generic-attribution patterns can hide in explanatory prose anywhere in a file. A single `rg -i` pass across all files is more reliable than spot-checking; consistency enforcement requires automated tools.

### Lessons Applied

**spec-assumption-verification** — Web research was conducted for each framework before authoring. For dunford-positioning, Heinz Marketing summary and Dunford's own aprildunford.com post were read via WebFetch, confirming the five-component framework. For three-word-brief, four candidate sources were researched: Neumeier confirmed via web search and auresnotes summary; Luntz confirmed; Handley's practice confirmed via Content Marketing Institute; Luhn researched and found to focus on narrative storytelling, not brand-filter-word selection (not cited); Ze Frank researched and no retrievable written primary source found for three-word brand articulation (not cited). For jobs-to-be-done, all four authorities (Christensen, Moesta, Klement, Ulwick) were verified via web search and WebFetch. No questions were deferred due to thin sources; all frameworks achieved 5–7 verified seeds with the three-word-brief multi-source synthesis documented as a deviation.

**three-layered-portability-discipline** — Layer 1 (no project identifiers) applied — zero project-specific references in any file across both iterations. Generic subject examples used throughout (facilitator notes reference "a logistics coordinator at a regional distributor," "a quarterly report submission," "a content team," "a consulting practice"). Layer 2 (canonical content from primary sources, not project examples) applied — all 19 questions trace to named published works. Layer 3 (portability grep) applied — `rg -i` run with project-identifier patterns returned zero hits in both iterations; no regression introduced by iteration-2 fixes.

**acceptance-criteria** — The Acceptance Reasoning section in iteration-1 generator result maps every element of the deliverable contract to specific, falsifiable claims. Each framework: `total_questions` count stated, actual `.md` file count stated, count confirmed to match, all lenses named with covering question IDs, every question's source enumerated, schema-parity claim names specific fields and deliberate divergence (`framework_category: positioning` vs Category 1's `identity`). All claims independently verifiable by reading files. Iteration-2 fixes did not change the core claims; they refined citation language and naming consistency without altering the structure.

**two-pass-acceptance-audit** — Acceptance Reasoning structured to survive independent re-read. Evaluator's Pass 1 (iteration 1) identified two targeted findings; iterative fix validation in Pass 2 (iteration 2) confirmed both fixes landed correctly. The two-pass pattern caught a generic-attribution phrase hidden in explanatory prose (not just in dedicated citation sections) and a filename break in an otherwise consistent naming pattern. Iteration 2's targeted fixes narrowed scope to only the two affected elements, leaving 17 of 19 files and the dunford-positioning + three-word-brief frameworks entirely untouched.

### Next action

Task disc-2-2 is complete and passed on iteration 2. Iteration count: 1 failure (flagged by evaluator-result-1), corrected by generator-result-2, verified by evaluator-result-2. Next task is disc-2-3 (Research and author seed questions for Category 3: Audience & Customer), which depends on disc-2-2 passing and carries the same four prescribed lessons. The three-word-brief framework under-delivered at 5 questions (vs the typical 6–7) due to source material limitations; this is documented in the Deviations section and should be confirmed by the disc-2-4 human-review gate.
