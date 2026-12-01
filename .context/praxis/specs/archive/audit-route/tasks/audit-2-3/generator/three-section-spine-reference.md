# Three-Section Spine Reference — audit-2-3

This file quotes the verbatim three-section spine from `templates/review/phase-review.md` lines 175–303. The audit-overview.md template instructs the agent to produce a deliverable at `audit/{date}-{n}/overview.md` whose three sections match this spine byte-for-byte. The downstream consumer (review-fix's section parser at `templates/review/review-fix.md:15`) reads by these section headings; drift in heading wording breaks the parse contract.

## Output Format Preamble (Verbatim from phase-review.md lines 175–212)

Quoted from `.context/praxis/templates/review/phase-review.md`.

> ## Output Format
>
> Save the report to `{{spec_path}}/reviews/phase-{{phase_number}}-review.md`. If this is a re-review, save to `{{spec_path}}/reviews/phase-{{phase_number}}-re-review.md` instead (preserves the original as audit trail).
>
> The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a final decision. Do not subordinate any section to the others.

The audit-overview.md template adapts this preamble: the deliverable path is `audit/{date}-{n}/overview.md` (not the phase-review path); the "three equally prominent sections" framing carries through.

## Section 1 (Verbatim from phase-review.md lines 216–241)

Quoted from `.context/praxis/templates/review/phase-review.md`.

> ## Section 1: Code Findings
>
> Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.
>
> ### Critical (C)
> [Security vulnerabilities, data loss risks, crashes, authentication/authorization issues. Must be resolved before merging.]
>
> ### High (H)
> [Type safety violations, missing error handling, logic errors, potential bugs. Should be fixed.]
>
> ### Medium (M)
> [Pattern inconsistencies with existing code, missing edge cases, suboptimal approaches. Worth addressing.]
>
> ### Low (L)
> [Style preferences, minor optimizations, documentation improvements. These are equally actionable — do not skip.]
>
> ### Process Observations
>
> #### Common Friction Points
> [Issues reported in multiple process-reflection-*.md files across tasks in this phase]
>
> #### Effective Patterns
> [Things that consistently went well across process reflections]
>
> #### Prompt Improvement Recommendations
> [Specific prompt changes recommended based on aggregated reflections. Each recommendation cites which reflections support it and what specific template or prompt file should change.]

The audit-overview.md adapts Section 1 for the audit context:
- The audit's findings come from the synthesis layer, not directly from review of "code changes" — adapt the preamble accordingly.
- The Critical/High/Medium/Low subsections carry through verbatim; the bracketed prose adapts to audit-finding categorisation (the synthesis layer surfaces top findings; the overview elevates them by severity).
- The Process Observations subsection adapts to the audit's context: the audit doesn't have process reflections from tasks (the audit is a single one-shot run); instead, this subsection covers observations from the recon + step-2 decision + finder + verifier + synthesis flow — gates that fired, pre-filters that returned zero candidates, areas where verifier rounds reduced noise significantly. Or it can be dropped if the audit has no comparable observation surface.

The H2 heading `## Section 1: Code Findings` is byte-identical. The four H3 severity subsections (`### Critical (C)`, `### High (H)`, `### Medium (M)`, `### Low (L)`) are byte-identical.

## Section 2 (Verbatim from phase-review.md lines 245–262)

Quoted from `.context/praxis/templates/review/phase-review.md`.

> ## Section 2: Lesson Recommendations
>
> Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.
>
> ### Prescribed vs Applied Analysis
> [For each task with prescribed lessons:
> - What was prescribed (task's `lessons` array)
> - What the generator reported applying (progress session narrative)
> - Whether the code confirms or contradicts the self-report
> Note where lessons were effective or ineffective.]
>
> ### Suggested Actions
> [Specific actionable suggestions, each with rationale:]
> - New lessons: patterns observed in review not yet captured as lessons
> - Weight adjustments: increase or decrease by 1 (e.g., "Increase refactors-replace from 2 to 3, applied successfully in 3 tasks this phase")
> - Summary rewrites: if the one-liner is not clear enough to guide implementation
> - Deprecation suggestions: lesson has not been prescribed or violated across recent specs
> - Merge suggestions: two lessons cover overlapping ground

The audit-overview.md adapts Section 2 for the audit context:
- The audit doesn't operate on "tasks with prescribed lessons" — the audit operates on a CODEBASE. Replace "Prescribed vs Applied Analysis" with "Lesson Compliance Observations" (or similar), pulled from the `lessons-compliance` category's findings in the synthesis layer.
- "Suggested Actions" carries through with the same five bullet types (new lessons, weight adjustments, summary rewrites, deprecation suggestions, merge suggestions) — the audit's lesson-candidates (per the spec's tag system: `tag: lesson-candidate`) become the Suggested Actions list.

The H2 heading `## Section 2: Lesson Recommendations` is byte-identical.

## Section 3 (Verbatim from phase-review.md lines 266–298)

Quoted from `.context/praxis/templates/review/phase-review.md`.

> ## Section 3: Template Catalogue Recommendations
>
> Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.
>
> ### Task Design Assessment
> [For each task that has a task-creation-result.md handoff:
> - **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended?
> - **Prompt issues**: Were generator struggles traceable to prompt problems? Cite specific friction.
> - **Template catalogue usage**: Did the template selection match the task shape?
> - **Validations accuracy**: Were the evaluator validations correct and complete?]
>
> ### Manifest Summary
> | Task | Base Pipeline | Customisations | Template Deviations |
> |------|--------------|----------------|---------------------|
> | task-id | templates/base/standard-pipeline.yaml | N customisations | brief summary of structural deviations |
>
> ### Pattern Observations
> [Summarize recurring patterns across the phase's tasks. For each pattern category that has findings:]
>
> - **Customisation candidates**: [Templates that needed customisation in 2+ tasks -- which template, what customisation, which tasks]
> - **Context removal candidates**: [Context files unused by generators in 2+ tasks -- which files, which tasks]
> - **Optional step candidates**: [Pipeline steps skipped in 2+ tasks -- which steps, which tasks, why skipped]
> - **Handoff format candidates**: [Handoff formats that caused downstream problems -- which format, what went wrong, which tasks]
>
> ### Specific Recommendations
> [For each recommendation:]
>
> **Recommendation N** (priority: high/medium/low)
> - **Template**: path/to/template.md
> - **Change**: specific description of what to modify
> - **Evidence**: task-id-1 experienced X, task-id-2 experienced Y
> - **Rationale**: why this change would prevent the observed problems

The audit-overview.md adapts Section 3 for the audit context:
- The audit doesn't operate on tasks — replace "Task Design Assessment" with "Catalogue Coverage Observations" or analogous (drawn from the synthesis layer's pattern findings).
- "Manifest Summary" table doesn't apply directly (no tasks); replace with "Areas Audited" table summarising recon's plan and synthesis-layer counts.
- "Pattern Observations" carries through with the same bullet structure (categorised pattern findings).
- "Specific Recommendations" carries through verbatim — each recommendation names the template path, the proposed change, the evidence (which findings/synthesis observations support it), and the rationale.

The H2 heading `## Section 3: Template Catalogue Recommendations` is byte-identical.

## Final Recommendation Line (Verbatim from phase-review.md line 301)

Quoted from `.context/praxis/templates/review/phase-review.md`.

> ## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK
>
> [Rationale for recommendation]

The audit's overview deliverable closes with this exact heading. The three values (APPROVE / REQUEST_CHANGES / BLOCK) are the gate the human (or a downstream automation) reads to decide audit-fix scope.

## Byte-Identical Wording Verification Greps

After audit-overview.md is authored, run:

```bash
cd /data/projects/wp-component-editor/ && rg -F '## Section 1: Code Findings' .context/praxis/templates/generator/audit-overview.md
cd /data/projects/wp-component-editor/ && rg -F '## Section 2: Lesson Recommendations' .context/praxis/templates/generator/audit-overview.md
cd /data/projects/wp-component-editor/ && rg -F '## Section 3: Template Catalogue Recommendations' .context/praxis/templates/generator/audit-overview.md
cd /data/projects/wp-component-editor/ && rg -F '## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK' .context/praxis/templates/generator/audit-overview.md
```

Each command must return ≥1 hit. The four headings appear (probably in the template's `## Output Format` section as the deliverable's prescribed shape) byte-identically with phase-review.md.

## Anti-Drift Reminders

- The four section headings are byte-identical: Section 1 / 2 / 3 / Recommendation. Do not paraphrase. Do not insert different separators or numbering.
- The deliverable path is `audit/{date}-{n}/overview.md`, not `reviews/phase-N-review.md`. The path comes from audit-pipeline.yaml's overview-step `handoff:` field.
- The H3 severity subsections (`### Critical (C)`, etc.) are byte-identical; the bracketed prose adapts to audit context.
- The audit's overview is NOT a phase review. It's a one-shot audit deliverable mirroring the phase-review spine for downstream-consumer compatibility. The adaptation is structural mirroring, not content mirroring — the bracketed prose for each subsection adapts to the audit's context (synthesis-layer findings, not phase changes).
- The Recommendation line's three values (APPROVE / REQUEST_CHANGES / BLOCK) are the same three values; the human reading the audit's overview decides audit-fix scope with the same vocabulary as phase-review consumers.
