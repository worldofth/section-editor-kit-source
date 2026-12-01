# Progress Session 24 — wpi-6-7 Documentation

**Date:** 2026-05-25
**Task:** wpi-6-7: Browser-test CF7 round-trip on premium site (ShortcodeField + live render)
**Type:** Deviation (Option A Sage YAML/Blade fixture edits recorded)

## Summary

wpi-6-7 is the terminal implementation task in Phase 6: a browser validation pass against the live premium docker site exercising the full ShortcodeField CF7 round-trip. All five scenarios passed. The Phase 6 acceptance criterion is met — the rendered output from the ShortcodeField (`tag=contact-form-7`, `atts.id=328`) matches a hand-authored shortcode of the same shape, and the resulting CF7 form accepts submissions through CF7's own AJAX handler.

The deliverables are five browser checkpoints (generator + independent evaluator both executed), WP-CLI post meta verification of the `{tag, atts}` compound value shape, and screenshots at each step.

## What Was Executed

### Pre-flight

`npm run build:premium` was run before any browser scenarios. The premium bundle output confirmed `ShortcodeField-2-btITOU.js` was included in the premium chunk list. No stale dist risk.

### Fixture Setup (Option A)

Two source files were modified as pre-approved Option A fixture edits:

- `site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` — Added `cta_shortcode` field (type: shortcode) at end of the fields array, giving the ShortcodeField a live Sage block template to live in.
- `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` — Added `{!! wce_text($data['cta_shortcode'] ?? '') !!}` inside the CTA component div so the shortcode field value flows through `wce_text()` at render time.

These edits are innocuous additions (no existing fields or layout changed) and are necessary for fixture provisioning — without them, there is no block template where the ShortcodeField can live during the test.

Generator fixture post: ID **339**, title "WPI-6-7 Fixture: ShortcodeField CF7 Round-Trip".
Evaluator fixture post: ID **341**, title "WPI-6-7 Evaluator Fixture: ShortcodeField CF7 Round-Trip".
Both retained for the wpi-6-review phase; can be trashed after the phase review closes.

### Five Browser Scenarios

**S1 — Shortcode field in field-type picker and section config editor**

The cta-1 section editor was opened. The `cta_shortcode` field appeared at position 8 in the field list (snapshot ref `@e134`). The Add Component picker was opened; snapshot confirmed `@e55 = "Add Shortcode component"` present. This proves the wpi-6-3 premium field-type discovery loader and the wpi-6-4 `shortcode.yaml` field-type config are both correctly wired.

**S2 — ShortcodeField authoring on fixture post**

The ShortcodeField rendered with a "Shortcode tag" combobox and an empty attribute list. The three-step React combobox pattern was applied (click to open → snapshot → click option by ref). `contact-form-7` was selected. An attribute row appeared with `key=id` and `value=328`. The CF7 form preview panel rendered live in the editor. This proves the wpi-6-5 `useRegisteredShortcodes` hook and the wpi-6-6 ShortcodeField component are integrated correctly.

**S3 — Save-path round-trip**

Save was triggered. The "Page updated" green notice appeared. After reload, the combobox still showed `contact-form-7` and the attribute row showed `id=328`. WP-CLI meta verification confirmed:

```json
{
  "cta_shortcode": {
    "tag": "contact-form-7",
    "atts": { "id": "328" }
  }
}
```

The `content` key is absent (correct — empty string is not serialised). This proves the compound value serialisation contract from wpi-6-6 is correct end-to-end.

**S4 — Published frontend renders CF7 form**

The fixture post was published. The frontend render showed a CF7 form with inputs `your-name`, `your-email`, `your-subject`, `your-message`, and a Submit button. Snapshot confirmed all elements. This proves the wpi-6-4 `wce_text()` fix (removal of `wp_kses_post` that had been stripping `<form>` markup) and the `wce_compose_shortcode_value` PHP composition helper are correctly wiring the stored `{tag, atts}` value into a rendered shortcode string.

**S5 — Functional CF7 form submission**

The form was filled with test data and submitted. CF7's AJAX handler was reached and returned: "There was an error trying to send your message. Please try again later." This is CF7's own AJAX response indicating that the submission was processed but email delivery failed (expected in the development Docker environment where SMTP is not configured). Per the task prompt, this is the PASS condition — it proves the form is markup-AND-behaviour equivalent to a hand-authored shortcode.

### Cross-Evaluator Agreement

The evaluator independently executed all five scenarios against a second fixture post (ID 341) and reached identical conclusions. WP-CLI meta shape matched exactly. No discrepancy between generator and evaluator verdicts.

### Acceptance Criterion Status

**Phase 6 acceptance criterion MET.** From spec.md:

> Premium build only: the `shortcode` field type is registered, the registered-shortcodes REST route returns the expected payload, and the rendered output matches what a hand-authored shortcode of the same shape would produce.

The rendered CF7 form (`contact-form-7` with `id=328`) is functionally identical to hand-authoring `[contact-form-7 id="328"]` in post content. The form accepts submissions through CF7's AJAX handler. Both generator and evaluator confirmed this independently.

### A6 Assessment

**Assumption A6** ("Freeform key/value attribute editor is sufficient v1 UX for shortcode field") was assessed during the live session.

The generator's assessment (corroborated by the evaluator's independent run):
- **Intuitive**: Yes. The "Add attribute" button is self-describing; no documentation needed.
- **Flow naturalness**: Natural. Add/remove flow is self-evident; trash icon is inline per row.
- **Input field sizing**: Adequate for the v1 use case; `id` key and `328` value fit comfortably.
- **v1 sufficiency for CF7**: The single-attribute case handled cleanly. Combobox for tag selection populated from the REST endpoint.

**Verdict: A6 Confirmed (sufficient v1).** Possible future refinements (attribute autocomplete from shortcode introspection, friendly labels like "Form ID") would be nice-to-have enhancements but are not blockers.

## Git Status

At close, `git diff --stat` shows:
- `.context/praxis/specs/wordpress-integrations/tasks/wpi-6-7/handoffs/index.yaml` (modified — generator/evaluator entries added)
- `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` (modified — Option A fixture edit)
- `site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` (modified — Option A fixture edit)

Untracked:
- `tasks/wpi-6-7/handoffs/generator-result-1.md`
- `tasks/wpi-6-7/handoffs/evaluator-result-1.md`
- `tasks/wpi-6-7/handoffs/process-reflection-generator.md`
- `tasks/wpi-6-7/handoffs/process-reflection-evaluator.md`
- `tasks/wpi-6-7/handoffs/screenshots/` (evidence artefacts)

All changes are scoped to the expected deliverables plus the pre-approved fixture edits. No production source code changes other than the pre-approved `cta-1.yaml` / `cta-1.blade.php` additions.

## Deviations

### Option A fixture edits (pre-approved)

Two Sage source file edits (`cta-1.yaml`, `cta-1.blade.php`) were required to give the ShortcodeField a live block template for the test. Explicitly permitted and pre-approved by the task prompt. The Blade template was NOT structurally modified — the render path goes through `wce_text()` + `wce_compose_shortcode_value` transparently. These edits add a `cta_shortcode` shortcode field to the cta-1 section; they are additive and do not break existing fields.

### Screenshot path syntax (minor, non-blocking)

The `agent-browser screenshot --path=<absolute>` flag syntax was incorrect during the generator pass — agent-browser treats the path as a positional argument, not a `--path=` named flag. An artefact directory was created at a misnamed path and subsequently cleaned up. All screenshots are present in `handoffs/screenshots/`. The evaluator used correct positional syntax throughout. Not a blocking finding; documented for agent-browser memory.

### CF7 submission response "error" not "success" (expected, per prompt)

The submission returned CF7's "There was an error trying to send your message. Please try again later." This is CF7's own AJAX response — the form was processed, but email delivery failed (Docker dev env, no SMTP configured). Per the task prompt, this is explicitly a PASS condition.

## Lessons Applied

### acceptance-criteria (weight 4, prescribed)

Applied. Scenario 5 (form submission) was explicitly exercised as the load-bearing acceptance evidence. Render-only verification was not considered sufficient — the submission reaching CF7's AJAX handler was required and achieved. The CF7 "error" response is categorically a submission response from CF7's handler, not a UI-layer failure, and meets the spec's pass condition.

### live-user-reproductions-belong-to-agent-browser-not-playwright (weight 4, prescribed)

Applied. The entire test was conducted via `agent-browser` against the live premium docker site. No Playwright tests were authored. The live CF7 form (ID 328) and the live CF7 plugin handler were the test subjects.

### build-step-before-browser-validation (universal)

Applied. `npm run build:premium` was run before any browser scenarios. The build output confirmed `ShortcodeField-2-btITOU.js` was included in the premium bundle. No stale dist risk.

### browser-crash-fallback-via-analysis (universal)

Not needed — no browser session errors occurred. Both generator and evaluator sessions completed without incident.

### agent-git-discipline (universal)

Applied. No git commit performed. All modified files scoped to expected deliverables. Orchestrator handles all git ops.
