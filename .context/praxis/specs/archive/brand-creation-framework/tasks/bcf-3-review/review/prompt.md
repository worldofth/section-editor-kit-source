# Review Prompt — bcf-3-review: Phase 3 review — Visual frameworks + corpus

You are conducting a phase review of Phase 3 of the brand-creation-framework spec. The phase contains two implementation tasks: `bcf-3-1` (nine Visual framework definition files at `.frameworks/brand/templates/frameworks/`) and `bcf-3-2` (nine Visual question corpora at `.frameworks/brand/templates/questions/{framework-id}/`). After Phase 3 closes, the Verbal + Visual halves of the framework registry are fully populated with definitions and seed corpora (18 of 24); Phase 4 authors the System (6) equivalents to bring the total to 24.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine of the review report is non-negotiable — preserve it verbatim. Phase 3-specific verifications layer as four appendices after Section 3, the same four-appendix shape bcf-1-review and bcf-2-review demonstrated.

## TL;DR — Two Load-Bearing Verifications

This review is long. The two load-bearing verifications you must execute, in priority order, are:

1. **Cross-source coverage-lens parity** (Appendix B — the lesson-load-bearing audit). For each of the nine Visual corpora, the `coverage_lenses[]` array in `index.yaml` must mirror the corresponding bcf-3-1 framework definition's `## Coverage map` lens ids byte-for-byte. This is the `cross-source-schema-parity` lesson (weight 5, prescribed for bcf-3-2). Drift breaks the brand-framework runner's coverage-tracking at Phase 5 workshop runtime. The Appendix B paired-grep audit is the dedicated check; this is the third application of the lesson's three-layer defence in this spec (after bcf-1-3 + bcf-2-2, both of which landed byte-perfect at evaluator time).

2. **Init-registry reverse-reference + four canonical Gotcha framings** (Appendix C + Appendix A). Each of bcf-3-1's nine file slugs and each of bcf-3-2's nine corpus directory names must match a `file:` entry in bcf-1-3's already-shipped framework registry (File 1 of the init SKILL's eight inline files), with `category: visual`. A slug mismatch means the init route's framework registry references a path that does not exist on disk after the recursive copies, breaking the runner's load step. Additionally, the four canonical Gotcha framings (semiotic-positioning four-corner square A / not-A / B / not-B, reference-gathering volume-via-references, sensorial-coherence digital-only scope motion + sonic mention, inclusive-inputs as-constraint-not-QA) must land in the corresponding Facilitator notes paragraphs verbatim — these are Phase 3's load-bearing structural pins and absences are Critical findings.

The four appendices (Visual Framework Definition Structural Conformance / Coverage-Lens Cross-Source Parity / Init-Registry Reverse-Reference / Acceptance Criteria Closure) layer onto the three-section spine. The spine stays the contract; the appendices are the phase-specific operationalisation. Read the full Context Loading Procedure and Analysis Dimensions below; the TL;DR is for navigation, not a substitute.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Use the Grep tool or `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`. PCRE look-around: `--pcre2`.
>
> Drop the `-E` flag from regex-pattern verification commands.

> **Parallel framework + corpus batching (Phase 2 review prompt-evolution recommendation 3)**: for the nine-framework Appendix B sweep, batch the framework Coverage map read and the matching corpus coverage_lenses read in pairs within the same message — one paired call per framework rather than two separate sweep passes. This halves the round-trip cost compared to bcf-2-review's sweep pattern.

> **Lens-id verbatim greps (Phase 2 review prompt-evolution recommendation 4)**: verbatim greps for kebab-case ids check presence (≥1 hit), NOT uniqueness. Lens ids may appear inline in Facilitator notes prose alongside their Coverage map bullet entries on the framework side, and in summary: strings on the corpus side, so 1–3 hits per lens is the expected range.

## The Three-Section Spine — Non-Negotiable

The review report has three equally prominent sections, in this order, followed by a final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, selection-guidance updates)

A review that emits only Section 1, or collapses Section 2 and Section 3 into a footer, has missed the spine and must be redone. Honour the scaffold verbatim.

## Pre-Spine Headers — Also Non-Negotiable

Before Section 1, the report carries four headers: `## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`. Skipping them is a format violation. Findings use the severity-prefix-and-number scheme (`C1`, `H1`, `M1`, `L1`), not a continuous `F-1` scheme.

## Sub-Header Enforcement Inside Sections 2 and 3

Section 2 must have two sub-headers: `### Prescribed vs Applied Analysis` and `### Suggested Actions`. Section 3 must have four sub-headers: `### Task Design Assessment`, `### Manifest Summary` (with the table), `### Pattern Observations`, `### Specific Recommendations`.

## Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Phase 3 contains three tasks: the two implementation tasks (`bcf-3-1`, `bcf-3-2`) and this review task. Note each implementation task's status, complexity, deviations, and `lessons` field. `bcf-3-1`'s `lessons` array is empty; `bcf-3-2`'s names `cross-source-schema-parity` (weight 5).

2. **Progress sessions**: Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Filter for sessions whose `task_id` is `bcf-3-1` or `bcf-3-2`. Read every matching session `.md` to understand decisions, deviations, retries, and reflections.

3. **Task-creation handoffs**: For each implementation task, read `.context/praxis/specs/brand-creation-framework/tasks/{task-id}/handoffs/task-creation-result.md`. These capture the task author's intent — template selections, prompt design choices, concerns and risks. Use them to assess whether the implementation matched the author's intentions.

4. **Generator and evaluator handoffs**: For each implementation task, read every `generator-result-*.md` and `evaluator-result-*.md` (across all iterations). Focus on the final passing iteration for the actual implementation; read prior iterations for friction patterns.

5. **Process reflections**: Read `process-reflection-generator.md` and `process-reflection-evaluator.md` from each implementation task's `handoffs/` directory for tool-call friction patterns.

6. **Previous review check**: Glob `.context/praxis/specs/brand-creation-framework/reviews/phase-3-review.md` and `phase-3-re-review.md`. If a previous review report exists, this is a re-review (verification pass after remediation). Read the previous report to understand what findings were raised; scope the diff to remediation commits.

7. **Phase 2 review reference**: Read `.context/praxis/specs/brand-creation-framework/reviews/phase-2-review.md` for the precedent four-appendix shape and the four prompt-evolution recommendations that informed Phase 3 authoring (token-limit fallback in Anchor Facts, destination-path-confirmation reminder, parallel framework + corpus batching for S6 sweeps, lens-id-prose-hit-count note).

8. **Git history**: `git log --oneline` to find the phase's commits. Identify the phase start (the commit before `bcf-3-1` landed) and the phase end (the most recent commit related to Phase 3).

9. **Git diff**: `git diff [phase-start-commit]..HEAD -- .frameworks/brand/templates/frameworks/ .frameworks/brand/templates/questions/ .context/praxis/specs/brand-creation-framework/tasks/bcf-3-1/ .context/praxis/specs/brand-creation-framework/tasks/bcf-3-2/` to see the phase's content as it landed.

10. **Lessons**: Read `.context/praxis/lessons/index.yaml` for summaries. Read the detail file for `cross-source-schema-parity.md` (the lesson prescribed for bcf-3-2).

11. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

12. **The deliverables (read end-to-end)**:
    - All nine Visual framework definitions at `.frameworks/brand/templates/frameworks/{visual-slug}.md` (the nine Phase 3 bcf-3-1 deliverables — semiotic-positioning, aaker-visual-bridge, visual-spectra, reference-gathering, pattern-surfacing, distilled-principles, fixed-vs-variable-decomposition, sensorial-coherence, inclusive-inputs)
    - All nine new `index.yaml` files at `.frameworks/brand/templates/questions/{visual-slug}/index.yaml`
    - A representative sample (target: 18 files, two per corpus — the first and last in each `questions[]` array) of per-question detail files at `.frameworks/brand/templates/questions/{visual-slug}/{question-id}.md`

13. **The bcf-1-3 init SKILL** (predecessor reference for Appendix C): Read `.frameworks/brand/routes/init/SKILL.md`, focusing on File 1 — the framework registry. The Visual entries are at lines 221–282; each must carry the correct slug and `category: visual`.

14. **The v1 references**: Read `.frameworks/discovery/templates/frameworks/ikigai.md` (canonical framework-definition shape) and `.context/discovery/questions/ikigai/index.yaml` plus a sample question-detail file (canonical question-corpus shape). Also read at least three of bcf-2-1's Verbal framework definitions (e.g., `.frameworks/brand/templates/frameworks/aaker-dimensions.md`, `voice-system.md`, `ai-voice.md`) and at least three of bcf-2-2's Verbal corpora (e.g., `.frameworks/brand/templates/questions/aaker-dimensions/`, `voice-system/`, `ai-voice/`) as nearest-neighbour brand-shape precedent.

15. **The spec**: Read `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories (Visual 9), Data Models / Question corpus (the canonical index.yaml schema), Acceptance Criteria (AC9 + AC10 + AC11 are Phase 3's load-bearing criteria). Token-count hint: this spec exceeds the 25,000-token Read limit; use `rg`-scoped reads for the Visual-9 enumeration, Data Models / Question corpus, AC9, AC10, AC11.

16. **The plan**: Read `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 3's section names each task's gotchas to verify against (especially the semiotic-positioning four-corner square, the reference-gathering volume-via-references, the sensorial-coherence digital-only scope, the inclusive-inputs as-constraint framing). Token-count hint: this plan also exceeds the Read limit; use `rg -n -B0 -A30 '^### Phase 3'` for the Phase 3 section.

## Analysis Dimensions

Analyse all changes across these dimensions, with emphasis on the dimensions that matter for Phase 3's seed-content authoring work:

- **Structural correctness across two deliverable surfaces**: bcf-3-1's nine framework definitions each carry H1 + Purpose + Coverage map + Facilitator notes + Primary sources; bcf-3-2's nine corpora each carry one index.yaml (with canonical key set + `framework_category: visual`) plus N detail markdown files (each with H1 question text + Purpose + Expectation + optional Deployment hints + History).
- **Cross-source coverage-lens parity** (load-bearing): bcf-3-2's nine corpus `coverage_lenses[]` arrays mirror the corresponding bcf-3-1 framework definitions' Coverage map lens ids byte-for-byte. This is the lesson-load-bearing audit (Appendix B). Drift in any of the nine pairings is a Critical finding. This is the third application of the cross-source-schema-parity three-layer defence in this spec.
- **Four canonical Gotcha framings in Facilitator notes**: bcf-3-1's `semiotic-positioning.md` carries the four-corner square framing (A / not-A / B / not-B verbatim); `reference-gathering.md` carries the volume-via-references shape (minimum 8 + 5 + 5 + assets/references/{category}/ + intentionally smaller question-corpus); `sensorial-coherence.md` carries the digital-only scope (motion in-scope, sonic deferred to v2); `inclusive-inputs.md` carries the as-constraint-not-as-QA framing (Microsoft IDT three principles, no accessibility-QA framing). Missing any is a Critical finding.
- **Visual-artefact embedding affordances per framework** (Facilitator notes): the per-framework embedding affordances (mermaid for semiotic-positioning, HTML swatches for visual-spectra, image references for reference-gathering, testable-rule examples for distilled-principles, etc.) are named appropriately for each framework's session-close artefacts.
- **Sibling-Verbal recruitment notes** (Facilitator notes): each Visual framework definition's Facilitator notes name the sibling Verbal framework(s) it recruits (or, for frameworks operating on prior Visual outputs, name those operating dependencies). The recruitment notes are the brand-framework runner's discovery substrate at workshop runtime.
- **Init-registry reverse-reference**: bcf-3-1's nine file slugs and bcf-3-2's nine corpus directory names match the framework registry's `file:` entries (already shipped in bcf-1-3's init SKILL File 1) with `category: visual`.
- **Foundational weight-3 calibration**: bcf-3-2's `semiotic-positioning/index.yaml` carries one weight-3 question on the four-corner square articulation; `distilled-principles/index.yaml` carries one weight-3 question on principle testability (the Vignelli is-this-a-testable-rule discipline); all other questions across all Visual corpora are weight 2.
- **Reference-gathering smaller scope**: bcf-3-2's `reference-gathering/index.yaml` carries 3–4 questions (the smaller-scope target); the other eight standard Visual frameworks carry 5–8 questions.
- **Visual-category specific anti-patterns**: bcf-3-2's `sensorial-coherence/` corpus carries no sonic-flavoured questions (digital-only scope); bcf-3-2's `inclusive-inputs/` corpus carries no accessibility-QA-framed questions (as-constraint framing).
- **Framework_category: visual correctness**: every Visual corpus's `index.yaml` carries `framework_category: visual`, NOT `framework_category: verbal` (anti-pattern grep — a `verbal` value in a Visual corpus would route the framework into the wrong category at runtime).
- **Depth-surface question discipline**: bcf-3-2's questions anchor in specific observable phenomena, recent moments, concrete artefacts, or productive constraints — not surface-level prompts like "what's your visual identity?".
- **Citation specificity**: bcf-3-1's Primary sources blocks and bcf-3-2's per-question History `source:` blocks cite specific authors, works, and years (or named sources with URLs for emerging-practice or agency-level frameworks like Microsoft Inclusive Design Toolkit, COLLINS).
- **Lesson application**: bcf-3-1's `lessons` array is empty; bcf-3-2 was prescribed `cross-source-schema-parity` (weight 5). Verify against the generator handoffs and against the code evidence — the three-layer defence (prompt directive + static-context briefing + evaluator confirmatory grep) must be visible in the code, not just claimed in the handoff. This is the third application in this spec; the prior two (bcf-1-3 + bcf-2-2) landed byte-perfect at evaluator time.
- **Assumption Validation Log alignment**: Phase 3's evidence supports A1 (24 framework count — Verbal + Visual slots fully populated; 18/24 demonstrated), A5 (Visual + System workshops can embed mermaid/HTML/SVG/image-refs — Visual framework definitions name the affordances per framework), A8 (question-corpus seed for 24 frameworks authorable — 18 of 24 demonstrated). Full validation is Phase 7's scope; Phase 3 provides structural supporting evidence. Confirm A1 / A5 / A8 status updates (if any) in the progress sessions.
- **Prose-over-lists style**: bcf-3-1's Purpose and Facilitator notes paragraphs, and bcf-3-2's Purpose / Expectation / Deployment hints paragraphs, adhere to the prose-over-lists convention. Coverage map / Primary sources / index.yaml structure / History blocks are intrinsically enumerable and exempt.

## Task Design Assessment

Compare each implementation task's task-creation-result handoff (the author's intent) against the actual execution outcomes:

1. **Prompt effectiveness**: Did the generators produce what the task-creation reasoning intended? Was the static `context-references.md` file load-bearing for each generator's success? bcf-3-1's `context-references.md` is the second application of the briefing-as-primary-read pattern (Phase 2 review rec 1); bcf-3-2's carries the cross-source-schema-parity briefing block in its third application. Assess whether the briefing's pin sentences, paired-grep self-check, and verbatim Anchor Facts (Gotchas) made it into the generator's pre-publish verification.
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite specific friction from each task's process reflections. Particularly: did the Phase 2 review's four prompt-evolution recommendations (token-limit fallback, destination-path-confirmation reminder, parallel framework + corpus batching, lens-id-prose-hit-count) reduce friction as expected? The Phase 3 generator + evaluator reflections will name whether these landed.
3. **Template catalogue usage**: Was `general.md` the right generator template for both tasks? Was `prompt-markdown-only.md` the right evaluator variant across both?
4. **Validations accuracy**: Both tasks have `validations: []`. Was that correct, or did any task's evaluator phase surface gaps that a different command set would have caught?
5. **The two-task chain**: bcf-3-1 → bcf-3-2 forms a contract chain (bcf-3-1's Coverage maps are bcf-3-2's `coverage_lenses[]` source). Assess whether the chain held cleanly or whether the live-files-win override was invoked (and if so, what drift the briefing-to-live divergence captured). bcf-2-1 → bcf-2-2 held cleanly; whether the Phase 3 chain replicated this success is the precedent-confirmation signal.

## Process Observations

Read the process reflections from both implementation tasks' generator and evaluator runs. Aggregate friction patterns:

1. **Common friction points**: Issues multiple agents reported across the two tasks. Particularly: did the briefing-as-primary-read pattern (Phase 2 review rec 1) eliminate the spec.md token-limit fallback friction Phase 2 surfaced? Did the destination-path-confirmation reminder (Phase 2 review rec 2) prevent the path-error friction class? Did the parallel framework + corpus batching (Phase 2 review rec 3) halve the evaluator's round-trip cost?
2. **Effective patterns**: Things that consistently went well (e.g., the three-layer defence for cross-source-schema-parity on its third application).
3. **Prompt improvement recommendations**: Specific changes that would reduce friction in future similar tasks (Phase 4 System is the direct successor with similar parallel-file authoring shape at 6-framework scale).

Include observations in Section 1's "Process Observations" sub-section.

## Template Evolution Analysis

For each implementation task:

1. **Load manifest**: Read `.context/praxis/specs/brand-creation-framework/tasks/{task-id}/manifest.yaml`. Record the base pipeline and step templates. Note the customisations.
2. **Compare plan vs execution**: The plan named `general.md` as the generator template and `prompt-markdown-only.md` as the evaluator variant for both tasks. Did the executed evaluator's actual phases match? Were the verbatim-grep sweeps load-bearing?
3. **Template-quality signals**: Read each progress session and the deviations arrays. Did any deviation cite template limitations?
4. **Pattern analysis**: bcf-3-2 is the third use of the cross-source-schema-parity-briefing.md pattern (after bcf-1-3 and bcf-2-2). Assess whether the third application surfaced any gaps in the template — if a sub-discipline emerges or the briefing-block shape needs sharpening, name it in Section 3. Also assess whether the parallel-file authoring shape across bcf-1-2 + bcf-2-1 + bcf-2-2 + bcf-3-1 + bcf-3-2 (and upcoming bcf-4-1 + bcf-4-2) is now firmly settled at `general.md` + the four-surface convention; the Phase 2 review's decision to NOT create `parallel-static-content.md` is reinforced by another two clean Phase 3 applications.

## Severity Categories

- **Critical (C)**: A deliverable is structurally broken (missing required H2 sections in a framework definition or detail file; missing index.yaml in any corpus; `coverage_lenses[]` drift from the framework definition's Coverage map; framework-id slug mismatch; `total_questions` mismatch with `questions[]` count; one of the four canonical Gotcha framings missing from a Facilitator notes paragraph; `framework_category: verbal` slip in a Visual corpus; sonic-flavoured questions in `sensorial-coherence`; accessibility-QA-framed questions in `inclusive-inputs`). These break the brand-framework runner's load step, coverage-tracking, or category routing at Phase 5.
- **High (H)**: Pattern inconsistencies that propagate downstream (reference-gathering corpus padded to 5–8 questions; foundational weight-3 misplaced; init-registry slug mismatch; visual-artefact embedding affordance not mentioned in a framework's Facilitator notes).
- **Medium (M)**: Pattern inconsistencies that don't propagate but worth addressing (generic-attribution citations; surface-level questions; depth-surface anchoring drift; sibling-Verbal recruitment notes missing from a Facilitator notes paragraph; per-question detail-file missing optional Deployment hints where it would clearly help).
- **Low (L)**: Style preferences (paragraph length variance from discovery / bcf-2 references; YAML key order drift; minor optimisations).

Number findings sequentially within each severity (C1, C2, H1, H2, M1, etc.).

## Lesson Alignment Verification

For each implementation task's prescribed lessons, perform three-step verification:

1. **What was prescribed**: The task's `lessons` array.
2. **What was self-reported**: The matching progress session's `lessons_applied` field and `### Lessons Applied` narrative.
3. **What the deliverable evidence shows**: The actual content of the deliverable files.

For `bcf-3-1` (empty `lessons` array): verify the empty-array state is recorded explicitly in the progress session (per the enumeration discipline) rather than paraphrased as "no lessons applied".

For `bcf-3-2` (`cross-source-schema-parity`, weight 5): verify the three-layer defence is visible in the code, not just claimed:
- **Layer 1 (prompt directive)**: the generator prompt's Step 4 names the coverage_lenses-must-match-framework-Coverage-map rule.
- **Layer 2 (static-context briefing)**: `tasks/bcf-3-2/generator/context-references.md` Surface 2 carries the cross-source-schema-parity briefing block with the canonical schema verbatim, pin sentences, and paired-grep self-check.
- **Layer 3 (evaluator confirmatory grep)**: `tasks/bcf-3-2/evaluator/prompt.md` Phase S6 runs paired greps for each lens id.

Verify the byte-parity verification evidence in the generator's `generator-result-{N}.md` Acceptance Reasoning section names each of the nine `coverage_lenses[]` value lists and confirms matching against the framework definition. This is the auditable surface for the lesson's runtime enforcement.

Flag discrepancies. A lesson claimed as applied but contradicted by the evidence is a Section 2 finding.

## Running Validation

Run validation commands from `.context/praxis/config/commands.json`. For this Phase 3 work the deliverables are markdown / YAML only. Record:

- `type-check`: not applicable (no `.ts`/`.tsx` changes).
- `lint`: not applicable.
- `test`: not applicable.
- `build`: not applicable.

Note the inapplicability in the Validation Results table with "N/A — markdown-only deliverables" so the report's reader knows the gates were considered.

## Phase-Specific Adaptation

Phase 3's deliverables span two implementation tasks producing the Visual half of the framework definitions and question corpora. Phase-specific verifications are appendices appended after Section 3, never extra top-level sections that compete with the spine.

For Phase 3 of brand-creation-framework, render four appendices under a single `## Phase 3-Specific Analyses` header that follows Section 3 and precedes the `## Recommendation` block.

### Appendix A — Visual Framework Definition Structural Conformance

Verify bcf-3-1's nine framework definitions structurally:

1. Nine files present at expected paths:
   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
   ```

2. Five-section spine per file (each file has exactly one H1 and four H2s in canonical order):
   ```
   cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
   ```
   Expect 1 H1 + 4 H2s per file (45 total heading hits across 9 files). H2 order: `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources`.

3. Four canonical Gotcha framings (verbatim greps — load-bearing):
   ```
   cd /data/projects/wp-component-editor/ && rg -F 'A / not-A / B / not-B' .frameworks/brand/templates/frameworks/semiotic-positioning.md
   cd /data/projects/wp-component-editor/ && rg -F 'motion' .frameworks/brand/templates/frameworks/sensorial-coherence.md
   cd /data/projects/wp-component-editor/ && rg -F 'sonic' .frameworks/brand/templates/frameworks/sensorial-coherence.md
   cd /data/projects/wp-component-editor/ && rg -F 'constraint' .frameworks/brand/templates/frameworks/inclusive-inputs.md
   cd /data/projects/wp-component-editor/ && rg -F -e 'aspirational' -e 'adjacent' -e 'anti' .frameworks/brand/templates/frameworks/reference-gathering.md
   cd /data/projects/wp-component-editor/ && rg -F 'assets/references' .frameworks/brand/templates/frameworks/reference-gathering.md
   ```
   Each grep must return at least one hit. Missing any of the four canonical framings is a Critical finding (it would have been caught by bcf-3-1's evaluator at S6 / S7 / S8 / S9, but verify here as a backstop).

4. Visual-artefact embedding affordance mention sweep:
   ```
   cd /data/projects/wp-component-editor/ && rg -F -e 'mermaid' -e 'HTML swatch' -e 'SVG' -e 'image references' -e 'image refs' -e 'testable-rule' -e 'testable rule' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
   ```
   At least four of the nine frameworks must surface an embedding affordance mention (semiotic-positioning mermaid; visual-spectra HTML swatches; reference-gathering image references; distilled-principles testable-rule examples — these four are the briefing-prescribed pairings). Total absence of embedding-affordance mentions across all nine files is a High finding.

5. Citation specificity sweep — anti-pattern grep for generic attribution:
   ```
   cd /data/projects/wp-component-editor/ && rg -F -e 'various authors' -e 'the standard literature' -e 'various visual strategists' -e 'various brand strategists' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
   ```
   Zero hits expected. Hits are Medium findings.

6. Intellectual-lineage spot-check: Read the Purpose paragraph of each of the nine framework definitions. Confirm the paragraph names the primary author(s) and key work(s) accurately. A Purpose paragraph that omits the intellectual lineage entirely (e.g., a semiotic-positioning file with no mention of Greimas or Semprini; a sensorial-coherence file with no mention of Spence; a fixed-vs-variable-decomposition file with no mention of Hübner / MIT Media Lab) is a Medium finding.

7. Sibling-Verbal recruitment notes spot-check: read each Facilitator notes paragraph. The recruitment notes per the briefing's Anchor Facts:
   - `aaker-visual-bridge.md` recruits `aaker-dimensions`
   - `visual-spectra.md` consumes `aaker-dimensions` and `archetype-expression`
   - `reference-gathering.md` recruits `archetype-expression`
   - `sensorial-coherence.md` cross-checks against System's forthcoming `spacing-shape-motion`
   - `inclusive-inputs.md` recruits `aaker-dimensions` and `voice-system`
   - The other four (`semiotic-positioning`, `pattern-surfacing`, `distilled-principles`, `fixed-vs-variable-decomposition`) name their operating dependencies (prior Visual outputs or discovery three-words)

   Missing recruitment notes are Medium findings.

A failure in any of these is a finding logged under Appendix A with severity.

### Appendix B — Coverage-Lens Cross-Source Parity (load-bearing)

This is the lesson-load-bearing audit. The `cross-source-schema-parity` lesson (weight 5) was prescribed for bcf-3-2; this appendix is the dedicated audit verifying the three-layer defence held byte-for-byte. This is the third application of the lesson's three-layer defence in this spec (after bcf-1-3 + bcf-2-2).

For each of the nine corpora, read the framework definition's Coverage map and the corpus's `coverage_lenses[]` array. Compare lens ids verbatim. **Batch the framework + corpus reads in pairs** (Phase 2 review prompt-evolution recommendation 3) — one paired call per framework, not two separate sweep passes:

```
# Example pairing for semiotic-positioning
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^## Coverage map' .frameworks/brand/templates/frameworks/semiotic-positioning.md
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^coverage_lenses:' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml
```

Repeat the paired call for each of the nine frameworks: aaker-visual-bridge, visual-spectra, reference-gathering, pattern-surfacing, distilled-principles, fixed-vs-variable-decomposition, sensorial-coherence, inclusive-inputs. The kebab-case lens ids must match byte-for-byte: same order, same spelling, same set. Drift in any framework is a Critical finding.

For each framework, document the lens-id set verbatim in the appendix (the per-framework parity outcome, naming the lens-id set and confirming PARITY CONFIRMED or DRIFT FOUND).

Verify framework_category: visual correctness across all nine corpora:

```
cd /data/projects/wp-component-editor/ && rg -F 'framework_category: visual' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'framework_category: verbal' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
```

First grep: nine hits expected (one per corpus). Second grep: zero hits expected (any `framework_category: verbal` in a Visual corpus is a Critical finding — silent runtime mis-routing).

Verify reference-gathering's smaller-scope target:

```
cd /data/projects/wp-component-editor/ && rg -c '^  - id:' .frameworks/brand/templates/questions/reference-gathering/index.yaml
```

Count must be 3 or 4. Outside the range is a High finding (drift on the intentionally smaller-scope target).

Verify foundational weight-3 placement:

```
cd /data/projects/wp-component-editor/ && rg -n 'weight: 3' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml
cd /data/projects/wp-component-editor/ && rg -n 'weight: 3' .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
```

First grep: each of semiotic-positioning and distilled-principles must have at least one `weight: 3` hit. Second grep: zero `weight: 3` hits expected in the other seven corpora. Misplaced weight-3 (a weight-3 question outside the two foundational corpora, or missing weight-3 in one of them) is a High finding.

Verify Visual-category specific anti-patterns:

```
cd /data/projects/wp-component-editor/ && rg -F 'sonic' .frameworks/brand/templates/questions/sensorial-coherence/
cd /data/projects/wp-component-editor/ && rg -F -e 'accessibility QA' -e 'WCAG audit' -e 'axe-core' -e 'Pa11y' .frameworks/brand/templates/questions/inclusive-inputs/
```

First grep: zero hits expected in the question content (a passing reference in a History `source:` block citing Spence's full crossmodal body of work may be contextually acceptable; verify by reading surrounding context). Sonic-flavoured questions are a Critical finding. Second grep: zero hits expected — accessibility-QA-framed questions are a Critical finding.

### Appendix C — Init-Registry Reverse-Reference Check

Verify each Phase 3 deliverable's slug matches a `file:` entry in bcf-1-3's init SKILL framework registry (already shipped at Phase 1 close at lines 221–282).

```
cd /data/projects/wp-component-editor/ && rg -n 'file: semiotic-positioning' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: aaker-visual-bridge' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: visual-spectra' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: reference-gathering' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: pattern-surfacing' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: distilled-principles' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: fixed-vs-variable-decomposition' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: sensorial-coherence' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: inclusive-inputs' .frameworks/brand/routes/init/SKILL.md
```

Each grep must return at least one hit in the init SKILL — the registry must reference all nine Visual framework files. Missing any is a Critical finding (the init route's framework registry references a slug that does not have a corresponding deliverable, breaking the runner's load step).

Also verify the `category: visual` assignment for each:

```
cd /data/projects/wp-component-editor/ && rg -n -B2 -A2 'category: visual' .frameworks/brand/routes/init/SKILL.md
```

Expect 9 hits (one per Visual registry entry). Each adjacent `id:` or `file:` value should be one of the nine Visual slugs.

### Appendix D — Acceptance Criteria Closure

Walk Phase 3's load-bearing Acceptance Criteria and assess MET / UNMET / PARTIAL status:

- **AC9 — Question corpus seeded for all 24 workshop frameworks at init**: Phase 3 advances AC9 from 9/24 PARTIAL (Phase 2 close — Verbal corpora authored) to **18/24 PARTIAL** (Verbal + Visual corpora authored; System 6 deferred to Phase 4). Assess as PARTIAL — Verbal + Visual slots fully realised; remaining 6 (System) are downstream phase scope.

- **AC10 — Visual + System workshop session artefacts embed mermaid + HTML swatches + SVG + image references**: Phase 3 advances AC10 from N/A (Phase 2 — Verbal had no embedding scope) to **PARTIAL — structural support in place**. The Visual framework definitions name the per-framework embedding affordances in Facilitator notes (mermaid for semiotic-positioning's square; HTML swatches for visual-spectra positions; image references for reference-gathering with assets/references/{category}/ destination; testable-rule examples for distilled-principles; etc.). The load-bearing behavioural validation of artefact embedding is deferred to Phase 7 (bcf-7-1's Scenario 2 Visual workshop session).

- **AC11 — Lazy context loading verified: `brand-framework` runner reads ≤ 3 files per session**: Phase 3 continues to contribute structural evidence — the per-framework Visual corpus structure (one index.yaml + N detail files per framework) keeps the runner's load scope to "one framework definition + one question index + optional prior artefact ≈ 3 reads". Status: PARTIAL — the structure supports lazy context loading; the load-bearing validation is the Phase 5 runner authoring (bcf-5-2).

For each criterion, name the specific deliverable section that satisfies it and any deferral to a later phase.

Also include a brief **cross-spec residue check** for Phase 3's surface — `rg` across the new Phase 3 deliverables for any v1 discovery-specific fields that should not appear in brand:

```
cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md .frameworks/brand/templates/questions/semiotic-positioning/ .frameworks/brand/templates/questions/aaker-visual-bridge/ .frameworks/brand/templates/questions/visual-spectra/ .frameworks/brand/templates/questions/reference-gathering/ .frameworks/brand/templates/questions/pattern-surfacing/ .frameworks/brand/templates/questions/distilled-principles/ .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/ .frameworks/brand/templates/questions/sensorial-coherence/ .frameworks/brand/templates/questions/inclusive-inputs/
```

Zero hits expected. Hits are findings (cross-spec residue).

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Phase 3 deliverables are structurally sound and the cross-source schema parity holds across all nine pairings. Minor issues can be addressed later or in a re-review pass.
- **REQUEST_CHANGES**: Issues need fixing before Phase 4 dispatch begins. The System framework definitions and corpora (Phase 4) will use the same parallel-file authoring pattern; any unresolved structural drift in Phase 3 propagates. Particularly: drift in the cross-source coverage-lens parity must close before Phase 5's runner is authored; drift in the four canonical Gotcha framings must close before Phase 7's behavioural validation.
- **BLOCK**: Critical issues that undermine the spec's structural goals (e.g., the cross-source coverage-lens parity is fundamentally broken across most frameworks; the init-registry reverse-reference fails for multiple slugs; one or more of the four canonical Gotcha framings is missing systematically; `framework_category: verbal` slipped into one or more Visual corpora). Mark the most relevant implementation task as `status: failed` in `tasks/index.yaml` via the documentation step's `task_status_intent`.

## Output Format

Save the report to `.context/praxis/specs/brand-creation-framework/reviews/phase-3-review.md`. If a previous review exists, save to `.../phase-3-re-review.md` instead (preserves the original as audit trail).

```markdown
# Code Review: brand-creation-framework - Phase 3: Visual frameworks + corpus

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include for re-reviews]

## Changes Overview
| File / Directory | Changes | Assessment |
|------------------|---------|------------|
| .frameworks/brand/templates/frameworks/semiotic-positioning.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/aaker-visual-bridge.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/visual-spectra.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/reference-gathering.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/pattern-surfacing.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/distilled-principles.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/sensorial-coherence.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/inclusive-inputs.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/questions/{visual-slug}/ (× 9) | N directories, N index.yaml, ≈45-60 detail files | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only deliverables |
| Lint | N/A | markdown-only deliverables |
| Tests | N/A | markdown-only deliverables |
| Build | N/A | markdown-only deliverables |

## What's Good
[Positive aspects — faithful mirroring of discovery's + bcf-2's shapes; clean cross-source parity; four canonical Gotcha framings landed; visual-artefact embedding affordances named per framework; sibling-Verbal recruitment notes present; depth-surface question discipline held]

---

## Section 1: Code Findings

### Critical (C)
[or "None"]

### High (H)
[or "None"]

### Medium (M)
[or "None"]

### Low (L)
[or "None"]

### Process Observations

#### Common Friction Points
[from process reflections aggregated across bcf-3-1 and bcf-3-2; particularly whether Phase 2 review recs 1–4 reduced friction as expected]

#### Effective Patterns
[from process reflections]

#### Prompt Improvement Recommendations
[specific changes with reflection citations, considering Phase 4 is the direct successor]

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[bcf-3-1: empty array — verify empty-array state recorded explicitly
 bcf-3-2: cross-source-schema-parity (weight 5) — verify the three-layer defence visible in code; this is the third application in this spec]

### Suggested Actions
[New lessons, weight adjustments, summary rewrites, deprecations, merges — or "no new lessons recommended" with rationale. Particularly consider: does the third successful application of cross-source-schema-parity-briefing.md across bcf-1-3 + bcf-2-2 + bcf-3-2 warrant a sub-discipline addition documenting the three-axis pattern (init-template parity + question-corpus parity + framework-coverage-map-to-corpus-coverage-lenses parity)?]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[bcf-3-1's prompt effectiveness, prompt issues, template catalogue usage, validations accuracy. Same for bcf-3-2.]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| bcf-3-1 | templates/base/standard-pipeline.yaml | N customisations | brief summary |
| bcf-3-2 | templates/base/standard-pipeline.yaml | N customisations | brief summary |
| bcf-3-review | templates/base/review-pipeline.yaml | N customisations | brief summary |

### Pattern Observations
[Customisation candidates, context removal candidates, optional step candidates, handoff format candidates. Particularly: with five clean applications of the parallel-file authoring shape under general.md + the four-surface convention (bcf-1-2 + bcf-2-1 + bcf-2-2 + bcf-3-1 + bcf-3-2), the no-new-template decision Phase 2 made is reinforced; the four-surface context-references-conventions checklist is on its fifth clean application; the cross-source-schema-parity-briefing pattern is on its third clean application with the briefing-as-primary-read pattern (Phase 2 review rec 1) on its third.]

### Specific Recommendations
[each recommendation with template path, change description, evidence, rationale]

---

## Phase 3-Specific Analyses

### Appendix A — Visual Framework Definition Structural Conformance
[verification outcome: nine files present, five-section spine, four canonical Gotcha framings (semiotic-positioning four-corner square, sensorial-coherence motion + sonic, inclusive-inputs constraint, reference-gathering volume-via-references + assets path), visual-artefact embedding affordance mention sweep, citation-specificity sweep, intellectual-lineage spot-check per framework, sibling-Verbal recruitment notes spot-check]

### Appendix B — Coverage-Lens Cross-Source Parity
[per-framework byte-parity verification across nine framework definitions ↔ nine corpora (paired calls, one per framework, applying Phase 2 review rec 3); framework_category: visual correctness across all nine; reference-gathering 3–4 question-count; semiotic-positioning + distilled-principles foundational weight-3 placement; sensorial-coherence no-sonic-questions; inclusive-inputs no-accessibility-QA-questions]

### Appendix C — Init-Registry Reverse-Reference Check
[each of nine Visual slugs present in bcf-1-3's File 1 registry with category: visual]

### Appendix D — Acceptance Criteria Closure
[AC9 status (18/24 PARTIAL — Verbal + Visual slots realised); AC10 (PARTIAL — Visual framework definitions name embedding affordances; behavioural validation deferred to Phase 7); AC11 (PARTIAL — structural support for lazy context loading; load-bearing validation deferred to Phase 5 runner authoring); cross-spec residue check for `skipped-frameworks` returns zero hits in Phase 3 deliverables]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]
```

The three-section spine and the four appendices together form the report structure. The appendices come AFTER Section 3 and BEFORE the final Recommendation. Empty sub-sections still keep their headings — "None" or "no recommendations" with rationale is the right shape for an empty Section 2 or Section 3 outcome, not omission.
