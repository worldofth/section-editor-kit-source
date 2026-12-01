# Human Decision — Phase 7 Review

Verdict captured from human after the review step produced `review-result-1.md` and the human conducted manual testing on the running site.

## Routing summary

Two parallel tracks, captured here so review-fix and the orchestrator can act on each cleanly:

1. **Review-fix track (in scope for this step)** — only the code findings, lesson recommendations, and template recommendations that the review subagent surfaced from the existing implementation. Bounded, mechanical, fits inside a single review-fix iteration.

2. **Phase 7.5 track (out of scope for this step)** — the five bugs surfaced by the human's manual testing of the live site. These are real defects but they require new generator/evaluator task pipelines, not a single batched fix:
   - MT-4 alone is an architectural change (two callsites + new shared recursive descent helper + parity test corpus extension) that needs the generator/evaluator loop to catch the kind of runner/callsite mismatch that produced the bug in the first place.
   - MT-2 and MT-3 are surface-level UX fixes that still want their own evaluator pass because they touch existing public behaviour (clipboard contract; mass-migration handle selector).
   - MT-1 and MT-5 are cosmetic / scope-cleanup tasks but they can be batched into a Phase 7.5 entry for trail completeness.

   These five findings will be turned into Phase 7.5 tasks via the `create-tasks` route after this human-decision step + review-fix + documentation close. They are NOT input to review-fix.

## Decision 1: Code Findings — REQUEST_CHANGES (review-subagent findings only)

Scope: fix H1, H2, M1, M3, L1, L2, L3 from the review report. M2 is acknowledged as normal behaviour with nothing to fix.

### From the review report (in scope for review-fix)

- **H1** — fix: backport the `handleMigrationsApply` section-scope routing fix to `handleMigrationsApplyAll`. (Was deferred from ifm-7-1 as "no test exercised it"; the review surfaced that operator-visible silent corruption is the real risk.) Add PHPUnit coverage symmetric with the existing apply test.
- **H2** — fix: when Apply All runs, disable per-row action buttons (Accept / Delete Value / Manually Edit / Preview) to prevent two-writer race against the apply-all endpoint. Conversely, when any per-row action is in flight, the Apply All button should already be disabled — verify the existing logic.
- **M1** — fix: reconcile spec.md A5 row. The reviewer recommended **Refined** (not "Confirmed" as documentation chose). Update spec.md's A5 row to **Refined** with the reviewer's rationale (affordance landed and exercised; "useful in practice" still pending real-world signal).
- **M2** — skip: iframe missing viewport meta + per-Preview stylesheet fetch is acknowledged as normal browser behaviour with nothing to fix.
- **M3** — fix: Playwright Tests 4–7 must tear down `wp_wce_section_usage` rows in their `finally` blocks so orphan rows don't accumulate across runs.
- **L1** — fix: Preview button aria-label / text duplication.
- **L2** — fix: unused `portalContainer` prop on `MassMigrationPreviewDialog` (verified unused at HEAD).
- **L3** — fix: inline-styles in `MassMigrationPreviewDialog` and surrounding components — promote to CSS classes where the style is static.

### Appendix verdicts

- Appendix A — Assumption A5: **Refined** (reviewer's verdict; supersedes documentation step's "Confirmed"). Captured in M1 above.
- Appendix B — Per-Row Action Coherence: 1 inconsistency surfaced (H2 above).
- Appendix C — Multi-Layer Assertion Discipline: clean.
- Appendix D — Cross-Task Contract-Shift Cleanup: clean.

### Out of scope for review-fix — routed to Phase 7.5

The following five findings were discovered by the human running the live free + premium site, NOT by the review subagent. They are real bugs that escaped the test net. They are explicitly **NOT input to review-fix** — they will be authored as discrete Phase 7.5 tasks via the `create-tasks` route after this review closes, so each one gets its own generator/evaluator pipeline.

Captured here for the create-tasks route to consume; review-fix must ignore them.

- **MT-1 (Phase 7.5, cosmetic)** — Inactive Fields accordion uses `last:border-b-0` which renders incorrectly. Fix the class. Small, can batch with MT-5 in a single Phase 7.5 task if create-tasks judges them paired.

- **MT-2 (Phase 7.5, UX/data)** — Copy-to-clipboard in `InactiveFieldsPanel.tsx:30` calls `JSON.stringify(value)` so a string value `hello` lands on the clipboard as `"hello"` (with literal quote marks). For primitive string values, write the raw string; reserve `JSON.stringify` for objects/arrays. Update unit tests accordingly. Wants its own evaluator pass because it changes a public contract (clipboard output).

- **MT-3 (Phase 7.5, UX)** — Mass Migration page uses a free-text input for the section handle. Replace with a dropdown of available section handles (sourced from the existing section catalogue surface). Free-text leads directly to MT-4 below since operators have no signal about what handles even exist. Discrete React task with browser-test coverage.

- **MT-4 (Phase 7.5, Critical — architectural)** — **Migrations defined on a section config (`header-5.yaml`) do not run anywhere**:

  - **Edit-time (TS runner)** — `src/main.tsx:177` only feeds `config.migrations` (the page-type config) into `migrateAfterReconcile`. There is no code path that iterates a page's section instances and runs each section's `section.migrations` against its `(values, lostValues)`. The architecture assumed migrations live on the page-type config only.

  - **Mass Migration (PHP runner)** — `RestController.php:1352` reads `$data['sections']` for section-scope, but actual page posts store sections under `page_tabs.content_tab.content[]` (tabs-based wrapper shape), or potentially under arbitrary repeater-of-sections / children fields. The handler only matches the simple top-level-sections shape, so for any real fields-based page-type config, the section iteration yields zero entries — the operator sees "no migrations" even when the handle is correct and the value is present.

  Verified manually with posts 222 and 224 in the premium docker site (`_wce_data` payload captured during triage). The migration-runner contract itself (pure transform over values+lostValues) is correct; the **callsites are too narrow**.

  ### Architectural constraint — Phase 7.5 tasks MUST honour this

  **The location of section instances is not a fixed path.** Section instances can appear at any depth inside any combination of `sections` / `children` / `tabs` field-type wrappers, and the wrapping shape is determined entirely by the page-type config tree. There is no enumerable list of "places sections can live"; the answer is "wherever the config says, at whatever nesting."

  Reconciliation (`src/lib/sectionsDataLayer.ts → reconcileFields`) handles this by being **purely recursive over the config tree**: when it walks a config and hits a `sections` / `children` field, it recurses into the matched sub-config; when it hits a `tabs` field, it recurses into each tab's `fields`. The descent is driven by the config discriminator at each level, not by a precomputed path table.

  **Migration application MUST follow the same recursive walk, not "find paths and then loop over sections at those paths."** The reasons:

  1. A path-and-loop implementation requires enumerating every possible nesting shape (`page_tabs.*.content[]`, `repeater.children[].sub_sections[]`, etc.), which is unbounded and re-derives information the config tree already carries.
  2. A path-and-loop implementation drifts the moment a new wrapper field-type is added or an existing one nests differently — it duplicates the reconciliation logic in a parallel walker that will fall behind.
  3. The runner contract (`migrateAfterReconcile`) is already shaped correctly: pure transform over a single `(values, lostValues, fieldConfigs, migrations)` tuple. The fix is at the callsite layer, not the runner.

  Correct shape of fix (Phase 7.5 create-tasks should split this into discrete TS + PHP tasks, each with its own evaluator pass):

  - **TS edit-time task**: extend the recursive descent (either by augmenting `reconcileFields` to apply migrations inline at each section-instance boundary it constructs, or by adding a sibling recursive walker that mirrors `reconcileFields`' descent contract and calls `migrateAfterReconcile` at each section-instance boundary). At every recursive entry into a section instance, the call has access to the section-config (which carries `migrations`) and the section instance's `(values, lostValues)` — exactly what the runner needs. Failures accumulate into the existing module-level buffer.

  - **PHP mass-migration task**: mirror the same recursive shape. The PHP side already has a config tree (from `ConfigLoader`) and a `_wce_data` tree; the section-scope handler must walk them in lockstep — at every section instance encountered during the descent whose handle matches the requested scope handle, invoke the runner. Do NOT introduce a "find paths to this handle, then iterate" shortcut; that re-derives nesting and will diverge.

  - **Reuse, do not duplicate**: if the existing usage-index walker (`findAffectedPagesByHandle`) already encodes this descent, lift its shape into a shared helper that both the usage index and the migration callsite use. If it doesn't, factor the descent once and use it from both surfaces. The TS and PHP sides each get their own descent helper (parity is on the runner contract, not the walker), but each helper should be a single reusable function on its side.

  - **Tests**: parity-cases.json stays unchanged (it pins runner contract, not iteration shape). Add new fixtures/tests that prove the **recursive descent** is correct: (a) edit-time migrations on a section config run when the section is mounted inside `page_tabs.content_tab.content[]`; (b) the same when nested inside a repeater-of-sections inside a tab; (c) mass-migration preview/apply against those same shapes returns the expected `pending_changes`. Aim the test corpus at descent shapes, not at single hardcoded paths.

  ### Why this matters

  Without the recursive shape, every future wrapper field-type (or nesting permutation) is a silent regression: the wrapper renders fine in the editor (reconcileFields handles it), but migrations stop firing for any section that lands inside that new wrapper. The fix has to match reconciliation's contract — recursive, config-driven, no hardcoded paths — or it ships another half-finished surface.

  This is the load-bearing finding from the manual test pass. Without it, Phase 7 ships a feature that doesn't fire for the only real page-type shape we actually use.

- **MT-5 (Phase 7.5, scope cleanup)** — A "usage" button appears on the section accordion inside the content editor (`ComponentCard.tsx`). It was either left behind from an earlier feature or was never intended for the editing surface. Remove it from the content-editor accordion (keep it wherever else it lives if it has a home in the admin / config-editor surfaces — confirm by grep before deleting). Can batch with MT-1 if create-tasks pairs them.

## Decision 2: Lesson Recommendations — APPROVE ALL

- New lesson `pre-pinned-server-side-resolution-for-cross-boundary-fields` (weight 2) — **Approve** per reviewer's wording. In scope for review-fix.
- Reinforcement note on `playwright-spec-multi-layer-assertion-shape` — **Approve** queueing weight bump 4 → 5 for next `compact-lessons` cycle (do not bump in this review-fix; record the recommendation as a note). In scope for review-fix.

One new lesson surfaced by the manual-test findings — also in scope for **this** review-fix step, since lessons should be captured at the point they're surfaced, not deferred:

- **New lesson** `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5, category architecture) — captures the MT-4 root cause: section instances live wherever the page-type config places them, at arbitrary depth inside `sections` / `children` / `tabs` wrappers. Reconciliation handles this by recursing the config tree; any feature that consumes section data (migrations, validation, indexing, anything section-scoped) must mirror that same recursive descent. Do NOT enumerate "places sections can live" or implement a path-find-then-loop walker — both shapes silently drift the moment a new wrapper or nesting permutation is introduced. The rule: if reconcileFields recurses through it, your feature recurses through it the same way, driven by the same config discriminators. Phase 7.5 tasks will reference this lesson as their primary architectural anchor.

## Decision 3: Template Catalogue — APPROVE ALL

All four template recommendations from the review report are approved as-is. In scope for review-fix:

- T1 — codify cleanup-sweep + portal-container audits in `templates/evaluator/prompt.md`.
- T2 — add primitive-availability-check to `templates/generator/react-component.md`.
- T3 — codify multi-iteration handoff format (e.g., generator-result-{N}.md naming, iteration field in handoff index).
- T4 — (if the reviewer surfaced a fourth recommendation; see review-result-1.md). Approved.

Plus one template tweak surfaced by MT-4 — also in scope for **this** review-fix step:

- **T5 (new)** — `templates/spec/spec.md` or the create-spec / create-plan checklists should include an explicit "recursive descent contract" reminder when a feature operates on section-scoped data. Wording suggestion: *"If your feature consumes section data, it must mirror reconcileFields' recursive descent contract. Do NOT enumerate paths to section instances; recurse the config tree by the same discriminators (sections / children / tabs) and invoke your feature's transform at each section-instance boundary encountered. Section instances live wherever the page-type config places them; there is no fixed location."*

## Routing

- `review-fix` step **WILL RUN** with the bounded scope above:
  - **Code**: H1, H2, M1, M3, L1, L2, L3.
  - **Lessons**: reviewer's two recommendations + the new `section-callsites-must-mirror-reconciliations-recursive-descent` lesson.
  - **Templates**: T1–T4 from reviewer + new T5.
  - **Out of scope**: all MT-* findings (routed to Phase 7.5 via create-tasks after this task closes).
- `documentation` step runs after review-fix completes. Phase 7 review closes with `status: passed`.
- After Phase 7 review closes, the next step is invoking the `create-tasks` route to author Phase 7.5 from the MT-1..MT-5 findings captured above. Phase 7.5 is a follow-up phase under the same spec, not a new spec.

## Most-Relevant Task

Not a BLOCK — review-fix is the resolution path. If review-fix exhausts the three-failures guardrail, the most relevant task to mark `failed` is **ifm-7-review** itself (this human-decision result is its primary input).
