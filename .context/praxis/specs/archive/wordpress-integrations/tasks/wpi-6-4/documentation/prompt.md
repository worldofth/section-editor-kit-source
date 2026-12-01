# Documentation — wpi-6-4: wce_text() fix + shortcode.yaml

You are the documentation step. This task involves a deliberate cross-phase deviation (correcting a wpi-3-1 latent bug) — follow `.context/praxis/templates/documentation/deviation.md` for the full procedure rather than `standard.md`.

Working directory: `/data/projects/wp-component-editor/`

## Task Anchors

- `spec_path`: `.context/praxis/specs/wordpress-integrations/`
- `task_id`: `wpi-6-4`
- `task_title`: `Fix wce_text() render-time security model (remove wp_kses_post) + add shortcode.yaml field-type config`
- `task_complexity`: `2hr`
- `diagrams`: `[]`
- `prescribed_lessons`: `[acceptance-criteria, live-user-reproductions-belong-to-agent-browser-not-playwright, test-failures-never-out-of-scope]`

## Steps

### Step 1: Write Deviation Progress Session

Write `progress/session-{NNN}.md` per the deviation template's structure.

Required sections:

- **Summary**: one-two sentences capturing (a) the wce_text helper fix, (b) the shortcode.yaml authoring, (c) the browser-verified CF7 form-render restoration.
- **What was implemented**: the 4 deliverables grouped by file.
- **Deviations from Plan**: this task IS a deviation from Phase 3's shipped state. Frame it explicitly: "Phase 3 (wpi-3-1 + wpi-3-2) shipped with `wp_kses_post()` applied at render time inside `wce_text()`, contradicting WordPress core's the_content filter chain. CF7 forms on the Phase 3 fixture pages rendered as `<div class='wpcf7'>` with labels but no `<form>` — functionally broken. This task remediates by removing the kses_post call; render-time behaviour now mirrors WP core."
- **Disposition Shifts**: name the trust-model decision (script tags now survive render). Reinforced pattern: render-time pass-through mirrors WP core's the_content. Challenged pattern: wpi-3-1's render-time kses sanitisation. New pattern: wce_text composes the shortcode tag string from a `{tag, atts, content?}` array value via wce_compose_shortcode_value.
- **Lessons Applied**: enumerate all three prescribed + universals (`handoff-runtime-read`, `agent-git-discipline`, `fix-all-errors`, `acceptance-criteria-supersedes-test-pinning`).

### Step 2: Update Progress Index

`type: deviation` (NOT standard — this task is explicitly framed as a cross-phase remediation). `lessons_applied: [acceptance-criteria, live-user-reproductions-belong-to-agent-browser-not-playwright, test-failures-never-out-of-scope, ...universals]`.

### Step 3: Update Task Index

- `wpi-6-4.status: passed`/`failed` per `task_status_intent`.
- `wpi-6-4.failure_count` and `last_failure_reason` per the standard rules.
- `current_phase`: already 6.
- `next_task`: expected `wpi-6-5` after wpi-6-4 passes (wpi-6-5's deps are `[wpi-5-1, wpi-6-2]` — both passed; wpi-6-5 is the next available phase-6 task).

### Step 3a: Assumption Validation Log

Two rows to audit:

- **A7**: the generator should have updated this row's Outcome cell with the kses regression acknowledgement (dated 2026-05-25). Verify via `rg -F '2026-05-25' .context/praxis/specs/wordpress-integrations/spec.md`. If not present, this is a documentation-step responsibility to add as part of the documentation handoff. Honour the generator's update if present; if absent, perform the spec.md Edit yourself.

- **A6** (`Freeform key/value attribute editor is sufficient v1 UX for shortcode field`) — still Pending, scoped to Phase 6. This task ships the field-type YAML but does not yet exercise the v1 UX (the React component is wpi-6-6). Note in handoff: "A6 considered; not yet validatable until wpi-6-6 ships the React component and wpi-6-7 browser-tests it."

### Step 3b: Deviation Meta-Counter

This task carries at least one DELIBERATE deviation (the cross-phase remediation). Record at the task level + increment the meta counter:

```yaml
deviations:
  - description: "Cross-phase remediation of wpi-3-1 latent bug: removed wp_kses_post call from wce_text() so render-time behaviour mirrors WP core's the_content filter chain. Restores Phase 3 acceptance criterion (CF7 forms render correctly on the published frontend)."
    pre_approved: true
    budget_counted: true
    rationale: "User explicitly approved the cross-phase fix during wpi-6-4 task creation after the bug was surfaced. The fix is in-scope for Phase 6 because the shortcode field's acceptance criterion depends on wce_text producing functional shortcode output."
  - description: "Trust-model decision: <script> tags now survive wce_text() render-time pass-through. This matches WP core's the_content semantics (admins with unfiltered_html can author scripts in post content); the field is trusted-editor-content and save-time kses is the canonical security boundary."
    pre_approved: true
    budget_counted: false
    rationale: "Logical consequence of removing wp_kses_post — preserved as an explicit decision rather than an accidental side-effect. Themes wanting render-time kses can hook wpce_text_value."
```

Increment `meta.deviation_tracking.current_count` by 1 (only the first deviation is budget-counted; the trust-model entry is descriptive). Add `wpi-6-4` to `meta.deviation_tracking.tasks_with_deviations`.

If the generator reported additional deviations beyond these two, append them per the canonical shape.

Run the mechanical verification grep from `documentation/deviation.md`:

```bash
cd /data/projects/wp-component-editor/ && rg '^\s*deviations: \[\]' .context/praxis/specs/wordpress-integrations/tasks/index.yaml
```

Confirm wpi-6-4 does NOT appear in the output (its deviations array is now populated).

### Step 4: Evaluate Diagrams

Skip — `diagrams` is empty.

### Step 5: Craft Commit Message

Commit type: `fix` (this task's load-bearing deliverable is repairing a shipped bug; the regression net + shortcode.yaml are supporting evidence). Per `documentation/standard.md` Commit type selector: "A task that adds tests AND fixes a bug is `fix`, not `test`."

```
[wpi-6-4]: fix - Remove wp_kses_post from wce_text() render-time pipeline

Phase 3 (wpi-3-1 + wpi-3-2) shipped wce_text() with wp_kses_post applied
at render time, contradicting WordPress core's the_content filter chain
(which runs do_shortcode at priority 11 with NO render-time kses gate).
The result: CF7's <form> output was stripped from the rendered page,
breaking the spec's Phase 3 acceptance criterion that shortcodes render
correctly on the published frontend.

This commit removes the wp_kses_post call so render-time behaviour
mirrors WP core. Save-time sanitisation (content_save_pre →
wp_filter_post_kses, for users without unfiltered_html) remains the
canonical security boundary; render time is now pure pass-through.

The HelpersTest.php test that pinned the broken behaviour
(test_wce_text_strips_form_elements_in_kses_context) is flipped to
assert the opposite (test_wce_text_preserves_form_elements). A new
compose helper (wce_compose_shortcode_value) lets wce_text accept the
shortcode field's compound {tag, atts, content?} array shape without
themes hand-composing the shortcode string.

The first premium field-type YAML (shortcode.yaml) ships alongside,
consuming wpi-6-3's cross-plugin loader infrastructure. Spec.md's
Assumption Validation Log row A7 is updated to document the post-
Phase-3 audit + remediation.

Browser-verified end-to-end on the existing Phase 3 fixture page
(post 329, CF7 form 328 on the premium docker site): <form> renders,
inputs accept values, submit returns CF7 response.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep the placeholder.

### Step 6: Process Reflection

Write `handoffs/process-reflection-documentation.md`.

## Output Format

Return per `templates/handoff/documentation-result.md`.
