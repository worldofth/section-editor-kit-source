```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: ifm-review-full
    handoff: tasks/ifm-review-full/handoffs/human-decision-result-1.md
    notes: "Authoritative scope — quoted the three Decisions verbatim and used the L3 generator scope (5-step list) as the implementation plan for the wrapper-shape disambiguation."
  - task_id: ifm-review-full
    handoff: tasks/ifm-review-full/handoffs/review-result-1.md (alias for reviews/full-spec-review.md)
    notes: "Read for finding text and severity context, but the human-decision handoff overrode the review's recommendations for which to fix."
  - task_id: ifm-7-review
    handoff: tasks/ifm-7-review/handoffs/review-result-1.md
    notes: "Source for H1 dual-write propagation — copied verbatim to reviews/phase-7-review.md."
tool_friction:
  - pattern: "Multi-source scope-rediscovery during L3 implementation"
    detail: "The human-decision L3 generator scope named src/main.tsx lines 69–87 explicitly. After implementing the TS-side sentinel, a grep for `isWrapperShape` across the project found three additional callsites in PHP (RestController.php lines 1411, 1774, 1927) applying the same purely-structural discriminator. These needed the same fix to keep the cross-source contract consistent (TS HiddenInput emits sentinel → PHP RestController must recognise sentinel). Discovery cost: one rg sweep plus three Edit calls plus a private-helper extraction. Not a friction failure per se, but a reminder that L3-style scope statements named on one side of a cross-source contract should be runtime-verified against the other side at scope-discrimination time."
    count: 1
  - pattern: "Review-report claim vs HEAD reality mismatch (M4)"
    detail: "The full-spec review report said M4 (SectionDescent::setAtPath empty-path no-op test pin) remained unaddressed at HEAD. A grep for SectionDescentTest.php found the file at HEAD with three tests covering the exact case the option-B remediation prescribed, committed as part of the Phase 7.5 review-fix commit c16c2634. The review report was authored against an earlier HEAD or simply missed the file. handoff-runtime-read (weight 5) earned its keep — verifying the claim before re-implementing saved a redundant test."
    count: 1
  - pattern: "Template-path stated in human-decision vs actual template tree"
    detail: "Decision 3 T2 said `templates/init/create-tasks/*` for the Playwright-vs-agent-browser gating. That path does not exist; the canonical location is `.frameworks/praxis/routes/create-tasks/SKILL.md`. Resolved via Glob + Bash `find` for `*create-tasks*`. Worth surfacing because the next review-fix that follows a similar instruction should grep against `.context/praxis/templates/` first and fall back to `.frameworks/praxis/routes/` when no match is found."
    count: 1
  - pattern: "Multi-file Edit coordination across a single template-discipline update (T1, T3)"
    detail: "Each template change (T1 to full-spec-review.md, T3 to human-decision.md) required a paired update to templates/composition-diagram.md per the non-negotiable composition-diagram-sync discipline. The discipline is well-documented in templates/review/review-fix.md, but the multi-file Edit coordination still requires explicit attention because the composition-diagram update is easy to skip if focused on the template file alone. No actual failure here; just a recurring discipline-cost worth surfacing."
    count: 2
clean_runs:
  - "Sentinel design + implementation: the chosen `$wceWrapper` sentinel key was decided in one read (verified handle pattern via `node -e` to confirm `$` is forbidden), implemented across three sources (TS main.tsx, TS HiddenInput.tsx, PHP RestController.php), test-pinned via one new Vitest test pinning three scenarios, and all eight validation gates passed without any retry."
  - "PHP private-helper extraction: the three RestController callsites factored cleanly into one `extractValuesAndLostValues` helper in one pass, applying the shared-helper-vs-inline lesson (weight 3 after this fix) without re-litigation."
  - "Schema freshness check: `npm run check:schema` correctly identified that no schema regen was needed (the wrapper shape is a runtime payload, not a config schema)."
  - "All gates green on first run after all edits applied. No iteration needed on type-check, lint, vitest, php-test, lint-config, build:free, build:premium."
suggestions:
  - "When a review report's finding claims state at HEAD (e.g., 'M4 remains unaddressed'), the review-fix prompt should explicitly instruct re-verification at HEAD before implementing the fix. The current human-decision-result-1 template inherits the review report's claim verbatim ('Add a PHPUnit test pinning ... setAtPath empty-path no-op'). If the test already exists at HEAD, the review-fix step needs to surface this rather than blindly add a redundant test. Suggested addition to `templates/review/review-fix.md`: a 'verify-at-HEAD' substep before each finding's implementation that grep / Read confirms the claim still holds."
  - "When a human-decision generator-scope statement names code locations on one side of a cross-source contract (e.g., 'fix src/main.tsx lines 69–87' for the TS side), the review-fix step should automatically grep the other side for the same pattern before declaring done. Suggested addition to `templates/review/review-fix.md` Step 3 (Inline Fix Path): 'For findings that touch a cross-source contract, grep all sources for the same pattern at scope-discrimination time and update all sites consistently; if scope grows, surface the expansion in the result handoff per the deviation discipline.'"
  - "T2's location reference (`templates/init/create-tasks/*`) was incorrect — the canonical location is `.frameworks/praxis/routes/create-tasks/SKILL.md`. Reviewer and human-decision drafter should both verify template paths against the live tree before naming them in approved-scope handoffs. A `composition-diagram.md` lookup at human-decision-authoring time would resolve this in one Read."
```
