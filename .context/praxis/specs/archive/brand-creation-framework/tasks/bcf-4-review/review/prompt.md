# Review Prompt — bcf-4-review: Phase 4 review — System frameworks + corpus

You are conducting a phase review of Phase 4 of the brand-creation-framework spec. The phase contains two implementation tasks: `bcf-4-1` (six System framework definition files at `.frameworks/brand/templates/frameworks/`) and `bcf-4-2` (six System question corpora at `.frameworks/brand/templates/questions/{framework-id}/`). After Phase 4 closes, the framework-definition AND question-corpus surfaces are fully populated at 24/24 (Verbal 9 + Visual 9 + System 6) — the full structural closure of both surfaces across the entire spec. Phase 5 then authors the workshop machinery (orchestrator + per-framework runner + retrospective + review-questions) that consumes the seed content.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine of the review report is non-negotiable — preserve it verbatim. Phase 4-specific verifications layer as four appendices after Section 3, the same four-appendix shape bcf-1-review, bcf-2-review, and bcf-3-review demonstrated.

## TL;DR — Two Load-Bearing Verifications

This review is long. The two load-bearing verifications you must execute, in priority order, are:

1. **Cross-source coverage-lens parity with spacing-shape-motion three-lens emphasis** (Appendix B — the lesson-load-bearing audit). For each of the six System corpora, the `coverage_lenses[]` array in `index.yaml` must mirror the corresponding bcf-4-1 framework definition's `## Coverage map` lens ids byte-for-byte. This is the `cross-source-schema-parity` lesson (weight 5, prescribed for bcf-4-2). The single most load-bearing sub-audit within Appendix B is the `spacing-shape-motion` three-lens split: the framework definition's three lens ids (`spacing-scale`, `shape-radius`, `motion-easing-and-duration`) must mirror byte-for-byte into the corpus, AND the corpus's questions must distribute across all three lenses (each lens carries at least one question). Drift here breaks the brand-framework runner's per-lens coverage-tracking at Phase 5 workshop runtime. The Appendix B paired-grep audit is the dedicated check; this is the fourth application of the lesson's three-layer defence in this spec (after bcf-1-3 + bcf-2-2 + bcf-3-2, all of which landed byte-perfect at evaluator time).

2. **Init-registry reverse-reference + four canonical Gotcha framings** (Appendix C + Appendix A). Each of bcf-4-1's six file slugs and each of bcf-4-2's six corpus directory names must match a `file:` entry in bcf-1-3's already-shipped framework registry (File 1 of the init SKILL's eight inline files), with `category: system`. A slug mismatch means the init route's framework registry references a path that does not exist on disk after the recursive copies, breaking the runner's load step. Additionally, the four canonical Gotcha framings (token-architecture runs-first within System, colour-system Material 3 algorithmic role generation + shorter ~4-question corpus, spacing-shape-motion three-lens combined framework, components-and-rules brandWeight + largest-deliverable + shorter ~3–4-question corpus) must land in the corresponding Facilitator notes paragraphs verbatim — these are Phase 4's load-bearing structural pins and absences are Critical findings. The System-category structured-form-fill bias cue must also land in all six Facilitator notes paragraphs.

The four appendices (System Framework Definition Structural Conformance / Coverage-Lens Cross-Source Parity / Init-Registry Reverse-Reference / Acceptance Criteria Closure) layer onto the three-section spine. The spine stays the contract; the appendices are the phase-specific operationalisation. Read the full Context Loading Procedure and Analysis Dimensions below; the TL;DR is for navigation, not a substitute.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Use the Grep tool or `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`. PCRE look-around: `--pcre2`.
>
> Drop the `-E` flag from regex-pattern verification commands.

> **Parallel framework + corpus batching (Phase 2 review prompt-evolution recommendation 3)**: for the six-framework Appendix B sweep, batch the framework Coverage map read and the matching corpus coverage_lenses read in pairs within the same message — one paired call per framework rather than two separate sweep passes. This halves the round-trip cost compared to bcf-3-review's sweep pattern. This is the third clean application of the batched-sweep discipline.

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

1. **Task index**: Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Phase 4 contains three tasks: the two implementation tasks (`bcf-4-1`, `bcf-4-2`) and this review task. Note each implementation task's status, complexity, deviations, and `lessons` field. `bcf-4-1`'s `lessons` array is empty; `bcf-4-2`'s names `cross-source-schema-parity` (weight 5).

2. **Progress sessions**: Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Filter for sessions whose `task_id` is `bcf-4-1` or `bcf-4-2`. Read every matching session `.md` to understand decisions, deviations, retries, and reflections.

3. **Task-creation handoffs**: For each implementation task, read `.context/praxis/specs/brand-creation-framework/tasks/{task-id}/handoffs/task-creation-result.md`. These capture the task author's intent — template selections, prompt design choices, concerns and risks. Use them to assess whether the implementation matched the author's intentions.

4. **Generator and evaluator handoffs**: For each implementation task, read every `generator-result-*.md` and `evaluator-result-*.md` (across all iterations). Focus on the final passing iteration for the actual implementation; read prior iterations for friction patterns.

5. **Process reflections**: Read `process-reflection-generator.md` and `process-reflection-evaluator.md` from each implementation task's `handoffs/` directory for tool-call friction patterns.

6. **Previous review check**: Glob `.context/praxis/specs/brand-creation-framework/reviews/phase-4-review.md` and `phase-4-re-review.md`. If a previous review report exists, this is a re-review (verification pass after remediation). Read the previous report to understand what findings were raised; scope the diff to remediation commits.

7. **Phase 3 review reference**: Read `.context/praxis/specs/brand-creation-framework/reviews/phase-3-review.md` for the precedent four-appendix shape (which itself was the precedent from bcf-1-review and bcf-2-review) and the cross-source-schema-parity audit pattern. Phase 3 review's Appendix B is the closest precedent for Phase 4's Appendix B sweep — the same per-framework paired-grep structure, scaled from 9 frameworks to 6.

8. **Git history**: `git log --oneline` to find the phase's commits. Identify the phase start (the commit before `bcf-4-1` landed) and the phase end (the most recent commit related to Phase 4).

9. **Git diff**: `git diff [phase-start-commit]..HEAD -- .frameworks/brand/templates/frameworks/ .frameworks/brand/templates/questions/ .context/praxis/specs/brand-creation-framework/tasks/bcf-4-1/ .context/praxis/specs/brand-creation-framework/tasks/bcf-4-2/` to see the phase's content as it landed.

10. **Lessons**: Read `.context/praxis/lessons/index.yaml` for summaries. Read the detail file for `cross-source-schema-parity.md` (the lesson prescribed for bcf-4-2). The lesson now has four brand-spec applications (bcf-1-3 + bcf-2-2 + bcf-3-2 + bcf-4-2) — assess whether the lesson's Validation paragraph warrants an update naming the four-axis brand-spec pattern.

11. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

12. **The deliverables (read end-to-end)**:
    - All six System framework definitions at `.frameworks/brand/templates/frameworks/{system-slug}.md` (the six Phase 4 bcf-4-1 deliverables — token-architecture, colour-system, typography-system, spacing-shape-motion, imagery-iconography, components-and-rules). Pay particular attention to `spacing-shape-motion.md`'s Coverage map (must carry three lens ids: `spacing-scale`, `shape-radius`, `motion-easing-and-duration`).
    - All six new `index.yaml` files at `.frameworks/brand/templates/questions/{system-slug}/index.yaml`. Pay particular attention to `spacing-shape-motion/index.yaml`'s `coverage_lenses[]` (must mirror the framework definition's three lens ids byte-for-byte) and `questions[]` (must distribute across all three lenses).
    - A representative sample (target: 12 files, two per corpus — the first and last in each `questions[]` array) of per-question detail files at `.frameworks/brand/templates/questions/{system-slug}/{question-id}.md`.

13. **The bcf-1-3 init SKILL** (predecessor reference for Appendix C): Read `.frameworks/brand/routes/init/SKILL.md`, focusing on File 1 — the framework registry. The System entries enumerate the six System slugs with `category: system`; each must carry the correct slug and category value.

14. **The v1 references**: Read `.frameworks/discovery/templates/frameworks/ikigai.md` (canonical framework-definition shape) and `.context/discovery/questions/ikigai/index.yaml` plus a sample question-detail file (canonical question-corpus shape). Also read at least three of the eighteen prior brand framework definitions and corpora as nearest-neighbour brand-shape precedent at full scale (suggested: `aaker-dimensions.md` + `aaker-dimensions/` from Verbal; `aaker-visual-bridge.md` + `aaker-visual-bridge/` from Visual; `distilled-principles.md` + `distilled-principles/` from Visual — the latter two because System frameworks consume distilled-principles' Logic-tagged principles and aaker-visual-bridge bridges to colour-system + typography-system).

15. **The spec**: Read `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories (System 6), Data Models / Question corpus (the canonical index.yaml schema), Acceptance Criteria (AC9 + AC10 + AC11 are Phase 4's load-bearing criteria — AC9 advances to full closure 24/24). Token-count hint: this spec exceeds the 25,000-token Read limit; use `rg`-scoped reads for the System-6 enumeration, Data Models / Question corpus, AC9, AC10, AC11.

16. **The plan**: Read `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 4's section names each task's gotchas to verify against (especially the token-architecture runs-first within System, the colour-system Material 3 algorithmic + ~4-question shorter scope, the spacing-shape-motion three-lens combined framework, the components-and-rules brandWeight + largest-deliverable + ~3–4-question shorter scope, the System-category structured-form-fill bias). Token-count hint: this plan also exceeds the Read limit; use `rg -n -B0 -A30 '^### Phase 4'` for the Phase 4 section.

## Analysis Dimensions

Analyse all changes across these dimensions, with emphasis on the dimensions that matter for Phase 4's seed-content authoring work:

- **Structural correctness across two deliverable surfaces**: bcf-4-1's six framework definitions each carry H1 + Purpose + Coverage map + Facilitator notes + Primary sources; bcf-4-2's six corpora each carry one index.yaml (with canonical key set + `framework_category: system`) plus N detail markdown files (each with H1 question text + Purpose + Expectation + optional Deployment hints + History).
- **Cross-source coverage-lens parity with spacing-shape-motion three-lens emphasis** (load-bearing): bcf-4-2's six corpus `coverage_lenses[]` arrays mirror the corresponding bcf-4-1 framework definitions' Coverage map lens ids byte-for-byte. This is the lesson-load-bearing audit (Appendix B). Drift in any of the six pairings is a Critical finding. The spacing-shape-motion three-lens sub-audit is the single most load-bearing parity check — the framework's three-lens structural shape collapses if the corpus side flattens or renames; the corpus's questions must distribute across all three lenses. This is the fourth application of the cross-source-schema-parity three-layer defence in this spec.
- **Four canonical Gotcha framings in Facilitator notes**: bcf-4-1's `token-architecture.md` carries the runs-first-within-System framing (naming-grammar + tier-model + lifecycle as substrate); `colour-system.md` carries the Material 3 algorithmic role generation framing (~26 derived roles + four canonical decision surfaces + shorter ~4-question corpus); `spacing-shape-motion.md` carries the three-lens combined framework (three Coverage map lenses split as spacing-scale / shape-radius / motion-easing-and-duration); `components-and-rules.md` carries the brandWeight tagging + largest-deliverable + session-close-generation framing (substrate / functional / expressive tags + bulk-generated-at-session-close + shorter ~3–4-question corpus). Missing any is a Critical finding.
- **Structured-form-fill bias cue in all six Facilitator notes**: each of the six System framework definitions' Facilitator notes paragraphs names the form-fill bias as a category-wide cue — the workshop is closer to capturing token-decision values + rationale than open exploration. Missing the cue in any file is a Medium finding (the structured-form-fill bias is the category-wide cue the runner relies on for facilitation tone).
- **Visual-artefact embedding affordances per framework** (Facilitator notes): the per-framework embedding affordances (token-architecture naming-grammar tables; colour-system HTML swatches + WCAG pairing matrix; typography-system inline type-sample HTML + modular-scale table; spacing-shape-motion spacing-scale + radius + motion matrices; imagery-iconography image-reference layouts + icon SVG grid; components-and-rules brandWeight-tagged component-metadata table + do/don't pairs as inline markdown tables) are named appropriately for each framework's session-close artefacts. The System category embeds heavily with a table-shape emphasis.
- **Sibling-Verbal+Visual recruitment notes** (Facilitator notes): each System framework definition's Facilitator notes name the sibling Verbal + Visual framework(s) it recruits (or, for token-architecture which establishes the substrate, name the implicit consumption of discovery context for the namespace slot). The recruitment notes are the brand-framework runner's discovery substrate at workshop runtime.
- **Init-registry reverse-reference**: bcf-4-1's six file slugs and bcf-4-2's six corpus directory names match the framework registry's `file:` entries (already shipped in bcf-1-3's init SKILL File 1) with `category: system`. Phase 4 closes the full 24-framework registry reverse-reference (9 Verbal + 9 Visual + 6 System).
- **Smaller-scope corpora**: bcf-4-2's `colour-system/index.yaml` carries ~4 questions (Material 3 algorithmic role generation's four canonical decision surfaces); bcf-4-2's `components-and-rules/index.yaml` carries ~3–4 questions (brandWeight + session-close-generation anchoring); the other four standard System frameworks carry 5–8 questions.
- **Initial-weight calibration**: bcf-4-2's questions all start at weight 2 by default; any weight-3 placement must be justified in bcf-4-2's Deviations section with rationale naming the lens and the depth-anchor argument (Phase 4 default is no foundational weight-3 — the depth-anchor surface is less obvious for System than for Verbal or Visual).
- **System-category specific anti-patterns**: bcf-4-2's `colour-system/` corpus does not assume role-by-role authoring (the Material 3 algorithmic derivation is the framework's distinguishing feature); bcf-4-2's `components-and-rules/` corpus does not assume per-component authoring (the bulk-generated-at-session-close discipline is the framework's distinguishing feature); no `framework_category: verbal` or `framework_category: visual` slips into any of the six System corpora (double the copy-paste hazard compared to Phase 3 — two prior categories' corpora to copy-paste from instead of one).
- **Framework_category: system correctness**: every System corpus's `index.yaml` carries `framework_category: system`, NOT `framework_category: verbal` or `framework_category: visual` (anti-pattern grep — either value in a System corpus would route the framework into the wrong category at runtime).
- **Depth-surface question discipline with System adaptation**: bcf-4-2's questions anchor in specific observable phenomena, recent moments, concrete artefacts, or productive constraints — with the System adaptation that the answer shape is a token-decision value + rationale rather than open reflection. Surface-level form-fill prompts ("what's your colour system?") are still findings.
- **Citation specificity**: bcf-4-1's Primary sources blocks and bcf-4-2's per-question History `source:` blocks cite specific authors, works, and years (or named sources with URLs for design-system corpora — Material Design 3, IBM Carbon, Atlassian, Polaris, W3C DTCG, shadcn, Zeroheight).
- **Lesson application**: bcf-4-1's `lessons` array is empty; bcf-4-2 was prescribed `cross-source-schema-parity` (weight 5). Verify against the generator handoffs and against the code evidence — the three-layer defence (prompt directive + static-context briefing + evaluator confirmatory grep) must be visible in the code, not just claimed in the handoff. This is the fourth application in this spec; the prior three (bcf-1-3 + bcf-2-2 + bcf-3-2) landed byte-perfect at evaluator time. Assess whether the lesson's Validation paragraph warrants a four-axis brand-spec pattern annotation.
- **Assumption Validation Log alignment**: Phase 4's evidence supports A1 (24 framework count — Verbal + Visual + System slots fully populated; 24/24 demonstrated — full structural closure across the entire spec), A5 (Visual + System workshops can embed mermaid/HTML/SVG/image-refs — System framework definitions name the affordances per framework with table-shape emphasis), A8 (question-corpus seed for 24 frameworks authorable — 24 of 24 demonstrated; **A8 may be ready for advance from "Pending" to "Confirmed"** given the four-phase parallel-file authoring pattern landing four times cleanly). Full validation is Phase 7's scope; Phase 4 provides structural supporting evidence at full closure. Confirm A1 / A5 / A8 status updates (if any) in the progress sessions; flag A8's advance candidate.
- **Prose-over-lists style**: bcf-4-1's Purpose and Facilitator notes paragraphs, and bcf-4-2's Purpose / Expectation / Deployment hints paragraphs, adhere to the prose-over-lists convention. Coverage map / Primary sources / index.yaml structure / History blocks are intrinsically enumerable and exempt.

## Task Design Assessment

Compare each implementation task's task-creation-result handoff (the author's intent) against the actual execution outcomes:

1. **Prompt effectiveness**: Did the generators produce what the task-creation reasoning intended? Was the static `context-references.md` file load-bearing for each generator's success? bcf-4-1's `context-references.md` is the sixth application of the four-surface convention; bcf-4-2's carries the cross-source-schema-parity briefing block in its fourth application with the spacing-shape-motion three-lens load-bearing pin added as an explicit sub-section. Assess whether the briefing's pin sentences, paired-grep self-check, and verbatim Anchor Facts (Gotchas) made it into the generator's pre-publish verification.
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite specific friction from each task's process reflections. Particularly: did the briefing-as-primary-read pattern (Phase 2 review rec 1, now on its fourth application) eliminate the spec.md token-limit fallback friction? Did the destination-path-confirmation reminder (Phase 2 review rec 2) prevent the path-error friction class? Did the parallel framework + corpus batching (Phase 2 review rec 3) halve the evaluator's round-trip cost? Did the spacing-shape-motion three-lens emphasis carry through cleanly from briefing to generator-pre-publish-check to evaluator audit?
3. **Template catalogue usage**: Was `general.md` the right generator template for both tasks? Was `prompt-markdown-only.md` the right evaluator variant across both? Was the cross-source-schema-parity-briefing.md pattern's fourth application clean?
4. **Validations accuracy**: Both tasks have `validations: []`. Was that correct, or did any task's evaluator phase surface gaps that a different command set would have caught?
5. **The two-task chain**: bcf-4-1 → bcf-4-2 forms a contract chain (bcf-4-1's Coverage maps are bcf-4-2's `coverage_lenses[]` source) with the spacing-shape-motion three-lens split as the load-bearing pin. Assess whether the chain held cleanly or whether the live-files-win override was invoked (and if so, what drift the briefing-to-live divergence captured). bcf-2-1 → bcf-2-2 and bcf-3-1 → bcf-3-2 both held cleanly; whether the Phase 4 chain replicated this success — particularly for the spacing-shape-motion three-lens split — is the precedent-confirmation signal.

## Process Observations

Read the process reflections from both implementation tasks' generator and evaluator runs. Aggregate friction patterns:

1. **Common friction points**: Issues multiple agents reported across the two tasks. Particularly: did the briefing-as-primary-read pattern (Phase 2 review rec 1) eliminate the spec.md token-limit fallback friction? Did the destination-path-confirmation reminder (Phase 2 review rec 2) prevent the path-error friction class? Did the parallel framework + corpus batching (Phase 2 review rec 3) halve the evaluator's round-trip cost?
2. **Effective patterns**: Things that consistently went well (e.g., the three-layer defence for cross-source-schema-parity on its fourth application; the spacing-shape-motion three-lens pin holding cleanly through the briefing → generator → evaluator → reviewer chain).
3. **Prompt improvement recommendations**: Specific changes that would reduce friction in future similar tasks. Phase 5 is the direct successor and authors workshop machinery SKILLs (different shape — session-skill / skill-implementation generator templates rather than general.md); the recommendations should distinguish between parallel-file-authoring-shape improvements (carried forward to any future seed-content authoring) and Phase-5-specific concerns (which won't reuse this shape).

Include observations in Section 1's "Process Observations" sub-section.

## Template Evolution Analysis

For each implementation task:

1. **Load manifest**: Read `.context/praxis/specs/brand-creation-framework/tasks/{task-id}/manifest.yaml`. Record the base pipeline and step templates. Note the customisations.
2. **Compare plan vs execution**: The plan named `general.md` as the generator template and `prompt-markdown-only.md` as the evaluator variant for both tasks. Did the executed evaluator's actual phases match? Were the verbatim-grep sweeps load-bearing?
3. **Template-quality signals**: Read each progress session and the deviations arrays. Did any deviation cite template limitations?
4. **Pattern analysis**: bcf-4-2 is the fourth use of the cross-source-schema-parity-briefing.md pattern (after bcf-1-3, bcf-2-2, and bcf-3-2). Assess whether the fourth application surfaced any gaps in the template — if a sub-discipline emerges or the briefing-block shape needs sharpening, name it in Section 3. Also assess whether the parallel-file authoring shape across bcf-1-2 + bcf-2-1 + bcf-2-2 + bcf-3-1 + bcf-3-2 + bcf-4-1 + bcf-4-2 is now firmly settled at `general.md` + the four-surface convention (seven applications); the Phase 2 review's decision to NOT create `parallel-static-content.md` is reinforced by another two clean Phase 4 applications. Section 3 should reflect this seven-application precedent.

## Severity Categories

- **Critical (C)**: A deliverable is structurally broken (missing required H2 sections in a framework definition or detail file; missing index.yaml in any corpus; `coverage_lenses[]` drift from the framework definition's Coverage map — especially spacing-shape-motion three-lens flattening or renaming; framework-id slug mismatch; `total_questions` mismatch with `questions[]` count; one of the four canonical Gotcha framings missing from a Facilitator notes paragraph; `framework_category: verbal` or `framework_category: visual` slip in a System corpus; colour-system corpus assuming role-by-role authoring; components-and-rules corpus assuming per-component authoring; spacing-shape-motion corpus's questions failing to distribute across all three lenses). These break the brand-framework runner's load step, coverage-tracking, or category routing at Phase 5.
- **High (H)**: Pattern inconsistencies that propagate downstream (colour-system corpus padded to 5–8 questions; components-and-rules corpus padded to 5–8 questions; weight-3 placed without justification; init-registry slug mismatch; structured-form-fill bias cue missing from one or more Facilitator notes; visual-artefact embedding affordance not mentioned in a framework's Facilitator notes).
- **Medium (M)**: Pattern inconsistencies that don't propagate but worth addressing (generic-attribution citations; surface-level form-fill questions; depth-surface anchoring drift; sibling-Verbal+Visual recruitment notes missing from a Facilitator notes paragraph; per-question detail-file missing optional Deployment hints where it would clearly help).
- **Low (L)**: Style preferences (paragraph length variance from discovery / bcf-2 / bcf-3 references; YAML key order drift; minor optimisations).

Number findings sequentially within each severity (C1, C2, H1, H2, M1, etc.).

## Lesson Alignment Verification

For each implementation task's prescribed lessons, perform three-step verification:

1. **What was prescribed**: The task's `lessons` array.
2. **What was self-reported**: The matching progress session's `lessons_applied` field and `### Lessons Applied` narrative.
3. **What the deliverable evidence shows**: The actual content of the deliverable files.

For `bcf-4-1` (empty `lessons` array): verify the empty-array state is recorded explicitly in the progress session (per the enumeration discipline) rather than paraphrased as "no lessons applied".

For `bcf-4-2` (`cross-source-schema-parity`, weight 5): verify the three-layer defence is visible in the code, not just claimed:
- **Layer 1 (prompt directive)**: the generator prompt's Step 4 names the coverage_lenses-must-match-framework-Coverage-map rule with explicit spacing-shape-motion three-lens emphasis.
- **Layer 2 (static-context briefing)**: `tasks/bcf-4-2/generator/context-references.md` Surface 2 carries the cross-source-schema-parity briefing block with the canonical schema verbatim, pin sentences, the spacing-shape-motion three-lens pin as a sub-section, and the paired-grep self-check.
- **Layer 3 (evaluator confirmatory grep)**: `tasks/bcf-4-2/evaluator/prompt.md` Phase S6 runs paired greps for each lens id, with an explicit spacing-shape-motion three-lens sub-audit.

Verify the byte-parity verification evidence in the generator's `generator-result-{N}.md` Acceptance Reasoning section names each of the six `coverage_lenses[]` value lists and confirms matching against the framework definition, with spacing-shape-motion's three-lens verification documented explicitly. This is the auditable surface for the lesson's runtime enforcement.

Flag discrepancies. A lesson claimed as applied but contradicted by the evidence is a Section 2 finding.

## Running Validation

Run validation commands from `.context/praxis/config/commands.json`. For this Phase 4 work the deliverables are markdown / YAML only. Record:

- `type-check`: not applicable (no `.ts`/`.tsx` changes).
- `lint`: not applicable.
- `test`: not applicable.
- `build`: not applicable.

Note the inapplicability in the Validation Results table with "N/A — markdown-only deliverables" so the report's reader knows the gates were considered.

## Phase-Specific Adaptation

Phase 4's deliverables span two implementation tasks producing the System half of the framework definitions and question corpora — closing the full 24/24 question-corpus and framework-definition surfaces across the spec. Phase-specific verifications are appendices appended after Section 3, never extra top-level sections that compete with the spine.

For Phase 4 of brand-creation-framework, render four appendices under a single `## Phase 4-Specific Analyses` header that follows Section 3 and precedes the `## Recommendation` block.

### Appendix A — System Framework Definition Structural Conformance

Verify bcf-4-1's six framework definitions structurally:

1. Six files present at expected paths:
   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
   ```

2. Five-section spine per file (each file has exactly one H1 and four H2s in canonical order):
   ```
   cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
   ```
   Expect 1 H1 + 4 H2s per file (30 total heading hits across 6 files). H2 order: `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources`.

3. Four canonical Gotcha framings (verbatim greps — load-bearing):
   ```
   cd /data/projects/wp-component-editor/ && rg -F -e 'naming grammar' -e 'tier model' -e 'lifecycle' .frameworks/brand/templates/frameworks/token-architecture.md
   cd /data/projects/wp-component-editor/ && rg -F -e 'runs first' -e 'first within' -e 'first in' .frameworks/brand/templates/frameworks/token-architecture.md
   cd /data/projects/wp-component-editor/ && rg -F -e 'Material 3' -e 'algorithmic' -e 'seed' .frameworks/brand/templates/frameworks/colour-system.md
   cd /data/projects/wp-component-editor/ && rg -F -e 'spacing-scale' -e 'shape-radius' -e 'motion-easing-and-duration' .frameworks/brand/templates/frameworks/spacing-shape-motion.md
   cd /data/projects/wp-component-editor/ && rg -F -e 'brandWeight' -e 'substrate' -e 'functional' -e 'expressive' .frameworks/brand/templates/frameworks/components-and-rules.md
   cd /data/projects/wp-component-editor/ && rg -F -e 'session-close' -e 'session close' -e 'bulk' -e 'from prior' .frameworks/brand/templates/frameworks/components-and-rules.md
   ```
   Each grep must return at least one hit (and the spacing-shape-motion grep must return at least three hits — one per lens id). Missing any of the four canonical framings is a Critical finding (it would have been caught by bcf-4-1's evaluator at S6 / S7 / S8 / S9, but verify here as a backstop).

4. Structured-form-fill bias mention sweep (the category-wide cue must appear in all six Facilitator notes):
   ```
   cd /data/projects/wp-component-editor/ && rg -F -e 'form-fill' -e 'form fill' -e 'structured workshop' -e 'fill in' -e 'capture' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
   ```
   At least one hit per file (six minimum across the combined output). Missing the cue in any file is a High finding.

5. Visual-artefact embedding affordance mention sweep (System category embeds heavily with table-shape emphasis):
   ```
   cd /data/projects/wp-component-editor/ && rg -F -e 'table' -e 'swatch' -e 'matrix' -e 'inline' -e 'sample' -e 'SVG' -e 'mermaid' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
   ```
   Expect hits from all six frameworks (token-architecture naming-grammar tables; colour-system HTML swatches + WCAG pairing matrix; typography-system inline type-sample HTML + modular-scale table; spacing-shape-motion spacing-scale + radius + motion matrices; imagery-iconography image-reference layouts + icon SVG grid; components-and-rules brandWeight-tagged component-metadata table + do/don't pairs as inline markdown tables). Total absence across all six files is a High finding.

6. Citation specificity sweep — anti-pattern grep for generic attribution:
   ```
   cd /data/projects/wp-component-editor/ && rg -F -e 'various authors' -e 'the standard literature' -e 'various design-system practitioners' -e 'various practitioners' -e 'various design strategists' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
   ```
   Zero hits expected. Hits are Medium findings.

7. Intellectual-lineage spot-check: Read the Purpose paragraph of each of the six framework definitions. Confirm the paragraph names the primary author(s) and key work(s) accurately. A Purpose paragraph that omits the intellectual lineage entirely (e.g., a token-architecture file with no mention of Curtis EightShapes or W3C DTCG; a colour-system file with no mention of Material 3 or HCT; a typography-system file with no mention of Bringhurst or modular-scale practice; a components-and-rules file with no mention of Brad Frost or shadcn) is a Medium finding.

8. Sibling-Verbal+Visual recruitment notes spot-check: read each Facilitator notes paragraph. The recruitment notes per the briefing's Anchor Facts:
   - `token-architecture.md` does not recruit specific upstream frameworks at session-time (it establishes the substrate), but consumes the discovery framework's three-words and brand-architecture context implicitly
   - `colour-system.md` recruits `aaker-visual-bridge` and `distilled-principles`
   - `typography-system.md` recruits `voice-system` and `visual-spectra`
   - `spacing-shape-motion.md` recruits `distilled-principles` and cross-checks against `sensorial-coherence`
   - `imagery-iconography.md` recruits `reference-gathering` and `aaker-visual-bridge`
   - `components-and-rules.md` recruits `do-dont-pairs`, `distilled-principles`, and `fixed-vs-variable-decomposition`

   Missing recruitment notes are Medium findings.

A failure in any of these is a finding logged under Appendix A with severity.

### Appendix B — Coverage-Lens Cross-Source Parity (load-bearing)

This is the lesson-load-bearing audit. The `cross-source-schema-parity` lesson (weight 5) was prescribed for bcf-4-2; this appendix is the dedicated audit verifying the three-layer defence held byte-for-byte. This is the fourth application of the lesson's three-layer defence in this spec (after bcf-1-3 + bcf-2-2 + bcf-3-2). The **spacing-shape-motion three-lens sub-audit** is the single most load-bearing parity check for Phase 4.

For each of the six corpora, read the framework definition's Coverage map and the corpus's `coverage_lenses[]` array. Compare lens ids verbatim. **Batch the framework + corpus reads in pairs** (Phase 2 review prompt-evolution recommendation 3) — one paired call per framework, not two separate sweep passes:

```
# Example pairing for token-architecture
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^## Coverage map' .frameworks/brand/templates/frameworks/token-architecture.md
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^coverage_lenses:' .frameworks/brand/templates/questions/token-architecture/index.yaml
```

Repeat the paired call for each of the six frameworks: colour-system, typography-system, spacing-shape-motion, imagery-iconography, components-and-rules. The kebab-case lens ids must match byte-for-byte: same order, same spelling, same set. Drift in any framework is a Critical finding.

For each framework, document the lens-id set verbatim in the appendix (the per-framework parity outcome, naming the lens-id set and confirming PARITY CONFIRMED or DRIFT FOUND).

**Spacing-shape-motion three-lens load-bearing sub-audit** (run this with extra rigour — the single most load-bearing parity check for Phase 4):

```
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^## Coverage map' .frameworks/brand/templates/frameworks/spacing-shape-motion.md
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^coverage_lenses:' .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
cd /data/projects/wp-component-editor/ && rg -F -e 'spacing-scale' -e 'shape-radius' -e 'motion-easing-and-duration' .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'lens: spacing-scale' .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'lens: shape-radius' .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'lens: motion-easing-and-duration' .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
```

The framework definition's Coverage map must carry exactly three lens ids in canonical kebab-case form: `spacing-scale`, `shape-radius`, `motion-easing-and-duration`. The corpus's `coverage_lenses[]` array must mirror these three strings byte-for-byte. The third grep verifies all three slugs appear in BOTH the framework definition AND the corpus's index.yaml. The fourth, fifth, and sixth greps verify each lens carries at least one question (the three-lens distribution discipline). Drift here (different slugs, fewer/more lenses, renamed slugs, missing question distribution) is a Critical finding — the framework's load-bearing three-lens structural shape collapses if the corpus side flattens or renames.

Verify framework_category: system correctness across all six corpora:

```
cd /data/projects/wp-component-editor/ && rg -F 'framework_category: system' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'framework_category: verbal' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'framework_category: visual' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
```

First grep: six hits expected (one per corpus). Second grep: zero hits expected (any `framework_category: verbal` in a System corpus is a Critical finding — silent runtime mis-routing). Third grep: zero hits expected (any `framework_category: visual` in a System corpus is a Critical finding — silent runtime mis-routing).

Verify colour-system's smaller-scope target:

```
cd /data/projects/wp-component-editor/ && rg -c '^  - id:' .frameworks/brand/templates/questions/colour-system/index.yaml
```

Count must be 3 ≤ count ≤ 5 (target ~4; one extra acceptable with rationale). Outside the range is a High finding.

Verify components-and-rules's smaller-scope target:

```
cd /data/projects/wp-component-editor/ && rg -c '^  - id:' .frameworks/brand/templates/questions/components-and-rules/index.yaml
```

Count must be 3 ≤ count ≤ 5 (target ~3–4; one extra acceptable with rationale). Outside the range is a High finding.

Verify weight calibration (default weight 2; no foundational weight-3 unless justified):

```
cd /data/projects/wp-component-editor/ && rg -n 'weight: 3' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
```

Zero hits expected by default. Any weight-3 placement must be justified in bcf-4-2's Deviations section with rationale naming the lens and the depth-anchor argument. Unjustified weight-3 placement is a High finding.

Verify System-category specific anti-patterns:

```
cd /data/projects/wp-component-editor/ && rg -F -e 'each role' -e 'all 26 roles' -e 'list every role' .frameworks/brand/templates/questions/colour-system/
cd /data/projects/wp-component-editor/ && rg -F -e 'for each component' -e 'list every component' -e 'name each component' .frameworks/brand/templates/questions/components-and-rules/
```

First grep: zero or near-zero hits expected. Hits suggesting role-by-role authoring (rather than algorithmic derivation + targeted overrides) are Medium findings. Second grep: zero or near-zero hits expected. Hits suggesting per-component authoring (rather than bulk-generated-at-session-close from prior outputs) are Medium findings.

### Appendix C — Init-Registry Reverse-Reference Check

Verify each Phase 4 deliverable's slug matches a `file:` entry in bcf-1-3's init SKILL framework registry (already shipped at Phase 1 close).

```
cd /data/projects/wp-component-editor/ && rg -n 'file: token-architecture' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: colour-system' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: typography-system' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: spacing-shape-motion' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: imagery-iconography' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: components-and-rules' .frameworks/brand/routes/init/SKILL.md
```

Each grep must return at least one hit in the init SKILL — the registry must reference all six System framework files. Missing any is a Critical finding (the init route's framework registry references a slug that does not have a corresponding deliverable, breaking the runner's load step).

Also verify the `category: system` assignment for each:

```
cd /data/projects/wp-component-editor/ && rg -n -B2 -A2 'category: system' .frameworks/brand/routes/init/SKILL.md
```

Expect 6 hits (one per System registry entry). Each adjacent `id:` or `file:` value should be one of the six System slugs.

Phase 4 closes the full 24-framework registry reverse-reference (9 Verbal slugs from Phase 2 + 9 Visual slugs from Phase 3 + 6 System slugs from Phase 4). Note in the appendix that the registry's reverse-reference surface is now fully audited across all 24 frameworks.

### Appendix D — Acceptance Criteria Closure

Walk Phase 4's load-bearing Acceptance Criteria and assess MET / UNMET / PARTIAL status:

- **AC9 — Question corpus seeded for all 24 workshop frameworks at init**: Phase 4 advances AC9 from 18/24 PARTIAL (Phase 3 close — Verbal + Visual corpora authored) to **24/24 MET** (Verbal + Visual + System corpora all authored — full closure of the question-corpus surface across the entire spec). Assess as MET. This is Phase 4's headline closure.

- **AC10 — Visual + System workshop session artefacts embed mermaid + HTML swatches + SVG + image references**: Phase 4 advances AC10 from PARTIAL (Phase 3 — Visual structural support) to **PARTIAL-extended** — System framework definitions name the per-framework embedding affordances in Facilitator notes with a heavier table-shape emphasis (token-architecture naming-grammar / tier-model / lifecycle tables; colour-system HTML swatches for the ~26 Material 3 roles + WCAG pairing matrix; typography-system inline type-sample HTML + modular-scale table; spacing-shape-motion spacing-scale + radius + motion duration/easing matrices; imagery-iconography image-reference layouts + icon SVG grid; components-and-rules brandWeight-tagged component-metadata table + do/don't pairs as inline markdown tables). The load-bearing behavioural validation of artefact embedding is deferred to Phase 7 (bcf-7-1's Scenario 2 + Scenario 3).

- **AC11 — Lazy context loading verified: `brand-framework` runner reads ≤ 3 files per session**: Phase 4 continues to contribute structural evidence — the per-framework System corpus structure (one index.yaml + N detail files per framework) keeps the runner's load scope to "one framework definition + one question index + optional prior artefact ≈ 3 reads". Status: PARTIAL — the structure supports lazy context loading; the load-bearing validation is the Phase 5 runner authoring (bcf-5-2).

For each criterion, name the specific deliverable section that satisfies it and any deferral to a later phase.

**Assumption Validation Log advance candidates**:

- **A1** (24 workshop frameworks is the right count): Phase 4 close demonstrates structural realisation of the full 24/24. Consider advancing from "Pending (structurally realised 18/24)" to "Pending (structurally realised in full at 24/24)" — the load-bearing validation remains Phase 7's first real use on WPCE, but the structural evidence base is now complete.
- **A5** (Visual + System workshops can embed mermaid/HTML/SVG/image-refs without friction): Phase 4 close demonstrates structural realisation across the full Visual + System slice (fifteen framework definitions naming embedding affordances per framework). Consider advancing from "Pending (structurally realised)" to "Pending (structurally realised across full Visual + System slice)" — the load-bearing validation remains Phase 7.
- **A8** (question-corpus seed for 24 frameworks is authorable in Phase 1 without carve-out): Phase 4 close demonstrates **full structural realisation** at 24/24. The four-phase parallel-file authoring pattern landed four times cleanly (bcf-2-2 Verbal nine, bcf-3-2 Visual nine, bcf-4-2 System six — with Phase 1's init-template alignment via bcf-1-3 as the foundational fourth axis). Consider **advancing from "Pending" to "Confirmed"** — the assumption is fully validated by the four-phase pattern with all four prescribed cross-source-schema-parity audits landing byte-perfect.

Flag any other AVL row whose disposition changes after Phase 4 close. Do not edit the AVL in this review step — flag advances as candidates for the documentation step or the human's next pass.

Also include a brief **cross-spec residue check** for Phase 4's surface — `rg` across the new Phase 4 deliverables for any v1 discovery-specific fields that should not appear in brand:

```
cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md .frameworks/brand/templates/questions/token-architecture/ .frameworks/brand/templates/questions/colour-system/ .frameworks/brand/templates/questions/typography-system/ .frameworks/brand/templates/questions/spacing-shape-motion/ .frameworks/brand/templates/questions/imagery-iconography/ .frameworks/brand/templates/questions/components-and-rules/
```

Zero hits expected. Hits are findings (cross-spec residue).

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Phase 4 deliverables are structurally sound and the cross-source schema parity holds across all six pairings (with spacing-shape-motion three-lens parity confirmed byte-for-byte and questions distributing across all three lenses). The four canonical Gotcha framings landed; the structured-form-fill bias cue appears in all six Facilitator notes; init-registry reverse-reference holds for all six System slugs with category: system. Minor issues can be addressed later or in a re-review pass.
- **REQUEST_CHANGES**: Issues need fixing before Phase 5 dispatch begins. The brand-framework runner (Phase 5; bcf-5-2) consumes the seed content authored across Phases 2–4; any unresolved structural drift propagates into Phase 5's runner behaviour. Particularly: drift in the cross-source coverage-lens parity (especially spacing-shape-motion three-lens) must close before Phase 5's runner reads the corpora at workshop runtime; drift in the four canonical Gotcha framings must close before Phase 7's behavioural validation.
- **BLOCK**: Critical issues that undermine the spec's structural goals (e.g., the cross-source coverage-lens parity is fundamentally broken across most frameworks — especially spacing-shape-motion three-lens flattening or renaming; the init-registry reverse-reference fails for multiple System slugs; one or more of the four canonical Gotcha framings is missing systematically; `framework_category: verbal` or `framework_category: visual` slipped into one or more System corpora). Mark the most relevant implementation task as `status: failed` in `tasks/index.yaml` via the documentation step's `task_status_intent`.

## Output Format

Save the report to `.context/praxis/specs/brand-creation-framework/reviews/phase-4-review.md`. If a previous review exists, save to `.../phase-4-re-review.md` instead (preserves the original as audit trail).

```markdown
# Code Review: brand-creation-framework - Phase 4: System frameworks + corpus

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include for re-reviews]

## Changes Overview
| File / Directory | Changes | Assessment |
|------------------|---------|------------|
| .frameworks/brand/templates/frameworks/token-architecture.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/colour-system.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/typography-system.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/spacing-shape-motion.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/imagery-iconography.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/components-and-rules.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/questions/{system-slug}/ (× 6) | N directories, N index.yaml, ≈25-40 detail files | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only deliverables |
| Lint | N/A | markdown-only deliverables |
| Tests | N/A | markdown-only deliverables |
| Build | N/A | markdown-only deliverables |

## What's Good
[Positive aspects — faithful mirroring of discovery's + bcf-2's + bcf-3's shapes at full scale; clean cross-source parity with spacing-shape-motion three-lens holding; four canonical Gotcha framings landed; structured-form-fill bias cue present in all six Facilitator notes; visual-artefact embedding affordances named per framework with table-shape emphasis; sibling-Verbal+Visual recruitment notes present; depth-surface question discipline with System adaptation held; weight calibration default of 2 across all questions; full 24/24 closure of framework-definition and question-corpus surfaces]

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
[from process reflections aggregated across bcf-4-1 and bcf-4-2; particularly whether Phase 2 review recs 1–4 continued to reduce friction as expected on their fourth+ applications]

#### Effective Patterns
[from process reflections; e.g., the spacing-shape-motion three-lens pin holding cleanly through the briefing → generator → evaluator → reviewer chain]

#### Prompt Improvement Recommendations
[specific changes with reflection citations; distinguish parallel-file-authoring-shape improvements (carry forward for future seed-content authoring) from Phase-5-specific concerns (which won't reuse this shape — Phase 5 uses session-skill / skill-implementation generator templates)]

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[bcf-4-1: empty array — verify empty-array state recorded explicitly
 bcf-4-2: cross-source-schema-parity (weight 5) — verify the three-layer defence visible in code; this is the fourth application in this spec with the spacing-shape-motion three-lens load-bearing sub-audit added]

### Suggested Actions
[New lessons, weight adjustments, summary rewrites, deprecations, merges — or "no new lessons recommended" with rationale. Particularly consider: does the fourth successful application of cross-source-schema-parity-briefing.md across bcf-1-3 + bcf-2-2 + bcf-3-2 + bcf-4-2 warrant a Validation-paragraph update naming the four-axis brand-spec pattern (init-template parity + Verbal corpus parity + Visual corpus parity + System corpus parity with spacing-shape-motion three-lens emphasis)?]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[bcf-4-1's prompt effectiveness, prompt issues, template catalogue usage, validations accuracy. Same for bcf-4-2.]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| bcf-4-1 | templates/base/standard-pipeline.yaml | N customisations | brief summary |
| bcf-4-2 | templates/base/standard-pipeline.yaml | N customisations | brief summary |
| bcf-4-review | templates/base/review-pipeline.yaml | N customisations | brief summary |

### Pattern Observations
[Customisation candidates, context removal candidates, optional step candidates, handoff format candidates. Particularly: with seven clean applications of the parallel-file authoring shape under general.md + the four-surface convention (bcf-1-2 + bcf-2-1 + bcf-2-2 + bcf-3-1 + bcf-3-2 + bcf-4-1 + bcf-4-2), the no-new-template decision Phase 2 made is reinforced; the four-surface context-references-conventions checklist is on its sixth clean application; the cross-source-schema-parity-briefing pattern is on its fourth clean application; the briefing-as-primary-read pattern from Phase 2 review rec 1 is on its fourth clean application; the parallel framework + corpus batching for evaluator sweeps (Phase 2 review rec 3) is on its third clean application — all firmly settled. Phase 5 introduces a different shape (session-skill / skill-implementation generator templates); the parallel-file authoring shape's evolution is effectively complete for this spec.]

### Specific Recommendations
[each recommendation with template path, change description, evidence, rationale]

---

## Phase 4-Specific Analyses

### Appendix A — System Framework Definition Structural Conformance
[verification outcome: six files present, five-section spine, four canonical Gotcha framings (token-architecture runs-first + naming-grammar/tier-model/lifecycle, colour-system Material 3 + algorithmic + seed, spacing-shape-motion three-lens-ids verbatim, components-and-rules brandWeight + three tag values + session-close), structured-form-fill bias mention sweep across all six Facilitator notes, visual-artefact embedding affordance mention sweep (table-shape emphasis), citation-specificity sweep, intellectual-lineage spot-check per framework, sibling-Verbal+Visual recruitment notes spot-check]

### Appendix B — Coverage-Lens Cross-Source Parity
[per-framework byte-parity verification across six framework definitions ↔ six corpora (paired calls, one per framework, applying Phase 2 review rec 3); spacing-shape-motion three-lens load-bearing sub-audit (three lens-ids byte-for-byte + three-lens question distribution verified); framework_category: system correctness across all six (no verbal or visual slips); colour-system smaller-scope ~4-question verification; components-and-rules smaller-scope ~3-4-question verification; weight calibration verification (all weights 2 by default; any weight-3 justified in deviations); System-category specific anti-patterns (colour-system role-by-role assumption; components-and-rules per-component authoring assumption)]

### Appendix C — Init-Registry Reverse-Reference Check
[each of six System slugs present in bcf-1-3's File 1 registry with category: system; the full 24-framework registry reverse-reference now audited across Phases 1+2+3+4]

### Appendix D — Acceptance Criteria Closure
[AC9 status (24/24 MET — full closure of question-corpus surface); AC10 (PARTIAL-extended — System framework definitions name embedding affordances with table-shape emphasis; behavioural validation deferred to Phase 7); AC11 (PARTIAL — structural support for lazy context loading; load-bearing validation deferred to Phase 5 runner authoring); A1 + A5 + A8 advance candidates flagged (A8 ready for Pending → Confirmed advance); cross-spec residue check for `skipped-frameworks` returns zero hits in Phase 4 deliverables]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]
```

The three-section spine and the four appendices together form the report structure. The appendices come AFTER Section 3 and BEFORE the final Recommendation. Empty sub-sections still keep their headings — "None" or "no recommendations" with rationale is the right shape for an empty Section 2 or Section 3 outcome, not omission.
