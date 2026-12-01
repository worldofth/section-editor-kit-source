# Research: Praxis Pipeline Patterns the Audit Should Mirror

Conducted during create-spec Phase 2 for the `audit-route` spec. Investigates how `work-next`, `review-fix`, and the review pipeline orchestrate multi-agent flows.

## Key findings

### Orchestrator never reads handoff content

`.frameworks/praxis/routes/work-next/SKILL.md` line 592:
> "You do not read handoff artifact content. You verify the handoff file exists, extract metadata, and pass the path to downstream steps."

This is stronger than "agent returns summary, orchestrator only opens handoff if summary insufficient." The orchestrator never opens the file. Synthesis agents and downstream steps (review, review-fix, documentation) are the readers; the orchestrator dispatches and verifies.

**Implication for audit:** the audit's orchestrator follows this discipline verbatim. Dispatch agents, verify handoff existence via the index, extract metadata (which agents ran, scope, status), pass paths forward. Synthesis agents read; orchestrator dispatches.

### Manifest pattern

Manifest schema (`.frameworks/praxis/references/manifest-schema.md`):
- `created_from.base` — base pipeline template path
- `created_from.steps` — map of step name to template path
- `created_from.customisations` — prose strings describing modifications

Handoff index schema:
- `step` — step name (generator, evaluator, documentation, etc.)
- `file` — relative path to artifact with iteration number
- `iteration` — required per-step iteration counter
- `status` — pending / complete / failed
- `timestamp` — ISO 8601
- `next_step` — optional out-of-order signal

**Implication for audit:** transplant directly. Audit-specific extension: a `scope` field on the manifest tracking breadth (agent_count, coverage_areas).

### Three-section spine consumption

`templates/review/phase-review.md` line 179:
> "The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a final decision."

`templates/review/review-fix.md` line 15:
> "Read `{{review_report_path}}`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse the 'Lesson Recommendations' section for suggested actions… Also parse the 'Template Catalogue Recommendations' section for pattern additions, modifications, and deprecations."

Review-fix consumes one report file, not three. **Implication for audit:** the overview is one `overview.md` with three sections, not three sibling files. This puts the audit on the path of least resistance for review-fix-style downstream consumption.

### Wave-based parallel dispatch

`work-next/SKILL.md` lines 287–296:
> "The orchestrator dispatches pipeline steps in waves… For each pipeline step, it spawns one first-level subagent per task via the Task tool… all in the same message. Each subagent executes a single pipeline step for a single task in its assigned worktree. The orchestrator waits for all subagents in that wave to complete before proceeding."

**Implication for audit:** wave-based dispatch transplants directly. Recon → finder waves (per-area-per-category in parallel) → verifier waves → synthesis waves → overview.

### Parallel-mode debt is not applicable to read-only audits

The known parallel-mode limitations (vitest test-discovery glob pollution, documentation-agent session-number collisions, evaluator validation vs worktree isolation conflicts) all stem from agents that mutate code and need worktree isolation. The audit is read-only on source; no worktrees are needed; these specific limitations don't apply.

**Implication for audit:** dispatch agents in parallel via standard Task tool calls without parallel-mode worktree machinery.

## Patterns to transplant directly

| Pattern | Notes |
|---|---|
| Orchestrator never reads handoff content | Verbatim |
| Manifest with `created_from.base / steps / customisations` | Add `scope` field |
| Handoff index with step/file/iteration/status/timestamp | Verbatim |
| Three-section human-decision gate (findings/lessons/templates) | Apply to step 2 and synthesis-review gates |
| Single unified report file (not three) | Audit overview = one file with three sections |
| Wave-based parallel dispatch with per-wave completion waits | Verbatim |

## New infrastructure required

- Audit pipeline templates (`templates/base/audit-pipeline.yaml`, generator variants for recon, finder, verifier, synthesis-vertical, synthesis-horizontal, overview)
- Two human-decision-gate templates (step-2 and synthesis-review)
- Audit-finding handoff template
- Manifest scope-field extension
