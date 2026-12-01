# Predecessor Briefing — audit-3-1

This file is the static-context Layer 2 of the cross-source-schema-parity three-layer defence. It quotes canonical text verbatim from Phase 2's deliverables so the generator drafts the route SKILL against the predecessor's actual output rather than memory or plan-assumption.

**Live files win**: if a quoted block disagrees with the live file when you Read it at runtime, the live file is authoritative — note the drift in your handoff.

## Phase 2 produced

Three implementation tasks landed eleven deliverables plus two composition-diagram edits. The Phase 2 review passed APPROVE with minor in-scope remediations (review-fix applied small edits: a "four" → "five" title fix; a backtick-aware H3 grep convention addition; a weight bump on `handoff-runtime-read`).

The eleven Phase 2 deliverables you will reference in the SKILL prose:

- `.context/praxis/templates/base/audit-pipeline.yaml` (audit-2-1) — nine-step pipeline definition
- `.context/praxis/templates/generator/audit-recon.md` (audit-2-2)
- `.context/praxis/templates/generator/audit-finder.md` (audit-2-2)
- `.context/praxis/templates/generator/audit-verifier.md` (audit-2-2)
- `.context/praxis/templates/generator/audit-synthesis-vertical.md` (audit-2-2)
- `.context/praxis/templates/generator/audit-synthesis-horizontal.md` (audit-2-2)
- `.context/praxis/templates/generator/audit-overview.md` (audit-2-3)
- `.context/praxis/templates/handoff/audit-finding.md` (audit-2-3)
- `.context/praxis/templates/review/audit-step2-decision.md` (audit-2-3)
- `.context/praxis/templates/review/audit-synthesis-review-decision.md` (audit-2-3)
- `.context/praxis/templates/composition-diagram.md` (audit-2-1 + audit-2-3 edits — registers all of the above)

## audit-pipeline.yaml — nine steps, verbatim

The pipeline declares nine ordered steps. The step IDs are kebab-case and downstream identifiers across the SKILL prose, the six audit-* generator templates' Output Format sections, and the two human-decision templates. Drift in step IDs anywhere = cross-source-schema-parity violation.

The nine step IDs in execution order:

1. `baseline` — `type: orchestrator` (no `model:` field). Orchestrator-run deterministic pass. Handoff: `audit/{date}-{n}/baseline/`
2. `recon` — `model: sonnet`, prompt `generator/audit-recon.md`. Handoff: `audit/{date}-{n}/recon-plan.yaml`
3. `step2-decision` — `type: human` (main-thread, no subagent). Prompt: `review/audit-step2-decision.md`. Handoff: `audit/{date}-{n}/gates/step2-decision.md`
4. `finder` — `model: sonnet`, prompt `generator/audit-finder.md`. Handoff: `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`
5. `verifier` — `model: sonnet`, prompt `generator/audit-verifier.md`. Handoff: `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md`
6. `vertical-synthesis` — `model: sonnet`, prompt `generator/audit-synthesis-vertical.md`. Handoff: `audit/{date}-{n}/syntheses/vertical/{area}.md`
7. `horizontal-synthesis` — `model: sonnet`, prompt `generator/audit-synthesis-horizontal.md`. Handoff: `audit/{date}-{n}/syntheses/horizontal/{category}.md`
8. `synthesis-review` — `type: human` (main-thread, no subagent). Prompt: `review/audit-synthesis-review-decision.md`. Handoff: `audit/{date}-{n}/gates/synthesis-review.md`
9. `overview` — `model: sonnet`, prompt `generator/audit-overview.md`. Handoff: `audit/{date}-{n}/overview.md`

## Phase 2 deviation notes worth carrying forward

From audit-2-1's generator-result-1.md, quoted verbatim:

> "One hybrid field-key choice: the `baseline` step uses `type: orchestrator` (no `model` field) to parallel `type: human`. The prompt specified this convention explicitly and offered the choice if a cleaner expression was found; none was — `type: orchestrator` is clear, consistent with `type: human`, and makes subagent-free steps visually uniform at a glance. This is the intended choice, not a deviation."

**SKILL implication**: Phase 0 in the route prose must explicitly state that it is orchestrator-run (not subagent-dispatched) and reference the `type: orchestrator` marker in audit-pipeline.yaml as the structural pin. The successor task audit-3-2 will fill in the full Phase 0 procedure; for this task (audit-3-1) the stub names the dispatch shape ("orchestrator-run, no subagent — see audit-3-2 for full procedure").

From audit-2-3's generator-result-1.md, quoted verbatim:

> "**audit-finding.md line count**: The template is 127 lines against a 60-100 line budget. The extra lines come from documenting the severity guidance table, the required-vs-optional field explanations, and the two-example structure (finder output with all fields + empty-result case). The content is load-bearing: the finder and verifier templates reference this file as the schema source, so incomplete documentation would create downstream ambiguity."

**SKILL implication**: when the SKILL prose references the finding format, point to `templates/handoff/audit-finding.md` as the schema source rather than re-stating fields inline. The SKILL is the orchestration prose, not the schema catalogue.

From audit-2-3's generator-result-1.md, quoted verbatim:

> "**No body `## Handoff Templates` or `## Review Templates` existed**: The prompt instructed to 'check whether composition-diagram.md has a `## Handoff Templates` section' and create it if absent. Neither section existed in the body catalogue (only in the `## Template Reference` subsection at the bottom). Created both new H2 sections in the body between `## Evaluator Templates` and `## Documentation Templates`, with subsection content and preamble paragraphs per the prompt's instructions."

**SKILL implication**: not directly load-bearing for audit-3-1 (the SKILL does not edit composition-diagram.md), but if successor tasks audit-3-2 or audit-3-3 need to cross-reference the catalogue, the new H2 sections exist now.

## audit-2-review outcomes worth carrying forward

The Phase 2 review approved Phase 2 (APPROVE on Decision 1; Approve weight bump for `handoff-runtime-read`; Approve catalogue authoring-conventions sections). Review-fix landed the small inline corrections cleanly.

`handoff-runtime-read` was promoted from weight 4 (core) to weight 5 (fundamental) after Phase 2 because audit-2-3's runtime read of composition-diagram.md surfaced an authoring convention (backtick-wrapped H3 paths) that the static briefing had not encoded. The lesson now binds to convention discovery as well as line-number drift.

**SKILL implication**: audit-3-1 itself does not prescribe `handoff-runtime-read` (no predecessor edits the SKILL — this task creates it). But the orchestrator-discipline section of the SKILL prose should mention that successor tasks (audit-3-2, audit-3-3, audit-4-1, audit-4-2, audit-5-1, audit-5-2) WILL edit this SKILL sequentially and must apply `handoff-runtime-read` discipline (each successor runtime-reads its predecessor's generator-result-N.md before editing the SKILL again). This is meta-prose about how Phase 3 / 4 / 5 will operate, not a direct application here.

## Trigger phrases (canonical set)

The SKILL frontmatter `description` field must contain trigger phrases for the routing protocol. Per project-plan.md Phase 3, the canonical set is:

- "run an audit"
- "audit the codebase"
- "audit `src/`"
- "deep audit"
- "code audit"

Drift in the trigger-phrase set vs the routes.md entry's description is a cross-source-schema-parity violation. Both must list the same phrases.

## routes.md insertion point

The new "Audit" section is inserted between "## Execution" (current lines 17-25) and "## Maintenance" (current line 27). It is its own H2 section, with a single bullet pointing at the audit route's SKILL.md and a description that mirrors the shape of the run-e2e entry (the closest stylistic neighbour: also a route that dispatches subagents and produces categorised output).

The routes.md file IS authoritative against the line numbers — but read the live file before editing, as the file may have shifted across phases.
