# Review Fix — Phase 7 Review (inactive-fields-and-migrations)

This step remediates findings the human approved in the human-decision step. Adapts `templates/review/review-fix.md`; structure, complexity assessment, inline vs task-creation decision rules carry through verbatim. This prompt names Phase 7-specific anchors.

## Working Directory

`/data/projects/wp-component-editor/`

## Inputs

The orchestrator provides:

- `review_report_path`: `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-7-review.md` (or `phase-7-re-review.md` for re-reviews)
- `human_decision_handoff_path`: `tasks/ifm-7-review/handoffs/human-decision-result.md`
- The human's scoping decisions from the three gates

## Read These Files First

1. The review report at `review_report_path`. Parse Section 1 findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`); parse Section 2 lesson recommendations; parse Section 3 template catalogue recommendations; parse the four appendices (A: A5 verdict; B: per-row coherence; C: multi-layer discipline; D: cross-task scaffold cleanup).
2. The human-decision handoff. Honour the human's scoping — do NOT re-ask the human (the human-decision step already handled scoping). The template's Step 1 + Step 2 ("Present Findings" + "Get Human Scoping Decisions") are effectively pre-resolved.
3. `.context/praxis/lessons/index.yaml` for current lesson state (needed for Section 2 lesson recommendation application).
4. `.context/praxis/templates/composition-diagram.md` headers / structure (needed for Section 3 template catalogue updates — read the relevant sections lazily as you apply each change).
5. `tasks/index.yaml` for current task state and `meta` block.

## Steps

Follow `templates/review/review-fix.md` literally. Skip Step 1 (Present Findings) and Step 2 (Get Human Scoping) — already resolved by the human-decision step. Begin at Step 3 (Assess Complexity).

### Phase 7-Specific Anchors

#### Appendix A — Assumption A5 update

If Decision 1 included scope to update Assumption A5 in spec.md (typically when the review's Appendix A verdict differs from the documentation step's prior decision, or when the verdict is "Invalidated" and the spec triggers a cut recommendation):

- Edit `.context/praxis/specs/inactive-fields-and-migrations/spec.md` Assumption Validation Log row A5:
  - Set `Current Status` to the new verdict.
  - Set `Validated When` to `Phase 7 (ifm-7-review)` (or `Phase 7 (ifm-7-2 + ifm-7-review)` if the documentation step also touched it).
  - Set `Validation Method` to a concrete description (e.g., "Manually Edit affordance shipped in ifm-7-1; one Playwright test exercises the textarea-JSON fallback path with a non-trivial object payload; Preview popup shipped in ifm-7-2; combined per-row UX coherence verified by review's Appendix B").
  - Set `Outcome` to a one-sentence confirmation including load-bearing facts.

- If the verdict is "Invalidated" AND the human approved a cut: this is bigger than a review-fix scope. Spawn it as a follow-up task instead of inline (per the template's Sub-Phase Creation guidance), creating `ifm-7.5-1` or similar for the actual code removal. The review-fix records the verdict in spec.md and proposes the follow-up task; the human reviews and authorises before the cut runs.

#### Appendix D — Cross-task scaffold cleanup

If Decision 1 included scope to clean up surviving scaffold in `MassMigrationPage.tsx` (Appendix D non-zero hits):

- Read `src/admin/mass-migration/MassMigrationPage.tsx` and the surviving scaffold's locations.
- Move the relocated code into `MassMigrationPendingChangeList.tsx` (if not already there) OR delete it if duplicated.
- Re-run the sweep:
  ```bash
  cd /data/projects/wp-component-editor/ && \
    rg -n 'rowApplyStates|handleApplyRow|RowApplyStatus' src/admin/mass-migration/MassMigrationPage.tsx
  ```
  Zero hits expected after the fix.

This is the canonical inline-fix shape (small, contained, ≤2 files, no test rewrites). It fits the inline path's defaults.

#### Appendix C — Multi-layer assertion fallthroughs

If Decision 1 included scope to remove `if (count > 0)` fallthroughs in the Playwright spec:

- Read `tests/e2e/premium/mass-migration-admin.spec.ts`.
- For each fallthrough, refactor to unconditional assertion + fixture setup (the same shape ifm-7-1's prompt prescribed). If the fixture setup is non-trivial (requires WP-CLI seeding), confirm the seeding works against the live test container before declaring the fix complete.
- Re-run the Playwright spec via `npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts --project=premium --output=test-results/premium` to verify the refactored assertions pass.

This fix may be inline (small refactor, no test logic changes) or task-creation (if the fixture seeding turns out to require new helpers or new mu-plugin setup). Generator's call per the template's complexity thresholds.

#### Section 2 — Lesson edits

For each approved lesson recommendation:

- **New lessons**: write `lessons/{id}.md` detail file FIRST (per templates/lesson-detail.md if present, otherwise a brief markdown body with summary, context, and pointer to where the lesson surfaced). Then edit `lessons/index.yaml` to append the entry and increment `total_lessons`.
- **Weight adjustments**: edit the `weight` field on the relevant entry. Note in the progress session "weight increased from X to Y based on Phase 7 reinforcement".
- **Summary rewrites**: edit `lessons/index.yaml` `summary` field; edit the detail file's summary section if present.
- **Deprecations**: remove from `lessons/index.yaml`; delete the detail file; decrement `total_lessons`.

#### Section 3 — Template catalogue edits

For each approved template recommendation:

- **New template**: write the new template file under `.context/praxis/templates/generator/` (or appropriate subdirectory). Update `composition-diagram.md` per the discipline in `templates/review/review-fix.md` Step "Update `templates/composition-diagram.md` for any template file change" (add subsection, update Template Reference list, etc.).
- **Modifications to existing templates**: edit the template file directly. If the modification changes the template's selection criteria, update composition-diagram.md's selection-guidance prose.
- **Deprecations**: remove the template file. Update composition-diagram.md per the deprecation discipline.

Run the verification checklist after applying template changes (per `templates/review/review-fix.md`):

- Every file under `templates/` has a subsection in `composition-diagram.md`.
- Every subsection in `composition-diagram.md` points to a file that exists.
- The Template Reference list and per-category subsections agree.

### Validation

After all fixes:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
# If browser-affecting changes were made:
cd /data/projects/wp-component-editor/ && npm run build:premium
cd /data/projects/wp-component-editor/ && npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts --output=test-results/premium
# If PHP-affecting changes were made:
cd /data/projects/wp-component-editor/ && make test
```

Fix any baseline failures encountered (lesson `test-failures-never-out-of-scope` weight 5 — fix-all-errors discipline applies).

### Progress Documentation

Record a progress session via the documentation step (downstream — review-fix does NOT write progress sessions; that's the documentation step's job). Note in the handoff which fixes were applied and which were deferred to follow-up tasks (if any).

### Recommend Re-Review

After fixes complete, recommend running the phase review again (re-review pass) to verify the remediation. If the review-fix was inline-only with minor fixes, the re-review may be lightweight; if a follow-up task was created (e.g., for A5 Invalidated → cut), the re-review fires after that task completes.

## Hard Constraints

- Do NOT commit. The documentation step + orchestrator handle commits.
- Do NOT re-ask the human for scoping — the human-decision step handled it.
- Do NOT silently expand scope beyond what the human approved. If a fix surfaces an unexpected dependency (e.g., fixing Appendix D requires touching a file outside MassMigrationPage.tsx), name the expansion in the handoff and defer to the human via the documentation step's reporting if it's substantive.

## Output Format

Write `handoffs/review-fix-result.md` per `templates/review/review-fix.md` Output Format section. Include:

- Findings Addressed (table by severity)
- Deferred Findings (with rationale)
- Lesson Changes Applied (with index updates)
- Template Catalogue Changes Applied (with composition-diagram.md sync note)
- Validation results (every gate run with pass/fail)
- Any follow-up tasks created (with task IDs and phase assignment)
