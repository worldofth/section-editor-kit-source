# Review Prompt — bcf-review-full (Full-spec review)

You are conducting the full-spec review of the brand-creation-framework spec. The spec authored a sibling-to-discovery praxis framework at `.frameworks/brand/` (portable infrastructure) plus `.context/brand/` (project state) plus `.claude/skills/brand.md` (slash-command dispatch) across seven phases. All seven phase reviews APPROVED. This review verifies the spec is coherent as a whole — that end-to-end data flows correctly across phases, that cross-phase consistency held, that completeness was achieved, that component boundaries are clean, that previous-review findings did not fall through cracks, that the implementation matches the spec, and that the framework deliverables remain portable for client work (the spec's explicit promise).

The working directory is `/data/projects/wp-component-editor/`.

Adapted from `.context/praxis/templates/review/full-spec-review.md`. **The three-section spine is non-negotiable** — Section 1 (Code Findings), Section 2 (Lesson Recommendations), Section 3 (Template Catalogue Recommendations) appear in that order with equal prominence, followed by Phase 999-specific appendices, followed by the final Recommendation. Do NOT collapse the spine into a flat numbered list; do NOT subordinate Section 2 or Section 3 to Section 1; do NOT omit either Section 2 or Section 3 even when no recommendations apply (the headings must appear with "No new lessons recommended" / "No template catalogue changes recommended" rationale if nothing applies).

The Phase 999-specific appendices come AFTER Section 3 and BEFORE the final Recommendation, under a single `## Phase 999-Specific Analyses` header. They are not a fourth top-level section — they layer on top of the spine. This is the same pattern bcf-7-review used (its `## Phase 7-Specific Analyses` block); the full-spec review mirrors that pattern at the closure-phase scale.

## Context

You are reviewing the brand-creation-framework spec at `.context/praxis/specs/brand-creation-framework/`. The spec ran across seven implementation phases (1–7) plus this closure phase (999). The full inventory:

- **Phase 1** — Bootstrap infrastructure: dispatch SKILL, routes catalogue, README, communication-style, 3 category templates, init route SKILL
- **Phase 2** — Verbal frameworks: 9 framework definitions + 9 question corpora
- **Phase 3** — Visual frameworks: 9 framework definitions + 9 question corpora
- **Phase 4** — System frameworks: 6 framework definitions + 6 question corpora
- **Phase 5** — Workshop machinery: brand orchestrator, shared brand-framework runner (no category-conditional branching), category-retrospective, review-questions
- **Phase 6** — Synthesis + ad-hoc routes: synthesise-system (multi-file bundle), check (idea-vs-brand), foundation-impact (on-demand discovery-change analysis)
- **Phase 7** — Behavioural validation: three-scenario main-thread conversational validation against the eight brand SKILLs, plus AVL closure

Every phase review passed APPROVE. The Phase 7 review (bcf-7-review) closed the spec-level Acceptance Criteria AC1–AC13. Your job is the closure-time cross-phase holistic pass.

### Context Loading Procedure

Load context in this order:

1. **Spec and plan**: Read `.context/praxis/specs/brand-creation-framework/spec.md` (the original specification — Problem Statement, Epistemic Humility, Assumption Validation Log, Implementation Phases, Requirements, Architecture Overview, Data Models, Testing Strategy, Acceptance Criteria, Review Triggers) and `.context/praxis/specs/brand-creation-framework/project-plan.md` (the implementation plan that broke the spec into the seven phases).

2. **Task index**: Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Get all 26 task definitions, statuses, dependencies, lessons fields, deviation_tracking meta-block, and phase groupings.

3. **Task-creation handoffs**: For each task across all phases, read `.context/praxis/specs/brand-creation-framework/tasks/{task-id}/handoffs/task-creation-result.md` if it exists. These handoffs contain the reasoning behind why prompts were crafted the way they were. Use this to assess cross-phase evolution in task design quality.

4. **All progress sessions**: Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Read ALL 24 session `.md` files (not filtered by phase) to understand the full arc — every decision, deviation, retry, and reflection across all phases.

5. **All previous phase reviews**: Glob `.context/praxis/specs/brand-creation-framework/reviews/phase-*-review.md` and `.context/praxis/specs/brand-creation-framework/reviews/phase-*-re-review.md`. There should be exactly 7 phase reviews (one per phase). Read all of them. For any findings that were marked "address later" or "non-blocking", verify whether they were addressed in subsequent phases.

6. **All changed files**: Use `cd /data/projects/wp-component-editor/ && git log --oneline --all | rg -F 'bcf-' | head -50` to identify the full range of brand-spec commits. Then `git diff $(git log --oneline --all --grep="bcf-1-1" | tail -1 | awk '{print $1}')~1..HEAD --name-only` (or equivalent) to get the complete list of changed files. Read each changed file in its current state.

7. **Lessons**: Read `.context/praxis/lessons/index.yaml` for lesson summaries. Read full detail files for the lessons prescribed across the spec's tasks (the `lessons` arrays under each task entry surface these): `conversational-vs-autonomous`, `deterministic-dispatch-vs-dynamic-execution`, `cross-source-schema-parity`, `conversational-skill-validation-discipline`, `test-failures-never-out-of-scope`.

8. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

9. **Brand framework deliverables**: Read `.frameworks/brand/routes.md`, `.frameworks/brand/docs/README.md`, `.frameworks/brand/references/communication-style.md`, all eight route SKILLs (`init`, `brand`, `brand-framework`, `category-retrospective`, `review-questions`, `synthesise-system`, `check`, `foundation-impact`), and at least three sample framework definitions + three sample question corpora across the three categories. The portable framework prose is the load-bearing artefact under closure-time review.

10. **Brand subject artefacts**: Read `.context/brand/frameworks/index.yaml` (the registry surface), then walk `.context/brand/subjects/wp-component-editor/` reading all session artefacts, syntheses, the foundation-impact report, the check note, and the synthesise-system bundle (nine files under `system/`). The wp-component-editor subject is real deliverable brand work; its schema compliance + cross-source schema parity against the brand SKILLs is one of the closure-time verification surfaces.

## How to Work

### Holistic Analysis Dimensions

Analyse across these dimensions, which go beyond what individual phase reviews covered:

#### 1. End-to-End Data Flow

Trace the primary data and workflows through the entire spec lifecycle. The spec's primary data flow is:

- `foundation.md` (produced by discovery framework, prerequisite) → consumed by every brand route as the substrate
- Question corpora at `.frameworks/brand/templates/questions/{framework-id}/` (Phase 1 inline templates + Phase 2-4 authored content) → copied by init into `.context/brand/questions/{framework-id}/` → consumed by brand-framework runner Phase 2 question deployment
- Framework definitions at `.frameworks/brand/templates/frameworks/{framework-id}.md` (Phase 2-4 authored) → copied by init into `.context/brand/frameworks/{framework-id}.md` → consumed by brand-framework runner at dispatch time
- Workshop session artefacts at `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` (produced by brand-framework runner with six-key YAML appendix) → consumed by category-retrospective (Phase 5), foundation-impact (Phase 6), synthesise-system (Phase 6), check (Phase 6)
- Category syntheses at `.context/brand/subjects/{subject-id}/syntheses/{category}.md` (produced by category-retrospective) → consumed by synthesise-system
- Logic-Treatment tags in session YAML appendix → propagate through category syntheses → carry through to `rules.json` (logic → do/dont; treatment → caution) and the rendered bundle's `index.html`
- Provenance-citations in session YAML appendix (which foundation.md H2 sections each session cited) → consumed by foundation-impact for on-demand discovery-change analysis

For each piece of data, verify the producer-consumer chain is intact. Specifically check: are the six YAML appendix keys (`questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`) consistent across init's File 2 template (Phase 1), the brand-framework runner's Element 3 schema (Phase 5), and the actual wp-component-editor session artefacts (Phase 7)? Does the synthesise-system bundle (Phase 6) carry all nine required files: `index.html`, `index.md`, `tokens.json`, `voice.yaml`, `rules.json`, `prompts/system-prompt.md`, `prompts/{content-type}.md` × 6, `llms.txt`, `llms-full.txt` (theme.json optional)? Does foundation-impact's analysis logic match the provenance-citations YAML field shape the runner writes?

#### 2. Cross-Phase Consistency

Check that naming conventions, patterns, and architectural decisions made in early phases are followed consistently in later phases. Specifically:

- Does every route SKILL's frontmatter shape (`name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`) match across the eight routes?
- Is the Pre-init refusal on missing foundation pattern (Phase 1, init route) replicated cleanly in the other seven routes (brand orchestrator, brand-framework runner, category-retrospective, review-questions, synthesise-system, check, foundation-impact) as the spec's contract specifies?
- Does the dispatch SKILL at `.claude/skills/brand.md` route all eight routes correctly?
- Does the prose-over-lists communication-style convention (Phase 1) hold across all eight route SKILLs?
- Does the lazy-context-loading discipline (orchestrator reads registry + state surface + ONE content excerpt; runner reads only its one framework definition + question index) hold structurally in the SKILL prose?

#### 3. Completeness

Compare what spec.md and project-plan.md described against what was actually built. Specifically check:

- All 8 routes shipped (Phase 1 init; Phase 5 brand, brand-framework, category-retrospective, review-questions; Phase 6 synthesise-system, check, foundation-impact)
- All 24 frameworks (9 Verbal + 9 Visual + 6 System) have definition files at `.frameworks/brand/templates/frameworks/` AND question corpora at `.frameworks/brand/templates/questions/{framework-id}/`
- All 13 Acceptance Criteria are MET (Phase 7's bcf-7-review Appendix D verdict)
- All 3 category templates at `.frameworks/brand/templates/categories/` (verbal.md, visual.md, system.md)
- The framework registry seeded at `.context/brand/frameworks/index.yaml` carries 24 entries

Note any planned capabilities that were dropped (none expected given Phase 7 APPROVE), and any unplanned additions.

#### 4. Component Boundary Analysis

The spec authored 8 component routes. Verify clean handoffs between them:

- The brand orchestrator dispatches to brand-framework on user acceptance — does the dispatch boundary match the runner's argument expectations?
- The brand-framework runner produces session artefacts that category-retrospective + foundation-impact + synthesise-system + check all consume — do all four consumers' assumptions match what the runner actually writes?
- The category-retrospective produces category syntheses that synthesise-system consumes — does synthesise-system's expected category synthesis shape match category-retrospective's output?
- The init route's recursive copy operations (Phase 1 Step 3) seed `.context/brand/` with content that Phases 2-4 wrote to `.frameworks/brand/templates/` — does the copied seed content survive faithfully?

#### 5. Previous Review Integration

Read all 7 phase review reports. For each review's findings, verify:

- Critical and High findings were resolved (the phase review approved on a fix-landed basis)
- Medium and Low findings either resolved or carry forward as documented project-plan refinements
- Cross-phase findings (a Phase N finding that named a Phase N+M concern as a target for later resolution) actually got addressed by Phase N+M's review

##### 5a. Dual-Write Retroactive Sweep

Per the base template's Section 5a discipline, walk `.context/praxis/specs/brand-creation-framework/reviews/` and cross-reference against `tasks/index.yaml`'s `meta.phases` array.

Expected file inventory: `phase-1-review.md`, `phase-2-review.md`, `phase-3-review.md`, `phase-4-review.md`, `phase-5-review.md`, `phase-6-review.md`, `phase-7-review.md` (phase 999 has no separate phase review — the full-spec review IS Phase 999's review).

Mechanical sweep:

```
cd /data/projects/wp-component-editor/ && for phase in 1 2 3 4 5 6 7; do test -f .context/praxis/specs/brand-creation-framework/reviews/phase-${phase}-review.md && echo "OK phase-${phase}" || echo "MISSING phase-${phase}"; done
```

Expected: all seven OK. Any MISSING is a High-severity finding requiring review-fix to copy the per-task `tasks/bcf-{N}-review/handoffs/review-result-1.md` to the canonical `reviews/phase-{N}-review.md` path.

#### 6. Spec Fidelity

Compare the original spec.md against the implementation. Note deviations recorded in the spec's `meta.deviation_tracking` block (currently `current_count: 1`, `tasks_with_deviations: [bcf-6-1, bcf-7-1]`) and verify each deviation is appropriately handled:

- bcf-6-1's three deviations are all `pre_approved: true, budget_counted: false` (authoring-latitude on HTML rendering shape, per-content-type prompts structure, llms.txt section ordering)
- bcf-7-1's three deviations: two `pre_approved: true, budget_counted: false` (brand-state-authored-by-simulation; scenario-2-setup-via-direct-runner-dispatch), one `pre_approved: false, budget_counted: true` (scenario-3-system-synthesis-minimal-stub — the System category had zero real workshop artefacts; the bundle's index.html carries a minimal-stub synthesis explicitly flagging the gap rather than fabricating content)

Verify the budget-counted deviation's minimal-stub System synthesis appears appropriately gap-flagged in the bundle (index.html + index.md should name the System category gap explicitly). Verify the unsaved-as-deviation drift is zero (no silent divergence between spec and implementation).

#### 7. Process Observations

Read all `process-reflection-*.md` files from every task's `handoffs/` directory across all phases. Aggregate the patterns to identify:

1. **Systemic friction points**: Issues that appeared across multiple phases
2. **Phase-over-phase improvement**: Did process reflections show improving patterns in later phases?
3. **Step-specific patterns**: Generator vs evaluator vs review reflections — what differs systematically?
4. **Prompt improvement recommendations**: Specific template / prompt-file changes with cross-phase evidence

#### 8. Task Design Assessment

For each task with a `task-creation-result.md` handoff, compare task author intent against execution outcomes:

- Prompt effectiveness, prompt issues, template catalogue usage, validations accuracy
- Cross-phase: prompt quality evolution, task-creation handoff usefulness, create-next-tasks review loop effectiveness, systemic task design patterns

This informs Section 3.

#### 9. Template Evolution Analysis

Load all 26 manifests across the spec. For each template used in 2+ tasks:

- Standard generator templates used: `generator/skill-implementation.md` (Phase 1 bcf-1-1, Phase 1 bcf-1-3, Phase 5 bcf-5-1, Phase 6 bcf-6-2, Phase 6 bcf-6-3, Phase 7 bcf-7-1), `generator/general.md` (Phase 1 bcf-1-2, Phases 2-4 bcf-{2,3,4}-{1,2}), `generator/session-skill.md` (Phase 5 bcf-5-2, bcf-5-3, bcf-5-4, Phase 6 bcf-6-1)
- Review templates: `review/phase-review.md` (Phase 1-7 review tasks)

Identify:
- Customisations that appeared in 3+ tasks (candidates for template updates)
- Customisations that appeared only in one phase (appropriate as customisations)
- Customisations that contradict each other (template may need splitting)

Also identify unused context patterns, pipeline step patterns skipped across 2+ phases, handoff format patterns causing problems, composition diagram accuracy.

### Standard Analysis Dimensions

Also apply these from phase-level review across the full codebase:

- **Security**: No applicable surface — this spec ships markdown / YAML / SKILL prose only. No runtime code, no auth, no input handling.
- **Type safety**: No applicable surface — no TypeScript / PHP runtime code added by this spec.
- **Logic correctness**: SKILL prose contract correctness (does each route's stated behaviour match its prose? Are pre-init refusals named in every route? Does the brand-framework runner have zero category-conditional branching matches per `rg "if category|category ==|switch.*category" .frameworks/brand/routes/brand-framework/SKILL.md`)?
- **Pattern consistency**: Across the eight routes (frontmatter, communication style, pre-init refusal, lazy context loading)
- **Performance**: No applicable surface
- **Test coverage**: Phase 7's main-thread conversational behavioural validation IS the test coverage; closure-time check is whether validation-evidence.md remains intact

### Severity Categories

Categorise each Section 1 Code Finding by severity:

- **Critical** (`C{n}`): A phase review missing from `reviews/` directory (dual-write retroactively broken). An AC re-verified UNMET under Appendix C (closure drift from Phase 7 verdict). An architectural concern surfacing that requires v2-scale rework (would block spec close). A portability residue in `.frameworks/brand/` that breaks the cross-subject template-reuse promise (AC13 invalidated).
- **High** (`H{n}`): A cross-phase data-flow break (producer-consumer chain broken). A YAML appendix key drift between init template and runner schema. A SKILL prose contract violation (e.g., pre-init refusal missing in a route). A bundle file missing or misnamed in the wp-component-editor subject's `system/` directory.
- **Medium** (`M{n}`): A pattern drift between early-phase and late-phase prompts (e.g., late-phase task-creation-result narrating a customisation that earlier tasks already handled differently without flagging the change). A composition-diagram entry pointing at a file that no longer exists. A lesson prescribed but unapplied without rationale.
- **Low** (`L{n}`): Cosmetic prose improvements. Minor whitespace / capitalisation variance. Refinements to phase review worked-example lists.

Number findings sequentially within each severity: C1, C2, H1, H2, H3, M1, M2, M3, L1, L2.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Spec is coherent and complete. Minor issues can be addressed in future work. Spec advances from active to completed (bcf-final task closes the spec).
- **REQUEST_CHANGES**: Inconsistencies or gaps need to be resolved before closing the spec. Review-fix step runs.
- **BLOCK**: Fundamental problems that undermine the spec's goals. bcf-review-full marked failed.

## Output Format

Save the report to `.context/praxis/specs/brand-creation-framework/reviews/full-spec-review.md`. This is a separate file from the phase reviews and does not overwrite any of them.

**The three-section spine is non-negotiable.** The pre-spine headers (Executive Summary, Changes Overview, What's Good) are also non-negotiable. Findings use the severity-prefix-and-number scheme (`C1`, `H1`, `M1`, `L1`), NOT a continuous `F-1, F-2, F-3...` scheme.

```markdown
# Full-Spec Review: brand-creation-framework

## Executive Summary
[2-3 sentence overall assessment of the spec as a coherent whole]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| path/to/file | +N/-M | PASS/WARN/FAIL |

## What's Good
[Positive aspects of the overall implementation -- coherent architecture, clean boundaries, good evolution across phases]

---

## Section 1: Code Findings

Issues found across all phases. Findings are categorised by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)
[See severity descriptions above. If none, write "No Critical findings."]

### High (H)
[If none, write "No High findings."]

### Medium (M)
[If none, write "No Medium findings."]

### Low (L)
[If none, write "No Low findings."]

### End-to-End Data Flow Analysis
[Trace the primary data/workflow through the entire spec lifecycle. Document each handoff point between components. Note any breaks, inconsistencies, or dead ends in the data flow.]

### Cross-Phase Consistency
[Check naming conventions, patterns, field names, and architectural decisions across all phases.]

### Completeness Check
[Compare the original spec and plan against what was built.]

### Component Boundary Analysis
[Verify clean handoffs across the 8 routes, no overlapping responsibilities, no gaps, no stale references.]

### Previous Review Integration
[Summarise findings from all 7 phase reviews. For any that were marked "address later" or "non-blocking", verify whether they were addressed.]

### Spec Fidelity
[Compare the original specification against the implementation. Note deviations -- distinguishing intentional discoveries from silent drift.]

### Process Observations

#### Systemic Friction Points
[Issues from process-reflection-*.md files that appeared across multiple phases]

#### Phase-over-Phase Improvement
[Did process reflections show improving patterns in later phases, or did the same friction persist?]

#### Step-Specific Patterns
[Are generator reflections consistently different from evaluator reflections? Step-specific prompt issues.]

#### Prompt Improvement Recommendations
[Specific prompt changes based on full-spec aggregation. Each recommendation cites evidence from multiple phases and specifies the exact template or prompt file to change.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application across the full spec, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For each lesson prescribed across phase tasks (conversational-vs-autonomous, deterministic-dispatch-vs-dynamic-execution, cross-source-schema-parity, conversational-skill-validation-discipline, test-failures-never-out-of-scope): what was prescribed, what generators reported applying, whether the code/artefact confirms or contradicts. Note where lessons were effective or ineffective across the full spec.]

### Suggested Actions
[Specific actionable suggestions based on the full-spec view:
- New lessons: patterns observed across multiple phases not yet captured
- Weight adjustments: increase or decrease by 1, with rationale citing cross-phase evidence
- Summary rewrites: if a one-liner is not clear enough to guide implementation
- Deprecation suggestions: lesson has not been prescribed or violated across recent phases
- Merge suggestions: two lessons cover overlapping ground

Note: the conversational-skill-validation-discipline weight 3 → 4 promotion was already evaluated at bcf-7-review (Phase 7 close). If it was approved at Phase 7 close and applied, the full-spec review reports it as already-applied and does not re-recommend. If it was deferred, re-evaluate against the Phase 999 cross-phase aggregate of three demonstrated applications: df2-6-1, bcf-5-2 + bcf-6-1 (structural), bcf-7-1.

If no lesson recommendations apply, write "No new lessons recommended; existing prescribed lessons applied appropriately across the spec."]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality across all phases and recommendations for template catalogue evolution.

### Task Design Assessment

#### Per-Task Analysis
[For each task with a task-creation-result.md handoff (all 26 tasks): prompt effectiveness, prompt issues, template catalogue usage, validations accuracy.]

#### Cross-Phase Task Design Patterns
[Synthesise findings across all phases:
- Prompt quality evolution
- Task-creation handoff usefulness as inter-phase context
- create-next-tasks review loop effectiveness (did the review gate catch issues that would otherwise have reached execution?)
- Systemic task design patterns (templates consistently misselected, validations consistently incomplete, prompt structures consistently causing generator deviation)]

### Manifest Summary
| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| ... | ... | ... | ... | ... |

### Cross-Phase Template Usage
[For each template used in 2+ tasks: phase-by-phase evolution assessment.]

### Customisation Frequency
[Customisations appearing in 3+ tasks — candidates for template updates.]

| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| ... | ... | ... | ... |

### Composition Diagram Accuracy
[Were template selections consistently correct? Note any systematic misselections.]

### Specific Recommendations
[For each recommendation:
**Recommendation N** (priority: high/medium/low, scope: single-template/cross-template/diagram)
- **Template**: path/to/template.md
- **Change**: specific description
- **Evidence**: task-id-1 (phase P1) experienced X, task-id-2 (phase P2) experienced Y
- **Rationale**: why this change would prevent the observed problems

If no template catalogue changes apply, write "No template catalogue changes recommended; the spec's prompt-design choices map cleanly onto existing catalogue patterns."]

---

## Phase 999-Specific Analyses

### Appendix A — Dual-Write Retroactive Sweep

Walk `tasks/index.yaml`'s `meta.phases` array (phases 1, 2, 3, 4, 5, 6, 7; phase 999 is the closure phase and has no separate phase review). For each integer phase, verify the canonical `.context/praxis/specs/brand-creation-framework/reviews/phase-{N}-review.md` file exists.

Mechanical sweep:

```
cd /data/projects/wp-component-editor/ && for phase in 1 2 3 4 5 6 7; do test -f .context/praxis/specs/brand-creation-framework/reviews/phase-${phase}-review.md && echo "OK phase-${phase}" || echo "MISSING phase-${phase}"; done
```

For each MISSING result, also check whether `tasks/bcf-{N}-review/handoffs/review-result-1.md` exists. If the per-task handoff exists but the canonical report is missing, surface as a High-severity finding requiring review-fix to copy the per-task handoff to the canonical path. Origin: the dual-write discipline applies retroactively to phases that closed before it was codified.

Expected outcome at brand-spec scale: all seven phase reviews land cleanly (the brand spec's reviews directory listing confirms this). Appendix A is most likely vacuous-PASS; record the explicit verification so the audit trail is intact.

### Appendix B — Brand-Subject Deliverable Audit

The wp-component-editor brand subject under `.context/brand/subjects/wp-component-editor/` is the spec's real published brand work. Phase 7 verified its production behaviourally; Appendix B is the closure-time backstop that cross-checks the deliverables against the eight SKILLs' schemas.

**B.1 — Session artefact YAML appendix schema parity.** For each session artefact at `.context/brand/subjects/wp-component-editor/sessions/*.md`, independently verify the YAML appendix carries all six required keys per the spec.md Data Models specification and the brand-framework runner's Element 3:

- `questions-deployed` (array of objects with id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged)
- `lenses-touched` (array of lens IDs)
- `logic-treatment-tags` (array of objects with artefact-name, tag in {logic, treatment}, rationale)
- `provenance-citations` (array of objects with foundation-section)
- `session-retrospective-notes` (string or empty)
- `re-entry-markers` (null or object with predecessor, continuation-point)

Each missing or malformed key is a High-severity finding. Schema drift between the init template (File 2), the runner Element 3 schema, and the actual artefacts is a cross-source schema parity violation (the `cross-source-schema-parity` lesson — weight 5).

**B.2 — Synthesise-system bundle file inventory.** Verify all nine required bundle files exist at `.context/brand/subjects/wp-component-editor/system/`:

| File | Required | Notes |
|---|---|---|
| `index.html` | Yes | Rendered visual-rich HTML |
| `index.md` | Yes | Markdown mirror |
| `tokens.json` | Yes | DTCG v1 format |
| `voice.yaml` | Yes | Voice schema |
| `rules.json` | Yes | Zeroheight pattern |
| `prompts/system-prompt.md` | Yes | Compiled system prompt |
| `prompts/{content-type}.md` × 6 | Yes | hero-headline, button, error-message, onboarding, social-post, blog-opener |
| `llms.txt` | Yes | AI crawler index |
| `llms-full.txt` | Yes | Complete context |
| `theme.json` | Optional | Only if target=WP arg was passed |

Each missing file is a High-severity finding. Phase 7's Scenario 3 verified production behaviourally; Appendix B is the structural backstop.

**B.3 — Logic-Treatment carry-through verification.** Spot-check that logic-treatment-tags from session YAML appendices propagate to `rules.json` (logic → do/dont; treatment → caution) and that the classification surfaces in `index.html` and/or `index.md`. Phase 7 verified this for aaker-visual-bridge-v1's tags; Appendix B re-verifies after closure-time quiescence.

**B.4 — Visual artefact embed integrity.** Verify the Visual session artefact (`aaker-visual-bridge-v1.md`) carries mermaid + HTML swatch + table embeds in its prose section, and that those embeds carry through to `index.html`. Phase 7 Scenario 2B + 3 verified this; Appendix B re-verifies.

**B.5 — Foundation-impact + check artefact integrity.** Verify `.context/brand/subjects/wp-component-editor/foundation-impact/` carries the Phase 7 Scenario 2C report at the expected path and shape (`## Summary`, `## Per-artefact verdicts`, `## Uncitable artefacts`, `## Comparison method note`). Verify `.context/brand/subjects/wp-component-editor/check/` carries the Phase 7 Scenario 2D note artefact with the three-outcome assessment.

### Appendix C — AC Closure Re-Affirmation

Re-read Phase 7's bcf-7-review Appendix D AC1-AC13 closure verdicts. For each AC, independently re-verify against the now-quiescent spec state.

| AC | Phase 7 verdict | Re-affirmation source | Phase 999 verdict |
|---|---|---|---|
| AC1 (one shared runner, no category-conditional branching) | MET | `rg "if category\|category ==\|switch.*category" .frameworks/brand/routes/brand-framework/SKILL.md` returns 0 | MET / DRIFTED |
| AC2 (slash-command dispatch via /brand <route> for 8 routes) | MET | `.claude/skills/brand.md` + 8 route SKILL files at `.frameworks/brand/routes/{route}/SKILL.md` | MET / DRIFTED |
| AC3 (pre-init refusal on missing foundation) | MET | Each route SKILL's pre-init refusal section | MET / DRIFTED |
| AC4 (per-framework commit discipline) | MET | brand-framework Element 4 + git log for wp-component-editor sessions | MET / DRIFTED |
| AC5 (Logic-Treatment tagging in YAML appendix) | MET | Appendix B.1 + B.3 results | MET / DRIFTED |
| AC6 (synthesise-system nine-file bundle) | MET | Appendix B.2 results | MET / DRIFTED |
| AC7 (check route ad-hoc with optional note) | MET | Appendix B.5 + check SKILL prose | MET / DRIFTED |
| AC8 (foundation-impact analysis report) | MET | Appendix B.5 + foundation-impact SKILL prose | MET / DRIFTED |
| AC9 (question corpus seeded for 24 frameworks at init) | MET | `.context/brand/frameworks/index.yaml` + ls .context/brand/questions/ | MET / DRIFTED |
| AC10 (Visual + System artefacts embed mermaid/HTML/SVG) | MET | Appendix B.4 results | MET / DRIFTED |
| AC11 (lazy context loading: ≤ 3 file reads per invocation) | MET | brand orchestrator + brand-framework runner Context Loading sections | MET / DRIFTED |
| AC12 (main-thread conversational behavioural validation passes for 3 scenarios) | MET | Phase 7 bcf-7-1 validation-evidence.md (do not modify) | MET / DRIFTED |
| AC13 (framework copies cleanly to another project) | MET | Appendix D results (portability residue) | MET / DRIFTED |

Any DRIFTED verdict is a Critical finding (the closure-phase re-affirmation contract is broken). Mark DRIFTED only if you can quote the specific drift evidence — do not mark DRIFTED on suspicion.

### Appendix D — Cross-Spec Portability Residue

The framework is designed for reuse across projects and client work; WPCE is the first real use, not the only one (spec.md Problem Statement). The `.frameworks/brand/` tree must remain portable.

Run residue sweeps:

```
cd /data/projects/wp-component-editor/ && rg -F 'wp-component-editor' .frameworks/brand/routes/ .frameworks/brand/references/ .frameworks/brand/templates/ .frameworks/brand/docs/ | head -20
```

Expected: zero matches. Project-specific identifiers belong in `.context/brand/`, not `.frameworks/brand/`. Hits are findings.

```
cd /data/projects/wp-component-editor/ && rg 'TODO|FIXME|XXX' .frameworks/brand/routes/ .frameworks/brand/references/ .frameworks/brand/templates/ .frameworks/brand/docs/ | head -20
```

Expected: zero matches. No in-flight markers in shipped framework prose. Hits are findings.

Additional portability check — verify the dispatch SKILL at `.claude/skills/brand.md` does not hardcode any project-specific path:

```
cd /data/projects/wp-component-editor/ && rg -F 'wp-component-editor' .claude/skills/brand.md
```

Expected: zero matches.

If any residue surfaces, classify as Critical (AC13 invalidated) and require review-fix to scrub the identifier before APPROVE.

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation, naming the load-bearing findings if REQUEST_CHANGES or BLOCK]

- **APPROVE**: Spec is coherent and complete. Closure proceeds: bcf-final advances the spec from active.yaml to completed.yaml.
- **REQUEST_CHANGES**: Inconsistencies or gaps need to be resolved before closing the spec. Review-fix step runs.
- **BLOCK**: Fundamental problems that undermine the spec's goals. bcf-review-full marked failed.
```

After writing the report, write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-review-full/handoffs/process-reflection-review.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while running the four Phase 999-specific appendices — particularly the Dual-Write Retroactive Sweep loop and the AC Closure Re-Affirmation walk across all 13 criteria. Note any cases where Phase 7's verdict surface was insufficient to re-affirm at closure-time scale and required additional source-reading.
