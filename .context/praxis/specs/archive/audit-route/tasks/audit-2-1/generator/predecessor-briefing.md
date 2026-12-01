# Predecessor Briefing — audit-2-1

This is the layer-2 component of the three-layer cross-source-schema-parity defence. It quotes canonical text VERBATIM from the upstream sources so you draft against quoted text rather than against memory. **Live files win** — if a quoted block disagrees with the live file when you Read it, the live file is authoritative and this briefing has drifted; note in your handoff and proceed with the live file's content.

## Spec § Architecture Overview — The Nine Phases (Verbatim)

Quoted from `.context/praxis/specs/audit-route/spec.md` § Architecture Overview. Read against the live file before drafting the YAML — the spec is the canonical source for the nine phases' semantics and the kebab-case step IDs.

> The pipeline composes nine phases:
>
> Phase 0 — Deterministic baseline. Run once at audit start. Captures `npm run type-check`, `npm run lint`, `npm run build`, file inventory (find + wc -l grouped by directory and language), git-churn metrics (`git log --since=`, `git log --stat`). Outputs land in `audit/{date}-{n}/baseline/` and are consumed by every later agent in this audit run.
>
> Phase 1 — Recon. A single agent reads the deterministic baseline plus a small representative sample of source files, then produces a proposed plan: a YAML structure naming areas (path, suggested category set, cross-cutting flag, effort estimate, reasoning) plus a markdown rendering of the same data for human review.
>
> Phase 2 — Step-2 human-decision gate. Structured-edit interface presenting the markdown rendering as the primary surface, with the YAML tree as canonical form. The human approves, modifies scope, reshapes splits, adds/removes categories, or cancels. The decision writes back to the canonical YAML and is recorded in the manifest.
>
> Phase 3 — Finder wave. For each area in the approved plan, the orchestrator dispatches one finder agent per category in parallel. Finders consult catalogue entries, execute deterministic pre-filters where declared, judge intent over candidate sets, write structured findings to area-specific handoff files.
>
> Phase 4 — Verifier pass. Per finder, a verifier reads that finder's findings plus cited evidence. Verifier prefers deterministic checks (where the category supplies them) and falls back to source re-reading. Outputs replace the finder's raw output as the area's verified findings.
>
> Phase 5 — Vertical synthesis. Per area, a synthesis agent reads the area's verified findings (across all categories) and writes `audit/{date}-{n}/syntheses/vertical/{area}.md`. Surfaces top patterns, structural observations, area-level narrative.
>
> Phase 6 — Horizontal synthesis. Per category that recon flagged as cross-cutting, a synthesis agent reads only that category's relevant sections from each vertical synthesis (never raw findings). Writes `audit/{date}-{n}/syntheses/horizontal/{category}.md`.
>
> Phase 7 — Synthesis-review human-decision gate. Default-on for v1. Human reviews vertical and horizontal synthesis outputs and chooses to proceed, request synthesis revision, or cancel.
>
> Phase 8 — Overview. A single agent reads only the synthesis outputs (vertical and horizontal) and produces `audit/{date}-{n}/overview.md` with three sections mirroring `phase-review.md`: Code Findings (top issues elevated, full enumeration deeper), Lesson Recommendations (patterns suggesting new lessons or weight adjustments to the lessons corpus), Template Catalogue Recommendations (patterns suggesting catalogue additions or modifications).

The step IDs you encode in `audit-pipeline.yaml` are the kebab-case slugs derived from these phase names: `baseline`, `recon`, `step2-decision`, `finder`, `verifier`, `vertical-synthesis`, `horizontal-synthesis`, `synthesis-review`, `overview`. The numeric phase prefix (Phase 0–Phase 8) is the spec's ordering convention but is NOT part of the step ID — the YAML's ordering is positional, not labelled.

## Spec § Data Models — Manifest Shape (Verbatim Excerpt)

Quoted from `.context/praxis/specs/audit-route/spec.md` § Data Models. The manifest shape informs the YAML's `handoff` paths for fan-out steps — the orchestrator writes per-agent entries into `agents_dispatched`, and the handoff paths your YAML declares are the paths those entries reference.

> ```yaml
> audit_id: 2026-05-10-1
> created: 2026-05-10T14:00:00Z
> scope:
>   source: human-supplied | recon-proposed
>   argument: "src/" | null    # null when whole-project
>   areas:
>     - name: react-editor
>       path: src/
>       categories: [comments, dead-code, premature-abstraction-and-overengineering, ...]
>       cross_cutting: true
>       effort_estimate: medium
> status: in_progress | complete | aborted
> phases:
>   - phase: 0
>     status: complete
>     ...
> agents_dispatched:
>   - agent_id: recon
>     role: recon
>     handoff: handoffs/recon-result.md
>     status: complete
>   - agent_id: finder-react-editor-comments
>     role: finder
>     area: react-editor
>     category: comments
>     handoff: areas/react-editor/handoffs/finder-comments.md
>     status: complete
> gates:
>   - gate: human-decision-step2
>     status: approved | revised | cancelled
>     ...
> ```

The `handoff` paths in `audit-pipeline.yaml` should align with these manifest paths so a reader cross-referencing YAML and manifest sees consistent path semantics. For the finder step the handoff is `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`; for verifier it is `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md`; for vertical-synthesis `audit/{date}-{n}/syntheses/vertical/{area}.md`; for horizontal-synthesis `audit/{date}-{n}/syntheses/horizontal/{category}.md`; for the two human-decision gates `audit/{date}-{n}/gates/{step-id}.md` (step2-decision → `gates/step2-decision.md`; synthesis-review → `gates/synthesis-review.md`).

## standard-pipeline.yaml — Step Shape Reference (Verbatim)

Quoted from `.context/praxis/templates/base/standard-pipeline.yaml`. This is the canonical field set for an agent step.

> ```yaml
> pipeline:
>   - step: generator
>     optional: false
>     model: sonnet
>     prompt: generator/general.md
>     context: []
>     dynamic:
>       lessons: path
>       progress: path
>     handoff: handoffs/generator-result.md
>
>   - step: evaluator
>     optional: false
>     model: sonnet
>     prompt: evaluator/prompt.md
>     context: []
>     dynamic:
>       handoffs: from:generator
>     handoff: handoffs/evaluator-result.md
>
>   - step: documentation
>     optional: false
>     model: haiku
>     prompt: documentation/standard.md
>     context: []
>     dynamic:
>       handoffs: all
>       progress: path
>     handoff: handoffs/documentation-result.md
> ```

Field set per step (agent steps): `step`, `optional`, `model`, `prompt`, `context`, `dynamic`, `handoff`. Mirror this set for the six audit agent steps (recon, finder, verifier, vertical-synthesis, horizontal-synthesis, overview).

## review-pipeline.yaml — `type: human` Convention (Verbatim Excerpt)

Quoted from `.context/praxis/templates/base/review-pipeline.yaml`. This is the canonical source for the human-decision step shape.

> ```yaml
>     - id: human-decision
>       name: Human Review Decision
>       description: Human reviews the AI report and decides next action
>       type: human
>       note: |
>         This is NOT an agent step. The orchestrator executes the human-decision
>         step in the main conversation thread, not via a subagent, because it
>         requires live dialogue with the human. The orchestrator reads the step
>         prompt, presents the findings inline, walks through the three decision
>         gates (code findings, lessons, template catalogue), and writes the
>         handoff artifact based on the human's responses.
> ```

The `type: human` field is the load-bearing signal — its presence means "no subagent dispatch; orchestrator runs this step in the main thread". The two audit human-decision gates (step2-decision, synthesis-review) inherit this shape verbatim. The review-pipeline.yaml uses `id:` and `name:` keys (a different style from standard-pipeline.yaml's `step:` key) because review-pipeline.yaml is a more verbose v2-style YAML. **Mirror standard-pipeline.yaml's `step:` key in audit-pipeline.yaml for consistency with the other base pipeline you most resemble**, but borrow `type: human` from review-pipeline.yaml. If this hybrid choice surfaces a concrete drift between the two existing pipelines, note it as a spec-vs-template discrepancy in your handoff.

## composition-diagram.md — Pipeline Types Section (Verbatim, Lines 15–24)

Quoted from `.context/praxis/templates/composition-diagram.md` lines 15–24. This is the canonical shape for the new entry you append.

> ## Pipeline Types
>
> Three pipeline types cover the range of tasks in this system:
>
> **Standard pipeline** (`base/standard-pipeline.yaml`) — For implementation work. Three steps: generator implements, evaluator validates, documentation records. The orchestrator supports looping back to the generator when evaluation fails, within a three-failures guardrail.
>
> **Review pipeline** (`base/review-pipeline.yaml`) — For phase boundary reviews and holistic spec reviews. Three steps: review produces findings, human decision gates the outcome, review-fix remediates issues when the human chooses REQUEST_CHANGES.
>
> **Evaluator-first pipeline** (`base/evaluator-first-pipeline.yaml`) — For review/fix phases and assessment-driven work. Three steps: evaluator assesses current state first, generator remediates issues conditionally (skipped if evaluator returns `pass`), documentation records. Unlike the standard pipeline (generator leads), evaluation shapes whether any implementation work is needed. Unlike the review pipeline, there is no human-decision pause — the generator does the fixing autonomously.

Two structural patterns to mirror in the audit-pipeline entry:

- **Bold-and-parens opening**: `**<Pipeline Name>** (`base/<filename>.yaml`) — `
- **First sentence: what + suited for**: "For <use case>. <Brief shape statement>."
- **Optional follow-up**: distinguishing trait against the existing pipelines — "Unlike X, ..." sentences.

After the appended entry, the section will read "Four pipeline types cover the range of tasks in this system" once the opening sentence is updated. **Update the opening sentence**: change "Three pipeline types" to "Four pipeline types" so the count matches. This is a small but load-bearing edit — the count is a reader-facing claim that drifts silently if left untouched.

## Anti-Drift Reminders

- **Kebab-case, not snake_case or camelCase.** `step2-decision` not `step2_decision`, `vertical-synthesis` not `verticalSynthesis`.
- **`type: human` and `type: orchestrator` are NOT models.** Steps with one of these `type` keys must NOT also declare `model:`. The `type` and `model` keys are exclusive.
- **Don't encode fan-out shape in YAML.** Finder/verifier/vertical-synthesis/horizontal-synthesis are per-step entries that the SKILL.md orchestrator fans out at dispatch time. The YAML has nine step entries, not "M finder dispatches".
- **Don't add Generator Templates entries in this task.** That's audit-2-3's job. This task touches only the Pipeline Types section.
- **Don't add a Template Reference list entry in this task.** Audit-2-3 coordinates all composition-diagram.md catalogue updates after the per-template files exist. If a Template Reference list already exists, leave it untouched; if it doesn't exist, it's not your job to add it.

If you find a divergence between this briefing and the live file when you Read it, the live file wins — note the divergence in your handoff and proceed against the live content.
