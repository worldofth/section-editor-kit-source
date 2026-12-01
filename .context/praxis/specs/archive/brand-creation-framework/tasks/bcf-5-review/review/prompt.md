# Review Prompt — bcf-5-review: Phase 5 review — workshop machinery

You are conducting a phase review of Phase 5 of the brand-creation-framework spec. Phase 5 contains four implementation tasks: `bcf-5-1` (brand state-aware orchestrator), `bcf-5-2` (shared per-framework runner — cornerstone task anchored on discovery v1→v2 collapse lesson), `bcf-5-3` (category-retrospective), `bcf-5-4` (review-questions). After Phase 5 closes, the workshop machinery surface is complete: `/brand` orchestrator suggests → `/brand brand-framework` runs a workshop → `/brand category-retrospective` aggregates per-category → `/brand review-questions` mutates corpus deliberately. Phase 6 then authors the synthesis + ad-hoc routes (`synthesise-system` + `check` + `foundation-impact`).

This prompt adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine of the review report is non-negotiable — preserve it verbatim. Phase 5-specific verifications layer as **FIVE appendices after Section 3** (one more than bcf-1/2/3/4-review's four-appendix shape — the cornerstone NO-category-branching audit is structurally too important to bundle).

## TL;DR — Three Load-Bearing Verifications

This review is long. The three load-bearing verifications you must execute, in priority order, are:

1. **NO-category-conditional-branching audit against bcf-5-2 SKILL body** (Appendix C — the cornerstone discipline). Three `rg` commands MUST each return 0 matches:

   ```
   rg "if category" .frameworks/brand/routes/brand-framework/SKILL.md
   rg "category ==" .frameworks/brand/routes/brand-framework/SKILL.md
   rg "switch.*category" .frameworks/brand/routes/brand-framework/SKILL.md
   ```

   This is the discovery v1→v2 collapse lesson's first brand-spec runtime-asserted enforcement. ANY hit on ANY of the three patterns is a Critical finding and produces BLOCK at the human-decision step. The runner's category awareness comes from runtime read of the dispatched framework's definition Facilitator notes — facilitation variance lives in the framework definition files, NOT in the runner body.

2. **Cross-source schema parity audit across three parity surfaces** (Appendix B). The lesson-load-bearing audit, in its fifth-through-seventh brand-spec applications:
   - **B1 — bcf-5-2 Element 3 ↔ bcf-1-3 File 2**: six YAML appendix keys byte-for-byte (questions-deployed, lenses-touched, logic-treatment-tags, provenance-citations, session-retrospective-notes, re-entry-markers). Drift here means every downstream consumer (`category-retrospective`, `foundation-impact`, `synthesise-system`) reads a divergent shape. Drift is a Critical finding.
   - **B2 — bcf-5-3 Element 3 ↔ bcf-1-3 File 3**: five synthesis H2 sections byte-for-byte (Tensions held / Cross-framework patterns / Weight-promotion candidates / Emerging questions / Session citations). Collapse to discovery's three-section synthesis is a Critical finding.
   - **B3 — bcf-5-4 Element 3 ↔ bcf-1-3 File 5/6/7**: mutation schemas + provenance marker substring `deliberate corpus work by user via review-questions` verbatim across seven mutation history-entry shapes. Drift is a High finding.

3. **Brand-extension discipline verification per SKILL** (Appendix D). Each SKILL has documented brand-extensions; the review confirms each landed:
   - bcf-5-1: multi-directory content-surface excerpt (across sessions + syntheses + check + foundation-impact); two-branch pre-init refusal (foundation absent + brand tree absent; Branch 1 precedence); check + foundation-impact as user-initiated-only routes (NOT in lazy-walk priority).
   - bcf-5-2: Logic-Treatment Option A tagging at Phase 3 close (Future-direction H2 names Option C as v2 upgrade); provenance-citations capture from foundation.md H2 section names; visual-artefact authoring permission for Visual + System categories.
   - bcf-5-3: Signal Aggregation extended with Logic-Treatment tag inventory + provenance-citation coverage; Category Synthesis Format extended to five sections (vs discovery's three); three-category Per-Category Facilitator Notes (verbal / visual / system).
   - bcf-5-4: NO subject scope (argument-shape contamination + subject-path positive-scope reference are both Critical); single-branch Pre-init Refusal (foundation refusal does not apply); provenance marker substring distinct from retrospective's.

The five appendices (Per-SKILL Structural Conformance / Cross-Source Schema Parity / NO-Category-Conditional-Branching / Brand-Extension Discipline / AC Closure + AVL) layer onto the three-section spine. The spine stays the contract; the appendices are the phase-specific operationalisation.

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

**At-a-glance summary of the 16 reads** (full detail below):

- **Pipeline state** (4 reads): task index → progress sessions → task-creation handoffs (×4) → generator + evaluator handoffs across iterations (×4)
- **Process telemetry** (2 reads): process reflections (×4 tasks) → previous review check (re-review detection)
- **Phase precedent** (1 read): Phase 4 review for the four-appendix shape precedent
- **Git state** (2 reads): `git log --oneline` → `git diff [phase-start-commit]..HEAD --` scoped to Phase 5 paths
- **Lessons + config** (2 reads): lessons index + three prescribed lessons' detail files → commands.json
- **Deliverables** (1 read): all four Phase 5 SKILL files end-to-end
- **Predecessor schema anchors** (1 read): bcf-1-3 init SKILL focusing on Files 1, 2, 3, 5, 6, 7 (load-bearing for Appendix B)
- **Canonical pattern sources** (1 read): four discovery sibling SKILLs (orchestrator, runner, retrospective, review-questions)
- **Spec + plan** (2 reads): brand-creation-framework spec.md + project-plan.md Phase 5 section (token-count hint: use rg-scoped reads)

Load context in this order:

1. **Task index**: `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Phase 5 contains five tasks: the four implementation tasks (bcf-5-1, bcf-5-2, bcf-5-3, bcf-5-4) and this review task. Note each implementation task's status, complexity, deviations, and `lessons` field.

2. **Progress sessions**: `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Filter for sessions whose `task_id` is bcf-5-1 / bcf-5-2 / bcf-5-3 / bcf-5-4. Read every matching session `.md` to understand decisions, deviations, retries, reflections.

3. **Task-creation handoffs**: For each implementation task, read `tasks/{task-id}/handoffs/task-creation-result.md`. These capture the task author's intent.

4. **Generator and evaluator handoffs**: For each implementation task, read every `generator-result-*.md` and `evaluator-result-*.md` (across iterations). Focus on the final passing iteration for the actual implementation; read prior iterations for friction patterns.

5. **Process reflections**: Read `process-reflection-generator.md` and `process-reflection-evaluator.md` from each task's `handoffs/` directory.

6. **Previous review check**: Glob `reviews/phase-5-review.md` and `phase-5-re-review.md`. If a previous report exists, this is a re-review.

7. **Phase 4 review reference**: Read `reviews/phase-4-review.md` for the four-appendix shape precedent (which itself was the precedent from bcf-1/2/3-review).

8. **Git history**: `git log --oneline` to find the phase's commits. Identify phase start and end.

9. **Git diff**: `git diff [phase-start-commit]..HEAD -- .frameworks/brand/routes/ .context/praxis/specs/brand-creation-framework/tasks/bcf-5-1/ tasks/bcf-5-2/ tasks/bcf-5-3/ tasks/bcf-5-4/` to see the phase's content as it landed.

10. **Lessons**: `.context/praxis/lessons/index.yaml` for summaries. Read detail files for the three lessons prescribed across Phase 5: `conversational-vs-autonomous`, `conversational-skill-validation-discipline`, `cross-source-schema-parity`. The latter now has six brand-spec applications (bcf-1-3 + bcf-2-2 + bcf-3-2 + bcf-4-2 + bcf-5-2 + bcf-5-3); assess whether the Validation paragraph warrants an update naming the six-axis brand-spec pattern.

11. **Config**: `.context/praxis/config/commands.json`.

12. **The deliverables** (read end-to-end):
    - `.frameworks/brand/routes/brand/SKILL.md` (bcf-5-1)
    - `.frameworks/brand/routes/brand-framework/SKILL.md` (bcf-5-2 — cornerstone task)
    - `.frameworks/brand/routes/category-retrospective/SKILL.md` (bcf-5-3)
    - `.frameworks/brand/routes/review-questions/SKILL.md` (bcf-5-4)

13. **The bcf-1-3 init SKILL** (load-bearing predecessor reference for Appendix B): `.frameworks/brand/routes/init/SKILL.md`. Focus on File 1 (framework registry — bcf-5-1's Context Loading step 4 reads this), File 2 (session template — bcf-5-2's Element 3 mirrors this byte-for-byte; bcf-5-3's Element 1 reads from sessions written in this shape), File 3 (category-synthesis template — bcf-5-3's Element 3 mirrors this), File 5/6/7 (mutation schemas — bcf-5-4's Element 3 mutates these surfaces).

14. **The v1 references** (canonical pattern sources for Phase P parity):
    - `.frameworks/discovery/routes/discovery/SKILL.md` (canonical orchestrator — bcf-5-1's reference)
    - `.frameworks/discovery/routes/discovery-framework/SKILL.md` (canonical runner — bcf-5-2's reference)
    - `.frameworks/discovery/routes/category-retrospective/SKILL.md` (canonical retrospective — bcf-5-3's reference)
    - `.frameworks/discovery/routes/review-questions/SKILL.md` (canonical review-questions — bcf-5-4's reference)

15. **The spec**: `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (4 of the 8); Data Models / Session artefact + Category synthesis; Architecture Overview (NO-category-branching discipline; lazy context loading); Acceptance Criteria (AC1, AC2 — 5/8 advance, AC3, AC4, AC5, AC11). Token-count hint: use `rg`-scoped reads.

16. **The plan**: `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 5's section names each task's gotchas. Token-count hint: use `rg -n -B0 -A30 '^### Phase 5'` for the Phase 5 section.

## Analysis Dimensions

- **Per-SKILL structural correctness** across the four deliverables: frontmatter shape; Philosophy section; Context Loading with ordered loads; Pre-init Refusal (single branch for bcf-5-4; two branches for the other three); Phase-Gated Flow (bcf-5-1 has none — orchestrator is suggestion-driven; bcf-5-2/3 have three phases; bcf-5-4 has three operations × four phases); Element Contract (Three-Element for bcf-5-1/4; Four-Element for bcf-5-2/3); Boundaries; What-Route-NOT-Do.

- **Cross-source schema parity (load-bearing)** across three parity surfaces. See Appendix B sweep below.

- **NO-category-conditional-branching audit (load-bearing — cornerstone)** against bcf-5-2 SKILL body. See Appendix C sweep below. Any hit is Critical.

- **Brand-extension discipline verification** per SKILL. See Appendix D sweep below.

- **Pattern-source mirroring (Phase P)**: each SKILL mirrors its canonical discovery sibling's H2/H3 spine with variance only at the documented brand-extension surfaces. Unjustified divergence is a finding.

- **Lesson application**: the three prescribed lessons (`conversational-vs-autonomous`, `conversational-skill-validation-discipline`, `cross-source-schema-parity`) must be visibly applied in the deliverables, not just claimed in handoffs. The conversational-skill-validation-discipline lesson (weight 3, prescribed only for bcf-5-2) had its first application in bcf-5-2 — assess whether the SKILL's prose detailedness (the Phase 2 visual-artefact authoring permission description; the Phase 3 Logic-Treatment tagging prompt verbatim; Element 3's six-key YAML appendix schema) enables Phase 7 behavioural validation via verbatim recording.

- **AC advance**: AC1 (no category branching) → MET via Appendix C 0-hits result; AC2 (slash-command dispatch) → 5/8 routes (init + brand + brand-framework + category-retrospective + review-questions); AC3 (pre-init refusal) → MET for the 5 routes; AC4 (per-framework commit) → MET via bcf-5-2 Element 4; AC5 (Logic-Treatment tagging in every workshop artefact) → MET via bcf-5-2 Phase 3 tagging prompt; AC11 (lazy context loading) → MET via bcf-5-1 + bcf-5-2 bounded read scopes. AC6 / AC7 / AC8 / AC10 / AC12 / AC13 remain Phase 6 / Phase 7 surfaces.

- **AVL advance candidates**: A2 (one shared per-framework runner with no category branching) — structurally realised via bcf-5-2 + Appendix C audit (Pending → Pending structurally realised; Confirmed verdict deferred to Phase 7 behavioural validation). A10 (lazy context loading at 24-framework scale) — structurally realised across all four Phase 5 SKILLs' bounded read scopes. A3 (Logic-vs-Treatment Option A sufficient for v1) — structurally realised via bcf-5-2 Phase 3 + Future-direction H2.

- **Assumption Validation Log alignment**: Phase 5's evidence supports A2 / A3 / A10 advance candidates. Phase 7's behavioural validation is the load-bearing confirmation surface; Phase 5 provides structural supporting evidence.

- **Prose-over-lists style**: each SKILL adheres to the prose-over-lists convention; lists are reserved for genuinely enumerable surfaces (Context Loading numbered steps, phase-gate enumeration, YAML appendix keys, mutation schema entries).

## Task Design Assessment

Compare each implementation task's task-creation-result against execution outcomes:

1. **Prompt effectiveness**: Did each generator produce what the task-creation reasoning intended? Was each static `context-references.md` + `canonical-sources.md` (for bcf-5-2/3) load-bearing?
2. **Prompt issues**: Generator struggles traceable to ambiguous, missing, or conflicting instructions?
3. **Template catalogue usage**: Was `skill-implementation.md` the right generator template for bcf-5-1 (the parent, NOT session-skill.md — because the orchestrator is suggestion-driven not phase-gated)? Was `session-skill.md` the right template for bcf-5-2/3/4? Was `prompt-markdown-only.md` the right evaluator variant across all four? Was the cross-source-schema-parity-briefing pattern's fifth-through-seventh applications clean?
4. **Validations accuracy**: All four tasks have `validations: []`. Was that correct?
5. **The four-task chain**: bcf-5-1 (orchestrator) → bcf-5-2 (runner) → bcf-5-3 (retrospective) → bcf-5-4 (review-questions) forms a dependency chain. Assess whether the chain held cleanly — particularly whether bcf-5-3's Element 1 + bcf-5-4's Element 3 align with bcf-5-2's Element 3 (the runner is the canonical source for the session-artefact schema at the runtime surface).

## Appendices (Phase 5-Specific Analyses)

After Section 3 and before the final Recommendation, layer the following five appendices under a single `## Phase 5-Specific Analyses` header.

### Appendix A — Per-SKILL Structural Conformance

For each of the four SKILLs, run:

```
cd /data/projects/wp-component-editor/ && wc -l .frameworks/brand/routes/{brand,brand-framework,category-retrospective,review-questions}/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/brand/routes/{brand,brand-framework,category-retrospective,review-questions}/SKILL.md
```

Per SKILL, confirm:

- File present + length in expected range (bcf-5-1: 200-300 lines; bcf-5-2: 250-400 lines; bcf-5-3: 300-450 lines; bcf-5-4: 400-500 lines)
- Frontmatter shape per the task's prompt Step 4 requirements
- Required H2 spine (bcf-5-1: 7 sections; bcf-5-2: 8 sections including the new `## Future direction`; bcf-5-3: 8 sections; bcf-5-4: 8 sections)
- Required H3 sub-sections (Element contracts; Phase contracts where applicable; Operation contracts for bcf-5-4)
- Pre-init Refusal branch count (bcf-5-1: 2; bcf-5-2: 2; bcf-5-3: 2; bcf-5-4: 1)

Missing/reordered sections, missing H3s, wrong branch counts are findings. Critical for missing the cornerstone discipline surfaces (e.g., bcf-5-2 missing Element 3 or `## Future direction`); High for structural drift elsewhere.

### Appendix B — Cross-Source Schema Parity (load-bearing)

Three parity surfaces, each audited independently. Batch the paired-grep audits where possible.

**B1 — bcf-5-2 Element 3 ↔ bcf-1-3 File 2** (six YAML appendix keys):

```
cd /data/projects/wp-component-editor/ && rg -n 'questions-deployed|lenses-touched|logic-treatment-tags|provenance-citations|session-retrospective-notes|re-entry-markers' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'questions-deployed|lenses-touched|logic-treatment-tags|provenance-citations|session-retrospective-notes|re-entry-markers' .frameworks/brand/routes/init/SKILL.md
```

Each of the six keys must appear in both files. Underscored-variant absence check:

```
cd /data/projects/wp-component-editor/ && rg -n 'questions_deployed|lenses_touched|logic_treatment_tags|provenance_citations|session_retrospective_notes|re_entry_markers' .frameworks/brand/routes/brand-framework/SKILL.md
```

Expect 0 hits. Any underscored variant is a Critical finding.

Pin sentence audit:

```
cd /data/projects/wp-component-editor/ && rg -n 'mirrors.*init.*File 2|any drift is a finding' .frameworks/brand/routes/brand-framework/SKILL.md
```

Expect at least one hit in Element 3. Missing pin sentence is a High finding.

**B2 — bcf-5-3 Element 3 ↔ bcf-1-3 File 3** (five synthesis H2 sections):

```
cd /data/projects/wp-component-editor/ && rg -n 'Tensions held|Cross-framework patterns|Weight-promotion candidates|Emerging questions|Session citations' .frameworks/brand/routes/category-retrospective/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Tensions held|Cross-framework patterns|Weight-promotion candidates|Emerging questions|Session citations' .frameworks/brand/routes/init/SKILL.md
```

All five section names must appear in Element 3 (and File 3). Three-section drift (only Tensions held / Cross-session patterns / Session citations — discovery's shape) is a Critical finding. Substituting `## Cross-session patterns` for `## Cross-framework patterns` is a High finding.

**B3 — bcf-5-4 Element 3 ↔ bcf-1-3 File 5/6/7** (mutation schemas + provenance marker):

```
cd /data/projects/wp-component-editor/ && rg -n 'framework_id|framework_category|coverage_lenses|## Purpose|## Expectation|## Deployment hints|## History|## Coverage map|## Facilitator notes' .frameworks/brand/routes/review-questions/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'deliberate corpus work by user via review-questions' .frameworks/brand/routes/review-questions/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'deliberate corpus work by user via review-questions' .frameworks/brand/routes/category-retrospective/SKILL.md
```

Element 3 must reference the questions-index keys + question-detail sections + framework-detail sections. The provenance marker substring must appear at least 7 times in review-questions (one per mutation history-entry shape). The substring must NOT appear in category-retrospective (contamination check). Drift is a High finding; absence of provenance marker substring or contamination is Critical.

**Cross-deliverable consistency check**: bcf-5-3's Element 1 enumerates the same six session-appendix keys as bcf-5-2's Element 3 enumerates as outputs. Confirm by paired-grep:

```
cd /data/projects/wp-component-editor/ && rg -n 'questions-deployed|lenses-touched|logic-treatment-tags|provenance-citations|session-retrospective-notes|re-entry-markers' .frameworks/brand/routes/category-retrospective/SKILL.md
```

All six keys must appear in bcf-5-3 Element 1. Drift between bcf-5-2 outputs and bcf-5-3 inputs is a Critical finding (the retrospective would aggregate over a non-existent shape).

### Appendix C — NO-Category-Conditional-Branching Audit (load-bearing — cornerstone)

Three rg commands against bcf-5-2 SKILL body:

```
cd /data/projects/wp-component-editor/ && rg -n 'if category' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'category ==' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'switch.*category' .frameworks/brand/routes/brand-framework/SKILL.md
```

All three MUST return 0 matches. ANY hit on ANY of the three patterns is a Critical finding. This is the cornerstone discipline anchored on the discovery v1→v2 collapse lesson — the first brand-spec runtime-asserted enforcement.

Additionally confirm:

- Phase 2 visual-artefact authoring permission is authored as runtime-read-from-framework-definition guidance (NOT hardcoded per-category branching). The framework definition's Facilitator notes describe per-framework embedding affordances; the runner reads them verbatim and surfaces them.
- `## Future direction` H2 section is present and names Option C (in-composition Logic-Treatment tagging) as the v2 upgrade target, gated on the `logic-treatment-prompt-style: in-composition` preference.

Missing `## Future direction` H2 → High finding. Phase 2 prose enumerating per-framework affordances inline (hardcoded category-aware variance) instead of pointing at the framework definition → High finding.

### Appendix D — Brand-Extension Discipline Verification

Per SKILL, confirm each documented brand-extension landed:

**D1 — bcf-5-1 orchestrator** (three extensions):

```
cd /data/projects/wp-component-editor/ && rg -n 'sessions/|syntheses/|check/|foundation-impact/' .frameworks/brand/routes/brand/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Branch 1|Branch 2|foundation absent|brand tree absent' .frameworks/brand/routes/brand/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'user-initiated|explicit user prompt' .frameworks/brand/routes/brand/SKILL.md
```

- Multi-directory content-surface excerpt: all four directories named in Context Loading step 10
- Two-branch Pre-init Refusal: both branches named; Branch 1 precedence explicit
- Check + foundation-impact as user-initiated-only: explicit prose stating they are NOT in the lazy-walk priority's six steps

Missing any extension → High finding.

**D2 — bcf-5-2 runner** (three extensions + Future-direction H2):

```
cd /data/projects/wp-component-editor/ && rg -n 'logic-treatment-tags|provenance-citations|visual-artefact|assets/working/' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## Future direction|Option C|in-composition' .frameworks/brand/routes/brand-framework/SKILL.md
```

- Logic-Treatment Option A tagging at Phase 3 close: prompt prose + YAML appendix key + Future-direction H2 naming Option C
- Provenance-citations capture: prompt prose + YAML appendix key + foundation-impact downstream consumer reference
- Visual-artefact authoring permission: Phase 2 prose naming Visual + System categories + framework-definition-Facilitator-notes source + assets/working/{session-id}/ path

Missing any extension → High finding. Logic-Treatment tagging absent → Critical.

**D3 — bcf-5-3 retrospective** (two extensions):

```
cd /data/projects/wp-component-editor/ && rg -n 'Logic-Treatment tag inventory|provenance-citation coverage' .frameworks/brand/routes/category-retrospective/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'verbal|visual|system' .frameworks/brand/routes/category-retrospective/SKILL.md
```

- Element 1 Signal Aggregation extended with Logic-Treatment tag inventory + provenance-citation coverage
- Per-Category Facilitator Notes for verbal/visual/system (NOT discovery's identity/positioning/audience/messaging)

Wrong-category-set (identity/positioning slipping in) → Critical.

**D4 — bcf-5-4 review-questions** (NO-subject-scope discipline):

```
cd /data/projects/wp-component-editor/ && rg -n 'argument-hint: <operation>' .frameworks/brand/routes/review-questions/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'subject-id' .frameworks/brand/routes/review-questions/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '\.context/brand/subjects' .frameworks/brand/routes/review-questions/SKILL.md
```

- Argument-hint shape MUST be `<operation> <framework-id> [question-id]` (3 positional args, no subject-id slot)
- subject-id references should appear ONLY in negative-scope assertions (Philosophy / Boundaries / What-Route-NOT-Do explaining the discipline) — not as positive-scope read or write targets
- `.context/brand/subjects/` references should appear ONLY in negative-scope assertions (the path is explicitly out of scope)

Argument-shape contamination → Critical. Positive-scope subject-path reference → Critical.

### Appendix E — Acceptance Criteria Closure + AVL Advance Candidates

**AC advances** to document in the review report:

| AC | Phase 4 status | Phase 5 status | Evidence |
|---|---|---|---|
| AC1 — no category branching in runner | N/A (pre-Phase-5) | **MET** | Appendix C 0-hits result; cornerstone discipline runtime-asserted |
| AC2 — slash-command dispatch (8 routes) | 1/8 (init) | **5/8** (init + brand + brand-framework + category-retrospective + review-questions) | 4 new route SKILL files at .frameworks/brand/routes/ |
| AC3 — pre-init refusal | 1/8 routes | **5/8 routes** | Each new route SKILL carries Pre-init Refusal section |
| AC4 — per-framework commit | N/A | **MET via bcf-5-2 Element 4** | Element 4 enumerates four commit-discipline steps |
| AC5 — Logic-Treatment tagging in every workshop artefact | N/A | **MET via bcf-5-2 Phase 3** | Phase 3 prompt + Element 3 logic-treatment-tags YAML key |
| AC11 — lazy context loading | PARTIAL | **MET** | bcf-5-1 + bcf-5-2 bounded read scopes declared in Boundaries |
| AC6, AC7, AC8, AC10, AC12, AC13 | remain pending | remain pending | Phase 6 / Phase 7 surfaces |

**AVL advance candidates** to flag in the review report:

- **A2** — One shared per-framework runner with no category branching. **Structurally realised** via bcf-5-2 + Appendix C audit (Pending → Pending structurally realised). Confirmed verdict deferred to Phase 7 Scenario 2 (a Visual workshop confirming the runner adapts via the framework definition's Facilitator notes).
- **A10** — Lazy context loading at 24-framework scale. **Structurally realised** across all four Phase 5 SKILLs' bounded read scopes. Confirmed verdict deferred to Phase 7.
- **A3** — Logic-vs-Treatment Option A is sufficient for v1. **Structurally realised** via bcf-5-2 Phase 3 + Future-direction H2 naming Option C as upgrade target. Confirmed verdict deferred to Phase 7 (the load-bearing behavioural test).

## Lesson Recommendations Guidance (for Section 2)

The three lessons prescribed across Phase 5:

- **conversational-vs-autonomous** (weight 4) — applied across all four SKILLs (single-voice main-thread; no sub-agents; phase gates where applicable). Established + reinforced; no new findings.
- **conversational-skill-validation-discipline** (weight 3) — prescribed only for bcf-5-2. First application. Assess whether bcf-5-2's prose detailedness enables Phase 7 behavioural validation via verbatim recording. Note as "first application — held at structural-realisation level; Phase 7 will provide the load-bearing behavioural test".
- **cross-source-schema-parity** (weight 5) — applied in bcf-5-2 (Element 3 ↔ bcf-1-3 File 2; fifth brand-spec application) and bcf-5-3 (Element 1 ↔ bcf-1-3 File 2 + bcf-5-2 Element 3; Element 3 ↔ bcf-1-3 File 3; Element 2 ↔ bcf-1-3 File 5/6/7; sixth brand-spec application with bi-directional pinning across three surfaces). bcf-5-4 implicitly applied the discipline at Element 3 (mutation schemas ↔ bcf-1-3 File 5/6/7) though not formally prescribed. With six-or-more brand-spec applications spanning four distinct shape axes (init template + question corpus + session-artefact runtime + category-synthesis target), the lesson's Validation paragraph warrants a six-axis brand-spec pattern annotation.

## Template Catalogue Recommendations Guidance (for Section 3)

Template patterns at Phase 5 close:

- `session-skill.md` had three clean applications in Phase 5 (bcf-5-2, bcf-5-3, bcf-5-4). The session-skill pattern held cleanly across three siblings of differing internal structure (one phase-gated workshop with extended elements; one phase-gated retrospective with extended elements; one operation-scoped phase-gated workshop with no extension). Codify the pattern's flexibility (the four-phase-per-operation shape of bcf-5-4 vs the three-phase shape of bcf-5-2/3 both fall under session-skill).

- `skill-implementation.md` held cleanly for bcf-5-1's orchestrator shape. The template-selection precedent — choosing the parent over session-skill for non-phased suggestion-driven SKILLs — is worth codifying in `composition-diagram.md`'s session-skill section ("Pick `skill-implementation.md` directly when the SKILL is suggestion-driven or operation-scoped without phase gates between operations").

- `prompt-markdown-only.md` evaluator variant held cleanly across all four Phase 5 evaluators. The per-task structural sub-checks (seven-eight per task) are tunable; the markdown-only pattern's scaling held.

- `cross-source-schema-parity-briefing.md` static-context pattern had two applications in Phase 5 (bcf-5-2's `canonical-sources.md` + bcf-5-3's `canonical-sources.md` — the latter is the first multi-source bi-directional pinning variant). Consider codifying the bi-directional / multi-source variant in the pattern definition if a third application is anticipated.

## Recommendation

Conclude with one of: **APPROVE**, **REQUEST_CHANGES** (with specific findings cited), or **BLOCK** (with the BLOCK-trigger condition cited).

BLOCK triggers (per the manifest):

1. Category-conditional branching detected in bcf-5-2 SKILL body (Appendix C any-hit)
2. Session-artefact schema drift from bcf-1-3 File 2 in bcf-5-2 Element 3
3. Missing logic-treatment-tags or provenance-citations capture in bcf-5-2 Phase 3
4. bcf-5-3 Element 3 collapses to discovery's three-section synthesis
5. bcf-5-4 argument-hint contamination with [subject-id] slot OR positive-scope subject-path reference
6. bcf-5-1 orchestrator content-surface excerpt does not span four directories
7. Provenance marker substring contamination between bcf-5-3 and bcf-5-4

Any BLOCK trigger fires → BLOCK verdict. Findings without BLOCK triggers → REQUEST_CHANGES or APPROVE per severity.

## What You Do NOT Do

You do not modify the deliverables. You do not write the review-fix. You produce the structured review report; the human-decision step takes it from there.

You do not run `git commit`.
