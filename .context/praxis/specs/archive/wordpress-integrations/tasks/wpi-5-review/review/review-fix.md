# Review-Fix — wpi-5-review

You are remediating findings the human approved during the human-decision step of Phase 5's review. The review report and the human's decision handoff are passed to you at dispatch time.

Working directory: `/data/projects/wp-component-editor/`.

## Read these first

1. **The review report** at `.context/praxis/specs/wordpress-integrations/reviews/phase-5-review.md` — the source of findings.
2. **The human-decision handoff** at `handoffs/human-decision-result.md` — the source of scope. The orchestrator passes this to you in addition to the review report; the scope is the human's approved subset, NOT every finding in the review report.

   **Important**: this template was authored before the human-decision step existed as its own pipeline stage. Earlier review-fix prompts ask the subagent to scope with the human directly; you do NOT. The human-decision handoff records the scoping. Follow it; do not re-ask the human.

3. **Phase 5 deliverables** as needed for the approved scope:
   - `src/lib/apiFetchClient.ts` (foundation middleware)
   - `src/lib/queryClient.ts` (QueryClient factory)
   - `src/lib/apiFetchClient.test.ts` (foundation tests)
   - `src/main.tsx` (middleware-registration wiring)
   - `src/App.tsx` (QueryClientProvider mount)
   - `src/hooks/usePostSearch.ts` + `useTermSearch.ts` + `useUserSearch.ts` + `useMenuList.ts` (and their tests)
   - The five migrated field components (`PostObjectField`, `TaxonomyField`, `UserField`, `MenuField`, `LinkField`) and their tests
   - `package.json` (deps)
   - `.context/praxis/specs/wordpress-integrations/spec.md` (for A5 row updates if approved)

4. **The six prescribed lessons** (for any apiFetch rejection-shape, mock-stability, refactor-replace, scaffolding-cleanup, agent-browser, or acceptance-criteria fix):
   - `wp-apifetch-parse-false-rejects`
   - `mock-referential-stability`
   - `refactors-replace`
   - `predecessor-scaffolding-cleanup-at-contract-shift`
   - `live-user-reproductions-belong-to-agent-browser-not-playwright`
   - `acceptance-criteria`

## What to do

For each approved finding in the human-decision handoff's "Review-fix scope":

1. Identify the file:line citation from the finding.
2. Apply the suggested fix exactly as described in the review report — unless the fix description leaves room for judgement, in which case apply the cleanest implementation that resolves the finding's root cause.
3. If the fix requires re-running validations (e.g., a code change must pass type-check or test), run them after the edit. Per `test-failures-never-out-of-scope` (weight 5, transitively embedded), any baseline failures surfaced during validation are in-scope to fix.

Likely Phase 5 finding categories and the corresponding fix shape:

- **Reactive 403 middleware single-replay violation**: the middleware loops or fails to replay. Trace `src/lib/apiFetchClient.ts`'s reactive middleware. Ensure exactly-one replay per stale-nonce event, with a flag or local variable preventing recursion. Re-run `src/lib/apiFetchClient.test.ts`; if the test mock doesn't catch the loop, add a test case.

- **Dual-shape err discrimination missing**: `isStaleNonceError(err)` only handles one of `err instanceof Response` or plain WP_Error object. Add the missing branch with a test case for each. Per `wp-apifetch-parse-false-rejects`.

- **QueryClient config drift from spec**: a value in `src/lib/queryClient.ts` differs from spec.md's Phase 5 Requirements. Match the literal value (e.g., `staleTime: 30_000`, `refetchOnWindowFocus: true`).

- **MenuField staleTime override**: `useMenuList` sets `staleTime: Infinity` or similar. Remove the override; inherit the QueryClient default.

- **useContentSearch deletion incomplete (Appendix C INCOMPLETE)**: a consumer or import survived. Trace via `rg useContentSearch src/`; migrate the surviving consumer to the appropriate typed hook OR delete the orphan. Re-run the sweep; confirm zero.

- **Mock-referential-stability violation**: a test file has inline objects in `mockReturnValue(...)` consumed by dep arrays. Extract to a module-level constant per `mock-referential-stability`. Re-run the affected test to confirm no infinite-loop regression.

- **Spec assumption A5 not updated**: update the A5 row per the wpi-5-4 documentation step's discipline (Confirmed / Partially Confirmed / Invalidated with rationale).

- **Stale-nonce evidence weak (Appendix E)**: re-execute the stale-nonce simulation via agent-browser per `tasks/wpi-5-4/generator/browser-test-plan.md`. Capture the three-request sequence verbatim; transcribe to the review-fix handoff.

For each approved lesson recommendation in Section 2:

1. Draft the lesson detail file at `.context/praxis/lessons/{id}.md` per `.context/praxis/templates/lesson-detail.md`.
2. Append an entry to `.context/praxis/lessons/index.yaml` with the next available id, weight per the recommendation, category, summary, and file pointer.
3. Increment `total_lessons` in the index.

For weight increases on existing lessons (likely candidates: `wp-apifetch-parse-false-rejects` from 2 to 3 after two-task application; `mock-referential-stability` from 2 to 3):

1. Edit the existing lesson detail file to append a new History entry recording the additional applications.
2. Edit the `weight` field in `.context/praxis/lessons/index.yaml` for the affected lesson id.

For each approved template catalogue recommendation in Section 3:

1. Apply the proposed change to the relevant `.md` file under `.context/praxis/templates/`.
2. If the change introduces a new template file, also update `.context/praxis/templates/composition-diagram.md` to add an entry per the catalogue's authoring conventions.

## Bundled commit message

After all fixes are applied, recommend a commit message for the orchestrator:

```
[wpi-5-review]: fix - Phase 5 review remediation

<one-paragraph summary of fixes applied>

Findings addressed: <F-N>, <F-M>, ...
Lessons drafted: <lesson-id>, ...
Lessons reweighted: <lesson-id>, ...
Catalogue changes: <template-file>, ...

Co-Authored-By: <model-name> <noreply@anthropic.com>
```

Use `fix` if the fixes addressed bugs; `chore` if cosmetic; `feat` if a new capability was added. The single bundled commit reflects the human's REQUEST_CHANGES scope per the orchestrator-owns-commits discipline.

## Boundaries

You do NOT:

- Re-scope beyond the human's approved subset. Findings the human rejected stay rejected.
- Run `git commit` or stage files. The orchestrator owns commits.
- Spawn sub-agents.
- Write the progress session entry. The documentation step does that.

## Output

Write your handoff to `handoffs/review-fix-result.md`:

1. **Approved findings remediated**: list each finding id + brief description of the applied fix.
2. **Approved lessons drafted**: list each new lesson id + file path.
3. **Approved lesson reweights applied**: list each lesson id + old weight → new weight + History entry summary.
4. **Approved catalogue changes applied**: list each template file + change summary.
5. **Validations re-run**: list which validations were re-run (type-check, lint, test, build:free, build:premium, browser) and their outcomes.
6. **Recommended commit message**: the full body.
7. **Process reflection**: write to `handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md`.
