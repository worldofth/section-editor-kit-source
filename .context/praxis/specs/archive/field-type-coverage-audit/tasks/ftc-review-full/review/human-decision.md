# Human Decision — Full-Spec Review (field-type-coverage-audit)

This step pauses the pipeline for human review of the full-spec review report. The orchestrator runs in the main conversation thread (NOT a subagent) and presents the report's findings across three sequential decision points plus the Closure-Phase Sidebar. Complete all three decisions PLUS the sidebar before the orchestrator proceeds.

This prompt adapts `templates/review/human-decision.md`. The base template's three-gate structure is preserved verbatim; the field-type-coverage-audit-specific decision context layers on top.

---

## Decision 1: Code Findings

The full-spec review report's Section 1 contains code findings across the spec — drawn from the eight Standard Analysis Dimensions (End-to-End Data Flow, Cross-Phase Consistency, Completeness, Component Boundary, Previous Review Integration, Spec Fidelity, Process Observations, Task Design + Template Evolution) plus the seven Phase 999-specific appendices (A Dual-Write Sweep, B End-to-End Data Flow Trace, C Cross-Phase Remediation Audit, D A1–A7 Closure, E Cross-Phase Lesson Application, F Template Catalogue Evolution, G Deferred Findings Carryforward).

**Present findings from Section 1 here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

Findings sourced from the appendices appear in Section 1 with severity tags (the appendices tabulate evidence; the spine carries the severity-tagged verdict per the three-section spine enforcement). If Appendix A surfaced a missing dual-write entry, it appears as a High finding in Section 1. If Appendix C surfaced a Phase 7.5 reclassification gap (e.g., link.yaml still in pro), it appears as a High finding in Section 1. If Appendix D surfaced an A1–A7 row regressed to Pending, it appears as a Medium or High finding depending on which row. If Appendix G surfaced unresolved Phase 10 review M1 or L1 carryforwards, they appear as Medium or Low in Section 1.

### Options

**APPROVE** — No code issues need fixing. The spec is coherent, all 10 phases ship cleanly, A1–A7 are closed, the Phase 7.5 reclassification and Phase 4 spec.md A3 remediation are intact, and the cross-phase lesson + template-catalogue evolution sweep returns clean.

Use when:
- No critical or high-severity findings exist
- All findings are minor and the spec is ready for closure via `ftc-final`
- Appendix A's dual-write sweep returns 11 OK lines (all phase-review files present)
- Appendix D's A1–A7 walk returns all-Confirmed
- Phase 10's carryforwards (M1, L1) are acceptable to defer or are explicitly waived

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for remediation.

Use when:
- High or Medium findings need addressing (missing dual-write file, A-row regression, broken end-to-end flow, unresolved Phase 7.5 reclassification gap, missing template-catalogue improvement)
- Pattern inconsistencies in the spec close-state would compound later (e.g., a wrong spec.md AC#6 prose against the actual file topology)
- "Fix all" means every severity level — high, medium, AND low — unless you explicitly scope which severities to address. Phase 10 M1 (the ftc-7-1 absent-from-Pass-1 inline-fix) is a small one-paragraph addition; the human may scope it explicitly in or out.

**BLOCK** — Critical issues make the spec unclosable as-is.

Use when:
- The cross-plugin field-type discovery is broken at HEAD (e.g., free build surfaces premium fields, contradicting AC#6)
- The loader-error surfacing never reaches the admin page (regression against AC#5)
- The dropdown UX fix regressed under a later commit (regression against AC#8)
- A1–A7 contradict the codebase state in a way that requires re-running the relevant phase

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, M1, M2 inline; skip L1")
- `BLOCK` — with a brief explanation of what must be resolved before the spec can close

---

## Decision 2: Lessons

The full-spec review report's Section 2 contains lesson recommendations: new lessons to add (drawn from cross-phase patterns), weight adjustments for existing lessons (based on cross-phase application evidence), summary rewrites, deprecations, or merges. Section 2's "Prescribed vs Applied Analysis" assesses each of the ~20 unique lessons prescribed across the spec; "Suggested Actions" carries the catalogue-evolution recommendations.

**Present lesson recommendations from Section 2 here:**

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

If there are no lesson recommendations (Section 2 returned "_No lesson recommendations._" empty-state), respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The full-spec review report's Section 3 contains template catalogue recommendations: new patterns to add (e.g., an `audit-closure` generator template variant if Phase 10 surfaced a worth-codifying shape), modifications to existing patterns, or deprecations. The "Task Design Assessment" subsection assesses task author intent against execution outcomes across all spec tasks; "Specific Recommendations" carries the catalogue-evolution proposals.

**Present template catalogue recommendations from Section 3 here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

List each recommendation by its identifier and verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations (Section 3 returned "_No specific recommendations._" empty-state), respond: `No template recommendations — proceeding.`

---

## Closure-Phase Sidebar — Live-Regression Closure Verification (APPLIES)

This sidebar APPLIES to the `field-type-coverage-audit` spec. The review prompt's "Closure-Phase Sidebar — APPLIES for this spec" section names the rationale: Phases 5, 6, 7, 7.5 used agent-browser as the browser-gate against the live docker sites (free + premium) per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4); Phase 9 (`ftc-9-1`) authored a synthetic Playwright spot-check (`tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`) that regression-pins the Phase 7 dropdown UX fix.

The deferral that lands at full-spec close is: **is the synthetic Playwright spec sufficient as the closure gate, or does live verification need to run as a final independent pass?**

Before issuing the Decision 1 verdict, resolve the deferred live verification by choosing one of:

- **(a) Run the live agent-browser verification now** — open `agent-browser`, navigate to the premium docker site config-editor or page-edit screen, open a post-object / user / link relational-field dropdown without typing, confirm the loading state + result list appear. Record the outcome inline in the Decision 1 rationale, e.g., "Decision 1 APPROVE — live verification on the premium docker site confirmed dropdown UX fix at HEAD: post-object dropdown opens with loading spinner and result list without typing; user and link dropdowns behave identically." Use the credentials and URLs in `.context/praxis/config/commands.json` under `wordpress.premium`.

- **(b) Confirm synthetic Playwright is sufficient as the closure gate** — explicitly waive live verification with a one-line rationale, e.g., "Decision 1 APPROVE — synthetic Playwright spec ftc-9-1 (`tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`) is the closure-time pin for the dropdown UX fix; live verification waived as the regression net is byte-equivalent at the hook level (Pass 2 of the verification can re-run `npx playwright test --project=premium-e2e tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` to ground the waiver). The agent-browser closures at ftc-5-1, ftc-6-1, ftc-7-1, and ftc-7.5-1 time stand as the live-verification trace."

- **(c) BLOCK on live verification** — withhold APPROVE until live verification runs. The orchestrator would re-dispatch the human-decision step after the operator confirms live posts behave as expected.

The deferral becomes a permanent gap in the audit trail if neither resolution path is taken. Do NOT silently APPROVE a closure-phase review with an unresolved live-verification deferral. Reference: lesson `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4). The canonical instance that drove this sidebar's existence is `inactive-fields-and-migrations` full-spec review's L1 (ifm-review-full) where the Phase 7.5 review's Appendix C deferred live verification to the human-decision step; the closure did not run the live pass and the deferral propagated unresolved.

---

## After All Three Decisions Plus the Sidebar

Once you have responded to all three decision points and resolved the Closure-Phase Sidebar, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates
- **Closure-Phase Sidebar (a) live verification run** → outcome captured inline in Decision 1 rationale; affects whether Decision 1 is APPROVE or REQUEST_CHANGES depending on the live result
- **Closure-Phase Sidebar (b) waiver** → recorded in the human-decision handoff so the audit trail shows the deliberate choice
- **Closure-Phase Sidebar (c) BLOCK** → Decision 1 becomes BLOCK until live verification runs

All three decisions plus the sidebar feed into a single review-fix step (if any review-fix is needed). "Fix all" in any decision means every item in that category, regardless of severity or scope, unless the human explicitly scopes which severities to address.

Once the orchestrator has the human-decision handoff with all four resolutions, it routes to either `review-fix` (if Decision 1 is REQUEST_CHANGES or any decision has Approve/Modify entries) or directly to `documentation` (if Decision 1 is APPROVE and no other Approves/Modifies exist).
