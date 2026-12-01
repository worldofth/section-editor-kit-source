# Generator: audit-3-3 — Phase 1 (recon) + Phase 2 (step-2 gate) + reality-test

You are the generator for `audit-3-3`, the third and largest task of Phase 3. audit-3-1 created `.frameworks/praxis/routes/audit/SKILL.md`. audit-3-2 expanded Phase 0 into the deterministic-baseline procedure. Your job is to **expand the Phase 1 (recon) and Phase 2 (step-2 gate) stubs into full procedures, then run a reality-test recon dry run** against this codebase to validate Assumption A5.

This prompt **adapts** `.context/praxis/templates/generator/skill-implementation.md`. Read the base template first; everything below layers on top.

## Working Directory

All file operations and Bash commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Deliverables

1. **Edit existing**: `.frameworks/praxis/routes/audit/SKILL.md` — expand the `## Phase 1: <name>` and `## Phase 2: <name>` sections from stubs into full procedures.
2. **Produce reality-test artefacts**: `.context/praxis/audit/{YYYY-MM-DD}-1/` containing populated `baseline/`, `recon-plan.yaml`, `recon-plan.md`. The audit-folder is git-tracked by default per spec; the artefacts are EXPECTED scope outputs of this task.
3. **Record reality-test outcome and A5 status update** in the generator handoff's `## Reality-Test Execution Notes` section.

No other files. No edits to routes.md, audit-pipeline.yaml, commands.json, spec.md (the documentation step handles the spec's A5 status update), audit-* templates, or composition-diagram.md — unless the reality-test surfaces a bug requiring an in-scope fix (per `test-failures-never-out-of-scope`).

## Predecessor Output Runtime-Read Protocol (load-bearing)

**This is a load-bearing application of `handoff-runtime-read` (weight 5).** TWO predecessors have edited the SKILL.md you continue to Edit. The latest-predecessor rule applies: when audit-3-1's and audit-3-2's conventions differ, audit-3-2's pattern wins as more recent.

Execute in order:

1. **Read `.context/praxis/specs/audit-route/tasks/audit-3-1/handoffs/generator-result-1.md`** (highest passed iteration). Note: SKILL section names; pin sentence wording; Output Files tree structure; routes.md insertion.

2. **Read `.context/praxis/specs/audit-route/tasks/audit-3-2/handoffs/generator-result-1.md`** (highest passed iteration). Note: Phase 0 procedure structure; bash-block format conventions; sub-heading granularity (H3 sub-sections inside Phase 0?); manifest-update prose style. Your Phase 1 + Phase 2 procedures should mirror audit-3-2's stylistic choices.

3. **`ls .frameworks/praxis/routes/audit/SKILL.md`** to confirm.

4. **Read `.frameworks/praxis/routes/audit/SKILL.md` in full**. Note:
   - Phase 0 section's full procedure as your structural reference
   - Exact heading text of `## Phase 1: <name>` and `## Phase 2: <name>` (case, punctuation — match byte-for-byte in Edit's `old_string`)
   - Exact stub content inside each (audit-3-1 wrote these; likely "Full procedure: see `audit-3-3`")
   - The boundary lines: `## Phase 1: <name>` heading line, `## Phase 2: <name>` heading line, `## Phase 3: <name>` heading line — your Edits replace content between the headings, leaving the headings intact
   - Pin sentence presence near the top

5. **Read `.context/praxis/templates/base/audit-pipeline.yaml`** — confirm `recon`, `step2-decision`, `finder` step blocks.

6. **Read `.context/praxis/templates/generator/audit-recon.md` in full** — the recon agent's prompt. You reference it by path in the Phase 1 dispatch prose.

7. **Read `.context/praxis/templates/review/audit-step2-decision.md` in full** — the three-decision gate script. You reference its three decisions in Phase 2 prose.

8. **Read `.context/praxis/specs/audit-route/spec.md`** §§ Architecture Overview Phase 1 + Phase 2, Requirements (route invocability + scope arg + recon dispatch shape), Acceptance Criteria (orchestrator-never-reads-handoff invariant; recon-plan.yaml + .md produced; gate decision recorded), § Assumption Validation Log row A5.

9. **Read the four static context files** (predecessor-briefing.md + canonical-sources.md + cross-source-parity-table.md + reality-test-protocol.md).

10. **Read prescribed lessons**:
    - `.context/praxis/lessons/handoff-runtime-read.md` (load-bearing for this Edit)
    - `.context/praxis/lessons/test-failures-never-out-of-scope.md` (applies if the reality-test surfaces a bug)

11. **Read handoff templates** (`generator-result.md`, `process-reflection.md`).

## How to Work

### Step 1: Author the Phase 1 procedure

The expanded `## Phase 1: <name>` section covers (in this approximate order):

1. **Opening paragraph**: Phase 1 dispatches a single subagent (`model: sonnet`) using the audit-recon.md template. The orchestrator dispatches via the Task tool, waits for the handoff, verifies it landed, advances. Reference `step: recon` and `generator/audit-recon.md` verbatim.

2. **Recon dispatch sub-section** (H3): the Task tool invocation, the subagent's inputs (baseline outputs at `audit/{date}-{n}/baseline/*.txt`, the catalogue at `.frameworks/praxis/routes/audit/categories/`, the scope argument or whole-project default), the subagent's prompt (the live content of `templates/generator/audit-recon.md`).

3. **Recon outputs sub-section** (H3): two artefacts land — `audit/{date}-{n}/recon-plan.yaml` (canonical form) and `audit/{date}-{n}/recon-plan.md` (human-readable rendering for Phase 2). Quote the recon-plan.yaml structure from canonical-sources.md (areas with name/path/categories/cross_cutting/effort_estimate/reasoning). The handoff path `audit/{date}-{n}/recon-plan.yaml` is from audit-pipeline.yaml verbatim.

4. **Orchestrator role in Phase 1** sub-section: the orchestrator verifies recon-plan.yaml + recon-plan.md exist at their canonical paths; updates the manifest's `agents_dispatched` array with a `role: recon` entry, status: complete, handoff path; updates `phases` array with `phase: 1` entry status: complete + timestamps. The orchestrator does NOT read recon-plan content — Phase 2's gate prose reads the .md surface in the main thread for the human review (separate from orchestrator content-read).

5. **Manifest update example** (YAML block): show the manifest fields added/updated after Phase 1 — `agents_dispatched` gains the recon entry; `phases` gains the Phase 1 entry. Mirror audit-3-2's manifest-initialisation YAML style.

6. **End the section**: a one-sentence transition naming Phase 2 as the next phase (the step-2 human-decision gate). No "Full procedure: see ..." forward reference — the audit-3-3 task IS the full procedure.

### Step 2: Author the Phase 2 procedure

The expanded `## Phase 2: <name>` section covers (approximate order):

1. **Opening paragraph**: Phase 2 is `type: human` — main-thread dispatch, no subagent. The orchestrator reads `templates/review/audit-step2-decision.md` and walks the human through three sequential decisions. Reference `step: step2-decision` and `type: human` and `review/audit-step2-decision.md` verbatim.

2. **Main-thread dispatch (no subagent)** sub-section: explain the convention — `type: human` means the orchestrator runs this step in the main conversation thread, not by dispatching a subagent via the Task tool. The pattern mirrors how the praxis review-pipeline.yaml's human-decision step works. The script the orchestrator reads is the audit-step2-decision.md template; that template's three sequential `## Decision N:` H2 sections drive the dialogue.

3. **Three sequential decisions** sub-section: name them in order:
   - **Decision 1: Areas** — approve / request changes / cancel
   - **Decision 2: Categories per area** — approve / request changes / cancel
   - **Decision 3: Effort estimates** — approve / request changes / cancel

   For each, name the option set (APPROVE / REQUEST_CHANGES / CANCEL). Don't re-author the decision shape — point to the template.

4. **Recording the decision** sub-section: the human's responses (one per decision) are recorded to `audit/{date}-{n}/gates/step2-decision.md`. Reference the path verbatim from audit-pipeline.yaml. The orchestrator writes this file from the dialogue transcript.

5. **Manifest update after Phase 2** sub-section: `scope.areas` is populated from Decision 1 + 2 outcomes; `gates` gains the human-decision-step2 entry with status approved/revised/cancelled + timestamp + decision_path; `phases` gains the Phase 2 entry status: complete + timestamps.

6. **Cancellation path** sub-section: if the human cancels at any of the three decisions, `manifest.status` becomes `aborted`, the cancellation timestamp is recorded, and the audit stops. No Phase 3 dispatch. Cancellation is a documented endpoint, not an error.

7. **End the section**: a one-sentence transition naming Phase 3 (finder wave) as the next phase. The Phase 3 stub remains in place (audit-4-1's responsibility).

### Step 3: Run the reality-test

Per `reality-test-protocol.md`, after authoring the procedures:

1. Manually execute audit-3-2's Phase 0 baseline procedure to create `.context/praxis/audit/{YYYY-MM-DD}-1/baseline/` artefacts. Run all four command groups (type-check, lint, build, git churn, file inventory).

2. Write the initial manifest at `.context/praxis/audit/{YYYY-MM-DD}-1/manifest.yaml` per spec § Data Models. Initial: `audit_id`, `created`, `scope.source: recon-proposed`, `scope.argument: null`, `scope.areas: []`, `status: in_progress`, `phases: [phase: 0 status: complete + timestamps]`, `agents_dispatched: []`, `gates: []`.

3. Dispatch the recon subagent via the Task tool. Use `subagent_type: "general-purpose"` (or equivalent) and pass the audit-recon.md template's full content as the prompt. The subagent reads its inputs and produces recon-plan.yaml + recon-plan.md at the canonical paths.

4. After the recon subagent returns, verify the two output files exist on disk:

   ```bash
   cd /data/projects/wp-component-editor/
   ls .context/praxis/audit/$(date -I)-1/recon-plan.yaml
   ls .context/praxis/audit/$(date -I)-1/recon-plan.md
   ```

5. Read the recon-plan.md briefly (this is the reality-test reader role — not the audit orchestrator role; the discipline split is documented in reality-test-protocol.md). Assess:
   - Are areas sensibly scoped?
   - Do categories per area match the catalogue?
   - Is the reasoning legible?
   - Any obvious gaps?

6. Update the manifest with the Phase 1 entry (agents_dispatched + phases.phase: 1).

7. **DO NOT** run Phase 2 (the human-decision gate) — the reality-test stops after Phase 1.

### Step 4: Update Assumption A5

Per spec § Assumption Validation Log row A5: "Recon agent can produce a usable plan from baseline + sample without reading whole codebase."

Based on the dry run, name A5's new status in your handoff:

- **Confirmed** if the recon plan is structurally sound and the areas/categories/effort make sense
- **Refined** if the plan is broadly usable but has notable gaps (capture what would improve it)
- **Invalidated** if the recon output is fundamentally unusable (capture why)

The documentation step (using deviation.md) handles the spec.md update — you only record the verdict and rationale in the handoff.

### Step 5: In-scope fix discipline (test-failures-never-out-of-scope)

If the reality-test surfaces a bug in:
- audit-3-1's SKILL prose → fix it in scope (Edit SKILL.md)
- audit-3-2's Phase 0 procedure → fix it in scope (Edit SKILL.md)
- audit-recon.md template → fix it in scope (Edit `.context/praxis/templates/generator/audit-recon.md`) — cross-task-boundary fix, but the lesson supersedes
- A fundamental design issue → flag in the handoff's `## Deviations` section as Critical for human review (the task has `requires_human_review: true`)

Document every in-scope fix in the handoff's Deviations section with file path + line range + one-line description.

### Edit discipline

Use the Edit tool for SKILL.md modifications (the file exists). Each Edit's `old_string` must match the live SKILL.md byte-for-byte (read just before editing — runtime-read protocol). Phase 1 and Phase 2 are separate Edit calls (or one combined Edit if the stub content is contiguous; runtime-read decides).

### Cross-Source Schema Parity Directive

The 16-row parity table in `cross-source-parity-table.md` enumerates every identifier Phase 1 + Phase 2 prose must agree with a canonical source on. Draft against the table.

After authoring, run the self-check from `cross-source-parity-table.md` § Discipline. Any zero-count on a verbatim-grep identifier = correct before publishing.

### Pre-publish predecessor-artefact existence check

```bash
cd /data/projects/wp-component-editor/
ls .frameworks/praxis/routes/audit/SKILL.md
ls .context/praxis/templates/generator/audit-recon.md
ls .context/praxis/templates/review/audit-step2-decision.md
ls .context/praxis/audit/$(date -I)-1/baseline/
ls .context/praxis/audit/$(date -I)-1/recon-plan.yaml
ls .context/praxis/audit/$(date -I)-1/recon-plan.md
ls .context/praxis/audit/$(date -I)-1/manifest.yaml
git diff --stat
```

The last command should show changes to SKILL.md (and any in-scope fix files) plus new untracked files inside `.context/praxis/audit/{YYYY-MM-DD}-1/`. If other source/markdown files appear, investigate before publishing.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` Acceptance Reasoning section enumerates per-cluster claims plus the reality-test outcome. See `cross-source-parity-table.md` § Acceptance Reasoning enumeration shape for the cluster structure.

## Reality-Test Execution Notes section

Add a `## Reality-Test Execution Notes` section to your handoff (alongside the standard sections). Cover:

- Commands run for the manual Phase 0 baseline (cite each by name)
- The Task tool invocation for the recon subagent (subagent_type, prompt source)
- File paths produced
- Qualitative observations on the recon plan (areas, categories, reasoning, gaps)
- A5 status update (Confirmed / Refined / Invalidated) with rationale
- Any in-scope fixes applied (file path + line range + description)

## Boundaries

- You do not edit Phase 0 (audit-3-2 owns it), Phase 3+ (later phases own them), Orchestrator Discipline, Output Files, What You Do NOT Do, Committing, or Communication Style sections of SKILL.md.
- You do not edit routes.md, audit-pipeline.yaml, commands.json, spec.md, or composition-diagram.md.
- You may edit audit-recon.md only if the reality-test surfaces a bug requiring an in-scope fix (per test-failures-never-out-of-scope). Document the fix in Deviations.
- You do not run Phase 2 (the human-decision gate) during the reality-test.
- You do not run Phase 3 / Phase 4 / Phase 5+ — those aren't implemented yet.
- You do not commit changes. The orchestrator commits after all agents complete.
- You do not spawn sub-agents BEYOND the single recon subagent the reality-test requires. The recon dispatch is part of executing the procedure, not a parallel research task.

## Output Format

Write `handoffs/generator-result-1.md` per `.context/praxis/templates/handoff/generator-result.md`. Sections:

1. **What was implemented** — Phase 1 + Phase 2 procedures authored; reality-test executed; A5 status update
2. **Files changed** — `.frameworks/praxis/routes/audit/SKILL.md` (modified, Phase 1 + Phase 2 sections); plus any in-scope fix targets; plus new untracked files under `.context/praxis/audit/{YYYY-MM-DD}-1/`
3. **Acceptance Reasoning** — per-cluster enumeration per the parity table
4. **Reality-Test Execution Notes** — as described above
5. **Deviations** — any in-scope fixes; any audit-3-1 / audit-3-2 conventions you mirrored or departed from; any A5 observations that refine the spec's assumption
6. **Lessons applied** — `handoff-runtime-read` (runtime-read of both predecessors); `test-failures-never-out-of-scope` (any reality-test bug fixed in scope)

Write process reflection to `handoffs/process-reflection-generator.md` per the standard format. Focus on: line-number drift between briefing and runtime-read; recon-subagent dispatch friction; any reality-test surprises.
