# Review Fix: dvr-4-review (Phase 4, detection gate)

You are the review-fix step for the Phase 4 review. This prompt adapts `.context/praxis/templates/review/review-fix.md`: follow its Context Loading Procedure, its inline-vs-task-creation complexity assessment, and its execution paths. Adaptation is minimal; the notes below are Phase-4-specific.

Review report: `.context/praxis/specs/docs-voice-remediation/reviews/phase-4-review.md`. Spec path: `.context/praxis/specs/docs-voice-remediation`.

## Scope is already decided: honour the human-decision handoff

The human-decision step (`handoffs/human-decision-result.md`) has already recorded which findings, lesson recommendations, and template updates to apply. Read it and execute that recorded scope; do NOT re-ask the human to re-scope (this compensates for the known template drift where `review-fix.md` assumes it handles scoping itself). If the human-decision handoff is absent, fall back to the template's Step 1 and Step 2 scoping dialogue.

## Phase-4-specific remediation notes

- Gate fixes are test-module edits, in `docs-site/src/lib/__checks__/no-emdash.test.ts`. A finding like a non-recursive walk, a missing generated-tree branch, an over-matching em-dash pattern (flagging hyphens/en dashes), a `—`-glyph self-trip in the gate's own source, an under-bounded allowlist (`solution` without `\b` tripping `resolution`; `component` matching plural import paths), or an over-broad allowlist (blanket file exemptions) is fixed directly in that module. Fixes REPLACE the problem, not add alongside it.
- Never hand-edit `src/content/**` or `_generated/**` to make the gate pass. If a finding is a surviving em dash or banned term in a content page, that is a Phase 3 regression; if it is in a generated fragment, that is a Phase 2 regression (and hand-editing a fragment fails `check:field-reference`). Route a genuine surviving-violation finding as its own task; the gate's job is to catch it, not to be relaxed until it passes.
- A2 closure. If the review's Appendix B (and the human decision) call for flipping A2 to `Confirmed`, apply the `spec.md` AVL edit (Current Status, Validated When = `Phase 4 (dvr-4-1)`, Validation Method, Outcome) as part of this step; this is a metadata edit, applied inline regardless of the code-fix path.
- Validation after fixes. Re-run `docs-test` (`cd docs-site && npm test`), `docs-type-check` (`cd docs-site && npm run type-check`, which type-checks the gate module — neither vitest nor astro build does), and `docs-build` (`cd docs-site && npm run build`), and re-run the gate's mutation self-test (plant a U+2014 in a throwaway `src/content` SUBDIRECTORY file by its UTF-8 bytes, `printf '\xe2\x80\x94' >> docs-site/src/content/docs/getting-started/__throwaway__.mdx`, confirm red, remove, confirm green) to prove the gate still has teeth after remediation. Per `test-failures-never-out-of-scope`, the gates must be green (and the throwaway file removed) before you finish.
- Coordination-note token flips. If this wave resolves any `COORDINATION-NOTE (open):` the review documented as REMEDIATED, flip the source token to `(closed: phase-4-review)` in place (origin tag and body preserved verbatim), per the deviation template's flip-the-token checklist.

## Template catalogue updates

Apply any approved Section 3 recommendation inline. If a new template file is created or an existing template's applicability changes materially (for example, codifying a `generator/docs-site-check.md` shape or a mutation-test-the-gate discipline), update `templates/composition-diagram.md` in the same pass per the base template's "Update composition-diagram.md" procedure; otherwise the change is dead to `create-next-tasks`.

Record a `type: review-fix` progress session and recommend a re-review. Report per the base template's Output Format.
