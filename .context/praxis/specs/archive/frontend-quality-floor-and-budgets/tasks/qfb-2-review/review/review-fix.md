# Review Fix — Phase 2: Detector floor integration

Remediate the approved findings from the Phase 2 review. This prompt adapts
`.context/praxis/templates/review/review-fix.md`; follow that template's full procedure.

Review report: `.context/praxis/specs/frontend-quality-floor-and-budgets/reviews/phase-2-review.md`.
Spec path: `.context/praxis/specs/frontend-quality-floor-and-budgets/`. Working directory:
`/data/projects/wp-component-editor/`.

**Scope is already decided.** This step runs only when the human-decision step chose
`REQUEST_CHANGES`. Read the human-decision handoff (`handoffs/human-decision-result.md`) and honour
the scope recorded there — the findings, lessons, and template-catalogue items the human approved —
rather than re-asking the human what to fix. (The base template is written as if it scopes
interactively; the human-decision step already did that. Follow the recorded decisions.)

Apply the template's Inline Execution Path for small contained changes (the likely default — the
Phase 2 deliverables are one wrapper script + its test/fixtures, a pinned dependency, and a surgical
SKILL edit), or the Task Creation / Sub-Phase path if the fixes are large or interdependent.
Task-specific notes:

- **Fixes replace, never append.** A discipline violation (a leftover `execSync` call site, a wrapper
  path that reaches the deps-less checkout, a floor authored as an auto-gate) is replaced, not
  shimmed with a fallback.
- **The deps-pin and full-engine-live invariant is load-bearing.** If a finding concerns the detector
  degrading to the 2-rule subset, the fix must restore a pinned-with-deps engine and the fixture test
  must still assert the WCAG-contrast finding fires; re-run `npm run test -- scripts/design-floor.test.ts`
  and confirm that assertion is green after the fix.
- **SKILL edits stay surgical and sharpens-not-gates.** If a finding concerns the Phase 3 wiring,
  keep the edit confined to the Phase 3 section, preserve the verbatim gate sentence and the
  human-selects-the-reference gate, and keep the floor framed as sharpening the human's read — never
  an automatic gate.
- **Validation.** Run `npm run type-check`, `npm run lint`, `npm run test --` after code fixes and
  confirm green (per `test-failures-never-out-of-scope`, fix any red gate you encounter, including
  pre-existing). If the wrapper or its wiring changed, re-run the agent-browser smoke / road-test as
  applicable to confirm the flatten-and-invoke path still works end-to-end, and confirm cleanup (no
  temp flattened-DOM files, no lingering throwaway playground variant).
- **Lesson & template-catalogue changes** approved in Decisions 2 and 3 are applied inline regardless
  of the code-fix path (metadata edits): edit `lessons/index.yaml` (+ detail files) and the relevant
  `templates/` files, and if any template file is added/renamed/removed or materially changed, update
  `templates/composition-diagram.md` in the same pass.
- **Do not run `git commit`** — the orchestrator commits. The documentation step records the progress
  session; your handoff reports what was fixed.

Return the review-fix handoff (inline-execution or task-creation output format per the base template).
Recommend a re-review after non-trivial remediation. Write a process reflection to
`handoffs/process-reflection-review-fix.md`.
