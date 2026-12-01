# Canonical Sources: audit-5-1 Phase 5 + Phase 6 Procedures

This file quotes the canonical anchors your Phase 5 + Phase 6 procedures must agree with.

Per the L1a convention: references to `.frameworks/praxis/routes/work-next/SKILL.md` use grep-content anchors, not line ranges. Verify each anchor resolves against the live source at briefing-authoring time AND at generator runtime (per `cross-source-schema-parity` lesson, Phase 4 review § Friction Points).

## audit-pipeline.yaml — `vertical-synthesis` step block

From `.context/praxis/templates/base/audit-pipeline.yaml`:

```yaml
  - step: vertical-synthesis
    optional: false
    model: sonnet
    prompt: generator/audit-synthesis-vertical.md
    context: []
    dynamic:
      handoffs: from:verifier
    handoff: audit/{date}-{n}/syntheses/vertical/{area}.md
```

The Phase 5 prose must cite `step: vertical-synthesis`, `model: sonnet`, `generator/audit-synthesis-vertical.md`, and the handoff path verbatim. The `dynamic: handoffs: from:verifier` is the framework's way of saying "the vertical-synthesis subagent reads the verifier outputs for its area" — Phase 5 prose paraphrases this as "each vertical-synthesis subagent reads the verifier handoffs for its area".

## audit-pipeline.yaml — `horizontal-synthesis` step block

```yaml
  - step: horizontal-synthesis
    optional: false
    model: sonnet
    prompt: generator/audit-synthesis-horizontal.md
    context: []
    dynamic:
      handoffs: from:vertical-synthesis
    handoff: audit/{date}-{n}/syntheses/horizontal/{category}.md
```

The Phase 6 prose must cite `step: horizontal-synthesis`, `model: sonnet`, `generator/audit-synthesis-horizontal.md`, and the handoff path verbatim. `dynamic: handoffs: from:vertical-synthesis` means "the horizontal-synthesis subagent reads the vertical-synthesis outputs" — Phase 6 prose paraphrases this and adds the map-then-map-then-reduce framing.

## audit-pipeline.yaml — comment block on phases 5/6

> "5 vertical-synthesis  — Parallel fan-out: one agent per area."
> "6 horizontal-synthesis — Parallel fan-out: one agent per cross-cutting category."

Phase 5 dispatches per-area; Phase 6 dispatches per-cross-cutting-category. These are the dispatch shapes the prose must describe.

## work-next/SKILL.md — wave-based parallel dispatch (grep-content anchor)

> Anchor phrase: `spawns one first-level subagent per task via the Task tool`

Locate via:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'spawns one first-level subagent per task via the Task tool' .frameworks/praxis/routes/work-next/SKILL.md
```

This is the SAME anchor audit-4-1 and audit-4-2 use. Verify it still resolves to a single line at runtime. If it has drifted, apply the live-file-wins override and document the substitution.

Phase 5 and Phase 6 both cite this discipline (per-area parallel dispatch in Phase 5; per-cross-cutting-category parallel dispatch in Phase 6 — same wave-based pattern).

## work-next/SKILL.md — paths-not-content discipline (grep-content anchor)

> Anchor phrase: `You do not read handoff artifact content`

Locate via:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'You do not read handoff artifact content' .frameworks/praxis/routes/work-next/SKILL.md
```

Phase 5 and Phase 6 prose must both restate this constraint (the orchestrator verifies that synthesis output files exist; does NOT read the synthesis content). The synthesis subagents read the verifier/vertical-synthesis files — the orchestrator does not.

## audit-synthesis-vertical.md template — what the subagent expects

From `.context/praxis/templates/generator/audit-synthesis-vertical.md`:

> "You are dispatched once per area. Read all verified findings for your assigned area across every category the finder wave ran."

> "`audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` — one file per category that completed the verifier pass for your area. Read ALL of these files. Do NOT read raw finder output (`finder-{category}.md`); the verifier output is the authoritative source."

> "Use the literal absolute working-directory path provided by the orchestrator at dispatch time."

The Phase 5 procedure must therefore tell the orchestrator to dispatch each vertical-synthesis subagent with: (a) the literal absolute working-directory path; (b) the area name (so the subagent locates its verifier files at `audit/{date}-{n}/areas/{area}/handoffs/`); (c) the audit-folder identifier so the subagent writes to `syntheses/vertical/{area}.md`.

## audit-synthesis-vertical.md — boundaries

> "Do NOT read other areas' verifier output. Your scope is the single area named in your dispatch. Cross-area synthesis is the horizontal-synthesis agent's job."

Phase 5 prose names this scope discipline at the orchestrator level: one vertical-synthesis dispatch per area, with the area name passed in the dispatch parameters. The subagent template enforces the boundary at the agent level.

## audit-synthesis-horizontal.md template — what the subagent expects

From `.context/praxis/templates/generator/audit-synthesis-horizontal.md`:

> "You are dispatched once per category that the recon plan flagged `cross_cutting: true`. Read the relevant sections of every area's vertical synthesis."

> "`audit/{date}-{n}/syntheses/vertical/{area}.md` — one file per area. Read the per-category section for your assigned category in each vertical synthesis."

> "Do NOT read raw finder output (`finder-{category}.md`) or raw verifier output (`verifier-{category}.md`). The map-then-map-then-reduce discipline requires you to consume one layer of abstraction up from raw findings — the vertical syntheses are your input layer."

The Phase 6 procedure must therefore tell the orchestrator to dispatch each horizontal-synthesis subagent with: (a) the working-directory path; (b) the category id; (c) the list of in-scope vertical-synthesis paths (areas where this category was applied, scoped by `cross_cutting: true`).

## audit-synthesis-horizontal.md — boundaries

> "Do not read other categories' horizontal synthesis outputs. Each horizontal-synthesis agent is dispatched independently per category; cross-category synthesis is the overview agent's job (Phase 8)."

Phase 6 prose names this boundary at the orchestrator level: one horizontal-synthesis dispatch per cross-cutting category, fully independent of other category dispatches.

## spec.md § Architecture Overview Phase 5

> "Phase 5 — Vertical synthesis. Per area, a synthesis agent reads the area's verified findings (across all categories) and writes `audit/{date}-{n}/syntheses/vertical/{area}.md`. Surfaces top patterns, structural observations, area-level narrative."

This sentence anchors Phase 5 prose: per-area dispatch; reads verified findings across all categories; output is the area-level synthesis file.

## spec.md § Architecture Overview Phase 6

> "Phase 6 — Horizontal synthesis. Per category that recon flagged as cross-cutting, a synthesis agent reads only that category's relevant sections from each vertical synthesis (never raw findings). Writes `audit/{date}-{n}/syntheses/horizontal/{category}.md`."

Phase 6 prose anchors: per-cross-cutting-category dispatch; reads only relevant sections of vertical syntheses; never reads raw findings.

## spec.md § Requirements

> "The route dispatches a vertical-synthesis agent per area (reads area's verified findings across all categories, produces area-level summary) and a horizontal-synthesis agent per cross-cutting category (reads relevant sections from vertical syntheses, never raw findings)."

The requirements sentence is a tight summary; Phase 5 + Phase 6 prose must satisfy both halves.

## spec.md § Acceptance Criteria

> "Vertical synthesis reads area's verified findings; horizontal synthesis reads only relevant sections of vertical syntheses (not raw findings); overview reads only synthesis outputs (not raw findings). The map-then-map-then-reduce shape is preserved."

The map-then-map-then-reduce shape is the central design discipline. Phase 5 (map by area) → Phase 6 (map by category) → Phase 8 (reduce). Phase 5/6 prose names this shape explicitly so future readers understand why the synthesis layers exist.

## spec.md § Data Models — manifest agents_dispatched entries (synthesis)

By extension of the finder/verifier shape:

```yaml
- agent_id: vertical-synthesis-{area}
  role: vertical-synthesis
  area: {area}
  handoff: syntheses/vertical/{area}.md
  status: complete

- agent_id: horizontal-synthesis-{category}
  role: horizontal-synthesis
  category: {category}
  handoff: syntheses/horizontal/{category}.md
  status: complete
```

Phase 5 and Phase 6 prose each describe this manifest-update pattern (per-area for Phase 5, per-category for Phase 6).

## project-plan.md Phase 5 — audit-5-1 task description

> "Phase 5 dispatches one vertical-synthesis subagent per area in parallel. Each reads `audit/{date}-{n}/areas/{area}/handoffs/verifier-*.md` (all verified findings for that area) and writes `audit/{date}-{n}/syntheses/vertical/{area}.md`. Phase 6 dispatches one horizontal-synthesis subagent per category that the recon plan flagged `cross_cutting: true`. Each reads only the relevant sections of the vertical synthesis files (not raw verifier output) and writes `audit/{date}-{n}/syntheses/horizontal/{category}.md`."

This is the operational sentence audit-5-1's Phase 5 + Phase 6 prose must satisfy.

> "Map-then-map-then-reduce discipline: vertical = map by area; horizontal = map by category; overview later = reduce. Synthesis agents consume structured outputs only, per the `04-prior-art-multi-agent-audit.md` finding."

The prose must name this discipline explicitly.

## project-plan.md Phase 5 — gotchas

> "Horizontal synthesis only runs for categories the recon plan flagged `cross_cutting: true`. If no categories are flagged (small audit), Phase 6 is a no-op and that's correct. The SKILL prose names this explicitly so an evaluator doesn't flag the empty Phase 6 as broken."

The no-op handling is required in Phase 6 prose — explicit sub-section.

## Recon plan shape — cross_cutting flag location

Read `.context/praxis/audit/2026-05-12-1/recon-plan.yaml` at runtime to determine the schema. The spec data-model sample (spec.md § Data Models) places `cross_cutting: true` at the area level:

```yaml
areas:
  - name: react-editor
    path: src/
    categories: [...]
    cross_cutting: true
    effort_estimate: medium
```

If the live recon plan uses this shape, Phase 6 prose derives the cross-cutting category set by collecting categories from areas where the flag is true. If the live shape differs (e.g., per-category cross_cutting), document the actual shape in your handoff and derive accordingly.
