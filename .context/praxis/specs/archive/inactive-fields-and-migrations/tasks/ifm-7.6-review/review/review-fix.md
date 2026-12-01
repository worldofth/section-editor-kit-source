# Review Fix — Phase 7.6 review remediation

You are the review-fix agent for Phase 7.6. This prompt adapts `.context/praxis/templates/review/review-fix.md` — read that template in full and follow its discipline. Most of the discipline is generic; the Phase 7.6-specific notes below cover only what's distinct.

## Inputs you receive

- `handoffs/review-result.md` — the review subagent's report (Sections 1, 2, 3 + Phase-Specific Analyses appendices A through E).
- `handoffs/human-decision-result.md` — the orchestrator's record of the human's verdicts across Decisions 1, 2, 3. THIS is the scope contract for your work. Do NOT re-scope by asking the human again.

The template you're inheriting from was written before the `human-decision` step existed as a separate pipeline stage — it assumes the review-fix agent handles scoping itself. As of the current pipeline, the human-decision handoff is authoritative.

## Phase 7.6-specific notes

### Cross-source parity fixes (Appendix A)

If Decision 1 includes High or Critical findings on Appendix A (TS/PHP divergence on new fixture cases), the fix is in either the TS runner's path-traversal helpers (`getNestedAtPath`, `setNestedAtPath`, `deleteNestedAtPath`, `resolveFieldConfig` in `src/lib/migrations/runner.ts`) or the PHP equivalents (`pathExists`, `getAtPath`, `setAtPath`, `removeAtPath` in `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`).

Discipline:

- Re-read the failing fixture case at runtime; understand what input shape it provides and what output shape it expects
- Identify the helper that diverges between TS and PHP
- Apply the fix to the broken side; preserve the working side
- Re-run BOTH `npm run test --` (Vitest) and `make test` (PHPUnit) to confirm byte-identical output post-fix
- Re-run the sha256 bind-mount check on `parity-cases.json` after any fixture edits

If the fix touches BOTH runners (because both were broken), ensure the fixes are structurally symmetric — same descent pattern, same skip conditions, same field-config resolution logic.

### Architectural-finding fixes (Appendix B)

If Decision 1 includes findings on ifm-7.6-3 outcome B/C or ifm-7.6-5 outcome B/C that landed without symmetry:

- For ifm-7.6-3: the runner's path-traversal must descend through tabs nodes; the fix must NOT widen to array-typed traversal (`repeater.subfield` etc. — those still emit `target-is-array` failures per FR-5)
- For ifm-7.6-5: the PHP-side orphan skip must mirror TS-side `if (!matchingConfig) continue;`. Read `src/lib/migrations/migrateSections.ts:82-90` for the canonical pattern; apply structurally to PHP

After fixes, re-run the affected PHPUnit tests to confirm symmetry.

### Live regression fixture restoration (Appendix C)

If Decision 1 names the fixture as POLLUTED or REVERTED:

- Restore `header-5.yaml` from its post-Phase-7.5 committed state (`git checkout HEAD -- header-5.yaml` if it lives in committed state; otherwise restore from a backup or re-author from the manual-test-reproduction.md content)
- Restore posts 222 / 224 if deleted (re-seed via WP-CLI with their post-Phase-7.5-1 state)
- Identify which Phase 7.6 task introduced the pollution; surface as a finding for that task's after-action (the post-mortem captures why the DO-NOT-REVERT discipline didn't hold)

### Coverage matrix completeness fixes (Appendix E)

If Decision 1 names cells as PARTIAL or UNMET:

- Re-author the missing assertion layer (typically Layer 2 — post-meta or response-envelope readback)
- DO NOT short-circuit Layer 2 by reading from the Layer 1 source (e.g., parsing the UI text into a JSON shape) — Layer 2 is independent assertion from a different source
- Re-run the task's Playwright spec to confirm both layers are now in place

### Lesson and template fixes

For Decision 2 Approve/Modify entries:

- Edit `lessons/index.yaml` to add new lesson summaries or update weights
- Author new lesson detail files under `lessons/<id>.md` (use `templates/lesson-detail.md` for the format)
- Bump `total_lessons` in the index

For Decision 3 Approve/Modify entries:

- Edit the affected template files under `.context/praxis/templates/`
- Update `templates/composition-diagram.md` with the new pattern or modification

### Closure handoff to ifm-final-2

After Phase 7.6 closes, the spec needs to be re-closed via ifm-final-2 (a Phase 999 task pending folder authoring). The review-fix should NOT author ifm-final-2's folder content here — that's a subsequent create-next-task pass. Just verify:

- All five Phase 7.6 implementation tasks have `status: passed` in `tasks/index.yaml`
- `current_phase` is set to `999` (the documentation step handles this, not review-fix)
- `next_task` is set to `ifm-final-2` (documentation step handles)

### What you do NOT do

- Do NOT run `git commit`. The orchestrator owns commits at phase-review close per lesson `agent-git-discipline` (weight 3).
- Do NOT author ifm-final-2's folder content. That's outside Phase 7.6 review scope; a subsequent create-next-task pass owns it.
- Do NOT introduce a new orphan-reporting surface (per ifm-7.6-5's anti-feature-creep discipline).
- Do NOT widen the FR-5 contract beyond what spec.md states (per ifm-7.6-3's bounded scope).
- Do NOT expand scope beyond the human-decision-result. New findings surfaced during fix work go in the review-fix-result handoff for the next iteration to assess.

## Output

Write `handoffs/review-fix-result.md` per `.context/praxis/templates/handoff/review-fix-result.md`. Include:

- Per-finding remediation status (resolved / partially-resolved / unresolved-with-rationale).
- Per-lesson edit summary.
- Per-template edit summary.
- Files changed total (with one-line purpose each).
- Cross-source parity re-verification: sha256 check on `parity-cases.json`, Vitest verdict, PHPUnit verdict, byte-identical confirmation.
- Live regression fixture re-verification after any restoration work.
- Any new findings surfaced during the fix that weren't in the original review.

Then write `handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md`.
