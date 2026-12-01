# Canonical Sources: audit-4-1 Phase 3 Procedure

This file quotes the canonical anchors your Phase 3 procedure must agree with. Each block is verbatim from the source named.

Per the L1a convention adopted at Phase 3 review: references to `.frameworks/praxis/routes/work-next/SKILL.md` use **grep-content anchors** (quote the sentence to grep) rather than line ranges. Line numbers drift as work-next/SKILL.md evolves; grep-content anchors are stable.

## audit-pipeline.yaml — `finder` step block

From `.context/praxis/templates/base/audit-pipeline.yaml`:

```yaml
  - step: finder
    optional: false
    model: sonnet
    prompt: generator/audit-finder.md
    context: []
    dynamic:
      lessons: path
      progress: path
    handoff: audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md
```

The Phase 3 prose must cite `step: finder`, `model: sonnet`, `generator/audit-finder.md`, and the handoff path verbatim. The `{area}` and `{category}` placeholders are interpolated by the orchestrator at dispatch time.

## audit-pipeline.yaml — comment block on phase 3

From the same file's header comment:

> "3 finder          — Parallel fan-out: one agent per area×category pair."

> "Handoff path placeholders: {date}-{n} is the audit-folder identifier (e.g. 2026-05-11-1), {area} is the area slug from the recon plan, and {category} is the category id from the catalogue. SKILL.md interpolates these at dispatch time."

The Phase 3 procedure must describe enumeration of `(area, category)` pairs from the recon plan (now in the manifest under `scope.areas`) and per-pair Task-tool dispatch.

## work-next/SKILL.md — wave-based parallel dispatch (grep-content anchor)

Grep anchor (quote the sentence to grep — do NOT cite line numbers):

> "Send all `Task` tool calls in **one assistant message** so the framework launches them in parallel."

Find the surrounding section in work-next/SKILL.md via:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'Send all .Task. tool calls' .frameworks/praxis/routes/work-next/SKILL.md
```

The Phase 3 procedure cites this discipline by paraphrase or quotation; cross-source-parity asks that the citation be referenced unambiguously enough that an evaluator's grep against work-next can confirm the anchor still exists in work-next.

## work-next/SKILL.md — paths-not-content discipline (grep-content anchor)

> "You do not read handoff artifact content. You verify the handoff file exists, extract metadata, and pass the path to downstream steps."

Locate via:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'You do not read handoff artifact content' .frameworks/praxis/routes/work-next/SKILL.md
```

Phase 3 prose must restate or paraphrase this constraint: the orchestrator dispatches finders and verifies handoff existence; the orchestrator does NOT read finder output content; the orchestrator does NOT run the pre-filter command itself (each finder runs its own pre-filter).

## audit-finder.md template — what the finder expects from the orchestrator

From `.context/praxis/templates/generator/audit-finder.md`:

> "You are dispatched once per (area, category) pair from the recon plan."

> "Source files within your assigned area path (from the recon plan's `path` field for this area). Read only files inside the area boundary; do not reach into other areas."

> "Use the literal absolute working-directory path provided by the orchestrator at dispatch time."

The Phase 3 procedure must therefore tell the orchestrator to dispatch each finder with: (a) the literal absolute working-directory path; (b) the area path from `manifest.scope.areas[].path`; (c) the category id from `manifest.scope.areas[].categories[]`. Each (area, category) pair becomes one Task tool call.

## audit-finder.md — pre-filter delegation

> "If `## Deterministic pre-filter` provides an executable Bash command, run it now, scoped to your assigned area path where possible."

The orchestrator does NOT run the pre-filter. Each finder reads its own catalogue entry and runs its own pre-filter command. The Phase 3 procedure must state this division of labour explicitly — it is the central design choice of the finder wave (orchestrator dispatches; finder executes the pre-filter; orchestrator never reads results).

## audit-finder.md — empty pre-filter handling

> "If the pre-filter returns zero candidates and no judgement-pass findings survive, write: `findings: []` with a `notes` entry naming the empty pre-filter result."

The orchestrator's behaviour on an empty pre-filter is unchanged: it verifies the handoff file exists. The file may contain `findings: []` — that is a complete, valid finder output. The orchestrator does NOT inspect `findings:` content to decide whether to advance.

## spec.md § Architecture Overview Phase 3

From `.context/praxis/specs/audit-route/spec.md`:

> "Phase 3 — Finder wave. For each area in the approved plan, the orchestrator dispatches one finder agent per category in parallel. Finders consult catalogue entries, execute deterministic pre-filters where declared, judge intent over candidate sets, write structured findings to area-specific handoff files."

This sentence anchors the prose: per-area-per-category dispatch, parallel within an area, catalogue-driven pre-filter execution, structured-finding YAML output.

## spec.md § Requirements

> "The route dispatches per-area-per-category finder agents in parallel waves. Each finder consults its catalogue entry, runs the declared deterministic pre-filter (if any) to produce a candidate set, and judges intent over the candidate set. Finders write structured findings to area-specific handoff files."

> "The orchestrator never reads handoff content during dispatch. It verifies handoff existence, extracts metadata from the handoff index, and passes paths forward."

> "The orchestrator's manifest is on-disk at `audit/{date}-{n}/manifest.yaml` and re-read as needed; in-memory state is bounded to the current wave's dispatch metadata."

The phrase "in parallel waves" (plural) is the anchor for per-area batching: dispatch all finders for area A in one message, wait, advance to area B's finders. Within a wave, parallelism; across areas, sequentiality.

## spec.md § Data Models — manifest agents_dispatched entry

```yaml
agents_dispatched:
  - agent_id: finder-react-editor-comments
    role: finder
    area: react-editor
    category: comments
    handoff: areas/react-editor/handoffs/finder-comments.md
    status: complete
```

The Phase 3 procedure must describe how the orchestrator appends one entry per finder to `agents_dispatched`. The `agent_id` follows the pattern `finder-{area}-{category}`; `role: finder`; `area` and `category` mirror the dispatched pair; `handoff` is the relative path under `audit/{date}-{n}/`; `status` flips to `complete` once the orchestrator verifies the handoff file exists.

## project-plan.md Phase 4 — audit-4-1 task spec

From `.context/praxis/specs/audit-route/project-plan.md` § Phase 4 task 1:

> "SKILL prose names the wave-based parallel dispatch mechanism modelled on `.frameworks/praxis/routes/work-next/SKILL.md:287–296`. For each area in the approved plan, dispatch one finder subagent per category in parallel (all in a single message, multiple Task tool calls). Each finder reads its catalogue entry from `.frameworks/praxis/routes/audit/categories/{category}.md`, runs the declared `deterministic_pre_filter` command (if any) to produce a candidate set, then judges intent over the candidate set."

> "The orchestrator does not run pre-filter commands itself — each finder agent runs its own pre-filter. The orchestrator dispatches, waits, verifies handoff existence, advances."

> "Manifest updates after each finder completes — `agents_dispatched` array grows by one entry per finder."

Note: the project-plan still references work-next line ranges. Per the L1a convention shift, your prose should use the grep-content anchors above, not the line ranges. The plan's intent is preserved.

## project-plan.md Phase 4 — gotchas (load-bearing)

> "The number of finder agents dispatched in one wave can be large (e.g., 5 areas × 14 categories = 70). The Task tool's parallel-dispatch limit is not formally documented but practically caps around 10–20 per message. The SKILL prose names this constraint and prescribes batching: dispatch all finders for one area in one message, advance to the next area's finders only when the first batch completes. This is sequential-across-areas, parallel-within-area."

> "Deterministic pre-filter commands may produce zero candidates (e.g., a clean codebase yields no `exec(` matches). The finder agent must handle the empty-candidate case explicitly — write a finding-set with `findings: []` and notes that the pre-filter found nothing — rather than crashing or producing speculative findings to fill the void."

These gotchas are load-bearing for Phase 3 prose. The procedure must name the batching discipline explicitly; the empty-pre-filter behaviour is the finder's responsibility (per audit-finder.md template), but the orchestrator-side discipline (verify handoff exists; do NOT inspect findings count) needs to be stated.

## Catalogue path reference

From the audit route's structure:

> ".frameworks/praxis/routes/audit/categories/{category}.md"

This is the path each finder reads to load its catalogue entry. The Phase 3 procedure references this path verbatim when describing finder inputs.
