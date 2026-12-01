# Task Creation Result — ifm-7.5-5

## Task overview

ifm-7.5-5 batches two unrelated cosmetic/scope-cleanup findings from Phase 7's manual testing into a single task per the human-decision routing ("Can batch with MT-1 if create-tasks pairs them"). Both are small, both touch JSX class names or conditional render blocks, and the human-decision-result-1.md document explicitly flagged them as paireable.

**MT-1 (cosmetic)** — `src/components/InactiveFieldsPanel.tsx`'s single-item Accordion renders without a visible bottom border because the shared Accordion primitive at `src/components/ui/accordion.tsx:20` applies `border-b last:border-b-0` and the panel's accordion has exactly ONE item (both first and last). The fix is at the call site — add an explicit `border-b` override on the AccordionItem className — NOT in the shared primitive (which is used by every other accordion in the app).

**MT-5 (scope cleanup)** — `src/components/ComponentCard.tsx` renders a Usage button (BarChart icon) gated only by `isPremiumActive`, with no editor-context awareness. A runtime grep done during task authoring confirmed: `ComponentCard` is rendered in only one place at HEAD (`ComponentList.tsx:207`, the content editor), with no admin-list or config-editor renders. The button has no alternative rendering home — it was leftover scaffolding, not a multi-context feature missing a discriminator. The fix is a clean delete: button, popup, state, imports, and obsolete tests all go.

The task has no dependencies in the index (`dependencies: []`); tasks run sequentially via `work-next` and execution order across the phase is determined by `work-next`'s priority logic. Together with ifm-7.5-4, this is one of the two smallest tasks in the phase (30min complexity per the index).

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/react-component.md` as the backbone. The five-touchpoint field-type checklist and wrapper-component bridging guidance are stripped (neither applies — no new field type, no field-type wrapper bridging). What's kept: the JSX/className discipline; the primitive-modification caution ("Confirm primitive availability before prescribing a Radix shape" from ifm-2-review extends naturally to "don't modify the shared primitive — fix at the call site"). Also kept: the "walk the actual component tree before threading props" directive from ifm-1-review (relevant for MT-5's verification that ComponentCard's only renderer is ComponentList.tsx).

The two sub-tasks are presented as distinct sections within a single generator prompt rather than as two separate tasks. The lesson `refactors-replace` (weight 3) applies to sub-task B (clean delete, not commented-out stub). The lesson `out-of-scope-validation` (weight 5) frames the boundary: only the four named files (InactiveFieldsPanel + its test + ComponentCard + its test) should appear in the diff.

The evaluator prompt adapts `templates/evaluator/prompt.md`. Phase 2 (Browser Testing) is skipped — `browser` not in validations. Phase 1 covers type-check / lint / test. Phase 3 is task-tuned with two sub-task audits (each with 4-8 named checks) plus an out-of-scope containment check on the diff file list.

The documentation prompt uses `templates/documentation/standard.md` (not deviation variant). Pre-pinned decisions: the className-override shape for MT-1 (Option A `border-b` preferred, Option B wrapper acceptable); the test-deletion-vs-refactor choice for MT-5; the BarChart import handling. Minimal runtime-discovery surface.

## Validations rationale

The validations array is `[type-check, lint, test]`, matching the task index. Per-validation rationale:

- **type-check** (`npm run type-check`): the import removal in ComponentCard.tsx (UsageListPopup, BarChart) and the state removal (`usageOpen`) need TypeScript verification. Removing imports of types still referenced would surface here. Removing the BarChart import without first removing its only usage would surface here.
- **lint** (`npm run lint`): unused-import warnings would catch a stale UsageListPopup or BarChart import.
- **test** (`npm run test --`): full suite. The ComponentCard test file's "Usage button (premium gate)" describe block must be updated or deleted; the `vi.mock('@/admin/global-sections-list/UsageListPopup', ...)` setup at the top must be cleaned up if no longer needed. Failures here are the primary acceptance signal.

Excluded:

- **build**: not in validations. The changes are JSX/CSS surface only — no module-graph structural changes, no public API drift, no tree-shaking concerns.
- **browser**: both fixes are visually verifiable but unit-test-coverable. MT-1 (border presence) is a className assertion or DOM snapshot. MT-5 (button absence) is a `queryByRole('button', { name: /usage for/i })` returning null. Both are unit-test layer. A Playwright dispatch would add docker preflight + bundle rebuild + wall-clock budget for redundant signal.
- **php-test**: no PHP changes.
- **lint-config**: no YAML changes.

## Prompt design choices

The generator prompt is optimised for three things a generic React-component prompt would not enforce:

1. **The two sub-tasks are clearly separated.** Sub-task A and Sub-task B are presented as independent sections with their own Symptom, Fix, Acceptance subsections. The generator implements them in one pass but the boundaries are explicit. The evaluator's audits are similarly split. This prevents conflating the two changes in the handoff narrative or merging their acceptance tests confusingly.

2. **The "do not modify the shared primitive" discipline is foregrounded.** The MT-1 fix is naturally tempting to land in `src/components/ui/accordion.tsx` (just strip `last:border-b-0`), but that change ripples through every other accordion consumer in the app. The prompt names the discipline up-front: fix at the call site, leave the primitive alone. The evaluator's audit-2 verifies via `git diff src/components/ui/accordion.tsx` (empty expected).

3. **The MT-5 grep finding is pre-computed but flagged for runtime re-verification.** The briefing in predecessor-output.md states ComponentCard is rendered only in ComponentList.tsx; the prompt asks the generator to re-run the grep at runtime per lesson `handoff-runtime-read` (weight 5). If the briefing is wrong (an admin-list ComponentCard render exists), the scope pivots from "clean delete" to "add an editor-context discriminator." The prompt accommodates either outcome.

One context file was chosen:

- **`generator/predecessor-output.md`** — verbatim slices of the affected lines (accordion primitive line 20; InactiveFieldsPanel line 118; ComponentCard lines 3, 18, 70, 260-271, 291-298), the runtime-grep finding for ComponentCard renderers, the consumer list for the accordion primitive (so the generator sees the breadth of who would be affected by a primitive-level fix), and the cross-task awareness note that ifm-7.5-4 also edits InactiveFieldsPanel.tsx at a different line range.

A second context file (`generator/integration-sites.md`) was considered but excluded — the two changes are bounded to specific files with specific line numbers already captured in predecessor-output.md, and there's no broader integration shape to document. Adding a sites file would be redundant.

## Concerns and risks

1. **Tailwind specificity for `last:border-b-0` override may need an arbitrary value**. `cn("border-b", existing)` MIGHT not override `last:border-b-0` due to pseudo-class variant specificity. The prompt names the alternatives (`last:border-b-[1px]`, `[&:last-child]:border-b`) and asks the generator to verify visually. If the iter-1 fix uses plain `border-b` and the visual border doesn't render, iter-2 needs the more specific override. Mitigation: the prompt mentions the alternatives up-front.

2. **MT-5's grep finding could be wrong**. If between task authoring and task execution, a new ComponentCard render landed in an admin-list page somewhere, the "clean delete" approach removes a button operators may actually need. The prompt explicitly asks for runtime re-verification; the generator pivots to discriminator-addition if the grep returns surprise hits.

3. **`UsageListPopup` may become orphan code after the deletion**. The component file (`src/admin/global-sections-list/UsageListPopup.tsx`) stays alive intentionally — the briefing says it's used by the global-sections admin list. The evaluator's audit-6 surfaces a finding if `UsageListPopup` has no remaining renderer; this is a "possibly-orphan, future cleanup candidate" note, NOT a blocker. The orphan cleanup is out of scope for this task per `out-of-scope-validation` weight 5.

4. **Test cleanup choice affects test count**. Deleting the "Usage button (premium gate)" describe block reduces test count by 4. Refactoring to single absence-assertion reduces by 3. Either is acceptable; the documentation records the choice. The phase reviewer may have an opinion (e.g., guard-tests are valuable) — record the rationale.

5. **File-level overlap with ifm-7.5-4**. Both tasks touch `InactiveFieldsPanel.tsx` at different lines (7.5-4: line 28-35 `handleCopy`; 7.5-5: line ~118 AccordionItem) — semantically orthogonal. Tasks run sequentially via `work-next`, so whichever runs second simply works against the first's committed state. Documented in predecessor-output.md.

6. **`BarChart` import handling**. If `BarChart` is used elsewhere in ComponentCard.tsx (it shouldn't be per the file read, but verify), removing it from the lucide import line would surface as a TypeScript or runtime error. The prompt asks the generator to grep ComponentCard.tsx for `BarChart` after removing the button block; the evaluator's audit-1 verifies via grep too.

7. **No lessons explicitly prescribed in the task index** (`lessons: []`). Implicitly applied lessons (refactors-replace, handoff-runtime-read, out-of-scope-validation, test-failures-never-out-of-scope) are named in predecessor-output.md. The phase reviewer can update the lessons array post-execution if a lesson surfaces during implementation.
