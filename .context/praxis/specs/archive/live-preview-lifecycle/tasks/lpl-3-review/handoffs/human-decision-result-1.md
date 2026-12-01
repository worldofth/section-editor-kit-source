# Human Decision Result — lpl-3-review: Phase 3, Client rewrite + lifecycle

Recorded by the orchestrator in the main conversation thread, 2026-07-17.
Review report presented: `.context/praxis/specs/live-preview-lifecycle/reviews/phase-3-review.md`
(review-result-1.md, iteration 1, reviewer recommendation APPROVE).

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES — "fix all"** (human's words: "code: fix all")

Per the `review-fix-all-scope` convention, "fix all" means every severity including Low. In-scope
findings for review-fix:

- **M1** — Track the `__global_wrapper__` section-add editor-unmount crash (a8 deliverable §6) as
  an explicit follow-up so it survives spec closure: backlog/task row and/or spec closure
  disposition note per `spec-trajectory-decisions-in-spec-durable-records`.
- **M2** — `GlobalSectionField` "Refresh" control is a silent no-op after id-keyed dirty-tracking;
  its inline comment (GlobalSectionField.tsx:85-93) is stale. Fix per review guidance (remove the
  dead affordance + stale comment, or give it a dirtying mechanism the content-equality gate does
  not swallow).
- **L1** — `sectionValuesEqual` JSON.stringify fallback key-order sensitivity (document/harden per
  review note).
- **L2** — `reorderSections` full re-append on order change (minimal-move tidy-up only if it does
  not add disproportionate complexity — review deemed current form acceptable).
- **L3** — init fires on effectively-empty wrapper for element-less fragments (boundary note /
  tolerance guidance for Phase 4's reference `sekInit`).

A8 scope decision: not applicable — Outcome B, Review Trigger did not fire.

## Decision 2: Lessons

Human's words: "lessons approve" — both recommendations approved.

- L-rec-1: **Approve** — new lesson (weight 2, category react): content-equality dirty-tracking
  silently neuters force-refresh affordances.
- L-rec-2: **Approve** — weight bump `three-outcome-diagnostic-framework` 4 → 5.

## Decision 3: Template Catalogue

Human's words: "templates approve" — all three recommendations approved.

- T-rec-1: **Approve** — `commands.json` docker section: wp-cli TLS incompatibility note + DB-query
  fallback (`wp eval` against `$wpdb` / mysql-container direct query).
- T-rec-2: **Approve** — codify dnd-kit sortable drag pattern (manual mouse sequence targeting the
  `.cursor-grab` grip) in the agent-browser skill guidance / evaluator browser-procedure template.
- T-rec-3: **Approve** — amendment-authoring guidance: name likely read-only dependency files and
  flag existing-test reconstruction when a surface amendment adds a new editable file.

## Routing

Decision 1 REQUEST_CHANGES + approved Decision 2/3 items → review-fix runs, carrying both the code
remediation (fix-all scope) and the lesson-index + template-catalogue edits.
