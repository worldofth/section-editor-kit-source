# Human Decision Result — Phase 7.5 Review

**Reviewer:** tomh
**Date:** 2026-05-19
**Pipeline step:** human-decision (iteration 1)
**Upstream:** `handoffs/review-result-1.md` → `../../../reviews/phase-7.5-review.md`

---

## Decision 1: Code Findings — **REQUEST_CHANGES**

Fix the items below in review-fix. The reviewer also raised a NEW finding not in the review report (NEW-1) that must be addressed in review-fix.

### NEW-1 (new finding raised by reviewer at decision time) — Mass-migration per-instance preview iframe renders unstyled HTML

- **Source:** Reviewer's own manual testing of the premium docker site mass-migration page.
- **Problem:** The per-PendingChange preview iframe (opened from the "Preview" button on a PendingChange row in the section-scope mass-migration list) renders unstyled HTML — no theme styles applied. Compare against the existing live `/wce-preview/` fragment endpoint used by the editor's section live-preview surface, which renders the full base template (head + footer, including scripts) minus the site header/footer chrome.
- **Expected:** The preview iframe should render the section using the same full-base-template strategy as the live preview surface — head with stylesheets + body with section + footer with scripts.
- **Scope:** Likely touches both the PHP fragment endpoint (PreviewController or equivalent on the mass-migration path) and the React iframe consumer (`MassMigrationPreviewDialog` or `MassMigrationPendingChangeList`). Need to first read the live-preview fragment renderer to understand the "full base template, no header/footer chrome" pattern, then bring the mass-migration fragment endpoint to parity (or, if it's the same endpoint, fix the rendering path).
- **Severity:** Treat as **High** for review-fix routing — the per-PendingChange preview is the operator's confidence signal before applying a migration, and an unstyled preview defeats the UX.
- **Acceptance:** Open the mass-migration page for handle `header-5`, click Preview on a PendingChange row, confirm the iframe renders with theme styles applied (visually matching the live editor preview surface).

### M1 — Walker depth-guard documentation — **ACCEPTED (add comment)**

Action: add a header comment to both walker entrypoints (`migrateFieldsLevel` in `src/lib/migrations/migrateSections.ts` and `SectionDescent::collectSectionInstances` in `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php`) stating that descent depth is bounded by the human-authored config tree depth, no explicit max-depth guard is enforced because reconcileFields does not enforce one either, and there are no shared references so infinite-loop risk is structurally absent.

### M2 — `setAtPath` empty-path / empty-rest no-op — **ACCEPTED (option B: add PHPUnit test)**

Action: add a PHPUnit test that exercises both the empty-`$path` and `count($rest) === 0` branches and asserts the documented no-op semantics. No production-code change.

### M3 — Per-instance failure surfacing — **EXPANDED (per-instance OPTIONS, not just per-instance failures)**

Reviewer expanded scope: it's not just about per-instance failures — the operator should see **a separate PendingChange option per section instance** on a page. If a page contains 3 instances of `header-5`, the mass-migration list should show 3 PendingChange rows for that page, one per instance, each with its own Apply/Delete-value/Manually-edit/Preview controls.

Action: extend the PHP per-instance handling in:
- `handleMigrationsPreview` — emit one PendingChange per `(post_id, sectionPath)` pair instead of one per `(post_id, rule)` pair when the section appears multiple times on the page.
- `handleMigrationsApply` — accept a `sectionPath` (or equivalent identifier) on the apply request so the operator can target a single instance; aggregate apply failures per-instance in the response.
- `handleMigrationsApplyAll` — apply to every instance on every affected post (existing behaviour is correct for apply-all).

PendingChange shape should carry the `sectionPath` (and possibly an `instanceLabel` derived from `[handle, id]` or `[handle, idx]`) so the React list can render a stable per-instance row. Update `MassMigrationPendingChangeList` and any PHPUnit / vitest coverage accordingly.

This is a meaningful UX shift, not a cosmetic fix. If scope feels too large for review-fix and would push beyond the phase boundary, surface that in the review-fix handoff and we'll decide whether to carve to a follow-up task in Phase 999 or extend the phase.

### M4 — `resolveScopeResources` phpstan type annotation — **SKIP**

Pre-existing pattern; defer.

### M5 — TS walker unmatched-config preservation comment — **ACCEPTED**

Action: add the recommended comment at `src/lib/migrations/migrateSections.ts:67` noting intentional orphaned-section preservation and the reconcileFields-vs-walker semantic split.

### L1 — `SectionDescent.php:229` docblock example — **SKIP**
### L2 — Inline styles on error/empty-state spans — **SKIP**
### L3 — `MassMigrationPage.tsx:437` complex disabled expression — **ACCEPTED (extract to derived value)**

Action: extract `previewButtonDisabled` (or similar) as a named derived value with a clarifying comment for each clause.

### L4 — Auto-submit asymmetry check — **SKIP (N/A; auto-submit not implemented)**

---

## Decision 2: Lesson Recommendations — **Approve all**

- L-Rec-1: **Approve** — refine `section-callsites-must-mirror-reconciliations-recursive-descent.md` detail file with the cross-source walker symmetry sub-discipline paragraph. Keep weight 5.
- L-Rec-2: **Approve** — author new lesson `live-user-reproductions-belong-to-agent-browser-not-playwright.md` at weight 3, category process. Register in `lessons/index.yaml` and increment `total_lessons`.
- L-Rec-3: **Approve** — author new lesson `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents.md` at weight 2, category architecture. Register in `lessons/index.yaml` and increment `total_lessons`.

(Reviewer's "Skip" wording on L-Rec-3 in the prior options framing is superseded — reviewer's actual response was "approve changes" for lessons en bloc.)

---

## Decision 3: Template Catalogue Recommendations — **Approve all**

- T1: **Approve** — add Playwright-vs-agent-browser gating guidance to `templates/generator/playwright-spec-multi-layer.md` and to the create-tasks task-shaping prompt.
- T2: **Approve** — add `## VERIFY-AT-RUNTIME claims` section to `templates/static-context/predecessor-output.md`.
- T3: **Approve** — add a step to `templates/evaluator/prompt.md` (or `templates/evaluator/standard.md`) that reads `playwright.config.ts` for canonical project names before any Playwright dispatch.

---

## Routing

Decision 1 verdict is **REQUEST_CHANGES**. Proceed to review-fix with the accepted Code Findings (NEW-1, M1, M2, M3, M5, L3) plus all Decision 2 lesson edits and all Decision 3 template edits.

Skip the explicitly-skipped Code Findings (M4, L1, L2, L4).

After review-fix, proceed to documentation.
