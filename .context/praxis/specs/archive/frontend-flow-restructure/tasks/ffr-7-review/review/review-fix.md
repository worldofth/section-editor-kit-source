# Review Fix — Phase 7 (ffr-7-review)

Remediate the approved findings from the Phase 7 review. This adapts
`.context/praxis/templates/review/review-fix.md` — follow that template's flow. One
adaptation applies to this phase, per the known review-fix scoping-drift compensation:

**Scope is already decided — do NOT re-ask the human.** The template's Step 1/Step 2
(present findings, get scoping) assume this step owns scoping. For this pipeline the
`human-decision` step already recorded the scope. Read the human-decision handoff
(`handoffs/human-decision-result.md`) passed to you at dispatch and treat its recorded
verdicts as the work scope: which Section 1 findings to fix (and at which severities —
"fix all" includes Low), which Section 2 lesson recommendations to apply, which Section 3
template recommendations to apply. Then proceed directly to the template's complexity
assessment (Step 3) and execution (Step 4).

Read the review report at
`.context/praxis/specs/frontend-flow-restructure/reviews/phase-7-review.md` for the finding
detail (IDs, severities, affected files, Appendix A verdicts).

## Phase-7-specific remediation notes

- **Mirror-parity fixes are the likely core.** If Appendix A surfaced a mirror-vs-real
  divergence, the fix is to re-sync the SKILL's inline mirror body to the real committed
  source (or vice-versa if the real file is the one that drifted) — preserving the
  reciprocal drift-guard header and the lockstep discipline. Replace the drifted copy, do
  not add a second path alongside it.
- **Comment-only real-file touches stay comment-only.** Any fix to `astro.config.mjs`,
  `PlaceholderCard.astro`, `.gitignore`, or the nav generator's drift-guard / coordination-
  note comments must not change executable logic. If a finding genuinely requires a logic
  change to a real infra file, that is a scope escalation — flag it for a human decision
  (task creation) rather than absorbing it inline, since it would move the phase out of its
  markdown/comment-only envelope and require the source-gate re-run discipline.
- **Coordination-note closure fixes.** If a closure was paraphrased or mis-tagged, restore
  the origin description and origin tag faithfully from the origin session (Carry-Forward
  Integrity Check), and confirm `rg` of the named file surfaces the described drift.
- **Validation after fixes.** Since fixes here are markdown + comment-only, the closure gate
  is `npm run test -- scripts/` (no-regression on the script suites the comment touches sit
  in) plus a re-run of the Appendix A mirror-parity diffs. If any fix touched real
  executable source (should not happen — escalate instead), re-run the fuller gate set per
  the template's post-closure-audit clause and record which gates ran.

Apply approved lesson-index and template-catalogue changes inline regardless of the
code-fix decision (metadata edits). If `inline-embedded-infra-copy-drifts-without-a-seed-
directory` was approved for promotion, edit its `weight` in `lessons/index.yaml` and update
its detail file's Validation section to cite Phase 7 as the promoting second instance.

Do NOT run `git commit` — the orchestrator owns commits. Record what was fixed, deferred,
and applied per the template's Output Format, and recommend a re-review if remediation was
non-trivial.
