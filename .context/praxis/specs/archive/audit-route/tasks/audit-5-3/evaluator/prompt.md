# Evaluator: audit-5-3 — Full-Codebase Reality-Test

You are the evaluator for `audit-5-3`. The generator executed a full-pipeline reality-test of the audit route against this codebase and recorded observations for A3, A4, A6, A7, A8. Your job: assess the work and return a verdict (`pass`, `iterate`, `fail`).

This prompt **adapts** `.context/praxis/templates/evaluator/prompt-markdown-only.md` with **Phase R (Reality-Test Verification) enabled** at FULL-PIPELINE COVERAGE. Phase Po is SKIPPED (eighth consecutive — praxis-framework content project-bound by design).

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Task Context

- Task folder: `.context/praxis/specs/audit-route/tasks/audit-5-3/`
- Generator handoff(s): `<task-folder>/handoffs/generator-result-*.md`
- Validations array: `[lint]`. Phase 1 (Mechanical) runs lint.
- Prescribed lessons: `test-failures-never-out-of-scope` (weight 5, primary) + `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3). Both formally prescribed.
- This task has `requires_human_review: true`. Evaluator pass is necessary but not sufficient — human reviews before audit-5-review dispatches.
- `reality_test: true` — Phase R is ENABLED at full-pipeline coverage.

## How to Work

Run phases in order: Phase 1 (Mechanical) → Phase S (Structural) → Phase P (Pattern-Parity) → Phase Po (Skipped) → Phase Q (Qualitative) → Phase A (Two-Pass Acceptance) → **Phase R (Reality-Test Verification — full-pipeline)**.

### Fast-Path for Iteration N>1

If iteration N>1 and the generator's handoff reports targeted fixes (only in-scope fix changes, no other audit-folder regeneration), verify only the named fixes plus re-run Phase R artefact checks.

---

## Phase 1: Mechanical Checks

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

If lint fails on baseline-failing content, `test-failures-never-out-of-scope` (project-wide weight 5) applies — `iterate` verdict and capture verbatim error.

If lint passes against the full diff (audit folder + any in-scope fixes), pass Phase 1.

---

## Phase S: Structural Verification

1. Audit folder existence:

```bash
cd /data/projects/wp-component-editor/
audit_dir=$(ls -d .context/praxis/audit/*-*/ 2>/dev/null | tail -1)
echo "Latest audit dir: $audit_dir"
ls "$audit_dir/manifest.yaml"
```

The latest audit folder should be the one audit-5-3 created (a fresh date-{n} folder). Read the generator's handoff to confirm the path.

2. Scope containment. Allowed modifications:
   - `.context/praxis/audit/{date}-{n}/` (the fresh audit folder, all contents)
   - Task-folder bookkeeping under `audit-5-3/handoffs/`
   - In-scope fix targets (per generator handoff Deviations) — SKILL.md, generator templates, review templates, catalogue entries, audit-pipeline.yaml, composition-diagram.md if drift was minor

Disallowed (unless explicitly in Deviations):
   - Source code files (`.ts`, `.tsx`, `.php`)
   - spec.md (audit-5-3 documentation step Edits A3/A4/A6/A7/A8 AFTER evaluator)
   - routes.md, commands.json
   - Other audit folders (e.g., 2026-05-12-1 — should NOT be modified)

```bash
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat
```

Cross-reference modified files against generator handoff's Files Changed and Deviations. Unaccounted modifications = scope-containment finding.

**Note**: spec.md should NOT yet be modified at evaluator-time. The documentation step Edits A3/A4/A6/A7/A8 AFTER you. If spec.md is in the diff, that is a finding — the generator should not have edited spec.md.

3. In-scope fix targeting: if Deviations names in-scope fixes, each fix should:
   - Be targeted (single-file or small surface)
   - Address an actual bug surfaced by the reality-test
   - Be recorded with file path + line range + description

Cross-reference Deviations against the diff. Each named fix should appear in the diff; each diff entry should be either an audit-folder artefact, task bookkeeping, or a Deviations-listed fix.

---

## Phase P: Pattern-Parity

The reality-test artefacts (audit folder contents) should follow the structural shape SKILL.md + the templates prescribe. Phase R's R1 and R3 verify this in detail; Phase P here is a quick structural sanity check.

```bash
cd /data/projects/wp-component-editor/
echo "Manifest content sanity:"
head -30 "$audit_dir/manifest.yaml"
echo ""
echo "Overview structure:"
rg '^## ' "$audit_dir/overview.md"
```

Manifest should follow the spec.md § Data Models manifest schema. Overview should have the four `## ` headings: Section 1, Section 2, Section 3, Recommendation. Missing structure = Phase P finding.

---

## Phase Po — Skipped

**What the deliverable is**: an audit run's full-pipeline artefacts at `.context/praxis/audit/{date}-{n}/` — project-state output of exercising the praxis-framework audit route against this project.

**Why project-bound is the correct framing**: the audit output IS this project's identifiers — area paths name this codebase, findings cite this codebase's files, lessons-compliance findings reference this project's lessons corpus, diagram-drift findings reference this project's diagrams. Portability would defeat the purpose.

**What the standard grep would surface and why those are not findings**: every file path, every lesson ID, every diagram path is project-bound by design.

**Why running the phase anyway would be worse than skipping**: would flood the findings list with every audit-folder file path.

**The exemption claim**: this task is exempt from `three-layered-portability-discipline` because the deliverable is project-state output of a praxis-framework workflow — eighth consecutive skip.

---

## Phase Q: Qualitative Review

Read the generator's `## Reality-Test Execution Notes` section in full. Cross-reference against the audit folder artefacts.

1. **Audit folder choice rationale**: the Notes section names the audit folder path and the rationale for fresh-vs-extend. Acceptable: fresh folder created (`{today}-{n}` where `{n}` > 1 if 2026-05-12-1 exists). Document choice should be explicit.

2. **Per-phase execution summary**: each phase listed with start/end times (or measurable duration). Phase 6 may be "no-op" with rationale. Each phase's dispatch counts (where applicable) named.

3. **A3/A4/A6/A7/A8 verdicts**:
   - Each verdict is one of: Confirmed / Refined / Invalidated.
   - Each rationale cites SPECIFIC evidence (finding IDs, category names, time measurements, manifest line count, finding contributions). Boilerplate verdicts ("recon plan was good", "gate worked", "audit ran fast", "manifest fine", "categories useful") = Phase Q finding.

4. **In-scope fixes**: if Deviations names fixes, each is targeted and justified. If reality-test surfaced a bug AND no in-scope fix was applied AND the bug was DEFERRED to a successor phase, that is a CRITICAL `test-failures-never-out-of-scope` violation — set verdict to `iterate` (or `fail` on iteration 3).

5. **Emerging assumptions**: Notes may surface new patterns worth recording (audit-folder reuse, two-instance pattern recurrence). Acceptable; mark as observation.

6. **Optional A1/A2 refinement**: if Notes propose A1/A2 refinements, the evidence must be substantively stronger than Phase 4's. If proposed but evidence is not stronger, Phase Q observation.

7. **Read the overview**: read `$audit_dir/overview.md` in full. The overview's prose quality is a Phase R6 check (sensibility); Phase Q checks the structural compliance (three-section spine) plus any obvious gaps (Section 1 has zero findings despite verifier handoffs containing findings → likely overview-agent under-performed; Section 2/3 missing → spine violation).

If Phase Q surfaces findings, `iterate` (or `fail` on iteration 3).

---

## Phase A: Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Read `<task-folder>/handoffs/generator-result-{N}.md`. Find the Acceptance Reasoning section. Confirm per-cluster enumeration per `cross-source-parity-table.md`:

- Cluster A (preflight artefact existence)
- Clusters B–K (per-phase execution evidence)
- Clusters R1–R5 (assumption verdicts + evidence)
- Cluster F (in-scope fixes, if any)

Boilerplate = Phase A finding.

### Pass 2 — Independent verification

Re-run the parity self-check grep block from `cross-source-parity-table.md`. Verify every artefact path resolves; the manifest contains `status: complete`; the overview's three-section spine is present; no verifier output contains `verifier_status: contradicted` in findings.

Contradictions between handoff claims and grep results = findings; quote both.

---

## Phase R: Reality-Test Verification (LOAD-BEARING — FULL-PIPELINE COVERAGE)

This is the canonical reality-test verification phase at full-pipeline scale. Phase R caught two iter-1 violations in audit-3-3 and confirmed contradicted-drop discipline in audit-4-2. At audit-5-3 scale, Phase R covers all nine phases' artefacts.

### R1 — Folder structure (full pipeline)

Confirm the audit folder has all expected subdirectories and key files:

```bash
cd /data/projects/wp-component-editor/
audit_dir=$(ls -d .context/praxis/audit/*-*/ 2>/dev/null | tail -1)
echo "Audit dir: $audit_dir"
echo ""
echo "Baseline:"
ls "$audit_dir/baseline/"
echo ""
echo "Recon plan:"
ls "$audit_dir/recon-plan.yaml" "$audit_dir/recon-plan.md"
echo ""
echo "Gates:"
ls "$audit_dir/gates/step2-decision.md" "$audit_dir/gates/synthesis-review.md"
echo ""
echo "Areas:"
ls "$audit_dir/areas/"
for area_dir in "$audit_dir/areas/"*/; do
  echo "  $area_dir:"
  ls "$area_dir/handoffs/" 2>/dev/null
done
echo ""
echo "Vertical syntheses:"
ls "$audit_dir/syntheses/vertical/" 2>/dev/null
echo ""
echo "Horizontal syntheses (may be empty if no-op):"
ls "$audit_dir/syntheses/horizontal/" 2>/dev/null || echo "(no horizontal syntheses — Phase 6 no-op)"
echo ""
echo "Overview:"
ls "$audit_dir/overview.md"
```

Required: manifest, baseline (≥3 files for type-check/lint/build), recon-plan.{yaml,md}, both gate files, at least one area with finder + verifier handoff pairs, at least one vertical synthesis, overview.md. Horizontal syntheses optional if Phase 6 was no-op (manifest entry should record this).

Missing required artefact = Phase R finding (set verdict to `iterate`).

### R2 — Manifest structure

Read the manifest:

```bash
cd /data/projects/wp-component-editor/ && cat "$audit_dir/manifest.yaml"
```

Verify:
- `audit_id` matches the folder name.
- `status: complete` (or `status: aborted` if the human chose CANCEL at Phase 2 or Phase 7).
- `completed: <ISO>` populated.
- `scope.areas` populated (after Phase 2).
- `agents_dispatched[]` contains entries for: 1 recon + N finders + N verifiers + M vertical-syntheses + (0 or K) horizontal-syntheses + 1 overview. Counts should be consistent with the area × category plan.
- `gates[]` contains entries for `human-decision-step2` AND `synthesis-review`.
- `phases[]` contains entries for all completed phases (0 through 8, or up to the last completed phase if aborted).

Any missing field, count mismatch, or schema drift = Phase R finding.

### R3 — Overview three-section spine compliance

```bash
cd /data/projects/wp-component-editor/
rg -F '## Section 1: Code Findings' "$audit_dir/overview.md"
rg -F '## Section 2: Lesson Recommendations' "$audit_dir/overview.md"
rg -F '## Section 3: Template Catalogue Recommendations' "$audit_dir/overview.md"
rg -F '## Recommendation' "$audit_dir/overview.md"
```

Each ≥1 hit. Section headings must appear byte-for-byte (Section 1: Code Findings, etc.). Any missing heading or paraphrase = Phase R finding. The contract is enforced by the audit-overview.md prompt; failure here suggests either the overview agent didn't follow the template OR the template itself has a bug requiring in-scope fix.

Read the overview content; verify each Section has substantive content (or "no recommendations" with rationale per the template's discipline). An empty Section without rationale = Phase R finding.

### R4 — Assumption-validation observations grounded

Read the generator handoff's `## Reality-Test Execution Notes` section. For each of A3, A4, A6, A7, A8:

- Verdict named explicitly (Confirmed / Refined / Invalidated).
- Rationale cites specific evidence from the audit-folder artefacts (finding IDs, category names, finding counts, time measurements, manifest line count).
- "Confirmed" verdict has substantive supporting evidence (not just "appears fine").
- "Refined" verdict names what changed (e.g., A6 Refined → "wall-clock was 90 minutes, acceptable but suggests v2 pipelining work").
- "Invalidated" verdict (if any) names what failed to hold and proposes spec text revision direction.

If any verdict is missing, boilerplate, or unsupported by artefact evidence, set verdict to `iterate` (Phase R finding).

If A1 or A2 are optionally refined, evaluate the same way — Phase 4's evidence is the baseline; new evidence must be substantively stronger.

### R5 — Verifier output schema compliance (contradicted-drop)

```bash
cd /data/projects/wp-component-editor/
for f in $(find "$audit_dir/areas/" -name 'verifier-*.md' 2>/dev/null); do
  count=$(rg -c 'verifier_status: contradicted' "$f" 2>/dev/null || echo "0")
  if [ "$count" -gt 0 ]; then
    echo "VIOLATION: $f has $count contradicted entries (should be 0 — contradicted findings are dropped, not flagged)"
  fi
done
```

Zero violations expected. Any `verifier_status: contradicted` in any verifier file's findings list = discipline violation (Phase R finding). Confirms the contradicted-drop discipline established at Phase 4 holds at scale.

### R6 — Sensibility / constraint-compatibility check

Read at least 2 vertical syntheses + the overview briefly. Ask:

- Do areas correspond to real codebase directories? Recon-plan area paths should resolve via `ls`.
- Do referenced category IDs map to catalogue entries at `.frameworks/praxis/routes/audit/categories/`?
- Are category applicability constraints respected (TypeScript-only categories assigned to TS areas, PHP categories to PHP areas, language-agnostic anywhere)?
- Is the reasoning legible — specific, evidence-cited, non-boilerplate?
- Does the overview's Section 1 cite findings using IDs that resolve to actual entries in the verifier handoffs?

Borderline cases are observation-only. Clearly nonsensical artefacts (areas pointing at non-existent paths; uncatalogued category IDs; constraint violations) = Phase R finding.

### R7 — In-scope fixes verification

If Deviations names in-scope fixes, inspect each:
- Targeted (single-file or small surface)?
- Actually addresses a bug surfaced by reality-test (cross-reference against Reality-Test Execution Notes)?
- Recorded with file path + line range + description?

A reality-test bug DEFERRED to a successor task instead of fixed in scope = Critical Phase R finding per `test-failures-never-out-of-scope`.

A scope expansion that should have been a human-flag (architectural change, scope_boundaries violation) but was silently absorbed = Phase R finding per `discovery-first-scope-expansion-vs-phase-boundary-deferral`.

### Phase R Verdict

If Phase R surfaces any finding from R1–R7, set verdict to `iterate` (or `fail` on iteration 3). Phase R is the most load-bearing phase for this task.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase 1 + S + P + Q + A + R pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical**: On iteration 3, verdict MUST be `fail` not `iterate`.

**handoff-runtime-read process audit**: the generator's process-reflection should name each predecessor task-id read (per Phase 4 review M3 / Rec 3). Silent reflection + clean execution = process observation. Silent reflection + execution mismatches with predecessors = process finding.

**test-failures-never-out-of-scope process audit**: if Reality-Test Execution Notes names a bug AND that bug was deferred to a successor task instead of fixed in scope, that is a Critical finding even if the rest of the test passes.

---

## Process Reflection

Write to `<task-folder>/handoffs/process-reflection-evaluator.md`. Focus on: Phase R verification at full-pipeline scale (artefact-existence grep workflow, manifest schema parsing, overview three-section spine check, contradicted-status grep across all verifier files); A3/A4/A6/A7/A8 evidence-grounding judgement at five-assumption scale; whether the in-scope-fix discipline was correctly applied or deferred.

## What You Do NOT Do

- Do not modify SKILL.md, audit folder artefacts, spec.md, or any other files. Read-only.
- Do not run the reality-test yourself — the generator executed it; you verify the outcome.
- Do not Edit spec.md A3/A4/A6/A7/A8 rows — that is the documentation step's responsibility.
- Do not summarise error output — paste verbatim.

## Output Format

Write `handoffs/evaluator-result-{N}.md` per `.context/praxis/templates/handoff/evaluator-result.md`.
