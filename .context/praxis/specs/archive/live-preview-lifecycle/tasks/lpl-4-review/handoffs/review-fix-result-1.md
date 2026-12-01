# Review-Fix Result — lpl-4-review (iteration 1)

**Scope executed:** the recorded human-decision scope, verbatim and inline. Decision 1 =
REQUEST_CHANGES "fix all" (L1, L2 — every severity incl. Low); Decision 2 = approve the lesson
recommendation; Decision 3 = approve both template catalogue recommendations. The spec Review Trigger
did NOT fire (A3/A7 both cleanly `validated`), so there was no A3/A7 resolution shape to record. No
re-scoping, no re-asking.

**Remediation shape:** documentation-only / durable-record. Both Lows are forward-looking
documentation obligations for lpl-5-1's theme-author guide (reviewer: L1 "not a defect and not grounds
for any change", L2 "adequate for a reference"; the human routed both to "theme guide must document").
Phase 5 guide surfaces are walled off to lpl-5-1, so the faithful "fix all" remediation is to record
the obligations durably with the human's framing — not to draft the walled-off guide and not to alter
the non-defective reference `app.js`. Client/server surfaces untouched; `app.js` and
`kitchen-sink.blade.php` byte-identical at HEAD. This mirrors the lpl-3-review precedent (session-009).

## Findings table

| ID | Severity | Disposition | Where fixed |
|----|----------|-------------|-------------|
| L1 | Low | **Recorded (durable obligation + human framing)** | `spec.md` AVL A6 Outcome cell (human's jQuery-absent-is-normal / feature-detected-legacy-compat framing + lpl-5-1 guide obligation); `tasks/lpl-4-1/handoffs/generator-result-1.md` new "Phase 5 guide obligations (L1/L2)" section |
| L2 | Low | **Recorded (durable obligation)** | `tasks/lpl-4-1/handoffs/generator-result-1.md` same section (guide must generalise the `widgetCleanup.set` / `destroyWidgets` registry pattern to timers/observers/document-listeners, not just the demonstrated resize vector). No code change: the `app.js` registry docstring already names the broader class |

No Critical / High / Medium findings existed. No reference-implementation or widget-markup code change
was warranted (the reviewer found no scoping/marker/cleanup/tolerance defect).

## Lesson changes applied (Decision 2)

- **Summary-broadened** `bundle-rebuild-precondition-for-typescript-regressions` (weight **unchanged**
  at 5) in `lessons/index.yaml`: added a "Theme-bundle extension (lpl-4-1)" clause — the same
  precondition applies to the Sage theme's OWN Vite pipeline (`app.js` → `public/build/assets/app-*.js`
  via `public/build/manifest.json`'s `resources/js/app.js` file key; `app-l0sNRNKZ.js` →
  `app-2Ga9wrsb.js`), not the plugin's `dist/assets/`.
- Added a matching "Theme-bundle extension" paragraph to the detail file
  `bundle-rebuild-precondition-for-typescript-regressions.md` for index/detail consistency.
- No new lesson, no weight change, no deprecation/merge. `total_lessons` stays 71.

## Template catalogue changes applied (Decision 3)

- **T-rec-1 [medium]** — `templates/generator/general.md`: new "Assumption-validation road-test
  handoff convention (AVL-carrying generator steps)" subsection codifying the titled `### A{n}` +
  `**Verdict:** validated | CHALLENGED` handoff shape, the challenge-is-pass-eligible framing, the
  honest inert-on-fixture disclosure rule, and the "do NOT compose the full three-outcome template for
  independent binary verdicts" guidance. Cites lpl-4-1.
- **T-rec-2 [low]** — `.claude/skills/agent-browser/SKILL.md`: (a) new "Selecting the preview iframe
  (WYSIWYG-iframe exclusion)" subsection naming the
  `[...document.querySelectorAll('iframe')].find(f => !f.id.startsWith('wysiwyg'))` selector +
  re-resolve discipline (and hardening the `sek-preview-payload-capture` snippet); (b) a "collapse the
  dragged item first" note added to the existing dnd-kit Notes (expanded field-heavy accordion pushes
  sibling grips off-viewport).
- **Catalogue sync:** `templates/composition-diagram.md` reviewed, **left unchanged** — no template
  FILE was added, renamed, removed, or materially re-scoped. T-rec-1 is a subsection WITHIN the
  existing `generator/general.md` (its composition-diagram selection-guidance entry is unaffected);
  T-rec-2 is a skill file; Decision 2 is the lessons corpus. None is a catalogued template file.

## Validation results

Full gate re-run — all green, matching the review baseline on the byte-identical code tree:

| Check | Command | Result | Detail |
|---|---|---|---|
| type-check | `npm run type-check` | PASS (exit 0) | |
| lint | `npm run lint` | PASS (exit 0) | |
| test | `npm run test` | PASS (exit 0) | 131 files, 2073 tests — identical to review baseline |
| php-test | `make test` | PASS (exit 0) | 261 tests, 1369 assertions; two pre-existing WP-core null-deprecation notices (no PHP in diff) — not a finding |
| yaml | `python3 yaml.safe_load(lessons/index.yaml)` | PASS | valid YAML |

No theme rebuild / browser re-verification / Playwright re-dispatch required or run: the diff is
markdown + YAML only (`git status --porcelain` = `.context/praxis/**` + `.claude/skills/**` docs).
Zero `src/`, PHP, Blade, theme-JS (`app.js`), or runtime-config surface changed, so the
build/browser/e2e gates are deterministically unchanged from the review's green baseline; the four
value-asserting Playwright specs re-dispatch only on a Blade/template-output change, which none is.

## Files changed

- `.context/praxis/specs/live-preview-lifecycle/spec.md` — AVL A6 Outcome cell refined (L1 durable record).
- `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-4-1/handoffs/generator-result-1.md` — added "Phase 5 guide obligations (L1/L2)" section.
- `.context/praxis/lessons/index.yaml` — `bundle-rebuild-precondition-for-typescript-regressions` summary broadened (Decision 2).
- `.context/praxis/lessons/bundle-rebuild-precondition-for-typescript-regressions.md` — matching "Theme-bundle extension" paragraph.
- `.context/praxis/templates/generator/general.md` — AVL road-test handoff convention subsection (T-rec-1).
- `.claude/skills/agent-browser/SKILL.md` — WYSIWYG-iframe exclusion subsection + dnd-kit collapse-first note (T-rec-2).
- `.context/praxis/specs/live-preview-lifecycle/progress/session-011.md` — created.
- `.context/praxis/specs/live-preview-lifecycle/progress/index.yaml` — session-011 registered (total/last 10→11).

## Recommendation

Recommend a **re-review pass** so Phase 4 closes on a verified remediation, then mark lpl-4-review
`passed` and proceed to Phase 5 (lpl-5-1). lpl-5-1's guide authoring MUST honour the L1/L2 obligations
now recorded in spec.md's AVL A6 cell and the lpl-4-1 generator-result handoff. The orchestrator owns
git and task-status transitions (`agent-git-discipline`) — no commits were made here.
