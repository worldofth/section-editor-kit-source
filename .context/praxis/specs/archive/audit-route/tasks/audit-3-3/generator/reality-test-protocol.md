# Reality-Test Protocol — audit-3-3

This file describes the reality-test that is part of audit-3-3's acceptance contract. The protocol is novel territory — Phase 3 of the audit-route spec is the FIRST reality-test moment for the route, and Assumption A5 (recon agent plan-quality) is what it validates.

## Task-Tool Availability — Dual Path (read first)

This reality-test references "dispatching the recon subagent via the Task tool". This is an **execution-mechanism choice**, not a discipline requirement. Before you begin, resolve which path you are on:

1. **Task-tool-available path**: if your execution context exposes the `Task` tool, dispatch the recon subagent as a Task call with the audit-recon.md prompt content.

2. **In-generator-execution fallback path** (load-bearing for reality-test contexts where Task is unavailable): if the `Task` tool is **not** available in this generator's execution context, execute the recon agent's logic directly inside this generator's conversation — perform the baseline reads the recon agent would perform, produce the recon-plan.yaml + recon-plan.md outputs at the canonical paths. The discipline being validated is plan quality and structural shape; the dispatch mechanism is incidental.

**Anti-pattern to avoid**: pattern-matching the phrase "dispatch a Task tool call" to a `claude-api` skill invocation, an SDK call, or any other tool. Neither path involves leaving this generator's conversation for a skill — path 1 uses the literal `Task` tool that the harness exposes; path 2 uses Read/Bash/Write inside this conversation.

Document which path you took in your `## Reality-Test Execution Notes` section, including the rationale (Task-tool was/wasn't available, why).

## What the reality-test is

After authoring the Phase 1 + Phase 2 procedure prose, audit-3-3 RUNS the route's recon-only mode against this codebase as a dry run. The dry run:

1. Creates `.context/praxis/audit/{YYYY-MM-DD}-1/` (Phase 0 — orchestrator-run)
2. Executes the Phase 0 baseline commands per audit-3-2's procedure
3. Dispatches the recon subagent per audit-3-3's new Phase 1 procedure
4. Stops BEFORE the Phase 2 human-decision gate (the dry run validates A5; the human-decision gate validation is for actual audits, not reality-tests)

The dry run produces real artefacts: a populated `baseline/` directory, `recon-plan.yaml`, and `recon-plan.md`. These land in this project under git tracking; they are expected scope outputs of audit-3-3, not scope violations.

## Why the reality-test belongs in this task (not a separate task)

Per project-plan.md Phase 3 audit-3-3:

> "Reality-test as part of this task's acceptance: at the end of authoring, run the route's recon-only dry-run mode against this codebase ... capture the produced plan, evaluate whether it makes structural sense (areas correctly scoped, category coverage matches intent, reasoning is legible). The reality-test outcome is recorded as a deviation note in the task's progress session whether or not it surfaces issues."

The recon-only path is small enough that decoupling it into a separate task would create more orchestration overhead than it saves. Running it inside audit-3-3 means the same generator that authored the Phase 1 procedure also exercises it; a mismatch between authored procedure and actual behaviour is the kind of bug this reality-test exists to catch.

## How to run the reality-test

The route is invocable via natural language per `.frameworks/README.md`'s routing protocol. From the main conversation thread (NOT this generator subagent — the generator authors the procedure; the reality-test is a separate top-level invocation):

The protocol is:

1. **Author the Phase 1 + Phase 2 procedure** (the standard generator work).

2. **Simulate the recon-only invocation locally**. Since the generator subagent cannot itself dispatch a top-level task, the reality-test runs via:

   - The generator authors a `## Reality-Test Execution Notes` section in its handoff describing what running the procedure manually would entail
   - The generator manually executes the Phase 0 baseline (per audit-3-2's procedure) by invoking the four baseline command groups via Bash from the generator's own context: this creates `.context/praxis/audit/{YYYY-MM-DD}-1/baseline/*.txt` artefacts
   - The generator then dispatches the recon agent itself using the Task tool with `subagent_type` matching what the route's SKILL prose declares (the audit-recon.md template's content as the subagent's prompt; sonnet model per audit-pipeline.yaml)
   - The recon subagent returns; its handoff lands at the canonical path (or in the generator's collected output, depending on how the Task tool surfaces it)
   - The generator reads the produced recon-plan content (this is the reality-test reader — orchestrator-discipline is for the audit's actual orchestrator, NOT for the reality-test verifier) and assesses whether the plan makes sense

3. **Record observations** in the generator handoff:

   - Does the recon agent produce a recon-plan.yaml + recon-plan.md against this codebase?
   - Does the plan name sensible areas? (For example: `src/`, `src/lib/`, `src/components/fields/`, or a different split the recon agent proposes)
   - Does the plan assign category sets per area that match the catalogue's 14 starter entries?
   - Does the plan's reasoning prose read legibly?
   - Are there any obvious gaps (categories missing, areas mis-scoped, effort estimates wildly off)?

4. **Update Assumption A5**:

   - From `spec.md` § Assumption Validation Log: `A5 | Recon agent can produce a usable plan from baseline + sample without reading whole codebase | Assumed (medium confidence) | Pending | After Phase 3 reality-test | Read the proposed plan; assess whether the area split and category coverage make sense | -`
   - Update the row's `Current Status` column based on the dry-run outcome:
     - **Confirmed** if the recon plan makes structural sense, areas are sensibly scoped, categories cover the project surface
     - **Refined** if the plan is broadly usable but has notable gaps (e.g., missed a sub-area; over-scoped one area; underrepresented a category)
     - **Invalidated** if the recon agent's output is fundamentally unusable
   - The generator handoff names the new status AND captures the qualitative observations that drove the verdict
   - The spec.md update is NOT done by the generator (the spec is a controlled artefact). The documentation step's deviation template handles the A5 status field update.

## Important: this is not the audit's actual orchestrator

The reality-test deliberately bypasses the audit's full orchestrator (no manifest, no Phase 2 gate, no Phase 3 dispatch). Its purpose is exclusively to exercise the recon-only path and validate A5.

The reality-test is also NOT a continuous-integration test or a regression-net spec. It is a one-off validation moment whose outcome lands in the assumption log. Future audits will run the full pipeline; this is the recon-quality check before the rest of the pipeline is implemented.

## Reality-test failure handling

Per `test-failures-never-out-of-scope` (weight 5, prescribed for this task):

- If the dry run produces a recon-plan that exposes a bug in audit-3-1's or audit-3-2's SKILL.md prose (e.g., the recon subagent receives malformed inputs because audit-3-2's Phase 0 manifest field names are wrong), **fix it in scope**. Do not pass with "the recon failed but it's not Phase 1's fault."
- If the dry run reveals that audit-recon.md's template prompt is broken (e.g., it asks the recon agent for inputs Phase 0 doesn't produce), **fix audit-recon.md in scope**. This crosses task boundaries (audit-2-2 authored audit-recon.md), but the test-failures-never-out-of-scope discipline supersedes the boundary.
- If the dry run reveals a fundamental design issue (e.g., the area-and-category structure doesn't match what the spec describes), surface as a Critical deviation in the generator handoff and **flag for human review** (audit-3-3 has `requires_human_review: true` precisely so the human reviews these surfaces).

A failed reality-test where the generator's response is "deferred to a successor task" is the failure-mode this lesson targets.

## Output

The generator's handoff has a dedicated `## Reality-Test Execution Notes` section recording:

- What was run (commands + dispatched subagents)
- What was produced (file paths)
- Observations (qualitative assessment of the recon plan)
- A5 status update (Confirmed / Refined / Invalidated) with rationale
- Any in-scope fixes applied to audit-3-1 / audit-3-2 SKILL prose or to audit-recon.md (with file paths and a one-line description)

The reality-test artefacts (`.context/praxis/audit/{YYYY-MM-DD}-1/`) remain on disk and are committed alongside the SKILL.md changes per audit-folder-tracked-by-default convention.

## What you do NOT do at reality-test time

- You do not run the Phase 2 human-decision gate as part of the dry run (the gate is for real audits)
- You do not run Phase 3 finder or Phase 4 verifier (those aren't implemented yet)
- You do not modify the spec.md Assumption Validation Log table directly — the documentation step's deviation template handles A5 status updates per its standard flow
- You do not commit the reality-test artefacts yourself — the orchestrator commits all changes after evaluator + documentation steps complete
