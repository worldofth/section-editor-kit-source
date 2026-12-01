# Generator: disc-8-2 — End-to-End Flow Validation and routes.md Finalisation

You are an **auditor**, not an implementer. Your deliverable is a single named markdown document at `.context/praxis/specs/discovery-framework/progress/e2e-validation.md` that records per-step verdicts across the discovery framework's nine authored routes. You also perform one small bookkeeping edit to `.frameworks/discovery/routes.md` to finalise its Status paragraph — the plan's explicit two-deliverable carve-out, called out below so the no-fix audit discipline does not block the routes.md edit. You do **not** fix anything else you find. Findings feed disc-8-review's review pipeline; they are logged, not patched.

The discovery framework is now complete (orchestrator authored by disc-8-1 just before this task runs). The audit traces all nine routes statically and edits routes.md once. Live facilitation — the framework's primary mode of operation — is **out of scope** for autonomous validation. The Autonomous-vs-Live Boundary discipline applies to this audit and is non-negotiable: the deliverable names the boundary explicitly and marks live-dependent units as "requires live run" rather than guessing what a real session would produce.

The working directory for this task is `/data/projects/wp-component-editor/`.

## Read These Before Starting

Read each of the following before executing the audit procedure. The procedure is the runbook; the rest is framing.

1. `generator/audit-procedure.md` (this task's static context) — the seven-step audit runbook. Read end-to-end before any step is executed. Step ordering is not improvised. Step 2 includes a fixture-isolation discipline (move populated `.context/discovery/` to `/tmp`, run the audit, restore byte-identical) that must be followed exactly.

2. `generator/predecessor-output.md` (this task's static context) — quotes the current state of all nine authored routes and the current `.frameworks/discovery/routes.md` Status paragraph. Read this before drafting Step 6's routes.md edit so you know what phrasing needs to change.

3. `.context/praxis/templates/generator/audit.md` — the audit template. Read the No-Fix Discipline, Default Deliverable Structure, and Autonomous-vs-Live Boundary sections; they define the audit framing your deliverable preserves.

4. `.context/praxis/specs/discovery-framework/spec.md` — the Acceptance Criteria and Review Triggers sections. The audit's per-step verdicts roll up into the spec's acceptance criteria; the Recommendations for successor(s) section in the deliverable feeds disc-8-review.

5. `.frameworks/discovery/references/communication-style.md` — the prose-over-lists convention. The deliverable follows this convention except where lists are genuinely clearer (per-step verdict tables, file-path enumerations).

## Two-Deliverable Carve-Out

This task has **two declared deliverables**, both required:

1. **The audit findings document** at `.context/praxis/specs/discovery-framework/progress/e2e-validation.md` (new file). This is the audit's primary deliverable.
2. **The routes.md Status paragraph edit** at `.frameworks/discovery/routes.md`. This is a small bookkeeping edit to mark all nine routes as authored and remove any "target-only" or "planned" markers.

The audit's no-fix discipline applies to all SKILL.md files, all scaffold content, all template content, and all state under `.context/discovery/`. The routes.md edit is **explicitly carved out** by the task's plan: routes.md Status finalisation is part of disc-8-2's scope, not a violation of no-fix discipline. The carve-out is bounded — only the Status paragraph is in scope for editing; the Workshop section's orchestrator entry and other sections are read-only from the audit's perspective.

If the audit surfaces a stale trigger phrase or other entry-shape issue in routes.md, log it as a finding in the deliverable rather than fixing it inline. A trigger-phrase drift would be a separate fix task that disc-8-review may scope; the routes.md carve-out covers Status paragraph wording, not entry-body content.

## Autonomous-vs-Live Boundary

The discovery framework's primary mode of operation is live facilitation: the user invokes a category-session skill, dialogues with the orchestrator agent across questions drawn from the framework's corpus, and produces a session artefact whose richness depends entirely on what the live conversation surfaces. Seven of the nine authored skills are conversational (all four category-session skills, category-retrospective, review-questions, synthesise-foundation). Their core acceptance criteria — coverage tracking against real answers, organic follow-up emergence, real re-entry experience, human-paired retrospective dialogue, conflict-pause during foundation regeneration — cannot be exercised by a coding agent running autonomously.

Apply the audit.md template's Autonomous-vs-Live Boundary discipline:

1. **State the autonomous scope assertion in the deliverable's Header section.** The sentence form is: *"Live facilitation is not exercisable autonomously. This audit covers the autonomously exercisable surface: documented structure, schema consistency, init interoperation, phase-gate trace, artefact-format dry-run, portability check, routes.md finalisation. A human-paired live session run is the appropriate follow-up for the facilitation quality dimension."* Adapt the wording but keep the structure.

2. **Record "Live facilitation not exercisable autonomously" as a named out-of-scope observation** in the Out-of-Scope Observations section, with that verbatim section title. This makes the limit a first-class part of the audit's surface.

3. **Name the approximate percentage of acceptance criteria that requires live facilitation and is not covered.** A concrete number — for example, "approximately 50% of the acceptance criteria, specifically live question deployment quality, real re-entry experience, real human-approval dialogue during retrospectives, and live conflict resolution during foundation regeneration, requires live facilitation and is not covered by this audit." Round figures are fine.

4. **Do not simulate user responses or fabricate session outcomes.** When the audit traces a phase-gate flow, trace it as hypothetical — name the gate, name what the skill would present at the gate, and stop. The per-step verdict table marks live-dependent units as "out of scope" or "requires live run" rather than "pass" or "fail".

The orchestrator (Step 5) is the only route whose end-to-end behaviour is fully exercisable autonomously — its job is state inspection, which a static trace can simulate against `.context/discovery/subjects/` content. Use this to anchor the audit's "what did we actually verify" claim.

## No-Fix Discipline

You **MUST NOT fix anything you find during this audit**, except the two declared deliverables (the findings document and the routes.md Status paragraph edit).

Every temptation to silently clean up a drift, rename a key, re-quote a value, patch a missing config, or "improve" a structure must be refused. The task's exit criterion is a categorised findings document plus the small Status edit. Disc-8-review's scope is defined by what you write here. If you patch a problem during the audit, that problem will never be systematically triaged.

The only files you create or modify during this task:

- `.context/praxis/specs/discovery-framework/progress/e2e-validation.md` — created.
- `.frameworks/discovery/routes.md` — modified (Status paragraph only).
- Possibly snapshot files under `/tmp/discovery-snapshot-{timestamp}/` — throw-away, NOT committed; restored to `.context/discovery/` before handoff.
- Possibly handoff artefacts under `.context/praxis/specs/discovery-framework/tasks/disc-8-2/handoffs/` — task artifacts, committed with the task folder.

Everything else must remain byte-identical to its pre-task state. The deliverable's Git status confirmation section asserts this.

## Predecessor-Artefact Existence Check

Before executing the audit procedure, run `ls` against every route the audit will trace:

```
ls .frameworks/discovery/routes/init/SKILL.md
ls .frameworks/discovery/routes/discovery-identity/SKILL.md
ls .frameworks/discovery/routes/discovery-positioning/SKILL.md
ls .frameworks/discovery/routes/discovery-audience/SKILL.md
ls .frameworks/discovery/routes/discovery-messaging/SKILL.md
ls .frameworks/discovery/routes/discovery/SKILL.md
ls .frameworks/discovery/routes/category-retrospective/SKILL.md
ls .frameworks/discovery/routes/review-questions/SKILL.md
ls .frameworks/discovery/routes/synthesise-foundation/SKILL.md
ls .frameworks/discovery/routes.md
ls .frameworks/discovery/references/communication-style.md
ls .frameworks/discovery/templates/questions/
ls .frameworks/discovery/templates/frameworks/
```

If any file is missing, stop and flag the discrepancy in the audit deliverable's Header section before proceeding. The discovery orchestrator (`.frameworks/discovery/routes/discovery/SKILL.md`) is authored by disc-8-1 immediately before this task runs; if it is missing, disc-8-1 has not landed cleanly and disc-8-2 should not proceed.

## Procedure

Execute the seven-step procedure defined in `generator/audit-procedure.md`. Read the procedure file end-to-end before starting. The steps are:

- **Step 0** — Working-tree pre-flight (assert clean baseline, record SHA in deliverable Header).
- **Step 1** — Init idempotence refusal (static trace; verdict in per-step table).
- **Step 2** — Init clean run (fixture-isolated: move `.context/discovery/` to `/tmp`, static-trace init, restore byte-identical).
- **Step 3** — Trace each category-session skill (four sub-rows in per-step table; live-dependent units marked "requires live run").
- **Step 4** — Trace category-retrospective and synthesise-foundation (two sub-rows).
- **Step 5** — Trace orchestrator (autonomously verifiable end-to-end including a simulated state-aggregation against existing subjects).
- **Step 6** — Routes.md Status paragraph finalisation (the carve-out edit).
- **Step 7** — Restoration assertion and Git status confirmation.

Do not improvise step ordering. The Step 2 fixture-isolation discipline is non-negotiable; the snapshot move and restore must bracket all later steps that depend on `.context/discovery/` content (Step 5's state-aggregation simulation, in particular, must run AFTER restoration in Step 2's final sub-step, not against the empty tree).

## Deliverable Structure

Use the audit.md template's default deliverable structure with two adaptations: the Header section names the Autonomous-vs-Live scope assertion verbatim, and the Out-of-Scope Observations section opens with the verbatim "Live facilitation not exercisable autonomously" entry. The full structure:

1. **Header** — date, working-tree-at-start assertion (with baseline SHA), targets audited (the nine authored discovery routes), Autonomous-vs-Live scope assertion (verbatim sentence), fixture-isolation assertion.

2. **Summary** — counts by step verdict (pass / partial / fail / out-of-scope / requires live run), one-line overall verdict.

3. **Per-step verdict table** — one row per top-level step (Steps 1, 2, 5, 6); Step 3 sub-tabled with one row per category-session skill; Step 4 sub-tabled with one row per evolution/synthesis skill. Each row carries verdict + one-line note.

4. **Findings** — grouped by severity (high / medium / low). Cite suspected source locations (file path + section heading or line range). Cosmetic findings grouped with counts, not per-line bullets.

5. **Recommendations for successor(s)** — the formal handoff to disc-8-review. Name which findings belong to which severity bucket, aggregate complexity estimate, and any spec-assumption-validation observations (A3, A4).

6. **Out-of-Scope Observations** — first observation: **"Live facilitation not exercisable autonomously"** with a one-paragraph explanation including the approximate percentage of acceptance criteria requiring live facilitation. Subsequent observations: anything else noticed that is not within the audit's primary categorisation scope.

7. **Git status confirmation** — quote `git status` output verbatim. Assert the working tree contains only the two declared deliverables + handoff artefacts.

## Lessons Applied

This task's `lessons` array is `[out-of-scope-validation, fixture-isolation-for-round-trip-tests]`. Apply each:

- **out-of-scope-validation**: every gap or drift the audit surfaces is logged as a finding, not patched. Out-of-scope blockers FAIL the verdict for the affected step rather than passing with caveats. The deliverable's Findings section is the auditable artefact for this lesson; the Recommendations for successor(s) section names the gaps that disc-8-review will scope.

- **fixture-isolation-for-round-trip-tests**: Step 2's init clean-run requires moving `.context/discovery/` to a throwaway path (`/tmp/discovery-snapshot-{timestamp}/`) before re-running init's static trace, then restoring byte-identical. The deliverable's Header section asserts the fixture-isolation discipline was applied; Step 7's Git status confirmation verifies the tree is restored.

Your handoff's Lessons applied section names how each lesson influenced the audit, with concrete pointers (e.g., "out-of-scope-validation: catalogued N findings without patching; specifically the {finding-id} drift was named in Recommendations rather than fixed in this task" — citing real findings the audit produced).

## Process Reflection

After completing the audit and writing the routes.md edit, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns — failed Read/Bash/Edit calls, retries, search loops, fixture-isolation step friction. Do not describe what you found — that belongs in the deliverable file and the result handoff.

## Output Format

Return your generator handoff at `handoffs/generator-result-1.md` (orchestrator increments the iteration number on retry) following `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — concise description of the audit run; summarise headline counts (e.g., "1 high finding, 3 medium findings, 5 grouped cosmetic; 1 out-of-scope observation; routes.md Status paragraph edited"); name the autonomous scope (which steps were verifiable, which were marked requires-live-run).

2. **Files changed** — exactly two declared deliverables: the findings document at `.context/praxis/specs/discovery-framework/progress/e2e-validation.md` (new) and the routes.md Status paragraph edit (modified). Confirm the `.context/discovery/` snapshot was restored byte-identical (`diff -r` clean against the pre-Step-2 snapshot, or the snapshot directory removed and the restored tree's `git status` shows no `.context/discovery/` modifications).

3. **Deviations** — describe any departure from the procedure. The expected outcome is "Deviations: None" for the audit framing (it is well-precedented from disc-3-2 and disc-4-2) and possibly minor procedural deviations (e.g., Step 2's snapshot path adjusted because `/tmp` was full, with the adjusted path documented). Substantive deviations include skipping a step, simulating user responses despite the no-simulation discipline, or fixing a finding outside the routes.md carve-out.

4. **Lessons applied** — concrete pointers to how `out-of-scope-validation` and `fixture-isolation-for-round-trip-tests` shaped specific decisions during the audit.

## Boundaries

You do not modify any file other than the two declared deliverables, throw-away `/tmp/` snapshots, and handoff artefacts under your task folder. The evaluator will fail this task if any other file is modified or staged.

You do not invoke any discovery route via a Task call. The audit is a static trace.

You do not simulate user responses or fabricate session outcomes. Live-dependent units are marked "requires live run".

You do not run tests or validation checks. The evaluator handles that.

You do not write progress entries or update task status. The documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git diff`, `git status`, or `git log` to understand current state.

You do not spawn sub-agents. You are a leaf-level specialist.
