# Documentation Prompt — bcf-6-review: Phase 6 review

You are the documentation step in the bcf-6-review pipeline. The review step produced a report, the human-decision step recorded scoping decisions, and (if Decision 1 was `REQUEST_CHANGES`) the review-fix step applied remediation. Your job is to record the review session, update the task index to close Phase 6, advance `current_phase`, set `next_task`, craft a commit message, and write a process reflection.

You adapt `.context/praxis/templates/documentation/review.md`. The deliverable is the closure record for Phase 6 — the synthesis + ad-hoc routes. **Phase 6 closes the brand framework's route surface: ALL 8 routes are now shipped.** This is a major structural milestone — the framework is structurally complete at the route level. Phase 7 runs main-thread conversational behavioural validation; Phase 999 closes the spec.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add` / `git commit` / `git push` / `git reset`. The orchestrator owns commits. Craft the message string and return it via `commit_message`.

Read-only git commands allowed: `git status`, `git diff`, `git log`, `git show`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-6-review`
- `task_title`: "Phase 6 review — synthesis + ad-hoc routes"
- `task_complexity`: `1hr`
- `review_handoff`: path to the review step's handoff
- `human_decision_handoff`: path to the human-decision step's handoff
- `review_fix_handoff`: path to the review-fix step's handoff (may be absent if Decision 1 was APPROVE)
- `task_status_intent`: orchestrator's intended status for `bcf-6-review` (passed | failed)
- `last_session`: current last session number
- `review_type`: `phase-review`
- `phase_number`: `6`
- `lessons_applied`: any lessons review-fix applied

## How to Work

### Step 1 — Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). You need:

- **From the review handoff**: overall verdict; finding counts by severity; lesson and template catalogue recommendations; the Phase 6-Specific Analyses appendices' outcomes (Per-SKILL Structural Conformance; Cross-Source Schema Parity across two surfaces; User-Initiated-Only Discipline Verification; Acceptance Criteria Closure + AVL Advance Candidates).
- **From the human-decision handoff**: which findings the human approved; verdicts on Decisions 2 and 3.
- **From the review-fix handoff (if present)**: which findings were actually applied; deviations; the no-applicable-validations note for markdown-only work; any follow-on tasks suggested.

Capture concrete decisions and outcomes; do not paraphrase lossily.

### Step 2 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md` (zero-padded).

Use `.context/praxis/templates/session.md` as structural starting point. Populate with review-specific content:

- **Summary**: One or two sentences capturing the outcome — the review verdict, whether remediation was applied, whether Phase 6 is now clean, and **the headline route-surface closure (8 of 8 brand routes shipped — major structural milestone)**.
- **Review findings**: Findings organised by severity. For each, state whether fixed, deferred, or skipped.
- **Human decisions**: What the human approved/modified/skipped for Decision 1 / Decision 2 / Decision 3.
- **Remediation applied**: What the review-fix step changed, grouped by SKILL deliverable (bcf-6-1 / bcf-6-2 / bcf-6-3). Cite file paths and line ranges.
- **Cross-source parity outcome across two surfaces (load-bearing)**: Phase 6's load-bearing audit was cross-source schema parity across two independent surfaces — bcf-6-1 Bundle Schema ↔ spec.md Data Models / Bundle outputs (the seventh brand-spec application — bundle schema parity); bcf-6-3 Element 1 ↔ bcf-5-2 runner Element 3 (the eighth brand-spec application — producer-consumer contract). Across eight brand-spec applications now demonstrated, the `cross-source-schema-parity` lesson holds across at least five distinct shape axes: init-template parity (bcf-1-3), question-corpus parity (bcf-2-2/3-2/4-2), runner session-artefact schema (bcf-5-2), retrospective bi-directional pinning (bcf-5-3), bundle schema parity (bcf-6-1), and producer-consumer contract (bcf-6-3). Capture whether both Phase 6 parity surfaces held cleanly or which (if any) needed remediation.
- **Route-surface closure narrative (headline)**: Phase 6 closes the brand framework's route surface. After Phase 6, ALL 8 brand routes are shipped:
  - `init` (Phase 1) — scaffolds the brand context tree
  - `brand` (Phase 5) — state-aware orchestrator
  - `brand-framework` (Phase 5) — shared per-framework runner
  - `category-retrospective` (Phase 5) — per-category aggregation
  - `review-questions` (Phase 5) — deliberate corpus work
  - `synthesise-system` (Phase 6) — multi-file bundle synthesis
  - `check` (Phase 6) — lightweight idea-vs-brand alignment test
  - `foundation-impact` (Phase 6) — on-demand discovery-change analysis
  The framework is structurally complete at the route level. Phase 7 runs main-thread conversational behavioural validation across all three scenarios (fresh subject + populated subject + synthesis output). Phase 999 closes the spec with full-spec review + final closure.
- **User-initiated-only discipline outcome for ad-hoc routes**: bcf-6-2 (check) and bcf-6-3 (foundation-impact) both mirror the brand orchestrator's Element 1 anti-clause (user-initiated only; not in lazy-walk priority); both have zero "Wait for user to explicitly approve moving forward" gate sentences; both honour the two-branch Pre-init Refusal precedent. Capture the outcome.
- **Per-SKILL structural conformance outcome**: bcf-6-1's Five-Element Contract (including Element 5 Transform-Not-Author) + nine-file bundle enumeration + three-phase gated synthesis flow; bcf-6-2's Three-Element Contract + no-phase-gates discipline + three-outcome shape with Misaligned-routes-back-to-brand-framework; bcf-6-3's Four-Element Contract + light three-phase analysis flow + three-verdict shape with concrete-delta-naming.
- **AC advances**: AC2 (slash-command dispatch) 5/8 → **8/8** (all eight routes shipped); AC3 similar; AC6 (synthesise-system bundle completeness) → MET; AC7 (check three-outcome shape) → MET; AC8 (foundation-impact three-verdict shape) → MET; AC11 (lazy context loading) → maintained MET. AC10, AC12, AC13 remain Phase 7 / Phase 999 surfaces.
- **Deferrals**: any findings deferred to future phases or follow-on tasks.
- **Follow-on tasks suggested**: any follow-on work review-fix flagged but did not execute.
- **Lessons applied**: any lessons the review-fix step cited as influencing its approach.
- **Validation**: Phase 6's markdown-only deliverables → type-check / lint / test / build recorded as "N/A — markdown-only deliverables".
- **Assumption Log audit**: walk the spec's Assumption Validation Log. For rows A6 / A7 / A9 (the three structural-realisation candidates Phase 6 supports), confirm disposition. If review-fix touched the spec's AVL table directly (e.g., advancing A6 from "Pending" to "Pending (structurally realised)"), reflect here. The load-bearing Confirmed verdicts remain Phase 7 (behavioural validation); Phase 6 provides the structural-realisation supporting evidence.

Write the session as clear flowing prose. Use markdown lists for genuinely enumerable surfaces (findings table; human-decision verdicts; per-SKILL extension outcomes; cross-source parity outcomes per surface; the 8-route surface enumeration).

### Step 3 — Update the Progress Index

Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session`.
3. Append entry with `task_id: bcf-6-review`, `task_title: "Phase 6 review — synthesis + ad-hoc routes"`, `status` matching `task_status_intent.status`, `type: review` (clean APPROVE) or `type: review-fix` (REQUEST_CHANGES path with remediation), the `file:` pointer, and `lessons_applied:` matching what review-fix cited (or `[]`).

Write `.md` first, then edit index.

### Step 4 — Update Task Status and Index Fields

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Update the `bcf-6-review` entry:

1. `status`: passed | failed per `task_status_intent`.
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: brief description if failed; clear if passed.

Update top-level fields:

4. `current_phase`: confirm `6`; update if lower.
5. `next_task`: recompute. With `bcf-6-review` passed (all Phase 6 work clean), Phase 6 is closed. The next task is `bcf-7-1` (Phase 7's first task — three-scenario main-thread behavioural validation; dependency on bcf-6-review).

Note phase completion: Phase 6 implementation work + review are complete; Phase 7 (behavioural validation) is now the active phase. The brand framework's route surface is structurally complete (8 of 8 routes shipped); Phase 7 confirms the routes behave correctly under live invocation.

### Step 4a — Assumption Validation Log Audit

Read the spec at `.context/praxis/specs/brand-creation-framework/spec.md`. Walk the AVL as a mechanical checklist. For `bcf-6-review`:

- **A6** (foundation-impact's "scoped to cited sections" granularity is cleanly implementable) — **load-bearing advance candidate**. bcf-6-3 Element 1 specifies the cited-section comparison logic with git-history retrieval + classification rubric + cross-source schema parity with bcf-5-2 runner. **Advance A6 from "Pending" to "Pending (structurally realised)"**: update `Current Status` to "Pending (structurally realised at Phase 6)". Set `Validated When` to `Phase 6 (bcf-6-3 + bcf-6-review Appendix B)`. Set `Validation Method` to `Structural verification: bcf-6-3 Element 1 specifies provenance-citations array consumption with byte-for-byte schema parity against bcf-5-2 Element 3; git-history retrieval method named concretely (git log --format='%H %ai' + git show {hash}:); three-classification rubric (Unchanged / Cosmetically edited / Substantively changed) with fallback handling for git-unavailable cases. Three-verdict per-artefact shape realised in Element 2 with concrete-delta-naming discipline. Confirmed verdict deferred to Phase 7 Scenario 2 behavioural validation.`. Set `Outcome` to one sentence naming the structural realisation.

- **A7** (check route as single-shot conversational with optional note artefact is the right shape) — advance. bcf-6-2's Conversational Evaluation Flow is prose-structured (no phase gates) + Element 3 declares optional artefact + commit-when-produced. **Advance A7 from "Pending" to "Pending (structurally realised)"** with similar treatment to A6.

- **A9** (markdown sources + HTML synthesis bundle dual-format pattern serves both human and AI consumption) — advance. bcf-6-1 Element 1 enumerates nine bundle files spanning human-rich HTML (index.html) + AI-consumable markdown (index.md) + structured-data formats (tokens.json DTCG v1; voice.yaml schema; rules.json Zeroheight pattern) + per-content-type prompts + AI-crawler index (llms.txt + llms-full.txt). **Advance A9 from "Pending" to "Pending (structurally realised)"**.

Rows A1-A5, A8, A10 may have been advanced in earlier review tasks. Note as considered-and-not-updated unless this review surfaces new evidence.

Run `git diff -- .context/praxis/specs/brand-creation-framework/spec.md` after the checklist. If you advanced A6 / A7 / A9 statuses, the diff shows those edits.

### Step 5 — Record Deviations (if any)

If the review-fix step recorded any budget-counted deviations against bcf-6-review (typically deviations that emerged during remediation), increment `meta.deviation_tracking.current_count` and append bcf-6-review to `tasks_with_deviations`. Walk the review-fix handoff's deviation table per the canonical mechanical-verification pattern.

### Step 6 — Diagrams

The task's `diagrams` array is empty. Skip diagram evaluation.

### Step 7 — Commit Message

Craft a commit message using the format `[bcf-6-review]: type - summary`. The task closure is `chore` because the review-task itself ships closure record + AVL audit + commit-message authoring, not new production capability.

```
[bcf-6-review]: chore - Mark Phase 6 review passed (all 8 routes shipped)

Close Phase 6 review: brand framework route surface complete — all 8
routes shipped (init + brand + brand-framework + category-retrospective
+ review-questions + synthesise-system + check + foundation-impact).

Two load-bearing audits held:
- Cross-source schema parity across two surfaces — bcf-6-1 Bundle
  Schema (voice.yaml + rules.json + tokens.json) ↔ spec.md Data Models
  byte-for-byte (seventh brand-spec application); bcf-6-3 Element 1
  ↔ bcf-5-2 runner Element 3 provenance-citations producer-consumer
  contract byte-for-byte (eighth brand-spec application). The lesson
  now spans at least five distinct shape axes: init-template parity,
  question-corpus parity, runner session-artefact schema, retrospective
  bi-directional pinning, bundle schema parity, producer-consumer
  contract.
- User-initiated-only discipline verification for ad-hoc routes —
  bcf-6-2 + bcf-6-3 mirror orchestrator's Element 1 anti-clause; both
  routes carry zero phase-gate sentences (lightweight no-phase-gates
  discipline preserved); both honour two-branch Pre-init Refusal
  precedent.

AC2 / AC3 advance to 8/8 routes (route surface closed). AC6 / AC7 /
AC8 MET via bcf-6-1 / bcf-6-2 / bcf-6-3 contracts. AVL A6 / A7 / A9
flagged as structurally realised (Confirmed verdicts deferred to
Phase 7 behavioural validation). bcf-7-1 (three-scenario behavioural
validation) is the next eligible task.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave Co-Authored-By as the literal `{orchestrator will substitute}`. Keep subject line under 72 characters.

If task failed, note the failure reason in the body.

### Step 8 — Process Reflection

Write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-review/handoffs/process-reflection-documentation.md` per `templates/handoff/process-reflection.md`. Focus on tool-call friction during documentation step.

## Output Format

Return per `.context/praxis/templates/handoff/documentation-result.md`. Include session file path, final task status, top-level index fields updated (`current_phase`, `next_task`), commit message, AVL audit narrative (with A6 / A7 / A9 structural-realisation advance notes), deviation table walk outcome, and any orchestrator notes.

`audit_summary` is `null` for this task (review-task documentation; the review report itself is the audit deliverable).
