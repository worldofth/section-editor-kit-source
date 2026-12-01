# Task Creation Result — ffr-1-2

## Task overview

ffr-1-2 reworks `scripts/generate-playground-nav.mjs` so it scans the built Astro output ffr-1-1 produced (rather than the retired plain-Vite `playground/<target>/<page>/<variant>.html` source tree) and so it accommodates the deeper altitude nesting the restructure introduces. It depends on ffr-1-1. Because the script currently exports nothing and has no Vitest coverage, the task also introduces `scripts/generate-playground-nav.test.ts`, mirroring the export-pure-functions-and-guard-the-CLI-entry pattern the sibling gate scripts already use.

## Template catalogue patterns referenced

Generator drawn from `generator/general.md` (Node build-script rework), adapted into a self-contained prompt with an empty `context[]` and an annotated runtime-read list, plus a Predecessor Output section pointing at ffr-1-1's generator-result handoff (the authoritative source for the built path shape). Evaluator is `evaluator/prompt.md` adapted to run type-check/lint/test plus a bespoke `design:nav` run, with php/browser phases stripped. Documentation is `documentation/deviation.md` because the built tree shape is emergent.

## Validations rationale

Widened from the plan's `[test]` to `[type-check, lint, test]`. All three commands exist in `config/commands.json` (`npm run type-check`, `npm run lint`, `npm run test --`). The task edits a `.mjs` script and authors a new `.test.ts` spec: `type-check` (`tsc -b --noEmit`) catches type errors in the new spec and any typed exports; `lint` (`eslint .`) covers both `.mjs` and `.ts`; `test` runs the new and existing script specs. The widening is deliberate insurance against the user's standing `test-failures-never-out-of-scope` rule — a spec edit that reddens type-check or lint is caught in-task rather than surfacing at phase review.

## Prompt design choices

The prompt is optimised for two things: working from ffr-1-1's actual built shape (not the plan's guess), enforced by the Predecessor Output section and the `handoff-runtime-read` framing; and making the script testable without regressing the "regenerate, never hand-edit" invariant — it explicitly instructs exporting the pure functions and guarding `main()` so a test import does not write `index.html`, and building the fixture tree in a temp directory. No static context was staged; the script and the ffr-1-1 handoff are both read live.

## Concerns and risks

The script currently runs `main()` on import and exports nothing, so making it testable requires a small structural change (export + entry-guard) that the generator must get right or the test import will write the real `index.html`. The bespoke `design:nav` run depends on a built tree existing in the evaluation environment; the evaluator prompt provides a Read-verify fallback when the build is unavailable. Altitude nesting depth is not fully known until ffr-1-1's layout is fixed, so the scan must derive depth from the tree rather than hard-code it — flagged in the prompt. The `init/SKILL.md` mirror is left stale until Phase 7 and carried as an open coordination note.
