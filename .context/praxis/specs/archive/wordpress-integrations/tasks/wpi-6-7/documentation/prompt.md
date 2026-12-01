# Documentation — wpi-6-7: Browser-test CF7 round-trip on premium site

Standard documentation flow per `.context/praxis/templates/documentation/standard.md` unless the generator reported deviations (e.g., Option A Sage YAML edit) — in which case use `deviation.md`.

Working directory: `/data/projects/wp-component-editor/`

## Task Anchors

- `spec_path`: `.context/praxis/specs/wordpress-integrations/`
- `task_id`: `wpi-6-7`
- `task_title`: `Browser-test CF7 round-trip on premium site (ShortcodeField + live render)`
- `task_complexity`: `1hr`
- `diagrams`: `[]`
- `prescribed_lessons`: `[acceptance-criteria, live-user-reproductions-belong-to-agent-browser-not-playwright]`

## Steps

### Step 1: Progress Session

Write `progress/session-{NNN}.md`. Ground in `git status` and `git diff --stat` (expected: only screenshot files + the optional Sage YAML edit).

Narrative:

- The five browser scenarios executed (field-type picker visibility, ShortcodeField authoring, save-path verification, published-frontend render, functional form submission).
- The acceptance criterion outcome — was the spec's Phase 6 acceptance MET (the rendered output matches a hand-authored shortcode of the same shape via a functional CF7 form)?
- The A6 assessment from the generator's handoff (sufficient v1 OR refinement needed).
- Fixture post IDs created (so a future cleanup or the wpi-6-review can remove them).
- Any deviations (Option A Sage YAML edit if taken; agent-browser session issues; CF7 submission outcome edge cases).

Include `### Lessons Applied`: `acceptance-criteria`, `live-user-reproductions-belong-to-agent-browser-not-playwright` (both prescribed) + universals (`build-step-before-browser-validation`, `browser-crash-fallback-via-analysis`, `agent-git-discipline`).

### Step 2: Progress Index

`type: standard` (or `deviation` if Option A Sage YAML was taken or any other deviation was recorded). `lessons_applied: [acceptance-criteria, live-user-reproductions-belong-to-agent-browser-not-playwright, ...universals]`.

### Step 3: Task Index

- `wpi-6-7.status: passed`/`failed` per `task_status_intent`.
- `wpi-6-7.failure_count` and `last_failure_reason` per standard rules.
- `current_phase`: 6.
- `next_task`: expected `wpi-6-review` (all Phase 6 implementation tasks now complete; the review is the next phase boundary).

### Step 3a: Assumption Validation Log

Two rows to consider:

- **A6** (`Freeform key/value attribute editor is sufficient v1 UX for shortcode field`) — **NOW VALIDATABLE**. The generator's handoff contains the live UX assessment. Update A6's Current Status per the assessment:
  - If assessment is "sufficient v1": status `Confirmed`, Validated When `Phase 6 (wpi-6-7)`, Validation Method "Live agent-browser session walked through the freeform editor on the premium docker site; verdict captured in wpi-6-7 generator handoff.", Outcome a one-sentence confirmation incorporating the specific judgment ("The freeform key/value editor handled CF7's single-id-attribute case naturally; add/remove flow is intuitive.").
  - If assessment is "refinement needed": status `Refined`, with the Outcome naming the specific refinement (e.g., "Freeform editor is workable for shortcodes with 1-2 attributes but rough for shortcodes with many attributes; attribute autocomplete from shortcode introspection would improve UX — recommended as a follow-up enhancement after Phase 6 closes.").
  - If the live test could not exercise the attribute editor sufficiently to judge: status remains `Pending` with a note explaining why.

- **A4** (`Premium feature-flag system gates new field types the same way existing premium fields are gated`) — Already Confirmed in wpi-6-6's documentation step. No change here; the wpi-6-7 browser test independently re-confirms the gate works (the ShortcodeField appeared in the field-type picker, which proves the premium-build runtime registration fires correctly), but the formal confirmation already happened at wpi-6-6 close.

### Step 3b: Deviation Meta-Counter

If Option A Sage YAML edit was taken, record as a deviation:

```yaml
deviations:
  - description: "Sage YAML fixture-setup edit: added a shortcode field to {block-name}.yaml to provide a section where the ShortcodeField could be exercised in the test. The paired Blade template was NOT modified — render-path goes through wce_text + wce_compose_shortcode_value transparently."
    pre_approved: true
    budget_counted: false
    rationale: "Necessary for fixture provisioning per the generator prompt's Option A guidance. Sage theme is the v1 reference theme; new shortcode-field consumers will follow this pattern. Not budget-counted because pre-approved by the prompt and within the fixture-setup scope."
```

If A6 was assessed as "refinement needed", that is NOT a deviation (it's a Pending → Refined assumption-log update, not an in-task design deviation).

### Step 4: Diagrams

Skip — `diagrams` is empty for this task. wpi-6-6 handled diagram updates for the architecture diagrams.

### Step 5: Commit Message

Commit type: `test` (the task is a browser validation pass — no production capability ships; the deliverable is verification evidence).

```
[wpi-6-7]: test - Browser-test CF7 round-trip via ShortcodeField on premium

End-to-end agent-browser validation of the Phase 6 acceptance criterion:
the shortcode field renders in the editor → user selects contact-form-7
and fills the id attribute → save → published frontend renders a
functional CF7 form that accepts submissions.

Five scenarios executed against the premium docker site: field-type
picker visibility (confirms wpi-6-3 loader + wpi-6-4 shortcode.yaml are
both wired correctly), in-editor authoring (confirms wpi-6-5 hook +
wpi-6-6 component), save-path roundtrip (confirms compound value
serialises correctly), published render (confirms wpi-6-4's wce_text
fix + wce_compose_shortcode_value composition), and functional form
submission (confirms the form is markup-AND-behaviour equivalent to
a hand-authored shortcode).

A6 (freeform attribute editor v1 UX) assessed via the live session;
verdict captured in the assumption-validation log.

Fixture posts created on premium for the test (titled with WPI-6-7
Fixture prefix); future cleanup task or wpi-6-review can remove.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep the placeholder.

### Step 6: Process Reflection

`handoffs/process-reflection-documentation.md`.

## Output Format

Per `templates/handoff/documentation-result.md`.
