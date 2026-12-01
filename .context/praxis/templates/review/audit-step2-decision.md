# Audit Step-2 Human Decision

This step pauses the audit pipeline for human review. The orchestrator runs in the main conversation thread and presents the recon plan's output across three sequential decision points. Complete all three before the orchestrator proceeds to Phase 3 (finder wave). This template is read by the orchestrator at the `step2-decision` step.

The orchestrator records the final decision at `audit/{date}-{n}/gates/step2-decision.md`.

---

## Decision 1: Areas

The recon agent has proposed an area split for this audit. Each area names a path, a suggested category set, a cross-cutting flag, and an effort estimate. Review the proposed areas below, then respond with one of the three options.

**Present the recon plan's area list here:**

| Area | Path | Cross-cutting? | Effort | Proposed Categories |
|------|------|----------------|--------|---------------------|
| [area-name] | [path] | yes/no | low/medium/high | [category-id list] |

### Options

**APPROVE** — Accept the recon plan's area split as proposed.

Use when:
- The proposed areas map cleanly to the codebase's logical boundaries
- No areas are obviously missing or over-scoped
- The path coverage looks representative (you are comfortable the audit will reach the important parts)

**MODIFY** — Adjust the area split before proceeding.

Use when:
- An area is too broad and should be split (e.g., `src/` → `src/components/` + `src/lib/`)
- Two proposed areas overlap significantly and should be merged
- An important path is missing from the proposed split
- An area's path is incorrect (wrong directory, includes vendored or generated code)

To modify: respond with `MODIFY` and specify the changes. Examples:
- `MODIFY: split react-editor into react-editor-components (src/components/) and react-editor-lib (src/lib/)`
- `MODIFY: merge php-free and php-premium into php-all (src/php/)`
- `MODIFY: add area infra for docker/ and scripts/`
- `MODIFY: remove area generated — src/generated/ is vendored output, skip it`

**CANCEL** — Abort the audit. No finder wave is dispatched.

Use when:
- The recon plan reveals the codebase scope is unsuitable for this audit run
- The effort estimates make the full audit impractical at this time
- You want to re-scope the audit from scratch with a different argument to the route

### Response Format (Decision 1)

Reply with one of:
- `APPROVE`
- `MODIFY — [specify changes]`
- `CANCEL — [brief rationale]`

---

## Decision 2: Categories per Area

For each area, the recon plan proposed a category set drawn from the audit catalogue's 14 entries. Review the category assignments below, then respond with one of the three options.

**Present the per-area category breakdown here:**

| Area | Categories Assigned |
|------|---------------------|
| [area-name] | [category-id, category-id, ...] |

Categories available in the catalogue:
`comments`, `dead-code`, `premature-abstraction-and-overengineering`, `inconsistent-patterns`, `error-handling-theater`, `subprocess-injection`, `barrel-files`, `boundary-discipline`, `dependency-direction`, `testing-gaps`, `type-safety`, `lessons-compliance`, `diagram-drift`, `naming-conventions`

### Options

**APPROVE** — Accept the recon plan's category assignments for all areas as proposed.

Use when:
- The category sets look appropriate for each area's content
- No obviously missing categories exist for any area
- No obviously inapplicable categories are included

**MODIFY** — Adjust the category assignments for one or more areas.

Use when:
- A category is irrelevant for a specific area (e.g., `subprocess-injection` in a pure-CSS area)
- A missing category is important for a specific area (e.g., `lessons-compliance` should run everywhere)
- You want to add a project-aware category to an area the recon plan excluded it from

To modify: respond with `MODIFY` and specify the changes. Examples:
- `MODIFY: remove subprocess-injection from css-layer area`
- `MODIFY: add lessons-compliance to all areas`
- `MODIFY: remove diagram-drift from react-editor-lib — diagrams cover components only`

**CANCEL** — Abort the audit.

### Response Format (Decision 2)

Reply with one of:
- `APPROVE`
- `MODIFY — [specify changes per area]`
- `CANCEL — [brief rationale]`

---

## Decision 3: Effort Estimates

The recon plan attached an effort estimate per area (`low` / `medium` / `high`). These estimates inform parallelism planning and the human's expectations for overall audit duration. This is the lightest of the three decisions — APPROVE is typical.

**Present the per-area effort estimates here:**

| Area | Effort Estimate | Recon Rationale |
|------|-----------------|-----------------|
| [area-name] | low/medium/high | [recon agent's rationale] |

### Options

**APPROVE** — Accept the recon plan's effort estimates as proposed.

Use when:
- The estimates look plausible given the area's size and category count
- You are comfortable proceeding with the current parallelism plan

**ADJUST** — Revise one or more estimates.

Use when:
- You have local knowledge the recon agent could not see (e.g., a specific area is known to be dense with edge cases)
- You want to split a high-effort area into two dispatches

To adjust: respond with `ADJUST` and specify the revised estimates. Example:
- `ADJUST: upgrade react-editor-components from medium to high — known density of edge cases in CalendarField and SectionsField`

**CANCEL** — Abort the audit.

### Response Format (Decision 3)

Reply with one of:
- `APPROVE`
- `ADJUST — [specify revised estimates]`
- `CANCEL — [brief rationale]`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator:

1. Records the combined decision at `audit/{date}-{n}/gates/step2-decision.md` — the decision file captures the area list, category assignments, and effort estimates as accepted/revised, plus the human's raw responses.
2. Updates `audit/{date}-{n}/manifest.yaml` to reflect the approved scope.
3. Proceeds to Phase 3: dispatches the finder wave — one agent per (area, category) pair from the approved scope.

If any decision is `CANCEL`, the orchestrator records the cancellation in the manifest, sets `status: aborted`, and stops. No finder agents are dispatched.
