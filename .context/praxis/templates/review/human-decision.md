# Human Decision Prompt

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Every numbered finding (C/H/M/L) is a change the reviewer wants review-fix to make; items that need no change are listed separately as observations. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]
- **Observations (no action)** — [list them for information only, or "None"; they are not in review-fix scope]

**Default: fix the numbered list.** When the numbered list is non-empty, the default decision is REQUEST_CHANGES with every numbered finding in scope. State the default and the reviewer's load line (e.g. "review-fix: 4 items, ~small") when presenting, so the human only has to name opt-outs. Origin: plugin-directory-submission pds-review-full Section 3 Rec 6 (the human overrode an APPROVE with "fix all" at 6 of 10 phase gates there, and at 7 of 7 in marketing-site).

### Options

**REQUEST_CHANGES (the default when any numbered finding exists)** — Review-fix changes every numbered finding, at every severity. The pipeline continues to the review-fix step.

Opt out explicitly, per item or per severity, with a reason: "REQUEST_CHANGES except L3, L5: <reason>" or "REQUEST_CHANGES: H1 and the mediums only". Each opted-out item is recorded in the human-decision handoff as deferred, with its reason, and review-fix lists it under Deferred Findings. Without an explicit opt-out, "fix all", "default" or "yes" means every numbered finding: high, medium **and** low.

**APPROVE** — Nothing to fix. The pipeline continues past the review-fix step for code.

Use when:
- The numbered list is empty (the reviewer's Recommendation line reads `review-fix: 0 items`), or
- You opt every numbered finding out explicitly ("APPROVE — defer L1, L2: <reason>"); each deferred item is recorded with its reason, as above.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Critical security vulnerabilities were found
- Architectural problems undermine the spec's goals
- Data loss risks or authentication bypass issues exist

**Severity check before deciding.** A finding that describes a save, import, migration or edit path silently deleting or corrupting user data is High or Critical, whatever the report rated it. If the report rated it Medium or Low, raise it in the decision and route it as High (calibration in `review/phase-review.md` § Severity Categories; origin: the pds-4.5 data-loss findings were rated Medium).

### Response Format (Decision 1)

Reply with one of:
- `REQUEST_CHANGES` — on its own (or "fix all", "default") it means every numbered finding; add explicit opt-outs to narrow it (e.g., "REQUEST_CHANGES except L2: cosmetic, recorded in follow-up.md")
- `APPROVE` — when the numbered list is empty, or with every numbered finding opted out by id and reason
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation (scope: every numbered finding minus the recorded opt-outs)
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

---

## Closure-Phase Sidebar: Live-Regression Closure Verification

This sidebar applies ONLY when the review being decided is a closure-phase / full-spec review (advisory template `review/full-spec-review.md`) AND the spec under review contains live-site reproduction work — i.e., one or more tasks whose acceptance criterion was "validate against named live-site post(s) with DO-NOT-REVERT markers" and the browser-gate for that task was `agent-browser` against the live docker site, not Playwright against synthetic fixtures.

When BOTH of the above are true, the review report's findings section will typically contain a deferral note like:

> "The synthetic Playwright spec covers the contract; live agent-browser corroboration is a closure-gate-style independent verification that the human-decision step can run."

Before issuing the Decision 1 verdict, the human should resolve the deferred live verification by choosing one of:

- **(a) Run the live agent-browser verification now** — open `agent-browser`, navigate to the named live posts (e.g., posts 222 / 224 on the premium docker site), exercise the regression surface manually, and record the outcome inline in the Decision 1 rationale (e.g., "Decision 1 APPROVE — live verification on posts 222/224 passed: tabs-nested migration runs and writes back correctly; lostValues drain on reload as expected").
- **(b) Confirm synthetic Playwright is sufficient as the closure gate** — explicitly waive live verification with a one-line rationale (e.g., "Decision 1 APPROVE — synthetic Playwright spec ifm-7.5-e2e-1 is the closure-time pin; live verification waived as the contract is byte-equivalent at the descent shape").
- **(c) BLOCK on live verification** — withhold APPROVE until live verification runs (request the human-decision step be re-dispatched after the operator confirms live posts behave as expected).

The deferral becomes a permanent gap in the audit trail if neither resolution path is taken; do not silently approve a closure-phase review with an unresolved live-verification deferral.

Reference: lesson `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4). Codified from inactive-fields-and-migrations full-spec review (ifm-review-full L1) where the Phase 7.5 review's Appendix C deferred live verification to the human-decision step; the closure didn't run the live pass and the deferral propagated to the full-spec review unresolved.
