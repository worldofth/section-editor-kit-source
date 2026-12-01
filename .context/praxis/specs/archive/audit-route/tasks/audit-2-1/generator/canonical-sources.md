# Canonical Sources — audit-2-1

This file lists every external file the generator references or makes claims about. Run `ls` on each path before authoring; any missing source is a stop-and-flag condition.

## Pattern Sources (Read in Full Before Authoring)

- `.context/praxis/templates/base/standard-pipeline.yaml` — field shape for agent steps
- `.context/praxis/templates/base/review-pipeline.yaml` — `type: human` convention
- `.context/praxis/templates/base/evaluator-first-pipeline.yaml` — full base-pipeline vocabulary reference
- `.context/praxis/templates/composition-diagram.md` lines 15–24 — Pipeline Types section to append to
- `.frameworks/praxis/references/task-folder-schema.md` — pipeline-YAML field reference

## Spec Sources (Read Sections Named)

- `.context/praxis/specs/audit-route/spec.md` § Architecture Overview (nine phases), § Data Models (manifest shape), § Acceptance Criteria (orchestrator-never-reads-handoff-content discipline)
- `.context/praxis/specs/audit-route/project-plan.md` § Phase 2 / audit-2-1

## Lesson Sources (Read in Full)

- `.context/praxis/lessons/cross-source-schema-parity.md` — the prescribed lesson; internalise the three-layered defence before authoring

## Handoff Template Sources (Always Required)

- `.context/praxis/templates/handoff/generator-result.md` — schema for `handoffs/generator-result-N.md`
- `.context/praxis/templates/handoff/process-reflection.md` — schema for `handoffs/process-reflection-generator.md`

## Deliverable Paths (Output)

- `.context/praxis/templates/base/audit-pipeline.yaml` — new file
- `.context/praxis/templates/composition-diagram.md` — edited (Pipeline Types section appended; opening sentence count updated)

## Pre-Authoring `ls` Probes

Per the base template's pre-authoring checks, confirm each source exists before drafting. Run these in isolated turns (per the Bash probe batch-isolation note); non-zero exits should not cancel sibling Reads.

```bash
cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/base/standard-pipeline.yaml .context/praxis/templates/base/review-pipeline.yaml .context/praxis/templates/base/evaluator-first-pipeline.yaml
cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/composition-diagram.md
cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/references/task-folder-schema.md
cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/cross-source-schema-parity.md
cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/handoff/generator-result.md .context/praxis/templates/handoff/process-reflection.md
```

Expected: each `ls` succeeds (zero exit, file path returned). Any failure means the source has moved or been renamed since the task was authored; stop and flag in the handoff before drafting against potentially-stale references.

## Live-Files-Win Override

Anything quoted in `predecessor-briefing.md` is a transcription of the source at task-authoring time. If the live source has changed since then, the live source wins. Note the divergence in your handoff and proceed against the live content.
