# Human Decision — Phase 8 review

This step pauses the pipeline for human review of the Phase 8 review report. It ADAPTS
`.context/praxis/templates/review/human-decision.md` — the three sequential decision gates (Code Findings,
Lessons, Template Catalogue) are intact and unchanged in structure. The orchestrator presents all three and
records the human's verdict before routing.

## Phase 8 note — the deployments are standing and spot-checkable

Unlike every prior phase, Phase 8 left two live deployments RUNNING: the no-build classic kit on
`https://free.sek.dev.tom-hopkins.com` and the built Sage kit on `https://sek.dev.tom-hopkins.com`. Before
issuing the Decision 1 verdict, you MAY open either URL and eyeball the standing showcase directly (the
review's Appendix C already records the agent-browser evidence — this is an optional human corroboration, not
a required gate). If you do, note the outcome inline in your Decision 1 rationale.

---

## Decision 1: Code Findings
[The orchestrator lists the review report's findings grouped by severity — Critical / High / Medium / Low —
here.] Respond `APPROVE`, `REQUEST_CHANGES` (optionally scoping which findings), or `BLOCK`. "Fix all" means
every severity including Low. For Phase 8, likely finding shapes are rename residue (a stale theme-slug
token, a missed text-domain arg, a wrongly-renamed demo-company confounder), a live-deployment gap (a site
not left running, an unstyled premium render from a wrong-theme build, an unseeded/partially-seeded page, a
residual `@@` token), or a git-history break.

## Decision 2: Lessons
[The orchestrator lists the review report's Section 2 lesson recommendations here, or "None".] For each,
respond Approve / Modify / Skip. If none: `No lesson recommendations — proceeding.`

## Decision 3: Template Catalogue
[The orchestrator lists the review report's Section 3 template-catalogue recommendations here, or "None".]
For each, respond Approve / Modify / Skip. A likely Phase 8 candidate is a `generator/provisioning-runbook.md`
pattern (skt-8-2 + skt-8-3 both departed toward an ops-runbook shape). If none:
`No template recommendations — proceeding.`

---

## After all three decisions
Decision 1 `REQUEST_CHANGES`/`BLOCK` → review-fix runs for code remediation (agent-browser is the gate for
any live-deployment fix, NOT Playwright; the fixture-isolation inversion holds — a fix leaves the sites
running). Decision 2/Decision 3 Approve/Modify entries feed the same review-fix step for lesson-index and
template-catalogue edits. `APPROVE` on all three skips review-fix and proceeds to documentation. Because the
spec is at closure after this phase, any finding you defer should be explicitly carried to the full-spec
review (`skt-review-full`), not silently dropped.
