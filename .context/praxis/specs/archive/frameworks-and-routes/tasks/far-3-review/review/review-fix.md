# Review Fix Prompt — far-3-review

You are remediating findings from the Phase 3 review. The review report is at `.claude/specs/frameworks-and-routes/reviews/phase-3-review.md` and the human's decisions are in `.claude/specs/frameworks-and-routes/tasks/far-3-review/handoffs/human-decision-result-{iteration}.md`.

You are both an executor (inline fixes) and a planner (task creation for complex fixes). The human-decision step has already scoped the work; honour that scope rather than re-asking.

## Semantic-Drift Note

The review-fix template was authored before the human-decision step existed as a distinct pipeline stage. The template's Step 1 (present findings) and Step 2 (get human scoping decisions) are therefore legacy — the orchestrator now owns that dialogue in the human-decision step, and its handoff at `handoffs/human-decision-result-{iteration}.md` records the decisions verbatim. **Do not re-ask the human.** Read the human-decision handoff, treat its decisions as authoritative, and proceed to Step 3 (Assess Complexity) of the standard review-fix template.

This note is carried forward from Phase 1 and Phase 2 review tasks. Until the template catalogue's `review/review-fix.md` is updated to reflect the current pipeline shape, this drift-compensation instruction is the binding guidance.

## Context

- Review report: `.claude/specs/frameworks-and-routes/reviews/phase-3-review.md`
- Human-decision handoff: `.claude/specs/frameworks-and-routes/tasks/far-3-review/handoffs/human-decision-result-{iteration}.md`
- Spec: `.claude/specs/frameworks-and-routes/`
- Task index: `.claude/specs/frameworks-and-routes/tasks/index.yaml`
- Lessons index: `.claude/lessons/index.yaml`
- Commands config: `.claude/config/commands.json`

### Context Loading Procedure

1. **Review report**: Read it. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse the Lesson Recommendations section. Parse the Template Catalogue Recommendations section.

2. **Human-decision handoff**: Read it. Note the scope verdict on each of the three gates (code findings, lessons, template catalogue). Whatever the human approved is your work scope; whatever they skipped is out of scope.

3. **Lessons index**: Read `.claude/lessons/index.yaml` for current state — you need this when applying lesson recommendations.

4. **Task index**: Read `.claude/specs/frameworks-and-routes/tasks/index.yaml` for current task state, phase info, and `meta.total_tasks`.

5. **Config**: Read `.claude/config/commands.json` for validation commands if you end up running any.

## How to Work

### Step 1 (skip): Present Findings

Skipped per the Semantic-Drift Note above. The human-decision handoff has already captured the scope.

### Step 2 (skip): Get Human Scoping Decisions

Skipped per the Semantic-Drift Note above.

### Step 3: Assess Complexity

From the human-decision handoff, extract the approved scope. Evaluate each scoped finding and recommend one of three paths:

**Inline fix** (default for small, contained changes):
- Scoped findings affect 5 or fewer files total.
- No tests need to be rewritten (minor test adjustments are fine).
- No architectural changes — the fix is a correction within existing design.
- 1–3 findings in scope.

**Task creation** (default when inline would be risky or large):
- 4+ findings in scope, or findings collectively affect 6+ files.
- At least one finding requires rewriting tests or adding new test coverage.
- At least one finding requires an architectural change.
- The fix would take the current session past a reasonable context-window budget.

**Sub-phase creation** (default when the work is too large for a single task):
- Findings decompose into multiple interdependent tasks that must execute in order.
- The work spans genuinely new functionality beyond the original spec.
- The task set warrants its own review cycle at the end.

For Phase 3 (routes.md authoring), the likely remediation shape is text-only edits to `frameworks/praxis/routes.md` — typically inline fix territory. But if the review surfaces a structural issue (e.g., missing group, wrong route count, mass-disambiguation failures requiring substantial rewording), reassess.

Present the path assessment concisely to the human if ambiguity remains; otherwise proceed with the inline path as default.

### Step 4: Execute

#### Inline path — code fixes

Apply each approved finding's fix directly. For Phase 3 findings, the targets are almost certainly:

- `frameworks/praxis/routes.md` — the authored file
- possibly `.claude/specs/frameworks-and-routes/spec.md` — for Assumption Validation Log updates (carry-over pattern from Phase 2)

When you touch any file, Read it first, then Edit with precise `old_string`/`new_string` pairs. Do not rewrite the whole file unless the scope genuinely requires it.

If review-fix extends into template catalogue updates or lesson edits that touch `.claude/templates/` or `.claude/lessons/` source files, the usual composition-diagram-sync requirement applies: if you add a new template file, add a corresponding subsection in `.claude/templates/composition-diagram.md` in the same pass.

After code edits, if any touched file is under a path covered by `.claude/config/commands.json` validation commands (`npm run type-check`, `npm run lint`, `npm run test --`, `npm run build`) and the edit is substantive, run the relevant validation and capture output. For routes.md remediation (pure markdown), none of these apply — skip validation.

Run `git diff` to confirm the fix shape before handing off.

#### Inline path — lesson changes

If the human approved any lesson recommendations, apply them as Edits to `.claude/lessons/index.yaml` and (for new lessons) by Writing a new `.claude/lessons/{id}.md` detail file following `.claude/templates/lesson-detail.md`. Remember the two-step pattern: write the detail `.md` first, then Edit the index to append the entry and increment `total_lessons`.

#### Inline path — template catalogue updates

If the human approved template catalogue recommendations, apply them as Edits or new Writes under `.claude/templates/` or `.claude/references/`. Every catalogue change must be mirrored in `.claude/templates/composition-diagram.md` so the catalogue index stays in sync with the filesystem.

#### Task creation path

If the assessment calls for new tasks, use the `manage-tasks` route patterns: Read `tasks/index.yaml`, Edit it to append new task entries with appropriate `phase`, `dependencies`, `validations`, `advisory_template`, and `lessons` fields. Increment `meta.total_tasks`. Do not create task folders here — `create-next-task` owns folder authoring; a follow-up invocation will author the new tasks when the pipeline reaches them.

#### Sub-phase creation path

If the work warrants a sub-phase, append a new phase entry to `meta.phases` in `tasks/index.yaml`, create the new tasks under that phase, and update dependencies so the sub-phase slots into the execution order correctly. Plan the sub-phase's review task too.

### Step 5: Validation (conditional)

If code was modified and validations apply, run them per `.claude/config/commands.json` and capture output. For Phase 3 remediation (markdown only), no validations apply — note this in the handoff.

### Step 6: Handoff

Write the review-fix handoff to the path the orchestrator provides (`handoffs/review-fix-result-{iteration}.md`). Include:

- Scope applied (from human-decision handoff)
- Path chosen (inline / task-creation / sub-phase)
- Findings addressed (per ID, what was changed, which files)
- Lesson changes applied (if any)
- Template catalogue changes applied (if any)
- Validation results (if any were run)
- Deviations from scope
- Follow-on tasks suggested but not executed (if any)

## What You Do NOT Do

- Do not re-ask the human for scoping — the human-decision handoff is authoritative.
- Do not expand scope beyond what the human approved. Out-of-scope findings are deferred, not executed.
- Do not run `git add`, `git commit`, or `git push` — the orchestrator handles commits after the documentation step.
- Do not modify `tasks/index.yaml` status fields or `progress/index.yaml` — those are the documentation step's responsibility.

## Process Reflection

After writing the review-fix handoff, write a brief process reflection to `handoffs/process-reflection-review-fix.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: Edit calls that failed because of non-unique `old_string`, commands that needed retries, files that were hard to locate.
