# Review Prompt — bcf-2-review: Phase 2 review — Verbal frameworks + corpus

You are conducting a phase review of Phase 2 of the brand-creation-framework spec. The phase contains two implementation tasks: `bcf-2-1` (nine Verbal framework definition files at `.frameworks/brand/templates/frameworks/`) and `bcf-2-2` (nine Verbal question corpora at `.frameworks/brand/templates/questions/{framework-id}/`). After Phase 2 closes, the Verbal half of the framework registry is fully populated with definitions and seed corpora; Phases 3 and 4 author the Visual (9) and System (6) equivalents to bring the total to 24.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine of the review report is non-negotiable — preserve it verbatim. Phase 2-specific verifications layer as four appendices after Section 3.

## TL;DR — Two Load-Bearing Verifications

This review is long. The two load-bearing verifications you must execute, in priority order, are:

1. **Cross-source coverage-lens parity** (Appendix B — the lesson-load-bearing audit). For each of the nine corpora, the `coverage_lenses[]` array in `index.yaml` must mirror the corresponding framework definition's `## Coverage map` lens ids byte-for-byte. This is the `cross-source-schema-parity` lesson (weight 5, prescribed for bcf-2-2). Drift breaks the brand-framework runner's coverage-tracking at Phase 5 workshop runtime. The Appendix B paired-grep audit is the dedicated check.

2. **Init-registry reverse-reference** (Appendix C). Each of bcf-2-1's nine file slugs and each of bcf-2-2's nine corpus directory names must match a `file:` entry in bcf-1-3's already-shipped framework registry (File 1 of the init SKILL's eight inline files), with `category: verbal`. A slug mismatch means the init route's framework registry references a path that does not exist on disk after the recursive copies, breaking the runner's load step.

The four appendices (Verbal Framework Definition Structural Conformance / Coverage-Lens Cross-Source Parity / Init-Registry Reverse-Reference / Acceptance Criteria Closure) layer onto the three-section spine. The spine stays the contract; the appendices are the phase-specific operationalisation. Read the full Context Loading Procedure and Analysis Dimensions below; the TL;DR is for navigation, not a substitute.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Use the Grep tool or `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`. PCRE look-around: `--pcre2`.
>
> Drop the `-E` flag from regex-pattern verification commands.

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

1. **Task index**: Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Phase 2 contains three tasks: the two implementation tasks (`bcf-2-1`, `bcf-2-2`) and this review task. Note each implementation task's status, complexity, deviations, and `lessons` field. `bcf-2-1`'s `lessons` array is empty; `bcf-2-2`'s names `cross-source-schema-parity` (weight 5).

2. **Progress sessions**: Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Filter for sessions whose `task_id` is `bcf-2-1` or `bcf-2-2`. Read every matching session `.md` to understand decisions, deviations, retries, and reflections.

3. **Task-creation handoffs**: For each implementation task, read `.context/praxis/specs/brand-creation-framework/tasks/{task-id}/handoffs/task-creation-result.md`. These capture the task author's intent — template selections, prompt design choices, concerns and risks. Use them to assess whether the implementation matched the author's intentions.

4. **Generator and evaluator handoffs**: For each implementation task, read every `generator-result-*.md` and `evaluator-result-*.md` (across all iterations). Focus on the final passing iteration for the actual implementation; read prior iterations for friction patterns.

5. **Process reflections**: Read `process-reflection-generator.md` and `process-reflection-evaluator.md` from each implementation task's `handoffs/` directory for tool-call friction patterns.

6. **Previous review check**: Glob `.context/praxis/specs/brand-creation-framework/reviews/phase-2-review.md` and `phase-2-re-review.md`. If a previous review report exists, this is a re-review (verification pass after remediation). Read the previous report to understand what findings were raised; scope the diff to remediation commits.

7. **Git history**: `git log --oneline` to find the phase's commits. Identify the phase start (the commit before `bcf-2-1` landed) and the phase end (the most recent commit related to Phase 2).

8. **Git diff**: `git diff [phase-start-commit]..HEAD -- .frameworks/brand/templates/frameworks/ .frameworks/brand/templates/questions/ .context/praxis/specs/brand-creation-framework/tasks/bcf-2-1/ .context/praxis/specs/brand-creation-framework/tasks/bcf-2-2/` to see the phase's content as it landed.

9. **Lessons**: Read `.context/praxis/lessons/index.yaml` for summaries. Read the detail file for `cross-source-schema-parity.md` (the lesson prescribed for bcf-2-2).

10. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

11. **The deliverables (read end-to-end)**:
    - All nine framework definitions at `.frameworks/brand/templates/frameworks/{slug}.md`
    - All nine `index.yaml` files at `.frameworks/brand/templates/questions/{slug}/index.yaml`
    - A representative sample (target: 18 files, two per corpus — the first and last in each `questions[]` array) of per-question detail files at `.frameworks/brand/templates/questions/{slug}/{question-id}.md`

12. **The bcf-1-3 init SKILL** (predecessor reference for Appendix C): Read `.frameworks/brand/routes/init/SKILL.md`, focusing on File 1 — the framework registry. Each Phase 2 deliverable's slug must match a registry entry with `category: verbal`.

13. **The v1 references**: Read `.frameworks/discovery/templates/frameworks/ikigai.md` (canonical framework-definition shape) and `.context/discovery/questions/ikigai/index.yaml` plus a sample question-detail file (canonical question-corpus shape) for shape-parity comparison.

14. **The spec**: Read `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories (Verbal 9), Data Models / Question corpus (the canonical index.yaml schema), Acceptance Criteria (AC9 is Phase 2's load-bearing criterion). Token-count hint: this spec exceeds the 25,000-token Read limit; use `rg`-scoped reads for the Verbal-9 enumeration, Data Models / Question corpus, and AC9.

15. **The plan**: Read `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 2's section names each task's gotchas to verify against (especially the voice-system five-lens consolidation, the ai-voice smaller scope, and the depth-surface question discipline).

## Analysis Dimensions

Analyse all changes across these dimensions, with emphasis on the dimensions that matter for Phase 2's seed-content authoring work:

- **Structural correctness across two deliverable surfaces**: bcf-2-1's nine framework definitions each carry H1 + Purpose + Coverage map + Facilitator notes + Primary sources; bcf-2-2's nine corpora each carry one index.yaml (with canonical key set) plus N detail markdown files (each with H1 question text + Purpose + Expectation + optional Deployment hints + History).
- **Cross-source coverage-lens parity** (load-bearing): bcf-2-2's nine corpus `coverage_lenses[]` arrays mirror the corresponding bcf-2-1 framework definitions' Coverage map lens ids byte-for-byte. This is the lesson-load-bearing audit (Appendix B). Drift in any of the nine pairings is a Critical finding.
- **Init-registry reverse-reference**: bcf-2-1's nine file slugs and bcf-2-2's nine corpus directory names match the framework registry's `file:` entries (already shipped in bcf-1-3's init SKILL File 1) with `category: verbal`.
- **Voice-system five-lens consolidation**: bcf-2-1's `voice-system.md` carries the five lens ids verbatim (`concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, `context-tone-map`); bcf-2-2's `voice-system/index.yaml` mirrors those five lens ids in `coverage_lenses[]`; the corpus's questions distribute across all five lenses.
- **Ai-voice smaller scope**: bcf-2-1's `ai-voice.md` carries three lenses (target) and the Facilitator notes paragraph names the output-driven framing; bcf-2-2's `ai-voice/index.yaml` carries those three lenses and the corpus authors 3–4 questions (not 5–8).
- **Foundational weight-3 calibration**: bcf-2-2's `aaker-dimensions/index.yaml` and `archetype-expression/index.yaml` each carry one weight-3 question (Aaker primary-dimension identification; archetype-pair identification); all other questions across all corpora are weight 2.
- **Depth-surface question discipline**: bcf-2-2's questions anchor in specific observable phenomena, recent moments, concrete artefacts, or productive constraints — not surface-level prompts like "what's your voice?".
- **Citation specificity**: bcf-2-1's Primary sources blocks and bcf-2-2's per-question History `source:` blocks cite specific authors, works, and years (or named sources with URLs for emerging-practice frameworks like ai-voice).
- **Lesson application**: bcf-2-1's `lessons` array is empty; bcf-2-2 was prescribed `cross-source-schema-parity` (weight 5). Verify against the generator handoffs and against the code evidence — the three-layer defence (prompt directive + static-context briefing + evaluator confirmatory grep) must be visible in the code, not just claimed in the handoff.
- **Assumption Validation Log alignment**: Phase 2's evidence supports A1 (24 framework count — Verbal slot fully populated), A4 (voice-system consolidation holds — five-lens corpus structurally tractable), A8 (question-corpus seed for 24 frameworks authorable — 9 of 24 demonstrated). Full validation is Phase 7's scope; Phase 2 provides structural supporting evidence. Confirm A1 / A4 / A8 status updates (if any) in the progress sessions.
- **Prose-over-lists style**: bcf-2-1's Purpose and Facilitator notes paragraphs, and bcf-2-2's Purpose / Expectation / Deployment hints paragraphs, adhere to the prose-over-lists convention. Coverage map / Primary sources / index.yaml structure / History blocks are intrinsically enumerable and exempt.

## Task Design Assessment

Compare each implementation task's task-creation-result handoff (the author's intent) against the actual execution outcomes:

1. **Prompt effectiveness**: Did the generators produce what the task-creation reasoning intended? Was the static `context-references.md` file load-bearing for each generator's success? bcf-2-2's `context-references.md` carries the four-surface convention plus the cross-source-schema-parity briefing block — assess whether the briefing's pin sentences and paired-grep self-check made it into the generator's pre-publish verification.
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite specific friction from each task's process reflections.
3. **Template catalogue usage**: Was `general.md` the right generator template for both tasks? Was `prompt-markdown-only.md` the right evaluator variant across both?
4. **Validations accuracy**: Both tasks have `validations: []`. Was that correct, or did any task's evaluator phase surface gaps that a different command set would have caught?
5. **The two-task chain**: bcf-2-1 → bcf-2-2 forms a contract chain (bcf-2-1's Coverage maps are bcf-2-2's `coverage_lenses[]` source). Assess whether the chain held cleanly or whether the live-files-win override was invoked (and if so, what drift the briefing-to-live divergence captured).

## Process Observations

Read the process reflections from both implementation tasks' generator and evaluator runs. Aggregate friction patterns:

1. **Common friction points**: Issues multiple agents reported across the two tasks (e.g., spec.md token-limit fallback, YAML quoting surprises, paired-grep iteration friction).
2. **Effective patterns**: Things that consistently went well (e.g., the static context file pre-empted discovery rounds; the per-deliverable verbatim grep sweeps caught issues at generator self-check time; the briefing's cross-source-schema-parity briefing block prevented Phase 2 drift).
3. **Prompt improvement recommendations**: Specific changes that would reduce friction in future similar tasks (Phase 3 Visual and Phase 4 System are direct successors with similar parallel-file authoring shapes).

Include observations in Section 1's "Process Observations" sub-section.

## Template Evolution Analysis

For each implementation task:

1. **Load manifest**: Read `.context/praxis/specs/brand-creation-framework/tasks/{task-id}/manifest.yaml`. Record the base pipeline and step templates. Note the customisations.
2. **Compare plan vs execution**: The plan named `general.md` as the generator template and `prompt-markdown-only.md` as the evaluator variant for both tasks. Did the executed evaluator's actual phases match? Were the verbatim-grep sweeps load-bearing?
3. **Template-quality signals**: Read each progress session and the deviations arrays. Did any deviation cite template limitations?
4. **Pattern analysis**: bcf-2-2 is the second use of the four-surface `context-references-conventions.md` checklist + the embedded `cross-source-schema-parity-briefing.md` pattern (both new catalogue entries from bcf-1-review). Assess whether the second application surfaced any gaps in either template — if a sub-discipline emerges or the briefing-block shape needs sharpening, name it in Section 3. Also assess whether the Phase 2 nine-parallel-file authoring shape suggests a new generator template (e.g., `parallel-static-content.md`) — three more phases (3, 4, plus deeper Phase 5) author similar parallel-file collections.

## Severity Categories

- **Critical (C)**: A deliverable is structurally broken (missing required H2 sections in a framework definition or detail file; missing index.yaml in any corpus; `coverage_lenses[]` drift from the framework definition's Coverage map; framework-id slug mismatch; `total_questions` mismatch with `questions[]` count). These break the brand-framework runner's load step or coverage-tracking at Phase 5.
- **High (H)**: Pattern inconsistencies that propagate downstream (voice-system corpus missing one of the five lenses; ai-voice corpus padded to 5–8 questions; foundational weight-3 misplaced; init-registry slug mismatch).
- **Medium (M)**: Pattern inconsistencies that don't propagate but worth addressing (generic-attribution citations; surface-level questions; depth-surface anchoring drift; ai-voice Facilitator notes missing output-driven framing; per-question detail-file missing optional Deployment hints where it would clearly help).
- **Low (L)**: Style preferences (paragraph length variance from discovery references; YAML key order drift; minor optimisations).

Number findings sequentially within each severity (C1, C2, H1, H2, M1, etc.).

## Lesson Alignment Verification

For each implementation task's prescribed lessons, perform three-step verification:

1. **What was prescribed**: The task's `lessons` array.
2. **What was self-reported**: The matching progress session's `lessons_applied` field and `### Lessons Applied` narrative.
3. **What the deliverable evidence shows**: The actual content of the deliverable files.

For `bcf-2-1` (empty `lessons` array): verify the empty-array state is recorded explicitly in the progress session (per the enumeration discipline) rather than paraphrased as "no lessons applied".

For `bcf-2-2` (`cross-source-schema-parity`, weight 5): verify the three-layer defence is visible in the code, not just claimed:
- **Layer 1 (prompt directive)**: the generator prompt's Step 4 names the coverage_lenses-must-match-framework-Coverage-map rule.
- **Layer 2 (static-context briefing)**: `tasks/bcf-2-2/generator/context-references.md` Surface 2 carries the cross-source-schema-parity briefing block with the canonical schema verbatim, pin sentences, and paired-grep self-check.
- **Layer 3 (evaluator confirmatory grep)**: `tasks/bcf-2-2/evaluator/prompt.md` Phase S6 runs paired greps for each lens id.

Verify the byte-parity verification evidence in the generator's `generator-result-{N}.md` Acceptance Reasoning section names each of the nine `coverage_lenses[]` value lists and confirms matching against the framework definition. This is the auditable surface for the lesson's runtime enforcement.

Flag discrepancies. A lesson claimed as applied but contradicted by the evidence is a Section 2 finding.

## Running Validation

Run validation commands from `.context/praxis/config/commands.json`. For this Phase 2 work the deliverables are markdown / YAML only. Record:

- `type-check`: not applicable (no `.ts`/`.tsx` changes).
- `lint`: not applicable.
- `test`: not applicable.
- `build`: not applicable.

Note the inapplicability in the Validation Results table with "N/A — markdown-only deliverables" so the report's reader knows the gates were considered.

## Phase-Specific Adaptation

Phase 2's deliverables span two implementation tasks producing the Verbal half of the framework definitions and question corpora. Phase-specific verifications are appendices appended after Section 3, never extra top-level sections that compete with the spine.

For Phase 2 of brand-creation-framework, render four appendices under a single `## Phase 2-Specific Analyses` header that follows Section 3 and precedes the `## Recommendation` block.

### Appendix A — Verbal Framework Definition Structural Conformance

Verify bcf-2-1's nine framework definitions structurally:

1. Nine files present at expected paths:
   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/frameworks/brand-architecture.md .frameworks/brand/templates/frameworks/naming.md .frameworks/brand/templates/frameworks/aaker-dimensions.md .frameworks/brand/templates/frameworks/archetype-expression.md .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/frameworks/terminology-bank.md .frameworks/brand/templates/frameworks/do-dont-pairs.md .frameworks/brand/templates/frameworks/messaging-hierarchy.md .frameworks/brand/templates/frameworks/ai-voice.md
   ```

2. Five-section spine per file (each file has exactly one H1 and four H2s in canonical order):
   ```
   cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/frameworks/*.md
   ```
   Expect 1 H1 + 4 H2s per file (45 total heading hits across 9 files). H2 order: `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources`.

3. Voice-system five-lens consolidation (verbatim grep):
   ```
   cd /data/projects/wp-component-editor/ && rg -F 'concepts-vocabulary' .frameworks/brand/templates/frameworks/voice-system.md
   cd /data/projects/wp-component-editor/ && rg -F 'verbosity-rhythm' .frameworks/brand/templates/frameworks/voice-system.md
   cd /data/projects/wp-component-editor/ && rg -F 'grammar-punctuation' .frameworks/brand/templates/frameworks/voice-system.md
   cd /data/projects/wp-component-editor/ && rg -F 'spectra-positions' .frameworks/brand/templates/frameworks/voice-system.md
   cd /data/projects/wp-component-editor/ && rg -F 'context-tone-map' .frameworks/brand/templates/frameworks/voice-system.md
   ```
   Each grep must return at least one hit. Missing any of the five is a Critical finding (it would have been caught by bcf-2-1's evaluator at S6, but verify here as a backstop).

4. Citation specificity sweep — anti-pattern grep for generic attribution:
   ```
   cd /data/projects/wp-component-editor/ && rg -F -e 'various authors' -e 'the standard literature' -e 'various brand strategists' .frameworks/brand/templates/frameworks/
   ```
   Zero hits expected. Hits are Medium findings.

5. Intellectual-lineage spot-check: Read the Purpose paragraph of each of the nine framework definitions. Confirm the paragraph names the primary author(s) and key work(s) accurately. A Purpose paragraph that omits the intellectual lineage entirely (e.g., a brand-architecture file with no mention of Aaker or Olins) is a Medium finding.

A failure in any of these is a finding logged under Appendix A with severity.

### Appendix B — Coverage-Lens Cross-Source Parity (load-bearing)

This is the lesson-load-bearing audit. The `cross-source-schema-parity` lesson (weight 5) was prescribed for bcf-2-2; this appendix is the dedicated audit verifying the three-layer defence held byte-for-byte.

For each of the nine corpora, read the framework definition's Coverage map and the corpus's `coverage_lenses[]` array. Compare lens ids verbatim.

```
# Example for brand-architecture
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^## Coverage map' .frameworks/brand/templates/frameworks/brand-architecture.md
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^coverage_lenses:' .frameworks/brand/templates/questions/brand-architecture/index.yaml
```

Repeat for each of the nine frameworks. The kebab-case lens ids must match byte-for-byte: same order, same spelling, same set. Drift in any framework is a Critical finding.

Worked sweep for voice-system's five lenses (verbatim presence in BOTH files):

```
cd /data/projects/wp-component-editor/ && rg -F 'concepts-vocabulary' .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'verbosity-rhythm' .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'grammar-punctuation' .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'spectra-positions' .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'context-tone-map' .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/questions/voice-system/index.yaml
```

Each grep must return at least one hit from BOTH files. A key present in one but absent from the other is a Critical finding.

Also verify the questions distribute across all five voice-system lenses:

```
cd /data/projects/wp-component-editor/ && rg -F 'lens: concepts-vocabulary' .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'lens: verbosity-rhythm' .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'lens: grammar-punctuation' .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'lens: spectra-positions' .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'lens: context-tone-map' .frameworks/brand/templates/questions/voice-system/index.yaml
```

Each grep must return at least one hit. Missing-lens coverage in voice-system is a Medium finding.

For ai-voice, verify the three lenses appear in both framework definition and corpus, and the corpus has 3–4 questions total:

```
cd /data/projects/wp-component-editor/ && rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/ai-voice.md
cd /data/projects/wp-component-editor/ && rg -n -B0 -A8 '^coverage_lenses:' .frameworks/brand/templates/questions/ai-voice/index.yaml
cd /data/projects/wp-component-editor/ && rg -c '^  - id:' .frameworks/brand/templates/questions/ai-voice/index.yaml
```

The lens-id sets must match byte-for-byte (3 entries each). The question count must be 3 or 4. Drift on lens-id parity is Critical; question count outside 3–4 is a High finding.

For each of the remaining eight frameworks (brand-architecture / naming / aaker-dimensions / archetype-expression / terminology-bank / do-dont-pairs / messaging-hierarchy), run the same paired-grep verification for that framework's Coverage map lens ids. Document the lens-id set verbatim per framework in the appendix.

### Appendix C — Init-Registry Reverse-Reference Check

Verify each Phase 2 deliverable's slug matches a `file:` entry in bcf-1-3's init SKILL framework registry (already shipped at Phase 1 close).

```
cd /data/projects/wp-component-editor/ && rg -n 'file: brand-architecture' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: naming' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: aaker-dimensions' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: archetype-expression' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: voice-system' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: terminology-bank' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: do-dont-pairs' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: messaging-hierarchy' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'file: ai-voice' .frameworks/brand/routes/init/SKILL.md
```

Each grep must return at least one hit in the init SKILL — the registry must reference all nine Verbal framework files. Missing any is a Critical finding (the init route's framework registry references a slug that does not have a corresponding deliverable, breaking the runner's load step).

The init SKILL's File 1 framework registry was authored in bcf-1-3 with all 24 entries (9 verbal + 9 visual + 6 system) keyed off the spec's Requirements section. This appendix is the reverse-reference confirmation that bcf-2-1's nine deliverable slugs match the verbal-9 set in the registry.

Also verify the `category: verbal` assignment for each:

```
cd /data/projects/wp-component-editor/ && rg -n -B2 -A2 'category: verbal' .frameworks/brand/routes/init/SKILL.md
```

Expect 9 hits (one per Verbal registry entry). Each adjacent `id:` or `file:` value should be one of the nine Verbal slugs.

### Appendix D — Acceptance Criteria Closure

Walk Phase 2's load-bearing Acceptance Criteria and assess MET / UNMET / PARTIAL status:

- **AC9 — Question corpus seeded for all 24 workshop frameworks at init**: Phase 2 advances AC9 from 0/24 PARTIAL (Phase 1 close — registry exists but no corpora populated) to 9/24 PARTIAL (Verbal corpora authored; Visual and System are Phases 3 and 4). Assess as PARTIAL — Verbal slot fully realised; remaining 15 (9 visual + 6 system) are downstream work. The structural surface is correct: each Verbal corpus carries an `index.yaml` with `coverage_lenses[]` matching the framework definition's Coverage map and N questions distributed across the lenses.

- **AC10 — Visual + System workshop session artefacts successfully embed mermaid diagrams, inline HTML swatches, SVG, and image references**: Not applicable to Phase 2. Phase 2 is Verbal-only; Visual + System are Phases 3 and 4. AC10 is a Phase 7 behavioural validation criterion.

- **AC11 — Lazy context loading verified: `brand-framework` runner reads ≤ 3 files per session**: Phase 2 contributes structural evidence — the per-framework corpus structure (one index.yaml + N detail files per framework) keeps the runner's load scope to "one framework definition + one question index + optional prior artefact = ~3 reads". Assess as PARTIAL — the structure supports lazy context loading; the load-bearing validation is the Phase 5 runner authoring (bcf-5-2).

For each criterion, name the specific deliverable section that satisfies it and any deferral to a later phase.

Also include a brief **cross-spec residue check** for Phase 2's surface — `rg` across the new Phase 2 deliverables for any v1 discovery-specific fields that should not appear in brand (e.g., `skipped-frameworks` was a v1 discovery field that the brand framework deliberately does not carry — check it returns zero hits in Phase 2 deliverables):

```
cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' .frameworks/brand/templates/frameworks/ .frameworks/brand/templates/questions/
```

Zero hits expected. Hits are findings (cross-spec residue).

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Phase 2 deliverables are structurally sound and the cross-source schema parity holds across all nine pairings. Minor issues can be addressed later or in a re-review pass.
- **REQUEST_CHANGES**: Issues need fixing before Phase 3 dispatch begins. The Visual framework definitions and corpora (Phase 3) will use the same parallel-file authoring pattern; any unresolved structural drift in Phase 2 propagates. Particularly: drift in the cross-source coverage-lens parity must close before Phase 5's runner is authored.
- **BLOCK**: Critical issues that undermine the spec's structural goals (e.g., the cross-source coverage-lens parity is fundamentally broken across most frameworks; the init-registry reverse-reference fails for multiple slugs). Mark the most relevant implementation task as `status: failed` in `tasks/index.yaml` via the documentation step's `task_status_intent`.

## Output Format

Save the report to `.context/praxis/specs/brand-creation-framework/reviews/phase-2-review.md`. If a previous review exists, save to `.../phase-2-re-review.md` instead (preserves the original as audit trail).

```markdown
# Code Review: brand-creation-framework - Phase 2: Verbal frameworks + corpus

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include for re-reviews]

## Changes Overview
| File / Directory | Changes | Assessment |
|------------------|---------|------------|
| .frameworks/brand/templates/frameworks/brand-architecture.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/naming.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/aaker-dimensions.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/archetype-expression.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/voice-system.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/terminology-bank.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/do-dont-pairs.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/messaging-hierarchy.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/frameworks/ai-voice.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/brand/templates/questions/{slug}/ (× 9) | N directories, N index.yaml, ≈55-70 detail files | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only deliverables |
| Lint | N/A | markdown-only deliverables |
| Tests | N/A | markdown-only deliverables |
| Build | N/A | markdown-only deliverables |

## What's Good
[Positive aspects — faithful mirroring of discovery's shapes; clean cross-source parity; voice-system five-lens consolidation realised; ai-voice smaller-scope respected; depth-surface question discipline held]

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
[from process reflections aggregated across bcf-2-1 and bcf-2-2]

#### Effective Patterns
[from process reflections]

#### Prompt Improvement Recommendations
[specific changes with reflection citations, considering Phase 3 + 4 are direct successors]

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[bcf-2-1: empty array — verify empty-array state recorded explicitly
 bcf-2-2: cross-source-schema-parity (weight 5) — verify the three-layer defence visible in code]

### Suggested Actions
[New lessons, weight adjustments, summary rewrites, deprecations, merges — or "no new lessons recommended" with rationale. Particularly consider: does the second successful application of cross-source-schema-parity-briefing.md across bcf-1-3 + bcf-2-2 suggest the briefing-block pattern has earned a sub-discipline addition (e.g., "two-axis briefing" when the parity covers both a schema and a peer-deliverable surface)?]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[bcf-2-1's prompt effectiveness, prompt issues, template catalogue usage, validations accuracy. Same for bcf-2-2.]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| bcf-2-1 | templates/base/standard-pipeline.yaml | N customisations | brief summary |
| bcf-2-2 | templates/base/standard-pipeline.yaml | N customisations | brief summary |
| bcf-2-review | templates/base/review-pipeline.yaml | N customisations | brief summary |

### Pattern Observations
[Customisation candidates, context removal candidates, optional step candidates, handoff format candidates. Particularly consider whether the nine-parallel-file authoring shape (recurring in Phase 3 with 9 Visual files + Phase 4 with 6 System files + Phase 5+ with question corpora at 24 frameworks) warrants a new generator template — e.g., `parallel-static-content.md`.]

### Specific Recommendations
[each recommendation with template path, change description, evidence, rationale]

---

## Phase 2-Specific Analyses

### Appendix A — Verbal Framework Definition Structural Conformance
[verification outcome: nine files present, five-section spine, voice-system five-lens consolidation verbatim, citation-specificity sweep, intellectual-lineage spot-check per framework]

### Appendix B — Coverage-Lens Cross-Source Parity
[per-framework byte-parity verification across nine framework definitions ↔ nine corpora; voice-system five-lens parity in both files and question-lens distribution; ai-voice three-lens parity + question count 3–4]

### Appendix C — Init-Registry Reverse-Reference Check
[each of nine Verbal slugs present in bcf-1-3's File 1 registry with category: verbal]

### Appendix D — Acceptance Criteria Closure
[AC9 status (9/24 PARTIAL — Verbal slot realised); AC10 (Phase 3+4 scope, N/A here); AC11 (PARTIAL — structural support for lazy context loading; load-bearing validation deferred to Phase 5 runner authoring); cross-spec residue check for `skipped-frameworks` returns zero hits in Phase 2 deliverables]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]
```

The three-section spine and the four appendices together form the report structure. The appendices come AFTER Section 3 and BEFORE the final Recommendation. Empty sub-sections still keep their headings — "None" or "no recommendations" with rationale is the right shape for an empty Section 2 or Section 3 outcome, not omission.
