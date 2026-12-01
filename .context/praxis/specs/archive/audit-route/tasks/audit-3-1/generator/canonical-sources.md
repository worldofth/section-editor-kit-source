# Canonical Sources — audit-3-1

This file quotes verbatim text from the canonical sources the SKILL.md must mirror. Layer 2 of the three-layer cross-source-schema-parity defence: draft against quoted text, not memory.

**Live files win**: if a quoted block disagrees with the live file when you Read it at runtime, the live file is authoritative — note the drift in your handoff.

## work-next/SKILL.md frontmatter shape

The praxis-route frontmatter convention. Read the live `.frameworks/praxis/routes/work-next/SKILL.md` at runtime to confirm. The shape:

```yaml
---
name: <route-name>
description: <one-paragraph summary plus trigger phrases at the end>
user-invocable: true
argument-hint: <argument hint string or omit if no arguments>
model: opus
effort: max
---
```

`user-invocable: true` — set when the route is callable via natural-language trigger phrases through `.frameworks/README.md`'s routing protocol. The audit route is user-invocable.

`argument-hint: <scope-argument>` — the audit route accepts an optional scope argument naming a directory or glob (e.g., `src/`). The hint should signal this is optional.

`model: opus` — orchestrator routes that coordinate multi-agent pipelines run on opus per existing convention (work-next, create-next-task, create-spec). The audit's orchestration is heavier than work-next's (dozens of finder dispatches plus two human-decision gates), so opus is the right call.

`effort: max` — long-running, complex orchestration. Same as work-next.

## work-next orchestrator-discipline citations (quote verbatim in SKILL prose)

The audit route inherits work-next's orchestrator discipline verbatim. The SKILL's Orchestrator Discipline subsection must cite the two work-next anchors below; read the live file to copy the surrounding context if you need more than the headline sentences.

**work-next/SKILL.md:101–102** establishes the orchestrator-passes-paths discipline as the headline shape. The audit's orchestrator inherits this verbatim — finder, verifier, synthesis, and overview agents read paths from the manifest, not handoff content.

**work-next/SKILL.md:583–592** is the "what you do NOT do" section that lists the orchestrator's negative-instruction list. Headline: "You do not read handoff artifact content. You verify the handoff file exists, extract metadata, and pass the path to downstream steps." Quote this verbatim in the audit SKILL's Orchestrator Discipline subsection, citing the work-next line range.

**work-next/SKILL.md:287–296** is the wave-based parallel dispatch pattern. The audit's Phase 3 (finder wave) and Phase 4 (verifier wave) will inherit this pattern — multiple Task tool calls in one message, wait for all to complete, advance to the next wave. audit-3-1 stubs Phase 3 / Phase 4 and audit-4-1 / audit-4-2 fill them in; the SKILL prose names the inherited pattern in the Phase 3 stub.

When citing these line numbers in the audit SKILL prose, write them as `work-next/SKILL.md:101–102` (en-dash, no spaces) to match the existing convention in project-plan.md and the spec.

## routes.md insertion shape

Read `.frameworks/praxis/routes.md` at runtime to see the current state. The shape for the new "## Audit" section:

```markdown
## Audit

Routes for running a deep audit of the codebase, surfacing structural, quality, and convention findings.

- [audit](routes/audit/SKILL.md) — <description paragraph naming the route's purpose, how it works at a high level, what artefact it produces, and its trigger phrases at the end>. Trigger phrases: "run an audit", "audit the codebase", "audit `src/`", "deep audit", "code audit".
```

The description paragraph should be 4–6 sentences. Mirror the shape of the run-e2e entry (lines 25 in the current routes.md): it names what the route does, what its main flow is, what it produces, when to use it, and ends with trigger phrases. The audit entry follows the same shape.

Insertion point: between current `## Execution` (lines 17–25) and `## Maintenance` (line 27). Read the live file at runtime to confirm the line numbers — Phase 2 did not touch routes.md so the lines should be stable, but verify.

## audit-pipeline.yaml step entries (read in full at runtime)

At runtime, Read `.context/praxis/templates/base/audit-pipeline.yaml` in full. The pipeline's nine step entries are the authoritative source for step IDs and handoff paths. The SKILL prose must reference them verbatim; the cross-source-parity-table.md context file enumerates the parity claims you will need to make in the Acceptance Reasoning section.

## Communication style reference

End the SKILL with:

```markdown
## Communication Style

Read and follow `.frameworks/praxis/references/communication-style.md`.
```

This is the standard ending for praxis-route SKILLs. Verbatim from work-next/SKILL.md and create-next-task/SKILL.md.

## SKILL top-level section ordering (structural pattern)

The praxis-route SKILL shape, in order:

1. Frontmatter (between `---` delimiters)
2. One-line role / philosophy statement (after the frontmatter)
3. `## Context Loading on Startup` — what the orchestrator reads at the start of an audit run (manifest, baseline, recon plan, gate decisions, etc.)
4. `## <Process or Phase 0 ... Phase 8>` sections — the nine-phase pipeline procedure (audit-3-1 stubs all nine; audit-3-2 and audit-3-3 fill in Phase 0 / 1 / 2; later phases fill in 3–8)
5. `## Orchestrator Discipline` — verbatim citations of work-next:101–102 and :583–592
6. `## Output Files` — what an audit run produces under `.context/praxis/audit/{date}-{n}/`
7. `## What You Do NOT Do` — negative-instruction list (inherited from work-next's shape, adapted for the audit's surface: orchestrator never reads handoff content; orchestrator never modifies source code; orchestrator dispatches via the Task tool, not direct file writes)
8. `## Committing After Completion` (optional — depends on whether the audit run produces a commit; the spec says audit folders are git-tracked by default, so a brief commit-message-convention paragraph is appropriate)
9. `## Communication Style` — reference to communication-style.md

This is the shape audit-3-1 lays down as the route-shell. Subsections inside the per-phase H2s are stubbed with one-paragraph descriptions plus "see audit-3-2 / audit-3-3 / audit-4-1 / audit-4-2 / audit-5-1 / audit-5-2 for full procedure" forward references where successors will fill in detail.

## Output-Files section content (audit-3-1 authors this in full)

The Output Files section is one place audit-3-1 can author in full (rather than stub for successors), because the per-audit output tree is fully defined by spec.md § Acceptance Criteria. The shape:

```
.context/praxis/audit/{YYYY-MM-DD}-{n}/
├── manifest.yaml          # On-disk audit-run state; orchestrator re-reads as needed
├── baseline/              # Phase 0 outputs (type-check, lint, build, file inventory, git churn)
├── recon-plan.yaml        # Phase 1 output (canonical form)
├── recon-plan.md          # Phase 1 output (human-readable rendering)
├── gates/
│   ├── step2-decision.md      # Phase 2 human-decision record
│   └── synthesis-review.md    # Phase 7 human-decision record
├── areas/{area}/handoffs/
│   ├── finder-{category}.md   # Phase 3 outputs (per area, per category)
│   └── verifier-{category}.md # Phase 4 outputs (per finder)
├── syntheses/
│   ├── vertical/{area}.md     # Phase 5 outputs (per area)
│   └── horizontal/{category}.md # Phase 6 outputs (per cross-cutting category)
└── overview.md           # Phase 8 output — single overview with three-section spine
```

The {date}-{n} suffix: `{YYYY-MM-DD}-{n}` where {n} is a same-day sequence suffix (1, 2, 3...) computed by listing existing `{YYYY-MM-DD}-*` folders and incrementing.

## Project-bound by design — Phase Po skip rationale

This route is praxis-framework content authored AT this project FOR this project's audit workflow. The SKILL prose will name this project's commands (`npm run type-check`, `npm run lint`, `npm run build`, `git log`) verbatim. The deliverable is project-bound by design — Phase Po (Portability Grep) in the evaluator is skipped with the documented rationale per `evaluator/prompt-markdown-only.md`'s skip-rationale contract. The skip-rationale must:

1. Name the deliverable's path and what it is
2. Name the project-bound framing
3. List the categories of expected project-identifier hits
4. State the trade-off (flood vs allowlist) that makes the skip the right call
5. Claim exemption from `three-layered-portability-discipline`

The evaluator prompt already contains this skip-rationale section verbatim; audit-3-1's generator does not need to author it.
