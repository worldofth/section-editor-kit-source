# Generator Prompt — e2e-7.6-2

You are a generator authoring **Chain 4.4** in both kitchen-sink spec files. Chain 4.4 is the **null-config-path sibling** of Chain 4.3 — it exercises the regressed `else` branch of `reconcileFields` in `src/lib/sectionsDataLayer.ts` that Chain 4.3 cannot reach by design. Your deliverable closes **C3** from the Phase 7.5 review.

## Boundaries

- You MUST NOT modify `src/lib/sectionsDataLayer.ts` or any other source file under `src/`.
- You MUST NOT modify `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` or any other fixture under `tests/e2e/fixtures/`. The whole point of Chain 4.4 is to seed an unresolvable handle; modifying the fixture defeats the test.
- You MUST NOT modify Chain 4.3 or any other existing chain in either spec file. Chain 4.4 is additive; pre-existing chains stay byte-identical.
- You MUST NOT modify `playwright-deliberate-regression-audit.md` or any other template (that's e2e-7.6-1's scope).
- You MUST NOT re-run the deliberate-regression audit (that's e2e-7.6-3's scope).
- You MAY modify only `tests/e2e/free/kitchen-sink.spec.ts` and `tests/e2e/premium/kitchen-sink.spec.ts`.

## Working directory

`/data/projects/wp-component-editor/`

## Read first

1. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.6-2/generator/c3-context-and-chain-4.4-spec.md` — your verbatim context briefing. Read in full; it captures the C3 finding, the Chain 4.4 design specification, the three Chain 4.3 context corrections to apply directly, and the acceptance criteria.
2. `.context/praxis/lessons/index.yaml` (lesson summaries) — pay particular attention to:
   - `data-layer-context-flow` — the `else` branch you're exercising lives in this layer; understand the data flow before authoring assertions
   - `playwright-spec-multi-layer-assertion-shape` — Chain 4.4 uses Layer 1 + Layer 2 like Chain 4.3; the assertion shape must be load-bearing for the regression class
   - `fixture-isolation-for-round-trip-tests` — the seeded post must be cleaned up via `afterAll` REST DELETE
   - `wp-apifetch-parse-false-rejects` — relevant if any apiFetch call surfaces in your authoring (likely not; Chain 4.4 uses requestUtils.rest + WP-CLI)
3. `.context/praxis/specs/automated-e2e-tests/progress/index.yaml` — progress history.
4. `tests/e2e/premium/kitchen-sink.spec.ts` — read Chain 4.3 in full (find via `rg "Chain 4.3"`). Chain 4.4 is structurally a sibling; you'll lift its helpers, selectors, and Layer 1/Layer 2 shape directly.
5. `tests/e2e/free/kitchen-sink.spec.ts` — same as above for the free environment.
6. `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` — verify the sections list does NOT include `unresolvable-section-handle` and the field handle IS `content`.
7. `tests/e2e/fixtures/sections/` — list the directory and verify NO `unresolvable-section-handle.yaml` exists.
8. `src/lib/sectionsDataLayer.ts` — read the `reconcileFields` function (around lines 263–277) to confirm the `if/else` branch structure described in the briefing matches HEAD. If it has changed, surface the change in your handoff and ask the orchestrator how to proceed (do NOT silently work against a mismatched plan).

## Predecessor Output (load-bearing — read carefully)

Chain 4.4 is a sibling chain of Chain 4.3 from `e2e-7.5-4`. The Chain 4.3 generator went through one iteration with three context corrections — those corrections must be applied directly to Chain 4.4 without rediscovery:

### Predecessor 1 — `e2e-7.5-4` (Chain 4.3 author)

Files actually produced (current HEAD):
- Chain 4.3 describe block in `tests/e2e/premium/kitchen-sink.spec.ts` (between Chain 4 and Chain 5)
- Chain 4.3 describe block in `tests/e2e/free/kitchen-sink.spec.ts` (same position)
- Both files have `import { execFileSync } from 'node:child_process'` added at the top

Public API surface Chain 4.4 reuses (verify via `rg` before referencing):
- `postJson<T>()` helper — in-file
- `readNonce()` helper — in-file
- `CreatedPost` interface — in-file
- Container names: `wce_free_php_cli` and `wce_premium_php_cli`
- REST route: `/wp-json/wp/v2/wce_e2e_test`
- Field handle: `content`
- Hidden input selector: `input[name="wce_data"][type="hidden"]`

Three context-correction deviations from Chain 4.3 (quote, do not paraphrase — reproduced in `c3-context-and-chain-4.4-spec.md`):

> (a) WP-CLI shell-out for post-meta seeding (`_wce_data` is registered with `'show_in_rest' => false`)
> (b) JSON envelope keyed by field handle `content`, not literal `sections`
> (c) Form submit via `page.locator('form#post').evaluate((form) => form.submit())`, not `page.click('#publish')`

**These corrections are LOAD-BEARING for Chain 4.4.** Apply them directly. If the Chain 4.4 implementation diverges from these patterns, the chain will silently fail the same way Chain 4.3 did at iter-1.

### Predecessor 2 — `e2e-7.5-6` (audit re-run)

The audit re-run surfaced C3 + C4. The verbatim C3 finding is in your briefing. Chain 4.4 is the C3 closure: when run against a regressed source (`else` branch returns `[]`), Chain 4.4's Layer 2 assertion will FAIL, producing a CAUGHT verdict in the next audit re-run (e2e-7.6-3). When run against the current correct source, Chain 4.4 must PASS.

**Read the current state of these files before making changes — do not assume original contents.** Predecessors may have shifted line numbers, helper names, or interface shapes since the briefing was authored.

## Implementation steps

1. **Verify fixture state** (briefing acceptance criterion #4):
   - `rg "sections:" tests/e2e/fixtures/post-types/wce_e2e_test.yaml -A 5` — confirm `unresolvable-section-handle` NOT present.
   - `ls tests/e2e/fixtures/sections/` — confirm no `unresolvable-section-handle.yaml`.
   - If either check surfaces an unexpected match, STOP. Surface the conflict in your handoff and ask the orchestrator how to proceed (do NOT silently rename or work around).

2. **Verify reconcileFields branch structure** (briefing assumption):
   - Read `src/lib/sectionsDataLayer.ts` around lines 263–277.
   - Confirm the `if (resolvedSections.length > 0) { ... } else { ... }` shape exists.
   - If the structure has been refactored since the briefing was authored, surface it and stop.

3. **Read Chain 4.3 in full** in both spec files.
   - Note its exact structure: imports, in-file helpers, describe block, test body, layers, assertions, cleanup.
   - Identify the insertion point for Chain 4.4 (immediately after Chain 4.3's closing brace).

4. **Author Chain 4.4 in BOTH spec files** following the structure in `c3-context-and-chain-4.4-spec.md`. Cross-environment correspondence is mandatory: free Chain 4.4 and premium Chain 4.4 have parallel structure; only per-environment data values differ.

5. **Update the top-of-file chain-list comment** in both spec files to include Chain 4.4.

6. **Verify the chain passes**:
   ```
   cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-free --grep "Chain 4.4" --output=test-results/e2e-7.6-2-free
   cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-premium --grep "Chain 4.4" --output=test-results/e2e-7.6-2-premium
   ```
   Both invocations must return `1 passed`. If either fails, you have NOT closed C3 — diagnose the failure (Layer 1 vs Layer 2; cleanup orphans; helper-call shape) and iterate within this generator step.

   Note the `--output test-results/<name>` form — subdirectory of `test-results/`, NOT sibling. This is the convention enforced by e2e-7.6-1's sweep + the user's `feedback_playwright_output_dirs.md` memory.

7. **Run validations**:
   ```
   cd /data/projects/wp-component-editor && npm run type-check && npm run lint && npm test
   cd /data/projects/wp-component-editor && npm run build:free && npm run build:premium
   ```
   All must pass cleanly. The build commands are also a regression check — Chain 4.4 should not introduce TypeScript breakage that the test runner masks.

8. **Cleanup invariant check**:
   - After the Chain 4.4 dispatch, confirm no orphan `wce_e2e_test` posts remain. The afterAll REST DELETE handles this; verify via:
     ```
     curl -s -u admin:password "https://wp-component-editor.dev.tom-hopkins.com/wp/wp-json/wp/v2/wce_e2e_test?per_page=100" | jq '.[].id'
     ```
     Or use the Playwright `requestUtils.rest()` helper if available in your environment. The list should be empty (or have only posts seeded by other unrelated tests).

## Common pitfalls

- **Don't reuse Chain 4.3's section handle**. The whole point of Chain 4.4 is the unresolvable handle. If you seed `kitchen-sink-premium` (or any other handle in the fixture's sections list), you will exercise the `if` branch, not the `else` branch — Chain 4.4 will pass for the wrong reason and the audit re-run (e2e-7.6-3) will MISS again.
- **Don't extract Chain 4.4 into a Page Object**. The inline-POM convention from e2e-7.5-4 stands; Chain 4.4 is single-test, sibling to single-test Chain 4.3.
- **Don't add `test.skip` or `test.fail` annotations**. Chain 4.4 must pass on the current correct source; if you can't make it pass, that's a real problem to diagnose — not to skip.
- **Don't modify the fixture to add `unresolvable-section-handle`**. That defeats the test. The handle MUST be unresolvable from the fixture's perspective.
- **Don't rebuild the bundle "to be safe" before running Chain 4.4**. Chain 4.4 is a test spec; the JS bundle is irrelevant to test execution (it's loaded by the browser when the post-edit page is visited, but the bundle's source code doesn't change as a result of authoring a test). The bundle-rebuild step is for the deliberate-regression audit (e2e-7.6-3), not for Chain 4.4 authoring.

## Output format

Write your handoff artifact to `handoffs/generator-result.md` (the orchestrator will append the iteration number). Follow the standard generator-result handoff template at `.context/praxis/templates/handoff/generator-result.md`. Required sections:

- **Summary** — what was done in two sentences
- **Files modified** — full list with line counts
- **Chain 4.4 implementation notes** — the seeded handle, the envelope shape, the assertion shape, cross-environment parallelism
- **Predecessor corrections applied** — explicitly list which Chain 4.3 corrections you applied (REST meta drop → WP-CLI shell-out; envelope keyed by `content`; form#post.submit())
- **Validation results** — type-check, lint, test, build:free, build:premium, browser dispatch (both environments) — per-check pass/fail with relevant output
- **Cleanup invariant check** — verbatim output proving no orphan posts remain
- **Acceptance criteria check** — each of the 7 criteria from the static context, ticked off
- **Deviations** (if any) — quote verbatim, do not paraphrase
- **Decisions** — any judgement calls you made (e.g., the exact envelope JSON for the seeded section, naming choices for sub-test labels)

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. The reflection should specifically note any friction discovered around predecessor-pattern reuse — if you found yourself rediscovering one of Chain 4.3's three corrections rather than applying it directly, that's a signal worth capturing for Phase 8 lessons.
