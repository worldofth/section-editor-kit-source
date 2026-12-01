# Task Creation Result: ifm-7.7-3

## Task overview

ifm-7.7-3 triages and (likely) repairs the InactiveFieldsPanel accordion's missing bottom-border regression that the user reported during the ifm-7.6-review human-decision step (Bug C). ifm-7.5-5 previously addressed the same symptom by adding the `[&]:border-b` arbitrary-variant modifier to the AccordionItem className; the user's new report suggests either the fix regressed, the AccordionPrimitive changed in a way that overrides the modifier, or the symptom is actually on a different surface inside the panel. The task uses a diagnostic-first shape with three regression loci (A: source-level revert, B: primitive override, C: different surface) plus a legitimate no-op outcome if the regression is not reproducible at HEAD.

The user explicitly tested at the top-level InactiveFieldsPanel surface (outside a section); the component is also rendered per-section inside ComponentBody. The fix and regression sweep must cover both surfaces — a single component-level Vitest assertion covers both consumers automatically.

## Template catalogue patterns referenced

The prompt is based on `generator/react-component.md` (the React component template) with two adaptations: a diagnostic-first triage discipline (read the component + the primitive at HEAD before drafting any fix) and an explicit no-op outcome path (if the regression is not reproducible at HEAD, document the no-op rather than manufacture a fix). The triage discipline mirrors the architectural-question framework used in ifm-7.7-2 but at a much smaller scope; the regression locus identification follows the same evidence-driven decision pattern.

The static context file `regression-target.md` codifies the multi-instance triage discipline. ifm-7.5-5 is the immediate predecessor; its regression-guard test in `InactiveFieldsPanel.test.tsx` is the regression net this task either confirms is still in place or strengthens.

The evaluator adapts `templates/evaluator/prompt.md` with two additions: triage-outcome verification (does the documented locus match the diff?) and the multi-instance coverage check (the regression-guard test asserts at component level, not at a specific consumer site).

## Validations rationale

The task validations array is `[type-check, lint, test]`:

- `type-check` — the diff touches a `.tsx` file
- `lint` — TypeScript / React source needs ESLint coverage
- `test` — Vitest covers the regression-guard test in `InactiveFieldsPanel.test.tsx`

No `browser` gate. The Vitest assertion is sufficient for a 30-minute cosmetic fix; visual confirmation is the user's manual verification post-merge (consistent with ifm-7.5-5's validation shape). No `build` gate either — the rebuild precondition only matters for browser-validated tasks.

No `php-test` gate — the task is TypeScript / React only.

## Prompt design choices

The generator prompt is optimised for confident triage on a small surface. Two context files were selected:

- `generator/predecessor-output.md` — ifm-7.5-5's deliverable, the current shape of InactiveFieldsPanel (with the `[&]:border-b` modifier), the AccordionPrimitive's default styling, the user's repro context (top-level surface tested, regression should also be checked per-section), the two rendering surfaces
- `generator/regression-target.md` — the three-step triage discipline, the three regression loci with fix shapes, acceptance criteria, the legitimate no-op outcome, the scope boundaries

The no-op outcome is explicitly framed as legitimate. The user may have observed a stale-bundle artifact, may have conflated InactiveFieldsPanel with a different component, or may have tested before a recent fix landed. The prompt instructs the generator NOT to manufacture a fix that papers over a non-reproducible regression — that would be worse than a no-op handoff.

The multi-instance discipline is named in both the prompt (Step 3 — Multi-instance sweep) and the evaluator (multi-instance coverage check). The pattern is: component-level test assertion covers both top-level and per-section consumers automatically; per-consumer tests are only needed if the fix landed at a wrapper level.

## Concerns and risks

The regression may not be reproducible at HEAD. The no-op outcome is documented as legitimate, but the generator may default to "find something to fix" rather than reporting no-op. The evaluator's triage-outcome verification surfaces this — if the documented locus doesn't match the diff (e.g., handoff says "Locus A: restored `[&]:border-b`" but the diff shows the className was already `[&]:border-b` at HEAD), the verdict iterates.

The user's report is brief; the actual visual regression they observed may be on a related surface (e.g., the EntryRow's `last:border-b-0` between rows; the AccordionContent's padding-bottom). The prompt's Locus C path handles this; the evaluator confirms the documented locus matches the fix.

The Tailwind purge / specificity audit in the evaluator's Phase 3 is a precaution. The `[&]:` arbitrary-variant syntax is non-trivial and a Tailwind config change could silently break it. Running `npm run build:free` catches this; the build output should be clean.

No browser validation means the fix is only verified by Vitest. The visual regression is observable only in a real browser; the user's post-merge manual verification is the final acceptance signal. This is consistent with ifm-7.5-5's validation shape — a cosmetic 30-minute fix doesn't warrant a full Playwright dispatch.
