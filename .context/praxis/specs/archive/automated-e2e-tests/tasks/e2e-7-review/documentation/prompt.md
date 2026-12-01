# Documentation: Phase 7 Review

This is the documentation step for a **review task**. The review pipeline's prior steps (review, human-decision, conditionally review-fix) have completed; your job is to record their outcomes, update the task indexes, and (when the phase passes) advance Phase 7 to closure.

Use the **review** documentation template at `.context/praxis/templates/documentation/review.md` as the structural starting point. Adapt as below.

## Per-task identity

- `spec_path`: `.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-7-review`
- `task_title`: "Phase 7 review — kitchen-sink scenario v1"
- `task_complexity`: `1hr`
- `review_type`: `phase-review`
- `phase_number`: `7`
- `prescribed_lessons`: `[]` (no lessons prescribed for the review task itself; lesson recommendations come from the review's Section 2)
- `diagrams`: `[]`

## Step 1 — Read Prior Handoffs

Read in order:

1. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7-review/handoffs/review-result.md` — the review report (delivered by the review step). Extract: overall verdict (APPROVE/REQUEST_CHANGES/BLOCK recommendation); finding counts by severity; lesson recommendations; template catalogue recommendations; the Phase 7-Specific Analyses appendix's load-bearing facts (catch verdict, wall-clock, multi-layer coverage, carry-forward closure, A6/A7/A10 status).
2. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7-review/handoffs/human-decision-result.md` — the human's three decisions (code findings, lessons, templates).
3. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7-review/handoffs/review-fix-result.md` — IF the review-fix step ran (only when human-decision Decision 1 = REQUEST_CHANGES). Extract: which findings were fixed; deferred findings; lesson changes applied; template changes applied; validation results; whether the fix was split into waves; any sub-phase / task creation.

Do NOT paraphrase these into a lossy summary. The session entry captures the concrete decisions and outcomes.

## Step 2 — Write the Progress Session File

Determine the next session number from `progress/index.yaml`'s `last_session` + 1. Write to `.context/praxis/specs/automated-e2e-tests/progress/session-{NNN}.md` (zero-padded).

Use `.context/praxis/templates/session.md` as a structural starting point; populate with review-specific content.

Required sections:

- **Summary**: one-or-two-sentence outcome capturing review verdict; whether remediation was applied; whether Phase 7 is now closed.
- **Review findings**: organize by severity per the review report. For each, state whether it was fixed, deferred, or skipped, and (if deferred or skipped) why.
- **Human decisions**: what the human approved/modified/skipped for code findings (Decision 1), lesson recommendations (Decision 2), template catalogue updates (Decision 3).
- **Remediation applied** (if review-fix ran): what the review-fix step actually changed, grouped by area (code, tests, meta-config, templates, lessons). Cite specific file paths and line references where helpful. If the fix was split into waves, document each wave separately including its commit hash.
- **Phase 7-specific outcomes**: a paragraph synthesising the load-bearing Phase 7-specific findings from the review report's appendix:
  - Multi-layer assertion shape coverage outcome (per-chain Layer 1/2/3 status; any gaps surfaced + addressed)
  - Wall-clock budget outcome (per-environment ms; assumption A6 status)
  - Deliberate-regression catch verdict (chosen candidate; caught/missed/partially-caught; assumption A10 status)
  - Cross-source schema parity outcome (any drift surfaced + addressed)
  - Page Object Model decision audit outcome
  - Fixture-isolation runtime invariant outcome
  - Carry-forward closure outcome (each Phase-1-through-6 closure verified or addressed)
  - Acceptance criterion coverage (which criteria Phase 7 validated; any not-validated)
- **Deferrals**: any findings deferred to future phases or follow-on tasks. State where the deferral is recorded (project-plan.md note, new pending task, sub-phase creation).
- **Follow-on tasks suggested**: any work the review-fix step flagged but did not execute.
- **Lessons applied**: any lessons cited by the review-fix step as influencing its approach (NOT lesson recommendations applied — those go under "Remediation applied").
- **Validation**: final test counts, type-check results, build results for the review-fix wave(s) (or for the clean APPROVE outcome if no review-fix ran). Per-environment kitchen-sink dispatch results if re-dispatched at review time.

Write as clear flowing prose with complete sentences. Use markdown for inline code references, code blocks, simple headings. Tables are appropriate for findings-by-severity and per-chain coverage.

## Step 3 — Update the Progress Index

Append to `progress/index.yaml`:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: e2e-7-review
    task_title: "Phase 7 review — kitchen-sink scenario v1"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: []  # or list of lesson IDs cited by review-fix as applied
```

`type` choice:
- `review` for clean APPROVE outcomes (no remediation needed)
- `review-fix` for REQUEST_CHANGES outcomes (review-fix step ran)
- `review` for BLOCK outcomes (no remediation; review records the blocked state)

Increment `total_sessions` by 1; update `last_session`.

The two-step pattern: write the `.md` file first; then Edit the index.

## Step 4 — Update Task Status and Index Fields

Read `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`.

Find the e2e-7-review entry. Update:

1. **status**: based on `task_status_intent.status` from the orchestrator:
   - `passed` for APPROVE OR successful REQUEST_CHANGES remediation
   - `failed` for BLOCK OR unresolved findings
2. **failure_count**: increment if failed; leave unchanged if passed.
3. **last_failure_reason**: brief reason if failed (e.g., "Critical finding C1 unresolved: kitchen-sink missed pa-8.5-2 regression on Chain 5 globals; A10 invalidated"); empty if passed.
4. **lessons** (on the task entry): append any lesson IDs the review-fix step cited as applied (NOT lesson recommendations applied — those edit the `.context/praxis/lessons/` corpus, not this entry).

**Top-level index fields** (root of index, not inside any task entry):

5. **current_phase**: 
   - On `passed` (APPROVE or successful REQUEST_CHANGES): advance from 7 to 8. Phase 7 closes; Phase 8 (documentation + lessons capture) begins.
   - On `failed` (BLOCK): leave at 7. Phase 7 not closed.

6. **next_task**: recompute using priority logic:
   - **(a) Retry candidates**: any task with `status: failed` and `failure_count < 3`, ordered by phase + position.
   - **(b) Next pending task**: first task with `status: pending` whose dependencies are all `passed` or `superseded`, ordered by phase + position.
   - **If no tasks remain**: set to `null`.
   
   For Phase 7 close (passed): e2e-8-1 (depends on e2e-6-1, e2e-7-2 — both passed) becomes `next_task`.
   For Phase 7 BLOCK on e2e-7-1 retry: `next_task` stays `e2e-7-1`.
   For Phase 7 BLOCK on e2e-7-2 retry: `next_task` stays `e2e-7-2`.
   For Phase 7 BLOCK on e2e-7-review (failure_count < 3): `next_task` stays `e2e-7-review` for re-review after the human resolves the BLOCK.

## Step 5 — Assumption Validation Log Audit (review-task variant)

The spec at `.context/praxis/specs/automated-e2e-tests/spec.md` has an Assumption Validation Log. Walk it as a checklist; do not treat it as contemplative.

Phase 7 directly affects rows A2, A6, A7, A8, A10:

- **A2 (pwtrace sufficiency for fix-agent without custom heuristics)**:
  - If e2e-7-2's audit invoked the run-e2e route on a failing trace AND the seven-section report was sufficient for the auditor to identify the catch chain + assertion: move to **Confirmed**. Validated When = `Phase 7 (e2e-7-2)`. Validation Method = "audit consumed run-e2e's seven-section report on `<trace path>`; identified `<catch chain>` and `<failing assertion>` from the report's failed_step + recent_actions sections without custom heuristics." Outcome = "Confirmed: pwtrace's seven-section report is sufficient for failure triage in this audit; no custom heuristics needed."
  - Otherwise: leave Pending.

- **A6 (kitchen-sink runs in under five minutes per environment)**:
  - Direct evidence from e2e-7-1's per-environment wall-clock measurement.
  - If both environments under 300 000 ms: move to **Confirmed**. Validation Method = "kitchen-sink-free wall-clock `<X>` ms; kitchen-sink-premium wall-clock `<Y>` ms (both under 300 000 ms ceiling per spec acceptance criterion)." Outcome = "Confirmed: kitchen-sink runs in under 5 minutes per environment."
  - If approaching ceiling (>240 000 ms either env): move to **Refined**. Outcome = "Refined: budget honoured but headroom is tight (`<headroom>×`); at risk under future load."
  - If over ceiling: move to **Invalidated** (only if e2e-7-1 passed without budget breach being addressed via chain-split — otherwise the chain-split closure is itself the resolution).

- **A7 (chain-split heuristic produces useful diagnostic granularity without losing integration confidence)**:
  - Direct evidence from e2e-7-1's chain authoring.
  - If chain-splits were applied: move to **Confirmed**. Validation Method = "Chain `<N>` split at `<natural reset point>` per the heuristic; per-chain wall-clock under budget after split; cross-chain integration confidence preserved by re-derivation pattern." Outcome = "Confirmed: chain-split heuristic produces useful diagnostic granularity without losing integration confidence."
  - If no splits were needed: move to **Confirmed**. Validation Method = "all six chains stayed within per-environment budget without split". Outcome = "Confirmed: heuristic was informational; no splits applied."

- **A8 (scope-change-vs-regression heuristic reliable at prompt level)**:
  - Only confirmable if either e2e-7-1 iteration or e2e-7-2 dispatch surfaced an ambiguous failure that exercised the heuristic.
  - If exercised and the heuristic correctly classified: move to **Confirmed**. Cite the case.
  - If not exercised: leave Pending. Note in the documentation result handoff.

- **A10 (deliberate-regression catch within one run)**:
  - Direct evidence from e2e-7-2's audit verdict.
  - **Confirmed**: catch verdict positive. Validation Method = "audit dispatched kitchen-sink against `<regression candidate>` (SHA `<hash>`); failing chain `<Chain N>` caught the regression at `<spec file:line>` within `<wall-clock>` ms; restoration verified byte-identical; re-run-after-restore both green." Outcome = "Confirmed: kitchen-sink catches a deliberately introduced PHP-WP-React-PHP cycle regression within one run."
  - **Refined**: catch verdict partially-caught. Outcome = "Refined: kitchen-sink catches `<chains caught>`; `<chains missed>` did not catch due to `<reason>`. The regression-net is partial; chain-coverage gaps surfaced as Critical findings; remediation `<applied | scoped to sub-phase 7.5>`."
  - **Invalidated**: catch verdict missed. Outcome = "Invalidated: kitchen-sink did NOT catch the chosen regression. Critical finding in audit deliverable scopes the chain-coverage gap. Phase 7 BLOCK; downstream phases must address before Phase 8 closure." (This outcome triggers Phase 7 BLOCK by definition.)

For each row updated, perform the Edit on `spec.md`. For rows NOT updated, note in the documentation result handoff under "Assumption Log audit notes block".

## Step 6 — Evaluate Diagrams (Conditional)

The task's `diagrams` array is empty. Skip this step UNLESS the review-fix step touched architectural code that affects existing diagrams. Check the review-fix handoff's file list: if any of `.context/praxis/diagrams/architecture/*.md` could be affected, evaluate per the standard documentation/review.md template procedure.

## Step 7 — Craft the Commit Message

In most review task flows, the review-fix step has already committed its changes as one or more wave commits. Your commit covers ONLY the documentation artefacts: the new session file, the updated progress index, the updated task index, the handoff artifacts, and (if still uncommitted) the review report.

Do NOT re-commit code changes already in history.

### APPROVE outcome (clean pass)

```
[e2e-7-review]: chore - Mark Phase 7 review passed (clean), record session-NNN

Close out e2e-7-review with APPROVE verdict from human-decision.
Update task index to status=passed; advance current_phase from 7 to 8;
update next_task to e2e-8-1. Register session-NNN progress entry covering
the review verdict, the kitchen-sink wall-clock outcome, the deliberate-
regression catch verdict, and the assumption validation log updates
(A6, A7, A10 confirmed; A2, A8 status as appropriate).

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

### REQUEST_CHANGES with successful remediation

```
[e2e-7-review]: chore - Mark Phase 7 review passed (post-review-fix), record session-NNN

Close out e2e-7-review after review-fix applied {N} fixes. Update task
index to status=passed with applied lessons {list}; advance current_phase
from 7 to 8; update next_task to e2e-8-1. Register session-NNN progress
entry covering the review verdict, human decisions, remediation scope
(commit hashes {hashes}), and the resolved Phase 7-specific concerns.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

### BLOCK outcome

```
[e2e-7-review]: chore - Mark Phase 7 review failed (blocked), record session-NNN

Close out e2e-7-review with BLOCK verdict from human-decision. Critical
finding {C1 description}: {brief reason}. Mark {failed task id} as
status=failed; do NOT advance current_phase. Register session-NNN progress
entry covering the review verdict, the blocking finding, and the
recommended remediation path.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

## Step 8 — Process Reflection

Write a brief process reflection to `handoffs/process-reflection-documentation.md` per the template format. Focus on friction patterns encountered while reading the prior handoffs and updating the indexes — not on the review content itself.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`:

- The session file path
- The final task status
- Any top-level index fields updated (current_phase, next_task)
- The commit message
- Any follow-on tasks carried forward to later phases
- Whether a re-review is recommended (usually yes for non-trivial REQUEST_CHANGES remediation; no for clean APPROVE; sometimes for BLOCK once the human resolves it)
