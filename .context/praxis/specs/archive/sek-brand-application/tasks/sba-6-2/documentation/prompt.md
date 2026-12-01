# Documentation Prompt — sba-6-2: PHP Admin Chrome

You are the documentation step for sba-6-2. Read `.context/praxis/templates/documentation/deviation.md` now, in full, and follow it as your base procedure — it owns the session format, progress-index update, task-status fields, deviation recording (task-level array AND meta-counter), commit message, and process reflection. This prompt layers the task-specific overlays. If the generator reports zero deviations, the deviation-specific steps collapse to the standard flow — do not invent one.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/sek-brand-application`.

## Task-Specific Overlays

1. **Session content.** Carry into the session prose, verbatim: (a) the screen-ID inventory table (fonts/chrome before → after per screen, including the post-edit doorframe row and its rationale), (b) the body-touch record (what the functional-register touch is, with the var-vs-literal-hex approach per rule), (c) the negative-check evidence summary from the evaluator (which non-SEK pages were asserted font-free and how).

2. **Step 3a targets.** Walk the full Assumption Validation Log; the row this task closes is **A3** ("Google Fonts acceptable in wp-admin, SEK screens only") — currently "Refined" with the negative check explicitly deferred to sba-6-2. If the evaluator's negative check passed (fonts absent on non-SEK pages, DOM-asserted, both sites), update A3 (Current Status → Confirmed, Validated When → Phase 6 (sba-6-2), method naming the positive + negative browser assertions, outcome quoting the evidence). If the negative check carried caveats, record the partial state and leave closure to sba-6-review. **A7** ("Amber resolves by absence") — note accruing evidence if no amber was introduced; leave pending (Phase 8 is the instrument).

3. **Diagrams.** Empty `diagrams` array — skip the diagram step.

4. **Commit type.** `feat` — new brand surface on the PHP admin chrome (new stylesheet + enqueue wiring; no behaviour removed). E.g. `[sba-6-2]: feat - PHP admin chrome: Bitter 500 titles, fonts gated to SEK screens, functional-register touch`.

5. **next_task routing.** Both phase-6 implementation tasks are then complete; the next pending task is `sba-6-review` (dependencies sba-6-1 + sba-6-2 satisfied). `current_phase` stays 6.

## Hard Constraints

- No state-changing git commands; the commit message goes in the handoff's `commit_message` field.
- Session `.md` first, then `progress/index.yaml` (two-step order).
- Co-Authored-By stays the literal placeholder `{orchestrator will substitute}`.

## Output

Return results per `.context/praxis/templates/handoff/documentation-result.md`. Write the process reflection to `handoffs/process-reflection-documentation.md`.
