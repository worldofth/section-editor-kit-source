# Generator: audit-4-1 — Phase 3 (Finder Wave) Procedure

You are the generator for `audit-4-1`, the first task of Phase 4. audit-3-3 expanded Phase 1 (recon) and Phase 2 (step-2 gate) procedures in `.frameworks/praxis/routes/audit/SKILL.md`. Your job is to **expand the Phase 3 (finder wave) stub into the full procedure**.

This prompt **adapts** `.context/praxis/templates/generator/skill-implementation.md`. Read the base template first; everything below layers on top.

## Working Directory

All file operations and Bash commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Deliverables

1. **Edit existing**: `.frameworks/praxis/routes/audit/SKILL.md` — expand the `## Phase 3: <name>` section from its stub into the full procedure.

No other files. No edits to Phase 0/1/2 (they are owned by audit-3-2/3-3), no edits to Phase 4+ stubs (audit-4-2 and audit-5-* own them), no edits to routes.md, audit-pipeline.yaml, audit-finder.md template, spec.md, commands.json, or composition-diagram.md.

No reality-test in this task. audit-4-2 will run a single-area finder + verifier reality-test; audit-4-1 is procedure-authoring only.

## Predecessor Output Runtime-Read Protocol (load-bearing)

**This is a load-bearing application of `handoff-runtime-read` (weight 5).** audit-3-3 was the most recent editor of `.frameworks/praxis/routes/audit/SKILL.md`. The latest-predecessor rule applies: audit-3-3's stylistic choices are the most recent precedent and win on ambiguity.

Execute in order:

1. **Read `.context/praxis/specs/audit-route/tasks/audit-3-3/handoffs/generator-result-2.md`** (the passing iteration). Note: how audit-3-3 structured H3 sub-sections inside Phase 1 + Phase 2; how it framed orchestrator-discipline statements; how it cited template paths verbatim; how it laid out manifest-update prose.

2. **`ls .frameworks/praxis/routes/audit/SKILL.md`** to confirm the file is on disk.

3. **Read `.frameworks/praxis/routes/audit/SKILL.md` in full**. Note:
   - Phase 1 + Phase 2 sections as your structural references (Phase 1 dispatches a single subagent and verifies a handoff; your Phase 3 dispatches many subagents in waves and verifies many handoffs)
   - Exact heading text of `## Phase 3: <name>` (case, punctuation — match byte-for-byte in Edit's `old_string`)
   - Exact stub content inside Phase 3 (audit-3-1 wrote the stub; audit-3-3's edit may or may not have changed adjacent context — read the live state, not the briefing)
   - The boundary lines: `## Phase 3: <name>` heading line, `## Phase 4: <name>` heading line — your Edit replaces content between these headings, leaving the headings intact
   - Pin sentence presence near the top (do NOT delete or modify)

4. **Read `.context/praxis/templates/base/audit-pipeline.yaml`** — confirm `finder` step block (step ID, model, prompt path, handoff path).

5. **Read `.context/praxis/templates/generator/audit-finder.md` in full** — the finder agent's prompt. You reference it by path in Phase 3 prose; you also paraphrase what the finder expects from the orchestrator at dispatch time (working-directory, area path, category).

6. **Read `.frameworks/praxis/routes/work-next/SKILL.md`** — locate the two anchors named in `canonical-sources.md`:
   - "Send all `Task` tool calls in **one assistant message**..." — the wave-based parallel dispatch discipline
   - "You do not read handoff artifact content..." — the paths-not-content discipline

   Use grep-content anchors (per L1a convention adopted at Phase 3 review). Do NOT cite work-next by line numbers.

7. **Read `.context/praxis/specs/audit-route/spec.md`** §§ Architecture Overview Phase 3, Requirements (per-area-per-category dispatch, "in parallel waves" plural, orchestrator-never-reads invariant), Data Models (agents_dispatched entry shape).

8. **Read the three static context files**:
   - `generator/predecessor-briefing.md`
   - `generator/canonical-sources.md`
   - `generator/cross-source-parity-table.md`

9. **Read the prescribed lesson**: `.context/praxis/lessons/handoff-runtime-read.md`.

10. **Read handoff templates**: `.context/praxis/templates/handoff/generator-result.md`, `.context/praxis/templates/handoff/process-reflection.md`.

## How to Work

### Step 1: Author the Phase 3 procedure

The expanded `## Phase 3: <name>` section covers, in approximate order:

1. **Opening paragraph**: Phase 3 dispatches one finder subagent per (area, category) pair in parallel waves, using `step: finder`, `model: sonnet`, and `generator/audit-finder.md`. The orchestrator iterates the recon plan's areas (loaded from `manifest.scope.areas`), and for each area dispatches one finder per category in a single Task-tool wave. Cite the work-next paths-not-content discipline as a grep-content anchor (paraphrase the sentence; reference the live source by file path, not line range).

2. **Read the recon plan from the manifest** sub-section (H3): the orchestrator re-reads `audit/{date}-{n}/manifest.yaml` and walks `scope.areas[]`. For each area entry, the orchestrator records `name`, `path`, `categories[]` — these drive enumeration. Quote the recon-area structure from `canonical-sources.md`.

3. **Per-area dispatch wave** sub-section (H3): for each area, build a Task-tool call per category. All Task calls in the area's wave go in a single assistant message — this is the wave-based parallel dispatch discipline cited from work-next. Each Task call passes:
   - `subagent_type`: appropriate generator subagent type per project convention
   - The literal absolute working-directory path
   - The area path (from `manifest.scope.areas[].path`)
   - The category id (from `manifest.scope.areas[].categories[]`)
   - The prompt source: `templates/generator/audit-finder.md`'s content (or a reference path the framework can resolve)

   The orchestrator waits for the wave to complete before advancing to the next area. **This is the sequential-across-areas, parallel-within-area discipline.** Name it explicitly. The constraint is grounded in: (a) Task-tool parallel-dispatch practical cap (~10–20 per message); (b) keeping wave dispatch traceable in the manifest.

4. **Pre-filter delegation** sub-section (H3): each finder reads its own catalogue entry at `.frameworks/praxis/routes/audit/categories/{category}.md` and runs its own `## Deterministic pre-filter` command. **The orchestrator does NOT run any pre-filter command.** This is a load-bearing design choice: it keeps the orchestrator catalogue-agnostic and lets the catalogue grow without changes to SKILL prose. State this division of labour explicitly.

5. **Handoff verification** sub-section (H3): after each finder completes, the orchestrator verifies the handoff file exists at `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`. The orchestrator does NOT read the handoff content. Cite the work-next paths-not-content anchor.

   Empty pre-filter handling: a finder that found no candidates writes `findings: []` per `audit-finder.md`. The orchestrator's behaviour is unchanged — it verifies the file exists. The orchestrator does NOT inspect findings count to decide whether to advance; the file's existence IS the completion signal.

6. **Manifest update** sub-section (H3): after each finder's handoff lands, the orchestrator appends one entry to `agents_dispatched`:

   ```yaml
   - agent_id: finder-{area}-{category}
     role: finder
     area: {area}
     category: {category}
     handoff: areas/{area}/handoffs/finder-{category}.md
     status: complete
   ```

   The Phase 3 procedure must show this YAML example (or a structurally equivalent block) so the agent_id pattern and field names are anchored in SKILL prose.

   After all areas' waves complete, the orchestrator updates `phases` with a `phase: 3, status: complete, started: ..., completed: ...` entry.

7. **End the section**: a one-sentence transition to Phase 4 (the verifier pass). Do NOT add "Full procedure: see ..." — audit-4-1 IS the full procedure. Phase 4 remains stubbed (audit-4-2 owns it).

### Step 2: Mirror audit-3-3's stylistic choices

- H3 sub-section granularity comparable to Phase 1 + Phase 2's sub-sections
- Bash blocks (where used) prefixed with `cd /data/projects/wp-component-editor/`
- Paragraph length comparable to audit-3-3's expanded sections
- Heading wording terse and structural ("Per-area dispatch wave", "Pre-filter delegation"), not narrative

### Edit discipline

Use the Edit tool for SKILL.md modifications. The `old_string` must match the live SKILL.md byte-for-byte (read just before editing — runtime-read protocol). The boundary is between the `## Phase 3:` heading and the `## Phase 4:` heading; your Edit replaces the body between them, leaving both heading lines intact.

### Cross-Source Schema Parity Directive

The 11-row parity table in `cross-source-parity-table.md` enumerates every identifier Phase 3 prose must agree with a canonical source on. Draft against the table.

After authoring, run the self-check grep block from `cross-source-parity-table.md` § Self-check. Every row should produce ≥1 hit. Zero hits on any verbatim-grep identifier = fix before publishing.

### Pre-publish predecessor-artefact existence check

```bash
cd /data/projects/wp-component-editor/
ls .frameworks/praxis/routes/audit/SKILL.md
ls .context/praxis/templates/generator/audit-finder.md
ls .context/praxis/templates/base/audit-pipeline.yaml
git diff --stat
```

The last command should show changes only to `.frameworks/praxis/routes/audit/SKILL.md`. If other files appear, investigate before publishing.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` Acceptance Reasoning section enumerates per-cluster claims per `cross-source-parity-table.md` § Acceptance Reasoning enumeration shape. The clusters are A through I.

## Boundaries

- You do not edit Phase 0/1/2 sections of SKILL.md (audit-3-2 owns Phase 0; audit-3-3 owns Phase 1/2).
- You do not edit Phase 4+ stubs (audit-4-2 and audit-5-* own them).
- You do not edit Orchestrator Discipline, Output Files, What You Do NOT Do, Committing, or Communication Style sections.
- You do not edit routes.md, audit-pipeline.yaml, audit-finder.md template, spec.md, commands.json, or composition-diagram.md.
- You do not run a reality-test. audit-4-2 runs one.
- You do not dispatch finder subagents. You author the procedure that describes how the orchestrator dispatches them.
- You do not commit changes. The orchestrator commits after all agents complete.
- You do not spawn sub-agents.

## Output Format

Write `handoffs/generator-result-1.md` per `.context/praxis/templates/handoff/generator-result.md`. Sections:

1. **What was implemented** — Phase 3 procedure authored in SKILL.md
2. **Files changed** — `.frameworks/praxis/routes/audit/SKILL.md` (modified, Phase 3 section)
3. **Acceptance Reasoning** — per-cluster enumeration per the parity table (Clusters A–I)
4. **Deviations** — any audit-3-3 conventions you mirrored or departed from; any prose choices where the canonical source was ambiguous and you exercised judgement
5. **Lessons applied** — `handoff-runtime-read` (runtime-read of audit-3-3's handoff and the live SKILL.md before editing)

Write process reflection to `handoffs/process-reflection-generator.md` per the standard format. Focus on: line-number drift between briefing and runtime-read; SKILL.md heading-line-match friction in the Edit's `old_string`; any parity-table self-check surprises.
