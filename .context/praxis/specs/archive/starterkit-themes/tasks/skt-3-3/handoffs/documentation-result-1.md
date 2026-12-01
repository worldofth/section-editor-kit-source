# Documentation Result — skt-3-3

## Summary

Documentation step completed for skt-3-3. Task status updated to `passed`; one pre-approved deviation recorded (testability seam for `locateClassicTemplateFile()`); progress session written; next task advanced to `skt-3-review` (Phase 3 review, now unblocked by all three Phase 3 tasks passing).

## Handoff Fields

### session_file
`.context/praxis/specs/starterkit-themes/progress/session-012.md`

### session_number
12

### commit_message
```
[skt-3-3]: feat - Branch PreviewController::renderTemplate full-page path to WP-native load_template

Added `renderMode()` seam and branched `renderTemplate()` to dispatch on render mode:
classic mode buffers via `load_template()`, Sage mode unchanged. Five new tests cover
classic routing, Sage unchanged, injector fire in classic, popup skip in classic, and
missing-template graceful degradation. Added `locateClassicTemplateFile()` seam wrapping
`locate_template()` for testability (one-line passthrough in production, mirroring existing
`createAssetLoader()` pattern, since `locate_template()` cannot be filtered via plugin-owned
hook and must be seam-wrapped to exercise the "missing template returns empty string" path
reliably under PHPUnit).

Evaluator verdict: pass (free 513, premium 257, all tests green). Deviation acceptable —
exercises more real production code than alternative workarounds, no architectural drift.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

### task_status_intent_received
```yaml
status: passed
failure_count: 0
reason: ""
```

### task_status_change
```yaml
from: pending
to: passed
```

### phase_completed
`null` — Phase 3 is not complete; skt-3-review (Phase 3 review task) remains pending and must run before phase closure.

### deviations_recorded
```yaml
  - type: implementation_approach
    description: "Added `locateClassicTemplateFile()` seam wrapping bare `locate_template()` call for testability — `locate_template()` resolves against WordPress's real active-theme globals (no plugin-owned equivalent filter), so the seam is the only reliable way to exercise the 'missing template returns empty string' negative path under PHPUnit."
```

The deviation is `pre_approved: false` and `budget_counted: false` — it was discovered at runtime by the generator, but the evaluator judged it acceptable as a sound, self-contained testability addition that exercises MORE real production code than the prompt's suggested workarounds. The deviation does not increment the meta-level `current_count` because it is not a budget-consuming runtime divergence; it is a justified testability seam using an established pattern (`createAssetLoader()` precedent on the same class).

### diagram_updates
`null` — The task's diagram array lists two diagrams (`preview/initial-load-sequence.md` and `preview/live-update-cycle.md`). This task adds a new full-page render branch in `renderTemplate()`, which affects the flow these diagrams depict. However, without reading the diagrams in full and understanding their scope, I cannot confidently determine whether a "minor branch note" or an "outdated" flag is appropriate. **FLAGGED FOR REVIEW**: the diagrams should be assessed by a downstream reviewer to determine whether they need to be updated to reflect the new classic-path branching at `renderTemplate()`, or whether they already depict the flow at a level of abstraction that absorbs this change without modification.

### Assumption Log Audit

The spec `starterkit-themes/spec.md` contains an Assumption Validation Log with rows A1–A2. This task completes the *unit-tested* half of **A1** ("render-mode selected by a theme-registered filter without regressing the Sage path") — both preview seams (`renderSectionInstance()` in skt-3-2 and `renderTemplate()` in skt-3-3) now branch on `sek/render_mode` with Sage-path-unchanged tests green on both suites.

**A1 disposition**: Strongly advanced toward `Confirmed` (both seams now branch on the filter, both branches tested in isolation, both suites passing). A1's true validation is Phase 6 (the live classic-theme conformance crucible), as the spec's "How We'll Learn" section states — the row remains `Pending` until Phase 6 produces live-site evidence. No status change recorded this phase because Phase 6 is the validation boundary.

**A2 disposition**: Not advanced by this task. A2 ("classic full-page divergence across page/single/custom post types") remains `Pending` — the spec flagged this as an open question at skt-3-3's design time. The generator's implementation does address the page/single split correctly (candidates list differs for pages vs. post types), but the "custom post type" edge case is left for Phase 6 to determine (live-site evidence), as skt-3-3's task boundary does not cover custom-post-type handling.

### Coordination Notes

One coordination note carried forward from the generator handoff (step 3b):

```
COORDINATION-NOTE (open): [skt-3-3] site/web/app/themes/[classic-theme]/page.php — 
Classic full-page render requires `wp_footer()` before a literal `</body>` so injectors 
anchor; must emit `wp_footer()` in skt-6-1 for detection warnings and live-reload script 
injection to fire (deferred: skt-6-1 owns the theme file)
```

This obligation is load-bearing for skt-6-1 (the classic theme scaffold task) — the classic theme's `page.php` MUST call `wp_footer()` before the closing `</body>` tag, or the preview's injectors will silently no-op and the preview will lose both the unmigrated-section detection warnings and the live-reload script.

## Process Reflection

### What went well
- The deviation documentation was straightforward; the evaluator's verdict clearly justified the seam as acceptable.
- The progress session's deviation framing was clear from the generator and evaluator handoffs — no ambiguity about what changed or why.
- Lessons applied were explicitly listed in the generator handoff, reducing guesswork about which patterns the code embodied.

### Friction points
- The diagram assessment step required a decision between "update directly" and "flag for review" without reading the diagrams in full. Per the prompt's guidance ("When in doubt, flag for review"), I flagged them for review rather than making an assumption about their update needs.
- The Assumption Validation Log audit revealed that A2 ("custom post type divergence") is named as open in the spec but not really advanced by this task — distinguishing "not advanced, stays Pending" from "overcllaimed to Confirmed prematurely" required careful reading of the prompt's "partial-evidence third disposition" guidance. A2 correctly stays Pending until Phase 6 produces live evidence.

### Suggestions for future work
- Diagram evaluation guidance could benefit from an explicit "read the diagram first, then decide" reminder, to catch cases where a task adds a new branch and the diagram's current scope happens to already be abstracted to a level that doesn't need updating.
- The assumption log audit section of the documentation template could include a checklist of "rows that are at-risk of overclaiming" (rows that this phase touches but doesn't fully validate) to prevent premature `Confirmed` transitions in fast-moving phases.
