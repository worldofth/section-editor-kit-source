# Generator Prompt — mf-1-4: init-subject Route SKILL

You are a generator authoring `.frameworks/marketing/routes/init-subject/SKILL.md` — the subject-scoped bootstrap route. It creates a subject's skeleton under the marketing context tree and carries the framework's HARD discovery-foundation gate. This route has no standalone brand analogue (brand's subject directories materialise on first workshop), so you compose two proven patterns: the deterministic file-producing route shape from the init donor, and the refusal shape from the brand orchestrator's Pre-init Refusal section.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to it.

## Step 1 — Read Context (batch at session start)

1. `.context/praxis/specs/marketing-framework/spec.md` — Requirement 1 (the init-subject clause), Acceptance Criterion 2, and the Data Models tree (the `subjects/{subject-id}/` subtree).
2. `.frameworks/brand/routes/brand/SKILL.md` — the `## Pre-init Refusal` section (around line 47; re-locate by heading, not offset) as the refusal-shape pattern, and the overall heading spine (`## Philosophy and Lifecycle Role` → `## Context Loading on Startup` → `## Pre-init Refusal` → flow → `## Boundaries` → `## What This Route Does NOT Do`).
3. `.frameworks/marketing/routes/init/SKILL.md` — the mf-1-3 predecessor, live on disk. Mirror its directory-creation conventions (empty-dir sentinel convention, verification-report shape) and its frontmatter field set. Also runtime-read mf-1-3's latest handoff at `.context/praxis/specs/marketing-framework/tasks/mf-1-3/handoffs/generator-result-*.md` for deviations that affect you. If the init SKILL or its handoff is missing, stop and flag in your handoff — do not author against assumptions.
4. `.context/discovery/subjects/wp-component-editor/foundation.md` — confirm this file EXISTS (`ls` is enough) to verify the gate-target path shape `.context/discovery/subjects/{subject-id}/foundation.md`. Do NOT read its content and do NOT name this project's subject id anywhere in your deliverable — the path shape with the `{subject-id}` placeholder is what the SKILL carries.
5. `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — output schemas.

## Deliverable — one file

`.frameworks/marketing/routes/init-subject/SKILL.md`. Frontmatter field set matching the init donor. Argument contract: `/marketing init-subject {subject-id}` — one required positional.

### The gate contract (the load-bearing content)

Three refusal checks, in order, each with the donor's refusal register (clear statement of what is missing and what the user must do):

1. **Project not initialised**: `.context/marketing/` absent or empty → refuse, directing the user to run `/marketing init` first.
2. **Discovery foundation absent** — the HARD gate: `.context/discovery/subjects/{subject-id}/foundation.md` does not exist → refuse. The refusal text explains that the marketing framework consumes the subject's discovery foundation and the subject must complete discovery first. **Frame this refusal text explicitly as the canonical pattern**: a short note in the SKILL states that every subject-scoped marketing route repeats this same per-subject foundation refusal (Acceptance Criterion 2), so later routes copy this wording verbatim.
3. **Subject already initialised**: `subjects/{subject-id}/` exists and is non-empty → idempotence refusal (same two-way shape as init's).

Brand artefacts are NOT checked here. The soft-gate (warn-and-degrade on missing brand artefacts) belongs to the consuming workshop routes at their own runtime, never to bootstrap. State this in `## What This Route Does NOT Do`.

### The skeleton (deliberately minimal)

On passing all gates, create exactly: `subjects/{subject-id}/check/` and `subjects/{subject-id}/cycles/` (both empty, with the sentinel convention the init SKILL uses). NOTHING else — no `cycle.yaml`, no `kpis.yaml`, no first cycle, no session directories. Cycle creation is `new-cycle`'s job; say so. Close with a brief verification-and-report step mirroring init's shape, and note the route makes one narrow commit if that is the donor convention for file-producing routes (mirror init's commit posture exactly — read what mf-1-3 actually authored).

### Structure

Follow the sibling heading spine: Philosophy/Lifecycle Role (short — this is a lightweight route), Context Loading, the refusal gates, the skeleton-creation flow, Verification, `## Boundaries`, `## What This Route Does NOT Do`. No phase gates, no conversational loop — this is a deterministic file-producing route (≤ a few exchanges); adding workshop ceremony would be a defect.

## Portability Directive (three-layered-portability-discipline, layer 1)

The SKILL ships across projects: no `sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, `wce-config`, no project tooling references. The gate-target path appears ONLY in `{subject-id}` placeholder form. Example subject ids, if any, are invented neutral names (`acme-studio`).

## Boundaries

You author only this one file. You do not run the route (no `subjects/` content may exist when you finish). You do not edit the init SKILL or any other deliverable — contradictions get flagged in your handoff. No tests, no progress entries, no status updates, no state-changing git commands, no sub-agents.

## Output Format

Write your result per `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed, deviations, and Lessons applied enumerating `three-layered-portability-discipline` by id verbatim with the concrete placeholder choices cited. Include your self-checks (the `ls` existence probes, a `rg -F '{subject-id}'` confirming placeholder form). Then write `handoffs/process-reflection-generator.md` per the process-reflection template — friction only.
