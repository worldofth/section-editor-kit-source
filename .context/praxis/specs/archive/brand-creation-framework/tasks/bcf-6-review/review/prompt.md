# Review Prompt — bcf-6-review: Phase 6 review — synthesis + ad-hoc routes

You are conducting a phase review of Phase 6 of the brand-creation-framework spec. Phase 6 contains three implementation tasks: `bcf-6-1` (synthesise-system — the multi-file bundle synthesis route), `bcf-6-2` (check — the lightweight ad-hoc idea-vs-brand alignment test), `bcf-6-3` (foundation-impact — the on-demand discovery-change analysis). After Phase 6 closes, ALL 8 brand routes are shipped — the framework is structurally complete at the route level. Phase 7 then runs behavioural validation; Phase 999 closes the spec.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine of the review report is non-negotiable — preserve it verbatim. Phase 6-specific verifications layer as **FOUR appendices after Section 3** (one fewer than Phase 5's five-appendix shape — Phase 6 does not need a NO-category-conditional-branching appendix because the cornerstone discipline was runtime-asserted in Phase 5 and Phase 6 routes do not introduce category-branching surfaces).

## TL;DR — Three Load-Bearing Verifications

This review is long. The three load-bearing verifications you must execute, in priority order, are:

1. **Cross-source schema parity audit across two parity surfaces** (Appendix B — the seventh-and-eighth brand-spec applications of the cross-source-schema-parity lesson):

   - **B1 — bcf-6-1 synthesise-system Element 1 ↔ spec.md Data Models / Bundle outputs.** The nine bundle files + voice.yaml's six top-level fields + rules.json's component-rules shape + tokens.json's DTCG v1 alignment + the Zeroheight do/don't/caution pattern must be enumerated byte-for-byte against the spec. Plus bcf-6-1 Element 3's provenance back-citations consume bcf-5-2 runner Element 3's session-artefact schema. Drift here means the bundle's voice.yaml / rules.json / tokens.json schemas diverge from the spec, and the bundle outputs become non-compliant with the AC6 contract.

   - **B2 — bcf-6-3 foundation-impact Element 1 ↔ bcf-5-2 runner Element 3.** The `provenance-citations` field shape (`array of {foundation-section: "H2-title-string"}` entries) must agree byte-for-byte between the producer (bcf-5-2 runner) and the consumer (bcf-6-3 foundation-impact). Drift here means foundation-impact fails YAML parsing at runtime — the route can't function. This is a Critical finding.

2. **User-initiated-only discipline verification for bcf-6-2 and bcf-6-3** (Appendix C). Both ad-hoc routes must mirror the brand orchestrator's Element 1 anti-clause (the orchestrator never surfaces them as default lazy-walk suggestions; users explicitly invoke). The discipline operates at three surfaces per route: Philosophy section names user-initiated-only nature; Pre-init Refusal mirrors the two-branch shape (foundation absent + brand tree absent; Branch 1 precedence); the SKILLs are NOT phase-gated (verbatim grep for "Wait for user to explicitly approve moving forward" must return ZERO hits in both bcf-6-2 and bcf-6-3 SKILLs).

3. **Per-SKILL structural conformance** (Appendix A). Each SKILL has its prescribed Element Contract — synthesise-system's Five-Element Contract (with Element 5 Transform-Not-Author as the load-bearing brand-extension); check's Three-Element Contract; foundation-impact's Four-Element Contract. The audit confirms each Element contract landed with the correct H3 spine and the per-element content matches the task-creation prompt's prescription.

The four appendices (Per-SKILL Structural Conformance / Cross-Source Schema Parity / User-Initiated-Only Discipline / AC Closure + AVL) layer onto the three-section spine. The spine stays the contract; the appendices are the phase-specific operationalisation.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in zsh; use the Grep tool or `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`. PCRE look-around: `--pcre2`.
>
> Drop the `-E` flag from regex-pattern verification commands.

## The Three-Section Spine — Non-Negotiable

The review report has three equally prominent sections, in this order, followed by a final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, selection-guidance updates)

A review that emits only Section 1, or collapses Section 2 and Section 3 into a footer, has missed the spine and must be redone.

## Pre-Spine Headers — Also Non-Negotiable

Before Section 1: `## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`. Skipping them is a format violation. Findings use the severity-prefix-and-number scheme (`C1`, `H1`, `M1`, `L1`).

## Sub-Header Enforcement Inside Sections 2 and 3

Section 2: `### Prescribed vs Applied Analysis` and `### Suggested Actions`. Section 3: `### Task Design Assessment`, `### Manifest Summary` (with the table), `### Pattern Observations`, `### Specific Recommendations`.

## Context Loading Procedure

Load context in this order:

1. **Task index**: `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Phase 6 contains four tasks: the three implementation tasks (bcf-6-1, bcf-6-2, bcf-6-3) and this review task. Note each implementation task's status, complexity, deviations, and `lessons` field.

2. **Progress sessions**: `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Filter for sessions whose `task_id` is bcf-6-1 / bcf-6-2 / bcf-6-3. Read every matching session `.md` to understand decisions, deviations, retries, reflections.

3. **Task-creation handoffs**: For each implementation task, read `tasks/{task-id}/handoffs/task-creation-result.md`. These capture the task author's intent.

4. **Generator and evaluator handoffs**: For each implementation task, read every `generator-result-*.md` and `evaluator-result-*.md` (across iterations). Focus on the final passing iteration for the actual implementation; read prior iterations for friction patterns.

5. **Process reflections**: Read `process-reflection-generator.md` and `process-reflection-evaluator.md` from each task's `handoffs/` directory.

6. **Previous review check**: Glob `reviews/phase-6-review.md` and `phase-6-re-review.md`. If a previous report exists, this is a re-review.

7. **Phase 5 review reference**: Read `reviews/phase-5-review.md` for the five-appendix precedent. Phase 6 drops the cornerstone NO-category-conditional-branching appendix (not applicable to Phase 6 routes) and runs four appendices.

8. **Git history**: `git log --oneline` to find the phase's commits.

9. **Git diff**: `git diff [phase-start-commit]..HEAD -- .frameworks/brand/routes/synthesise-system/ .frameworks/brand/routes/check/ .frameworks/brand/routes/foundation-impact/ .context/praxis/specs/brand-creation-framework/tasks/bcf-6-1/ tasks/bcf-6-2/ tasks/bcf-6-3/` to see the phase's content as it landed.

10. **Lessons**: `.context/praxis/lessons/index.yaml` for summaries. Read detail files for the lessons prescribed across Phase 6: `cross-source-schema-parity` (now in its seventh-and-eighth brand-spec applications) and `conversational-skill-validation-discipline` (prescribed for bcf-6-1) and `conversational-vs-autonomous` (prescribed for bcf-6-2).

11. **Config**: `.context/praxis/config/commands.json`.

12. **The deliverables** (read end-to-end):
    - `.frameworks/brand/routes/synthesise-system/SKILL.md` (bcf-6-1)
    - `.frameworks/brand/routes/check/SKILL.md` (bcf-6-2)
    - `.frameworks/brand/routes/foundation-impact/SKILL.md` (bcf-6-3)

13. **The Phase 5 SKILLs** (predecessor references for cross-source parity):
    - `.frameworks/brand/routes/brand-framework/SKILL.md` (bcf-5-2 — runner; the producer of provenance-citations consumed by bcf-6-1 and bcf-6-3)
    - `.frameworks/brand/routes/category-retrospective/SKILL.md` (bcf-5-3 — retrospective; the producer of category-synthesis five-section schema consumed by bcf-6-1)
    - `.frameworks/brand/routes/brand/SKILL.md` (bcf-5-1 — orchestrator; the source of the user-initiated-only anti-clause mirrored by bcf-6-2 and bcf-6-3)

14. **The canonical pattern sources**:
    - `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` (canonical synthesis route — bcf-6-1's reference)
    - `.context/praxis/templates/generator/skill-implementation.md` (parent template — bcf-6-2 and bcf-6-3's reference for non-phase-gated routes)

15. **The spec**: `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (the three new routes); Data Models / Bundle outputs (the canonical schema source for synthesise-system's voice.yaml + rules.json + tokens.json); Architecture Overview ("Dual-format synthesis" paragraph; "Provenance discipline" paragraph; lightweight ad-hoc route shape); Acceptance Criteria (AC2, AC3, AC6, AC7, AC8, AC11).

16. **The plan**: `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 6's section names each task's gotchas. Use `rg -n -B0 -A30 '^### Phase 6'` for the Phase 6 section.

## Analysis Dimensions

- **Per-SKILL structural correctness** across the three deliverables: frontmatter shape (bcf-6-1 includes `[target=wp]` optional slot; bcf-6-3 uses `model: opus` not sonnet); Philosophy section; Context Loading with ordered loads; Pre-init Refusal (bcf-6-1 has three branches; bcf-6-2 has two; bcf-6-3 has two); Phase-Gated Synthesis Flow (only bcf-6-1; the other two are NOT phase-gated); Element Contract (Five for bcf-6-1, Three for bcf-6-2, Four for bcf-6-3); Boundaries; What-Route-NOT-Do.

- **Cross-source schema parity (load-bearing)** across two parity surfaces. See Appendix B sweep below.

- **User-initiated-only discipline (load-bearing for bcf-6-2 and bcf-6-3)**. See Appendix C sweep below.

- **No-phase-gates discipline for ad-hoc routes**. bcf-6-2 and bcf-6-3 must NOT carry any `### Phase` H3 sub-sections (bcf-6-3 has `### Phase 1 — Load` / `### Phase 2 — Compare` / `### Phase 3 — Write Report` H3s under its `## Analysis Flow` H2, but with NO "Wait for user to explicitly approve moving forward" gate sentences). The verbatim grep for the gate sentence MUST return ZERO hits in both SKILLs. Any hit is a Critical finding.

- **Pattern-source mirroring (Phase P)**: bcf-6-1 mirrors discovery's synthesise-foundation H2/H3 spine with variance only at the documented brand-extension surfaces (multi-file bundle vs single foundation.md; three-branch refusal vs two-branch; Five-Element Contract vs Four-Element; external-standard alignments; optional theme.json). bcf-6-2 and bcf-6-3 have no perfect sibling pattern source; they combine multiple analogues. Unjustified divergence from the prescribed structures is a finding.

- **Lesson application**: the three prescribed lessons across Phase 6 are `cross-source-schema-parity` (bcf-6-1 and bcf-6-3; seventh-and-eighth brand-spec applications), `conversational-skill-validation-discipline` (bcf-6-1), and `conversational-vs-autonomous` (bcf-6-2). Assess whether each lesson is visibly applied in the deliverables, not just claimed in handoffs.

- **AC advance**: AC2 (slash-command dispatch) → 5/8 → **8/8** (all eight brand routes shipped); AC3 (pre-init refusal) → similar advance; AC6 (synthesise-system bundle completeness) → MET via bcf-6-1 Element 1 nine-file enumeration; AC7 (check three-outcome shape) → MET via bcf-6-2 Element 2 + Element 3; AC8 (foundation-impact three-verdict shape) → MET via bcf-6-3 Element 2; AC11 (lazy context loading) → MET at route-level across all three Phase 6 SKILLs.

- **AVL advance candidates**: A6 (foundation-impact scoped-to-cited-sections granularity) — structurally realised via bcf-6-3 Element 1; A7 (check single-shot conversational with optional note artefact) — structurally realised via bcf-6-2 Conversational Evaluation Flow + Element 3; A9 (markdown sources + HTML synthesis bundle dual-format pattern) — structurally realised via bcf-6-1 Element 1 + Element 3. All three advance to Pending → Pending (structurally realised); Confirmed verdicts deferred to Phase 7 behavioural validation.

- **Prose-over-lists style**: each SKILL adheres to the prose-over-lists convention.

## Task Design Assessment

Compare each implementation task's task-creation-result against execution outcomes:

1. **Prompt effectiveness**: Did each generator produce what the task-creation reasoning intended? Was each static `context-references.md` + `canonical-sources.md` (for bcf-6-1 and bcf-6-3) load-bearing?
2. **Prompt issues**: Generator struggles traceable to ambiguous, missing, or conflicting instructions?
3. **Template catalogue usage**: Was `session-skill.md` the right template for bcf-6-1 (the multi-file bundle synthesis is phase-gated; canonical sibling synthesise-foundation also uses session-skill shape)? Was `skill-implementation.md` (parent) the right choice for bcf-6-2 (lightweight no-phase-gates ad-hoc) and bcf-6-3 (light three-phase non-gated analysis)? Was `prompt-markdown-only.md` the right evaluator variant across all three?
4. **Validations accuracy**: All three tasks have `validations: []`. Was that correct?
5. **The three-task structure**: bcf-6-1 (synthesise-system) is a workshop-grade synthesis; bcf-6-2 (check) is a lightweight ad-hoc; bcf-6-3 (foundation-impact) is a light analytical route. The three together close the brand framework's route surface. Assess whether the differentiation of shape across the three (phase-gated synthesis vs no-phase-gates conversation vs light three-phase analysis) is appropriate — each route's shape matches its workload.

## Appendices (Phase 6-Specific Analyses)

After Section 3 and before the final Recommendation, layer the following four appendices under a single `## Phase 6-Specific Analyses` header.

### Appendix A — Per-SKILL Structural Conformance

For each of the three SKILLs, run:

```
cd /data/projects/wp-component-editor/ && wc -l .frameworks/brand/routes/synthesise-system/SKILL.md .frameworks/brand/routes/check/SKILL.md .frameworks/brand/routes/foundation-impact/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/brand/routes/check/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/brand/routes/foundation-impact/SKILL.md
```

Per SKILL, confirm:

**bcf-6-1 synthesise-system** (expected 280-380 lines):
- Frontmatter shape includes `argument-hint: <subject-id> [target=wp]` (the optional target slot is the load-bearing brand-extension)
- Required H2 spine: 7 sections (Philosophy / Context Loading / Pre-init/Insufficient-Syntheses Refusal / Phase-Gated Synthesis Flow / The Five-Element Contract / Boundaries / What This Route Does NOT Do)
- Three H3 phase sub-sections under Phase-Gated Synthesis Flow: Phase 1 Load / Phase 2 Draft Bundle Proposal / Phase 3 Human Acceptance and Write — each ending with the canonical "Wait for user to explicitly approve moving forward" gate sentence (verbatim grep must return ≥ 3 hits in synthesise-system SKILL)
- Five H3 element sub-sections under The Five-Element Contract: Element 1 Bundle Schema / Element 2 Regeneration Preservation / Element 3 Provenance Discipline / Element 4 Commit Discipline / Element 5 Transform-Not-Author
- Pre-init Refusal three-branch shape (Branch 1 foundation absent + Branch 2 brand tree absent + Branch 3 insufficient syntheses; Branch 1 precedence)

**bcf-6-2 check** (expected 150-220 lines):
- Frontmatter shape includes `argument-hint: <subject-id> <idea>` (both slots required)
- Required H2 spine: 7 sections (Philosophy / Context Loading / Pre-init Refusal / Conversational Evaluation Flow / The Three-Element Contract / Boundaries / What This Route Does NOT Do)
- **NO `### Phase` H3 sub-sections anywhere in the SKILL** (the route is not phase-gated)
- **Verbatim grep for "Wait for user to explicitly approve moving forward" returns ZERO hits** (the lightweight no-phase-gates discipline is broken if any hit appears)
- Three H3 element sub-sections under The Three-Element Contract: Element 1 Relevant-Framework Identification / Element 2 Three-Outcome Assessment Shape / Element 3 Optional Note Artefact and Commit Discipline
- Pre-init Refusal two-branch shape (Branch 1 foundation absent + Branch 2 brand tree absent; Branch 1 precedence)

**bcf-6-3 foundation-impact** (expected 200-280 lines):
- Frontmatter shape includes `argument-hint: <subject-id>` AND `model: opus` (NOT sonnet — the comparison logic + verdict reasoning is opus-grade)
- Required H2 spine: 7 sections (Philosophy / Context Loading / Pre-init Refusal / Analysis Flow / The Four-Element Contract / Boundaries / What This Route Does NOT Do)
- Three H3 phase sub-sections under Analysis Flow: Phase 1 Load / Phase 2 Compare / Phase 3 Write Report — but **NO "Wait for user to explicitly approve moving forward" gate sentences** between phases (verbatim grep returns ZERO hits)
- Four H3 element sub-sections under The Four-Element Contract: Element 1 Cited-Section Comparison Logic / Element 2 Three-Verdict Per-Artefact Shape / Element 3 Analysis Report Format / Element 4 Commit Discipline
- Pre-init Refusal two-branch shape (Branch 1 foundation absent + Branch 2 brand tree absent; Branch 1 precedence)

Missing/reordered sections, missing H3s, wrong branch counts are findings. Critical for missing the load-bearing Element 5 Transform-Not-Author (bcf-6-1) or wrong frontmatter shape on `[target=wp]` slot (bcf-6-1) or `model: opus` (bcf-6-3) or any phase-gate sentence in bcf-6-2/bcf-6-3.

### Appendix B — Cross-Source Schema Parity (load-bearing)

Two parity surfaces, each audited independently.

**B1 — bcf-6-1 synthesise-system Element 1 ↔ spec.md Data Models / Bundle outputs:**

```
cd /data/projects/wp-component-editor/ && rg -n 'persona|voice-chart|spectra|tone-by-context|terminology-bank|do-dont-pairs' .context/praxis/specs/brand-creation-framework/spec.md
cd /data/projects/wp-component-editor/ && rg -n 'persona|voice-chart|spectra|tone-by-context|terminology-bank|do-dont-pairs' .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'tokens.json|voice.yaml|rules.json|llms.txt|llms-full.txt|index.html|index.md|prompts/|theme.json' .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "DTCG v1" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "Zeroheight" .frameworks/brand/routes/synthesise-system/SKILL.md
```

Confirm:
- The six voice.yaml top-level fields (`persona`, `voice-chart`, `spectra`, `tone-by-context`, `terminology-bank`, `do-dont-pairs`) appear in both spec.md Data Models and synthesise-system Element 1 with byte-for-byte field-name agreement.
- The nine required bundle files (index.html, index.md, tokens.json, voice.yaml, rules.json, prompts/system-prompt.md + prompts/{content-type}.md, llms.txt, llms-full.txt) all appear in Element 1. Plus the optional theme.json behind target=wp flag.
- `DTCG v1` is named verbatim in Element 1 (the tokens.json external-standard alignment).
- `Zeroheight` is named verbatim in Element 1 (the rules.json do/don't/caution pattern).

Drift on voice.yaml fields is a High finding. Missing one of the nine bundle files is a Critical finding. Missing the DTCG v1 or Zeroheight identifier is a High finding (the external-standard alignment must be named so the bundle is testable).

Cross-source parity with bcf-5-2 runner (the producer of provenance-citations consumed by synthesise-system's Element 3 Provenance Discipline):

```
cd /data/projects/wp-component-editor/ && rg -n 'provenance-citations|logic-treatment-tags' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'provenance-citations|logic-treatment-tags' .frameworks/brand/routes/synthesise-system/SKILL.md
```

Both `provenance-citations` and `logic-treatment-tags` must appear in the synthesise-system SKILL — Element 3 (Provenance Discipline) cites the runner's emitted schema as the substrate for bundle back-citations. Missing either is a Medium finding (the SKILL should reference the schemas it consumes explicitly).

**B2 — bcf-6-3 foundation-impact Element 1 ↔ bcf-5-2 runner Element 3** (load-bearing — producer-consumer contract):

```
cd /data/projects/wp-component-editor/ && rg -n 'provenance-citations' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'provenance-citations' .frameworks/brand/routes/foundation-impact/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'foundation-section' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'foundation-section' .frameworks/brand/routes/foundation-impact/SKILL.md
```

Both `provenance-citations` (field name) and `foundation-section` (entry field name) must appear in both the runner SKILL (the producer) and the foundation-impact SKILL (the consumer). Underscored-variant check:

```
cd /data/projects/wp-component-editor/ && rg -n 'provenance_citations|foundation_section' .frameworks/brand/routes/foundation-impact/SKILL.md
```

Expect 0 hits. Any underscored variant in foundation-impact's SKILL is a Critical finding — the consumer fails YAML parsing at runtime if the field name doesn't match the producer's emission.

Cross-deliverable consistency: the foundation-impact SKILL should also reference the eight canonical foundation H2 section titles (Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance) as the lookup targets the `foundation-section` field points at:

```
cd /data/projects/wp-component-editor/ && rg -F "Brand purpose" .frameworks/brand/routes/foundation-impact/SKILL.md
```

At least one hit (in Element 1 or canonical-sources reference) confirms the SKILL grounds the abstract schema with concrete foundation section titles. Missing is a Medium finding.

### Appendix C — User-Initiated-Only Discipline Verification (for bcf-6-2 and bcf-6-3)

Both ad-hoc routes must mirror the brand orchestrator's user-initiated-only anti-clause.

```
cd /data/projects/wp-component-editor/ && rg -n 'check|foundation-impact' .frameworks/brand/routes/brand/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'user-initiated|user initiated|orchestrator does not surface' .frameworks/brand/routes/check/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'user-initiated|user initiated|orchestrator does not surface' .frameworks/brand/routes/foundation-impact/SKILL.md
```

The orchestrator SKILL must carry the anti-clause naming both `check` and `foundation-impact`. Each Phase 6 ad-hoc route's SKILL must contain at least one user-initiated-only naming in its Philosophy section.

**No-phase-gates verbatim grep (load-bearing for ad-hoc routes):**

```
cd /data/projects/wp-component-editor/ && rg -n 'Wait for user to explicitly approve moving forward' .frameworks/brand/routes/check/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Wait for user to explicitly approve moving forward' .frameworks/brand/routes/foundation-impact/SKILL.md
```

Both MUST return ZERO hits. Any hit is a Critical finding — the lightweight no-phase-gates discipline is broken; the route imports workshop-route ceremony unwarrantedly.

By contrast, the synthesise-system SKILL is phase-gated and MUST carry the gate sentence:

```
cd /data/projects/wp-component-editor/ && rg -n 'Wait for user to explicitly approve moving forward' .frameworks/brand/routes/synthesise-system/SKILL.md
```

Expect ≥ 3 hits (one per phase). Missing any is a Critical finding for synthesise-system (the gate-based regeneration-preservation discipline is broken).

**Pre-init Refusal shape parity (bcf-6-2 ↔ bcf-6-3 ↔ bcf-5-1):**

```
cd /data/projects/wp-component-editor/ && rg -n 'Branch 1|Branch 2|foundation absent|brand tree absent' .frameworks/brand/routes/check/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Branch 1|Branch 2|foundation absent|brand tree absent' .frameworks/brand/routes/foundation-impact/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Branch 1|Branch 2|foundation absent|brand tree absent' .frameworks/brand/routes/brand/SKILL.md
```

All three SKILLs should carry the same two-branch shape (Branch 1 foundation absent + Branch 2 brand tree absent; Branch 1 precedence). Drift between the three is a Medium finding (the framings should be parallel; differences are acceptable only where the route-specific content requires it).

### Appendix D — Acceptance Criteria Closure + AVL Advance Candidates

**AC advances** to document in the review report:

| AC | Phase 5 status | Phase 6 status | Evidence |
|---|---|---|---|
| AC2 — slash-command dispatch (8 routes) | 5/8 | **8/8** | All eight brand routes shipped after Phase 6 (init + brand + brand-framework + category-retrospective + review-questions + synthesise-system + check + foundation-impact) |
| AC3 — pre-init refusal | 5/8 routes | **8/8 routes** | Each new route SKILL carries Pre-init Refusal section |
| AC6 — synthesise-system bundle completeness | not applicable | **MET via bcf-6-1 Element 1** | Nine-file bundle enumeration + optional theme.json |
| AC7 — check three-outcome shape with optional note artefact | not applicable | **MET via bcf-6-2 Element 2 + Element 3** | Three-outcome shape + optional artefact + commit-when-produced |
| AC8 — foundation-impact three-verdict shape | not applicable | **MET via bcf-6-3 Element 2** | Three-verdict shape (accept-as-is / light-edit / full-workshop-rerun) with concrete-delta-naming discipline |
| AC11 — lazy context loading | MET (Phase 5) | **MAINTAINED** | All three Phase 6 SKILLs declare bounded read scopes |
| AC10, AC12, AC13 | remain pending | remain pending | Phase 7 / Phase 999 surfaces |
| AC1, AC4, AC5 | MET (Phase 5) | maintained | unchanged |

**AVL advance candidates** to flag in the review report:

- **A6** — `foundation-impact`'s "scoped to cited sections" granularity is cleanly implementable. **Structurally realised** via bcf-6-3 Element 1's cited-section comparison logic (git-history retrieval + classification rubric + cross-source schema parity with bcf-5-2 producer). Advance from "Pending" to "Pending (structurally realised)". Confirmed verdict deferred to Phase 7 Scenario 2 (foundation-impact run against wp-component-editor populated subject).

- **A7** — `check` route as single-shot conversational with optional note artefact is the right shape. **Structurally realised** via bcf-6-2 Conversational Evaluation Flow (three sub-sections; no phase gates) + Element 3 (optional artefact + commit-when-produced). Advance from "Pending" to "Pending (structurally realised)". Confirmed verdict deferred to Phase 7 Scenario 2.

- **A9** — Markdown sources + HTML synthesis bundle dual-format pattern serves both human and AI consumption. **Structurally realised** via bcf-6-1 Element 1 (nine-file bundle spanning human-rich HTML + AI-consumable markdown + structured-data formats + per-content-type prompts + AI-crawler index). Advance from "Pending" to "Pending (structurally realised)". Confirmed verdict deferred to Phase 7 Scenario 3 (synthesis output).

## Lesson Recommendations Guidance (for Section 2)

The lessons prescribed across Phase 6:

- **cross-source-schema-parity** (weight 5) — applied in bcf-6-1 (Element 1 ↔ spec.md Data Models + Element 3 ↔ bcf-5-2 runner; seventh brand-spec application) and bcf-6-3 (Element 1 ↔ bcf-5-2 runner; eighth brand-spec application; the producer-consumer contract pattern). With eight brand-spec applications spanning init-template parity + question-corpus parity + runner session-artefact schema + retrospective bi-directional pinning + bundle schema parity + producer-consumer contract, the lesson's Validation paragraph warrants a producer-consumer pattern annotation — naming bcf-5-2 + bcf-6-3 as the canonical producer-consumer pair (the producer emits the schema; the consumer reads it; cross-source parity at authoring time prevents runtime parsing failures).

- **conversational-skill-validation-discipline** (weight 3) — prescribed for bcf-6-1. Second application after bcf-5-2's first. Assess whether bcf-6-1's prose detailedness enables Phase 7 behavioural validation via verbatim recording. Note as "second application — still at structural-realisation level; Phase 7 will provide the load-bearing behavioural test for both bcf-5-2 and bcf-6-1's discipline applications".

- **conversational-vs-autonomous** (weight 4) — prescribed for bcf-6-2. Reinforced from prior applications; no new findings expected.

## Template Catalogue Recommendations Guidance (for Section 3)

Template patterns at Phase 6 close:

- `session-skill.md` had one application in Phase 6 (bcf-6-1 synthesise-system). The session-skill pattern continues to hold cleanly across the brand spec (now four applications: bcf-5-2 runner, bcf-5-3 retrospective, bcf-5-4 review-questions, bcf-6-1 synthesise-system). Pattern stability is high.

- `skill-implementation.md` (parent template) for non-phase-gated routes had two applications in Phase 6 (bcf-6-2 check, bcf-6-3 foundation-impact) — making FOUR total brand-spec applications (bcf-5-1 orchestrator + bcf-6-2 check + bcf-6-3 foundation-impact + discovery's discovery orchestrator). The four-instance precedent is enough to codify in `composition-diagram.md`'s session-skill section's selection guidance: "Pick `skill-implementation.md` directly when the SKILL is suggestion-driven, ad-hoc, or operation-scoped without phase gates between operations. Brand framework precedents: bcf-5-1 (orchestrator — single-response suggestion-driven), bcf-6-2 (check — lightweight no-phase-gates ad-hoc), bcf-6-3 (foundation-impact — light three-phase non-gated analysis)."

- `prompt-markdown-only.md` evaluator variant held cleanly across all three Phase 6 evaluators. The per-task structural sub-checks scaled cleanly (seven-eight per task).

- `cross-source-schema-parity-briefing.md` static-context pattern had two applications in Phase 6 (bcf-6-1's `canonical-sources.md` + bcf-6-3's `canonical-sources.md`). The producer-consumer variant (bcf-6-3 reads bcf-5-2 verbatim — single canonical source, consumer-side schema pinning) is worth flagging as a sub-variant alongside Phase 5's bi-directional / multi-source variant.

## Recommendation

Conclude with one of: **APPROVE**, **REQUEST_CHANGES** (with specific findings cited), or **BLOCK** (with the BLOCK-trigger condition cited).

BLOCK triggers (per the manifest):

1. bcf-6-1 synthesise-system Element 1 bundle file enumeration is incomplete (missing one or more of the nine required files OR theme.json is enabled unconditionally without target=wp flag dependency)
2. bcf-6-1 voice.yaml/rules.json/tokens.json schema drift from spec.md Data Models
3. bcf-6-1 Element 5 Transform-Not-Author absent or folded into Element 1
4. bcf-6-2 check route is phase-gated (any `### Phase` H3 or "Wait for user to explicitly approve moving forward" gate sentence)
5. bcf-6-2 Element 2 produces a fourth outcome OR Misaligned recovery path is in a footnote
6. bcf-6-3 foundation-impact Element 1 cited-section comparison consumes a different schema than bcf-5-2 emits (cross-source schema parity broken)
7. bcf-6-3 Element 2 produces a fourth verdict OR assigns a verdict to uncitable artefacts

Any BLOCK trigger fires → BLOCK verdict. Findings without BLOCK triggers → REQUEST_CHANGES or APPROVE per severity.

## What You Do NOT Do

You do not modify the deliverables. You do not write the review-fix. You produce the structured review report; the human-decision step takes it from there.

You do not run `git commit`.
