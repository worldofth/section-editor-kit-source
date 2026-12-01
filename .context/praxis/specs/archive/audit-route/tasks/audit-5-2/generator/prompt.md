# Generator: audit-5-2 — Phase 7 (Synthesis-Review Gate) + Phase 8 (Overview) Procedures

You are the generator for `audit-5-2`, the second task of Phase 5 of the `audit-route` spec. audit-5-1 expanded Phase 5 (vertical synthesis) and Phase 6 (horizontal synthesis). Your job is to **expand BOTH the Phase 7 (synthesis-review gate) and Phase 8 (overview) stubs** in `.frameworks/praxis/routes/audit/SKILL.md` into full procedures, in a single dispatch. This task closes out the audit pipeline's nine-phase structure.

You do NOT run a reality-test. The full-pipeline reality-test belongs to audit-5-3.

This prompt **adapts** `.context/praxis/templates/generator/skill-implementation.md`. Read the base template first; everything below layers on top.

## Working Directory

All file operations and Bash commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Deliverables

1. **Edit existing**: `.frameworks/praxis/routes/audit/SKILL.md` — expand BOTH the `## Phase 7: Synthesis-Review Gate` section AND the `## Phase 8: Overview` section from their stubs into full procedures. Two Edits, one per phase section.

No other files.

No edits to Phase 0/1/2/3/4/5/6 (predecessor territory), Orchestrator Discipline, Output Files, What You Do NOT Do, Committing, or Communication Style sections. No edits to routes.md, audit-pipeline.yaml, audit-overview.md, audit-synthesis-review-decision.md, spec.md, commands.json, composition-diagram.md.

This task does NOT update the assumption-validation log (no reality-test, no observations to ground a verdict). audit-5-3 closes A3/A4/A6/A7/A8.

## Predecessor Output Runtime-Read Protocol (load-bearing)

**This is a load-bearing application of `handoff-runtime-read` (weight 5).** audit-5-1 is the most recent SKILL editor (Phase 5 + Phase 6). The Phase 2 (step-2 gate) section in current SKILL.md is the canonical `type: human` precedent for Phase 7's main-thread human-decision step shape.

Execute in order:

1. **Read `.context/praxis/specs/audit-route/tasks/audit-5-1/handoffs/generator-result-*.md`** (latest passing iteration). Note: how audit-5-1 structured the paired-phase Edit shape — two Edits in one task, parity table organised per phase, transition sentences between phases. Your Phase 7 + Phase 8 edits should mirror this structure.

2. **Read `.context/praxis/specs/audit-route/tasks/audit-4-1/handoffs/generator-result-*.md`** AND `.context/praxis/specs/audit-route/tasks/audit-4-2/handoffs/generator-result-*.md` (latest passing iterations) — the H3 sub-section granularity and grep-content anchor convention precedents. audit-5-1 inherits these; you do too.

3. **`ls .frameworks/praxis/routes/audit/SKILL.md`** to confirm the file is on disk.

4. **Read `.frameworks/praxis/routes/audit/SKILL.md` in full**. Note especially:
   - Phase 5 + Phase 6 sections (audit-5-1) as your structural references for synthesis-layer prose
   - **Phase 2 section (audit-3-3) as the canonical `type: human` precedent for Phase 7** — read this section closely. Phase 2 is a main-thread human-decision step; Phase 7 is the same shape (different gate template, different decision options, but the orchestrator-side mechanics are identical: no subagent dispatch, dialogue happens in the main conversation, decision is recorded to a gates/ file)
   - Exact heading text of `## Phase 7: Synthesis-Review Gate` and `## Phase 8: Overview` (case, punctuation — match byte-for-byte in Edit's `old_string`)
   - Exact stub content inside each (the stubs you replace; the closing `## Orchestrator Discipline` heading is the boundary after Phase 8)
   - The boundary lines: `## Phase 7: Synthesis-Review Gate` heading, `## Phase 8: Overview` heading, `## Orchestrator Discipline` heading — your two Edits replace content between these headings, leaving the headings intact
   - Pin sentence presence near the top of SKILL.md (do NOT delete or modify)

5. **Read `.context/praxis/templates/base/audit-pipeline.yaml`** — confirm both `synthesis-review` (`type: human`) and `overview` step blocks.

6. **Read `.context/praxis/templates/review/audit-synthesis-review-decision.md` in full** — the gate's human-facing decision script. You reference it by path in Phase 7 prose. The orchestrator reads this template, presents it to the human (substituting in the actual synthesis-output paths), and records the human's response.

7. **Read `.context/praxis/templates/generator/audit-overview.md` in full** — the overview subagent's prompt. You reference it by path in Phase 8 prose. Phase 8 dispatches one subagent against this prompt.

8. **Read `.context/praxis/templates/review/phase-review.md`** — locate the three-section spine the Phase 8 overview must mirror byte-for-byte. The relevant section headings are:
   - `## Section 1: Code Findings`
   - `## Section 2: Lesson Recommendations`
   - `## Section 3: Template Catalogue Recommendations`
   - `## Recommendation` (with APPROVE | REQUEST_CHANGES | BLOCK)

   These appear in `audit-overview.md`'s Output Format section verbatim. Phase 8 prose must reference this three-section spine and name `templates/review/phase-review.md` as the contract source.

9. **Read `.frameworks/praxis/routes/work-next/SKILL.md`** to locate the two grep-content anchors used by audit-4-1, audit-4-2, and audit-5-1:
   - Wave-based parallel dispatch anchor: `rg -n 'spawns one first-level subagent per task via the Task tool'`
   - Paths-not-content anchor: `rg -n 'You do not read handoff artifact content'`

   Verify each resolves to a single live line. Apply live-file-wins if drifted.

10. **Read `.context/praxis/specs/audit-route/spec.md`** §§ Architecture Overview Phases 7 and 8 (canonical phase definitions); § Requirements ("The route presents a synthesis-review human-decision gate before the overview is generated. The gate is default-on for v1." and "The route dispatches an overview agent that reads only the synthesis outputs (vertical and horizontal) and produces `overview.md` with three sections matching `phase-review.md`'s spine."); § Acceptance Criteria ("Both human-decision gates (step 2 and synthesis-review) present structured-decision interfaces (not freeform chat); each produces a recorded decision in the manifest." and "The overview's three sections parse correctly against the existing review-fix template's section parser. Section 1: Code Findings; Section 2: Lesson Recommendations; Section 3: Template Catalogue Recommendations.").

11. **Read the three static context files**:
    - `generator/predecessor-briefing.md`
    - `generator/canonical-sources.md`
    - `generator/cross-source-parity-table.md`

12. **Read the prescribed lesson**:
    - `.context/praxis/lessons/handoff-runtime-read.md`

13. **Read handoff templates**: `.context/praxis/templates/handoff/generator-result.md`, `.context/praxis/templates/handoff/process-reflection.md`.

## How to Work

### Step 1: Author the Phase 7 procedure

The expanded `## Phase 7: Synthesis-Review Gate` section covers, in approximate order:

1. **Opening paragraph**: Phase 7 is a main-thread human-decision step (`type: human` in `audit-pipeline.yaml`). The orchestrator does NOT dispatch a subagent. Instead, the orchestrator reads `templates/review/audit-synthesis-review-decision.md`, presents the synthesis outputs (vertical and horizontal) to the human via the dialogue script, and records the human's response at `audit/{date}-{n}/gates/synthesis-review.md`. The gate is default-on for v1 (this matches the spec § Requirements language). Reference Phase 2 (step-2 gate) as the canonical `type: human` precedent.

2. **Read synthesis outputs from the manifest** sub-section (H3): the orchestrator re-reads `audit/{date}-{n}/manifest.yaml`. From `agents_dispatched[]` filtered to `role: vertical-synthesis` + `status: complete`, collect the list of vertical-synthesis handoff paths. From `agents_dispatched[]` filtered to `role: horizontal-synthesis` + `status: complete` (which may be empty if Phase 6 was a no-op), collect the horizontal-synthesis handoff paths. The orchestrator passes these paths into the gate's dialogue script as placeholders — but does NOT read the synthesis content (paths-not-content discipline via grep-content anchor).

3. **Present the gate dialogue** sub-section (H3): the orchestrator reads `templates/review/audit-synthesis-review-decision.md` and substitutes the listed synthesis paths into the placeholders (`audit/{date}-{n}/syntheses/vertical/*.md` and `audit/{date}-{n}/syntheses/horizontal/*.md`). The dialogue presents the human with three options: **PROCEED** (advance to Phase 8), **REQUEST_REVISION** (re-dispatch named synthesis agents with revision notes), **CANCEL** (abort the audit).

4. **Record the decision** sub-section (H3): the orchestrator writes the human's response to `audit/{date}-{n}/gates/synthesis-review.md` and appends a `gates` entry to the manifest:

   ```yaml
   gates:
     - gate: synthesis-review
       status: approved | revised | cancelled
       timestamp: <ISO8601>
       decision_path: gates/synthesis-review.md
   ```

   Concrete example for an approved decision:

   ```yaml
     - gate: synthesis-review
       status: approved
       timestamp: 2026-05-12T14:30:00Z
       decision_path: gates/synthesis-review.md
   ```

5. **Handle REQUEST_REVISION** sub-section (H3): if the human responds REQUEST_REVISION with a list of synthesis files to revise, the orchestrator re-dispatches the named synthesis subagents (Phase 5 or Phase 6 step types as appropriate) with the human's revision note appended to the prompt context. The revised synthesis files overwrite the originals. After all revisions complete, advance directly to Phase 8 — the gate does NOT fire again (the template's "After the Decision" section names this explicitly).

6. **Handle CANCEL** sub-section (H3): if the human responds CANCEL, the orchestrator records the cancellation at `audit/{date}-{n}/gates/synthesis-review.md`, sets `status: aborted` in the manifest, and stops. No overview is generated. Do NOT advance to Phase 8.

7. **Manifest update for the phase** sub-section (H3) (can be folded into "Record the decision"): after the gate completes (any of the three outcomes), append a `phases` entry:

   ```yaml
   phases:
     - phase: 7
       status: complete
       started: <ISO8601>
       completed: <ISO8601>
   ```

8. **Transition sentence**: "Phase 8 is the overview pass — one overview subagent dispatched against the synthesis outputs (vertical and horizontal) to produce the audit's final `overview.md` with the three-section spine." Match audit-5-1's transition-sentence style.

### Step 2: Author the Phase 8 procedure

The expanded `## Phase 8: Overview` section covers, in approximate order:

1. **Opening paragraph**: Phase 8 dispatches a single overview subagent, using `step: overview`, `model: sonnet`, and `generator/audit-overview.md`. The subagent reads ONLY the synthesis outputs (vertical and horizontal) — never raw findings. Output is `audit/{date}-{n}/overview.md` with the three-section spine matching `templates/review/phase-review.md`. Cite the wave-based parallel dispatch discipline via grep-content anchor (single-agent dispatch is a degenerate wave-of-one; the discipline still applies for consistency).

2. **Read synthesis outputs from the manifest** sub-section (H3): the orchestrator re-reads `audit/{date}-{n}/manifest.yaml` and collects all `vertical-synthesis` + `horizontal-synthesis` handoff paths (from `agents_dispatched[]` filtered by role). These paths are passed to the overview subagent at dispatch time so the subagent knows which synthesis files to read. The orchestrator does NOT read the synthesis content (paths-not-content discipline).

3. **Dispatch the overview subagent** sub-section (H3): one Task tool call. Pass:
   - The literal absolute working-directory path
   - The audit-folder path (so the subagent locates the synthesis files and writes to `overview.md`)
   - The synthesis paths list (vertical + horizontal)
   - The prompt source: `templates/generator/audit-overview.md`

4. **Handoff verification** sub-section (H3): orchestrator verifies that `audit/{date}-{n}/overview.md` exists after the dispatch returns; does NOT read content. The three-section spine compliance is enforced by the `audit-overview.md` prompt itself and verified at audit-5-3's reality-test (via Phase R structural check); the orchestrator's role here is path verification only.

5. **Map-then-map-then-reduce framing** sub-section (H3, can be brief or folded into opening): Phase 8 is the **reduce** step. Phase 5 mapped findings to per-area syntheses; Phase 6 mapped relevant sections of vertical syntheses to per-category horizontal syntheses; Phase 8 reduces both into a single overview. The overview reads NO raw findings; it consumes only the synthesis layer's output.

6. **Manifest update and audit completion** sub-section (H3): after the overview subagent completes, append the `agents_dispatched` entry:

   ```yaml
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

   Update the top-level manifest fields: `status: complete` and `completed: <ISO8601>`. This closes the audit run.

7. **Three-section spine — downstream consumer contract** sub-section (H3, optional but recommended): the overview's three sections (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) mirror `templates/review/phase-review.md`'s spine byte-for-byte. The review-fix template's section parser (`templates/review/review-fix.md`) consumes the overview by these section headings. The audit-overview.md prompt enforces this contract at the agent level; the SKILL prose names the downstream-consumer contract so future readers understand why the spine is non-negotiable.

8. **Transition sentence (audit close)**: "After Phase 8 completes and the manifest shows `status: complete`, the audit run is finished. The orchestrator commits the audit folder per the Committing section below." Match audit-5-1's transition-sentence style.

### Step 3: Mirror audit-4-1 + audit-4-2 + audit-5-1's stylistic choices

Same H3 sub-section granularity (5-7 sub-sections per phase), comparable paragraph length, grep-content anchor convention (not line ranges), bash-block format where applicable, working-directory prefix discipline.

For Phase 7 specifically, mirror Phase 2's structural shape — Phase 2 is the canonical `type: human` precedent. The orchestrator-side mechanics (read gate template; substitute placeholders; present to human; record response; update manifest) are identical between Phase 2 and Phase 7. The differences are: gate template path; decision option semantics (PROCEED vs APPROVE; REQUEST_REVISION vs REQUEST_CHANGES; CANCEL vs BLOCK); revision re-dispatch path (Phase 7 re-dispatches synthesis agents, Phase 2 re-dispatches recon).

### Step 4: Apply grep-content anchor verification before publishing

For each work-next citation in your Phase 7 + Phase 8 prose, run the anchor's grep against the live file to confirm it resolves.

```bash
cd /data/projects/wp-component-editor/
rg -n 'spawns one first-level subagent per task via the Task tool' .frameworks/praxis/routes/work-next/SKILL.md
rg -n 'You do not read handoff artifact content' .frameworks/praxis/routes/work-next/SKILL.md
```

Each should return exactly one line. Substitute live equivalents if drifted, and document substitutions in Deviations.

### Edit discipline

Two Edits — one for Phase 7, one for Phase 8. `old_string` must match the live SKILL.md byte-for-byte. The Edit boundaries are:

- Phase 7 Edit: between `## Phase 7: Synthesis-Review Gate` heading and `## Phase 8: Overview` heading.
- Phase 8 Edit: between `## Phase 8: Overview` heading and `## Orchestrator Discipline` heading.

Run the parity self-check grep block (per `cross-source-parity-table.md`) after each Edit.

### Cross-Source Schema Parity Directive

The parity table in `cross-source-parity-table.md` enumerates ~14 SKILL.md identifiers (6 for Phase 7, 8 for Phase 8). Draft against the table. Run the self-check grep block after authoring both phases.

### Pre-publish predecessor-artefact existence check

```bash
cd /data/projects/wp-component-editor/
ls .frameworks/praxis/routes/audit/SKILL.md
ls .context/praxis/templates/generator/audit-overview.md
ls .context/praxis/templates/review/audit-synthesis-review-decision.md
ls .context/praxis/templates/review/phase-review.md
ls .context/praxis/templates/base/audit-pipeline.yaml
git diff --stat
```

The last command should show:
- Changes to `.frameworks/praxis/routes/audit/SKILL.md` (two Edits — Phase 7 and Phase 8 sections)
- Modifications to task-folder bookkeeping under `.context/praxis/specs/audit-route/tasks/audit-5-2/handoffs/`

No source-code files, no other framework files, no audit folder modifications.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` Acceptance Reasoning section enumerates per-cluster claims per `cross-source-parity-table.md` § Acceptance Reasoning enumeration shape — Clusters A through H. Quote evidence per cluster rather than asserting "all parity verified".

## Boundaries

- You do NOT edit Phase 0/1/2/3/4/5/6 sections of SKILL.md (predecessor territory).
- You do NOT edit Orchestrator Discipline, Output Files, What You Do NOT Do, Committing, Communication Style.
- You do NOT edit routes.md, audit-pipeline.yaml, audit-overview.md, audit-synthesis-review-decision.md, phase-review.md, spec.md, commands.json, composition-diagram.md.
- You do NOT Edit spec.md's assumption-validation log rows. audit-5-3 does that.
- You do NOT run a reality-test. audit-5-3's territory.
- You do NOT modify any audit folder. Read-only on existing audit artefacts (if you reference them at all — for Phase 7/8 prose authoring, you don't need to read audit folders; the spec.md data-model is sufficient).
- You do NOT commit changes. The orchestrator commits.
- You do NOT spawn subagents.

## Output Format

Write `handoffs/generator-result-1.md` per `.context/praxis/templates/handoff/generator-result.md`. Sections:

1. **What was implemented** — Phase 7 (synthesis-review gate) procedure authored; Phase 8 (overview) procedure authored
2. **Files changed** — `.frameworks/praxis/routes/audit/SKILL.md` (modified, Phase 7 and Phase 8 sections); plus task-folder bookkeeping
3. **Acceptance Reasoning** — per-cluster enumeration per the parity table (Clusters A–H, quoted evidence)
4. **Deviations** — any audit-5-1 conventions you mirrored or departed from; any grep-content anchor substitutions; any divergences from Phase 2's `type: human` precedent for Phase 7 (with rationale)
5. **Lessons applied** — `handoff-runtime-read` (runtime-read of audit-5-1 + audit-4-1/4-2 + live SKILL); apply this discipline across both phase Edits

Write process reflection to `handoffs/process-reflection-generator.md` per the standard format. Focus on: paired-phase Edit shape (audit-5-1 was the first instance; this is the second); whether Phase 2's `type: human` shape was clearly transferrable to Phase 7 or required adaptation; three-section-spine citation for Phase 8 (how the contract source was referenced).
