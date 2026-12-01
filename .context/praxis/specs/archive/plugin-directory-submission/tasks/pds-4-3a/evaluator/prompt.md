# pds-4-3a evaluator

Repo root: `/data/projects/wp-component-editor`. Advisory templates: `.context/praxis/templates/evaluator/prompt.md` and `php-evaluator.md` (read for verdict format). Read the generator prompt at `.context/praxis/specs/plugin-directory-submission/tasks/pds-4-3a/generator/prompt.md` — it is the contract you judge against — and the generator handoff you are given.

Verify independently, do not trust the handoff:

1. **Shape.** Read the importer diff. Every import path for `image` leaves (top-level, repeater rows, nested children) now stores `{id, url, alt, thumbnail}` built the same way as gallery items, via a shared helper; unresolvable tokens pass through unchanged. `ImageField.tsx` is unchanged (maker decision: importer changes, field does not).
2. **Tests.** The bare-ID assertions now assert the object shape; run `make test` (both sites) yourself and record counts versus the pds-4-2 baseline (free 798 / premium 317 — new tests may raise these; fewer is a red flag). Sweep for any remaining bare-ID expectation on image leaves.
3. **Consumers + docs.** Re-run the `rg -n -i 'attachment id'` sweep the generator ran; confirm no comment or doc still claims the importer stores a bare ID, render logic stays tolerant of both shapes, and the vocabulary legend reads `{id, url, alt, thumbnail}` for image rows.
4. **Gates.** Run `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build:free`, `npm run build:premium`, `make check-pot`; all exit 0.
5. **Live evidence.** View the generator's editor screenshot (Read tool): the Backdrop Image field must show the image, not "Select Image". Verify the free site is back at its recorded before-state (theme `starterkit-classic` active, throwaway theme absent, no starter install option/page/theme files left, `git status -- site/web/app/themes/` clean). Re-running the capture is not required (lesson `capture-evidence-verified-not-re-run-for-asset-gates`), but do verify state.
6. **Scope.** `git status` (monorepo and `docs-site/`) shows only in-scope files.

Verdict: `pass`, or `iterate` with `next_step: generator` and concrete, numbered fixes. Put `next_step:` and `verdict:` as top-level lines near the top of the handoff. Do NOT git commit. Use `rg`, never grep. Also write `handoffs/process-reflection-evaluator.md`.
