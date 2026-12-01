# Human Decision — ifm-review-full

This step pauses the pipeline for human review of the full-spec review of `inactive-fields-and-migrations`. The orchestrator (this main conversation thread, not a subagent) reads this script and walks the human through three sequential decision gates. Complete all three before routing.

The review subagent produced a report covering eight implementation phases (1, 2, 3, 4, 5, 6, 7, 7.5) plus the appendix `Inactive-Fields-and-Migrations-Specific Analyses` with eight phase-specific dimensions (D1–D8). The report is at:

- `.context/praxis/specs/inactive-fields-and-migrations/reviews/full-spec-review.md` (canonical)
- `tasks/ifm-review-full/handoffs/review-result-1.md` (per-task handoff)

Both paths contain the same content; either is acceptable as the read target.

Before presenting Decision 1, surface the eight appendix verdicts inline so the human reads them alongside the severity-bucketed code findings. Each dimension's verdict typically routes findings into Section 1 (Code), Section 2 (Lessons), or Section 3 (Templates) by severity — present the appendix as context, not as a separate decision.

---

## Appendix Verdicts (Context for Decision 1)

Quote each appendix dimension's verdict verbatim from the review report. The dimensions are:

- **D1 — Acceptance Criteria coverage**: coverage table verdict per AC1–AC12. Likely outcomes: most Met; A5-anchored AC may be Partially Met or Refined.
- **D2 — Assumption Validation Log final-status sweep**: per-row status proposal for A1–A7. Pending or non-final rows need closure.
- **D3 — Recursive-descent contract verification (LOAD-BEARING)**: TS callsite + PHP callsite + cross-source walker symmetry. Critical if either side hardcodes path enumeration.
- **D4 — Cross-source TS/PHP parity verification**: parity-cases.json fixture coverage + comparator strictness + fixture duplication audit.
- **D5 — Phase 7.5 sub-phase cascade audit**: cascade captured in tasks/index.yaml + spec.md + project-plan.md + all MT findings landed + lesson cascade complete.
- **D6 — Deviation budget reconciliation**: 24 deviations at 2.5× expected rate — healthy discovery-first or systematic under-scoping?
- **D7 — Free/premium boundary verification (AC-12)**: build:free bundle audit + cross-plugin namespace direction.
- **D8 — Live regression fixture verification**: agent-browser against posts 222/224 if docker reachable, OR Playwright spec ifm-7.5-e2e-1 outcome.

Each appendix dimension's findings flow into the spine; the appendix is the analysis space, the spine is the routing destination. When presenting findings under Decision 1 below, group by severity (Critical / High / Medium / Low), citing the dimension(s) that surfaced each finding.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Present them below, then the human responds.

**Findings from the review report:**

- **Critical (C)** — [list critical findings with finding IDs and short descriptions, or "None"]
- **High (H)** — [list high-severity findings, or "None"]
- **Medium (M)** — [list medium-severity findings, or "None"]
- **Low (L)** — [list low-severity findings, or "None"]

For each finding, note which appendix dimension surfaced it (e.g., "C1 [from D3]: TS callsite at src/main.tsx:184 hardcodes 'page_tabs' enumeration"). This makes the architectural anchor finding (D3) immediately legible without flipping back to the appendix.

### Options for Decision 1

**APPROVE** — No code issues need fixing. The pipeline proceeds past the review-fix step for code; the documentation step closes the task as passed and the orchestrator dispatches ifm-final.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work (captured in follow-up.md by review-fix if Decision 2/3 paths require it)
- Overall quality meets your standards
- The architectural anchor (D3 recursive-descent contract) is verified sound on both TS and PHP sides
- AC-12 free-bundle audit is clean

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed before closure (e.g., A6 spec row not closed for PHP side; cross-source walker symmetry not obviously sound)
- Pattern inconsistencies need correction before they propagate into the successor spec
- Spec amendments are needed (e.g., A5 Refined row update; Phase 7.5 added to Implementation Phases table)

Note: "Fix all" means every severity level — High, Medium, AND Low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked `status: failed`. Human intervention is required before the pipeline can continue.

Use when:
- D3's recursive-descent contract verification surfaces hardcoded path enumeration in either callsite (the weight-5 architectural anchor is broken at HEAD)
- D4's parity-cases.json fixture is drifted between TS and PHP test loaders (the cross-source guarantee is broken)
- D7's free-bundle audit shows WCEPro symbols leaking into the free build (AC-12 is broken)
- Mechanical verification gates (`type-check`, `lint`, `test`, `make test`, `build:free`, `build:premium`) are red at HEAD

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix C1, all Highs, and M2 / M3 / M5"); if you intend "all", say "fix all"
- `BLOCK` — with a brief explanation of which architectural / mechanical gate is broken and what must be resolved

If REQUEST_CHANGES with spec amendments (e.g., A5 row update, Phase 7.5 added to spec.md, follow-up.md created), name them in scope: "REQUEST_CHANGES: fix all + apply spec amendments per D2 and D5 + author follow-up.md per D9 deferrals."

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

Present each lesson recommendation from the review report. For each, the human responds with Approve / Modify / Skip.

**Lesson recommendations from the review report:**

- [list each recommendation, e.g., "L1: Promote `live-user-reproductions-belong-to-agent-browser-not-playwright` from weight 3 to weight 4 after two consecutive applications"]
- [or "None — Phase 7.5 review already saturated the lesson capture for this spec"]

### Likely-recommendation anticipation

The reviewer is likely to surface (based on the spec's lesson trajectory):

- **L-Weight-1** — `live-user-reproductions-belong-to-agent-browser-not-playwright` 3 → 4 promotion after two consecutive applications (ifm-7.5-1 carve-out + the closure-phase live verification if D8 was performed).
- **L-Weight-2** — `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` 2 → 3 promotion after two consecutive applications (Phase 7.5's three-callsite refactor + any cross-callsite descent in the closure-phase verification).
- **L-Summary-1** — Refinement to `cross-source-schema-parity` summary capturing the strict-comparator sub-discipline (assertSame for PHPUnit; not assertEquals) from ifm-5-2 deviation #2.
- **L-Summary-2** — Refinement to `playwright-spec-multi-layer-assertion-shape` capturing the closure-phase D1 multi-AC verification shape (12 ACs each cross-referenced to a specific test + multi-layer assertion shape).
- **L-New-Candidate** — possibly "Three-iteration-loop-on-non-implementation-surface-as-carve-out-signal" if the reviewer finds the shared shape across ifm-7-1 / ifm-7-2 / ifm-7.5-1 not already covered by `live-user-reproductions-belong-to-agent-browser-not-playwright`.
- **L-New-Candidate-2** — possibly "Cross-boundary-spec deviation-rate calibration" if the reviewer finds the 2.5× actual-vs-expected rate generalises and warrants a recalibration discipline. Likely deferred (thin evidence base).

### Response Format (Decision 2)

For each lesson recommendation by ID or short description, respond:

```
L1: Approve
L2: Modify — change summary to "..." or change weight to N
L3: Skip
```

Or, if none surfaced and the reviewer wrote "No new lessons recommended — proceeding":

```
No lesson recommendations — proceeding.
```

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

Present each template recommendation from the review report. For each, the human responds with Approve / Modify / Skip.

**Template catalogue recommendations from the review report:**

- [list each recommendation, e.g., "T1: Codify the cross-source-parity-by-fixture pattern as a new generator template at `templates/generator/cross-source-parity.md`"]
- [or "None — proceeding"]

### Likely-recommendation anticipation

The reviewer is likely to surface (based on what the spec demonstrated):

- **T-New-1** — `templates/generator/cross-source-parity.md` codifying the Phase 5 pattern: shared fixture file + Vitest fixture-driven assertions + PHPUnit fixture-driven assertions + strict-comparator discipline + fixture-mount-topology check. Used 3+ times in this spec (ifm-5-1, ifm-5-2, ifm-6-1) — meets the codification threshold.
- **T-Modify-1** — Extend `templates/generator/general.md` (or codify a new `templates/generator/recursive-descent-walker.md`) with the section-callsites-must-mirror-reconciliations-recursive-descent pattern: discriminator-walk over the config tree, no hardcoded path enumeration, shared helper at N≥3 callsites. Used in this spec (Phase 7.5 TS + PHP refactor); likely candidate for codification.
- **T-Modify-2** — Extend `templates/review/full-spec-review.md` or `templates/review/phase-review.md` with the deviation-budget reconciliation appendix shape. Phase 7.5 review's Appendix D and this full-spec review's D6 share the structure; codification reduces future review-prompt authoring time.
- **T-Modify-3** — Extend `templates/documentation/standard.md` Step 3a (Assumption Validation Log audit) with the closure-phase full-spec final-status sweep discipline — the D2 walk here is a specific application of the audit that warrants explicit naming in the template.
- **T-New-2-Candidate** — `templates/generator/wp-rest-endpoint-php.md` codifying the ifm-6-1 pattern (preview / apply / apply-all with auth + nonce + ConfigLoader constructor-injection). Possibly already covered by ifm-6-review's template recommendations applied; check before recommending again.

### Response Format (Decision 3)

For each template recommendation, respond:

```
T1: Approve
T2: Modify — scope to X only / change template path to Y
T3: Skip
```

Or, if none surfaced:

```
No template recommendations — proceeding.
```

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes:

- **Decision 1 APPROVE** → review-fix step is SKIPPED; documentation step runs and closes ifm-review-full as passed; next_task advances to ifm-final.
- **Decision 1 REQUEST_CHANGES** → review-fix step runs with the approved scope from Decisions 1 + 2 + 3 combined; documentation step runs after; closure pending review-fix outcome.
- **Decision 1 BLOCK** → review-fix step is SKIPPED; documentation step runs with `task_status_intent: failed`; ifm-review-full marked failed; orchestrator surfaces the blocking finding to the human and halts; ifm-final does not dispatch.
- **Decision 2 Approve/Modify entries** → review-fix applies lesson index edits (always inline regardless of Decision 1 path; lesson edits do not wait for code).
- **Decision 3 Approve/Modify entries** → review-fix applies template catalogue updates (always inline regardless of Decision 1 path; template edits do not wait for code).

All three decisions feed into a single review-fix step when REQUEST_CHANGES is chosen. "Fix all" in any decision means every item in that category, regardless of severity or scope.

For closure-phase-specific outcomes:

- If Decision 1 REQUEST_CHANGES includes spec.md amendments (D2 row updates, D5 Implementation Phases table update), review-fix authors the amendments and the documentation step's Step 3a Assumption Validation Log audit will catch any rows still not closed at closure.
- If Decision 1 REQUEST_CHANGES or APPROVE includes follow-up.md authoring (D9-style deferred work), review-fix writes `.context/praxis/specs/inactive-fields-and-migrations/follow-up.md` capturing each deferred item; ifm-final's generator reads it but does NOT reference deferrals in the completed.yaml summary (deferrals belong to the successor spec, not this spec's closure record).
