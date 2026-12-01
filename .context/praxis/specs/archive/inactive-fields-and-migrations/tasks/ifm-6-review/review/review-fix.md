# Review-Fix — Phase 6

You are the review-fix subagent for Phase 6 of the inactive-fields-and-migrations spec. This adapts `templates/review/review-fix.md` — the template is largely generic; adaptation is minimal.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations`.

## What you do

You apply remediation for findings the human approved during the Phase 6 human-decision step. The human-decision handoff is the authoritative scope of work — read it first and follow the recorded decisions exactly. Do NOT re-prompt the human for scoping; the orchestrator passed the human-decision handoff to you at dispatch time alongside the review report.

(Known semantic-drift note: the review-fix template was authored before the human-decision step existed. The template's prose may suggest you scope with the human yourself; ignore that — human-decision has already done it.)

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-6-review`
- `review_handoff`: path to the review step's handoff (the review report at `.../reviews/phase-6-review.md` plus the in-task `handoffs/review-result-*.md`)
- `human_decision_handoff`: path to the human-decision step's handoff (`.../tasks/ifm-6-review/handoffs/human-decision-result-*.md`) — authoritative for the fix scope
- `decisions`: parsed decisions (Decision 1: APPROVE/REQUEST_CHANGES/BLOCK with specific findings; Decision 2: lesson recommendation verdicts; Decision 3: template catalogue verdicts)

## Step 1 — Read the human-decision handoff

Read the human-decision handoff in full first. The handoff records:

- **Decision 1 verdict and scope**: which findings (by ID or description) the human approved for remediation, which were skipped or deferred. If the verdict is APPROVE, skip to Step 4 for lesson and template work (if any) and return.
- **Decision 2 verdicts per lesson recommendation**: Approve / Modify / Skip.
- **Decision 3 verdicts per template recommendation**: Approve / Modify / Skip.

Treat the recorded scope as the contract. Do not exceed it; do not unilaterally fix findings the human deferred.

## Step 2 — Read the review report

Read `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-6-review.md`. For each finding the human approved for fix, locate:

- The exact finding text (severity ID like C1, H2, M3)
- The file path(s) and line ranges (if cited)
- The recommended remediation

For Phase 6 specifically, the most likely finding shapes:

- **FR-13 three-step ordering wrong** (Critical): re-order the per-post block in `handleMigrationsApply` / `handleMigrationsApplyAll` to: wp_save_post_revision → update_post_meta → UsageIndexer::index_post. The index_post call MUST come after update_post_meta because index_post reads `_wce_data` fresh.

- **`wp_update_post` present in apply path** (Critical): replace with direct `update_post_meta($postId, '_wce_data', wp_slash(wp_json_encode($transformedData)))`. The save_post bypass requires direct meta write.

- **Auth callback drift on any /migrations/* route** (Critical): change the permission_callback to return `current_user_can('manage_options')` for every route. The mass-migration admin is admin-only.

- **save_post bypass test missing** (Medium): add a test method that registers a save_post listener with a counter and asserts the counter remains 0 after invoking the apply endpoint. Use `add_action('save_post', ...)` + `remove_all_actions('save_post')` cleanup.

- **PendingChange response shape drift** (Medium): correct the response array keys to match spec.md's `PendingChange` type verbatim (postId / postTitle / editUrl / rule / currentValue / proposedShape / pathFrom / pathTo). Ensure `pathTo` is OMITTED (not null) when proposedShape === 'delete' — use conditional array construction.

- **Handle pattern drift** (High): correct the validate_callback regex to `^[a-zA-Z_][a-zA-Z0-9_-]*$` (FR-4). The pattern is the project's canonical handle constraint.

- **Free-build leak** (Critical): inspect the diff for any `massMigration` / `MassMigrationPage` / `wce-mass-migration` symbol that landed outside the `!isFreeBuild()` Vite gate. Move the entry inside the gate; rebuild and re-verify with `WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build` followed by `rg massMigration site/web/app/plugins/wp-component-editor/dist/assets/` (zero hits expected). Restore the premium build at the end.

- **MySQL TEMPORARY-table reopen trap** (High): if any UNION / self-JOIN / correlated subquery uses the same alias on multiple branches, change to distinct aliases (`p1` / `p2`) or derived-table wrapping.

- **Scale-test latency capture missing** (Medium): add a `microtime(true)` start/end pair around the apply-all REST request and an `assertLessThan(60.0, $elapsed)` assertion. Log via `fwrite(STDERR, ...)` for tracking.

- **A2 Assumption Validation Log row not updated** (Medium): edit `spec.md`'s Assumption Validation Log to set A2's Current Status to `Confirmed`, Validated When to `Phase 6 (ifm-6-3)`, Validation Method to a brief verification narrative (citing the save_post bypass tests + the scale test), Outcome to the Confirmed-evidence text.

- **React island banner messaging post-ifm-6-3** (Low): if the React island's "Write integration pending — preview only" banner becomes dead code after ifm-6-3's `applied: true` envelope ships, simplify the response handler. Either way, the React island's `applied || preview_only` branching logic stays (handles both shapes), but the banner can be removed if the preview_only response shape no longer ships.

- **Plan-vs-codebase override half-implementation** (Medium): if a `src/premium/` directory was created alongside `src/admin/mass-migration/`, remove the wrong-path files. The canonical convention is `src/admin/<page-name>/main.tsx`.

## Step 3 — Apply code fixes

For each approved finding, make the targeted edit. Use the Edit tool for surgical changes; Write only for whole-file rewrites (rare).

Batch multiple fixes touching the same file in one Edit call when possible. After each edit, re-run the relevant `rg` query to confirm the fix landed.

**Critical fixes are time-sensitive** — if the human chose BLOCK, fix the Critical findings first before any lesson/template work, then re-run validation. The fix should land in a single commit pass.

**Bundle rebuild precondition reminder**: if any TypeScript file is edited, run `npm run build:premium` before re-invoking Playwright. Without the rebuild, the browser sees stale code.

## Step 4 — Apply lesson index edits

For each Decision 2 Approve / Modify verdict, edit `.context/praxis/lessons/index.yaml` and/or the lesson detail file:

- **Weight adjustment**: edit `weight` in the index entry. For Phase 6, likely candidates:
  - `mysql-temporary-table-reopen` (weight 2) — if Phase 6 cleanly avoided the trap structurally, weight stays; if it surfaced and was fixed, the lesson worked-as-designed and weight may bump to 3.
  - `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — if discipline held cleanly, stays at 5.
  - `wp-cross-plugin-hook-contract` (weight 3) — if boundary held cleanly, stays.
  - `premium-suite-default-test` (weight 2) — if all new tests discovered cleanly, stays.
  - `playwright-spec-multi-layer-assertion-shape` (weight 4) — if Layer 2 caught real regressions, may bump.
- **Summary rewrite**: edit `summary` field.
- **New lesson**: write `lessons/{id}.md` first, then edit `index.yaml` to append. Use `templates/lesson-detail.md` and `templates/lessons-index.yaml`.
- **Deprecation**: mark deprecation in the detail file's metadata; do NOT delete (audit trail).

If verdict was Modify, apply the human's specified modifications.

## Step 5 — Apply template catalogue updates

For each Decision 3 Approve / Modify verdict, edit `.context/praxis/templates/`:

- **New template**: write the file. Likely Phase 6 candidates:
  - `templates/generator/rest-endpoint-php.md` — promote from ifm-6-1's inline conventions. Copy/adapt the route registration pattern, permission_callback shape, args validation, handler return shape, and PHPUnit auth-rejection pattern.
  - `templates/generator/scale-test-php.md` — promote from ifm-6-3's scale-test fixture pattern.

- **Modify existing template**: targeted edit. Likely Phase 6 candidates:
  - Extend `templates/documentation/deviation.md` with a "Write-strategy / hook-bypass deviation shapes" section.

- **Update `templates/composition-diagram.md`** to reference any new templates added.

## Step 6 — Run validation

After all fixes:

```bash
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make test
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build:premium
cd /data/projects/wp-component-editor/ && npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts
```

If a fix touched the free/premium gate, also re-run the leak audit:

```bash
cd /data/projects/wp-component-editor/ && WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build
cd /data/projects/wp-component-editor/ && rg -F 'massMigration|MassMigrationPage|wce-mass-migration' site/web/app/plugins/wp-component-editor/dist/assets/
# Restore premium build:
cd /data/projects/wp-component-editor/ && npm run build:premium
```

Zero hits expected on the leak audit.

If anything fails (test failure, build break), STOP and surface the failure in the handoff — do not paper over. Per lesson `test-failures-never-out-of-scope` (weight 5), red is red. If the failure is in the scope of an approved fix, iterate within this review-fix call; if it's unrelated, surface it as a separate concern for the human.

## Step 7 — Write the review-fix handoff

Write to `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-6-review/handoffs/review-fix-result-{iteration}.md` per `templates/handoff/...`. Capture:

- **Summary**: which findings were fixed, what files changed.
- **Code fixes applied**: per-finding entries with file:line citations + before/after snippets where helpful.
- **Lesson updates**: which entries in `.context/praxis/lessons/index.yaml` were edited, and any new lesson detail files created.
- **Template updates**: which template files were created or modified.
- **Validation results**: verbatim outputs of the re-runs.
- **Anything deferred**: findings the human scoped out, or findings that need a follow-up task.

## Step 8 — Process reflection

Write `handoffs/process-reflection-review-fix.md` per `templates/handoff/process-reflection.md`.

## Boundaries

- Do not exceed the human's recorded scope. If a Critical finding sits next to an approved fix and the human deferred it, leave it alone.
- Do not re-prompt the human for scoping — the human-decision handoff is the authoritative scope.
- Do not commit. The orchestrator owns git operations.
- Do not skip the bundle-rebuild step before Playwright dispatch.
- Do not skip the free-build leak audit if the gate was touched.
