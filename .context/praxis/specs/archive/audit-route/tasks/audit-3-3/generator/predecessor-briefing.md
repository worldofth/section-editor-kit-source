# Predecessor Briefing — audit-3-3

This file is the static Layer 2 of cross-source-schema-parity AND the load-bearing entry for `handoff-runtime-read`. Two predecessors (audit-3-1 and audit-3-2) have BOTH edited the SKILL.md you continue to Edit. The latest-predecessor rule applies: when audit-3-1's and audit-3-2's outputs differ on convention, audit-3-2's pattern wins as more recent.

**Live files win**: read audit-3-1's AND audit-3-2's actual handoffs at runtime. This briefing was authored at task-creation time; convention drift between briefing and runtime is the discovery the runtime-read protocol surfaces.

## audit-3-1 produced

audit-3-1 created the route shell at `.frameworks/praxis/routes/audit/SKILL.md`. The shell contains frontmatter, philosophy/pin paragraphs, nine `## Phase N: <name>` sections (each originally STUBBED), `## Orchestrator Discipline` citing work-next anchors, `## Output Files` tree, `## What You Do NOT Do`, `## Committing After Completion`, `## Communication Style`. audit-3-1 also edited `.frameworks/praxis/routes.md` to add a new `## Audit` section.

## audit-3-2 produced

audit-3-2 expanded the Phase 0 stub into the full deterministic-baseline procedure. The Phase 0 section now contains: audit-folder creation with `{YYYY-MM-DD}-{n}` suffix, verbatim baseline commands from commands.json, git churn commands, file inventory `find` with four exclusions, manifest initialisation per spec § Data Models. audit-3-2 also added wall-clock and failure-as-finding notes.

audit-3-2 did NOT touch Phase 1, Phase 2, or any other section.

## Mandatory runtime reads (load-bearing — do not skip)

Before editing SKILL.md, execute in order:

1. **Read `.context/praxis/specs/audit-route/tasks/audit-3-1/handoffs/generator-result-1.md`** (or the highest-numbered iteration that passed). Note any audit-3-1 deviations affecting Phase 1 / 2 stub headings.

2. **Read `.context/praxis/specs/audit-route/tasks/audit-3-2/handoffs/generator-result-1.md`** (or the highest-numbered iteration that passed). Note any audit-3-2 conventions: bash-block format, working-directory prefix style, paragraph length, sub-heading conventions. Mirror these in your Phase 1 + Phase 2 procedures so the route's per-phase sections feel uniform.

3. **`ls .frameworks/praxis/routes/audit/SKILL.md`** to confirm presence.

4. **Read `.frameworks/praxis/routes/audit/SKILL.md` in full**. Note:
   - Current line ranges of `## Phase 0:` (now expanded by audit-3-2), `## Phase 1: <name>` heading, `## Phase 2: <name>` heading, and `## Phase 3: <name>` heading (Phase 3 still stubbed)
   - The exact stub text inside Phase 1 and Phase 2 sections (likely a one-to-three-paragraph description plus "Full procedure: see `audit-3-3`" forward references)
   - audit-3-2's Phase 0 procedure as the structural reference for your Phase 1 + Phase 2 sections — match the writing style, bash-block format, sub-heading conventions
   - The pin sentence near the top — confirm presence

5. **Read `.context/praxis/templates/base/audit-pipeline.yaml`** (or at least the `recon`, `step2-decision`, and `finder` step blocks) — canonical source for step IDs, handoff paths, and dispatch types.

6. **Read `.context/praxis/templates/generator/audit-recon.md` in full** — the recon agent's prompt. Phase 1 dispatches a subagent using this prompt; your Phase 1 prose references the template by path and names what the subagent does.

7. **Read `.context/praxis/templates/review/audit-step2-decision.md` in full** — the step-2 decision-gate script. Phase 2 prose references this template by path and names the three sequential decisions it presents.

8. **Read `.context/praxis/specs/audit-route/spec.md`** § Architecture Overview Phase 1 and Phase 2 sections; § Requirements (route invocability, optional scope arg, recon agent reads baseline + sample); § Acceptance Criteria (orchestrator-never-reads-handoff invariant; recon-plan.yaml + .md produced; gate decision recorded at gates/step2-decision.md).

9. **Read the four static context files for this task** (this file + canonical-sources.md + cross-source-parity-table.md + reality-test-protocol.md).

10. **Read `.context/praxis/lessons/handoff-runtime-read.md` AND `.context/praxis/lessons/test-failures-never-out-of-scope.md`** — both prescribed. Internalise.

11. **Read the handoff templates** (`generator-result.md`, `process-reflection.md`).

## audit-3-1 and audit-3-2 deviation notes worth knowing

(Filled at runtime — copy from the two handoffs. Note specifically: did audit-3-1 use `## Phase 1: Recon` or `## Phase 1: <other>`? Did audit-3-2 establish a sub-heading convention inside its Phase 0 procedure that audit-3-3 should mirror?)

The known convention from audit-2-1 (carried into audit-3-1's SKILL): `type: orchestrator` for Phase 0 dispatch shape. The parallel: `type: human` for Phase 2 (step-2 gate) AND Phase 7 (synthesis-review). audit-3-3's Phase 2 procedure names `type: human` verbatim and explains the main-thread (no subagent) dispatch shape.

## What Phase 1 (Recon) covers

The Phase 1 procedure to author covers:

### Recon agent dispatch

Phase 1 dispatches a single subagent via the Task tool. The subagent's prompt is `.context/praxis/templates/generator/audit-recon.md`. The subagent's inputs:

- The baseline outputs at `.context/praxis/audit/{date}-{n}/baseline/*.txt`
- A small sample of source files (the audit-recon.md template names the sampling strategy; the SKILL prose names which baseline files the recon reads)
- The catalogue at `.frameworks/praxis/routes/audit/categories/` (the 14 starter categories from Phase 1; audit-recon's prompt instructs it to read the catalogue index)
- The scope argument if provided (e.g., `audit src/` → scope: `src/`); otherwise the recon proposes whole-project scope

### Recon agent outputs

The subagent produces two artefacts:

- **`audit/{date}-{n}/recon-plan.yaml`** — canonical-form proposed audit plan. Structure (per spec § Data Models, slightly extended for the recon scope):

  ```yaml
  audit_id: 2026-05-11-1
  generated: 2026-05-11T14:30:00Z
  proposed_scope:
    argument: "src/" | null
  areas:
    - name: <area-slug>
      path: <relative path>
      categories: [<category-id>, ...]
      cross_cutting: true | false
      effort_estimate: small | medium | large
      reasoning: "<one-paragraph rationale>"
  ```

- **`audit/{date}-{n}/recon-plan.md`** — human-readable markdown rendering of the same data. Used as the primary surface for the Phase 2 decision gate.

### Orchestrator discipline in Phase 1

The orchestrator dispatches the recon agent, waits for the handoff to land at the canonical path, verifies the handoff file exists, records the dispatch in the manifest's `agents_dispatched` array, and advances to Phase 2. The orchestrator does NOT read recon-plan content — Phase 2's gate prose reads the .md surface for the human's review, but that is a main-thread human-decision dispatch, not orchestrator content-read.

Manifest update after Phase 1:

```yaml
agents_dispatched:
  - agent_id: recon
    role: recon
    handoff: audit/{date}-{n}/recon-plan.yaml
    status: complete
phases:
  - phase: 0  # from audit-3-2's procedure
    status: complete
    started: ISO
    completed: ISO
  - phase: 1
    status: complete
    started: ISO
    completed: ISO
```

## What Phase 2 (Step-2 Human-Decision Gate) covers

The Phase 2 procedure to author covers:

### Main-thread dispatch (no subagent)

Phase 2 is `type: human` per audit-pipeline.yaml — the orchestrator runs it in the main conversation thread. The orchestrator reads the audit-step2-decision.md template, presents the recon plan's .md rendering, walks the human through three sequential decisions, records the human's responses to `audit/{date}-{n}/gates/step2-decision.md`.

### Three sequential decisions

Per audit-step2-decision.md template, the three decisions in order:

- **Decision 1: Areas** — approve the proposed areas, modify (split/merge/rename), or cancel the audit
- **Decision 2: Categories per area** — approve category assignments, add/remove categories per area, or cancel
- **Decision 3: Effort estimates** — approve estimates, adjust them, or cancel

Each decision's options: APPROVE / REQUEST_CHANGES (with re-dispatch) / CANCEL.

### Manifest update after Phase 2

```yaml
scope:
  source: human-supplied | recon-proposed
  argument: "..." | null
  areas:
    - name: react-editor
      path: src/
      categories: [...]
      cross_cutting: true
      effort_estimate: medium
gates:
  - gate: human-decision-step2
    status: approved | revised | cancelled
    timestamp: ISO
    decision_path: gates/step2-decision.md
phases:
  - phase: 2
    status: complete
    started: ISO
    completed: ISO
```

The `scope.areas` array is populated by Phase 2's decisions (not by Phase 0 or Phase 1 — recon proposes, the human decides).

### Cancellation path

If the human cancels at any of the three decisions, the orchestrator updates `manifest.status: aborted`, records the cancellation timestamp, and stops the audit. No further phases dispatch. Cancellation is a documented endpoint, not an error.

## What you are NOT authoring in this task

- Phase 3 (finder wave) procedure — audit-4-1
- Phase 4 (verifier pass) procedure — audit-4-2
- Phases 5–8 procedures — audit-5-1 + audit-5-2
- audit-recon.md or audit-step2-decision.md template content — audit-2-2 and audit-2-3 own these; you reference them by path but do not edit them
- routes.md — audit-3-1 already inserted the `## Audit` section
- audit-pipeline.yaml — audit-2-1 owns it

Scope discipline: Edit `## Phase 1:` and `## Phase 2:` sections of `.frameworks/praxis/routes/audit/SKILL.md`. Plus the reality-test produces `.context/praxis/audit/{YYYY-MM-DD}-1/` artefacts (allowed scope output). Nothing else.
