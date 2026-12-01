# Human Decision Prompt — e2e-7.6-review

This step pauses the pipeline for human review. The orchestrator presents the Phase 7.6 review report's findings across three sequential decision points (per `templates/review/human-decision.md`). The three decision gates correspond to the report's three-section spine plus a fourth implicit consideration unique to Phase 7.6: the A10 validation outcome (which feeds into Decision 1's overall framing).

---

## Decision 1: Code Findings + A10 Outcome

The Phase 7.6 review report contains code findings organised by severity, with Phase 7.6-specific concerns:

- **A10 outcome scrutiny** — was verdict CAUGHT (A10 advanced to Confirmed) or MISSED (A10 stays Invalidated; Phase 8 architectural review recommended)?
- **C3 + C4 closure verification** — Chain 4.4 exists; audit-procedure has bundle-rebuild step; both verified empirically.
- **5-site `--output` sweep verification** — `rg` returns zero matches in `.context/praxis/templates/` and `.frameworks/praxis/`.
- **Predecessor-pattern reuse** — Chain 4.4 reuses Chain 4.3's helpers + selectors directly; no DRY violations.
- **Predecessor-correction reuse** — Chain 4.4 applied Chain 4.3's three context corrections directly (no rediscovery iter-1 → iter-2 boundaries).

Review the report's findings. Then respond with one of three options:

- **APPROVE** — all findings acceptable as-is. Proceed to Decision 2.
- **REQUEST_CHANGES** — one or more findings need remediation. Identify which ones and indicate scope (inline fix vs Phase 8 task vs deferral). The review-fix step will execute approved remediations.
- **BLOCK** — Phase 7.6 cannot close in its current state. Identify the blocker(s) and the resolution path.

### Phase 7.6-specific framing

If A10 is **Confirmed** (CAUGHT verdict in e2e-7.6-3):
- The spec's central thesis is empirically validated.
- Phase 7.6 has accomplished its goal.
- Default verdict: APPROVE (unless other findings warrant otherwise).

If A10 is **Invalidated** (third MISSED verdict):
- The "third MISSED → don't auto-extend" rule from Phase 7.5 applies.
- The Phase 8 architectural review of testing strategy is the appropriate next step.
- Default verdict: REQUEST_CHANGES (for the Phase 8 task scaffolding) — NOT BLOCK (the task itself was procedurally correct; the verdict is the deliverable's content).
- Verdict could be BLOCK if the deliverable's MISSED root-cause analysis is weak (speculation rather than rigorous).

### Specific scope choices for REQUEST_CHANGES

If the human chooses REQUEST_CHANGES, the orchestrator will dispatch the review-fix step. Indicate:

- Which findings are approved for inline remediation (the review-fix executor handles them)
- Which findings should become a new Phase 8 task (the review-fix planner creates the task index entry; create-next-task authors the folder later via a separate conversational step)
- Which findings are explicitly deferred (defer to where? Phase 8? Phase 9? Off-spec?)

The review-fix step will honour the recorded decisions. It will NOT re-ask the human.

---

## Decision 2: Lesson Recommendations

Phase 7.6 has new lesson candidates worth considering:

- `audit-procedure-as-template-deliverable` — the audit procedure is itself a template (not just a runbook); changes to it must land in the template repository, not be ad-hoc per-task. Phase 7.5's failure to do this is what made e2e-7.6-1 necessary.
- `chain-as-codepath-pair-not-single-coverage` — a chain that exercises only the happy path of an `if/else` doesn't cover the regression class in the `else` branch. Chain coverage is a function of the pair, not a single test.
- `bundle-rebuild-precondition-for-typescript-regressions` — TypeScript-layer surgical Edits are inert without bundle rebuild. Audit procedures targeting TypeScript MUST include the rebuild step.

Plus weight bumps for existing lessons (e.g., `acceptance-criteria` 4 → 5 if Phase 7.5 + 7.6's pattern of "load-bearing acceptance criterion verification" warrants it).

Review the recommendations. For each:

- **Approve** — review-fix authors the lesson detail file + appends to lessons/index.yaml.
- **Modify** — propose alternative wording / weight; review-fix applies your version.
- **Skip** — defer (likely to Phase 8's lessons capture pass).

### Default for Phase 7.6

Phase 8's `e2e-8-1` task is explicitly scoped to "Capture new lessons emerging from phases 1–7.5 + optional route reference docs". Phase 7.6 lessons can ride along into Phase 8's scope rather than being captured here. **Default: Skip All** unless a particular lesson is so load-bearing it should land immediately.

---

## Decision 3: Template Catalogue Recommendations

Phase 7.6 surfaced template-catalogue improvement opportunities:

- The `playwright-deliberate-regression-audit.md` template now has Preconditions section + bundle-rebuild step (landed in e2e-7.6-1). Future audits will use the corrected version.
- The `playwright-kitchen-sink.md` template could surface the "chain pair" pattern (Chain 4.3 + Chain 4.4 as paired coverage of `if`/`else` branches) as guidance for future kitchen-sink chains.
- The `evaluator/prompt.md` template could surface the bundle-rebuild precondition as a Phase 1.5 check for any TypeScript-layer audit task.

Review the recommendations. For each:

- **Approve** — review-fix applies the template edit.
- **Modify** — propose alternative scope; review-fix applies.
- **Skip** — defer.

### Default for Phase 7.6

Same as Decision 2 — template improvements can ride along into Phase 8's scope. **Default: Skip All** unless a particular template change is so load-bearing it should land immediately.

---

## Output

Write the human's decisions to `handoffs/human-decision-result-1.md`. Structure:

```markdown
# Human-Decision Handoff — e2e-7.6-review (iteration 1)

## Decision 1 — Verdict on review report

**Verdict**: APPROVE | REQUEST_CHANGES | BLOCK

[Reasoning]

### Approved findings for inline remediation (if REQUEST_CHANGES)

[List, with file paths and one-line scope notes]

### Skipped findings (defer)

[List, with rationale]

## Decision 2 — Lesson catalogue changes

[Approve/Modify/Skip per recommendation]

## Decision 3 — Template catalogue changes

[Approve/Modify/Skip per recommendation]

## Notes for the executing agent

[Any clarifications the review-fix step needs]
```

The orchestrator dispatches the review-fix step (if REQUEST_CHANGES) or skips it (if APPROVE / BLOCK), passing this handoff as scoping context.
