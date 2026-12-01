# Canonical Sources: audit-5-2 Phase 7 + Phase 8 Procedures

This file quotes the canonical anchors your Phase 7 + Phase 8 procedures must agree with.

Per the L1a convention: references to `.frameworks/praxis/routes/work-next/SKILL.md` use grep-content anchors, not line ranges. Verify each anchor resolves at runtime.

## audit-pipeline.yaml — `synthesis-review` step block (Phase 7)

From `.context/praxis/templates/base/audit-pipeline.yaml`:

```yaml
  - step: synthesis-review
    type: human
    optional: false
    prompt: review/audit-synthesis-review-decision.md
    handoff: audit/{date}-{n}/gates/synthesis-review.md
```

The Phase 7 prose must cite `step: synthesis-review`, `type: human` (the distinguishing feature — no subagent dispatch, no `model` field), `review/audit-synthesis-review-decision.md`, and the handoff path `audit/{date}-{n}/gates/synthesis-review.md` verbatim. The absence of a `model` field is itself a signal — this step runs in the orchestrator's main conversation thread.

## audit-pipeline.yaml — `overview` step block (Phase 8)

```yaml
  - step: overview
    optional: false
    model: sonnet
    prompt: generator/audit-overview.md
    context: []
    dynamic:
      handoffs: from:synthesis-review
    handoff: audit/{date}-{n}/overview.md
```

The Phase 8 prose must cite `step: overview`, `model: sonnet`, `generator/audit-overview.md`, and the handoff path verbatim. The `dynamic: handoffs: from:synthesis-review` is the framework's way of saying "the overview subagent is dispatched after the synthesis-review gate completes" — Phase 8 prose paraphrases this as "after Phase 7 approves, the orchestrator dispatches the overview subagent".

## audit-pipeline.yaml — comment block on phases 7/8

> "7 synthesis-review — Human reviews synthesis outputs before overview is generated."
> "8 overview        — Single agent produces overview.md from synthesis outputs only."

Phase 7 is a human gate; Phase 8 is a single-agent dispatch.

## audit-synthesis-review-decision.md — what the gate template prescribes

From `.context/praxis/templates/review/audit-synthesis-review-decision.md`:

> "This step pauses the audit pipeline for human review of the synthesis outputs. The orchestrator runs in the main conversation thread and presents the synthesis files for review."

> "The gate is default-on for v1. The orchestrator records the decision at `audit/{date}-{n}/gates/synthesis-review.md`."

> "**PROCEED** — Advance to Phase 8 (overview generation). The overview agent reads the synthesis outputs as-is and produces the final `overview.md`."

> "**REQUEST_REVISION** — Re-dispatch one or more synthesis agents with a scoped revision note before advancing to the overview."

> "**CANCEL** — Abort the audit. The overview is not generated."

> "**REQUEST_REVISION** → the orchestrator re-dispatches the named synthesis agents with the human's revision note appended to the prompt context. After the revised syntheses complete, the gate does not fire again — the orchestrator advances directly to Phase 8 with the updated outputs."

The Phase 7 prose must cover all three options (PROCEED / REQUEST_REVISION / CANCEL), the decision recording at `gates/synthesis-review.md`, the manifest `gates[]` update with `status: approved | revised | cancelled`, and the post-decision flow (PROCEED → Phase 8; REQUEST_REVISION → re-dispatch + Phase 8; CANCEL → halt).

## audit-overview.md — what the subagent expects

From `.context/praxis/templates/generator/audit-overview.md`:

> "You are dispatched once per audit run after the `synthesis-review` gate approves. Read the vertical and horizontal synthesis outputs produced by Phases 5 and 6, then produce a single overview deliverable at `audit/{date}-{n}/overview.md`."

> "`audit/{date}-{n}/syntheses/vertical/*.md` — every area's vertical synthesis"

> "`audit/{date}-{n}/syntheses/horizontal/*.md` — every cross-cutting category's horizontal synthesis"

> "**NEVER read**: `audit/{date}-{n}/areas/*/handoffs/finder-*.md` — raw finder output; the synthesis layer absorbs it. `audit/{date}-{n}/areas/*/handoffs/verifier-*.md` — raw verifier output; the synthesis layer absorbs it."

> "The synthesis layer is the input contract. The overview operates one map above the raw findings."

The Phase 8 procedure must therefore tell the orchestrator to dispatch the overview subagent with: (a) the working-directory path; (b) the audit-folder path; (c) the list of synthesis paths (vertical + horizontal) — but explicitly note that the orchestrator does NOT read these; the dispatch metadata is sufficient.

## audit-overview.md — three-section spine contract

From `.context/praxis/templates/generator/audit-overview.md`:

> "The deliverable has four sections in this exact order. The section headings must be byte-identical with `templates/review/phase-review.md`'s spine — the downstream consumer (review-fix's section parser at `templates/review/review-fix.md:15`) reads by these headings. Do not paraphrase them. Mirror them byte-for-byte."

> "The four headings in order are: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`."

The Phase 8 SKILL prose must reference this three-section spine and name `templates/review/phase-review.md` as the contract source. The orchestrator does NOT enforce this contract directly (the agent template does); the SKILL prose names it so future readers see why the spine is non-negotiable.

## phase-review.md — three-section spine (the contract source itself)

From `.context/praxis/templates/review/phase-review.md`:

> "The review report has **three equally prominent sections, in this order**, followed by a final decision:
> 1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
> 2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
> 3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)
> These three sections are the spine."

Phase 8 prose references this as the contract source. Cite the file path `templates/review/phase-review.md` without using a line range (L1a convention) — the contract is the prose, not the line numbers.

## work-next/SKILL.md — wave-based parallel dispatch (grep-content anchor)

> Anchor phrase: `spawns one first-level subagent per task via the Task tool`

Locate via:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'spawns one first-level subagent per task via the Task tool' .frameworks/praxis/routes/work-next/SKILL.md
```

Cited in both Phase 7 and Phase 8 prose. Phase 7's revision re-dispatch path uses the wave-based pattern when re-dispatching synthesis agents. Phase 8's single-agent dispatch is a degenerate wave-of-one but the discipline still applies.

## work-next/SKILL.md — paths-not-content discipline (grep-content anchor)

> Anchor phrase: `You do not read handoff artifact content`

Locate via:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'You do not read handoff artifact content' .frameworks/praxis/routes/work-next/SKILL.md
```

Phase 7 prose: the orchestrator collects synthesis paths from the manifest, substitutes them into the gate template's placeholders, presents to the human — but does NOT read the synthesis content. Phase 8 prose: the orchestrator dispatches the overview subagent with synthesis paths but does NOT read synthesis content; verifies overview.md exists but does NOT read overview content.

## spec.md § Architecture Overview Phase 7

> "Phase 7 — Synthesis-review human-decision gate. Default-on for v1. Human reviews vertical and horizontal synthesis outputs and chooses to proceed, request synthesis revision, or cancel."

Phase 7 prose anchors: human-decision gate; default-on for v1; three options (proceed / request revision / cancel).

## spec.md § Architecture Overview Phase 8

> "Phase 8 — Overview. A single agent reads only the synthesis outputs (vertical and horizontal) and produces `audit/{date}-{n}/overview.md` with three sections mirroring `phase-review.md`: Code Findings (top issues elevated, full enumeration deeper), Lesson Recommendations (patterns suggesting new lessons or weight adjustments to the lessons corpus), Template Catalogue Recommendations (patterns suggesting catalogue additions or modifications)."

Phase 8 prose anchors: single-agent dispatch; reads only synthesis outputs; three-section spine mirrors `phase-review.md`.

## spec.md § Requirements

> "The route presents a synthesis-review human-decision gate before the overview is generated. The gate is default-on for v1."

> "The route dispatches an overview agent that reads only the synthesis outputs (vertical and horizontal) and produces `overview.md` with three sections matching `phase-review.md`'s spine."

> "The orchestrator never reads handoff content during dispatch. It verifies handoff existence, extracts metadata from the handoff index, and passes paths forward."

The orchestrator-never-reads-content discipline applies to both Phase 7 (synthesis paths flow into the gate template via substitution, not orchestrator reads) and Phase 8 (synthesis paths flow into the dispatch metadata).

## spec.md § Acceptance Criteria

> "Both human-decision gates (step 2 and synthesis-review) present structured-decision interfaces (not freeform chat); each produces a recorded decision in the manifest."

> "The overview's three sections parse correctly against the existing review-fix template's section parser. Section 1: Code Findings; Section 2: Lesson Recommendations; Section 3: Template Catalogue Recommendations."

> "Vertical synthesis reads area's verified findings; horizontal synthesis reads only relevant sections of vertical syntheses (not raw findings); overview reads only synthesis outputs (not raw findings). The map-then-map-then-reduce shape is preserved."

The map-then-map-then-reduce framing is sealed at Phase 8 — the overview is the reduce step. The acceptance criteria also explicitly name BOTH human-decision gates (step 2 + synthesis-review) — Phase 7 mirrors Phase 2's structural shape.

## spec.md § Data Models — manifest gates entry

```yaml
gates:
  - gate: synthesis-review
    status: approved | revised | cancelled
    timestamp: ISO8601
    decision_path: gates/synthesis-review.md
```

Phase 7 prose describes this manifest-update pattern. The `status` values mirror those used in Phase 2's gate entry (the spec data-model shows `approved | revised | cancelled` — note: the gate-decision template uses PROCEED / REQUEST_REVISION / CANCEL; the manifest stores the underlying semantic state. The SKILL prose should reconcile this — e.g., "the orchestrator maps PROCEED → status: approved; REQUEST_REVISION → status: revised; CANCEL → status: cancelled").

## spec.md § Data Models — manifest agents_dispatched entry (overview)

By extension of the prior agent shape:

```yaml
- agent_id: overview
  role: overview
  handoff: overview.md
  status: complete
```

Phase 8 prose describes this manifest-update pattern. The agent_id is simply `overview` (no area/category suffix because there's only one overview agent per audit).

## project-plan.md Phase 5 — audit-5-2 task description

> "Phase 7 is a main-thread human-decision step using `.context/praxis/templates/review/audit-synthesis-review-decision.md`. Records decision at `audit/{date}-{n}/gates/synthesis-review.md`. Default-on for v1 per spec."

> "Phase 8 dispatches a single overview subagent reading only `audit/{date}-{n}/syntheses/vertical/*.md` and `audit/{date}-{n}/syntheses/horizontal/*.md` (never raw findings). Writes `audit/{date}-{n}/overview.md` with the three-section spine matching `templates/review/phase-review.md`."

> "Update manifest after each phase completes; mark `status: complete` and `completed: <ISO>` on the audit when Phase 8 closes."

This is the operational sentence audit-5-2's Phase 7 + Phase 8 prose must satisfy.
