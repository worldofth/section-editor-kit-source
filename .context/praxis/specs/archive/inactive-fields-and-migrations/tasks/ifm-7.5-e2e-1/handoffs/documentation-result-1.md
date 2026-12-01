# Documentation Result — ifm-7.5-e2e-1

## Session tracking

- **Session file**: `.context/praxis/specs/inactive-fields-and-migrations/progress/session-029.md`
- **Session number**: 029
- **Date**: 2026-05-19
- **Task status**: passed → passed (no change in status)

## Commit message

```
[ifm-7.5-e2e-1]: feat - Playwright regression spec for recursive section-migration descent

Closes the regression net carved out of ifm-7.5-1 mid-task. Two-test
spec asserts (A) edit-time TS descent via migrateFieldsLevel against
the hidden-input wrapper-shape Layer 2 readback, and (B) mass-migration
PHP descent via the /wce/v1/migrations/preview REST contract Layer 2
readback. Seeded throwaway posts under the WCE_E2E_FIXTURES topology;
no mutation of the live regression anchor (posts 222/224, header-5.yaml).

Decision 3: Option A chosen — Extend mu-plugin wce-e2e-fixtures.php with
wce_descent_test post-type registration (simpler than new fixture YAML).
Runtime discovery: WordPress implicitly sets exclude_from_search:true for
public:false post types. Generator added explicit exclude_from_search:false
to unblock findAffectedPagesByHandle's get_posts(['post_type'=>'any']) query.

Iter-1 clean: no fixture-scope recurrence (the iter-3 failure mode from
ifm-7.5-1 does not recur). Suite-level setup uses execSync against docker
exec wp-cli, not page/admin/request fixtures.
```

## Task status transition

- **Previous status**: pending
- **New status**: passed
- **Failure count**: 0

## Phase 7.5 completion status

This task's completion satisfies all dependencies for **ifm-7.5-review** (dependency array: `[ifm-7.5-1, ifm-7.5-2, ifm-7.5-3, ifm-7.5-4, ifm-7.5-5, ifm-7.5-e2e-1]`). The review task is now eligible for dispatch.

**Phase boundary**: NOT crossed yet. Phase 7.5 is not complete until ifm-7.5-review runs and passes.

## Deviations count

2 deviations recorded in `tasks/index.yaml` for ifm-7.5-e2e-1:

1. **mu-plugin exclude_from_search discovery** (infrastructure-fixture, pre_approved: false, budget_counted: true) — WordPress core behavior (implicit exclude_from_search defaults for public:false post types) discovered during Test B iteration. Fix applied to test mu-plugin, not production code. Not in original Decision 3 prompt; runtime discovery during implementation.

2. **evaluator-prompt --project flag bug** (evaluator-level, pre_approved: false, budget_counted: false) — Evaluator-prompt named nonexistent `--project=premium`; evaluator corrected to `--project=spot-check-premium`. Note for ifm-7.5-review: evaluator-prompt template should reference playwright.config.ts project names or enumerate them.

## Lessons applied summary

- **fixture-isolation-for-round-trip-tests** (weight 2): Spec seeds throwaway fixture posts, never touches live anchors. Cleanup invariant enforced via suite-level beforeAll/afterAll + globalTeardown.
- **playwright-spec-multi-layer-assertion-shape** (weight 4): Both tests follow two-layer contract (Layer 1 UI + Layer 2 data readback). Wrapper-shape discriminator byte-identical to production. Neither test is UI-only.

## Cleanup invariant

Confirmed post-dispatch evaluation:

```
git status site/web/app/:  no changes
git diff site/web/app/:    empty
```

Afterall teardown + globalTeardown cleanup fully effective. No residue in `site/web/app/`.

## Orchestrator-action checklist

- [ ] **Commit**: Create commit with the message above. The orchestrator owns this action.
- [ ] **Push**: Push to origin if needed (per project policy).
- [ ] **Dispatch ifm-7.5-review**: This task's completion unblocks the Phase 7.5 review task. No further dependencies remain for that task.
- [ ] **Track phase boundary**: Phase 7.5 remains open (not closed) until ifm-7.5-review passes. Phase 999 (final review) remains blocked until ifm-7.5-review completes.
