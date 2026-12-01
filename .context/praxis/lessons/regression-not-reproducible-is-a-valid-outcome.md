# Regression not reproducible is a valid outcome

**What we learned**: When a task's mandate is "fix a reported regression" but verbatim line-references at HEAD show the original fix is intact AND the regression-guard test passes, a legitimate no-op outcome is correct — the generator should NOT manufacture a fix to paper over a non-reproducible regression. The triage discipline:

1. Re-read the regression-target file at HEAD against the verbatim line references the bug report cites.
2. Run the regression-guard test (and any companion unit tests) and confirm pass.
3. If both conditions hold, the regression is non-reproducible at HEAD; document the evidence and close as no-op.
4. Surface a follow-up hypothesis for the user's re-test path (stale bundle, CSS purge order, browser cache, etc.) so the original report isn't dropped.

The framing requires explicit task-prompt support: the prompt must state "a no-op handoff is a legitimate outcome when the evidence supports it" — without that legitimacy framing, generators feel pressure to manufacture a fix to justify the task's existence.

**Origin story**: Phase 7.7 of inactive-fields-and-migrations carved out ifm-7.7-3 as a 30-minute triage task for Bug C: InactiveFieldsPanel accordion last-item missing `border-b-0`. The task's `generator/regression-target.md` static-context file explicitly named the no-op outcome as legitimate alongside three reproduction-locus outcomes (A, B, C, no-op). Generator's diagnostic verified the `[&]:border-b` modifier from ifm-7.5-5 was intact at line 136 of `InactiveFieldsPanel.tsx`, confirmed the regression-guard test passing (1964/1964 green including `InactiveFieldsPanel.test.tsx` 16/16), and produced a no-op handoff in ~5 minutes total (~two Reads + one test run). Process reflection: "the no-op outcome emerged cleanly from evidence rather than from a failure to find the bug."

The reviewer's independent re-verification confirmed all four elements: `[&]:border-b` modifier intact at HEAD, accordion primitive `"border-b last:border-b-0"` default unchanged, regression-guard test passing, multi-instance coverage via component-level `[data-slot="accordion-item"]` query (covering both `TopLevelFields.tsx` and `ComponentBody.tsx` surfaces automatically). `git diff` for ifm-7.7-3 returned only the handoff index file — no source modifications. The diff was the proof.

Generator's follow-up hypothesis for the user's re-test path (captured in both the generator handoff and the progress session): rebuild the bundle, capture DevTools screenshot if regression persists in browser. Tailwind v4 CSS cascade rules cannot be applied in JSDOM; the regression-guard test only confirms the class is present as an HTML attribute, not that the selector wins. A real-browser screenshot would distinguish "class present but selector loses" from "class actually missing".

Phase 7.7-review's Section 2 recommended promoting the explicit no-op legitimacy framing into a standalone lesson (L-rec-2). The lesson exists alongside `out-of-scope-validation` (weight 5) as a complementary discipline — `out-of-scope-validation` says "out-of-scope blockers FAIL the test"; this lesson says "non-reproducible regressions are a PASS, not a fail".

**When it applies**:
- Task mandate is "fix a reported regression" or "triage a reported bug".
- The bug report cites specific file/line/symptom evidence (modifier name, function name, CSS class).
- The task carries a `regression-target.md` or equivalent static-context file with explicit no-op legitimacy framing.
- The task budget is short (30 min - 2hr) — no-op outcomes typically close in minutes, not hours.

**Counter-examples**:
- The bug report is reproducible at HEAD (the regression-guard test fails; the cited line shows the symptom). Then the no-op outcome does NOT apply — pick a reproduction-locus outcome and fix it.
- The task mandate is "add a new feature" or "refactor X". No-op is not an option for additive or refactor tasks.
- The bug-report evidence is contradicted by HEAD (the file doesn't exist, the function was renamed, the symptom was already filed and fixed in a sibling task). Surface the contradiction in the handoff before declaring no-op — it may indicate the bug report itself is stale.
- The regression-guard test is missing entirely (no test asserts the cited behaviour). Then the task's true scope is "add a regression-guard test", not "no-op the regression report".

**Operational shape (the discipline)**:

The triage-with-no-op-legitimacy task prompt must include:

1. **Explicit no-op legitimacy framing**: "A no-op handoff is a legitimate outcome when the evidence supports it." This removes pressure to manufacture a fix.
2. **Three reproduction-locus outcomes (A / B / C) PLUS the no-op outcome**: the structure is four-way, not three-way. Each locus outcome carries a fix scope; the no-op outcome carries an evidence requirement.
3. **Verbatim line-reference evidence requirement**: the no-op handoff must cite the line number(s) at HEAD that prove the original fix is intact. "I looked and it's fine" is not sufficient evidence.
4. **Regression-guard test pass requirement**: the no-op handoff must cite the test name(s) that confirm the regression is not occurring at HEAD.
5. **Follow-up hypothesis section**: the no-op handoff must include at least one user-actionable hypothesis for the original report (stale bundle, browser cache, CSS purge order, environment-specific behaviour) so the report isn't dropped.

**Validation**: One demonstrated application — ifm-7.7-3 in Phase 7.7 of inactive-fields-and-migrations. Clean no-op closure in ~5 minutes; reviewer's independent re-verification confirmed all four discipline elements; user's re-test path documented for follow-up. Promoted from static-context framing in `regression-target.md` to a standalone praxis lesson via ifm-7.7-review (L-rec-2, weight 3, category process). Composes with `out-of-scope-validation` (weight 5) as a complementary pass-eligibility discipline.
