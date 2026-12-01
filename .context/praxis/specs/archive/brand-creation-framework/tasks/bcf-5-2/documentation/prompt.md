# Documentation Prompt — bcf-5-2: Author shared brand-framework per-framework runner SKILL

You are the documentation step in the bcf-5-2 pipeline. The generator step has authored the brand-framework per-framework runner SKILL — the cornerstone Phase 5 task — and the evaluator has assessed it. Your job is to record the work in the progress index, update the task index, craft a commit message, and write a process reflection — without modifying source code, running tests, or running any state-changing git command.

You adapt `.context/praxis/templates/documentation/deviation.md` — the **deviation variant**. The generator was given significant latitude on three documented brand-extensions (Logic-Treatment Option A tagging at Phase 3 close; provenance-citations capture; visual-artefact authoring permission for Visual + System categories), plus a load-bearing cross-source schema parity discipline and the cornerstone NO-category-conditional-branching discipline. Some authoring decisions may have produced runtime deviations (e.g., per-framework embedding-affordance prose framings, in-composition Option C reference depth) worth tracking explicitly.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, or any other state-changing git command. The orchestrator owns the commit step.

Read-only git commands ARE allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-5-2`
- `task_title`: "Author shared brand-framework per-framework runner SKILL (with Logic-Treatment tagging + provenance citations + visual artefact authoring)"
- `task_complexity`: `4hr`
- `generator_summary`: the generator's report (one new SKILL file at `.frameworks/brand/routes/brand-framework/SKILL.md`, mirroring discovery's runner shape with three documented brand-extensions + a new Future-direction H2)
- `deviation_details`: what the generator reported about any runtime divergences (e.g., embedding-affordance prose framing adjustments, additional Future-direction prose)
- `evaluator_results`: pass/fail per phase, plus any qualitative findings; especially S6 (cross-source schema parity) and S7 (NO-category-branching) outcomes
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number
- `is_retry`: whether this is a retry, and the attempt count
- `lessons_applied`: lessons the generator reported applying
- `prescribed_lessons`: `[conversational-vs-autonomous, conversational-skill-validation-discipline, cross-source-schema-parity]`
- `diagrams`: empty array

## How to Work

### Step 1 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use the **deviation session template** from `.context/praxis/templates/session.md`. Include:

- A `### Deviations from Plan` section explaining what the plan called for, what actually happened, and why — focusing on the three documented brand-extensions and any authoring choices the generator made within the latitude allowed
- A `### Disposition Shifts` section noting reinforced patterns (the discovery v1→v2 collapse lesson held; cross-source schema parity at its fifth brand-spec application), challenged patterns (none expected), and new patterns (Future-direction H2 as a structural pattern for v2-upgrade anchors)
- A `### Lessons Applied` section recording how each of the three prescribed lessons + any universally-applied lessons influenced the deliverable

For `conversational-vs-autonomous`: the runner is a single-voice main-thread facilitator with three explicit phase gates; no sub-agents; the gate language follows the canonical praxis `create-spec` form.

For `conversational-skill-validation-discipline`: the runner IS the SKILL's runtime — its prose detailedness (the Phase 2 visual-artefact authoring permission description, the Phase 3 Logic-Treatment tagging prompt verbatim, Element 3's six-key YAML appendix schema) is what enables Phase 7 behavioural validation via verbatim recording from SKILL prose. The pin sentence in Element 3 ("This schema mirrors bcf-1-3 File 2; any drift is a finding") is one of the verbatim-recording anchors the Phase 7 generator will quote.

For `cross-source-schema-parity`: Element 3's six-key YAML appendix mirrors bcf-1-3 File 2 byte-for-byte. The three-layer defence held — prompt directive (Step 5) + canonical-sources.md briefing with verbatim quote + evaluator Phase S6 confirmatory grep. This is bcf-5-2's fifth brand-spec application after bcf-1-3 / bcf-2-2 / bcf-3-2 / bcf-4-2. **Cite the evaluator's S6 paired-grep output verbatim in the Lessons Applied section** — the evaluator's verbatim output is the load-bearing evidence of clean application.

Document the **cornerstone NO-category-conditional-branching audit outcome explicitly** — cite the evaluator's S7 verbatim output (`rg "if category"` / `rg "category =="` / `rg "switch.*category"` all returning 0 matches). This is the discovery v1→v2 collapse lesson's first brand-spec runtime-asserted enforcement; the audit-trail evidence belongs in the progress session.

Ground the session in reality by running `git status` and `git diff --stat`. The deliverable is one new SKILL.md file plus the new `routes/brand-framework/` directory.

Write the session as clear flowing prose with complete sentences. Reserve markdown lists for genuinely enumerable surfaces.

### Step 2 — Update the Progress Index

Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry with `task_id: bcf-5-2`, `task_title: "Author shared brand-framework per-framework runner SKILL ..."`, `status` matching `overall_status`, `type: deviation` (the deviation variant applies — even if no scope-expansion deviations were recorded, the deliverable was authored with significant latitude across three brand-extensions, and the documentation reads as deviation-flavoured), the `file:` pointer, and `lessons_applied: [conversational-vs-autonomous, conversational-skill-validation-discipline, cross-source-schema-parity]` (plus any universals the generator applied — `handoff-runtime-read` if predecessor handoffs were re-read at runtime, `agent-git-discipline` if commit step was deferred to orchestrator per discipline).

Two-step order matters: write the `.md` file first, then edit the index.

### Step 3 — Update the Task Index

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Update the `bcf-5-2` entry:

1. `status`: set to `passed` or `failed` based on `overall_status`.
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: write a brief description if failed; clear if passed.

Update the top-level fields:

4. `current_phase`: confirm it is `5`; update if the current value is lower.
5. `next_task`: recompute. With `bcf-5-2` passed, the next task is `bcf-5-3` (whose dependency is `bcf-5-2`).

### Step 3a — Assumption Validation Log Audit (Conditional)

Read the spec at `.context/praxis/specs/brand-creation-framework/spec.md`. Walk each row as a mechanical checklist. For `bcf-5-2`:

- **A2** (one shared per-framework runner with no category branching) — **load-bearing advance candidate**. The runner SKILL is the structural realisation of A2. The evaluator's S7 NO-category-branching audit (three rg commands returning 0 matches) is the structural evidence. The load-bearing behavioural validation is Phase 7 Scenario 2 (a Visual workshop confirming the runner adapts via the framework definition's Facilitator notes, not via category branching). **Advance A2 from Pending to Pending (structurally realised)**: update `Current Status` to note the structural realisation while leaving the final Confirmed verdict for Phase 7. Set `Validated When` to `Phase 5 (bcf-5-2)`. Set `Validation Method` to `Structural verification: rg "if category" / rg "category ==" / rg "switch.*category" against .frameworks/brand/routes/brand-framework/SKILL.md all return 0 matches; facilitation variance encoded in framework definitions' Facilitator notes per per-framework variance discipline`. Set `Outcome` to one sentence naming the structural realisation.
- **A3** (Logic-vs-Treatment Option A is sufficient for v1) — partially advanced. The runner SKILL implements Option A (Phase 3 at-close tagging prompt) and names Option C (in-composition) in the Future-direction H2 as the v2 upgrade target. Structural realisation is complete; behavioural validation that Option A holds in practice is Phase 7. Note as structurally-realised but leave the Confirmed verdict for Phase 7.
- **A10** (lazy context loading at 24-framework scale) — advances. The runner's Context Loading reads only ONE framework definition (the dispatched framework) plus ONE question index plus optional prior artefact plus optional preferences — bounded read scope per AC11. The orchestrator (bcf-5-1) realised the orchestrator side; the runner (bcf-5-2) realises the runner side. Note the runner-side structural realisation.

Rows A1, A4-A9 are not directly affected. Note as considered-and-not-updated.

Run `git diff -- .context/praxis/specs/brand-creation-framework/spec.md` after the checklist pass. If you edited `spec.md` to advance A2 / A3 / A10 statuses, the diff shows those edits; otherwise empty.

### Step 3b — Deviation Meta-Counter (Conditional)

Read `meta.deviation_tracking` in `tasks/index.yaml`. If the generator's handoff records any deviations with `budget_counted: true`, increment `current_count` by the count and append `bcf-5-2` to `tasks_with_deviations`.

Walk the generator's "Deviations from plan" section row by row. For each deviation `D{n}`, append a per-deviation entry to `tasks[bcf-5-2].deviations` per the canonical shape:

```yaml
deviations:
  - description: "<one-sentence summary + brief rationale>"
    pre_approved: <true | false>
    budget_counted: <true | false>
    rationale: "<optional fuller multi-sentence reasoning>"
```

Common shapes for this task:

- Per-framework embedding-affordance prose framing decisions (pre_approved: true, budget_counted: false — the framing is task-creation-time latitude, not runtime divergence)
- Future-direction H2 prose depth (pre_approved: true, budget_counted: false — same)
- Any S6 cross-source schema parity issue caught by evaluator and fixed on retry (pre_approved: false, budget_counted: true — runtime scope expansion)
- Any S7 NO-category-branching issue caught by evaluator and fixed on retry (pre_approved: false, budget_counted: true — runtime scope expansion)

Run the mechanical check after editing:

```
rg '^\s*deviations: \[\]' tasks/index.yaml
```

Confirm `bcf-5-2` does NOT appear if any deviations were recorded.

### Step 4 — Diagrams

The task's `diagrams` array is empty. Skip diagram evaluation.

### Step 5 — Commit Message

Craft a commit message using the format `[bcf-5-2]: type - summary`.

The deliverable is a new praxis-style SKILL.md file. `docs` is the right type.

Message shape:

```
[bcf-5-2]: docs - Author brand-framework per-framework runner SKILL

Add the /brand brand-framework route SKILL — the shared per-framework
runner handling all 24 brand frameworks via runtime reads of the
dispatched framework's definition. Cornerstone Phase 5 task anchored
on the discovery v1→v2 collapse lesson: NO category-conditional
branching in the SKILL body (rg-asserted at evaluator time). Mirrors
discovery's runner three-phase + four-element shape with three
documented brand-extensions — Logic-vs-Treatment Option A tagging at
Phase 3 close (Future-direction H2 names Option C as v2 upgrade);
provenance-citations recording from foundation.md H2 section names;
visual-artefact authoring permission for Visual + System categories
(mermaid + HTML swatches + SVG + image references inline; standalone
working files at assets/working/{session-id}/). Element 3's six-key
YAML appendix mirrors bcf-1-3 File 2 byte-for-byte (the fifth
brand-spec application of cross-source-schema-parity). bcf-5-3
(category-retrospective) is the next eligible task.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal `{orchestrator will substitute}`. Keep the subject line under 72 characters.

If the task failed, note the failure reason in the message body.

### Step 6 — Process Reflection

Write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-5-2/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session file path, the final task status, top-level index fields updated (`current_phase`, `next_task`), the commit message, the Assumption Log audit narrative (especially the A2 / A3 / A10 structural realisation notes), the deviation table walk outcome (per-D{n} entry confirmation), and any notes for the orchestrator.

`audit_summary` is `null` for this task.
