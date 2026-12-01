# Code Review: brand-creation-framework — Phase 6: Synthesis + ad-hoc routes

**Status**: CLOSED — review-fix applied (all four findings remediated); documentation-step completed; Phase 6 ready for Phase 7.

## Summary

Phase 6 ships the brand framework's final three routes — `synthesise-system` (multi-file bundle transform, bcf-6-1), `check` (lightweight ad-hoc idea-vs-brand conversational test, bcf-6-2), and `foundation-impact` (on-demand cited-section comparison analysis, bcf-6-3). With these three deliverables landed, all eight brand routes are now shipped and the framework is structurally complete at the route level. Phase 7 will run behavioural validation; Phase 999 closes the spec.

The three SKILLs together close AC6 (synthesise-system bundle completeness), AC7 (check three-outcome shape with optional artefact), and AC8 (foundation-impact three-verdict shape), advance AC2 / AC3 to 8/8 routes, and maintain AC11 lazy-context-loading. Three AVL rows (A6 / A7 / A9) advance from Pending to Pending (structurally realised); their Confirmed verdicts defer to Phase 7 behavioural validation. The phase carried two prescribed lessons applied cleanly — `cross-source-schema-parity` in its seventh-and-eighth brand-spec applications (bcf-6-1's bundle-schema target parity against spec.md Data Models + bcf-5-2 producer schema; bcf-6-3's producer-consumer contract against bcf-5-2 runner Element 3) and `conversational-skill-validation-discipline` reinforced via prose detailedness across all three SKILLs.

The phase carried one iter-1 retry on bcf-6-1 (1 High S6-F1 voice.yaml `disambiguation` drift + 2 Medium findings on category-synthesis section enumeration and transform-not-author cross-reference); the iter-2 fix resolved all three findings cleanly. bcf-6-2 and bcf-6-3 passed evaluator on first iteration with zero findings.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/brand/routes/synthesise-system/SKILL.md` | +293 / -0 (new) | PASS |
| `.frameworks/brand/routes/check/SKILL.md` | +200 / -0 (new) | PASS |
| `.frameworks/brand/routes/foundation-impact/SKILL.md` | +288 / -0 (new) | PASS |
| `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-1/` (handoffs/index/manifest) | task scaffolding | PASS |
| `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-2/` (handoffs/index/manifest) | task scaffolding | PASS |
| `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-3/` (handoffs/index/manifest) | task scaffolding | PASS |
| `.context/praxis/specs/brand-creation-framework/progress/index.yaml` | sessions 19/20/21 registered | PASS |
| `.context/praxis/specs/brand-creation-framework/progress/session-019.md` | +103 (new) | PASS |
| `.context/praxis/specs/brand-creation-framework/progress/session-020.md` | +99 (new) | PASS |
| `.context/praxis/specs/brand-creation-framework/progress/session-021.md` | +91 (new) | PASS |
| `.context/praxis/specs/brand-creation-framework/tasks/index.yaml` | bcf-6-1/-2/-3 → passed; next_task → bcf-6-review | PASS |
| `.context/praxis/specs/brand-creation-framework/spec.md` (AVL rows A6 / A7 / A9) | row advances | PASS |

Three feature commits (`1d965bed [bcf-6-1]`, `38417077 [bcf-6-2]`, `08579a38 [bcf-6-3]`) preceded by the standard `81dc5977 [bcf-6]: chore - Create task folders` scaffold commit.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Deliverables are markdown SKILLs; no TypeScript surface touched |
| Lint | N/A | Deliverables are markdown SKILLs; no lintable code surface touched |
| Tests | N/A | Deliverables are markdown SKILLs; no runtime test surface |
| Build | N/A | Deliverables are markdown SKILLs; no build surface touched |

Per `.context/praxis/config/commands.json`, the project carries TypeScript validations (`type-check`, `lint`, `test`, `build`) but they apply to runtime code; phase 6's deliverables are SKILL.md files. Structural validation runs via the evaluator's Phase S + P + Q + A across all three tasks. All three tasks: PASS.

## What's Good

The Phase 6 deliverables exhibit unusual schema-parity discipline. All three SKILLs adhere to their prescribed Element Contracts (Five-Element for synthesise-system, Three-Element for check, Four-Element for foundation-impact) with the correct H3 spine landing intact. The cross-source schema parity between bcf-6-3's `provenance-citations` / `foundation-section` consumer schema and bcf-5-2's producer schema is verified byte-for-byte at the field-name level — zero underscored variants in foundation-impact, the field names are pervasive and explicitly anchored in Element 1's load-bearing parity assertion. The bcf-6-1 voice.yaml schema mirrors spec.md Data Models verbatim across all six top-level fields (`persona`, `voice-chart`, `spectra`, `tone-by-context`, `terminology-bank`, `do-dont-pairs`); DTCG v1 and Zeroheight are named verbatim as external-standard alignments; the nine bundle files (plus optional theme.json behind target=wp) are enumerated completely.

The user-initiated-only discipline holds cleanly across bcf-6-2 and bcf-6-3. Both routes carry the discipline at three surfaces — the Philosophy section names user-initiated-only in prose with explicit cross-reference to the orchestrator's Element 1 anti-clause; the description frontmatter names "User-initiated only" as part of the SKILL's headline; the Boundaries and What-Route-NOT-Do sections re-assert the anti-default-suggestion posture. The orchestrator's anti-clause (brand/SKILL.md lines 131 + 205) is mirrored exactly.

The lightweight no-phase-gates discipline holds for both bcf-6-2 and bcf-6-3. The verbatim grep for "Wait for user to explicitly approve moving forward" returns zero actual gate sentences in either route — the two hits in each are negation-prose explicitly naming the absence of gates ("there are no 'Wait for user...' gate sentences"). The synthesise-system route correctly carries three actual phase gates (lines 122, 134, 146) plus one introductory reference (line 110) — the phase-gated discipline holds for the workshop-grade synthesis while staying absent from the ad-hoc routes.

Element 5 (Transform-Not-Author) on bcf-6-1 is operationalised concretely — four explicit "does NOT" bullets (lines 242–245) name specific authoring constraints (tokens, voice constraints, component rules, prompt examples) the route must not invent. The bundle's idempotency under regeneration is anchored in this discipline; Element 2's regeneration-preservation discipline depends on it being coherent.

The pre-init refusal shapes mirror the orchestrator's two-branch precedent (Branch 1 foundation absent precedence + Branch 2 brand tree absent) for both bcf-6-2 and bcf-6-3, while bcf-6-1 extends to three branches by adding Branch 3 insufficient-syntheses. Each branch carries the three-element framing discipline (path absence + recovery path + no-write assertion) without drift.

Process reflections across all three tasks indicate near-zero authoring friction — bcf-6-1 had one resolved iteration; bcf-6-2 and bcf-6-3 each passed on iteration 1. The cross-source-schema-parity briefing pattern's static-context shape (canonical-sources.md with verbatim quotes from spec.md Data Models or producer SKILLs) continues to hold across two new applications in Phase 6.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — Project-plan Phase 6 section misstates synthesise-system's gating precedence: lists foundation-absent OR <3-syntheses OR brand-tree-absent (lines 429), implying parallel branches rather than precedence-ordered ones.**

The project-plan's Phase 6 description for bcf-6-1 enumerates pre-init refusal triggers as "foundation absent OR `<3 category syntheses present` OR brand tree absent" — an OR list with no precedence. The delivered SKILL correctly implements precedence: Branch 1 (foundation absent) fires before Branch 2 (brand tree absent) before Branch 3 (insufficient syntheses), with explicit precedence assertions in both Context Loading and Pre-init Refusal sections. This is a project-plan drift, not a SKILL drift — the delivered SKILL is correct. Worth noting as Medium because future maintainers reading the project-plan as the spec for new ad-hoc routes might replicate the OR-list shape and miss the precedence discipline. Suggested fix: update the project-plan to mirror the SKILL's precedence ordering, or add a one-line note "Branch precedence: Branch 1 fires before Branch 2 fires before Branch 3."

**M2 — bcf-6-1's `model: sonnet` frontmatter is consistent with the project-plan (line 427) but task-index/handoff naming uses `default_model: opus`; the runtime model and task-execution model are separate concerns but their divergence is not documented.**

The synthesise-system SKILL's runtime frontmatter declares `model: sonnet` (matching project-plan line 427 verbatim — "`model: sonnet`"). The task-index entry for bcf-6-1 declares `default_model: opus` (matching the 4hr complexity and Five-Element Contract authoring demands). The task-creation-result handoff names "Default model: opus" for the task generator. These are correctly distinguished — the task uses opus to author the SKILL; the SKILL at runtime invokes sonnet for the bundle composition work, which is largely transform-not-author (Element 5) rather than reasoning-deep. However, no comment in either the SKILL prose or the task-creation handoff explicitly distinguishes "task-time model (opus, for the authoring task)" from "runtime model (sonnet, for the SKILL's own execution)". A reader inheriting this pattern might conflate the two. Suggested fix: add a one-line note in the project-plan or task-creation rationale clarifying the two-model distinction.

### Low (L)

**L1 — `foundation-impact` SKILL line count (288) is 8 lines over the prescribed 200–280 range named in the task manifest's S1 sub-check.**

The bcf-6-3 manifest names "~200-280 lines" as the S1 line-range bound. The delivered SKILL lands at 288 lines, 8 lines over. The evaluator's process reflection notes this as "informational note ... at 8 lines above the stated 200–280 range but well below the 320 finding threshold." The over-count is a function of the four-element contract's Element 3 (Analysis Report Format) carrying a 53-line fenced markdown report-format template (lines 178–231), which inflates the line count without inflating the prose density. The prescribed range was conservative; the delivered length is justified by the report-format-template inclusion which serves the Phase 7 behavioural validation's verbatim-recording surface. Suggested adjustment: revise the manifest's S1 bound to "200–320 lines" for ad-hoc routes whose Element 3 includes a verbatim report-format template, or add a "report-format-template-inflation tolerance" note.

**L2 — Conventional verbatim-grep "Wait for user to explicitly approve moving forward" cannot distinguish negation-prose ("there are no such gate sentences") from actual gate instructions.**

The bcf-6-2 and bcf-6-3 evaluator process reflections both surfaced this as a "minor process gap" — the grep returns two hits in each ad-hoc route SKILL because the prose explicitly names the absence of gates by quoting the canonical gate sentence. The reviewer's confirmatory grep against this review's load-bearing C-finding bar (zero gate sentences in ad-hoc routes) requires reading the matched lines in context to confirm they are negation-prose, not actual gates. The current implementation is correct; the suggested fix is a refinement to the evaluator template's grep pattern (e.g., a more precise pattern using PCRE look-around such as `(?<!There are no )"Wait for user`) to distinguish gate-instructions from negation-prose. Logged here as a Low for visibility; no SKILL fix required.

### Process Observations

#### Common Friction Points

**The category-retrospective H2-spine grep returns empty against the anchored pattern.** Both bcf-6-1 generator and bcf-6-1 evaluator (across both iterations) hit the same friction: `rg -n '^## Tensions held|...'` against the category-retrospective SKILL returns no output because the five section names appear in prose within Element 3's synthesis-file schema description, not as actual H2 headings in the SKILL file itself. The unanchored grep (without `^##`) finds them at the expected locations. Iter-1 process reflection flagged this; iter-2 hit it again. The evaluator prompt's P5 command block (and the generator's briefing) should explicitly state that the five section names appear in prose, not as H2 headings — the `^## ` anchored pattern will not match them.

**The "Wait for user to explicitly approve moving forward" verbatim grep returns hits on negation-prose in ad-hoc routes.** Both bcf-6-2 and bcf-6-3 evaluator reflections noted that the grep returns two hits in each SKILL — both are explicit negation-prose ("there are no 'Wait for user...' gate sentences"). The evaluator prompt anticipated this (specifies "MUST return ZERO hits") but the grep test cannot distinguish a gate instruction from a no-gate declaration. Worth refining the grep pattern to exclude negation contexts.

#### Effective Patterns

**The canonical-sources.md static-context briefing pattern continues to scale.** Two new applications in Phase 6 (bcf-6-1's bundle-schema parity + bcf-6-3's producer-consumer contract). Both generators report zero schema-parity findings at first attempt — the verbatim quotes in canonical-sources.md combined with the prompt's `rg -F` self-check list pre-empt evaluator iteration rounds. bcf-6-3's generator reflection notes "the canonical-sources.md static-context briefing was well-constructed — the verbatim YAML schema blocks allowed direct authoring of Element 1 without ambiguity."

**Predecessor live-file reads (not handoff reads) caught at least one schema-drift surface.** bcf-6-1 generator notes "Read the live SKILL directly (not the handoff file)" for bcf-5-2 schema verification; bcf-6-3 generator notes "the load-bearing predecessor read was the live runner SKILL, not the generator-result handoff." The `handoff-runtime-read` lesson's "live files win" override is operationalised consistently across all three Phase 6 generators.

**Acceptance Reasoning specificity enables fast Pass-2 verification.** All three evaluators report that the generator's Acceptance Reasoning sections "named line numbers, verbatim excerpts, schema blocks" rather than vague claims. bcf-6-3 evaluator reflection: "Vague claims ('the SKILL is well-formed') resist independent verification; the generator's enumeration of specific line numbers and verbatim excerpts made each claim directly checkable." This is the conversational-skill-validation-discipline lesson manifest in artefact authoring.

#### Prompt Improvement Recommendations

1. **Update the evaluator's P5 command block (cross-source schema parity vs category-retrospective) to use unanchored grep patterns.** The anchored `rg -n '^## Tensions held|...'` returns empty because the section names appear in prose; the unanchored `rg -n 'Tensions held|...'` finds them. This friction has now recurred across two evaluator iterations on bcf-6-1; the iter-1 evaluator process reflection flagged it; the iter-2 evaluator hit it again. Citing both reflections: `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-1/handoffs/process-reflection-evaluator.md` (suggestion on lines 21–22 of iter-1 and lines 49–50 of iter-2 addendum). Template to update: `.context/praxis/templates/evaluator/prompt-markdown-only.md` — clarify that when the predecessor SKILL describes the canonical schema in Element prose, the parity check pattern must be unanchored or use prose-search instead of H2-anchored grep.

2. **Update the no-phase-gates verbatim grep to use PCRE look-around or a two-pattern check.** Both bcf-6-2 and bcf-6-3 evaluator reflections flagged that the verbatim grep "Wait for user to explicitly approve moving forward" returns hits on negation-prose ("there are no such gate sentences"), not just actual gate instructions. Citing reflections: `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-2/handoffs/process-reflection-evaluator.md` (lines 10–11) and `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-3/handoffs/process-reflection-evaluator.md` (lines 7–8). The improved check pattern would either use PCRE look-around to exclude negation contexts (`rg --pcre2 '(?<!There are no )(?<!not session-skill-gated\. )"?Wait for user to explicitly approve'`) or run two greps — one for the canonical gate sentence and one explicitly for negation-prose — then require: (canonical-hits) - (negation-hits) = 0. Template to update: `.context/praxis/templates/evaluator/prompt-markdown-only.md` (or equivalent in the no-phase-gates check block).

3. **Add a `model:` clarification to the SKILL frontmatter template.** Phase 6 surfaced a documentation gap on the distinction between task-execution model (the model authoring the SKILL via the task pipeline, captured in `tasks/index.yaml` `default_model:`) and SKILL-runtime model (the model invoked when the SKILL itself runs at the user's slash command, captured in the SKILL's frontmatter `model:`). Both are correctly used in Phase 6 — bcf-6-1 task uses opus, SKILL runtime uses sonnet — but no comment in either layer documents the distinction. Suggested: add a one-line "the SKILL's `model:` frontmatter is the runtime model invoked when /brand <route> is dispatched; this is distinct from the task-pipeline `default_model:` which authors the SKILL itself" to the relevant generator template or to skill-authoring-discipline lesson.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Three lessons across Phase 6: `cross-source-schema-parity` (prescribed for bcf-6-1 and bcf-6-3), `conversational-skill-validation-discipline` (prescribed for bcf-6-1), `conversational-vs-autonomous` (prescribed for bcf-6-2).

**bcf-6-1**:
- **Prescribed**: `cross-source-schema-parity`, `conversational-skill-validation-discipline`
- **Self-reported in session-019.md**: Both applied as the three-layer defence (prompt directive + canonical-sources.md briefing with verbatim quote + evaluator confirmatory `rg -F` greps). 13 self-check greps verified the schema-parity discipline at authoring time, pre-empting the iter-1 retry on S6-F1 voice.yaml `disambiguation` drift would have been a no-finding pass had the iter-1 generator caught the field in BOTH the narrative description AND the parity-assertion paragraph (the iter-1 had it correct in the parity paragraph only — the iter-2 fix aligned both).
- **Code evidence confirms**: Element 1 enumerates the six voice.yaml fields verbatim against spec.md Data Models (line 164 + line 180 schema-parity paragraph); DTCG v1 and Zeroheight named verbatim; nine bundle files enumerated completely with `theme.json` correctly conditional behind `target=wp`. The session-artefact schema citation at line 215 names both `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 AND `.frameworks/brand/routes/init/SKILL.md` File 2 as authoritative sources — bi-directional pinning correctly applied. The conversational-skill-validation-discipline manifests in the three phase gates (lines 122, 134, 146) carrying the canonical "Wait for user to explicitly approve moving forward" sentence verbatim and the three Refusal branch messages quoted as code blocks for Phase 7 verbatim recording.

**bcf-6-2**:
- **Prescribed**: `conversational-vs-autonomous`
- **Self-reported in session-020.md**: Applied across three prose passages — Philosophy section (line 18 "Single-voice main-thread facilitation"), Boundaries section (the route runs in the main conversation thread, does not spawn sub-agents), Conversational Evaluation Flow (prose-over-lists rhythm with no phase-gated H3 sub-sections; lines 89 and 166 explicitly name the absence of "Wait for user..." gate sentences).
- **Code evidence confirms**: The SKILL's runtime model is conversational; no sub-agent dispatch; no phase gates between conversational moves; the three-outcome verdict (Aligned / Adjustable / Misaligned) is named verbatim with Misaligned-routes-back-to-brand-framework recovery in prose body. The 200-line file holds the lightweight-no-phase-gates discipline cleanly.

**bcf-6-3**:
- **Prescribed**: `cross-source-schema-parity`
- **Self-reported in session-021.md**: Applied at three layers — canonical-sources.md carries verbatim quotes of the runner SKILL's schema; runtime-read of `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 confirmed byte-for-byte parity with canonical-sources.md; Element 1 was authored using verbatim field names `provenance-citations` (19 hits) and `foundation-section` (4 hits in YAML/prose plus 1 in negation-prose).
- **Code evidence confirms**: Element 1 declares the YAML schema with `provenance-citations:` and `foundation-section:` (hyphen, not underscore) in the example block at lines 137–140. The "cross-source schema parity (load-bearing)" assertion at line 154 names the verification commands used at generator authoring time. Underscored-variant grep against the deliverable returns 1 hit (line 142 — and that single hit is in negation-prose explicitly warning against the underscored form, not actual usage). All eight canonical foundation H2 section titles (Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance) are named at line 33 — the consumer is concretely grounded against the producer's emissions.

### Suggested Actions

1. **Annotate `cross-source-schema-parity` (weight 5) with the producer-consumer pattern as a canonical sub-shape.** The lesson's detail file already includes the seventh-and-eighth brand-spec applications in its existing prose (the "Brand-spec eight-axis pattern extension" section at lines 85+ already captures bcf-6-1 and bcf-6-3 as the seventh and eighth applications and codifies the producer-consumer contract). The codification is already substantive — bcf-6-3 introduces the producer-consumer pattern as distinct from sibling-replication and bi-directional multi-source pinning. No further weight adjustment needed — the lesson is already at weight 5 (fundamental). Suggested action: confirm the producer-consumer annotation in the lesson detail file is the canonical reference for future producer-consumer pairs across specs.

2. **Acknowledge `conversational-skill-validation-discipline` (weight 3) at its second-application milestone in Phase 6.** First application: bcf-5-2 runner. Second application: bcf-6-1 synthesise-system. Pattern: detailed phase gates, three-branch refusal messages quoted as code blocks for verbatim recording, Element-level discipline statements (e.g., Element 5's four "does NOT" bullets) operationalised as auditable units that Phase 7 can spot-check. Both applications remain at the structural-realisation level (no behavioural validation yet); Phase 7 will provide the load-bearing behavioural test for both. No weight adjustment yet — Phase 7 outcome determines whether to promote from weight 3 to weight 4.

3. **`conversational-vs-autonomous` (weight 4)** continued to apply cleanly without new findings. The bcf-6-2 application reinforced prior Phase 5 applications; no weight adjustment recommended.

4. **No new lessons recommended for Phase 6.** The two main process-reflection patterns — H2-spine anchored-grep friction and verbatim-grep negation-prose ambiguity — are tooling friction observations, not architectural lessons. They land as prompt improvements in Section 3 rather than new lessons.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**bcf-6-1 (synthesise-system, 4hr, session-skill template)**:
- **Prompt effectiveness**: The generator prompt produced what the task-creation reasoning intended. The Five-Element Contract spine landed; the three-phase gated flow landed; the multi-file bundle's nine-file enumeration landed; the cross-source schema parity discipline pre-empted at least one finding category. One iteration retry on S6-F1 (voice.yaml `disambiguation` drift) — the iter-1 had the field correct in the parity paragraph but treated it as supplementary in the narrative description; iter-2 fixed both. P5-F1 (two of five category synthesis section names absent in Phase 1) and S8-F1 (Boundaries missing transform-not-author cross-reference) both resolved on iter-2.
- **Prompt issues**: The generator process reflection flagged the `disambiguation` ambiguity — canonical-sources.md (via context-references.md) named `disambiguation` as a fourth terminology-bank sub-field, while spec.md Data Models named only `{preferred, banned, synonyms}`. This created an authoring-time ambiguity that surfaced as iter-1 drift. Resolution: future briefings should align the static-context's field set byte-for-byte with the canonical spec's field set, or explicitly distinguish "spec canonical" from "elaborated detail."
- **Template catalogue usage**: `session-skill.md` was the right choice — bcf-6-1 carries phase gates, accumulated state load, and a multi-element contract; the template's framing aligned cleanly. The Element Contract's expansion from Four-Element (discovery's synthesise-foundation) to Five-Element (adding Element 5 Transform-Not-Author) was the load-bearing brand-extension and the session-skill template accommodated it without structural friction.
- **Validations accuracy**: `validations: []` was correct — the deliverable is a SKILL.md (markdown) without runtime code surface. Structural validation runs via the evaluator's Phase S + P + Q + A. The evaluator's eight-sub-check Phase S extension caught the three findings precisely; the validations array's emptiness was structurally accurate.

**bcf-6-2 (check, 1hr, skill-implementation.md parent template)**:
- **Prompt effectiveness**: Generator produced what the task-creation reasoning intended — single-iteration PASS. Three-Element Contract landed; lightweight no-phase-gates discipline landed; user-initiated-only discipline landed at three surfaces; lazy-relevant-framework loading heuristic with 4-framework hard cap landed.
- **Prompt issues**: One minor friction — the generator hit the project-plan.md read-limit (>25000 tokens) and required offset+limit reads. Suggested: the context-references file should include a "Phase 6 content begins near line 420" hint. The orchestrator's context-loading-step-order vs refusal-branch-precedence inversion required a manual reconciliation decision during authoring.
- **Template catalogue usage**: `skill-implementation.md` (parent) was the right choice — check is suggestion-driven and ad-hoc (no phase gates between operations). This is the second brand-spec route to use the parent template for a non-phase-gated runtime shape (after bcf-5-1 orchestrator).
- **Validations accuracy**: `validations: []` was correct. PASS on iter-1 with no findings at any severity.

**bcf-6-3 (foundation-impact, 2hr, skill-implementation.md parent template)**:
- **Prompt effectiveness**: Generator produced what the task-creation reasoning intended — single-iteration PASS. Four-Element Contract landed; cross-source schema parity with bcf-5-2 producer verified at multiple layers; user-initiated-only discipline mirrored from bcf-6-2 cleanly; three-verdict shape with concrete delta naming landed.
- **Prompt issues**: Zero. The bcf-6-3 generator process reflection states "No friction occurred during this generation. The canonical-sources.md static-context briefing was well-constructed." This is unusually clean.
- **Template catalogue usage**: `skill-implementation.md` (parent) was the right choice — foundation-impact uses three light phases (Load → Compare → Write Report) without "Wait for user..." gates. The route is on-demand analysis, not workshop facilitation. session-skill.md would have imposed unwarranted ceremony. This is the third brand-spec route using the parent template (after bcf-5-1 orchestrator + bcf-6-2 check) — establishing a four-instance precedent (bcf-5-1 + bcf-6-2 + bcf-6-3 + discovery's discovery orchestrator) for ad-hoc / suggestion-driven / operation-scoped routes.
- **Validations accuracy**: `validations: []` was correct. PASS on iter-1 with no findings at any severity.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| bcf-6-1 | `templates/base/standard-pipeline.yaml` | 9 customisations (generator: session-skill.md; evaluator: prompt-markdown-only.md with EIGHT structural sub-checks + cross-source parity audit; documentation: deviation.md) | None — Five-Element Contract extension landed cleanly within session-skill framing |
| bcf-6-2 | `templates/base/standard-pipeline.yaml` | 8 customisations (generator: skill-implementation.md parent; evaluator: prompt-markdown-only.md with SEVEN structural sub-checks; documentation: standard.md) | None — parent skill-implementation.md held cleanly for the no-phase-gates shape |
| bcf-6-3 | `templates/base/standard-pipeline.yaml` | 9 customisations (generator: skill-implementation.md parent; evaluator: prompt-markdown-only.md with SEVEN structural sub-checks + cross-source parity audit on provenance-citations; documentation: standard.md) | None — parent skill-implementation.md held cleanly for the light three-phase analysis |

### Pattern Observations

- **Customisation candidates**: None at Phase 6 close. All three task manifests' customisations are task-specific operational refinements (number of structural sub-checks, cross-source parity surface naming, line-range bounds) rather than recurring template-level patterns that warrant codification into base templates.

- **Context removal candidates**: None. All context files (context-references.md, canonical-sources.md where applicable) were demonstrably load-bearing across all three Phase 6 generators. bcf-6-3 generator process reflection explicitly named the canonical-sources.md briefing as the load-bearing predecessor read pattern.

- **Optional step candidates**: None. All Phase 6 task pipelines (generator → evaluator → documentation) ran with full step engagement. No skipped steps.

- **Handoff format candidates**: None. The Acceptance Reasoning + Verification subsections in generator-result handoffs continued to enable fast Pass-2 verification. The deviation.md documentation template's structure carried bcf-6-1's three pre-approved deviations cleanly; standard.md handled bcf-6-2 and bcf-6-3 documentation without friction.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md`
- **Change**: Update the cross-source schema parity check block (P5 section in the bcf-6-1 manifest's Phase S extensions) to use unanchored grep patterns when comparing against predecessor SKILL prose that describes the canonical schema in Element-body prose rather than as actual H2 headings. Add a brief annotation: "When the predecessor SKILL describes the canonical schema in Element prose (e.g., bcf-5-3's category-retrospective Element 3 prose), use unanchored grep `rg -n '<section-name>'` rather than the H2-anchored `rg -n '^## <section-name>'`."
- **Evidence**: bcf-6-1 iter-1 evaluator (`.context/praxis/specs/brand-creation-framework/tasks/bcf-6-1/handoffs/process-reflection-evaluator.md` lines 12, 21–22) and iter-2 evaluator (same file, addendum lines 41–42, 49–50) both hit this friction with identical resolution. The iter-1 reflection's suggestion was not propagated into the iter-2 evaluator prompt.
- **Rationale**: Reduces evaluator iteration friction by one investigation step on Phase 6+ tasks that cross-source against bcf-5-3 retrospective or similar Element-prose-described schemas. The friction was deterministic across two iterations on the same task — a template-level fix prevents it from recurring on Phase 7 and beyond.

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` (the no-phase-gates check block) or any equivalent skill-implementation-variant evaluator template
- **Change**: Replace the verbatim grep `rg -n 'Wait for user to explicitly approve moving forward' <SKILL>` (which expects ZERO hits for ad-hoc routes) with a two-pattern check: (a) a positive grep for the gate sentence; (b) a negation-prose grep for sentences like "there are no" or "not session-skill-gated" in the same line. The acceptance condition becomes `(a-hits) - (b-hits) = 0` rather than `a-hits = 0`. Alternatively, use a PCRE look-around pattern such as `rg --pcre2 '(?<!There are no )"?Wait for user to explicitly approve' <SKILL>` if the evaluator's shell supports PCRE2.
- **Evidence**: bcf-6-2 evaluator process reflection (`.context/praxis/specs/brand-creation-framework/tasks/bcf-6-2/handoffs/process-reflection-evaluator.md` lines 10–11) and bcf-6-3 evaluator process reflection (`.context/praxis/specs/brand-creation-framework/tasks/bcf-6-3/handoffs/process-reflection-evaluator.md` lines 7–8) both surface this as a "minor process gap." The current grep test cannot distinguish a gate instruction from a "no gate" declaration that quotes the gate phrase. Reviewer also confirms: line 89 of bcf-6-2 SKILL and line 90 of bcf-6-3 SKILL contain the canonical phrase in negation-prose, requiring manual context-reading to confirm zero actual gates.
- **Rationale**: The improved check distinguishes correct discipline (no actual gates) from spurious-positive output, removing the manual investigative step from the evaluator and reviewer flows. The fix is operationally simple and benefits all current and future no-phase-gates routes (orchestrator, check, foundation-impact, plus any future ad-hoc routes).

**Recommendation 3** (priority: low)
- **Template**: `.context/praxis/templates/composition-diagram.md` (session-skill section's selection guidance) or the equivalent guidance file
- **Change**: Codify the four-instance precedent for using `skill-implementation.md` (parent) directly when the SKILL is suggestion-driven, ad-hoc, or operation-scoped without phase gates between operations. Add the guidance: "Pick `skill-implementation.md` directly when the SKILL is suggestion-driven, ad-hoc, or operation-scoped without phase gates between operations. Brand framework precedents: bcf-5-1 (orchestrator — single-response suggestion-driven), bcf-6-2 (check — lightweight no-phase-gates ad-hoc), bcf-6-3 (foundation-impact — light three-phase non-gated analysis). Discovery framework precedent: the discovery orchestrator. Four total instances establish the pattern's stability."
- **Evidence**: bcf-6-2 manifest's first customisation note explicitly names "the orchestrator (bcf-5-1) similarly departed from session-skill for the same reason; this is the second brand-spec route to use the parent template for a non-phase-gated runtime shape." bcf-6-3 manifest's first customisation note names "the third brand-spec route to use the parent template for a non-session-skill shape (bcf-5-1 orchestrator; bcf-6-2 check; now bcf-6-3 foundation-impact)." The precedent is now formed; codification prevents future task-creators from re-deriving the template-selection reasoning.
- **Rationale**: Pattern recognition codification reduces the task-creation phase's template-selection effort for future ad-hoc / suggestion-driven routes. Low priority because the existing task-creation handoffs already document the reasoning per task; codification at template level is the convenience layer.

**Recommendation 4** (priority: low)
- **Template**: `.context/praxis/templates/generator/skill-implementation.md` and `.context/praxis/templates/generator/session-skill.md`
- **Change**: Add a one-line clarification on the SKILL frontmatter's `model:` field vs the task-execution `default_model:` field. Suggested wording: "The SKILL's `model:` frontmatter is the runtime model invoked when /<framework> <route> is dispatched (sonnet for transform-and-orchestration; opus for reasoning-deep judgement). This is distinct from the task-pipeline `default_model:` in `tasks/index.yaml`, which authors the SKILL itself (typically opus for SKILL authoring)."
- **Evidence**: bcf-6-1 carries `model: sonnet` at SKILL runtime (correct per project-plan line 427) while task-index `default_model: opus` (correct per task complexity). The distinction is operational but undocumented; M2 above flags it.
- **Rationale**: Prevents future task-creators or SKILL authors from conflating the two model declarations. Low priority because the distinction is already correctly applied in Phase 6; codification at template level is the documentation layer.

---

## Phase 6-Specific Analyses

### Appendix A — Per-SKILL Structural Conformance

**Line counts:**
```
293 .frameworks/brand/routes/synthesise-system/SKILL.md
200 .frameworks/brand/routes/check/SKILL.md
288 .frameworks/brand/routes/foundation-impact/SKILL.md
```

**bcf-6-1 synthesise-system (293 lines, expected 280–380):** PASS within range.

- Frontmatter: `argument-hint: <subject-id> [target=wp]` ✓ (the optional `[target=wp]` slot is the load-bearing brand-extension; correctly present). `model: sonnet` (consistent with project-plan; M2 flags the documentation gap). `user-invocable: true`, `effort: max`, `name: synthesise-system`, full description with five trigger phrases. ✓
- Required H2 spine: 7 sections in correct order — Philosophy and Lifecycle Role / Context Loading on Startup / Pre-init / Insufficient-Syntheses Refusal / Phase-Gated Synthesis Flow / The Five-Element Contract / Boundaries / What This Route Does NOT Do. ✓
- Three H3 phase sub-sections under Phase-Gated Synthesis Flow: `### Phase 1 — Load` (line 112), `### Phase 2 — Draft Bundle Proposal` (line 124), `### Phase 3 — Human Acceptance and Write` (line 136). ✓
- Verbatim "Wait for user to explicitly approve moving forward" gate sentence: 4 hits — line 110 (introductory reference) + 3 actual gates at lines 122, 134, 146 (one per phase). The 3-actual-gate count meets the ≥3 expected. ✓
- Five H3 element sub-sections under The Five-Element Contract: Element 1 Bundle Schema (line 152) / Element 2 Regeneration Preservation (line 182) / Element 3 Provenance Discipline (line 196) / Element 4 Commit Discipline (line 221) / Element 5 Transform-Not-Author (line 236). ✓ Element 5 is present as its own H3 — not folded into Element 1 — which is the load-bearing brand-extension verification.
- Pre-init Refusal three-branch shape: Branch 1 foundation absent (line 48, takes precedence) / Branch 2 brand tree absent (line 69) / Branch 3 insufficient syntheses (line 86). ✓ Each branch carries the three-element framing discipline (path absence + recovery path + no-write assertion).

No structural findings.

**bcf-6-2 check (200 lines, expected 150–220):** PASS within range.

- Frontmatter: `argument-hint: <subject-id> <idea>` ✓ (both slots required; the idea is concatenated from remaining positional args). `model: sonnet`, `effort: max`, `user-invocable: true`, `name: check`, description naming "User-initiated only" verbatim with five trigger phrases. ✓
- Required H2 spine: 7 sections in correct order — Philosophy and Lifecycle Role / Context Loading on Startup / Pre-init Refusal / Conversational Evaluation Flow / The Three-Element Contract / Boundaries / What This Route Does NOT Do. ✓ (The two extra H2 hits at lines 140 / 144 — `## Evaluation` / `## Rationale` — are inside the artefact format example fenced markdown block at lines 131–147; they are content of the note artefact template, not SKILL structural H2s. Evaluator reflection at session-020.md acknowledges this anticipated false-alarm pattern.)
- **NO `### Phase` H3 sub-sections anywhere in the SKILL**: ✓ Zero numbered phase H3s under any H2.
- Verbatim grep for "Wait for user to explicitly approve moving forward": 2 hits, both negation-prose (line 89 "no phase gates, no 'Wait for user to explicitly approve moving forward' gate sentences" + line 166 "there are no 'Wait for user to explicitly approve moving forward' gates between phases"). Zero actual gate instructions. ✓ The lightweight no-phase-gates discipline is intact.
- Three H3 element sub-sections under The Three-Element Contract: Element 1 Relevant-Framework Identification (line 103) / Element 2 Three-Outcome Assessment Shape (line 111) / Element 3 Optional Note Artefact and Commit Discipline (line 125). ✓
- Pre-init Refusal two-branch shape: Branch 1 foundation absent (line 45, takes precedence) / Branch 2 brand tree absent (line 66). ✓

No structural findings.

**bcf-6-3 foundation-impact (288 lines, expected 200–280, L1 notes 8-line over-count):** PASS with minor over-count noted as L1.

- Frontmatter: `argument-hint: <subject-id>` ✓. `model: opus` ✓ (load-bearing — comparison logic + verdict reasoning is opus-grade per the task brief; not sonnet). `effort: max`, `user-invocable: true`, `name: foundation-impact`, description naming "User-initiated only" verbatim with four trigger phrases. ✓
- Required H2 spine: 7 sections in correct order — Philosophy and Lifecycle Role / Context Loading on Startup / Pre-init Refusal / Analysis Flow / The Four-Element Contract / Boundaries / What This Route Does NOT Do. ✓ (The extra H2 hits at lines 187, 194, 224, 228 plus extra H3s at lines 196, 204, 214 are inside the analysis-report format fenced markdown block at lines 180–231; they are content of the report-format example, not SKILL structural H2s/H3s. Evaluator reflection at bcf-6-3 process-reflection-evaluator.md acknowledges the over-count is due to the fenced markdown report-format example.)
- Three H3 phase sub-sections under Analysis Flow: `### Phase 1 — Load` (line 92), `### Phase 2 — Compare` (line 100), `### Phase 3 — Write Report` (line 118). ✓
- **NO "Wait for user to explicitly approve moving forward" gate sentences between phases**: ✓ Verbatim grep returns 2 hits, both negation-prose (line 90 "There are no 'Wait for user to explicitly approve moving forward' gate sentences between phases" + line 254 "The route's Analysis Flow is prose-structured, not session-skill-gated... no 'Wait for user to explicitly approve moving forward' gates between phases"). Zero actual gate instructions. ✓
- Four H3 element sub-sections under The Four-Element Contract: Element 1 Cited-Section Comparison Logic (line 132) / Element 2 Three-Verdict Per-Artefact Shape (line 158) / Element 3 Analysis Report Format (line 174) / Element 4 Commit Discipline (line 235). ✓
- Pre-init Refusal two-branch shape: Branch 1 foundation absent (line 47, takes precedence) / Branch 2 brand tree absent (line 68). ✓

Structural finding: L1 (288 lines vs 200–280 prescribed range; 8-line over-count justified by report-format-template inclusion).

### Appendix B — Cross-Source Schema Parity (load-bearing)

**B1 — bcf-6-1 synthesise-system Element 1 ↔ spec.md Data Models / Bundle outputs:**

Voice.yaml field parity:
- spec.md line 293: `{persona, voice-chart: {concepts, vocabulary, verbosity, grammar, punctuation}, spectra: {...}, tone-by-context: {...}, terminology-bank: {preferred, banned, synonyms}, do-dont-pairs: [...]}`
- synthesise-system line 164: `persona` + `voice-chart` (the merged Podmajersky 5-row chart with concepts, vocabulary, verbosity, grammar, punctuation) + `spectra` (NN/G 4-dim spectra with % positions) + `tone-by-context` (per-channel tone map) + `terminology-bank` (preferred, banned, synonyms) + `do-dont-pairs` (minimum 10 on-brand-vs-off-brand pairs as structured entries)
- synthesise-system line 180 (schema parity paragraph): voice.yaml schema mirrors spec verbatim: `{persona, voice-chart: {concepts, vocabulary, verbosity, grammar, punctuation}, spectra: {...}, tone-by-context: {...}, terminology-bank: {preferred, banned, synonyms}, do-dont-pairs: [...]}`

✓ Byte-for-byte agreement on all six top-level fields and all five voice-chart sub-fields and all three terminology-bank sub-fields. Zero drift.

Nine bundle files enumeration:
- `index.html` (line 158) ✓
- `index.md` (line 160) ✓
- `tokens.json` (line 162) ✓
- `voice.yaml` (line 164) ✓
- `rules.json` (line 166) ✓
- `prompts/system-prompt.md` (line 168) ✓
- `prompts/{content-type}.md` (line 170, with six content types: hero-headline, button, error-message, onboarding, social-post, blog-opener) ✓
- `llms.txt` (line 172) ✓
- `llms-full.txt` (line 174) ✓

All nine required bundle files present.

Optional theme.json behind target=wp flag:
- `theme.json` (line 178): "Only produced when the route is invoked with `target=wp` as a third argument. When the flag is absent, this file is not produced and its absence is not a finding." ✓ Correctly conditional, not unconditional.

External-standard alignments:
- `DTCG v1` named verbatim at lines 162, 142, 180, 232. ✓ (the tokens.json external-standard alignment)
- `Zeroheight` named verbatim at lines 166, 180. ✓ (the rules.json do/don't/caution pattern)

Cross-source parity with bcf-5-2 runner producer schema:
- `provenance-citations` named in synthesise-system at lines 116, 215, 219 (Element 3 Provenance Discipline). ✓
- `logic-treatment-tags` named in synthesise-system at line 116, 215 (the runner's tag schema consumed for bundle composition). ✓
- Both schemas referenced as consumed substrate; synthesise-system Element 3 line 215 explicitly cites both `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 AND `.frameworks/brand/routes/init/SKILL.md` File 2 as canonical sources — bi-directional pinning correctly applied.

B1 verdict: ✓ Zero parity findings. Schema enumeration is complete and byte-symmetric across all five inspection surfaces (voice.yaml fields + bundle file list + DTCG v1 + Zeroheight + provenance-citations/logic-treatment-tags cross-source citation).

**B2 — bcf-6-3 foundation-impact Element 1 ↔ bcf-5-2 runner Element 3 (load-bearing — producer-consumer contract):**

Producer (bcf-5-2 runner) schema declarations:
- Line 115: "Capture into the `provenance-citations` array (each entry: `{foundation-section: "..."}` naming the H2 section title string, e.g., "Brand purpose", "Audience")."
- Line 166: "`provenance-citations` — an array. Each entry has the shape `{foundation-section: "..."}` naming a foundation.md H2 section title string (e.g., "Brand purpose", "Audience")."
- Lines 185–187: YAML example block — `provenance-citations:` with `- foundation-section: "Brand purpose"` + `- foundation-section: "Audience"`.

Consumer (bcf-6-3 foundation-impact) schema declarations:
- Lines 137–140: YAML schema block — `provenance-citations:` with `- foundation-section: "Brand purpose"` + `- foundation-section: "Audience"`.
- Line 142: "Each entry has exactly one field: `foundation-section` (hyphen, not underscore; lowercase)."
- Line 154 (cross-source schema parity assertion): "The `provenance-citations` field shape consumed here matches the shape bcf-5-2's runner emits byte-for-byte. The field name is `provenance-citations` (hyphen, not underscore), and each entry's field is `foundation-section` (hyphen, not underscore)."

Field-name parity check:
- `provenance-citations` (hyphen): both producer and consumer use hyphenated form consistently. ✓
- `foundation-section` (hyphen): both producer and consumer use hyphenated form consistently. ✓

Underscored-variant anti-finding check: `rg -n 'provenance_citations|foundation_section' .frameworks/brand/routes/foundation-impact/SKILL.md` returns 1 hit — line 142, the explicit drift-warning prose "`foundation_section` with underscore, `cited-section` with a different key — means the route cannot parse the input." This single match is negation-prose explicitly warning against the underscored form, not actual usage. ✓ Zero actual underscored usages.

Foundation H2 section grounding check: `rg -F "Brand purpose" .frameworks/brand/routes/foundation-impact/SKILL.md` returns 3 hits. Line 33 (Context Loading step 4) names all eight canonical foundation H2 section titles: "Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance — plus any extensions the foundation carries." Line 138 (YAML schema example) uses "Brand purpose" as the example value. Line 162 (Element 2 example) names "Brand purpose — Unchanged; Audience — Cosmetically edited" as concrete reasoning examples. ✓ All eight canonical foundation H2 section titles named at line 33.

B2 verdict: ✓ Zero parity findings. The producer-consumer contract is byte-symmetric on both field names; the consumer is concretely grounded against the producer's emission schema with verbatim YAML example, explicit drift warning, and all eight foundation H2 section titles named.

### Appendix C — User-Initiated-Only Discipline Verification (for bcf-6-2 and bcf-6-3)

**Orchestrator anti-clause naming both routes:**
- brand/SKILL.md line 109: "Check suggestion (on explicit user prompt only) → `/brand check {subject-id} {idea}`" ✓
- brand/SKILL.md line 110: "Foundation-impact suggestion (on explicit user prompt only) → `/brand foundation-impact {subject-id}`" ✓
- brand/SKILL.md line 131 (Element 1 — Lazy-Walk Suggestion Priority): "The two brand-specific ad-hoc routes (`check` and `foundation-impact`) are NOT surfaced by the lazy-walk priority. They are user-initiated only — the orchestrator dispatches to them when the user explicitly names them" ✓
- brand/SKILL.md line 205 (What This Route Does NOT Do): "Does not surface `check` or `foundation-impact` as default suggestions from the lazy-walk priority. These two ad-hoc routes are user-initiated only" ✓

The orchestrator names the anti-clause at four surfaces; the discipline is anchored.

**bcf-6-2 check user-initiated-only naming:**
- Frontmatter description line 3: "User-initiated only; the brand orchestrator does not surface this as a default suggestion." ✓
- Philosophy line 16: "The route is user-initiated only. The brand orchestrator does not surface `check` as a default suggestion in its lazy-walk priority — the user explicitly invokes `/brand check {subject-id} {idea}`. The orchestrator's Element 1 names this anti-clause." ✓
- Boundaries line 164: "The route is **user-initiated only**. The brand orchestrator does not surface `check` as a default suggestion in its lazy-walk priority. The user invokes `/brand check {subject-id} {idea}` explicitly." ✓
- What This Route Does NOT Do line 198: "Does not surface check as a default suggestion. The orchestrator never suggests check via its lazy-walk priority; the user explicitly invokes it. This boundary is shared with `foundation-impact` — both routes are user-initiated only." ✓

Four-surface naming. Discipline is anchored.

**bcf-6-3 foundation-impact user-initiated-only naming:**
- Frontmatter description line 3: "User-initiated only; the brand orchestrator does not surface this as a default suggestion." ✓
- Philosophy line 16: "The route is user-initiated only. The brand orchestrator does not surface `foundation-impact` as a default suggestion in its lazy-walk priority — the user explicitly invokes `/brand foundation-impact {subject-id}`. The orchestrator's Element 1 names this anti-clause alongside `check`: both brand-specific ad-hoc routes are user-initiated only and are never in the lazy-walk sequence." ✓
- Boundaries line 252: "The route is **user-initiated only**. The brand orchestrator does not surface `foundation-impact` as a default suggestion in its lazy-walk priority. The user invokes `/brand foundation-impact {subject-id}` explicitly." ✓
- What This Route Does NOT Do line 282: "Does not surface foundation-impact as a default suggestion. The orchestrator never suggests foundation-impact via its lazy-walk priority; foundation-impact is user-initiated only. This boundary is shared with `check` — both routes are user-initiated only." ✓

Four-surface naming. Discipline is anchored.

**No-phase-gates verbatim grep results:**
- `rg -n 'Wait for user to explicitly approve moving forward' .frameworks/brand/routes/check/SKILL.md` returns 2 hits (lines 89 + 166), both negation-prose. Zero actual gate instructions. ✓
- `rg -n 'Wait for user to explicitly approve moving forward' .frameworks/brand/routes/foundation-impact/SKILL.md` returns 2 hits (lines 90 + 254), both negation-prose. Zero actual gate instructions. ✓
- `rg -n 'Wait for user to explicitly approve moving forward' .frameworks/brand/routes/synthesise-system/SKILL.md` returns 4 hits — line 110 (introductory reference) plus 3 actual gate sentences at lines 122, 134, 146. ≥3 expected per phase; ✓ requirement met.

**Pre-init Refusal shape parity (bcf-6-2 ↔ bcf-6-3 ↔ bcf-5-1):**
- All three SKILLs carry the two-branch shape (Branch 1 foundation absent + Branch 2 brand tree absent; Branch 1 precedence). ✓
- The verbatim refusal message strings differ in detail between routes (each names its own route-specific content) but all carry the three-element framing discipline (path absence + recovery path + no-write assertion). The framings are parallel; differences are route-specific content only. ✓

Appendix C verdict: User-initiated-only discipline holds cleanly at three surfaces × two routes (six anchor points total, four-surface naming per route). No-phase-gates discipline holds for both ad-hoc routes (zero actual gate instructions). Pre-init Refusal shape parity holds across all three routes (orchestrator + check + foundation-impact). No findings.

### Appendix D — Acceptance Criteria Closure + AVL Advance Candidates

**AC closures:**

| AC | Phase 5 status | Phase 6 status | Evidence |
|---|---|---|---|
| AC1 — `brand-framework` runner with no category-conditional branching | MET (Phase 5) | maintained | bcf-5-2 runner SKILL holds zero `if category` / `category ==` / `switch.*category` matches |
| AC2 — slash-command dispatch (8 routes) | 5/8 | **8/8** | All eight brand routes now shipped (init + brand + brand-framework + category-retrospective + review-questions + synthesise-system + check + foundation-impact) |
| AC3 — pre-init refusal on missing foundation | 5/8 routes | **8/8 routes** | Each new route SKILL carries Pre-init Refusal section with foundation-absent Branch 1 precedence |
| AC4 — per-framework + ad-hoc commit discipline | MET (Phase 5) | maintained + extended | bcf-6-2 Element 3 (commit-when-produced for check note) + bcf-6-3 Element 4 (analysis report commit) operational |
| AC5 — Logic-vs-Treatment tagging | MET (Phase 5) | maintained | bcf-5-2 runner Element 3's six-key schema preserved; synthesise-system Element 3 cites it for bundle provenance |
| AC6 — synthesise-system bundle completeness | not applicable | **MET via bcf-6-1 Element 1** | Nine-file bundle enumeration + optional theme.json behind target=wp flag |
| AC7 — check three-outcome shape with optional note artefact | not applicable | **MET via bcf-6-2 Element 2 + Element 3** | Three-outcome shape (Aligned / Adjustable / Misaligned) + optional artefact + commit-when-produced; Misaligned-routes-back-to-brand-framework recovery in prose body not buried in footnote |
| AC8 — foundation-impact three-verdict shape | not applicable | **MET via bcf-6-3 Element 2** | Three-verdict shape (accept-as-is / light-edit / full-workshop-rerun) with concrete-delta-naming discipline; uncitable-artefacts handling separately listed |
| AC9 — question corpus seeded for all 24 frameworks | MET (Phase 1) | maintained | Phase 1 seed corpus intact |
| AC10 — Visual + System embed mermaid/HTML/SVG/image refs | remains pending | remains pending | Phase 7 surface |
| AC11 — lazy context loading | MET (Phase 5) | **MAINTAINED** | All three Phase 6 SKILLs declare bounded read scopes in Context Loading + Boundaries + What-Route-NOT-Do sections |
| AC12 — main-thread conversational behavioural validation | remains pending | remains pending | Phase 7 surface |
| AC13 — framework copies cleanly to another project | remains pending | remains pending | Phase 7 / Phase 999 surface |

**AVL advance candidates:**

- **A6** — `foundation-impact`'s "scoped to cited sections" granularity is cleanly implementable. **Structurally realised** via bcf-6-3 Element 1's cited-section comparison logic (git-history retrieval via `git log --format='%H %ai'` + `git show {hash}:`; three-classification rubric Unchanged/Cosmetically edited/Substantively changed; cross-source schema parity with bcf-5-2 producer's `provenance-citations` field; fallback handling for git-unavailable cases). Three-verdict per-artefact shape realised in Element 2 with concrete-delta-naming discipline. Advance verified: Pending → **Pending (structurally realised)**. Confirmed verdict deferred to Phase 7 Scenario 2 (foundation-impact run against wp-component-editor populated subject). spec.md AVL row already updated per session-021.md.

- **A7** — `check` route as single-shot conversational with optional note artefact is the right shape. **Structurally realised** via bcf-6-2 Conversational Evaluation Flow (three sub-sections: idea presentation, short evaluation conversation, three-outcome verdict + optional artefact prompt; no phase gates; ≤ 10 exchanges bound) + Element 3 (optional artefact + commit-when-produced; commit conditional on artefact landing). The three outcomes (Aligned / Adjustable / Misaligned) named verbatim with Misaligned-routes-back-to-brand-framework recovery in prose body. Advance verified: Pending → **Pending (structurally realised)**. Confirmed verdict deferred to Phase 7 Scenario 2. spec.md AVL row already updated per session-020.md.

- **A9** — Markdown sources + HTML synthesis bundle dual-format pattern serves both human and AI consumption. **Structurally realised** via bcf-6-1 Element 1 (nine-file bundle: index.html human-rich + index.md AI-consumable markdown + tokens.json DTCG v1 + voice.yaml schema mirroring spec Data Models + rules.json Zeroheight pattern + per-content-type prompts/ + llms.txt AI-crawler index + llms-full.txt complete implementation context). Advance verified: Pending → **Pending (structurally realised)**. Confirmed verdict deferred to Phase 7 Scenario 3 (synthesis output). spec.md AVL row already updated per session-019.md.

All three AVL row updates land in spec.md as part of the documentation step's audit per the respective session-019 / session-020 / session-021 narratives. Reviewer confirms the three AVL row advances are substantive — Validation Method cites specific elements / mechanisms / file references; Outcome carries substantive rationale; Confirmed verdicts correctly deferred to Phase 7.

---

## Recommendation: APPROVE

All three Phase 6 deliverables are sound. The Five-Element Contract on bcf-6-1 (including the load-bearing Element 5 Transform-Not-Author), the Three-Element Contract on bcf-6-2, and the Four-Element Contract on bcf-6-3 land cleanly with the prescribed H3 spines and content. Cross-source schema parity holds byte-for-byte across both audit surfaces (B1: synthesise-system Element 1 ↔ spec.md Data Models / Bundle outputs; B2: foundation-impact Element 1 ↔ bcf-5-2 runner Element 3 — the producer-consumer contract). User-initiated-only discipline mirrors the orchestrator's anti-clause across four surfaces per ad-hoc route; the lightweight no-phase-gates discipline holds for both bcf-6-2 and bcf-6-3 (zero actual gate sentences; the verbatim-grep hits are all negation-prose). The phase-gated synthesise-system carries three actual gate sentences as required. Three AVL rows advance from Pending to Pending (structurally realised); their Confirmed verdicts defer to Phase 7 behavioural validation.

Zero BLOCK triggers fire:
1. ✓ bcf-6-1 Element 1 nine-file enumeration is complete; theme.json correctly conditional behind target=wp flag (not unconditional)
2. ✓ bcf-6-1 voice.yaml/rules.json/tokens.json schemas mirror spec.md Data Models byte-for-byte
3. ✓ bcf-6-1 Element 5 Transform-Not-Author present as own H3 (not folded into Element 1) with four explicit "does NOT" bullets
4. ✓ bcf-6-2 check route is NOT phase-gated (zero actual `### Phase` H3s and zero actual "Wait for user..." gate sentences)
5. ✓ bcf-6-2 Element 2 produces exactly three outcomes (Aligned / Adjustable / Misaligned); Misaligned recovery path in prose body, not buried in footnote
6. ✓ bcf-6-3 Element 1 cited-section comparison consumes the same `provenance-citations` / `foundation-section` schema bcf-5-2 emits (byte-for-byte verified)
7. ✓ bcf-6-3 Element 2 produces exactly three verdicts (accept-as-is / light-edit / full-workshop-rerun); uncitable artefacts listed separately, NOT assigned a verdict

Two Medium findings and two Low findings are non-blocking — M1 is a project-plan drift (the delivered SKILL is correct), M2 is a documentation gap on the SKILL `model:` vs task `default_model:` distinction, L1 is the 8-line over-count on bcf-6-3 (justified by report-format-template inclusion; manifest bound was conservative), and L2 is the verbatim-grep negation-prose ambiguity (process improvement only; no SKILL fix required). The Medium / Low findings are absorbed via the Section 3 Specific Recommendations (Recommendation 1 + Recommendation 2 + Recommendation 4); no review-fix is required to ship Phase 6.

Phase 6 closes the brand framework's route surface (8/8 routes shipped). Phase 7 (behavioural validation) and Phase 999 (closure) remain.

**APPROVE.**
