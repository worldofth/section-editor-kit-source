## Session 11 - 2026-07-17T11:15:00Z

### Task: lpl-4-review - Phase 4 review-fix: reference implementation + live validation

**Status**: passed
**Complexity**: 1hr
**Type**: review-fix

### Remediation outcome

Phase 4 review returned APPROVE with no Critical/High/Medium and two Low findings (L1, L2), both
forward-looking documentation obligations for lpl-5-1's theme-author guide — not defects in the
shipped reference `app.js`. The human decision (human-decision-result-1.md) escalated to
**REQUEST_CHANGES — "fix all"** (Decision 1, `review-fix-all-scope`: every severity incl. Low),
approved the Section 2 lesson recommendation (Decision 2), and approved both Section 3 template
catalogue recommendations (Decision 3). The spec Review Trigger did NOT fire (A3/A7 both cleanly
`validated`), so there was no A3/A7 resolution shape to record.

This review-fix applied that scope INLINE. Because L1/L2 are guide obligations and Phase 5 surfaces
(theme-author guide, README, diagrams) are walled off to lpl-5-1, the correct remediation for the
two Lows is to **record the obligations durably** with the human's framing — not to draft the guide
here and not to alter the non-defective reference code (reviewer: "not grounds for any change" /
"adequate for a reference"). This mirrors the lpl-3-review precedent (session-009), which carried
its L3 Phase-4 obligation into the predecessor generator handoff plus a durable record. No client or
server surface was touched; `app.js` and `kitchen-sink.blade.php` are byte-identical at HEAD.

### What was done

**L1 — post-load rider framing (jQuery-absent is the normal case) — durable record + handoff carry-forward:**
- `spec.md` — refined AVL row A6's Outcome cell to embed the human's verbatim framing: jQuery-absent
  is the **expected normal case** (this project uses plain JavaScript only, no jQuery); the
  `post-load` rider is **feature-detected legacy compatibility only** (Jetpack-style infinite scroll
  emits a jQuery `post-load` event), zero-cost when jQuery is absent, and its unexercised status on
  this fixture is expected — not a deficiency. Recorded the lpl-5-1 guide obligation inline: present
  the rider as a defensive jQuery-present legacy path and state the **marker** (not the rider firing)
  is what was empirically validated (no over-claim of live rider coverage).
- `tasks/lpl-4-1/handoffs/generator-result-1.md` — added a `## Phase 5 guide obligations (L1/L2)`
  section to the as-built handoff that lpl-5-1's guide authoring runtime-reads, so the obligation
  travels with the reference-implementation description the guide lifts from.

**L2 — generalise the cleanup registry beyond the one demonstrated vector — durable record:**
- Recorded in the same `generator-result-1.md` obligations section: the reference shows teardown for
  one representative vector (window resize); the guide must make explicit that timers, observers, and
  document-level listeners follow the SAME `widgetCleanup.set(el, () => …)` / `destroyWidgets` lookup
  pattern, so authors generalise rather than copy only the resize case. (The registry docstring in
  `app.js` already names the broader class — no code change warranted; the obligation is the guide's.)

**Decision 2 — lesson summary-broaden (weight unchanged):**
- `lessons/index.yaml` — broadened `bundle-rebuild-precondition-for-typescript-regressions`'s summary
  (weight stays 5) with a "Theme-bundle extension" clause: the same precondition applies to the Sage
  theme's OWN separate Vite pipeline (`app.js` → `public/build/assets/app-*.js` via
  `public/build/manifest.json`'s `resources/js/app.js` file key; `app-l0sNRNKZ.js` → `app-2Ga9wrsb.js`
  in lpl-4-1), not the plugin's `dist/assets/`. No weight change, no new lesson, `total_lessons`
  unchanged at 71.
- `lessons/bundle-rebuild-precondition-for-typescript-regressions.md` — added a matching
  "Theme-bundle extension" paragraph so the detail file and index stay consistent.

**Decision 3 — template catalogue (two recommendations):**
- T-rec-1 [medium]: `templates/generator/general.md` — added an "Assumption-validation road-test
  handoff convention (AVL-carrying generator steps)" subsection codifying the titled `### A{n}` +
  `**Verdict:** validated | CHALLENGED` handoff shape for any generator step carrying AVL rows,
  including the challenge-is-pass-eligible framing and the honest-inert-on-fixture disclosure rule,
  and the explicit note that the full three-outcome template is over-machinery for independent binary
  verdicts.
- T-rec-2 [low]: `.claude/skills/agent-browser/SKILL.md` — folded in the two recorded frictions:
  (a) a new "Selecting the preview iframe (WYSIWYG-iframe exclusion)" subsection naming the
  `[...document.querySelectorAll('iframe')].find(f => !f.id.startsWith('wysiwyg'))` selector and the
  re-resolve-each-time discipline (hardens the `sek-preview-payload-capture` snippet too); (b) a
  "collapse the dragged item first" note added to the existing dnd-kit Notes list (an expanded
  field-heavy accordion pushes sibling grips off the viewport).
- Catalogue sync: `templates/composition-diagram.md` reviewed and left unchanged — no template FILE
  was added, renamed, removed, or materially re-scoped. T-rec-1 is a subsection addition WITHIN the
  existing `generator/general.md`; its selection-guidance entry in the composition diagram is
  unaffected. T-rec-2 targets a skill file and Decision 2 targets the lessons corpus — neither is a
  catalogued template file.

### Validations

Full gate re-run (all green, matching the review baseline on the byte-identical code tree):
- `npm run type-check` — PASS (exit 0)
- `npm run lint` — PASS (exit 0)
- `npm run test` — PASS (exit 0; 131 files, 2073 tests — identical to the review baseline)
- `make test` — PASS (exit 0; 261 tests, 1369 assertions; same two pre-existing WP-core
  `strpos()/str_replace()` null-deprecation notices, no PHP in this diff — not a finding)
- `lessons/index.yaml` — parses as valid YAML (`python3 -c "import yaml; yaml.safe_load(...)"`).

No theme rebuild, no browser re-verification, and no Playwright re-dispatch were required or run:
this remediation touched only markdown + YAML (spec durable record, a handoff, the lessons corpus,
two template/skill files). Zero `src/`, PHP, Blade, theme-JS (`app.js`), or config-consumed-at-runtime
surface changed — `git status --porcelain` shows only `.context/praxis/**` + `.claude/skills/**`
markdown/yaml. The code-validation surfaces are byte-identical to the review's green baseline, so the
build/browser/e2e gates are deterministically unchanged; the four value-asserting Playwright specs
re-dispatch only if a fix touches Blade/template output, which none did.

### Learnings

- A "fix all" verdict on findings that are pure downstream-phase documentation obligations is
  satisfied by recording the obligations durably (spec record + the handoff the next phase reads +
  the session), not by manufacturing a code change to a non-defective reference — and not by drafting
  the walled-off next-phase guide. The human's framing intent (jQuery-absent is the normal case, the
  rider is legacy-compat only) is captured verbatim in the spec durable record so lpl-5-1 inherits it.
- The bundle-rebuild precondition is generator-agnostic across Vite pipelines: the Sage theme's own
  `app-*.js` bundle is the load-bearing freshness signal for theme-JS lifecycle changes, exactly as
  the plugin's `dist/assets/` is for editor code — captured in the broadened lesson summary.

### Lessons Applied

- `review-fix-all-scope` (weight 5) — applied the human's "fix all" verbatim; addressed BOTH Lows
  (L1, L2) rather than dismissing them as cosmetic, via durable-record remediation appropriate to
  documentation-obligation findings.
- `spec-trajectory-decisions-in-spec-durable-records` (weight 3) — recorded the human's L1 framing in
  spec.md's AVL A6 Outcome cell (closure and every future spec reader see it), not only in the
  handoff/session; carried the L1/L2 guide obligations into the as-built handoff lpl-5-1 reads.
- `handoff-runtime-read` (weight 5) — read the lpl-4-1 generator-result-1.md and lpl-3-1 lifecycle
  handoffs to source the shipped contract before recording obligations against the reference.
- `test-failures-never-out-of-scope` / `fix-all-errors` — ran the full gate green (incl. `make test`)
  despite a docs-only diff; confirmed the byte-identical code tree still passes.
- `agent-git-discipline` (weight 3) — no git commits; orchestrator owns git.

### Next action

- Recommend a re-review pass so Phase 4 closes on a verified remediation, then mark lpl-4-review
  passed and proceed to Phase 5 (lpl-5-1). lpl-5-1's guide authoring MUST honour the L1/L2 obligations
  now recorded in spec.md's AVL A6 cell and the lpl-4-1 generator-result handoff, and the broadened
  bundle-rebuild lesson applies to any future theme-JS change.
