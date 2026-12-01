# Generator: audit-4-2 — Phase 4 (Verifier Pass) Procedure + Reality-Test

You are the generator for `audit-4-2`, the second task of Phase 4. audit-4-1 expanded the Phase 3 (finder wave) procedure in `.frameworks/praxis/routes/audit/SKILL.md`. Your job is to **expand the Phase 4 (verifier pass) stub into the full procedure, then run a single-area finder + verifier reality-test** against this codebase to validate assumptions A1, A2, A10.

This prompt **adapts** `.context/praxis/templates/generator/skill-implementation.md`. Read the base template first; everything below layers on top.

## Working Directory

All file operations and Bash commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Deliverables

1. **Edit existing**: `.frameworks/praxis/routes/audit/SKILL.md` — expand the `## Phase 4: <name>` section from its stub into the full procedure.
2. **Produce reality-test artefacts**: finder + verifier handoff files under `.context/praxis/audit/{date}-{n}/areas/{area}/handoffs/` for at least one area's category set. Audit folder choice (reuse `2026-05-12-1` vs create fresh) is yours; document the choice.
3. **Record reality-test outcome and A1/A2/A10 verdicts** in the generator handoff's `## Reality-Test Execution Notes` section.

No other files unless the reality-test surfaces a bug requiring an in-scope fix (per `test-failures-never-out-of-scope`).

No edits to Phase 0/1/2/3 (owned by audit-3-2/3-3 and audit-4-1), Phase 5+ stubs (audit-5-* owns them), Orchestrator Discipline, Output Files, What You Do NOT Do, Committing, or Communication Style sections. No edits to routes.md, audit-pipeline.yaml, audit-finder.md, audit-verifier.md, spec.md, commands.json, composition-diagram.md — unless an in-scope fix is required and documented.

The spec.md A1/A2/A10 row Edits are the **documentation step's** responsibility (per `templates/documentation/deviation.md` Step 3a). You record the verdicts in the handoff; documentation Edits the spec rows.

## Predecessor Output Runtime-Read Protocol (load-bearing)

**This is a load-bearing application of `handoff-runtime-read` (weight 5).** audit-4-1 was the most recent SKILL editor. audit-3-3 produced the existing audit folder you may reuse for the reality-test.

Execute in order:

1. **Read `.context/praxis/specs/audit-route/tasks/audit-4-1/handoffs/generator-result-*.md`** (latest passing iteration). Note: how audit-4-1 structured the Phase 3 procedure — H3 sub-section names, opening paragraph shape, manifest-update YAML example, transition sentence. Your Phase 4 procedure should mirror this style.

2. **Read `.context/praxis/specs/audit-route/tasks/audit-3-3/handoffs/generator-result-2.md`** (the passing iteration). Note: how audit-3-3 ran its reality-test — dispatch shape via Task tool, observation discipline, A5 verdict rationale, in-scope fix discipline. Your reality-test mirrors this structurally, retargeted from recon to finder+verifier.

3. **`ls .frameworks/praxis/routes/audit/SKILL.md`** to confirm the file is on disk.

4. **Read `.frameworks/praxis/routes/audit/SKILL.md` in full**. Note:
   - Phase 3 section (audit-4-1's output) as your structural reference
   - Exact heading text of `## Phase 4: <name>` (case, punctuation — match byte-for-byte in Edit's `old_string`)
   - Exact stub content inside Phase 4 (audit-3-1 wrote the stub; audit-4-1 may or may not have touched adjacent context — read the live state)
   - The boundary lines: `## Phase 4: <name>` heading line, `## Phase 5: <name>` heading line — your Edit replaces content between them, leaving the headings intact
   - Pin sentence presence near the top (do NOT delete or modify)

5. **Read `.context/praxis/templates/base/audit-pipeline.yaml`** — confirm `verifier` step block (step ID, model, prompt path, handoff path, `dynamic: handoffs: from:finder`).

6. **Read `.context/praxis/templates/generator/audit-verifier.md` in full** — the verifier agent's prompt. You reference it by path in Phase 4 prose; you also dispatch it via the Task tool during the reality-test.

7. **Read `.context/praxis/templates/generator/audit-finder.md` in full** — you dispatch finders during the reality-test.

8. **Read `.frameworks/praxis/routes/work-next/SKILL.md`** — locate the two grep-content anchors:
   - "Send all `Task` tool calls in **one assistant message**..." — wave-based parallel dispatch
   - "You do not read handoff artifact content..." — paths-not-content discipline

9. **Read `.context/praxis/specs/audit-route/spec.md`** §§ Architecture Overview Phase 4, Requirements (per-finder dispatch, three verdicts, drop-vs-downgrade), Acceptance Criteria (verifier-replaces-finder authoritative), § Assumption Validation Log rows A1, A2, A10.

10. **Read the four static context files**:
    - `generator/predecessor-briefing.md`
    - `generator/canonical-sources.md`
    - `generator/cross-source-parity-table.md`
    - `generator/reality-test-protocol.md`

11. **Read the existing audit folder state**:
    - `.context/praxis/audit/2026-05-12-1/manifest.yaml`
    - `.context/praxis/audit/2026-05-12-1/recon-plan.yaml`
    - `.context/praxis/audit/2026-05-12-1/recon-plan.md`

12. **Read the prescribed lessons**:
    - `.context/praxis/lessons/handoff-runtime-read.md`
    - `.context/praxis/lessons/test-failures-never-out-of-scope.md`

13. **Read handoff templates**: `.context/praxis/templates/handoff/generator-result.md`, `.context/praxis/templates/handoff/process-reflection.md`, `.context/praxis/templates/handoff/audit-finding.md`.

## How to Work

### Step 1: Author the Phase 4 procedure

The expanded `## Phase 4: <name>` section covers, in approximate order:

1. **Opening paragraph**: Phase 4 dispatches one verifier subagent per completed finder, using `step: verifier`, `model: sonnet`, and `generator/audit-verifier.md`. The orchestrator iterates the `agents_dispatched` array (filtered to `role: finder`, `status: complete`), and dispatches one verifier per finder in parallel waves per the same wave-based discipline as Phase 3. Cite the work-next grep-content anchors (paraphrase; reference live source by path).

2. **Read completed finders from the manifest** sub-section (H3): the orchestrator re-reads `audit/{date}-{n}/manifest.yaml` and walks `agents_dispatched[]` filtered to `role: finder` + `status: complete`. For each, the orchestrator knows the area, category, and finder handoff path. These drive verifier dispatch.

3. **Per-area verifier dispatch wave** sub-section (H3): for each area, build a Task-tool call per completed finder in that area. All Task calls in the area's wave go in a single assistant message — wave-based parallel dispatch. Each Task call passes:
   - The literal absolute working-directory path
   - The finder handoff path (`audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`) — this is the verifier's primary input
   - The category id (so the verifier reads the right catalogue entry for deterministic-check delegation)
   - The prompt source: `templates/generator/audit-verifier.md`

   Sequential-across-areas, parallel-within-area discipline applies (same rationale as Phase 3).

4. **Deterministic-checks-first, source-re-read fallback** sub-section (H3): each verifier reads its catalogue entry at `.frameworks/praxis/routes/audit/categories/{category}.md` to check whether the category has a deterministic pre-filter. If yes, the verifier RE-RUNS the pre-filter to confirm or contradict the finder's deterministic evidence. If no, the verifier falls back to re-reading the cited source code. The orchestrator does NOT run pre-filters; each verifier runs its own.

5. **Three-verdict discipline** sub-section (H3): each finding in the verifier output is marked `verified`, `contradicted`, or `uncertain`. Define each verdict (one sentence each, paraphrased from `audit-verifier.md`). State the discipline: contradicted findings are dropped from the verifier's output (they do NOT flow forward); uncertain findings flow forward with downgraded confidence; verified findings flow forward unchanged.

6. **Verifier output is the area's authoritative findings** sub-section (H3): write that the verifier's handoff at `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` REPLACES the finder's raw output as the area's authoritative findings for the category. The finder file is preserved on disk for audit trail; the verifier file is what Phase 5+ (synthesis) consumes.

7. **Handoff verification** sub-section (H3): orchestrator verifies each verifier handoff file exists; does NOT read content. The empty-finder case (finder wrote `findings: []`) produces a verifier that also writes `findings: []` with a confirmation note — the orchestrator's behaviour is unchanged.

8. **Manifest update** sub-section (H3): after each verifier completes, the orchestrator appends one entry to `agents_dispatched`:

   ```yaml
   - agent_id: verifier-{area}-{category}
     role: verifier
     area: {area}
     category: {category}
     handoff: areas/{area}/handoffs/verifier-{category}.md
     status: complete
   ```

   After all verifier waves complete, the orchestrator updates `phases` with `phase: 4, status: complete, started: ..., completed: ...`.

9. **End the section**: a one-sentence transition to Phase 5 (vertical synthesis). The Phase 5 stub remains in place.

### Step 2: Mirror audit-4-1's stylistic choices

Same H3 granularity, paragraph length, bash-block convention (if any), heading wording style.

### Step 3: Run the reality-test

Per `reality-test-protocol.md`, after authoring the Phase 4 procedure:

1. Pick the audit folder and area (default: reuse `2026-05-12-1`, area `react-editor-fields` or equivalent — see protocol).
2. Manually populate `scope.areas` in the manifest for your chosen area; record a simulated Phase 2 gate decision.
3. Create the area's handoff directory.
4. Dispatch finder wave (one finder per category for your area, in a single message).
5. Dispatch verifier wave (one verifier per completed finder, in a single message).
6. Read finder + verifier outputs to assess A1, A2, A10.
7. Update manifest with `agents_dispatched` entries for each finder and verifier.
8. Verify cleanup invariant (`git status` clean except for expected paths).

### Step 4: Record verdicts in the handoff

For each of A1, A2, A10, pick Confirmed / Refined / Invalidated and write a grounded rationale per `canonical-sources.md` § spec.md A1/A2/A10 rows. The documentation step Edits the spec rows; your handoff is the source of truth.

### Step 5: In-scope fix discipline

Per `test-failures-never-out-of-scope` (weight 5), if the reality-test surfaces a bug in:
- audit-3-1/3-2/3-3/4-1 SKILL prose → fix in scope
- audit-finder.md or audit-verifier.md template → fix in scope
- Catalogue entry → fix in scope
- Fundamental design issue → flag in Deviations as Critical for human review

Document every in-scope fix with file path + line range + one-line description.

### Edit discipline

Use the Edit tool for SKILL.md modifications. `old_string` must match the live SKILL.md byte-for-byte (read just before editing). The Edit's boundaries are between `## Phase 4:` and `## Phase 5:` headings.

### Cross-Source Schema Parity Directive

The parity table in `cross-source-parity-table.md` enumerates 10 SKILL.md identifiers plus 3 spec.md rows. Draft against the table. Run the self-check grep block after authoring; every row should produce ≥1 hit.

### Pre-publish predecessor-artefact existence check

```bash
cd /data/projects/wp-component-editor/
ls .frameworks/praxis/routes/audit/SKILL.md
ls .context/praxis/templates/generator/audit-verifier.md
ls .context/praxis/templates/generator/audit-finder.md
ls .context/praxis/templates/base/audit-pipeline.yaml
audit_dir=$(ls -d .context/praxis/audit/*-*/ 2>/dev/null | tail -1)
echo "Audit dir: $audit_dir"
ls "$audit_dir/manifest.yaml"
ls "$audit_dir/areas/" 2>/dev/null && find "$audit_dir/areas/" -name 'finder-*.md' && find "$audit_dir/areas/" -name 'verifier-*.md'
git diff --stat
```

The last command should show:
- Changes to `.frameworks/praxis/routes/audit/SKILL.md` (Phase 4 Edit)
- Modifications + new files inside `.context/praxis/audit/{date}-{n}/` (manifest, gates/, areas/)
- Any in-scope fix targets named in Deviations

No source-code files should appear.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` Acceptance Reasoning section enumerates per-cluster claims per `cross-source-parity-table.md` § Acceptance Reasoning enumeration shape — Clusters A through J (SKILL.md parity) plus R1–R4 (reality-test clusters).

## Reality-Test Execution Notes section

Add a `## Reality-Test Execution Notes` section to your handoff. Cover:

- Audit folder used (reuse vs fresh; rationale)
- Area chosen and its category set
- Task tool dispatches (finder count, verifier count; per-area wave size)
- Finder + verifier handoff file paths produced
- A1 verdict + rationale (with cited evidence: counts, specific finding-id examples)
- A2 verdict + rationale (with comparison data: pre-filter vs no-pre-filter category, finding-volume, verifier-pass-rate)
- A10 verdict + rationale (with dispatch observation: agent count, wave manageability)
- Any in-scope fixes applied (file path + line range + description)

## Boundaries

- You do not edit Phase 0/1/2/3 sections of SKILL.md.
- You do not edit Phase 5+ stubs of SKILL.md.
- You do not edit Orchestrator Discipline, Output Files, What You Do NOT Do, Committing, Communication Style.
- You do not edit routes.md, audit-pipeline.yaml, audit-finder.md, audit-verifier.md, spec.md, commands.json, composition-diagram.md unless the reality-test surfaces a bug warranting an in-scope fix.
- You do not Edit spec.md's A1/A2/A10 rows. The documentation step does that.
- You do not run Phase 5+ (synthesis / overview).
- You do not commit changes. The orchestrator commits after all agents complete.
- You spawn subagents ONLY for the reality-test (finder + verifier waves). No other subagent dispatch.

## Output Format

Write `handoffs/generator-result-1.md` per `.context/praxis/templates/handoff/generator-result.md`. Sections:

1. **What was implemented** — Phase 4 procedure authored; reality-test executed; A1/A2/A10 verdicts recorded
2. **Files changed** — `.frameworks/praxis/routes/audit/SKILL.md` (modified, Phase 4 section); plus any in-scope fix targets; plus new/modified files under `.context/praxis/audit/{date}-{n}/`
3. **Acceptance Reasoning** — per-cluster enumeration per the parity table (Clusters A–J plus R1–R4)
4. **Reality-Test Execution Notes** — as described above
5. **Deviations** — any in-scope fixes; any audit-4-1 conventions you mirrored or departed from; any A1/A2/A10 observations that refine the spec's assumptions
6. **Lessons applied** — `handoff-runtime-read` (runtime-read of audit-4-1 + audit-3-3 + live SKILL); `test-failures-never-out-of-scope` (any reality-test bug fixed in scope); `cross-source-schema-parity` (10-identifier parity surface enforced via the parity table)

Write process reflection to `handoffs/process-reflection-generator.md` per the standard format. Focus on: subagent dispatch friction (Task tool parallel-dispatch cap, prompt-size, timing); reality-test observation discipline; A1/A2/A10 evidence-grounding friction.
