# Human Decision Prompt — scd-review-full: Full-spec review

This step pauses the pipeline for human review of the full `slash-command-dispatch` spec. The orchestrator presents the full-spec review report across three sequential decision points, then runs the **Closure-Phase Sidebar** to resolve the deferred behavioural smoke-test that carries acceptance criteria AC1–AC4 (Assumption Log rows A1, A4, A5).

The full-spec review report includes two appendices after Section 3:
- **Appendix A — Acceptance Criteria Closure Walk** — walks the spec's eight acceptance criteria and labels each MET / UNMET / DEFERRED-TO-BEHAVIOURAL.
- **Appendix B — Cross-Phase Sweep Residue & Lesson/Template Sync** — independent residue grep across `.frameworks/`, plus lesson-index and template-catalogue sync verification.

Read both appendices before issuing Decision 1; Appendix A names which acceptance criteria are MET and which await behavioural verification, and Appendix B's seven greps are the structural catch for residue or sync drift.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

**Appendix A — Acceptance Criteria Closure (summary):**

The eight acceptance criteria split into two groups:

- **AC5–AC8 (markdown / structural)** — MET at this point. The routing protocol prose is gone, the CLAUDE.md pointer is rewritten, the two `routes.md` opening paragraphs are byte-symmetric, and the bare-form residue greps return zero in-scope hits.
- **AC1–AC4 (behavioural)** — DEFERRED-TO-BEHAVIOURAL. Resolving them requires a fresh Claude Code session. The Closure-Phase Sidebar below routes the resolution.

**Appendix B — Residue & Sync (summary):**

All seven greps must report their expected outcomes:
- The two bare-form sweep greps inside `.frameworks/praxis/` and `.frameworks/discovery/` return zero in-scope hits.
- The routing-protocol-prose grep returns zero hits in the in-scope files (READMEs, routes.md files, CLAUDE.md).
- `total_lessons: 58` and the new lesson detail file are both present.
- The four R-Sec3-* template-catalogue additions from Phase 3 review-fix landed and are wired into `composition-diagram.md` (backtick-aware grep).

Any unexpected hit is a finding and routes to REQUEST_CHANGES.

### Options

**APPROVE** — No code issues need fixing. AC5–AC8 are MET, Appendix B's greps all clean, and the Closure-Phase Sidebar's behavioural resolution has been recorded (run-now, waive-with-rationale, or BLOCK-on-verification — see below). The pipeline advances past review-fix to documentation, which leaves `current_phase` at 999 and updates `next_task` to `scd-final`.

Use when:
- No critical or high-severity findings exist.
- Appendix A's structural criteria (AC5–AC8) are MET.
- Appendix B's seven greps all clean (modulo documented out-of-scope categories).
- The Closure-Phase Sidebar's resolution is recorded explicitly (do not silently approve while AC1–AC4 remain unresolved).

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step.

Use when:
- High-severity findings exist (cross-phase inconsistencies, missing template additions, stale residue).
- Appendix B's greps surface an in-scope hit.
- A phase-review finding marked "address later" fell through the cracks.
- The lesson detail file body content diverges from the spec source's framing.

Note: "Fix all" means every severity level — high, medium, and low.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed`. Human intervention is required.

Use when:
- A wholesale residue escape exists (Appendix B grep returns multiple in-scope hits).
- The Phase 3 review-fix's template-catalogue additions are missing.
- A skill file or lesson detail file is missing entirely.
- Architectural problems undermine the spec's dispatch contract.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale ("APPROVE: AC5–AC8 MET; Appendix B greps clean; Closure-Phase Sidebar resolved via [path (a) / (b) / (c)]").
- `REQUEST_CHANGES` — optionally specifying findings to address.
- `BLOCK` — with a brief explanation.

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges. The spec authored one new lesson (`deterministic-dispatch-vs-dynamic-execution` weight 3, platform) during scd-3-2 — Section 2 should note its presence but not re-recommend authoring it.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

Note: if Section 2 re-recommends authoring `deterministic-dispatch-vs-dynamic-execution`, that is a documentation error in the review report (the lesson already exists at `total_lessons=58`). Skip the recommendation and note the report error.

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations. Phase 3's review-fix already promoted four catalogue additions (R-Sec3-1 through R-Sec3-4) — Section 3 should verify those landed cleanly. Additional recommendations are possible (cross-phase observations the per-phase reviews could not have surfaced), but unlikely given the recent Phase 3 review-fix work.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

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

Once the human has responded to all three decision points AND the Closure-Phase Sidebar below has been resolved, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step.
- **Decision 1 APPROVE** → skips review-fix; advances to documentation.
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits.
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates.

The documentation step runs regardless of the human-decision path; it is the single writer of this task's status to `tasks/index.yaml` and the progress session to `progress/index.yaml`. On APPROVE, documentation leaves `current_phase` at 999 (`scd-final` is in the same phase) and sets `next_task` to `scd-final`. The documentation step's Step 4a (Assumption Log Audit) advances A1, A4, A5 from Pending to their final state based on the Closure-Phase Sidebar's recorded resolution.

---

## Closure-Phase Sidebar: Behavioural-Smoke-Test Verification

This is the slash-command-dispatch spec's closure-phase analogue of the Closure-Phase Sidebar codified in `templates/review/human-decision.md` for live-regression closure. The spec's defining acceptance gate is the deferred behavioural smoke-test from a fresh Claude Code session — five named invocations that exercise the dispatch contract end-to-end. The smoke-test was deferred at Phase 1's review (the design-level evidence was clean; behavioural verification requires a fresh session) and the deferral has propagated to this full-spec review.

The smoke-test invocations and the assumptions / acceptance criteria they validate:

| # | Invocation | Validates | Expected Outcome |
|---|-----------|-----------|------------------|
| 1 | `/praxis create-spec` | A1, AC1 | The create-spec route's Phase 1 dialogue starts without inference-layer interference. |
| 2 | `/discovery discovery wp-component-editor` | A1, AC2 | The discovery orchestrator runs against that subject without routing through praxis. |
| 3 | `/praxis` (no args) | A5, AC3 | The empty-arg fallback presents the praxis route catalogue and asks which route to invoke. |
| 4 | `/discovery` (no args) | A5, AC3 | The empty-arg fallback presents the discovery route catalogue and asks which route to invoke. |
| 5 | `/praxis fubar` | A5, AC4 | The unknown-route fallback fails fast with the praxis route catalogue and reports `fubar` does not exist. |

A6 (`/discovery fubar` — symmetric unknown-route check for discovery) is a sixth optional invocation. The spec's Acceptance Criteria explicitly names both `/praxis fubar` AND `/discovery fubar` as fail-fast targets (AC4 covers both); running both is the byte-symmetric closure of the contract.

A4 (no protocol dependencies beyond the three load-bearing cross-references) is implicitly validated by invocations #1 and #2 succeeding cleanly after Phase 2's deletion. A regression in either invocation post-deletion would surface A4 as Invalidated.

### Before issuing Decision 1, resolve the sidebar by choosing one of:

- **(a) Run the smoke-test now** — open a fresh Claude Code session in this project (or restart the current session), run each invocation in turn, and record the outcomes inline in the Decision 1 rationale (e.g., "Decision 1 APPROVE — smoke-test passed: `/praxis create-spec` started Phase 1 dialogue cleanly with no inference interference; `/discovery discovery wp-component-editor` dispatched to discovery's orchestrator on the wp-component-editor subject without routing through praxis; `/praxis` listed 16 routes and asked which to invoke; `/discovery` listed the discovery routes and asked which to invoke; `/praxis fubar` printed the route catalogue and reported `fubar` does not exist; `/discovery fubar` did the same.").

- **(b) Waive with explicit rationale** — record a one-line waiver explaining why the design-level evidence is sufficient for closure (e.g., "Decision 1 APPROVE — smoke-test waived: all three anti-inference directives are present verbatim in both skill files; the two skill files are byte-symmetric except for the documented substitution tokens; routes.md opening paragraphs and CLAUDE.md line 7 carry no residue; the design-level evidence pin is sufficient for closure given the markdown-only deliverable shape with no runtime semantics that fresh-session behaviour could reveal differently."). The waiver is allowed but recorded — future readers can audit the choice.

- **(c) BLOCK on smoke-test** — withhold APPROVE until the smoke-test runs (request the human-decision step be re-dispatched after a fresh session validates the invocations). The block is appropriate if the behavioural evidence is the load-bearing closure gate and design-level evidence alone is insufficient.

The deferral becomes a permanent gap in the audit trail if neither resolution path is taken. Do not silently approve the full-spec review with AC1–AC4 unresolved. The sidebar's resolution feeds directly into the documentation step's Step 4a (Assumption Log Audit) — A1, A4, A5 advance Pending → Confirmed on path (a) with documented invocation outcomes; advance Pending → Refined on path (b) with the waiver rationale; remain Pending on path (c) until the smoke-test completes.

Reference: spec.md § Acceptance Criteria (AC1–AC4); spec.md § Assumption Validation Log (A1, A4, A5); spec.md § Testing Strategy (behavioural-rather-than-test-suite-based framing). The sidebar pattern is codified in `templates/review/human-decision.md` for live-regression closure; this sidebar is the dispatch-skill-shaped variant — same three-path framing, different acceptance gate.
