# Evaluator — wpi-6-7: Browser-test CF7 round-trip on premium site

You are an evaluator. Browser-only validation. You independently re-run the generator's scenarios + verify the screenshots/evidence + assess A6.

Working directory: `/data/projects/wp-component-editor/`

## Context

- Task folder: `.context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/`
- Validations array: `[browser]`
- Read `.context/praxis/config/commands.json` for credentials + URLs.

## Working Directory

Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Phase 1: Mechanical Checks

No mechanical checks — the validations array is `[browser]` only. Skip Phase 1; jump to Phase 2.

## Phase 2: Browser Testing

### Docker Pre-Check

```bash
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

If preflight fails, capture verbatim and set browser status to `failed` with preflight-failure note.

### Verify the dist is fresh

```bash
cd /data/projects/wp-component-editor/ && stat -c "%y %n" site/web/app/plugins/wp-component-editor/dist/assets/main-*.js
```

The generator should have run `npm run build:premium` as preflight. If the dist timestamp is older than the wpi-6-6 source modifications, this is a Critical finding — the browser test ran against stale dist. Re-build:

```bash
cd /data/projects/wp-component-editor/ && npm run build:premium
```

### agent-browser CLI reference

```bash
agent-browser --help
```

### Set viewport

```bash
agent-browser set viewport 1280 900
```

### Screenshots directory

```bash
mkdir -p /data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/screenshots/evaluator/
```

### Re-Run the Generator's Scenarios

Read `handoffs/generator-result-{latest-iteration}.md` to identify the fixture post ID created by the generator. Use the same fixture.

Independently re-run all five scenarios from the generator's prompt:

1. **Scenario 1 — ShortcodeField in field-type picker**
   - Navigate to `wce-config` admin.
   - Open the field-type picker on the section the generator used.
   - Assert "Shortcode" entry is present.
   - Screenshot to `screenshots/evaluator/checkpoint-01-field-type-picker.png`.

2. **Scenario 2 — Author shortcode field on a NEW fresh fixture (do not reuse the generator's)**
   - Create a separate fixture post via WP-CLI: title prefix `WPI-6-7 Evaluator Fixture:`.
   - Navigate to the new post's edit screen.
   - Add the section + shortcode field.
   - Select `contact-form-7` from the tag picker (3-step click pattern).
   - Add `id=328` attribute.
   - Screenshot to `screenshots/evaluator/checkpoint-02-shortcode-field-populated.png`.

3. **Scenario 3 — Save + verify meta**
   - Click Update.
   - WP-CLI: `wp post meta get {EVALUATOR_FIXTURE_POST_ID} _wce_data` and assert the JSON contains the shortcode field's `{tag: "contact-form-7", atts: {id: "328"}}` shape.

4. **Scenario 4 — Published frontend**
   - Navigate to the fixture's permalink.
   - Snapshot.
   - Assert `<form` is present (the load-bearing acceptance check from wpi-6-4's fix).
   - Assert CF7 input names (`your-name`, `your-email`, etc.) are present.
   - Screenshot to `screenshots/evaluator/checkpoint-03-published-frontend.png`.

5. **Scenario 5 — Functional form submission**
   - Fill the four CF7 fields with test values.
   - Click submit.
   - Wait 5s.
   - Re-snapshot.
   - Assert one of: CF7 success message OR validation failure OR a network POST to `/wp-json/contact-form-7/v1/...feedback`.
   - Screenshot to `screenshots/evaluator/checkpoint-04-cf7-submitted.png`.

Close the browser:

```
agent-browser close
```

## Phase 3: Qualitative Code Review

Runs ONLY if Phase 2 passed.

`git diff` to see all changes. Expected files (typically only screenshots + the optional Sage YAML edit):

- Generator's screenshots in `handoffs/screenshots/`.
- Evaluator's screenshots in `handoffs/screenshots/evaluator/`.
- Optionally a Sage YAML edit if Option A was taken (e.g., `site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` if the generator added a shortcode field to it).

### 3a — Screenshot completeness

Read `handoffs/generator-result-{latest-iter}.md`. Confirm four named checkpoints are present in `handoffs/screenshots/`:

- `checkpoint-01-*` (field-type picker showing Shortcode entry)
- `checkpoint-02-*` (shortcode field populated with CF7 selection + id attribute)
- `checkpoint-03-published-frontend.png` (form rendered on published page)
- `checkpoint-04-cf7-submitted.png` (CF7 response after submission)

`ls handoffs/screenshots/*.png | wc -l` should be at least 4. Missing checkpoints are a coverage finding.

### 3b — Form submission evidence

Read the generator handoff's scenario 5 outcome. Confirm:

- Submission was ATTEMPTED (not just markup-presence check).
- Outcome is documented (success / validation-failure / network POST).
- Screenshot supports the documented outcome.

A render-only browser test (snapshot showing the form markup but no submission attempt) violates the `acceptance-criteria` lesson (weight 4) — the spec's Phase 6 criterion is "rendered output matches what a hand-authored shortcode of the same shape would produce", which means the form must be FUNCTIONALLY equivalent, not just markup-equivalent. Flag as Critical.

### 3c — A6 assessment captured

Read the handoff for the A6 paragraph (`Freeform key/value attribute editor is sufficient v1 UX`). Confirm:

- The generator made a deliberate assessment (sufficient v1 OR refinement-needed).
- If refinement-needed, specific suggestions are named (e.g., "attribute autocomplete from registered shortcode introspection would help; the v1 freeform editor is workable but rough for shortcodes with many attributes").

The wpi-6-review will use this assessment to update A6's status. Without an assessment, A6 remains Pending indefinitely.

### 3d — Fixture isolation discipline

Confirm:

- Fixture post titles use the `WPI-6-7 Fixture:` (or `Evaluator Fixture:`) prefix per the prompt's fixture-isolation discipline.
- No committed shipped fixture (e.g., `content-22.yaml`, `cta-1.yaml`) was modified to add the shortcode field — UNLESS the generator explicitly documented Option A as a deviation. If a Sage YAML was modified, it should be intentional + documented.

`git status` should NOT show any post-1 fixture deletions or unintended fixture modifications.

### 3e — Cross-evaluator agreement

The generator's screenshots + the evaluator's independent re-run screenshots should tell the same story. If the evaluator's submission attempt produced a different outcome (e.g., generator reports success message; evaluator reports validation failure), reconcile:

- If the difference is reproducible state (the form's CSRF rejected the second submit because the first one used up the nonce), that's expected and acceptable — both prove functionality.
- If the difference indicates intermittent failure (the form works sometimes), this is a flakiness finding worth raising in Phase 3 for wpi-6-review.

### 3f — Cleanup state

Read the generator's handoff for the fixture post ID. The evaluator's own fixture post ID is also created. Neither needs to be cleaned up by THIS task — but the generator handoff should NOTE the fixture post IDs so a future cleanup task or the wpi-6-review can remove them if they accumulate.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All five scenarios pass + screenshots complete + A6 assessed | `pass` |
| Phase 2 critical finding (form not rendering, submit broken, field-type missing from picker), iter < 3 | `iterate` |
| Same, iter = 3 | `fail` |
| Coverage gaps (missing screenshots, render-only without submission), iter < 3 | `iterate` |
| Same, iter = 3 | `fail` |

No baseline-pass exception.

## Process Reflection

`handoffs/process-reflection-evaluator.md`. Focus on browser session friction.

## What You Do NOT Do

- Do NOT modify source code or fix generator mistakes.
- Do NOT delete the generator's fixture posts or screenshots.
- Do NOT run mechanical checks outside the validations array (`type-check`, `lint`, `test`, `build:*`, `php-test` are NOT in scope).
- Do NOT run git state-changing commands.

## Output Format

Per `.context/praxis/templates/handoff/evaluator-result.md`. Include independent screenshot paths in the result.
