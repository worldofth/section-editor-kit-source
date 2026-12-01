# Audit Procedure — disc-8-2 End-to-End Validation

This is the runbook for the disc-8-2 end-to-end validation audit. The audit traces the discovery framework's nine authored routes against a real subject and records per-step verdicts in a single deliverable at `.context/praxis/specs/discovery-framework/progress/e2e-validation.md`. The task also performs a small bookkeeping edit on `.frameworks/discovery/routes.md` to finalise its Status paragraph.

The procedure is read end-to-end before any step is executed. Step ordering is not improvised. Steps that mutate state include explicit restoration instructions, and the deliverable's Git status confirmation section asserts the working tree is clean except for the deliverable and routes.md.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ && ...`.

## Step 0 — Working-Tree Pre-Flight

Before any audit work, assert the working tree is clean:

```
cd /data/projects/wp-component-editor/ && git status
```

The expected baseline is the disc-8-1 commit (or whichever HEAD the orchestrator dispatches against). The only acceptable pre-existing modifications are this task's own handoff stubs under `.context/praxis/specs/discovery-framework/tasks/disc-8-2/`. If unrelated modified or untracked files exist, stop and flag in the deliverable's Header section before proceeding — the audit cannot give a clean account of state if the baseline is already polluted.

Record the baseline commit SHA in the deliverable's Header section.

## Step 1 — Init Idempotence Refusal

Verify that `init discovery` refuses when `.context/discovery/` is already populated.

1. Confirm `.context/discovery/` exists and is non-empty:

   ```
   cd /data/projects/wp-component-editor/ && ls .context/discovery/
   ```

   If `.context/discovery/` does not exist or is empty, this step is moot — the populated tree is the precondition. Note the state and skip Step 2's init clean-run safely (the tree was already empty before the audit started).

2. Read `.frameworks/discovery/routes/init/SKILL.md` Step 1 (the pre-flight idempotence check). The check asserts the tree is empty before scaffolding; on a populated tree it must surface a refusal message naming what was found and recommending the user inspect `.context/discovery/` rather than re-running init.

3. Trace the refusal path autonomously: read the relevant lines of `.frameworks/discovery/routes/init/SKILL.md` and verify the refusal message structure against what the runtime would produce. Do not actually invoke init via a Task call — this is a static-trace audit, not a runtime invocation.

4. Record verdict in the per-step verdict table:
   - **pass** if the SKILL.md's refusal logic is structurally complete and the refusal message preserves the three structural elements (what was found, no-write assertion, recovery path)
   - **partial** if the SKILL.md refers to the refusal but the message is thin or missing one element
   - **fail** if the refusal logic is absent or the message bypasses the no-write assertion
   - **out-of-scope** if `.context/discovery/` is empty (cannot trace idempotence against a populated tree autonomously)

## Step 2 — Init Clean Run (Fixture-Isolated)

Verify that `init discovery` produces a complete `.context/discovery/` tree from an empty starting state.

This step requires moving the populated `.context/discovery/` tree out of the way temporarily so init can run against a deliberately empty target. Apply fixture-isolation-for-round-trip-tests discipline: move to `/tmp`, run init, capture the result, restore the original tree before any later step.

1. Move the populated tree to `/tmp`:

   ```
   cd /data/projects/wp-component-editor/ && mv .context/discovery /tmp/discovery-snapshot-$(date -Iseconds)
   ```

   Record the snapshot path in the deliverable so the restoration step can find it.

2. Trace the init clean run autonomously: read `.frameworks/discovery/routes/init/SKILL.md` end-to-end and verify the directory creations, scaffold-file writes, and template-copy steps would produce a complete `.context/discovery/` tree. Do not actually invoke the init route — verify by static trace against init's File 1–9 declarations and the Step 4 (Verify) sub-steps.

3. Verify the seed templates that init copies from exist:

   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/templates/questions/ .frameworks/discovery/templates/frameworks/
   ```

   Each of the 13 framework directories under `templates/questions/` should exist; each framework should have a corresponding `{framework-id}.md` file under `templates/frameworks/`.

4. Record verdict in the per-step verdict table:
   - **pass** if init's static trace produces a complete tree (all directories, all scaffold files, all seeded content via the template-copy step) and the `.frameworks/discovery/templates/` source content exists
   - **partial** if any directory or scaffold-file declaration is missing or the seed templates are incomplete
   - **fail** if init's structure cannot produce a usable tree

5. Restore the snapshot before any later step:

   ```
   cd /data/projects/wp-component-editor/ && rm -rf .context/discovery && mv /tmp/discovery-snapshot-{timestamp} .context/discovery
   ```

   Verify with `ls .context/discovery/` that the original tree is back and `git status` shows no new modifications under `.context/discovery/` beyond the audit's pre-existing baseline.

   **Critical**: this restoration is non-negotiable. The deliverable's Git status confirmation asserts the tree is restored byte-identical. If the snapshot path is lost or restoration fails, stop and flag immediately — do not attempt to reconstruct the tree from `.frameworks/discovery/templates/`, because that path runs init's clean-run logic for real and would conflate Step 2's audit with state recovery.

## Step 3 — Trace Each Category-Session Skill

For each of `discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`, perform a static trace:

1. Read the SKILL.md.
2. Verify the eight-H2 element shape (Philosophy, Context Loading, Pre-init Refusal, Phase-Gated Session Flow, The Four-Element Contract, Per-Framework Facilitator Notes, Boundaries, What This Route Does NOT Do).
3. Verify the four-element contract (Re-entry, Skip-with-reason, Coverage tracking, Session-artefact format).
4. Verify the four phase gates (Subject load, Framework filter, Per-framework loop, Artefact close).
5. Verify the artefact path: `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`.
6. Verify the YAML appendix schema: `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers`.

For each category-session skill record verdict in the per-step verdict table:
- **pass** if all autonomously verifiable elements check out
- **partial with notes** if any element is structurally weak (e.g., a thin Per-Framework Facilitator Notes section)
- **fail** if a load-bearing element is absent
- **requires live run** for any element that depends on real-time facilitation (live question deployment, organic follow-up emergence, real re-entry experience). The live-dependent elements are explicitly out of scope for this audit per the Autonomous-vs-Live Boundary discipline.

The per-step verdict table groups these four entries under a single Step 3 sub-table heading.

## Step 4 — Trace category-retrospective and synthesise-foundation

For `category-retrospective`:

1. Read `.frameworks/discovery/routes/category-retrospective/SKILL.md`.
2. Verify the eight-H2 element shape and the three-element contract (Signal Aggregation, Human-Approval Gate, Category Synthesis Format).
3. Verify the three phase gates (Analysis, Mutation Proposal, Write).
4. Verify the synthesis path: `.context/discovery/subjects/{subject-id}/syntheses/{category}.md`.
5. Verify the human-approval gate language is present and load-bearing (gate before any corpus mutation).

For `synthesise-foundation`:

1. Read `.frameworks/discovery/routes/synthesise-foundation/SKILL.md`.
2. Verify the eight-H2 element shape (with the `Pre-init / Insufficient-syntheses Refusal` two-branch shape) and the three-element contract (Foundation Schema, Regeneration Preservation, Provenance Discipline).
3. Verify the three phase gates (Load, Draft Proposal, Human Acceptance and Write).
4. Verify the foundation path: `.context/discovery/subjects/{subject-id}/foundation.md`.
5. Verify the regeneration-preservation language (changes-only proposal, preserve human-edited prose unless source synthesis demonstrably moved, pause on conflict).

Record verdicts as in Step 3. Live-dependent elements (e.g., live human-approval dialogue, live conflict resolution during regeneration) are out of scope.

## Step 5 — Trace the Orchestrator

The orchestrator is read-only state inspection — its core job IS state aggregation, which is exercisable autonomously. Trace:

1. Read `.frameworks/discovery/routes/discovery/SKILL.md`.
2. Verify the eight-H2 element shape and the three-element contract (State Aggregation, Five Decision Options, Recommend-Don't-Dispatch).
3. Verify the three phase gates (Subject Identify, State Aggregation, Surface Options and Wait).
4. Verify the five decision options each pair a state predicate with a recommended sibling skill named verbatim.
5. Verify the Recommend-Don't-Dispatch language (anti-pattern in negation; discipline-naming words present).
6. Verify the Phase 3 gate sentence includes the no-auto-invoke assertion.
7. **Static state-aggregation trace**: simulate Element 1's state vector against the current `.context/discovery/subjects/` content (assuming the snapshot has been restored from Step 2). For one or two existing subjects, name what the orchestrator would aggregate (per-category sessions counts, has-synthesis flags, foundation existence flag). This is the orchestrator's autonomously verifiable behaviour and the one piece of the framework's runtime that does not require live facilitation. Record the simulated state vector in the per-step verdict table notes.

Record verdict in the per-step verdict table:
- **pass** if all autonomously verifiable elements check out and the simulated state-aggregation trace produces a plausible vector
- **partial** if any element is weak or the simulated trace produces an obviously wrong vector
- **fail** if a load-bearing element is absent

The orchestrator is the framework's only route whose end-to-end behaviour is fully exercisable autonomously. Use this to anchor the audit's "what did we actually verify" claim.

## Step 6 — Routes.md Status Finalisation

Edit `.frameworks/discovery/routes.md` to mark all nine routes as authored and remove any "target-only" or "planned" markers from the Status paragraph.

This is the audit's one-and-only mutation step outside the deliverable. The audit's no-fix discipline applies to all SKILL.md files and any state under `.context/discovery/`; the routes.md Status edit is explicitly carved out by the task's plan.

1. Read the current `.frameworks/discovery/routes.md` Status paragraph.
2. Identify any phrasing that flags the orchestrator as "target-only" or "to be authored in the framework's next phase".
3. Edit the Status paragraph to mark the orchestrator as authored. After the edit, the Status paragraph should describe all nine routes as authored, with no remaining "planned" or "target-only" markers.
4. Confirm the orchestrator entry in the Workshop section's body is structurally consistent with the eight authored siblings (the entry already exists with its trigger phrases — verify it does not need re-anchoring).
5. Run `git diff .frameworks/discovery/routes.md` to confirm the edit is exactly what was intended.

Record verdict in the per-step verdict table:
- **pass** if the Status paragraph reads cleanly with all nine routes marked authored and no stale markers
- **partial** if a stale marker remains anywhere (Status paragraph or Workshop section body)
- **fail** if the edit introduces drift in trigger phrases or other entry fields

## Step 7 — Restoration Assertion and Git Status Confirmation

Final verification that the working tree contains only the intended changes.

1. Run `cd /data/projects/wp-component-editor/ && git status`. Expected modifications:
   - `.frameworks/discovery/routes.md` (the Step 6 edit)
   - `.context/praxis/specs/discovery-framework/progress/e2e-validation.md` (the deliverable, new)
   - Files under `.context/praxis/specs/discovery-framework/tasks/disc-8-2/handoffs/` (handoff artefacts)

   Anything else is a scope-bleed finding — a fixture not restored from Step 2, a SKILL.md inadvertently modified during a trace, an unstaged scratch file. Stop and reconcile before handing off.

2. Run `cd /data/projects/wp-component-editor/ && diff -r /tmp/discovery-snapshot-{timestamp} .context/discovery/` if the snapshot directory still exists, to confirm `.context/discovery/` is byte-identical to its pre-Step-2 state. Expected: no differences. If differences exist and they are not explainable by routine timestamps, that is a fixture-isolation finding.

3. Confirm the deliverable's Git status confirmation section quotes the actual `git status` output verbatim and asserts the tree is clean except for the two declared deliverables (the audit findings + routes.md).

## Deliverable Structure

Write the audit deliverable at `.context/praxis/specs/discovery-framework/progress/e2e-validation.md`. Use the audit.md template's default deliverable structure, with the Autonomous-vs-Live Boundary discipline applied:

1. **Header** — audit date, working-tree-at-start assertion (with baseline SHA), targets audited (the nine authored discovery routes), Autonomous-vs-Live scope assertion (verbatim sentence per the audit.md template guidance), fixture-isolation assertion (the .context/discovery/ snapshot was moved to /tmp and restored byte-identical).

2. **Summary** — counts by step verdict (pass / partial / fail / out-of-scope / requires live run), one-line overall verdict.

3. **Per-step verdict table** — one row per step (Steps 1–6 above; Step 0 and Step 7 are the working-tree pre-flight and post-flight, not audit steps). Step 3 is sub-tabled with one row per category-session skill. Step 4 is sub-tabled with one row per evolution/synthesis skill. Each row carries verdict + one-line note.

4. **Findings** — grouped by severity. Likely categories: scaffold completeness gaps (init's File N declarations vs reality); SKILL-shape drift (any sibling that has drifted from the eight-H2 contract since its review pass); routes.md staleness (any entry whose trigger phrases no longer match the SKILL.md frontmatter); cross-source schema-parity drift (a SKILL.md whose Element 4 schema disagrees with the init scaffolded template). Cite suspected source locations (file path + section heading or line range).

5. **Recommendations for successor(s)** — the formal handoff to disc-8-review. Name which findings belong to which severity bucket, aggregate complexity estimate, and any spec-assumption-validation observations (A3 manual coverage tracking, A4 sibling-numbered file versioning — these were "Pending" in the spec's Assumption Validation Log; this audit may surface evidence to refine them).

6. **Out-of-scope observations** — first observation must be the verbatim out-of-scope-validation entry: **"Live facilitation not exercisable autonomously"** with a one-paragraph explanation that approximately 50% of the acceptance criteria (the seven conversational skills' live behaviour) requires a human-paired session run and is the appropriate follow-up for the facilitation quality dimension. Subsequent observations are anything else noticed during the audit that is not within the audit's primary categorisation scope.

7. **Git status confirmation** — quote `git status` output verbatim. Assert the working tree contains only the deliverable + routes.md + handoff artefacts.

## Procedure-Level Boundaries

- Do NOT actually invoke any discovery route via a Task call. This audit is a static trace of all nine routes' SKILL.md files plus a small simulated state-aggregation against `.context/discovery/subjects/`. Live invocation requires a human-paired session and is out of scope.
- Do NOT modify any SKILL.md, init scaffold content, init template content, framework registry, question corpus, or any state under `.context/discovery/`. The only mutations permitted are the Step 6 routes.md edit and the deliverable file write.
- Do NOT simulate user responses or fabricate session outcomes. Mark live-dependent units as "requires live run" or "out of scope" rather than guessing what a real session would produce.
- The Step 2 snapshot move is a transient operation; it is the only state mutation outside the carved-out routes.md edit. The restoration is non-negotiable.
