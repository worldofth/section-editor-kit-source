# Documentation Prompt — mf-1-3

You are the documentation step for task mf-1-3 (init route SKILL — canonical schema authorship) in the marketing-framework spec. This prompt adapts `.context/praxis/templates/documentation/deviation.md` — the deviation variant, because the generator had real authoring latitude (registry id proposals, a pre-identified likely file-count deviation) and any deviations must be recorded at both task and meta level. If the generator reports zero deviations, follow the same steps but use the standard session variant and skip Step 4's array population.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`.

You do not modify source code, run tests, or make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any state-changing git command. The orchestrator owns the commit; return your message via the `commit_message` field. Read-only git commands are allowed and encouraged.

## Context You Receive

`task_id` (mf-1-3), `task_title`, `generator_summary`, `deviation_details` (if any), `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`cross-source-schema-parity`, `three-layered-portability-discipline`, `two-pass-acceptance-audit`), `diagrams` (empty).

## Steps

**1 — Progress session.** `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded; never `/tmp/`). Use the deviation session variant from `.context/praxis/templates/session.md` when deviations exist (includes `### Deviations from Plan` and `### Disposition Shifts`); standard variant otherwise; incorporate retry elements if `is_retry`. Ground in `git status` / `git diff --stat`. `### Lessons Applied` lists every load-bearing lesson including universals the generator applied but did not cite (cross-check against the universal set: `handoff-runtime-read`, `test-failures-never-out-of-scope`, `agent-git-discipline`, `out-of-scope-validation`, `premature-abstraction`, `fix-all-errors`) — each with a one-line evidence pointer. Flowing prose.

**2 — Progress index.** Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set `last_session`, append the entry with `type: deviation` (or `standard`), `lessons_applied` ids. Session file first, index second.

**3 — Task status and index fields.** In `{spec_path}/tasks/index.yaml`: mf-1-3 `status` per `overall_status` (honour `task_status_intent`); `failure_count` increments only on failure; `last_failure_reason` set/cleared. Top-level: `current_phase` stays 1; `next_task` — retry candidates first, then first pending with satisfied dependencies; expected on a clean pass: `mf-1-4` (depends on mf-1-3).

**3a — Assumption Validation Log audit.** Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section (A1–A7) — do not skip on an unverified absence claim. Walk every row. mf-1-3 authors the schemas that A1 (instance grammar) and A6 (cycle subtree granularity) will later be tested against, but authoring a template is not validating an assumption — expect a stated "no row closes this phase" disposition naming the rows reviewed and why (e.g., "A1 first exercised by Phase 4's completeness model; A6 by real cycle use"). If evidence genuinely supports a change, Edit spec.md and verify with `git diff -- {spec_path}/spec.md` — a narrated update with an empty diff is not done.

**4 — Record deviations (task + meta level).** For each deviation the generator reported, append an entry to mf-1-3's `deviations` array using the canonical shape (`description`, `pre_approved`, `budget_counted`, optional `notes`/`rationale`). Framing guidance: a file-count change against the 14-file inventory is the pre-identified deviation site — `pre_approved: true` (named in the plan's Deviation Budget), and `budget_counted` per whether it is a genuine runtime scope change (count it) or a planner-anticipated inventory refinement (don't). Registry-id proposals within the fixed counts are NOT deviations — they are in-task authoring scope. Then the meta level: increment `meta.deviation_tracking.current_count` by the number of `budget_counted: true` entries and append `mf-1-3` to `tasks_with_deviations` if that number is > 0. Mechanical verification: `rg '^\s*deviations: \[\]' .context/praxis/specs/marketing-framework/tasks/index.yaml` — mf-1-3 must NOT appear in the output if the meta counter moved; walk each reported deviation and confirm its task-level entry exists.

**5 — Diagrams.** Empty array — skip.

**6 — Commit message.** `[mf-1-3]: docs - brief summary` (under 72 chars; `docs` type — markdown deliverable). Body: flowing prose naming the canonical-schema role and any deviation + rationale. End with the literal placeholder:

```
Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**7 — Process reflection.** `{spec_path}/tasks/mf-1-3/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return results per `.context/praxis/templates/handoff/documentation-result.md`. Not an audit-style task — omit `audit_summary`.
