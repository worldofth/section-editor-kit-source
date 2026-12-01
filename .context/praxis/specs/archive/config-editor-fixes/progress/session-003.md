## Session 3 - 2026-04-16T16:00:00Z

### Task: cef-1-review - Phase 1 review — Fix save crash
**Status**: passed
**Complexity**: 1hr

### What was done

Phase 1 review completed with a clean APPROVE verdict. The `Array to string conversion` crash on showcase.yaml has been conclusively fixed by eliminating the asymmetry between how `post_type` was modelled on disk (YAML array of strings) and in the editor (previously a single-string text field). The refactored design now models `post_type` as a repeater of strings in both places, mirroring the already-verified `link.types` and `address.countries` sibling patterns end-to-end.

Two implementation tasks executed cleanly with no findings that blocked Phase 2:

- **cef-1-1** replaced the scalar text field with a repeater-of-strings pattern and removed the invalidated design comment entirely. The generator applied the `refactors-replace` lesson faithfully — no commented-out residue, no dual-path fallback.
- **cef-1-2** updated ConfigTransformer.php's save and load arms to round-trip `post_type` as an array, with both arms structurally mirroring `address.countries` exactly (same function chains, same key names, same condition checks). The PHPUnit assertion was updated in place to `['posts', 'pages']`. The generator applied the `reconciliation-awareness` lesson faithfully, and the evaluator confirmed the fix with a full browser round-trip on the WordPress admin route.

Validation results across all checks: TypeScript type-check PASS, ESLint PASS, Vitest 1540/1540 PASS, Vite build PASS, PHP tests 316/316 PASS. A real browser round-trip on the WordPress-reachable showcase fixture (`site/web/app/themes/sage/resources/views/blocks/showcase.yaml`, not the dev-harness mirror) confirmed the save → success notice → reload → repeater remount cycle with `posts` and `pages` entries intact, byte-level diff confirmed no semantic change to the `post_type` block.

### Review Findings (by severity)

| Severity | Count | Status | Notes |
|----------|-------|--------|-------|
| Critical | 0 | N/A | None |
| High | 0 | N/A | None |
| Medium | 0 | N/A | None |
| Low | 2 | Not actioned | Both informational; human APPROVE on Decision 1 explicitly skipped code remediation |

**L1** (empty-array elision mirrors sibling pattern): The save path guards with `if (is_array($postTypes) && !empty($postTypes))`. If the editor submits an empty array, the `$opts['post_type']` key is not set, so the saved YAML omits `post_type` entirely rather than emitting `[]`. This matches the `address.countries` sibling exactly and is likely intentional convention. Informational only; no action recommended unless Phase 3's audit surfaces a consumer that distinguishes the two states.

**L2** (documentation handoff framing nit): The cef-1-2 documentation handoff framed the diagram evaluation as a choice between "update or flag outdated", but a more precise framing would have been "no-op (already outdated, orthogonal scope)". Cosmetic clarity issue, not a correctness error.

### Human Decisions

**Decision 1 (Code Findings)**: APPROVE. No code remediation required. The two Low findings are informational and need no action.

**Decision 2 (Lessons)**:
- **L2.1**: Approve — Increase `reconciliation-awareness` weight from 3 to 4. This lesson demonstrably prevented a production-critical bug (the showcase save crash) on top of the three Phase-6.5 tasks where it was originally codified. The sibling-mirroring discipline is the load-bearing advice and keeps paying off.
- **L2.2**: Approve — No change to `refactors-replace` (weight 3 stays correct). The lesson was applied cleanly, and the prompt-authoring pattern of enumerating negative-space requirements inline made the application effective.
- **L2.3**: Approve — Defer candidate new lesson "Browser reality-test for React-PHP round-trip tasks"; revisit if a future task misses the requirement. Arguable but already implied by `reconciliation-awareness` and currently carried in the evaluator template.

**Decision 3 (Template Catalogue)**:
- **T3.1 (medium)**: Approve — Add mandatory `make up && make isAccessible` preflight to `templates/evaluator/php-evaluator.md`. The evaluator hit Docker-not-running friction and explicitly recommends this as a required first step before any `php-test` or `browser` validation.
- **T3.2 (low)**: Approve — Strengthen browser-testing subsection to require re-snapshot after any scroll-then-expand sequence, not just after scroll alone. The evaluator described two ref-invalidation incidents when fields were scrolled to and expanded.
- **T3.3 (low)**: Approve — Capture WordPress admin route fixture path (`site/web/app/themes/sage/resources/views/blocks/*.yaml`, not dev-harness mirror `src/dev/configs/*.yaml`) in composition pipeline documentation. Prevents silent diff-target drift in future showcase round-trip tasks.

### Remediation Applied

**Routing**: Code remediation SKIP (Decision 1 APPROVE). Lesson edits APPLY L2.1. Template catalogue updates APPLY T3.1, T3.2, T3.3. All work was inline (no separate iterations; the review-fix step is complete).

**Lesson Changes**:
- Bumped `reconciliation-awareness` weight from 3 to 4 in `.claude/lessons/index.yaml`. Summary line was not rewritten, so no edit to `.claude/lessons/reconciliation-awareness.md` was required.
- `refactors-replace` weight stays at 3 (no edit).
- Candidate new lesson "Browser reality-test..." deferred per human decision (no file created).

**Template Catalogue Changes**:
- **T3.1**: Added mandatory Docker preflight subsection to `.claude/templates/evaluator/php-evaluator.md` at the top of Mechanical Checks, requiring `make up && make isAccessible` unconditionally before any `php-test` or `browser` check.
- **T3.2**: Strengthened the browser-testing Patterns subsection with explicit "Re-snapshot after DOM mutations" rule enumerating scroll, expand/collapse, and **scroll-then-expand (mandatory)** as triggers that invalidate prior refs.
- **T3.3**: Added "Fixture Path: WordPress Admin Route vs Dev-Harness Mirror" subsection to `.claude/templates/evaluator/php-evaluator.md` (inside save round-trip section), naming both paths explicitly and requiring admin-route round-trip verification to target the theme-level path.

**Composition Diagram Sync**: Updated `.claude/templates/composition-diagram.md` section for `evaluator/php-evaluator.md` to reflect the three template additions. No templates were added, renamed, or removed; the catalogue's template-reference list remains accurate.

### Deferrals

**L1 (empty-array elision)**: Deferred. The behaviour matches the established sibling pattern and there is no evidence of a consumer that distinguishes "unset" from "empty array". Phase 3's audit will be the next opportunity to surface such a consumer if one exists.

**L2 (documentation handoff framing)**: Deferred. Cosmetic clarity issue; the content was correct. May be addressed in a future documentation-improvement pass, not blocking Phase 2.

**L2.3 (new lesson candidate)**: Deferred. The discipline is currently carried by the evaluator template and the spec-level reality-test note. A new lesson risks duplication with `reconciliation-awareness`. Revisit if a similar task misses the browser-test requirement.

### Follow-on Tasks

The review report recommends three low-priority template improvements, all of which were approved and applied inline:
- **Medium priority**: Docker preflight mandate — applied as T3.1.
- **Low priority (two items)**: Browser testing guidance (scroll-then-expand re-snapshot, fixture-path distinction) — applied as T3.2 and T3.3.

No new tasks are needed; all recommendations were addressed by the review-fix step within the inline remediation scope.

### Lessons Applied

- **reconciliation-awareness** (weight bump 3 → 4): The original lesson prescribed mirroring an already-verified sibling pattern exactly and browser-testing the real PHP → JSON → React → PHP flow. The review confirmed both were applied faithfully in cef-1-2 — both arms mirror `address.countries` structurally, and the evaluator confirmed the shape is correctly recognized by `reconcileValues` on reload. The weight bump to 4 reflects that this lesson now demonstrably prevented a production-critical bug.

### Validation

| Check | Result |
|-------|--------|
| `npm run type-check` | PASS |
| `npm run lint` | PASS |
| `npm run test --` | PASS (1540/1540) |
| `npm run build` | PASS |
| `make test` | PASS (316/316, 1095 assertions) |
| Browser round-trip | PASS (WordPress admin route, full save-reload cycle on theme-level showcase fixture) |

All validations clean. No regressions introduced by the template and lesson edits (which were confined to `.claude/lessons/index.yaml`, `.claude/templates/evaluator/php-evaluator.md`, and `.claude/templates/composition-diagram.md`).

### Phase-specific Checkpoints

This session explicitly records that the browser save round-trip was executed during the original phase run (cef-1-2's evaluator, not added during remediation). The real round-trip on the WordPress-reachable showcase fixture is the single most load-bearing signal for whether Phase 1 genuinely passed, and it was captured as a procedural checkpoint at the time of execution. This confirms Phase 1's exit criterion is met: the fix is verified end-to-end under real data flow.

The fixture-reachability distinction (theme-level showcase at `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` vs dev-harness mirror at `src/dev/configs/showcase.yaml`) was clarified during task authoring in cef-1-2's promptexecution and is now locked into the template as T3.3 to prevent future drift.

### Next action

Mark `cef-1-review` as `passed` in tasks/index.yaml. Advance `current_phase` to 1 (already at 1, no change). Update `next_task` to `cef-2-1` (extend showcase.yaml fixture). Phase 1 closes cleanly; Phase 2 can proceed.
