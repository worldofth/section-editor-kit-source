# Canonical Sources — audit-3-3

Layer 2 of cross-source-schema-parity for audit-3-3. Verbatim references to the four canonical sources Phase 1 + Phase 2 procedures must mirror.

**Live files win**: read each canonical file at runtime; if the live file disagrees with this briefing, the live file is authoritative.

## audit-pipeline.yaml — recon, step2-decision, finder step blocks

From `.context/praxis/templates/base/audit-pipeline.yaml` (read live; quoted for reference):

```yaml
  - step: recon
    optional: false
    model: sonnet
    prompt: generator/audit-recon.md
    context: []
    dynamic:
      lessons: path
      progress: path
    handoff: audit/{date}-{n}/recon-plan.yaml

  - step: step2-decision
    type: human
    optional: false
    prompt: review/audit-step2-decision.md
    handoff: audit/{date}-{n}/gates/step2-decision.md

  - step: finder
    optional: false
    model: sonnet
    prompt: generator/audit-finder.md
    ...
    handoff: audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md
```

Identifiers audit-3-3's prose must reference verbatim:

- Step IDs: `recon`, `step2-decision`
- Template paths: `generator/audit-recon.md`, `review/audit-step2-decision.md`
- Handoff paths: `audit/{date}-{n}/recon-plan.yaml`, `audit/{date}-{n}/gates/step2-decision.md`
- Dispatch markers: `type: human` (for step2-decision)
- Model: `sonnet` (recon dispatch model)

The `finder` block is shown so Phase 1's transition note can reference Phase 3's existence ("Phase 3 — finder wave — see audit-4-1") without authoring the procedure.

## audit-recon.md — the recon agent prompt

From `.context/praxis/templates/generator/audit-recon.md` (read live for the full template; this briefing names what Phase 1 prose references about it).

The recon agent is a `model: sonnet` subagent. Its eight H2 sections (byte-identical with audit-2-2's audit-* generator family per Phase 2 review):

- `## Your Task`
- `## Inputs You Read`
- `## Working Directory`
- `## How to Work`
- `## The No-Fix Discipline`
- `## Output Format`
- `## Do NOT`
- `## Process Reflection`

The recon agent's inputs (per its `## Inputs You Read` section — read live to verify):

- The baseline outputs at `.context/praxis/audit/{date}-{n}/baseline/*.txt`
- A representative sample of source files (the agent decides what to sample based on file inventory)
- The catalogue at `.frameworks/praxis/routes/audit/categories/index.md` and detail files
- The scope argument if provided

Phase 1 prose references the recon template by path (`templates/generator/audit-recon.md`) and names what the orchestrator dispatches without re-stating the agent's full procedure (that lives in the template).

## audit-step2-decision.md — the gate-decision script

From `.context/praxis/templates/review/audit-step2-decision.md` (read live for the full template). It has three sequential `## Decision N:` H2 sections (per audit-2-3's customisation note: matched human-decision.md's three-decision shape).

The three decision contexts:

- **Decision 1: Areas** — approve area splits, request changes, or cancel
- **Decision 2: Categories per area** — approve category assignments, request changes, or cancel
- **Decision 3: Effort estimates** — approve estimates, request changes, or cancel

Each decision has `### Options` (APPROVE / REQUEST_CHANGES / CANCEL) and `### Response Format (Decision N)` (the human's reply structure).

Phase 2 prose references this template by path and names the three decisions in order. It does NOT re-author the per-decision options (the template owns that).

## spec.md — Phase 1, Phase 2 architecture

From `.context/praxis/specs/audit-route/spec.md` § Architecture Overview (read live for full prose):

**Phase 1 — Recon**: "A single agent reads the deterministic baseline plus a small representative sample of source files, then produces a proposed plan: a YAML structure naming areas (path, suggested category set, cross-cutting flag, effort estimate, reasoning) plus a markdown rendering of the same data for human review."

**Phase 2 — Step-2 human-decision gate**: "Structured-edit interface presenting the markdown rendering as the primary surface, with the YAML tree as canonical form. The human approves, modifies scope, reshapes splits, adds/removes categories, or cancels. The decision writes back to the canonical YAML and is recorded in the manifest."

From § Requirements (read live):

> "The route loads the catalogue from `.frameworks/praxis/routes/audit/categories/`, dispatches a recon agent that reads the baseline plus a small source sample to propose an audit plan (areas, per-area category sets, per-area cross-cutting flags, effort estimates), and presents the plan via a structured human-decision gate that allows scope adjustment, area splits/merges, and category additions/removals."

Phase 1 and Phase 2 prose paraphrases these requirements but cites the spec section anchor (`spec.md § Architecture Overview Phase 1` / `Phase 2`) where it adds load-bearing constraint detail.

## work-next anchors (carried forward from audit-3-1)

audit-3-1 added the Orchestrator Discipline subsection citing `work-next/SKILL.md:101–102 / :287–296 / :583–592`. audit-3-3 does NOT modify the Orchestrator Discipline section; the Phase 1 + Phase 2 prose references the inherited discipline implicitly ("the orchestrator never reads recon-plan content — see § Orchestrator Discipline").

## audit-3-2's Phase 0 procedure as structural reference

Read audit-3-2's expanded Phase 0 section to mirror its writing style:

- Bash blocks: triple-backtick, `bash` language tag, `cd /data/projects/wp-component-editor/ && ...` prefix
- Sub-headings inside the per-phase H2: typical praxis-route style uses `### Sub-step` H3s for procedural sub-steps. audit-3-2 likely used H3 sub-headings for "Audit folder creation", "Baseline commands", "Git churn", "File inventory", "Manifest initialisation".
- Paragraph length: 2–4 sentences typical; bash blocks broken out separately

Phase 1 likely sub-headings: "Recon agent dispatch", "Recon outputs", "Orchestrator role in Phase 1", "Manifest update after Phase 1".

Phase 2 likely sub-headings: "Main-thread dispatch (no subagent)", "Three sequential decisions", "Manifest update after Phase 2", "Cancellation path".

These are suggested; the generator's judgement on sub-heading granularity is acceptable so long as the section reads like audit-3-2's Phase 0.

## Manifest top-level field names (carried forward from audit-3-2)

audit-3-2 already named the seven manifest top-level fields: `audit_id`, `created`, `scope`, `status`, `phases`, `agents_dispatched`, `gates`. audit-3-3's Phase 1 + Phase 2 prose references these field names for manifest-update prose (adding entries to `agents_dispatched` after Phase 1; populating `scope.areas` and adding to `gates` after Phase 2).

## Pin sentence (preserved from audit-3-1)

The pin sentence "This route's step IDs, handoff paths, and template references mirror `.context/praxis/templates/base/audit-pipeline.yaml`; any drift is a finding" remains near the top of SKILL.md. audit-3-3 does not touch it.

## Working-directory prefix discipline

Bash blocks in Phase 1 + Phase 2 prose prefix `cd /data/projects/wp-component-editor/ && ...` per the standard praxis-route discipline. The reality-test bash invocations (running the recon dry run) use the same prefix.
