# Canonical Sources — audit-2-3

This file lists every external file the generator references or makes claims about. Run `ls` on each path before authoring.

## Inheritance and Structural Sources

- `.context/praxis/templates/generator/audit.md` — parent for audit-overview.md
- `.context/praxis/templates/review/phase-review.md` lines 175–303 — three-section spine canonical source
- `.context/praxis/templates/review/human-decision.md` — three-gate structural source for the two human-decision templates
- `.context/praxis/templates/handoff/generator-result.md` — YAML+frontmatter shape source for handoff/audit-finding.md

## Predecessor Sources (Read at Runtime)

- `.context/praxis/specs/audit-route/tasks/audit-2-1/handoffs/generator-result-*.md` (latest) — audit-pipeline.yaml + composition-diagram first-edit handoff
- `.context/praxis/specs/audit-route/tasks/audit-2-2/handoffs/generator-result-*.md` (latest) — five audit-* generator templates handoff

## Sibling Audit-* Templates (Schema-Parity References)

- `.context/praxis/templates/generator/audit-recon.md`
- `.context/praxis/templates/generator/audit-finder.md` (recommend reading in full — most schema-heavy)
- `.context/praxis/templates/generator/audit-verifier.md`
- `.context/praxis/templates/generator/audit-synthesis-vertical.md`
- `.context/praxis/templates/generator/audit-synthesis-horizontal.md`

## Pipeline YAML Source

- `.context/praxis/templates/base/audit-pipeline.yaml` — step IDs + handoff path patterns

## Composition-Diagram (Edit Target)

- `.context/praxis/templates/composition-diagram.md` — second edit of Phase 2; read AT RUNTIME because audit-2-1 already edited it

## Spec Sources (Read Sections Named)

- `.context/praxis/specs/audit-route/spec.md` § Architecture Overview (Phases 2, 7, 8), § Data Models (finding format YAML)
- `.context/praxis/specs/audit-route/project-plan.md` § Phase 2 / audit-2-3

## Lesson Sources (Read in Full)

- `.context/praxis/lessons/handoff-runtime-read.md` — prescribed lesson; load-bearing because composition-diagram.md was edited by audit-2-1
- `.context/praxis/lessons/cross-source-schema-parity.md` — prescribed lesson

## Handoff Template Sources (Always Required)

- `.context/praxis/templates/handoff/generator-result.md` — schema for `handoffs/generator-result-N.md`
- `.context/praxis/templates/handoff/process-reflection.md` — schema for `handoffs/process-reflection-generator.md`

## Deliverable Paths (Output)

- `.context/praxis/templates/generator/audit-overview.md` — new
- `.context/praxis/templates/handoff/audit-finding.md` — new
- `.context/praxis/templates/review/audit-step2-decision.md` — new
- `.context/praxis/templates/review/audit-synthesis-review-decision.md` — new
- `.context/praxis/templates/composition-diagram.md` — edited (five surfaces)

## Pre-Authoring `ls` Probes

Run in isolated turns:

```bash
cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/generator/audit.md .context/praxis/templates/review/phase-review.md .context/praxis/templates/review/human-decision.md .context/praxis/templates/handoff/generator-result.md
cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/base/audit-pipeline.yaml .context/praxis/templates/generator/audit-recon.md .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md .context/praxis/templates/generator/audit-synthesis-vertical.md .context/praxis/templates/generator/audit-synthesis-horizontal.md
cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/composition-diagram.md
cd /data/projects/wp-component-editor/ && ls .context/praxis/specs/audit-route/tasks/audit-2-1/handoffs/ .context/praxis/specs/audit-route/tasks/audit-2-2/handoffs/
cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/handoff-runtime-read.md .context/praxis/lessons/cross-source-schema-parity.md
```

Expected: each `ls` succeeds. If audit-pipeline.yaml or any audit-2-2 template is missing, the predecessor has not landed — stop and flag.

```bash
cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/generator/audit-overview.md .context/praxis/templates/handoff/audit-finding.md .context/praxis/templates/review/audit-step2-decision.md .context/praxis/templates/review/audit-synthesis-review-decision.md 2>&1
```

Expected: all four FAIL. If any pre-exist, a partial prior run is in progress; coordinate with the user.

## Composition-Diagram Section Anchor Discovery (Run Before Editing)

```bash
cd /data/projects/wp-component-editor/ && rg -n '^## ' .context/praxis/templates/composition-diagram.md
```

This returns the live H2 section list with line numbers. Confirm:
- `## Pipeline Types` exists (audit-2-1 added the audit-pipeline entry here)
- `## Generator Templates` exists (you add six subsections here)
- `## Evaluator Templates` exists (untouched)
- `## Handoff Templates` may or may not exist (you create if absent)
- `## Review Templates` may or may not exist (you create if absent)
- A Template Reference list at the bottom (look for an H2 like `## Template Reference` or similar)

```bash
cd /data/projects/wp-component-editor/ && rg -n '^### ' .context/praxis/templates/composition-diagram.md | head -40
```

Returns the H3 subsection list with line numbers. Find:
- `### generator/playwright-deliberate-regression-audit.md` — your six audit-* generator subsections insert immediately AFTER this entry's last line.

Run these greps BEFORE writing the Edit calls; the line numbers ARE the insertion anchors.

## Live-Files-Win Override

Anything quoted in `predecessor-briefing.md` and `three-section-spine-reference.md` is a transcription at task-authoring time. If the live source has changed, the live source wins. Note divergence and proceed against live content.
