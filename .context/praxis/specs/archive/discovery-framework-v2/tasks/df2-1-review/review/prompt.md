# Review Prompt — df2-1-review: Phase 1 review

You are conducting a phase review of Phase 1 of the discovery-framework-v2 spec. The phase contains a single task, `df2-1-1`, which authored `.frameworks/discovery/routes/discovery-framework/SKILL.md` — the unified per-framework conversational discovery SKILL that replaces the four v1 category SKILLs.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine of the review report is non-negotiable — preserve it verbatim. Phase 1-specific verifications layer as an appendix after Section 3.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Use the Grep tool or `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`. PCRE look-around: `--pcre2`.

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

1. **Task index**: Read `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`. Phase 1 contains two tasks: `df2-1-1` (the SKILL-authoring task) and `df2-1-review` (this review). Note `df2-1-1`'s status, complexity, deviations, and `lessons` field (which prescribes `conversational-vs-autonomous`).

2. **Progress sessions**: Read `.context/praxis/specs/discovery-framework-v2/progress/index.yaml`. Filter for sessions whose `task_id` is `df2-1-1`. Read every matching session `.md` to understand decisions, deviations, retries, and reflections.

3. **Task-creation handoff**: Read `.context/praxis/specs/discovery-framework-v2/tasks/df2-1-1/handoffs/task-creation-result.md`. This captures the task author's intent — template selections, prompt design choices, concerns and risks. Use it to assess whether the implementation matched the author's intentions.

4. **Generator and evaluator handoffs**: Read every `df2-1-1/handoffs/generator-result-*.md` and `df2-1-1/handoffs/evaluator-result-*.md` (across all iterations). Focus on the final passing iteration for the actual implementation; read prior iterations for friction patterns.

5. **Process reflections**: Read `df2-1-1/handoffs/process-reflection-generator.md` and `df2-1-1/handoffs/process-reflection-evaluator.md` for tool-call friction patterns.

6. **Previous review check**: Glob `.context/praxis/specs/discovery-framework-v2/reviews/phase-1-review.md`. If present, this is a re-review — read the prior report to understand what findings were raised; scope the diff to remediation commits.

7. **Git history**: `git log --oneline` to find the phase's commits. Identify the phase start (the commit before `df2-1-1` landed) and the phase end (the most recent commit related to Phase 1).

8. **Git diff**: `git diff [phase-start-commit]..HEAD -- .frameworks/discovery/routes/discovery-framework/` to see the SKILL's content as it landed. Also `git diff [phase-start-commit]..HEAD -- .context/praxis/specs/discovery-framework-v2/` for the spec-tree changes.

9. **Lessons**: Read `.context/praxis/lessons/index.yaml` for summaries. Read the detail file for `conversational-vs-autonomous.md` (the lesson prescribed to `df2-1-1`).

10. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

11. **The deliverable**: Read `.frameworks/discovery/routes/discovery-framework/SKILL.md` end-to-end. This is the artefact under review.

12. **The v1 reference**: Read `.frameworks/discovery/routes/discovery-identity/SKILL.md` for shape-parity comparison. Skim `.frameworks/discovery/routes/discovery-audience/SKILL.md` to confirm the v1 duplication pattern is real.

13. **The spec**: Read `.context/praxis/specs/discovery-framework-v2/spec.md` — Requirements, Acceptance Criteria, Data Models, Assumption Validation Log.

14. **The plan**: Read `.context/praxis/specs/discovery-framework-v2/project-plan.md` — Phase 1's section names the gotchas to verify against.

## Analysis Dimensions

Analyse all changes across these dimensions, with emphasis on the dimensions that matter for praxis-framework markdown infrastructure work:

- **Structural correctness**: Does the SKILL match the required H2/H3 shape? Are the three phases (not four) and four Elements (not five) present and named correctly? Are the deliberate deletions absent?
- **Pattern consistency**: Does the SKILL faithfully preserve v1 semantics where they survive (re-entry routing, coverage tracking, artefact format, commit discipline) and cleanly delete what should not?
- **Acceptance Validation Log alignment**: Phase 1's evidence supports `A1` (one shared `discovery-framework` SKILL handles all 13 frameworks without category-conditional branching). Full validation is Phase 6's scope, but Phase 1 provides structural evidence. Confirm A1 remains `Pending` with this task's evidence noted in the progress session.
- **Lesson alignment**: The prescribed lesson `conversational-vs-autonomous` should be realised structurally (no subagent dispatch, main-thread facilitation, explicit Boundaries statement). Verify against the generator's claim and against the actual SKILL prose.
- **Lazy-context-loading commitment**: The SKILL's Context Loading must be scoped to one framework — it must NOT loop the registry for sibling frameworks. Read the Context Loading section carefully.
- **Prose-over-lists style**: Spot-check the deliverable's adherence to the prose-over-lists convention.

## Task Design Assessment

Compare the task-creation-result handoff (the author's intent) against the actual execution outcomes:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Was the static `context-references.md` file load-bearing for the generator's success, or did the generator read v1 files directly without referring to the briefing?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite specific friction from the generator's process reflection.
3. **Template catalogue usage**: Was `skill-implementation.md` the right generator template, or did the task surface the need for a new variant (e.g., a `collapse-multiple-siblings-to-one.md` pattern)? Was the `prompt-markdown-only.md` evaluator variant appropriate?
4. **Validations accuracy**: The validations array was `[]`. Was that correct, or did the evaluator's S-phase sub-checks surface gaps that a different command set would have caught?

## Process Observations

Read the process reflections from `df2-1-1`'s generator and evaluator. Aggregate friction patterns:

1. **Common friction points**: Issues both agents reported (e.g., path-discovery loops, ambiguous prompt instructions).
2. **Effective patterns**: Things that went well (e.g., the static context file pre-empted a discovery round).
3. **Prompt improvement recommendations**: Specific changes to `generator/prompt.md`, `evaluator/prompt.md`, or `context-references.md` that would reduce friction in future similar tasks. Each recommendation cites the reflection text supporting it.

Include observations in Section 1's "Process Observations" sub-section.

## Template Evolution Analysis

For `df2-1-1`:

1. **Load manifest**: Read `.context/praxis/specs/discovery-framework-v2/tasks/df2-1-1/manifest.yaml`. Record the base pipeline and step templates. Note the customisations.
2. **Compare plan vs execution**: The plan named the markdown-only evaluator variant with extended Phase S sub-checks. Did the executed evaluator's actual phases match? Were the deliberate-deletion anti-pattern greps load-bearing?
3. **Template-quality signals**: Read the progress session and the deviations array. Did any deviation cite template limitations?
4. **Pattern analysis**: This is a single-task phase — pattern analysis across tasks is limited. Note any single-task signal that suggests a template gap (e.g., the prompt needed a `collapse-N-siblings-to-one.md` variant, or the markdown-only evaluator's Phase S needed a sister sub-check for paired structural deletions).

## Severity Categories

- **Critical (C)**: SKILL is structurally broken (missing required H2/H3 sections; v1 surfaces incorrectly preserved that break v2's contract); the discovery-framework SKILL cannot be dispatched by the orchestrator (Phase 2's dispatch surface needs the new SKILL to exist with the named name and argument shape).
- **High (H)**: Phase/Element count off (three phases or four Elements not honoured); deliberate-deletion sweep returns hits; lazy-context-loading commitment broken (Context Loading loops the registry).
- **Medium (M)**: Pattern inconsistencies (gate phrasing drift from praxis `create-spec` form; Boundaries section missing "does not spawn sub-agents" assertion); A1 row not noted in progress session as supporting-evidence-but-not-full-validation.
- **Low (L)**: Style preferences (paragraph length variance from v1 reference); minor optimisations.

Number findings sequentially within each severity (C1, C2, H1, H2, M1, etc.).

## Lesson Alignment Verification

For `df2-1-1`'s prescribed lesson (`conversational-vs-autonomous`):

1. **What was prescribed**: `conversational-vs-autonomous` (weight 4, platform).
2. **What was self-reported**: Read the progress session's `### Lessons Applied` narrative and the `lessons_applied:` field.
3. **What the SKILL evidence shows**: Read the SKILL's Philosophy and Lifecycle Role, Boundaries, and What This Route Does NOT Do sections. Confirm the discipline is structurally embedded (single-voice facilitation, no subagent dispatch, no auto-dispatch to sibling routes).

Flag discrepancies. A lesson claimed as applied but contradicted by the SKILL evidence is a Section 2 finding.

## Running Validation

Run validation commands from `.context/praxis/config/commands.json`. For this Phase 1 work the relevant commands are markdown-structural (no automated tooling). Record:

- `type-check`: not applicable (no `.ts`/`.tsx` changes; SKILL is markdown).
- `lint`: not applicable.
- `test`: not applicable.
- `build`: not applicable.

Note the inapplicability in the Validation Results table with "N/A — markdown-only deliverable" so the report's reader knows the gates were considered.

## Phase-Specific Adaptation

Phase 1's deliverable is structural-only (a single SKILL.md authored against a clean v1 reference). Phase-specific verifications are appendices appended after Section 3, never extra top-level sections that compete with the spine.

For Phase 1 of discovery-framework-v2, render four appendices under a single `## Phase 1-Specific Analyses` header that follows Section 3 and precedes the `## Recommendation` block.

### Appendix A — Four-Element Contract Conformance

Re-verify the four Elements are present with their named scopes (Re-entry Detection; Coverage-Map Tracking; Session-Artefact Format; Commit Discipline). Specifically:

- Element 1's re-entry glob targets `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v*.md` (a single framework's pattern), not a category-scoped glob.
- Element 3's artefact YAML appendix schema matches the spec's Data Models section: `questions-deployed`, `lenses-touched`, `session-retrospective-notes`, `re-entry-markers`, and explicitly excludes `skipped-frameworks`.
- Element 4's commit discipline preserves the per-artefact commit shape (one commit per artefact; `git add` scoped to the one artefact path; never `-A`).

### Appendix B — Deliberate-Deletion Sweep Verification

Independently re-run the deliberate-deletion sweeps the evaluator's Phase S already exercised — this is the reviewer's backstop. All commands must return zero hits.

```
cd /data/projects/wp-component-editor/ && rg -F 'Per-Framework Facilitator Notes' .frameworks/discovery/routes/discovery-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' .frameworks/discovery/routes/discovery-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'question-ledger' .frameworks/discovery/routes/discovery-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'multi-framework' .frameworks/discovery/routes/discovery-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'skip-log' .frameworks/discovery/routes/discovery-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'Skip-with-Reason' .frameworks/discovery/routes/discovery-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nE 'if (category|framework[_-]?id) ==' .frameworks/discovery/routes/discovery-framework/SKILL.md
```

The semantic is **anti-pattern grep (presence is a finding)**. Hits are Critical or High depending on which surface leaked.

### Appendix C — Single-Framework Scope Discipline

Read the SKILL's Context Loading section. Verify the loads are scoped to one framework. The acceptable shape:

- Subject id and framework id (positional args)
- Registry lookup for the named framework only (confirm the entry exists, read its category — not a category-iteration over the registry)
- The framework definition at `.context/discovery/frameworks/{framework-id}.md` (single read)
- The question index at `.context/discovery/questions/{framework-id}/index.yaml` (single read)
- The re-entry probe glob for the single framework
- Optional preferences

A loop over the registry's `frameworks:` array, a multi-framework `for each framework in category` pattern, or any read of a sibling framework's definition or question index is a finding (the lazy-context-loading commitment is broken). The acceptance criterion is "no category-conditional branching inside the SKILL's body" — confirm at the body level, not just the surface level.

### Appendix D — Acceptance Criterion A1 Supporting Evidence

Walk the spec's Assumption Validation Log row A1 ("One shared `discovery-framework` SKILL handles all 13 frameworks without category-conditional branching"). The status should remain `Pending` after Phase 1 — full validation is Phase 6's scope (behavioural validation against multiple frameworks). Phase 1 provides **supporting evidence**: the structural absence of category-conditional branching (confirmed by Appendix B's grep), the single-framework Context Loading (confirmed by Appendix C), and the four-Element contract being free of per-category content (confirmed by Appendix A).

Confirm the documentation step's progress session for `df2-1-1` noted the A1 supporting evidence under the "Assumption Log audit" notes block. If the documentation step silently advanced A1 to `Confirmed` based on Phase 1's evidence alone, flag as a Medium finding — the validation window is Phase 6, not Phase 1.

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: SKILL is structurally sound. Minor issues can be addressed later or in a re-review pass.
- **REQUEST_CHANGES**: Issues need fixing before Phase 2 dispatches. The orchestrator's Phase 2 rewrite depends on this SKILL existing with the correct argument shape and dispatch contract; finding gaps must close before that rewrite begins.
- **BLOCK**: Critical issues that undermine the spec's structural goals. Mark `df2-1-1` as `status: failed` in `tasks/index.yaml` via the documentation step's `task_status_intent`.

## Output Format

Save the report to `.context/praxis/specs/discovery-framework-v2/reviews/phase-1-review.md`. If a previous review exists, save to `.../phase-1-re-review.md` instead.

```markdown
# Code Review: discovery-framework-v2 - Phase 1: Author discovery-framework SKILL

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| .frameworks/discovery/routes/discovery-framework/SKILL.md | +N/-0 | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only deliverable |
| Lint | N/A | markdown-only deliverable |
| Tests | N/A | markdown-only deliverable |
| Build | N/A | markdown-only deliverable |

## What's Good
[Positive aspects — faithful preservation of v1 semantics, clean deletions, etc.]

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
[from process reflections]

#### Effective Patterns
[from process reflections]

#### Prompt Improvement Recommendations
[specific changes with reflection citations]

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[conversational-vs-autonomous prescription assessment for df2-1-1]

### Suggested Actions
[new lessons, weight adjustments, summary rewrites, deprecations, merges — or "no new lessons recommended" with rationale]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[df2-1-1's prompt effectiveness, prompt issues, template catalogue usage, validations accuracy]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| df2-1-1 | templates/base/standard-pipeline.yaml | N customisations | brief summary |

### Pattern Observations
[single-task phase — note any single-task signals suggesting template gaps]

### Specific Recommendations
[each recommendation with template path, change description, evidence, rationale]

---

## Phase 1-Specific Analyses

### Appendix A — Four-Element Contract Conformance
[verification outcome]

### Appendix B — Deliberate-Deletion Sweep Verification
[seven greps' outcomes]

### Appendix C — Single-Framework Scope Discipline
[Context Loading inspection outcome]

### Appendix D — Acceptance Criterion A1 Supporting Evidence
[A1 row status assessment]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]
```

The three-section spine and the four appendices together form the report structure. The appendices come AFTER Section 3 and BEFORE the final Recommendation. Empty sub-sections still keep their headings — "None" or "no recommendations" with rationale is the right shape for an empty Section 2 or Section 3 outcome, not omission.
