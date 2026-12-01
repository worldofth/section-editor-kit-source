# Canonical Sources — audit-2-2

This file lists every external file the generator references or makes claims about. Run `ls` on each path before authoring; any missing source is a stop-and-flag condition.

## Inheritance Source (Read in Full)

- `.context/praxis/templates/generator/audit.md` — parent template; every audit-* template inherits from this

## Sibling-Inheritance Precedent (Read for Structural Parallel Only)

- `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` — sibling that inherits from `generator/audit.md` and overlays domain-specific sections. Read for the pattern (inheritance sentence in opening paragraph + agent-specific sections overlaid on the parent's discipline); do not mirror its content.

## Predecessor Sources (Read at Runtime per the Inherited Predecessor-Output Pattern)

- `.context/praxis/specs/audit-route/tasks/audit-1-1/handoffs/generator-result-*.md` (latest iteration) — Phase 1 catalogue index + project-aware categories handoff
- `.context/praxis/specs/audit-route/tasks/audit-1-2/handoffs/generator-result-*.md` (latest iteration) — Phase 1 deterministic-pre-filter categories handoff
- `.context/praxis/specs/audit-route/tasks/audit-1-3/handoffs/generator-result-*.md` (latest iteration) — Phase 1 read-checkable categories handoff
- `.context/praxis/specs/audit-route/tasks/audit-2-1/handoffs/generator-result-*.md` (latest iteration) — audit-pipeline.yaml + composition-diagram first update handoff

## Catalogue Sources (Read at Least Two as Shape References)

- `.frameworks/praxis/routes/audit/categories/index.md` — full catalogue index
- `.frameworks/praxis/routes/audit/categories/dead-code.md` — example with a runnable deterministic pre-filter
- `.frameworks/praxis/routes/audit/categories/comments.md` — example with `none` pre-filter

## Pipeline YAML Source (Read in Full)

- `.context/praxis/templates/base/audit-pipeline.yaml` — the nine-step ordered pipeline definition; canonical source for step IDs and handoff path patterns

## Spec Sources (Read Sections Named)

- `.context/praxis/specs/audit-route/spec.md` § Architecture Overview (Phases 1, 3, 4, 5, 6), § Data Models (finding format, manifest shape), § Acceptance Criteria (map-then-map-then-reduce; orchestrator-never-reads-handoff)
- `.context/praxis/specs/audit-route/project-plan.md` § Phase 2 / audit-2-2 (note: project-plan's five-template enumeration is canonical; task title's "four" is a wording slip)

## Research Sources (Read in Full)

- `.context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md` — Anti-patterns section: null-finding anxiety, speculative findings, mandate-a-fix, whole-area dumps; verifier-role precedent (RepoAudit, Cloudflare, CritiCal); finder-verifier separation rationale

## Lesson Sources (Read in Full)

- `.context/praxis/lessons/cross-source-schema-parity.md` — prescribed lesson; internalise the three-layered defence

## Handoff Template Sources (Always Required)

- `.context/praxis/templates/handoff/generator-result.md` — schema for `handoffs/generator-result-N.md`
- `.context/praxis/templates/handoff/process-reflection.md` — schema for `handoffs/process-reflection-generator.md`

## Deliverable Paths (Output)

- `.context/praxis/templates/generator/audit-recon.md` — new file
- `.context/praxis/templates/generator/audit-finder.md` — new file
- `.context/praxis/templates/generator/audit-verifier.md` — new file
- `.context/praxis/templates/generator/audit-synthesis-vertical.md` — new file
- `.context/praxis/templates/generator/audit-synthesis-horizontal.md` — new file

## Forward Dependencies (NOT in This Task's Scope)

- `.context/praxis/templates/handoff/audit-finding.md` — authored by audit-2-3 (not yet present)
- `.context/praxis/templates/generator/audit-overview.md` — authored by audit-2-3 (not yet present)
- `.context/praxis/templates/review/audit-step2-decision.md` — audit-2-3
- `.context/praxis/templates/review/audit-synthesis-review-decision.md` — audit-2-3

Your audit-finder.md and audit-verifier.md templates reference `templates/handoff/audit-finding.md` by path. The path will dangle until audit-2-3 lands. This is correct intermediate state — note in your handoff that the forward reference is intentional and the dangling path will resolve when audit-2-3 ships.

## Pre-Authoring `ls` Probes

Run these in isolated turns (Bash probe batch-isolation):

```bash
cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/generator/audit.md .context/praxis/templates/generator/playwright-deliberate-regression-audit.md
cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/base/audit-pipeline.yaml
cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/audit/categories/index.md .frameworks/praxis/routes/audit/categories/dead-code.md .frameworks/praxis/routes/audit/categories/comments.md
cd /data/projects/wp-component-editor/ && ls .context/praxis/specs/audit-route/tasks/audit-1-1/handoffs/ .context/praxis/specs/audit-route/tasks/audit-1-2/handoffs/ .context/praxis/specs/audit-route/tasks/audit-1-3/handoffs/ .context/praxis/specs/audit-route/tasks/audit-2-1/handoffs/
cd /data/projects/wp-component-editor/ && ls .context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md
cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/cross-source-schema-parity.md
cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/handoff/generator-result.md .context/praxis/templates/handoff/process-reflection.md
```

Expected: each `ls` succeeds. If `audit-pipeline.yaml` is missing, audit-2-1 has not run or has not landed — stop and flag (you have no canonical step-ID source).

```bash
cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/handoff/audit-finding.md .context/praxis/templates/generator/audit-overview.md .context/praxis/templates/review/audit-step2-decision.md .context/praxis/templates/review/audit-synthesis-review-decision.md 2>&1
```

Expected: each `ls` FAILS with "No such file or directory". These are audit-2-3's deliverables and must not pre-exist before this task. If any of them already exist, a prior audit-2-3 partial run is in progress — coordinate with the user before authoring.

```bash
cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/generator/audit-recon.md .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md .context/praxis/templates/generator/audit-synthesis-vertical.md .context/praxis/templates/generator/audit-synthesis-horizontal.md 2>&1
```

Expected: each `ls` FAILS. If any of these already exist, a prior audit-2-2 partial run is in progress; coordinate with the user before overwriting.

## Live-Files-Win Override

Anything quoted in `predecessor-briefing.md` is a transcription at task-authoring time. If the live source has changed, the live source wins. Note divergence in your handoff and proceed against live content.
