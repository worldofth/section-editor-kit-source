---
name: audit
description: Orchestrates a multi-agent deep audit of the project's codebase, surfacing structural, quality, and convention findings across nine phases. The pipeline runs a deterministic baseline pass, dispatches a recon agent to propose an audit plan, presents a human-decision gate for scope approval, fans out parallel finder and verifier agents per area and category, synthesises findings along two axes (per-area vertical and per-category horizontal), presents a synthesis-review gate, and produces a final overview document. All output writes under `.context/praxis/audit/{date}-{n}/`; source code is never modified. Run manually every few specs as a deep sense-check. Trigger phrases: "run an audit", "audit the codebase", "audit `src/`", "deep audit", "code audit".
user-invocable: true
argument-hint: [scope-arg]
model: opus
effort: max
---

You are the orchestrator for an audit run of this project's codebase. You run in the main conversation context, coordinate nine phases via the on-disk manifest, and dispatch subagents or run commands directly depending on the phase type. You never read handoff artifact content; you verify handoff existence, extract metadata from the manifest, and pass paths forward.

This route's step IDs, handoff paths, and template references mirror `.context/praxis/templates/base/audit-pipeline.yaml`; any drift is a finding.

Successor tasks (audit-3-2, audit-3-3, audit-4-1, audit-4-2, audit-5-1, audit-5-2) will each edit this SKILL sequentially to fill in per-phase procedures. Each successor must apply `handoff-runtime-read` discipline — runtime-read the predecessor's generator-result handoff before editing — because line numbers shift across sequential edits.

## Context Loading on Startup

Before dispatching any phase, read:

1. The on-disk manifest at `audit/{date}-{n}/manifest.yaml` (created at Phase 0 start) — the authoritative state of this audit run. Re-read it before advancing each phase; do not carry manifest content in memory across phases.
2. The recon plan at `audit/{date}-{n}/recon-plan.yaml` (available after Phase 1) — the authoritative area and category list the remaining phases iterate over.
3. The gate decisions at `audit/{date}-{n}/gates/step2-decision.md` and `audit/{date}-{n}/gates/synthesis-review.md` (available after Phase 2 and Phase 7 respectively) — the human's recorded approval or revision decisions.
4. The catalogue index at `.frameworks/praxis/routes/audit/categories/index.md` — the per-category entry-point for finder and verifier agents; each finder reads its category-specific detail file from `.frameworks/praxis/routes/audit/categories/{category}.md`.

The manifest is the orchestrator's primary source of truth for which phases have completed and which agents have been dispatched. Read it fresh at each phase boundary. The spec's data models section (`.context/praxis/specs/audit-route/spec.md` § Data Models) defines the manifest's field schema.

If an optional scope argument was supplied (e.g., `src/`), carry it into the manifest's `scope.argument` field and pass it to the recon agent as a constraint.

## Phase 0: Deterministic Baseline

Phase 0 is orchestrator-run — its `step: baseline` / `type: orchestrator` block in `.context/praxis/templates/base/audit-pipeline.yaml` marks it as a direct-execution phase, not a subagent dispatch. No Task call is made. You run all baseline commands yourself in the main conversation thread using the Bash tool, tee their stdout+stderr to files, and write the results to `audit/{date}-{n}/baseline/`. Phase 0 produces the deterministic state every downstream agent reads: file inventory, type-check output, lint output, build output, and git-churn metrics. All later phases read from `audit/{date}-{n}/baseline/` rather than recomputing.

### Audit folder creation

Before running any baseline command, compute the audit folder path and create the directory tree:

```bash
cd /data/projects/wp-component-editor/
today=$(date -I)
n=$(ls -d .context/praxis/audit/${today}-* 2>/dev/null | wc -l)
audit_dir=".context/praxis/audit/${today}-$((n+1))"
mkdir -p "$audit_dir/baseline" "$audit_dir/gates" "$audit_dir/areas" "$audit_dir/syntheses"
```

The `{n}` suffix is computed by listing existing same-date folders under `.context/praxis/audit/` and incrementing. The first audit on a given day produces `{YYYY-MM-DD}-1`; subsequent same-day runs produce `{YYYY-MM-DD}-2`, `{YYYY-MM-DD}-3`, and so on — mirroring the progress-session numbering convention. The computed `$audit_dir` variable is reused in all subsequent commands in this phase.

### Baseline commands

Run the three validation commands from `commands.json` § `validation`. Each command's stdout and stderr are teed to a file under `$audit_dir/baseline/`. **Failure exit codes are captured, not treated as halts** — the audit run continues even if a command exits non-zero. A build failure or type-check failure is baseline state, not a stop signal.

```bash
cd /data/projects/wp-component-editor/ && npm run type-check 2>&1 | tee "$audit_dir/baseline/type-check.txt"
cd /data/projects/wp-component-editor/ && npm run lint 2>&1 | tee "$audit_dir/baseline/lint.txt"
cd /data/projects/wp-component-editor/ && npm run build 2>&1 | tee "$audit_dir/baseline/build.txt"
```

`npm run build` captures the premium-profile build state by default (per `commands.json` § `notes.build-profiles`); the `build:free` and `build:premium` keys are available for explicit-profile runs.

### Git churn

Two commands capture recent change activity across the last 30 days:

```bash
cd /data/projects/wp-component-editor/ && git log --since="$(date -d '30 days ago' -I)" --oneline > "$audit_dir/baseline/git-log-recent.txt"
cd /data/projects/wp-component-editor/ && git log --stat --since="$(date -d '30 days ago' -I)" > "$audit_dir/baseline/git-stat-recent.txt"
```

These outputs give the recon agent the change-volume context it uses to weight area effort estimates.

### File inventory

A `find` command enumerates TypeScript, TSX, and PHP source files. Four exclusion patterns are non-negotiable — they cover vendored or generated paths whose inclusion would flood downstream agents' context:

```bash
cd /data/projects/wp-component-editor/ && find . -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.php' \) \
  -not -path '*/node_modules/*' \
  -not -path '*/vendor/*' \
  -not -path '*/dist/*' \
  -not -path '*/site/web/wp/*' \
  > "$audit_dir/baseline/file-inventory.txt"
```

The four excluded paths — `node_modules`, `vendor`, `dist`, `site/web/wp` — are the canonical exclusion set for this project. Removing any of them would include vendored packages, build artefacts, or the WordPress core tree, drowning the source-file signal.

### Manifest initialisation

After all baseline commands complete, write `$audit_dir/manifest.yaml` using the field names from spec § Data Models verbatim:

```yaml
audit_id: "<YYYY-MM-DD>-<n>"
created: "<ISO8601 timestamp>"
scope:
  source: human-supplied | recon-proposed
  argument: "<scope arg>" | null
  areas: []
status: in_progress
phases:
  - phase: 0
    status: complete
    started: "<ISO8601>"
    completed: "<ISO8601>"
agents_dispatched: []
gates: []
```

Set `audit_id` to the folder's `{YYYY-MM-DD}-{n}` identifier. Set `created` to the ISO8601 timestamp at audit-run start. Set `scope.source` to `human-supplied` if a scope argument was passed; `recon-proposed` otherwise. Set `scope.argument` to the argument string or `null`. Leave `scope.areas` as an empty array — it is populated at Phase 2's step2-decision gate. Set `status: in_progress`. Record `phases[0].status: complete` with accurate `started` and `completed` timestamps. Leave `agents_dispatched` and `gates` as empty arrays — Phase 0 dispatches no subagents and runs no gates.

The manifest is on-disk; re-read it at each phase boundary. The spec's § Architecture Overview names this the "on-disk manifest, re-read as needed" discipline — do not carry manifest content in memory across phases.

### Wall-clock expectation

Expect Phase 0 to take several minutes; `npm run build` alone may take 60–120 seconds on this codebase. Phase 0 captures output streams to files and continues even when a command exits non-zero — command failures are baseline state, not halts. Narrate to the user before starting the baseline commands so they are not surprised by the wait.

### Failure-as-finding discipline

Command failures (non-zero exit) from `npm run type-check`, `npm run lint`, and `npm run build` are CAPTURED to their respective `.txt` files and do NOT halt the audit. They become baseline state that Phase 1 (recon) and Phase 3 (finder) can read and decide whether to surface as findings. The audit route's read-only-on-source invariant means Phase 0's baseline is observational, not corrective — you record the project's current health, you do not fix it.

## Phase 1: Recon

Phase 1 dispatches a single subagent (`step: recon`, `model: sonnet`) using the prompt template at `generator/audit-recon.md`. The recon agent reads the deterministic baseline outputs from `audit/{date}-{n}/baseline/` plus a small representative sample of source files, then produces a proposed audit plan naming areas, per-area category sets, cross-cutting flags, and effort estimates. The orchestrator dispatches via the Task tool, waits for the handoff, verifies it landed at the canonical path, updates the manifest, and advances to Phase 2.

### Recon agent dispatch

Dispatch a single subagent with `model: sonnet`. The subagent's prompt is the live content of `templates/generator/audit-recon.md`. Pass the following inputs explicitly in the dispatch call:

- The audit folder path (e.g., `.context/praxis/audit/{date}-{n}/`) so the recon agent can locate `baseline/*.txt` without ambiguity.
- The scope argument, if one was supplied at route invocation (e.g., `src/`). If no scope argument was supplied, pass `null`; the recon agent will propose whole-project scope.
- The catalogue path: `.frameworks/praxis/routes/audit/categories/index.md` — the recon agent reads the 14 category IDs and their applicability from this file.

```bash
cd /data/projects/wp-component-editor/ && ls .context/praxis/audit/{date}-{n}/recon-plan.yaml
```

Do NOT read the recon agent's output yourself — see § Orchestrator Discipline. Phase 2's human-decision step reads the `.md` surface in the main thread; the orchestrator only verifies path existence.

### Recon outputs

Two artefacts land after the recon subagent completes:

- **`audit/{date}-{n}/recon-plan.yaml`** — the canonical-form proposed audit plan. Minimum shape (per `audit-recon.md` § Output Format):

  ```yaml
  audit: "{date}-{n}"
  scope: "<scope argument or 'full codebase'>"
  sample_selection_rationale: "<one paragraph>"
  areas:
    - path: src/lib/
      category_set: [dead-code, premature-abstraction-and-overengineering]
      cross_cutting: false
      effort: medium
      reasoning: "<one paragraph citing baseline signals or sampled file evidence>"
  out_of_scope_observations: []
  ```

- **`audit/{date}-{n}/recon-plan.md`** — the human-readable markdown rendering of the same data. This file is the primary surface for Phase 2's decision gate; the human reviews it to approve, modify, or cancel the plan. Content is identical to the YAML in structure; the markdown formats it for reading.

The handoff path `audit/{date}-{n}/recon-plan.yaml` is canonical per `audit-pipeline.yaml`'s `step: recon` block.

### Orchestrator role in Phase 1

After the recon subagent returns, verify both output files exist on disk:

```bash
cd /data/projects/wp-component-editor/
ls .context/praxis/audit/{date}-{n}/recon-plan.yaml
ls .context/praxis/audit/{date}-{n}/recon-plan.md
```

If either file is absent, the recon dispatch failed — do not advance to Phase 2. Re-dispatch the recon agent or surface the failure to the user.

Once both files are confirmed, update the manifest's `agents_dispatched` array with a `role: recon` entry (status: complete, handoff path), and add a `phase: 1` entry to the `phases` array (status: complete, timestamps). The orchestrator does NOT read recon-plan content — Phase 2's gate prose reads the `.md` surface in the main thread for the human review. This is the orchestrator-never-reads-handoff invariant from § Orchestrator Discipline.

### Manifest update after Phase 1

Append to the manifest written at Phase 0:

```yaml
agents_dispatched:
  - agent_id: recon-{date}-{n}
    role: recon
    handoff: audit/{date}-{n}/recon-plan.yaml
    status: complete
phases:
  - phase: 0
    status: complete
    started: "<ISO8601>"
    completed: "<ISO8601>"
  - phase: 1
    status: complete
    started: "<ISO8601>"
    completed: "<ISO8601>"
```

Write the updated manifest back to `audit/{date}-{n}/manifest.yaml`. Do not carry manifest content in memory — write it back immediately after updating.

Phase 2 is the step-2 human-decision gate, where the human reviews the recon plan and approves, modifies, or cancels the proposed scope.

## Phase 2: Step-2 Human-Decision Gate

Phase 2 is `type: human` (`step: step2-decision` per `audit-pipeline.yaml`) — no subagent is dispatched. The orchestrator runs this step in the main conversation thread, reading `templates/review/audit-step2-decision.md` and walking the human through three sequential decisions. The decision record is written to `audit/{date}-{n}/gates/step2-decision.md`.

### Main-thread dispatch (no subagent)

`type: human` means the orchestrator runs Phase 2 in the main conversation thread, not by dispatching a subagent via the Task tool. This is the same convention the praxis review-pipeline.yaml uses for its human-decision step — the orchestrator reads the template script, presents its surfaces to the human, and records the responses. The template the orchestrator reads is `review/audit-step2-decision.md`; its three sequential `## Decision N:` sections drive the dialogue in order.

Before opening the dialogue, present the recon plan's markdown rendering (`audit/{date}-{n}/recon-plan.md`) to the human as the primary review surface. Do not summarise the plan — show the `.md` file's content verbatim so the human has the full plan in front of them during each decision.

### Three sequential decisions

The `audit-step2-decision.md` template defines three decisions in order:

1. **Decision 1: Areas** — the human approves the proposed area split, modifies it (split/merge/rename/add/remove), or cancels the audit. Options: `APPROVE` / `MODIFY` / `CANCEL`.

2. **Decision 2: Categories per Area** — the human approves the per-area category assignments, modifies them (add/remove categories for one or more areas), or cancels. Options: `APPROVE` / `MODIFY` / `CANCEL`.

3. **Decision 3: Effort Estimates** — the human approves the per-area effort estimates, adjusts them, or cancels. Options: `APPROVE` / `ADJUST` / `CANCEL`.

Do not compress the three decisions into one prompt. Walk them sequentially, waiting for the human's response to each before presenting the next. The `audit-step2-decision.md` template's `### Response Format (Decision N)` sections define the expected reply format for each.

### Recording the decision

After all three decisions are complete (and none is a cancellation), write the combined decision to `audit/{date}-{n}/gates/step2-decision.md`. The decision file captures: the approved area list, the approved category assignments per area, the approved effort estimates, and the human's raw response text for each of the three decisions. The orchestrator writes this file from the dialogue transcript; it does not re-dispatch an agent to produce it.

### Manifest update after Phase 2

After Phase 2 completes (non-cancelled), update the manifest:

```yaml
scope:
  source: recon-proposed  # or human-supplied if scope arg was given at invocation
  argument: null  # or the scope argument string
  areas:
    - name: <area-slug>
      path: <approved path>
      categories: [<approved category-id list>]
      cross_cutting: true | false
      effort_estimate: low | medium | high
gates:
  - gate: human-decision-step2
    status: approved | revised
    timestamp: "<ISO8601>"
    decision_path: gates/step2-decision.md
phases:
  - phase: 2
    status: complete
    started: "<ISO8601>"
    completed: "<ISO8601>"
```

The `scope.areas` array is populated from the human's Decision 1 + Decision 2 outcomes — it is not filled by Phase 0 or Phase 1. The recon plan proposes; the human decides; Phase 2 is where the approved scope becomes canonical.

If the human modified areas or categories (MODIFY responses), update `audit/{date}-{n}/recon-plan.yaml` to reflect the approved plan before writing the manifest. The manifest's `scope.areas` must match the approved plan byte-for-byte.

### Cancellation path

If the human cancels at any of the three decisions, the orchestrator:

1. Updates `manifest.status` to `aborted`.
2. Records the cancellation timestamp in the manifest `phases` array entry for Phase 2.
3. Writes the partial decision to `audit/{date}-{n}/gates/step2-decision.md` (recording which decision triggered the cancellation and the human's rationale).
4. Stops. No Phase 3 finder wave is dispatched.

Cancellation is a documented endpoint, not an error. The audit folder remains on disk with whatever baseline and recon artefacts were produced before the cancellation — future audit runs can reference them.

Phase 3 is the finder wave — parallel per-area-per-category dispatch. See `audit-4-1`.

## Phase 3: Finder Wave

Phase 3 dispatches one finder subagent per (area, category) pair using `step: finder`, `model: sonnet`, and the prompt at `generator/audit-finder.md`. This is the pipeline's parallel fan-out phase: the orchestrator iterates the approved area list loaded from `manifest.scope.areas`, and for each area dispatches one finder per category in a single Task-tool wave. The orchestrator dispatches pipeline steps in waves — spawning subagents via the Task tool, all in the same message, then waiting for all to complete before proceeding — per the wave-based parallel dispatch discipline in `.frameworks/praxis/routes/work-next/SKILL.md` (locate via: `rg -n 'spawns one first-level subagent per task via the Task tool'`). The orchestrator does not read handoff artifact content; it verifies the handoff file exists, extracts metadata, and passes the path to downstream steps — per the paths-not-content discipline in `.frameworks/praxis/routes/work-next/SKILL.md` (locate via: `rg -n 'You do not read handoff artifact content'`).

### Read the recon plan from the manifest

Before dispatching any finder, re-read `audit/{date}-{n}/manifest.yaml` from disk. Do not carry manifest content in memory from Phase 2 — re-read it fresh at this phase boundary. Walk `scope.areas[]` and for each entry record:

- `name` — the area slug (e.g., `react-editor-fields`)
- `path` — the directory path the finder is scoped to (e.g., `src/components/fields/`)
- `categories[]` — the list of category IDs approved for this area (e.g., `[dead-code, barrel-files, comments]`)

These three sub-fields drive the enumeration of (area, category) pairs. The structure of each area entry in the manifest's `scope.areas` mirrors the recon plan's approved output:

```yaml
scope:
  areas:
    - name: <slug>
      path: <directory glob or path>
      categories: [<catalogue id>, ...]
      cross_cutting: <bool>
      effort_estimate: low | medium | high
      reasoning: <narrative>
```

The `name` and `path` sub-fields come from the recon plan (Phase 1) as approved or modified by the Phase 2 human-decision gate. The `categories` sub-field reflects the Decision 2 outcome. Each (area, category) pair becomes one Task tool call in Phase 3.

### Per-area dispatch wave

For each area in `scope.areas`, build one Task tool call per category. All Task calls for the area go in a single assistant message — this is the **sequential-across-areas, parallel-within-area** discipline. Within one area's wave, all finders run in parallel; the orchestrator does not advance to the next area until the current area's wave is complete.

This batching discipline is necessary because the total number of finder agents can be large (e.g., 5 areas × 14 categories = 70 finders). The Task tool's parallel-dispatch practical cap is approximately 10–20 per message; batching by area keeps each wave within that limit and makes the dispatch traceable in the manifest one area at a time.

Each Task call passes:

- `subagent_type: "coding"` (the standard generator subagent type for this project)
- The literal absolute working-directory path: `/data/projects/wp-component-editor/`
- The area path from `manifest.scope.areas[].path` (e.g., `src/components/fields/`)
- The category id from `manifest.scope.areas[].categories[]` (e.g., `dead-code`)
- An instruction to read the prompt at `templates/generator/audit-finder.md` and follow it
- A note that the project's TypeScript LSP server is available and is the default evidence mechanism for symbol-usage claims in `.ts`/`.tsx` files — the finder loads the `LSP` tool via ToolSearch (`select:LSP`) if it is not already in its tool list and follows `audit-finder.md` § LSP Code Intelligence

The finder is dispatched once per (area, category) pair. It reads its catalogue entry, runs its pre-filter, applies intent judgment, and writes structured findings to `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`. The orchestrator waits for the full wave to complete before advancing to the next area.

### Pre-filter delegation

Each finder reads its own catalogue entry at `.frameworks/praxis/routes/audit/categories/{category}.md` and runs its own `## Deterministic pre-filter` command scoped to the assigned area path. **The orchestrator does NOT run any pre-filter command.** This division of labour is the central design choice of the finder wave: the orchestrator is catalogue-agnostic — it dispatches by (area, category) pair and verifies handoff existence. The finder is the catalogue-specialist — it reads the category entry, executes the pre-filter, applies the `## Prompt fragment` judgment, and honours the `## Do NOT flag` negative-instruction list. This design lets the catalogue grow (new categories, updated pre-filter commands) without requiring any change to this SKILL prose.

### Handoff verification

After each finder completes, verify the handoff file exists at:

```bash
cd /data/projects/wp-component-editor/
ls .context/praxis/audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md
```

The orchestrator does NOT read the handoff content. Verifying path existence is the completion signal — the file's presence confirms the finder dispatched and wrote its output. The orchestrator does not inspect `findings:` count, severity, or content to decide whether to advance.

A finder that found no candidates writes `findings: []` with a `notes` entry per `generator/audit-finder.md`'s empty pre-filter handling. From the orchestrator's perspective, this is an identical completion signal: the file exists, the wave is complete. The orchestrator's behaviour is unchanged whether the handoff contains twenty findings or zero — verify the file exists, append the manifest entry, advance.

If a handoff file is absent after a finder completes, do not advance to the next area. Re-dispatch the missing finder or surface the failure to the user before proceeding.

### Manifest update

After each finder's handoff lands (existence confirmed), append one entry to `agents_dispatched`:

```yaml
agents_dispatched:
  - agent_id: finder-{area}-{category}
    role: finder
    area: {area}
    category: {category}
    handoff: areas/{area}/handoffs/finder-{category}.md
    status: complete
```

For example, a finder dispatched for area `react-editor` and category `comments` produces:

```yaml
  - agent_id: finder-react-editor-comments
    role: finder
    area: react-editor
    category: comments
    handoff: areas/react-editor/handoffs/finder-comments.md
    status: complete
```

The `agent_id` follows the pattern `finder-{area}-{category}`. The `handoff` field is the relative path under `audit/{date}-{n}/`; the `status` field is set to `complete` once the orchestrator verifies the handoff file exists.

Write the updated manifest back to `audit/{date}-{n}/manifest.yaml` after each finder wave completes. Do not batch manifest updates across areas — write after each area's wave so the manifest reflects the audit's progress in real time.

After all areas' waves complete, append a `phases` entry:

```yaml
phases:
  - phase: 3
    status: complete
    started: "<ISO8601>"
    completed: "<ISO8601>"
```

Phase 4 is the verifier pass — one verifier per completed finder, reading findings plus cited evidence to verify, contradict, or mark uncertain each finding.

## Phase 4: Verifier Pass

Phase 4 dispatches one verifier subagent per completed finder using `step: verifier`, `model: sonnet`, and the prompt at `generator/audit-verifier.md`. The orchestrator iterates `agents_dispatched[]` filtered to `role: finder` and `status: complete`, and for each completed finder dispatches one verifier. The orchestrator dispatches verifiers in waves — spawning subagents via the Task tool, all in the same message, then waiting for all to complete before proceeding — per the wave-based parallel dispatch discipline in `.frameworks/praxis/routes/work-next/SKILL.md` (locate via: `rg -n 'spawns one first-level subagent per task via the Task tool'`). The orchestrator does not read verifier handoff artifact content; it verifies the handoff file exists, extracts metadata, and passes the path to downstream steps — per the paths-not-content discipline in `.frameworks/praxis/routes/work-next/SKILL.md` (locate via: `rg -n 'You do not read handoff artifact content'`).

### Read completed finders from the manifest

Before dispatching any verifier, re-read `audit/{date}-{n}/manifest.yaml` from disk. Do not carry manifest content in memory from Phase 3 — re-read it fresh at this phase boundary. Walk `agents_dispatched[]` and filter to entries where `role: finder` and `status: complete`. For each matching entry record:

- `area` — the area slug (e.g., `react-editor-fields`)
- `category` — the category id (e.g., `dead-code`)
- `handoff` — the finder handoff path (e.g., `areas/react-editor-fields/handoffs/finder-dead-code.md`)

These three sub-fields drive the enumeration of (area, category) pairs for verifier dispatch. Each completed finder produces exactly one verifier Task call.

### Per-area verifier dispatch wave

For each area in the filtered finder list, build one Task tool call per completed finder in that area. All Task calls for the area go in a single assistant message — this is the **sequential-across-areas, parallel-within-area** discipline, carried forward from Phase 3 with the same rationale (Task-tool practical cap approximately 10–20 per message; per-area batching keeps each wave manageable and makes dispatch traceable in the manifest one area at a time).

Each Task call passes:

- `subagent_type: "coding"` (the standard generator subagent type for this project)
- The literal absolute working-directory path: `/data/projects/wp-component-editor/`
- The finder handoff path (`audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`) — this is the verifier's primary input
- The category id (so the verifier reads the correct catalogue entry at `.frameworks/praxis/routes/audit/categories/{category}.md` for deterministic-check delegation)
- An instruction to read the prompt at `templates/generator/audit-verifier.md` and follow it
- A note that the project's TypeScript LSP server is available — the verifier re-runs cited LSP operations (e.g., `findReferences`) as deterministic checks per `audit-verifier.md` § LSP Code Intelligence, loading the `LSP` tool via ToolSearch (`select:LSP`) if it is not already in its tool list

The orchestrator waits for the full area wave to complete before advancing to the next area.

### Deterministic-checks-first, source-re-read fallback

Each verifier reads its own catalogue entry at `.frameworks/praxis/routes/audit/categories/{category}.md` to check whether the category has a `## Deterministic pre-filter` command. **The orchestrator does NOT run pre-filter commands; each verifier runs its own.** If the category supplies an executable pre-filter command, the verifier re-runs it to confirm or contradict the finder's deterministic evidence — comparing the live tool output against the finder's `evidence.deterministic` field. If the pre-filter is `none`, the verifier falls back to re-reading the source files the finder cited (±10 lines of context around each cited location). For TypeScript symbol-usage findings, the LSP server is part of this deterministic layer: the verifier re-runs the cited LSP operation (typically `findReferences` at the cited identifier position) and compares the live output against the finder's `tool: lsp` evidence. This division of labour is carried forward from Phase 3's pre-filter-delegation design choice: the orchestrator is catalogue-agnostic; the verifier is the catalogue-specialist for this step.

### Three-verdict discipline

Each finding in the verifier's output is assigned one of three verdicts:

- `verified` — evidence checks out; pre-filter (if applicable) confirms; cited code matches the finder's claim.
- `contradicted` — evidence is wrong, the cited code does not match, or the pre-filter result contradicts the finding. **Contradicted findings are dropped from the verifier output entirely** — they do not flow forward to Phase 5 (vertical synthesis).
- `uncertain` — evidence is partially supportive but inconclusive; the verifier downgrades `confidence` by one level (high → medium, medium → low) and carries the finding forward with a `verifier_notes` entry explaining the uncertainty.

Verified findings flow forward unchanged. Uncertain findings flow forward with downgraded confidence. Contradicted findings are omitted from the verifier output and do not reach synthesis.

### Verifier output is the area's authoritative findings

The verifier's handoff at `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` **replaces** the finder's raw output as the area's authoritative findings for the category. The finder file (`audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`) is preserved on disk for audit trail — the verifier does NOT delete or modify it. Phase 5 (vertical synthesis) consumes only the verifier output files; it does not read finder files directly. The verifier may also append a `coverage_gaps:` list naming pre-filter candidates the finder did not flag — the orchestrator does not interact with coverage_gaps directly; it is a signal for the synthesis layer.

### Handoff verification

After each verifier completes, verify the handoff file exists at:

```bash
cd /data/projects/wp-component-editor/
ls .context/praxis/audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md
```

The orchestrator does NOT read the verifier's handoff content. Path existence is the completion signal — the file's presence confirms the verifier dispatched and wrote its output. The orchestrator does not inspect `findings:` count, verdict distribution, or content to decide whether to advance.

A finder that wrote `findings: []` produces a verifier that also writes `findings: []` with a `verifier_notes` entry confirming the empty result was checked. From the orchestrator's perspective, this is an identical completion signal: the file exists, the wave is complete. The orchestrator's behaviour is unchanged whether the verifier handoff contains twenty surviving findings or zero.

If a handoff file is absent after a verifier completes, do not advance to the next area. Re-dispatch the missing verifier or surface the failure to the user before proceeding.

### Manifest update

After each verifier's handoff lands (existence confirmed), append one entry to `agents_dispatched`:

```yaml
agents_dispatched:
  - agent_id: verifier-{area}-{category}
    role: verifier
    area: {area}
    category: {category}
    handoff: areas/{area}/handoffs/verifier-{category}.md
    status: complete
```

For example, a verifier dispatched for area `react-editor-fields` and category `dead-code` produces:

```yaml
  - agent_id: verifier-react-editor-fields-dead-code
    role: verifier
    area: react-editor-fields
    category: dead-code
    handoff: areas/react-editor-fields/handoffs/verifier-dead-code.md
    status: complete
```

Write the updated manifest back to `audit/{date}-{n}/manifest.yaml` after each verifier wave completes. Do not batch manifest updates across areas — write after each area's wave so the manifest reflects the audit's progress in real time.

After all verifier waves complete, append a `phases` entry:

```yaml
phases:
  - phase: 4
    status: complete
    started: "<ISO8601>"
    completed: "<ISO8601>"
```

Phase 5 is the vertical synthesis pass — one synthesis subagent per area, consuming the verifier outputs as its authoritative finding set.

## Phase 5: Vertical Synthesis

Phase 5 dispatches one vertical-synthesis subagent per area using `step: vertical-synthesis`, `model: sonnet`, and the prompt at `generator/audit-synthesis-vertical.md`. The orchestrator iterates the manifest's `scope.areas` array (the human-approved post-Phase-2 area list) and dispatches one vertical-synthesis Task call per area in a single wave. The orchestrator dispatches synthesis subagents in waves per the wave-based parallel dispatch discipline in `.frameworks/praxis/routes/work-next/SKILL.md` (locate via: `rg -n 'spawns one first-level subagent per task via the Task tool'`). The orchestrator does not read vertical-synthesis handoff artifact content; it verifies the handoff file exists, extracts metadata, and passes the path to downstream steps — per the paths-not-content discipline in `.frameworks/praxis/routes/work-next/SKILL.md` (locate via: `rg -n 'You do not read handoff artifact content'`). Vertical synthesis is the first map layer over the verified findings: it maps area by area, abstracting the verifier outputs into an area-level narrative that the horizontal-synthesis agents (Phase 6) and the overview agent (Phase 8) consume. The verified findings never reach Phase 6 or Phase 8 directly — only the vertical synthesis outputs do.

### Read verifier outputs from the manifest

Before dispatching any vertical-synthesis subagent, re-read `audit/{date}-{n}/manifest.yaml` from disk. Do not carry manifest content in memory from Phase 4 — re-read it fresh at this phase boundary. Walk `agents_dispatched[]` and filter to entries where `role: verifier` and `status: complete`. For each matching entry, confirm the verifier handoff file exists on disk at `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md`. The orchestrator does NOT read those verifier handoff files — it verifies their existence only. This is the paths-not-content discipline applied at the phase boundary: the orchestrator confirms the input layer is ready before dispatching the synthesis wave, without reading the content that synthesis subagents will consume.

If a verifier handoff file is absent (a Phase 4 dispatch gap), do not advance to Phase 5. Surface the missing verifier to the user and re-dispatch the affected verifier before starting the vertical-synthesis wave.

### Per-area vertical-synthesis dispatch wave

For each area in `scope.areas`, build one Task tool call. All Task calls for the wave go in a single assistant message — wave-based parallel dispatch. Unlike Phase 3 and Phase 4 (which batched sequentially across areas to stay within the Task-tool cap), Phase 5 dispatches one Task call per area and all areas go in a single wave. Area count for typical audits is 3–7; this is well within the Task-tool practical cap of approximately 10–20 per message. For larger audits where area count exceeds ~10, batch by chunks of areas (e.g., two waves of 5 each) rather than one single wave.

Each Task call passes:

- `subagent_type: "coding"` (the standard generator subagent type for this project)
- The literal absolute working-directory path: `/data/projects/wp-component-editor/`
- The area name (so the synthesis subagent can locate `audit/{date}-{n}/areas/{area}/handoffs/` and write to `audit/{date}-{n}/syntheses/vertical/{area}.md`)
- The audit-folder path identifier (e.g., `.context/praxis/audit/{date}-{n}/`) so the subagent can resolve all relative paths without ambiguity
- An instruction to read the prompt at `templates/generator/audit-synthesis-vertical.md` and follow it

The vertical-synthesis subagent reads ALL verifier handoffs for its assigned area (`audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` — one file per category). It does NOT read raw finder output. Its scope is strictly one area; cross-area synthesis is the horizontal-synthesis agent's responsibility.

### Handoff verification

After the wave returns, verify each vertical-synthesis output file exists:

```bash
cd /data/projects/wp-component-editor/
ls .context/praxis/audit/{date}-{n}/syntheses/vertical/{area}.md
```

The orchestrator does NOT read the synthesis content. Path existence is the completion signal. If a synthesis file is missing for any area, that is a dispatch failure — re-dispatch the affected vertical-synthesis subagent before advancing to Phase 6. The orchestrator's behaviour is unchanged whether the synthesis contains two structural patterns or ten: verify the file exists, append the manifest entry, advance.

### Manifest update

After each vertical-synthesis subagent's handoff lands (existence confirmed), append one entry to `agents_dispatched`:

```yaml
agents_dispatched:
  - agent_id: vertical-synthesis-{area}
    role: vertical-synthesis
    area: {area}
    handoff: syntheses/vertical/{area}.md
    status: complete
```

For example, a vertical-synthesis subagent dispatched for area `react-editor-fields` produces:

```yaml
  - agent_id: vertical-synthesis-react-editor-fields
    role: vertical-synthesis
    area: react-editor-fields
    handoff: syntheses/vertical/react-editor-fields.md
    status: complete
```

Write the updated manifest back to `audit/{date}-{n}/manifest.yaml` after the vertical-synthesis wave completes. After all vertical-synthesis subagents complete, append a `phases` entry:

```yaml
phases:
  - phase: 5
    status: complete
    started: "<ISO8601>"
    completed: "<ISO8601>"
```

Phase 6 is the horizontal synthesis pass — one synthesis subagent per cross-cutting category, reading only the relevant sections of the vertical synthesis outputs (never raw findings).

## Phase 6: Horizontal Synthesis

Phase 6 dispatches one horizontal-synthesis subagent per category that the recon plan flagged as cross-cutting, using `step: horizontal-synthesis`, `model: sonnet`, and the prompt at `generator/audit-synthesis-horizontal.md`. The orchestrator derives the cross-cutting category set from the manifest's `scope.areas[]`, then dispatches one Task call per cross-cutting category in a single wave. The orchestrator dispatches horizontal-synthesis subagents per the wave-based parallel dispatch discipline in `.frameworks/praxis/routes/work-next/SKILL.md` (locate via: `rg -n 'spawns one first-level subagent per task via the Task tool'`). The orchestrator does not read horizontal-synthesis handoff artifact content; it verifies the handoff file exists, extracts metadata, and passes the path to downstream steps — per the paths-not-content discipline in `.frameworks/praxis/routes/work-next/SKILL.md` (locate via: `rg -n 'You do not read handoff artifact content'`). Horizontal synthesis is the second map layer: it reads only the vertical synthesis outputs (never raw verifier or finder output), mapping category by category across areas. The map-then-map-then-reduce discipline is preserved: vertical synthesis maps by area → horizontal synthesis maps by cross-cutting category → Phase 8 overview reduces all synthesis outputs into the final picture.

### Identify cross-cutting categories from the recon plan

Before dispatching any horizontal-synthesis subagent, re-read `audit/{date}-{n}/manifest.yaml` from disk. Do not carry manifest content in memory from Phase 5 — re-read it fresh at this phase boundary. The `cross_cutting` flag is stored at the **area** level in `scope.areas[]` (not at the category level). Each area entry carries a `cross_cutting: true | false` boolean. The orchestrator derives the cross-cutting category set by collecting the union of `categories[]` from all areas where `cross_cutting: true`. For example, if areas `react-editor-fields` and `react-editor-core` both carry `cross_cutting: true`, every category assigned to either area is a candidate for horizontal synthesis. Deduplicate the union — a category that appears in two cross-cutting areas generates one horizontal-synthesis dispatch, not two.

The recon-plan YAML shape that the orchestrator reads at this step:

```yaml
scope:
  areas:
    - name: react-editor-fields
      categories: [dead-code, barrel-files, error-handling-theater]
      cross_cutting: true
    - name: react-editor-core
      categories: [dead-code, comments, lessons-compliance]
      cross_cutting: true
    - name: php-free-plugin
      categories: [error-handling-theater, comments]
      cross_cutting: false
```

From this shape, the derived cross-cutting category set is the union of categories from `react-editor-fields` and `react-editor-core`: `{dead-code, barrel-files, error-handling-theater, comments, lessons-compliance}`. Categories from `php-free-plugin` are excluded because its `cross_cutting` flag is false.

### Per-category horizontal-synthesis dispatch wave

For each category in the derived cross-cutting set, build one Task tool call. All Task calls for the wave go in a single assistant message — wave-based parallel dispatch. Cross-cutting category count for typical audits is 2–6; this is within the Task-tool practical cap. For larger audits where the cross-cutting category count exceeds ~10, batch in chunks.

Each Task call passes:

- `subagent_type: "coding"` (the standard generator subagent type for this project)
- The literal absolute working-directory path: `/data/projects/wp-component-editor/`
- The category id (so the synthesis subagent knows which sections of which vertical syntheses to read)
- The audit-folder path identifier (e.g., `.context/praxis/audit/{date}-{n}/`) so the subagent can resolve all relative paths
- The list of in-scope area names for this category — specifically the areas where this category was applied AND where `cross_cutting: true`. This scopes the subagent's reads to the relevant vertical synthesis files (`audit/{date}-{n}/syntheses/vertical/{area}.md`) for each such area
- An instruction to read the prompt at `templates/generator/audit-synthesis-horizontal.md` and follow it

The horizontal-synthesis subagent reads ONLY the relevant sections of the vertical synthesis files for its assigned category. It does NOT read raw finder output or raw verifier output. Each horizontal-synthesis subagent is dispatched independently per category; cross-category synthesis is the overview agent's job (Phase 8).

### No-op handling for zero cross-cutting categories

If no areas carry `cross_cutting: true` (for example, a single-area audit or an audit where all areas are bounded PHP surfaces), the derived cross-cutting category set is empty. Phase 6 is then a no-op: the orchestrator skips the dispatch wave entirely, appends a `phases` entry recording the no-op, and advances to Phase 7. This is correct behaviour, not a broken Phase 6. The manifest entry makes the no-op state explicit:

```yaml
phases:
  - phase: 6
    status: complete
    started: "<ISO8601>"
    completed: "<ISO8601>"
    notes: "No cross-cutting categories in recon plan; no horizontal-synthesis dispatch"
```

An evaluator that flags an empty Phase 6 as broken has not read this sub-section — the no-op case is documented and expected.

### Handoff verification

After the wave returns, verify each horizontal-synthesis output file exists:

```bash
cd /data/projects/wp-component-editor/
ls .context/praxis/audit/{date}-{n}/syntheses/horizontal/{category}.md
```

The orchestrator does NOT read the synthesis content. Path existence is the completion signal. If a synthesis file is missing for any dispatched category, re-dispatch the affected horizontal-synthesis subagent before advancing to Phase 7.

### Manifest update

After each horizontal-synthesis subagent's handoff lands (existence confirmed), append one entry to `agents_dispatched`:

```yaml
agents_dispatched:
  - agent_id: horizontal-synthesis-{category}
    role: horizontal-synthesis
    category: {category}
    handoff: syntheses/horizontal/{category}.md
    status: complete
```

For example, a horizontal-synthesis subagent dispatched for category `lessons-compliance` produces:

```yaml
  - agent_id: horizontal-synthesis-lessons-compliance
    role: horizontal-synthesis
    category: lessons-compliance
    handoff: syntheses/horizontal/lessons-compliance.md
    status: complete
```

Write the updated manifest back to `audit/{date}-{n}/manifest.yaml` after the horizontal-synthesis wave completes (or after the no-op case). After all horizontal-synthesis subagents complete (or after skipping for the no-op case), append a `phases` entry:

```yaml
phases:
  - phase: 6
    status: complete
    started: "<ISO8601>"
    completed: "<ISO8601>"
```

Phase 7 is the main-thread synthesis-review human-decision gate; the human reviews both vertical and horizontal synthesis outputs before the overview is generated.

## Phase 7: Synthesis-Review Gate

Phase 7 is `type: human` (`step: synthesis-review` per `audit-pipeline.yaml`) — no subagent is dispatched. The orchestrator runs this step in the main conversation thread, reading `templates/review/audit-synthesis-review-decision.md` and presenting the synthesis outputs to the human. The gate is default-on for v1. This is the same `type: human` shape as Phase 2 (the step-2 gate, the canonical `type: human` precedent in this route) — the orchestrator-side mechanics are identical: read the gate template; substitute placeholders; present to the human in the main thread; record the decision to a `gates/` file; update the manifest. The gate-specific differences are: the template file, the decision option semantics (PROCEED / REQUEST_REVISION / CANCEL), and what gets re-dispatched on revision (synthesis agents rather than the recon agent). The orchestrator does not read synthesis content during this gate; it collects synthesis file paths and passes them into the template's placeholders — per the paths-not-content discipline in `.frameworks/praxis/routes/work-next/SKILL.md` (locate via: `rg -n 'You do not read handoff artifact content'`).

### Read synthesis outputs from the manifest

Before presenting the gate dialogue, re-read `audit/{date}-{n}/manifest.yaml` from disk. Do not carry manifest content in memory from Phase 6 — re-read it fresh at this phase boundary. Walk `agents_dispatched[]` and filter to entries where `role: vertical-synthesis` and `status: complete` — collect the list of vertical-synthesis handoff paths (e.g., `syntheses/vertical/react-editor-fields.md`). Also filter to entries where `role: horizontal-synthesis` and `status: complete` — collect the horizontal-synthesis handoff paths (e.g., `syntheses/horizontal/lessons-compliance.md`). If Phase 6 was a no-op (zero cross-cutting categories), the horizontal-synthesis list will be empty; this is expected and the gate proceeds with vertical paths only.

The orchestrator does NOT read the synthesis file contents. It collects the paths from the manifest and passes them as listed paths into the gate template's placeholders. The synthesis outputs are the human's review material — not the orchestrator's.

### Present the gate dialogue

The orchestrator reads `templates/review/audit-synthesis-review-decision.md` and substitutes the collected synthesis paths into the template's placeholders. The template's `Decision 1: Synthesis Review` section provides two placeholder lists to populate:

- Vertical syntheses (one per area): `audit/{date}-{n}/syntheses/vertical/*.md` — list each area's vertical synthesis path with a one-line summary prompt for the human to fill.
- Horizontal syntheses (one per cross-cutting category): `audit/{date}-{n}/syntheses/horizontal/*.md` — list each category's horizontal synthesis path, or indicate "No horizontal syntheses — Phase 6 was a no-op" if the list is empty.

Present this substituted script to the human in the main conversation thread. The human reviews the listed synthesis paths and responds with one of three options:

- **PROCEED** — advance to Phase 8 (overview generation)
- **REQUEST_REVISION** — re-dispatch one or more named synthesis agents with a scoped revision note
- **CANCEL** — abort the audit; no overview is generated

### Record the decision

After the human responds, the orchestrator writes the human's response to `audit/{date}-{n}/gates/synthesis-review.md`. The orchestrator maps the template's decision-option vocabulary to the manifest status values: PROCEED → `status: approved`; REQUEST_REVISION → `status: revised`; CANCEL → `status: cancelled`. Append a `gates` entry to the manifest:

```yaml
gates:
  - gate: synthesis-review
    status: approved | revised | cancelled
    timestamp: <ISO8601>
    decision_path: gates/synthesis-review.md
```

For example, when the human responds PROCEED:

```yaml
  - gate: synthesis-review
    status: approved
    timestamp: 2026-05-12T14:30:00Z
    decision_path: gates/synthesis-review.md
```

Write the updated manifest back to `audit/{date}-{n}/manifest.yaml` immediately after recording the decision.

### Handle REQUEST_REVISION

If the human responds REQUEST_REVISION, the human names one or more synthesis files to revise and provides a scoped revision note. The orchestrator re-dispatches the named synthesis agents using the same step types as in Phase 5 and Phase 6 (per the wave-based parallel dispatch discipline in `.frameworks/praxis/routes/work-next/SKILL.md`, locate via: `rg -n 'spawns one first-level subagent per task via the Task tool'`). Each revision dispatch appends the human's revision note to the prompt context. The revised synthesis subagents overwrite the originals at their canonical paths (`audit/{date}-{n}/syntheses/vertical/{area}.md` or `audit/{date}-{n}/syntheses/horizontal/{category}.md`). After all named revisions complete and their paths are verified to exist, the orchestrator advances directly to Phase 8 — the gate does NOT fire again. Per `templates/review/audit-synthesis-review-decision.md` § After the Decision: "the gate does not fire again — the orchestrator advances directly to Phase 8 with the updated outputs."

The manifest `gates` entry records `status: revised` for REQUEST_REVISION outcomes. The post-revision synthesis paths are the same as the pre-revision paths (overwritten in place) — the overview agent will read the updated synthesis files at the same paths.

### Handle CANCEL

If the human responds CANCEL, the orchestrator:

1. Writes the cancellation to `audit/{date}-{n}/gates/synthesis-review.md` (recording the human's rationale).
2. Updates `manifest.status` to `aborted`.
3. Appends the Phase 7 `phases` entry with `status: complete` (Phase 7 ran; the audit was cancelled at this gate).
4. Stops. No Phase 8 overview is generated.

Cancellation is a documented endpoint, not an error. The audit folder remains on disk with all prior artefacts preserved — the synthesis layer and its inputs are available for review or reference.

### Manifest update for Phase 7

After the gate completes (any of the three outcomes — PROCEED, REQUEST_REVISION, or CANCEL), append a `phases` entry:

```yaml
phases:
  - phase: 7
    status: complete
    started: <ISO8601>
    completed: <ISO8601>
```

For REQUEST_REVISION, the `completed` timestamp reflects when all revision dispatches returned and the revised synthesis files were verified. Write the updated manifest back to `audit/{date}-{n}/manifest.yaml`.

Phase 8 is the overview pass — one overview subagent dispatched against the synthesis outputs (vertical and horizontal) to produce the audit's final `overview.md` with the three-section spine.

## Phase 8: Overview

Phase 8 dispatches a single overview subagent using `step: overview`, `model: sonnet`, and the prompt at `generator/audit-overview.md`. The orchestrator dispatches one Task call — a degenerate wave-of-one — per the wave-based parallel dispatch discipline in `.frameworks/praxis/routes/work-next/SKILL.md` (locate via: `rg -n 'spawns one first-level subagent per task via the Task tool'`). The orchestrator does not read synthesis content; it passes synthesis file paths to the subagent at dispatch time and verifies the output file exists after return — per the paths-not-content discipline in `.frameworks/praxis/routes/work-next/SKILL.md` (locate via: `rg -n 'You do not read handoff artifact content'`). Phase 8 is the **reduce** step in the map-then-map-then-reduce pipeline: Phase 5 mapped findings to per-area vertical syntheses; Phase 6 mapped relevant sections of vertical syntheses to per-category horizontal syntheses; Phase 8 reduces both synthesis layers into a single overview. The overview subagent reads NO raw findings — its inputs are the synthesis outputs only, one map above the raw findings layer.

### Map-then-map-then-reduce framing

The three-phase synthesis arc terminates here. Phase 5 (vertical synthesis) mapped verifier findings by area. Phase 6 (horizontal synthesis) mapped by cross-cutting category across the vertical syntheses. Phase 8 (overview) reduces both axes into the audit's final decision aid at `audit/{date}-{n}/overview.md`. This reduce step is structurally distinct from Phases 5 and 6 (single agent, not a fan-out wave) and from Phase 7 (subagent dispatch, not a human-decision step). The map-then-map-then-reduce shape is the core quality mechanism: the overview sees no raw findings, only synthesis-layer abstractions that have already absorbed and noise-filtered the raw signal.

### Read synthesis outputs from the manifest

Before dispatching the overview subagent, re-read `audit/{date}-{n}/manifest.yaml` from disk. Do not carry manifest content in memory from Phase 7 — re-read it fresh at this phase boundary. Walk `agents_dispatched[]` and collect:

- All entries where `role: vertical-synthesis` and `status: complete` — these supply the `audit/{date}-{n}/syntheses/vertical/{area}.md` paths.
- All entries where `role: horizontal-synthesis` and `status: complete` — these supply the `audit/{date}-{n}/syntheses/horizontal/{category}.md` paths.

The orchestrator does NOT read these synthesis files. It compiles the path list and passes it to the overview subagent at dispatch time. The subagent will read the files directly as its primary inputs.

### Dispatch the overview subagent

One Task tool call. Pass:

- `subagent_type: "coding"` (the standard generator subagent type for this project)
- The literal absolute working-directory path: `/data/projects/wp-component-editor/`
- The audit-folder path (e.g., `.context/praxis/audit/{date}-{n}/`) so the subagent can locate synthesis files and write to `overview.md`
- The list of synthesis paths — all vertical-synthesis paths (`audit/{date}-{n}/syntheses/vertical/{area}.md` per area) plus all horizontal-synthesis paths (`audit/{date}-{n}/syntheses/horizontal/{category}.md` per category) — so the subagent knows which synthesis files to read without scanning the directory
- An instruction to read the prompt at `templates/generator/audit-overview.md` and follow it

The overview subagent reads the synthesis files and produces `audit/{date}-{n}/overview.md` with the three-section spine matching `templates/review/phase-review.md`. The orchestrator waits for the Task call to return before advancing.

### Handoff verification

After the overview subagent completes, verify the output file exists:

```bash
cd /data/projects/wp-component-editor/
ls .context/praxis/audit/{date}-{n}/overview.md
```

The orchestrator does NOT read the overview content. Path existence is the completion signal. The three-section spine compliance is enforced by the `audit-overview.md` prompt at the agent level; the orchestrator's role here is path verification only. If the file is absent, re-dispatch the overview subagent before advancing.

### Three-section spine — downstream consumer contract

The overview's three sections mirror `templates/review/phase-review.md`'s spine byte-for-byte. The downstream consumer — the review-fix template's section parser at `templates/review/review-fix.md` — reads the overview by these exact section headings:

- `## Section 1: Code Findings`
- `## Section 2: Lesson Recommendations`
- `## Section 3: Template Catalogue Recommendations`
- `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`

The `audit-overview.md` prompt enforces this contract at the agent level (the four headings appear verbatim in its Output Format section). The SKILL prose names `templates/review/phase-review.md` as the contract source so future readers understand why the spine is non-negotiable — the downstream section parser consumes it by heading text, and any paraphrase breaks the parse.

### Manifest update and audit completion

After the overview subagent completes and the handoff is verified, append the `agents_dispatched` entry:

```yaml
agents_dispatched:
  - agent_id: overview
    role: overview
    handoff: overview.md
    status: complete
```

Append a `phases` entry for Phase 8:

```yaml
phases:
  - phase: 8
    status: complete
    started: <ISO8601>
    completed: <ISO8601>
```

Update the top-level manifest fields to mark the audit run closed:

```yaml
status: complete
completed: <ISO8601>
```

Write the updated manifest back to `audit/{date}-{n}/manifest.yaml`. The audit run is now complete — `manifest.status` is `complete` and all nine phases are recorded.

After Phase 8 completes and the manifest shows `status: complete`, the audit run is finished. The orchestrator commits the audit folder per the Committing section below.

## Orchestrator Discipline

The audit orchestrator inherits work-next's dispatch discipline verbatim.

**Paths, not content** (`work-next/SKILL.md:101–102`): The subagent reads its own prompt file and context files. The orchestrator passes paths, not file content. This keeps prompt content out of the orchestrator's context window.

**Wave-based parallel dispatch** (`work-next/SKILL.md:287–296`): The orchestrator dispatches pipeline steps in waves. It iterates through phases sequentially. For each phase that involves parallel fan-out (Phases 3, 4, 5, 6), it spawns one subagent per unit (area×category for Phase 3, per-finder for Phase 4, per-area for Phase 5, per-cross-cutting-category for Phase 6) via the Task tool, all in the same message. The orchestrator waits for all subagents in that wave to complete before proceeding. Per-area batching applies when the wave is large.

**What you do not do** (`work-next/SKILL.md:583–592`): You do not read handoff artifact content. You verify the handoff file exists, extract metadata, and pass the path to downstream steps. The audit orchestrator extends this with an additional negative constraint: you do not modify source code under any circumstances. The route is read-only on source; all writes land under `.context/praxis/audit/{date}-{n}/`.

The manifest re-read discipline: do not carry manifest content in memory across phase boundaries. The manifest is on-disk; re-read it before each phase advance so that state accumulated by subagents is visible to you.

## Output Files

A complete audit run produces the following structure under `.context/praxis/`:

```
.context/praxis/audit/{YYYY-MM-DD}-{n}/
├── manifest.yaml              # On-disk audit-run state; orchestrator re-reads as needed
├── baseline/                  # Phase 0 outputs (type-check, lint, build, file inventory, git churn)
├── recon-plan.yaml            # Phase 1 output (canonical form)
├── recon-plan.md              # Phase 1 output (human-readable rendering)
├── gates/
│   ├── step2-decision.md      # Phase 2 human-decision record
│   └── synthesis-review.md    # Phase 7 human-decision record
├── areas/{area}/handoffs/
│   ├── finder-{category}.md   # Phase 3 outputs (per area, per category)
│   └── verifier-{category}.md # Phase 4 outputs (per finder)
├── syntheses/
│   ├── vertical/{area}.md     # Phase 5 outputs (per area)
│   └── horizontal/{category}.md # Phase 6 outputs (per cross-cutting category)
└── overview.md                # Phase 8 output — single overview with three-section spine
```

The `{YYYY-MM-DD}-{n}` suffix: `{n}` is a same-day sequence suffix (1, 2, 3...) computed by listing existing `{YYYY-MM-DD}-*` folders under `.context/praxis/audit/` and incrementing. The first audit on a given day produces `{YYYY-MM-DD}-1`.

The manifest at `audit/{date}-{n}/manifest.yaml` tracks the audit's lifecycle, dispatched agents, and gate decisions. See `.context/praxis/specs/audit-route/spec.md` § Data Models for the full manifest schema.

## What You Do NOT Do

You do not read handoff artifact content. You verify the handoff file exists, extract metadata from the manifest, and pass paths to downstream agents. Reading handoff content directly would bloat the orchestrator's context window and couple the orchestrator to the agent's output format — the manifest is the shared-memory surface.

You do not modify source code. The route is read-only on source; all writes land under `.context/praxis/audit/{date}-{n}/`. A clean run's `git status` shows changes only inside `.context/praxis/audit/{date}-{n}/`.

You do not run finder, verifier, synthesis, or overview agents inline. You dispatch them via the Task tool and verify their handoffs landed. The agents are leaf-level specialists; the orchestrator's role is coordination, not execution.

You do not author overview content from raw findings. The overview agent reads only synthesis outputs — vertical and horizontal. The map-then-map-then-reduce discipline (verified findings → vertical synthesis per area → horizontal synthesis per cross-cutting category → overview) is the core quality mechanism; short-circuiting it degrades the output.

You do not skip the synthesis-review gate. The gate is default-on for v1; if the user wants to skip it, they must explicitly say so at the gate's decision point.

## Committing After Completion

Audit folders are git-tracked by default. When all nine phases complete and the manifest shows `status: complete`, commit the entire audit folder:

```bash
git add -A && git commit -m "$(cat <<'EOF'
[audit]: chore - Audit run {date}-{n} on {scope}

Co-Authored-By: <current model name> <noreply@anthropic.com>
EOF
)"
```

Replace `{date}-{n}` with the audit folder identifier (e.g., `2026-05-12-1`) and `{scope}` with the scope argument or `whole-project` if no scope was supplied. Users who prefer not to track audit output in git can gitignore `.context/praxis/audit/` manually; v1 does not impose ignore.

## Communication Style

Read and follow `.frameworks/praxis/references/communication-style.md`.
