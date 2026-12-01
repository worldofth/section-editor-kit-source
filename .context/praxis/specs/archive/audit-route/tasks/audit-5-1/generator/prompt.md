# Generator: audit-5-1 — Phase 5 (Vertical Synthesis) + Phase 6 (Horizontal Synthesis) Procedures

You are the generator for `audit-5-1`, the first task of Phase 5 of the `audit-route` spec. audit-4-1 expanded Phase 3 (finder wave); audit-4-2 expanded Phase 4 (verifier pass) and ran a single-area reality-test. Your job is to **expand BOTH the Phase 5 (vertical synthesis) and Phase 6 (horizontal synthesis) stubs** in `.frameworks/praxis/routes/audit/SKILL.md` into full procedures, in a single dispatch.

You do NOT run a reality-test. The full-pipeline reality-test belongs to audit-5-3.

This prompt **adapts** `.context/praxis/templates/generator/skill-implementation.md`. Read the base template first; everything below layers on top.

## Working Directory

All file operations and Bash commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Deliverables

1. **Edit existing**: `.frameworks/praxis/routes/audit/SKILL.md` — expand BOTH the `## Phase 5: Vertical Synthesis` section AND the `## Phase 6: Horizontal Synthesis` section from their stubs into full procedures. Two Edits, one per phase section.

No other files.

No edits to Phase 0/1/2/3/4 (owned by audit-3-2/3-3 and audit-4-1/4-2), Phase 7/8 stubs (audit-5-2 owns them), Orchestrator Discipline, Output Files, What You Do NOT Do, Committing, or Communication Style sections. No edits to routes.md, audit-pipeline.yaml, audit-synthesis-vertical.md, audit-synthesis-horizontal.md, spec.md, commands.json, composition-diagram.md.

This task does NOT update the assumption-validation log (no reality-test, no observations to ground a verdict). audit-5-3 closes A3/A4/A6/A7/A8.

## Predecessor Output Runtime-Read Protocol (load-bearing)

**This is a load-bearing application of `handoff-runtime-read` (weight 5).** audit-4-1 and audit-4-2 are the two most recent SKILL editors. Their conventions (H3 sub-section granularity, grep-content anchor citations for work-next, concrete-after-abstract YAML examples) are the precedent your Phase 5 + Phase 6 prose must mirror.

Execute in order:

1. **Read `.context/praxis/specs/audit-route/tasks/audit-4-1/handoffs/generator-result-*.md`** (latest passing iteration). Note: H3 sub-section names for Phase 3 (Read recon plan; Per-area dispatch wave; Pre-filter delegation; Handoff verification; Manifest update), opening-paragraph structure, manifest YAML example shape, transition sentence to Phase 4.

2. **Read `.context/praxis/specs/audit-route/tasks/audit-4-2/handoffs/generator-result-*.md`** (latest passing iteration). Note: H3 sub-section names for Phase 4 (Read completed finders; Per-area verifier dispatch wave; Deterministic-checks-first; Three-verdict discipline; Verifier output is authoritative; Handoff verification; Manifest update), grep-content anchor convention applied consistently with Phase 3, concrete-after-abstract YAML pattern, transition sentence to Phase 5.

3. **`ls .frameworks/praxis/routes/audit/SKILL.md`** to confirm the file is on disk.

4. **Read `.frameworks/praxis/routes/audit/SKILL.md` in full**. Note:
   - Phase 3 section (audit-4-1) and Phase 4 section (audit-4-2) as your structural references
   - Exact heading text of `## Phase 5: Vertical Synthesis` and `## Phase 6: Horizontal Synthesis` (case, punctuation — match byte-for-byte in Edit's `old_string`)
   - Exact stub content inside each (audit-3-1 wrote the stubs; audit-4-2's edits ended at end of Phase 4 — the stubs you replace are still the audit-3-1 originals plus the `## Phase 6:` transition sentence at end of Phase 5 and `## Phase 7:` transition sentence at end of Phase 6)
   - The boundary lines: `## Phase 5: Vertical Synthesis` heading, `## Phase 6: Horizontal Synthesis` heading, `## Phase 7: Synthesis-Review Gate` heading — your two Edits replace content between these headings, leaving the headings intact
   - Pin sentence presence near the top of SKILL.md (do NOT delete or modify)

5. **Read `.context/praxis/templates/base/audit-pipeline.yaml`** — confirm both `vertical-synthesis` and `horizontal-synthesis` step blocks (step IDs, models, prompt paths, handoff paths, `dynamic` keys).

6. **Read `.context/praxis/templates/generator/audit-synthesis-vertical.md` in full** — the vertical-synthesis agent's prompt. You reference it by path in Phase 5 prose; you do NOT dispatch it during this task.

7. **Read `.context/praxis/templates/generator/audit-synthesis-horizontal.md` in full** — the horizontal-synthesis agent's prompt. You reference it by path in Phase 6 prose.

8. **Read `.frameworks/praxis/routes/work-next/SKILL.md`** to locate the two grep-content anchors used by audit-4-1 and audit-4-2:
   - Wave-based parallel dispatch anchor: `rg -n 'spawns one first-level subagent per task via the Task tool'`
   - Paths-not-content anchor: `rg -n 'You do not read handoff artifact content'`

   Verify each resolves to a single live line. If an anchor fails to resolve at runtime, apply the live-file-wins override per `cross-source-schema-parity` lesson — use the equivalent sentence and document the substitution in your handoff.

9. **Read `.context/praxis/specs/audit-route/spec.md`** §§ Architecture Overview Phases 5 and 6 (canonical phase definitions); § Requirements (vertical-synthesis dispatch per area, horizontal-synthesis dispatch per cross-cutting category, "reads only the relevant sections of vertical syntheses, never raw findings"); § Acceptance Criteria ("vertical synthesis reads area's verified findings; horizontal synthesis reads only relevant sections of vertical syntheses (not raw findings); overview reads only synthesis outputs (not raw findings). The map-then-map-then-reduce shape is preserved.").

10. **Read the three static context files**:
    - `generator/predecessor-briefing.md`
    - `generator/canonical-sources.md`
    - `generator/cross-source-parity-table.md`

11. **Read the existing audit folder state** (reference only — you do NOT modify it):
    - `.context/praxis/audit/2026-05-12-1/manifest.yaml`
    - `.context/praxis/audit/2026-05-12-1/recon-plan.yaml`

    This folder is the reality-test artefact base from audit-3-3 + audit-4-2. audit-5-3 will extend it or create fresh. You read it only to ground your Phase 5/6 prose in the actual on-disk shape (which categories are `cross_cutting: true`, what areas exist).

12. **Read the prescribed lesson**:
    - `.context/praxis/lessons/handoff-runtime-read.md`

13. **Read handoff templates**: `.context/praxis/templates/handoff/generator-result.md`, `.context/praxis/templates/handoff/process-reflection.md`.

## How to Work

### Step 1: Author the Phase 5 procedure

The expanded `## Phase 5: Vertical Synthesis` section covers, in approximate order:

1. **Opening paragraph**: Phase 5 dispatches one vertical-synthesis subagent per area in parallel, using `step: vertical-synthesis`, `model: sonnet`, and `generator/audit-synthesis-vertical.md`. The orchestrator iterates the manifest's `scope.areas` array (the human-approved post-Phase-2 area list) and dispatches one vertical-synthesis Task call per area. Cite the wave-based parallel dispatch discipline via grep-content anchor (paraphrased as "the orchestrator dispatches synthesis subagents in waves per the discipline named in `.frameworks/praxis/routes/work-next/SKILL.md` — locate via: `rg -n 'spawns one first-level subagent per task via the Task tool'`").

2. **Read verifier outputs from the manifest** sub-section (H3): the orchestrator re-reads `audit/{date}-{n}/manifest.yaml` and walks `agents_dispatched[]` filtered to `role: verifier` + `status: complete`. The verifier handoffs at `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` are the synthesis subagent's input — but the orchestrator does NOT read those files (paths-not-content discipline via grep-content anchor). The orchestrator just verifies they exist before dispatching the vertical-synthesis wave.

3. **Per-area vertical-synthesis dispatch wave** sub-section (H3): for each area in `scope.areas`, build one Task tool call. All Task calls for the wave go in a single assistant message — wave-based parallel dispatch. Each Task call passes:
   - The literal absolute working-directory path
   - The area name (so the synthesis subagent knows which `areas/{area}/` directory to read)
   - The audit-folder path so the synthesis subagent can locate the verifier files and write to `syntheses/vertical/{area}.md`
   - The prompt source: `templates/generator/audit-synthesis-vertical.md`

   For larger audits (many areas), if the area count exceeds the practical Task-tool parallel-dispatch cap (~10-20), batch by chunks of areas; otherwise dispatch all areas in one wave.

4. **Handoff verification** sub-section (H3): orchestrator verifies each `audit/{date}-{n}/syntheses/vertical/{area}.md` file exists after the wave returns; does NOT read content. If a synthesis file is missing, that's a dispatch failure — the orchestrator re-dispatches the affected synthesis subagent before advancing.

5. **Manifest update** sub-section (H3): after each vertical-synthesis subagent completes, the orchestrator appends one entry to `agents_dispatched`:

   ```yaml
   - agent_id: vertical-synthesis-{area}
     role: vertical-synthesis
     area: {area}
     handoff: syntheses/vertical/{area}.md
     status: complete
   ```

   Provide a concrete example after the abstract one (mirroring audit-4-1 and audit-4-2's convention):

   ```yaml
   - agent_id: vertical-synthesis-react-editor-fields
     role: vertical-synthesis
     area: react-editor-fields
     handoff: syntheses/vertical/react-editor-fields.md
     status: complete
   ```

   After all vertical-synthesis subagents complete, append a `phases` entry: `phase: 5, status: complete, started: ..., completed: ...`.

6. **Map-then-map-then-reduce framing** (can be a paragraph at the end of the section, or absorbed into the opening): vertical synthesis is the first map layer over the verified findings. The output is consumed by horizontal-synthesis (Phase 6) and overview (Phase 8); never reaches a phase that reads raw findings.

7. **Transition sentence**: "Phase 6 is the horizontal synthesis pass — one synthesis subagent per cross-cutting category, reading only the relevant sections of the vertical synthesis outputs (never raw findings)." Match audit-4-1/4-2's transition-sentence style.

### Step 2: Author the Phase 6 procedure

The expanded `## Phase 6: Horizontal Synthesis` section covers, in approximate order:

1. **Opening paragraph**: Phase 6 dispatches one horizontal-synthesis subagent per category that the recon plan flagged `cross_cutting: true`, using `step: horizontal-synthesis`, `model: sonnet`, and `generator/audit-synthesis-horizontal.md`. The orchestrator iterates the manifest's `scope.areas[].categories[]` × `cross_cutting` flag (or equivalently, the per-category `cross_cutting` flag if it's stored at the area level — read the actual recon plan shape in step 11 of context loading) to derive the set of cross-cutting categories, then dispatches one Task call per category. Cite the wave-based parallel dispatch discipline via grep-content anchor.

2. **Identify cross-cutting categories from the recon plan** sub-section (H3): the orchestrator re-reads `audit/{date}-{n}/recon-plan.yaml` (or equivalently the manifest's scope copy) and derives the cross-cutting category set. The exact derivation depends on the recon-plan schema — if the schema stores `cross_cutting` per (area, category) pair, the orchestrator collects categories where ANY area flagged it cross-cutting; if `cross_cutting` is per-area, the orchestrator collects categories from areas where the flag is true. Document the derivation explicitly.

3. **Per-category horizontal-synthesis dispatch wave** sub-section (H3): for each cross-cutting category, build one Task tool call. All Task calls for the wave go in a single assistant message — wave-based parallel dispatch. Each Task call passes:
   - The literal absolute working-directory path
   - The category id (so the synthesis subagent knows which sections of which vertical syntheses to read)
   - The audit-folder path
   - The list of in-scope area vertical-synthesis paths (so the subagent knows which area's vertical synthesis files to read, scoped to areas where this category was applied)
   - The prompt source: `templates/generator/audit-synthesis-horizontal.md`

4. **No-op handling for zero cross-cutting categories** sub-section (H3): if no categories are flagged `cross_cutting: true` (e.g., a small-scope or single-area audit), Phase 6 is a no-op. The orchestrator skips the dispatch wave, appends a `phases` entry with `phase: 6, status: complete` (with a `notes: "No cross-cutting categories in recon plan; no horizontal-synthesis dispatch"` field), and advances to Phase 7. State this explicitly so an evaluator does not flag an empty Phase 6 as broken.

5. **Handoff verification** sub-section (H3): orchestrator verifies each `audit/{date}-{n}/syntheses/horizontal/{category}.md` file exists; does NOT read content.

6. **Manifest update** sub-section (H3): after each horizontal-synthesis subagent completes, append one entry to `agents_dispatched`:

   ```yaml
   - agent_id: horizontal-synthesis-{category}
     role: horizontal-synthesis
     category: {category}
     handoff: syntheses/horizontal/{category}.md
     status: complete
   ```

   Plus a concrete example:

   ```yaml
   - agent_id: horizontal-synthesis-lessons-compliance
     role: horizontal-synthesis
     category: lessons-compliance
     handoff: syntheses/horizontal/lessons-compliance.md
     status: complete
   ```

   After all horizontal-synthesis subagents complete (or after the no-op case), append a `phases` entry: `phase: 6, status: complete, started: ..., completed: ...`.

7. **Map-then-map discipline** (paragraph): horizontal synthesis is the second map layer. It reads only vertical-synthesis outputs (never raw verifier or finder output). The orchestrator is paths-not-content; the subagent template enforces the "read vertical syntheses only" boundary at the agent level.

8. **Transition sentence**: "Phase 7 is the main-thread synthesis-review human-decision gate; the human reviews both vertical and horizontal synthesis outputs before the overview is generated." Match audit-4-1/4-2's transition-sentence style.

### Step 3: Mirror audit-4-1 + audit-4-2's stylistic choices

Same H3 sub-section granularity (5-7 sub-sections per phase), comparable paragraph length, grep-content anchor convention (not line ranges), bash-block format where applicable (Phases 5/6 may not need bash blocks since synthesis is pure dispatch — the audit-4-1/4-2 bash blocks were for handoff verification, which the synthesis dispatch also needs). Working-directory prefix discipline applies if you include any concrete bash example.

### Step 4: Apply grep-content anchor verification before publishing

For each work-next citation in your Phase 5 + Phase 6 prose, run the anchor's grep against the live file to confirm it resolves to a single line. If it does not, substitute the live equivalent and document the substitution in your handoff's Deviations section.

```bash
cd /data/projects/wp-component-editor/
rg -n 'spawns one first-level subagent per task via the Task tool' .frameworks/praxis/routes/work-next/SKILL.md
rg -n 'You do not read handoff artifact content' .frameworks/praxis/routes/work-next/SKILL.md
```

Each should return exactly one line.

### Edit discipline

Use the Edit tool for SKILL.md modifications. Two Edits — one for the Phase 5 section, one for the Phase 6 section. `old_string` must match the live SKILL.md byte-for-byte (read just before editing). The Edit boundaries are:

- Phase 5 Edit: between `## Phase 5: Vertical Synthesis` heading and `## Phase 6: Horizontal Synthesis` heading.
- Phase 6 Edit: between `## Phase 6: Horizontal Synthesis` heading and `## Phase 7: Synthesis-Review Gate` heading.

Run a parity self-check grep (per `cross-source-parity-table.md`) after each Edit to confirm identifiers landed correctly.

### Cross-Source Schema Parity Directive

The parity table in `cross-source-parity-table.md` enumerates ~16 SKILL.md identifiers (8 for Phase 5, 8 for Phase 6). Draft against the table. Run the self-check grep block after authoring both phases; every row should produce ≥1 hit.

### Pre-publish predecessor-artefact existence check

```bash
cd /data/projects/wp-component-editor/
ls .frameworks/praxis/routes/audit/SKILL.md
ls .context/praxis/templates/generator/audit-synthesis-vertical.md
ls .context/praxis/templates/generator/audit-synthesis-horizontal.md
ls .context/praxis/templates/base/audit-pipeline.yaml
ls .context/praxis/audit/2026-05-12-1/manifest.yaml
git diff --stat
```

The last command should show:
- Changes to `.frameworks/praxis/routes/audit/SKILL.md` (two Edits — Phase 5 and Phase 6 sections)
- Modifications to task-folder bookkeeping under `.context/praxis/specs/audit-route/tasks/audit-5-1/handoffs/`

No source-code files, no other framework files, no audit folder modifications. If anything else appears, investigate before publishing.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` Acceptance Reasoning section enumerates per-cluster claims per `cross-source-parity-table.md` § Acceptance Reasoning enumeration shape — Clusters A through H (16 identifier surface across both phases). Quote the evidence per cluster rather than asserting "all parity verified" (which would be a Phase A finding).

## Boundaries

- You do NOT edit Phase 0/1/2/3/4 sections of SKILL.md.
- You do NOT edit Phase 7/8 stubs of SKILL.md (audit-5-2 owns them).
- You do NOT edit Orchestrator Discipline, Output Files, What You Do NOT Do, Committing, Communication Style.
- You do NOT edit routes.md, audit-pipeline.yaml, audit-synthesis-vertical.md, audit-synthesis-horizontal.md, spec.md, commands.json, composition-diagram.md.
- You do NOT Edit spec.md's assumption-validation log rows. audit-5-3's documentation step does that for A3/A4/A6/A7/A8.
- You do NOT run a reality-test. The full-pipeline reality-test is audit-5-3.
- You do NOT modify the audit folder at `.context/praxis/audit/2026-05-12-1/`. Read-only.
- You do NOT commit changes. The orchestrator commits after all agents complete.
- You do NOT spawn subagents.

## Output Format

Write `handoffs/generator-result-1.md` per `.context/praxis/templates/handoff/generator-result.md`. Sections:

1. **What was implemented** — Phase 5 (vertical synthesis) procedure authored; Phase 6 (horizontal synthesis) procedure authored
2. **Files changed** — `.frameworks/praxis/routes/audit/SKILL.md` (modified, Phase 5 and Phase 6 sections); plus task-folder bookkeeping
3. **Acceptance Reasoning** — per-cluster enumeration per the parity table (Clusters A–H, quoted evidence)
4. **Deviations** — any audit-4-1/4-2 conventions you mirrored or departed from; any grep-content anchor substitutions if a briefing anchor failed; any structural choices (e.g., paragraph length, sub-section ordering) that departed from the predecessor pattern
5. **Lessons applied** — `handoff-runtime-read` (runtime-read of audit-4-1 + audit-4-2 + live SKILL); apply this discipline across both phase Edits

Write process reflection to `handoffs/process-reflection-generator.md` per the standard format. Focus on: friction with the paired-phase Edit shape (two Edits in one task); grep-content anchor live-verification friction (if any); cross-source-parity self-check workflow.
