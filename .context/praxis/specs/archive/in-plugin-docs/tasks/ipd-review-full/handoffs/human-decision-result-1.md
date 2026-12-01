# Human Decision — Full-Spec Review (ipd-review-full)

Recorded from the main-thread decision gate. Human response: "approve all".

## Decision 1: Code Findings — APPROVE

No code findings at any severity. The spec is coherent and complete; the doc-link
substrate is a genuine single source of truth consumed identically by all five
surfaces; both PHPUnit suites green; `dist/` byte-identical; URL and voice sweeps
resolve as specified. Appendix A deferrals (base-URL pre-publish swap OPEN; slug
re-verification CLOSED; AVL A1–A5 Pending-by-design; AVL-A4 live self-deactivation
deferred to manual test) are accepted as recorded, not as blockers.

**Routing:** APPROVE — no code remediation required.

## Decision 2: Lessons — None

No lesson recommendations. Nothing for review-fix to apply.

## Decision 3: Template Catalogue — BOTH APPROVED

1. **APPROVED** — `.context/praxis/templates/evaluator/prompt.md`: add a note that
   `phpunit --testdox` honours only the first positional test-path; prefer a
   directory/testsuite filter when confirming multiple test files. (Priority low,
   single-template.) This edit needs to be applied.
2. **APPROVED** — `.context/praxis/templates/documentation/deviation.md` and
   `standard.md`: keep the AVL prescribed-row enumeration as baseline. This was
   already applied mid-spec during the P3/P4/P5 review-fixes; review-fix should
   VERIFY the enumeration is present in both templates at HEAD and only add it if
   missing (no-op expected).

## Settled scope for review-fix

- No code changes (Decision 1 APPROVE, zero findings).
- No lesson-index changes (Decision 2 None).
- Template-catalogue edits: apply Recommendation 1 to `evaluator/prompt.md`;
  verify (and only if absent, add) Recommendation 2 in `documentation/deviation.md`
  and `documentation/standard.md`.

review-fix should honour this recorded scope and not re-ask. After review-fix
applies the template edits, the pipeline proceeds normally to documentation.
