# Review Fix — ds-5-review: Phase 5 (Getting Started + Core Concepts)

Remediate the approved findings from the Phase 5 review report. Adapts
`.context/praxis/templates/review/review-fix.md` — read that template in full at runtime
and follow its two execution paths (inline fix vs task/sub-phase creation), its complexity
thresholds, its lesson- and template-catalogue-change handling, and its validation and
progress-documentation steps.

## Scope is already decided — do not re-ask

The human-decision step has already recorded the scope (which code findings, which lesson
recommendations, which template catalogue updates). Read the human-decision handoff
(`handoffs/human-decision-result.md`) and honour those decisions. Present the scope you
are about to execute for confirmation, but do NOT re-run the scoping dialogue from scratch
— the base template's "present findings, ask what to fix" step is already satisfied by the
human-decision handoff. ("Fix all" means every severity including Low.)

## Phase-5-specific remediation guards

Phase 5's deliverable is documentation content plus a live-walkthrough validation. Apply
these guards to any fix:

- **Content fixes are prose/MDX edits.** Fixes to accuracy, tier-label discipline,
  prerequisites, or the field-type count are edits to the eight content pages. Replace the
  problematic prose — do not layer a correction alongside it.
- **NEVER re-introduce a fixture edit.** Do not author a throwaway section into the
  committed `starterkit-classic` theme as part of a fix. If a finding requires re-verifying
  the walkthrough, that is a **main-thread agent-browser** job (a dispatched sub-agent
  auto-denies agent-browser), and the fixture-isolation hard-revert rule applies exactly as
  in ds-5-1 (author under a throwaway handle, hand-revert via Read+Edit, confirm
  `git status --porcelain site/web/app/themes/starterkit-classic/` is empty). A
  fixture-corruption Critical is fixed by reverting the lingering edit, never by
  committing it.
- **A4 assumption row**: if the finding is a stale/overclaimed A4 row, the fix is a
  `spec.md` Assumption Validation Log edit (set the honest status + evidence), not a
  content change. Run `git diff -- spec.md` to confirm the row changed.
- **NO Playwright spec** is authored here for the walkthrough — it stays an agent-browser
  reproduction (lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`).

## Post-fix validation

If any content page changed, re-run `cd docs-site && npm run build` and confirm it exits
clean. If a lesson or template catalogue change was approved, apply it inline (metadata
edits, always applied regardless of the code-fix path) — and if any template FILE under
`templates/` was added/renamed/removed or materially changed, update
`templates/composition-diagram.md` in the same pass per the base template's checklist.

Record a `type: review-fix` progress session (the documentation step also runs and is the
single status writer). Recommend a re-review after non-trivial remediation.
