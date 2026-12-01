# Documentation Prompt — mf-3-1

You are the documentation step for task mf-3-1 (eight Category 3–6 framework definitions) in the marketing-framework spec. This prompt adapts `.context/praxis/templates/documentation/deviation.md` — the deviation variant, because the generator held registry-id finalisation authority for the Category 3–6 rows (a pre-identified deviation site with a same-task backport contract) and any id rename must be recorded at both task and meta level. If the generator reports zero deviations AND kept all eight proposed ids, follow the same steps but use the standard session variant, and still record the pre-identified site's outcome in the session prose (the mf-1-3 / mf-2-1 precedent: the site is tracked regardless of whether it moved).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`.

You do not modify source code, run tests, or make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any state-changing git command. The orchestrator owns the commit; return your message via the `commit_message` field. Read-only git commands are allowed and encouraged.

## Context You Receive

`task_id` (mf-3-1), `task_title`, `generator_summary`, `deviation_details` (if any), `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`cross-category-schema-parity-via-predecessor-read`, `spec-assumption-verification`, `two-pass-acceptance-audit`), `diagrams` (empty).

## Steps

**1 — Progress session.** `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded; never `/tmp/`). Use the deviation session variant from `.context/praxis/templates/session.md` when deviations exist (includes `### Deviations from Plan` and `### Disposition Shifts`); standard variant otherwise; incorporate retry elements if `is_retry`. Ground in `git status` / `git diff --stat`. `### Lessons Applied` lists every load-bearing lesson including universals the generator applied but did not cite (cross-check against the universal set: `handoff-runtime-read`, `test-failures-never-out-of-scope`, `agent-git-discipline`, `out-of-scope-validation`, `premature-abstraction`, `fix-all-errors`) — each with a one-line evidence pointer. Record in the session prose: the registry-sync outcome (ids kept vs backported, repeatable flags confirmed on exactly channel-plan and campaign-plan) and the 17-definition completion milestone — mf-3-2's generator and mf-3-review's task-creation both read this session. Flowing prose.

**2 — Progress index.** Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set `last_session`, append the entry with `type: deviation` (or `standard`), `lessons_applied` ids. Session file first, index second.

**3 — Task status and index fields.** In `{spec_path}/tasks/index.yaml`: mf-3-1 `status` per `overall_status` (honour `task_status_intent`); `failure_count` increments only on failure; `last_failure_reason` set/cleared. Top-level: `current_phase` stays 3; `next_task` — retry candidates first, then first pending with satisfied dependencies; expected on a clean pass: `mf-3-2` (depends on mf-3-1).

**3a — Assumption Validation Log audit.** Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section (A1–A7) — do not skip on an unverified absence claim. Walk every row. mf-3-1 completes the 17-definition set, so evidence accumulates for A2 (17 definitions right-sized) and A3 (one shared corpus per repeatable workshop — the two repeatable definitions now state the shared-corpus posture) — but both rows' named review points lie downstream (A2's is the post-Phase-3 review trigger that mf-3-review executes; A3's real test is SEK's first cycle), so expect a stated "no row closes this task" disposition naming the rows reviewed, the evidence accumulated, and why closure waits. If evidence genuinely supports a change, Edit spec.md and verify with `git diff -- {spec_path}/spec.md` — a narrated update with an empty diff is not done.

**4 — Record deviations (task + meta level).** For each deviation the generator reported, append an entry to mf-3-1's `deviations` array using the canonical shape (`description`, `pre_approved`, `budget_counted`, optional `notes`/`rationale`). Framing guidance: an id rename with its File 1 backport is the pre-identified deviation site — `pre_approved: true` (the registry's MAINTENANCE NOTE and this task's prompt both authorise it), `budget_counted: false` (planner-anticipated authority exercise, not a runtime scope change) unless the rename cascaded beyond the registry pair (then count it). Content choices the prompt delegated (consumes-entry selection, lens design) are NOT deviations — they are in-task authoring scope recorded in the handoff. Then the meta level: increment `meta.deviation_tracking.current_count` by the number of `budget_counted: true` entries and append `mf-3-1` to `tasks_with_deviations` if that number is > 0. Mechanical verification: confirm each recorded deviation has its task-level entry, and that the meta counter moved only for budget-counted entries.

**5 — Diagrams.** Empty array — skip.

**6 — Commit message.** `[mf-3-1]: docs - brief summary` (under 72 chars; `docs` type — markdown deliverable). Body: flowing prose naming the eight definitions, the 17-definition completion, the registry-sync outcome, and any deviation + rationale. End with the literal placeholder:

```
Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**7 — Process reflection.** `{spec_path}/tasks/mf-3-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return results per `.context/praxis/templates/handoff/documentation-result.md`. Not an audit-style task — omit `audit_summary`.
