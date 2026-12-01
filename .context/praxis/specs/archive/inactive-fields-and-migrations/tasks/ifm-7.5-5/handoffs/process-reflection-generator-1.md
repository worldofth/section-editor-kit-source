# Process Reflection — ifm-7.5-5 Generator

## What went well

**Two-sub-task structure was clean.** The prompt batched MT-1 and MT-5 because they are small and thematically related (accordion cosmetics in the content editor). In practice the two tasks touched completely different files and had no interaction risk. Executing them as a unit was efficient.

**Runtime verification prevented a mistake on MT-5.** The predecessor output said ComponentCard renders in one non-test location. Re-running `rg -F "<ComponentCard" src/` at runtime confirmed this — no surprises. The `handoff-runtime-read` discipline (weight 5) is worth the two seconds it costs.

**`[&]:border-b` over plain `border-b` was the right call.** The predecessor output explicitly warned that `tailwind-merge` may not resolve plain `border-b` over `last:border-b-0` due to pseudo-class specificity. Using the `[&]:` arbitrary-variant prefix creates a specificity level above pseudo-classes, making the intent explicit and robust. This was a small judgment call but one where the evidence (the predecessor's warning + the Tailwind specificity model) pointed clearly in one direction.

**UsageListPopup confirmed alive elsewhere before deletion.** Running `rg -F "UsageListPopup" src/` showed 4 other consumers (RowActions, SectionsListUsageButton, SectionUsageList, plus the component definition itself). No risk of dead-code orphaning the component.

## What required care

**Test class-name assertion shape.** The new `InactiveFieldsPanel.test.tsx` test asserts `className` matches `/\[&\]:border-b/`. Regex-on-className tests are fragile if the class is reformatted — but in this case the Tailwind class is a stable literal and the `data-slot` attribute provides a precise query target. The assertion is targeted at the exact failure mode (MT-1) and won't produce false positives.

**Deciding to delete vs. refactor the Usage button tests.** The prompt recommended clean deletion; the alternative was a single absence-assertion guard. I went with clean deletion because the button has no editor-surface home and the `refactors-replace` lesson (weight 3) defaults to remove. If the reviewer wants a guard test, it's a five-line addition in iter-2. The key reasoning: the test block wasn't covering meaningful behaviour after the deletion — it was testing the absence of something that's now structurally absent from the component, not a conditional gate.

## What I would do differently

Nothing significant. The task was well-scoped by the prompt. The predecessor output's explicit warning about Tailwind specificity saved me from shipping a potentially non-functional fix.

## Lessons applied

- `handoff-runtime-read` (weight 5) — re-ran all three greps before editing.
- `refactors-replace` (weight 3) — deleted Usage button tests rather than leaving stubs.
- `test-failures-never-out-of-scope` (weight 5) — ran the full suite (not targeted), confirmed 1957/1957 green.
- `out-of-scope-validation` (weight 5) — kept scope tight; did not touch UsageListPopup.tsx, SectionsListUsageButton.tsx, or accordion.tsx.
