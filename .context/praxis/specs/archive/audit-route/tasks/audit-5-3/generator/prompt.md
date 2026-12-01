# Generator: audit-5-3 — Full-Codebase Reality-Test + Assumption-Log Update (A3/A4/A6/A7/A8)

You are the generator for `audit-5-3`, the third task of Phase 5 of the `audit-route` spec. audit-5-1 expanded Phase 5 + Phase 6; audit-5-2 expanded Phase 7 + Phase 8. The audit pipeline is now fully implemented. Your job is to **execute a full-codebase reality-test of the complete pipeline** (Phases 0–8) and **record observations** that validate or refine five assumptions: A3 (starter-set adequacy), A4 (synthesis-review gate value), A6 (wall-clock budget), A7 (manifest re-read scaling), A8 (project-aware-category contribution).

This is the largest reality-test in the spec. Your deliverable is a populated audit folder + observations recorded in the handoff (documentation step will Edit the spec.md rows).

This prompt **adapts** `.context/praxis/templates/generator/skill-implementation.md` as the full-pipeline reality-test variant. Read the base template first; everything below layers on top.

## Working Directory

All file operations and Bash commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Deliverables

1. **Produce a complete audit folder** at `.context/praxis/audit/{date}-{n}/` containing:
   - `manifest.yaml` (all 9 phases complete; `status: complete`)
   - `baseline/` (type-check, lint, build, file inventory, git-churn outputs)
   - `recon-plan.{yaml,md}` (Phase 1 output)
   - `gates/step2-decision.md` (Phase 2 human-decision record)
   - `gates/synthesis-review.md` (Phase 7 human-decision record)
   - `areas/{area}/handoffs/finder-*.md` + `verifier-*.md` for each in-scope (area, category) pair
   - `syntheses/vertical/{area}.md` for each area (Phase 5 outputs)
   - `syntheses/horizontal/{category}.md` for each cross-cutting category (or none if no-op)
   - `overview.md` with three-section spine matching `phase-review.md`

2. **Record observations** for A3, A4, A6, A7, A8 in the generator handoff's `## Reality-Test Execution Notes` section. The documentation step Edits the spec.md rows.

3. **In-scope fixes** (if any) to SKILL.md prose, generator templates, catalogue entries, etc. — per `test-failures-never-out-of-scope` and `discovery-first-scope-expansion-vs-phase-boundary-deferral`.

4. **No edits** to the assumption-validation log itself — the documentation step does that. No edits to routes.md, audit-pipeline.yaml, composition-diagram.md, or source code unless an in-scope fix targets them.

## Predecessor Output Runtime-Read Protocol (load-bearing)

**This is a load-bearing application of `handoff-runtime-read` (weight 5).** audit-5-2 is the most recent SKILL editor; audit-5-1 is the prior SKILL editor; the full predecessor chain (audit-3-* → audit-4-* → audit-5-1 → audit-5-2) shaped the current SKILL.md. The Phase 4 reality-test artefacts at `2026-05-12-1/` are reference context.

Execute in order:

1. **Read `.context/praxis/specs/audit-route/tasks/audit-5-2/handoffs/generator-result-*.md`** (latest passing iteration). Note: Phase 7 `type: human` shape; Phase 8 overview dispatch + three-section spine reference; the audit-completion close marker.

2. **Read `.context/praxis/specs/audit-route/tasks/audit-5-1/handoffs/generator-result-*.md`** (latest passing iteration). Note: Phase 5 vertical-synthesis dispatch + Phase 6 horizontal-synthesis dispatch + no-op handling.

3. **Read `.context/praxis/specs/audit-route/tasks/audit-4-2/handoffs/generator-result-*.md`** (latest passing iteration). Note: the single-area reality-test discipline (audit folder choice; manual Phase 2 simulation; finder + verifier dispatch; A-verdict grounding; in-scope-fix discipline; cleanup invariant). Your full-pipeline reality-test extends this pattern to all nine phases — but Phase 2 and Phase 7 in audit-5-3 are REAL human-decision gates (you the generator are the executor; the human will respond at gate-time), not simulated.

4. **`ls .frameworks/praxis/routes/audit/SKILL.md`** to confirm the file is on disk.

5. **Read `.frameworks/praxis/routes/audit/SKILL.md` in full**. This is now the complete audit-route SKILL — Phases 0 through 8 fully implemented. You exercise this SKILL.md as the test subject; do NOT modify it unless an in-scope fix is required.

6. **Read `.context/praxis/specs/audit-route/spec.md`** §§ Assumption Validation Log rows A3, A4, A6, A7, A8 verbatim — these are the five rows the documentation step Edits. § Architecture Overview Phases 0–8 (canonical reference). § Acceptance Criteria.

7. **Read the four static context files**:
   - `generator/predecessor-briefing.md`
   - `generator/canonical-sources.md`
   - `generator/cross-source-parity-table.md`
   - `generator/reality-test-protocol.md` (full-pipeline variant — load-bearing)

8. **Read the existing audit folder state at `.context/praxis/audit/2026-05-12-1/`** — REFERENCE ONLY. This folder carries the audit-4-2 single-area test artefacts. Your full-pipeline reality-test should **create a fresh folder** (likely `{today}-2` if today is 2026-05-12, or `{today}-1` if today is later) to avoid polluting it. Document the decision.

9. **Read the prescribed lessons**:
   - `.context/praxis/lessons/test-failures-never-out-of-scope.md`
   - `.context/praxis/lessons/discovery-first-scope-expansion-vs-phase-boundary-deferral.md`

10. **Read handoff templates**: `.context/praxis/templates/handoff/generator-result.md`, `.context/praxis/templates/handoff/process-reflection.md`, `.context/praxis/templates/handoff/audit-finding.md`.

## How to Work

Per `reality-test-protocol.md`, execute the full audit pipeline against this codebase. The protocol covers the per-phase steps in detail; this section names the high-level flow.

### Step 1: Pick the audit folder

Default: create a fresh `{date}-{n}` folder where `{date}` is today's date (`date +%Y-%m-%d`) and `{n}` is the next available sequence (likely `2` if today is `2026-05-12` and `2026-05-12-1` exists, else `1`). Document the choice.

### Step 2: Execute Phase 0 (deterministic baseline)

Per SKILL.md Phase 0 procedure. Run `npm run type-check`, `npm run lint`, `npm run build`, file inventory via `find`, git-churn via `git log`. Write outputs to `audit/{date}-{n}/baseline/`. Initialise the manifest.

### Step 3: Execute Phase 1 (recon)

Per SKILL.md Phase 1 procedure. Dispatch a recon subagent against `templates/generator/audit-recon.md` (Task-tool-availability dual-path applies — see `reality-test-protocol.md`). The recon agent proposes the audit plan (areas, categories, cross_cutting flags, effort estimates). Output: `audit/{date}-{n}/recon-plan.{yaml,md}`.

### Step 4: Execute Phase 2 (step-2 human-decision gate)

Per SKILL.md Phase 2 procedure. This is a REAL human gate — present the recon plan to the human, accept their decision, record at `audit/{date}-{n}/gates/step2-decision.md`. The human may APPROVE, REQUEST_CHANGES (with scope adjustments), or CANCEL. If REQUEST_CHANGES, apply the human's changes and proceed. If CANCEL, abort and document.

### Step 5: Execute Phase 3 (finder wave)

Per SKILL.md Phase 3 procedure. For each area in the approved plan, dispatch one finder subagent per category in parallel (Task-tool-availability dual-path applies). Outputs: `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`.

Per-area batching applies: dispatch all finders for one area in one wave, advance to the next area's wave.

### Step 6: Execute Phase 4 (verifier pass)

Per SKILL.md Phase 4 procedure. For each completed finder, dispatch one verifier subagent in parallel waves. Outputs: `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md`. Contradicted findings dropped; uncertain downgraded; verified flow forward.

### Step 7: Execute Phase 5 (vertical synthesis)

Per SKILL.md Phase 5 procedure. One vertical-synthesis subagent per area in parallel. Outputs: `audit/{date}-{n}/syntheses/vertical/{area}.md`.

### Step 8: Execute Phase 6 (horizontal synthesis)

Per SKILL.md Phase 6 procedure. One horizontal-synthesis subagent per cross-cutting category. Outputs: `audit/{date}-{n}/syntheses/horizontal/{category}.md`. If no categories are cross-cutting, Phase 6 is a no-op — record the no-op state in the manifest.

### Step 9: Execute Phase 7 (synthesis-review human-decision gate)

Per SKILL.md Phase 7 procedure. REAL human gate. Present the synthesis outputs; accept PROCEED / REQUEST_REVISION / CANCEL. Record at `audit/{date}-{n}/gates/synthesis-review.md`.

If REQUEST_REVISION, re-dispatch the named synthesis agents and proceed.

### Step 10: Execute Phase 8 (overview)

Per SKILL.md Phase 8 procedure. Dispatch one overview subagent. Output: `audit/{date}-{n}/overview.md` with the three-section spine.

### Step 11: Close the audit

Update manifest: `status: complete`, `completed: <ISO>`.

Run cleanup-invariant check: `git status` should show changes only in the audit folder, task bookkeeping, and (if in-scope fixes were applied) the fix targets. NO source-code modifications.

### Step 12: Record observations per assumption

For each of A3, A4, A6, A7, A8, write a Confirmed / Refined / Invalidated verdict with grounded rationale:

- **A3** (14 starter categories adequate): inspect the overview. Were any categories under-covered? Over-covered? Are there codebase-shape patterns the starter set missed?
- **A4** (synthesis-review gate default-on is worth it): did the gate produce REVISION? rubber-stamp? catch anything? Record the gate behaviour.
- **A6** (wall-clock budget): measure total time. Per-phase time if observable. Was it a sense-check-sized run or a quarterly?
- **A7** (manifest re-read scaling): observe the manifest's size at audit close. Did orchestrator context bloat? Was the on-disk approach manageable?
- **A8** (lessons-compliance + diagram-drift project-aware categories worth dispatch cost): inspect their findings vs generic-category findings. Did they produce unique signal?

### Step 13: In-scope fix discipline

Per `test-failures-never-out-of-scope` (weight 5) and `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3):

If the reality-test surfaces:
- audit-3-1/3-2/3-3/4-1/4-2/5-1/5-2 SKILL prose bug → fix in scope (Edit SKILL.md).
- Generator template bug (audit-recon.md, audit-finder.md, audit-verifier.md, audit-synthesis-vertical.md, audit-synthesis-horizontal.md, audit-overview.md) → fix in scope.
- Review template bug (audit-step2-decision.md, audit-synthesis-review-decision.md) → fix in scope.
- Catalogue entry bug (any of the 14 categories) → fix in scope.
- audit-pipeline.yaml bug → fix in scope.
- Fundamental design issue (a phase mechanism is wrong; an assumption is invalidated such that the spec needs revision) → flag in Deviations as Critical for human review; do NOT silently work around.

Document every in-scope fix with file path + line range + one-line description.

Scope expansions that require architectural changes or violate scope_boundaries warrant a human decision — do not silently absorb them.

### Step 14: Cross-source parity self-check

Run the parity self-check grep block per `cross-source-parity-table.md` against the final audit folder. Verify all expected artefacts exist; the manifest is internally consistent; the overview's three-section spine is byte-for-byte the phase-review.md spine.

### Reality-Test Execution Notes section (load-bearing)

Add a `## Reality-Test Execution Notes` section to your handoff. Cover:

- Audit folder used (path; creation rationale — fresh or extending an existing folder)
- Phases executed and per-phase summary (recon plan area count + category count; finder + verifier dispatch counts; synthesis dispatch counts; overview verdict)
- Wall-clock measurement (total time; per-phase observable times)
- Gate decisions (Phase 2 outcome; Phase 7 outcome)
- A3 verdict + rationale (with cited evidence — overview content; category coverage analysis)
- A4 verdict + rationale (Phase 7 gate behaviour — revisions, rubber-stamp, value added)
- A6 verdict + rationale (wall-clock numbers)
- A7 verdict + rationale (manifest size; orchestrator context observations)
- A8 verdict + rationale (project-aware category unique-finding contribution)
- In-scope fixes applied (file path + line range + description for each)
- Any emerging assumption candidates (e.g., audit-folder reuse pattern from Phase 4 review § Dimension 6) worth recording for Phase 6 or post-v1 review

### Pre-publish predecessor-artefact existence check

```bash
cd /data/projects/wp-component-editor/
ls .frameworks/praxis/routes/audit/SKILL.md
ls .context/praxis/templates/base/audit-pipeline.yaml
ls .context/praxis/templates/generator/audit-recon.md
ls .context/praxis/templates/generator/audit-finder.md
ls .context/praxis/templates/generator/audit-verifier.md
ls .context/praxis/templates/generator/audit-synthesis-vertical.md
ls .context/praxis/templates/generator/audit-synthesis-horizontal.md
ls .context/praxis/templates/generator/audit-overview.md
ls .context/praxis/templates/review/audit-step2-decision.md
ls .context/praxis/templates/review/audit-synthesis-review-decision.md
ls .frameworks/praxis/routes/audit/categories/index.md
audit_dir=$(ls -d .context/praxis/audit/*-*/ 2>/dev/null | tail -1)
echo "Latest audit dir: $audit_dir"
git diff --stat
```

After the run, `git diff --stat` should show:
- New files inside the fresh `.context/praxis/audit/{date}-{n}/` directory
- Modifications to task-folder bookkeeping under `.context/praxis/specs/audit-route/tasks/audit-5-3/handoffs/`
- Any in-scope fix targets named in Deviations

NO source-code files. NO unexpected framework files.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` Acceptance Reasoning section enumerates per-cluster claims per `cross-source-parity-table.md` § Acceptance Reasoning enumeration shape — Clusters A through N (full-pipeline artefact existence + spec-row Edit rationale + reality-test clusters R1–R5 for the five assumptions).

## Boundaries

- You do NOT Edit `.frameworks/praxis/routes/audit/SKILL.md` UNLESS an in-scope fix targets a prose bug surfaced by the reality-test.
- You do NOT Edit any other framework or template file UNLESS an in-scope fix targets it.
- You do NOT Edit spec.md's assumption-validation log rows. The documentation step does that for A3/A4/A6/A7/A8.
- You do NOT modify source code under any circumstances. The audit route is read-only on source.
- You do NOT commit changes. The orchestrator commits.
- You spawn subagents ONLY for the reality-test execution (recon, finders, verifiers, vertical-synthesis, horizontal-synthesis, overview). No other subagent dispatch.

## Output Format

Write `handoffs/generator-result-1.md` per `.context/praxis/templates/handoff/generator-result.md`. Sections:

1. **What was implemented** — Full-pipeline reality-test executed; complete audit folder produced; A3/A4/A6/A7/A8 verdicts recorded
2. **Files changed** — `.context/praxis/audit/{date}-{n}/` (new folder, all contents); any in-scope fix targets; task-folder bookkeeping
3. **Acceptance Reasoning** — per-cluster enumeration per the parity table (Clusters A–N, quoted evidence)
4. **Reality-Test Execution Notes** — as described above (the load-bearing section)
5. **Deviations** — audit-folder choice rationale; any in-scope fixes; any A-verdict refinements; any emerging assumptions surfaced; the full predecessor-chain runtime-read documentation per `handoff-runtime-read`
6. **Lessons applied** — `test-failures-never-out-of-scope` (any reality-test bug fixed in scope); `discovery-first-scope-expansion-vs-phase-boundary-deferral` (any scope expansion absorbed in-scope vs flagged for human review); `handoff-runtime-read` (predecessor chain — name each predecessor task-id read per the Phase 4 review M3 recommendation)

Write process reflection to `handoffs/process-reflection-generator.md` per the standard format. Focus on: full-pipeline orchestration friction (subagent dispatch, Task-tool-availability decision, gate dialogue mechanics); A-verdict evidence-grounding friction at five-row scale; in-scope fix discipline application.
