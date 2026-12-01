# Audit Synthesis Review Decision

This step pauses the audit pipeline for human review of the synthesis outputs. The orchestrator runs in the main conversation thread and presents the synthesis files for review. This template is read by the orchestrator at the `synthesis-review` step, after Phases 5 and 6 (vertical and horizontal synthesis) complete and before Phase 8 (overview generation).

The gate is default-on for v1. The orchestrator records the decision at `audit/{date}-{n}/gates/synthesis-review.md`.

---

## Decision 1: Synthesis Review

Phase 5 (vertical synthesis) and Phase 6 (horizontal synthesis) have completed. Review the synthesis outputs, then respond with one of the three options.

**Present the synthesis outputs here:**

Vertical syntheses (one per area) — `audit/{date}-{n}/syntheses/vertical/*.md`:
- [area-name] — [one-line summary of synthesis verdict]

Horizontal syntheses (one per cross-cutting category) — `audit/{date}-{n}/syntheses/horizontal/*.md`:
- [category-id] — [one-line summary of cross-area pattern found, or "No cross-area pattern — low signal"]

### Options

**PROCEED** — Advance to Phase 8 (overview generation). The overview agent reads the synthesis outputs as-is and produces the final `overview.md`.

Use when:
- The synthesis outputs look coherent and cover the expected findings surface
- No synthesis is obviously thin (e.g., an area with many finder findings whose synthesis is unexpectedly sparse)
- You are comfortable the overview agent will have enough signal to produce an actionable overview

**REQUEST_REVISION** — Re-dispatch one or more synthesis agents with a scoped revision note before advancing to the overview.

Use when:
- A synthesis is thin relative to the finder/verifier output it should have absorbed
- A synthesis contains factual errors (e.g., attributes findings to the wrong area or category)
- A cross-cutting horizontal synthesis missed an obvious pattern visible across the vertical syntheses
- The synthesis-layer signal is insufficient to support a meaningful APPROVE / REQUEST_CHANGES / BLOCK decision in the overview

To request revision: respond with `REQUEST_REVISION` and specify which synthesis files to revise and what to address. The orchestrator re-dispatches only the named synthesis agents; other syntheses are not re-run. Example:
- `REQUEST_REVISION: re-run vertical synthesis for react-editor — the synthesis is two paragraphs for an area with 23 verified findings; expected more elevation`
- `REQUEST_REVISION: re-run horizontal synthesis for lessons-compliance — the current version lists per-area observations rather than cross-area pattern observations; that belongs in vertical syntheses`

**CANCEL** — Abort the audit. The overview is not generated.

Use when:
- The synthesis outputs reveal the audit ran against an unsuitable scope or baseline
- The synthesis quality is too low to produce a meaningful overview even with revision
- You decide the audit findings do not warrant the overview generation cost

### Response Format (Decision 1)

Reply with one of:
- `PROCEED`
- `REQUEST_REVISION — [specify which synthesis files to revise and what to address]`
- `CANCEL — [brief rationale]`

---

## After the Decision

**PROCEED** → the orchestrator dispatches the `overview` step (Phase 8). The overview agent reads `audit/{date}-{n}/syntheses/vertical/*.md` and `audit/{date}-{n}/syntheses/horizontal/*.md` and writes `audit/{date}-{n}/overview.md`.

**REQUEST_REVISION** → the orchestrator re-dispatches the named synthesis agents with the human's revision note appended to the prompt context. After the revised syntheses complete, the gate does not fire again — the orchestrator advances directly to Phase 8 with the updated outputs.

**CANCEL** → the orchestrator records the cancellation at `audit/{date}-{n}/gates/synthesis-review.md`, sets `status: aborted` in the manifest, and stops. No overview is generated.
