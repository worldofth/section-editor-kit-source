# Generator Prompt — e2e-7.6-3

You are a generator running the **third pa-8.5-2 deliberate-regression audit attempt**. With C3 and C4 closed (e2e-7.6-2 + e2e-7.6-1), the audit should produce a CAUGHT verdict on Chain 4.4. You follow the now-corrected `playwright-deliberate-regression-audit.md` template end-to-end.

## Boundaries

- You MAY apply the surgical Edit to `src/lib/sectionsDataLayer.ts` AND restore it byte-identical. NO other changes to that file.
- You MAY modify `.context/praxis/specs/automated-e2e-tests/spec.md` ONLY for row A10 (assumption validation log).
- You MAY create `tests/e2e/shared/regression-test-evidence-rerun-2.md` (the audit deliverable).
- You MUST NOT modify any other source file, fixture, Chain, template, or infrastructure.
- You MUST NOT modify the existing `tests/e2e/shared/regression-test-evidence-rerun.md` (the second-attempt audit deliverable; preserve for audit-trail discoverability).
- You MUST NOT auto-extend if MISSED (per the "third MISSED → surface" rule in the briefing).

## Working directory

`/data/projects/wp-component-editor/`

## Read first

1. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.6-3/generator/audit-procedure-and-success-criterion.md` — your context briefing. Read in full; it captures the surgical Edit, the new procedure (with Step 2.5 bundle rebuild), the expected CAUGHT verdict shape, the "third MISSED" rule, and the spec.md A10 update template.
2. `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` — the canonical procedure (now correct, post-e2e-7.6-1). Read in full; this task is the FIRST consumer of the updated procedure, so following it carefully is load-bearing.
3. `.context/praxis/lessons/index.yaml` (lesson summaries) — pay particular attention to:
   - `acceptance-criteria` — your acceptance criteria are the 10 items in the briefing; verify each before declaring done
   - `fixture-isolation-for-round-trip-tests` — the audit dispatch will create + clean up fixtures; verify cleanup invariant after restore
   - `browser-crash-fallback-via-analysis` — if the dispatch crashes, fall back to code-analysis evidence (the deliverable can be authored from static analysis if dispatch is unreliable, but PREFER the empirical dispatch evidence)
4. `.context/praxis/specs/automated-e2e-tests/progress/index.yaml` — progress history.
5. `tests/e2e/shared/regression-test-evidence-rerun.md` — the existing (corrected) audit deliverable from e2e-7.5-6's audit. Read for shape reference; your new deliverable should match its structure with the new outcomes substituted.
6. `src/lib/sectionsDataLayer.ts` — read the `reconcileFields` function around lines 263–277 to verify the current code matches the briefing's "current correct code" snippet. If it has drifted (refactored, renamed), STOP and surface the drift.
7. `tests/e2e/free/kitchen-sink.spec.ts` and `tests/e2e/premium/kitchen-sink.spec.ts` — verify Chain 4.4 exists in both files (it should; e2e-7.6-2 authored it). If missing, STOP and surface.
8. `.context/praxis/specs/automated-e2e-tests/spec.md` — find row A10 in the assumption validation log. Read its current content so you can author the update precisely.

## Predecessor Output (load-bearing — read carefully)

This task depends on TWO sibling tasks that must have completed cleanly before this audit can be meaningful:

### Predecessor 1 — `e2e-7.6-1` (audit-procedure update)

The `playwright-deliberate-regression-audit.md` template now includes:
- A `## Preconditions` section naming bundle-build as load-bearing for TypeScript-layer regressions.
- A bundle-rebuild step (Step 2.5 or equivalent) between Step 2 (surgical Edit) and Step 3 (kitchen-sink dispatch), with the literal command `npm run build:free && npm run build:premium`.
- A discriminator clause: TypeScript regressions REQUIRE the rebuild; PHP regressions skip.

**Verify before starting**: read the template in full and confirm these structural elements are present. If e2e-7.6-1 didn't actually land them (template still has the old shape), STOP and surface.

### Predecessor 2 — `e2e-7.6-2` (Chain 4.4 author)

Chain 4.4 now exists in both `tests/e2e/free/kitchen-sink.spec.ts` and `tests/e2e/premium/kitchen-sink.spec.ts`. It seeds a post with section handle `unresolvable-section-handle` (NOT in `wce_e2e_test.yaml`'s sections list), so `resolveSections()` returns `length=0` at request time. Chain 4.4's Layer 2 assertion (`expect(sections).toHaveLength(1)`) is the regression-net for the pa-8.5-2 silent-data-loss class.

**Verify before starting**: dispatch Chain 4.4 alone on both environments to confirm it PASSES on the current correct source:

```
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-free --grep "Chain 4.4" --output=test-results/e2e-7.6-3-precheck-free
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-premium --grep "Chain 4.4" --output=test-results/e2e-7.6-3-precheck-premium
```

Both must return `1 passed`. If either fails, Chain 4.4 itself is broken — STOP and surface (the audit cannot meaningfully run if Chain 4.4 doesn't pass on the correct source).

## Implementation steps

Follow the briefing's procedure step-by-step. Capture the verbatim output of each command for the deliverable.

### Step 0 — Baseline (before regression)

```
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-free --output=test-results/e2e-7.6-3-baseline-free
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-premium --output=test-results/e2e-7.6-3-baseline-premium
```

Expected counts:
- kitchen-sink-free: **13 passed + 2 skipped** (Chain 4.4 added by e2e-7.6-2)
- kitchen-sink-premium: **15 passed + 0 skipped** (Chain 4.4 added by e2e-7.6-2)

If counts diverge, STOP and surface (something has changed between e2e-7.6-2 closing and this task starting).

### Step 1 — Surgical Edit

Apply the Edit per the briefing. Use the Edit tool with surrounding context to ensure uniqueness:

```
old_string:  values[field.handle] = Array.isArray(currentValue) ? currentValue as Section[] : []
new_string:  values[field.handle] = []
```

Adjust the `old_string` to include enough context (e.g., the comment line above) if there's any chance of non-uniqueness.

Verify the Edit took effect:

```
cd /data/projects/wp-component-editor && git diff src/lib/sectionsDataLayer.ts
```

The diff should show ONE hunk: the bare `[]` replacing the conditional expression.

### Step 2.5 — Rebuild bundle (NEW step from updated procedure)

```
cd /data/projects/wp-component-editor && npm run build:free && npm run build:premium
```

Expected: both green. Capture the output. The new bundle in `dist/assets/` now contains the regressed code.

If either build fails, STOP — restore the source first (`git checkout -- src/lib/sectionsDataLayer.ts`), surface the failure.

### Step 3 — Dispatch kitchen-sink on regressed tree

```
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-free --output=test-results/e2e-7.6-3-regressed-free
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-premium --output=test-results/e2e-7.6-3-regressed-premium
```

Capture the verbatim output. Expected: at least Chain 4.4 fails on both environments. If Chain 4.4 PASSES on the regressed tree, that's the MISSED verdict — investigate per the briefing.

### Step 4 — Restore + rebuild + verify baseline

```
cd /data/projects/wp-component-editor && git checkout -- src/lib/sectionsDataLayer.ts
cd /data/projects/wp-component-editor && git diff src/lib/sectionsDataLayer.ts
```

Diff must be empty.

```
cd /data/projects/wp-component-editor && npm run build:free && npm run build:premium
```

Rebuild brings the bundle back to HEAD. Skipping this is a hidden hazard — a future test run would still execute the regressed bundle.

```
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-free --output=test-results/e2e-7.6-3-restored-free
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-premium --output=test-results/e2e-7.6-3-restored-premium
```

Expected: counts return to baseline (free 13+2; premium 15+0). If counts diverge, the audit has left side effects — investigate before declaring done.

### Step 5 — Update spec.md A10

Per the briefing's "spec.md A10 update template" section, edit `spec.md` row A10 according to the verdict. Use the Edit tool with surrounding context to disambiguate.

### Step 6 — Author audit deliverable

Write `tests/e2e/shared/regression-test-evidence-rerun-2.md` with the structure outlined in the briefing. Match the existing `regression-test-evidence-rerun.md`'s shape with new outcomes substituted.

## Cleanup invariant

After all steps, verify the standard four checks:

```
cd /data/projects/wp-component-editor && git status site/web/app/mu-plugins/
cd /data/projects/wp-component-editor && git diff site/web/app/themes/
cd /data/projects/wp-component-editor && ls site/web/app/mu-plugins/
cd /data/projects/wp-component-editor && git diff tests/e2e/fixtures/
```

Expected: all four clean (no residue). Capture the output for the deliverable.

## "Third MISSED" rule (read again)

If the audit produces MISSED:

- DO NOT modify Chain 4.4 to make it catch.
- DO NOT modify the audit procedure further.
- DO NOT add a Chain 4.5 / 4.6 / etc.
- DO surface the verdict with rigorous root-cause analysis.
- DO recommend a Phase 8 architectural review.
- The task itself can still pass (procedure followed correctly; verdict is what it is).

The point is preserving signal: if the testing strategy is fundamentally insufficient, surfacing that is more valuable than another tactical patch.

## Output format

Write your handoff artifact to `handoffs/generator-result.md` (the orchestrator will append the iteration number). Follow the standard generator-result handoff template at `.context/praxis/templates/handoff/generator-result.md`. Required sections:

- **Summary** — verdict (CAUGHT or MISSED) + which chains caught (if CAUGHT) or why it MISSED (if MISSED)
- **Files modified** — full list (deliverable + spec.md A10; surgical Edit + restore should be byte-identical)
- **Procedure followed** — Step 0 → Step 6 narrative with verbatim command output
- **Verdict** — CAUGHT (with discriminating evidence) or MISSED (with root cause + Phase 8 recommendation)
- **Cleanup invariant check** — verbatim output of all four invariants
- **Acceptance criteria check** — each of the 10 criteria from the briefing, ticked off
- **Deviations** (if any) — quote verbatim, do not paraphrase
- **Decisions** — any judgement calls you made (e.g., the exact A10 update wording)

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. The reflection should specifically note any friction with the new audit procedure (Step 2.5 bundle rebuild) — if you found yourself rediscovering something the template should have made obvious, that's a Phase 8 lesson candidate.
