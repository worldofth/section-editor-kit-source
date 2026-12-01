# Cross-Source Schema-Parity Table: audit-5-3 Full-Codebase Reality-Test

Per `cross-source-schema-parity` (weight 5): when N≥2 sources describe the same on-disk shape, cross-check parity at authoring time and re-grep at evaluator time.

For audit-5-3, the parity surface is primarily **artefact existence and structural integrity** (rather than SKILL.md prose identifiers, since this task does not edit SKILL.md prose unless in-scope fixes are required).

`rg -Fc` counts matching **lines**, not occurrences.

## Parity surface — 5 spec-row identifiers + full-pipeline artefact identifiers

### Spec.md row identifiers (Edited by documentation step)

| # | Row | Source |
|---|---|---|
| 1 | A3 row Current Status updated | spec.md § Assumption Validation Log |
| 2 | A4 row Current Status updated | spec.md § Assumption Validation Log |
| 3 | A6 row Current Status updated | spec.md § Assumption Validation Log |
| 4 | A7 row Current Status updated | spec.md § Assumption Validation Log |
| 5 | A8 row Current Status updated | spec.md § Assumption Validation Log |

Rows 1-5 are the documentation step's responsibility. The generator's handoff records the verdicts; the documentation step Edits the spec rows.

### Full-pipeline artefact existence (audit folder structure)

| # | Artefact | Path pattern | Required |
|---|---|---|---|
| 6 | Manifest | `audit/{date}-{n}/manifest.yaml` | Yes (status: complete at close) |
| 7 | Baseline | `audit/{date}-{n}/baseline/*.txt` (or equivalent) | Yes (Phase 0 outputs) |
| 8 | Recon plan YAML | `audit/{date}-{n}/recon-plan.yaml` | Yes |
| 9 | Recon plan markdown | `audit/{date}-{n}/recon-plan.md` | Yes |
| 10 | Step-2 gate decision | `audit/{date}-{n}/gates/step2-decision.md` | Yes |
| 11 | Synthesis-review gate decision | `audit/{date}-{n}/gates/synthesis-review.md` | Yes |
| 12 | Finder handoffs | `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` | Yes (one per in-scope (area, category) pair) |
| 13 | Verifier handoffs | `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` | Yes (one per completed finder) |
| 14 | Vertical syntheses | `audit/{date}-{n}/syntheses/vertical/{area}.md` | Yes (one per in-scope area) |
| 15 | Horizontal syntheses | `audit/{date}-{n}/syntheses/horizontal/{category}.md` | Conditional (one per cross-cutting category, or none if Phase 6 no-op) |
| 16 | Overview | `audit/{date}-{n}/overview.md` | Yes |

### Overview three-section spine compliance (downstream consumer contract)

| # | Identifier | Source |
|---|---|---|
| 17 | Section 1 heading | `## Section 1: Code Findings` |
| 18 | Section 2 heading | `## Section 2: Lesson Recommendations` |
| 19 | Section 3 heading | `## Section 3: Template Catalogue Recommendations` |
| 20 | Recommendation heading | `## Recommendation` (with APPROVE | REQUEST_CHANGES | BLOCK) |

### Verifier output schema compliance (Phase 4 carry-forward)

| # | Constraint | Source |
|---|---|---|
| 21 | No `verifier_status: contradicted` in any verifier findings list | audit-verifier.md (contradicted findings are dropped, not flagged) |

## Self-check grep block (run after audit completes)

```bash
cd /data/projects/wp-component-editor/
audit_dir=$(ls -d .context/praxis/audit/*-*/ 2>/dev/null | tail -1)
echo "Audit dir: $audit_dir"
echo ""
echo "=== Full-pipeline artefact existence ==="
ls "$audit_dir/manifest.yaml"
ls "$audit_dir/baseline/"
ls "$audit_dir/recon-plan.yaml"
ls "$audit_dir/recon-plan.md"
ls "$audit_dir/gates/step2-decision.md"
ls "$audit_dir/gates/synthesis-review.md"
ls "$audit_dir/areas/"
find "$audit_dir/areas/" -name 'finder-*.md' | wc -l
find "$audit_dir/areas/" -name 'verifier-*.md' | wc -l
ls "$audit_dir/syntheses/vertical/"
ls "$audit_dir/syntheses/horizontal/" 2>/dev/null || echo "No horizontal syntheses (Phase 6 no-op)"
ls "$audit_dir/overview.md"
echo ""
echo "=== Manifest status: complete check ==="
rg -F 'status: complete' "$audit_dir/manifest.yaml" | head -3
echo ""
echo "=== Overview three-section spine ==="
rg -F '## Section 1: Code Findings' "$audit_dir/overview.md"
rg -F '## Section 2: Lesson Recommendations' "$audit_dir/overview.md"
rg -F '## Section 3: Template Catalogue Recommendations' "$audit_dir/overview.md"
rg -F '## Recommendation' "$audit_dir/overview.md"
echo ""
echo "=== Verifier output schema compliance (no contradicted in findings list) ==="
for f in $(find "$audit_dir/areas/" -name 'verifier-*.md' 2>/dev/null); do
  count=$(rg -c 'verifier_status: contradicted' "$f" 2>/dev/null || echo "0")
  if [ "$count" -gt 0 ]; then
    echo "VIOLATION: $f has $count contradicted entries"
  fi
done
echo ""
echo "=== Manifest size (A7 signal) ==="
wc -l "$audit_dir/manifest.yaml"
echo ""
echo "=== Cleanup invariant — no source-code modifications ==="
git status --short | rg -v '^.. .context/praxis/' | head -20 || echo "(only audit folder + task bookkeeping modified)"
```

Each artefact path should resolve. Manifest must contain `status: complete`. Overview's three sections must all appear. Zero verifier contradicted-status leaks. Cleanup invariant: no source-code paths in `git status`.

## Acceptance Reasoning enumeration shape

Your `handoffs/generator-result-1.md` Acceptance Reasoning section should enumerate parity claims per-cluster:

**Pre-execution preflight clusters** (artefact existence not yet checked):

- **Cluster A — pipeline-template / catalogue existence (1 claim)**: all 6 generator templates, 2 review templates, audit-pipeline.yaml, and 14 category entries exist on disk before execution starts.

**Per-phase execution clusters** (each phase's artefact produced):

- **Cluster B — Phase 0 baseline (1 claim)**: baseline outputs produced; cite filenames.
- **Cluster C — Phase 1 recon (1 claim)**: recon-plan.{yaml,md} produced; cite area count + category count.
- **Cluster D — Phase 2 gate (1 claim)**: step2-decision.md recorded with the human's actual response.
- **Cluster E — Phase 3 finders (1 claim)**: per-(area, category) finder handoffs produced; cite total count.
- **Cluster F — Phase 4 verifiers (1 claim)**: per-finder verifier handoffs produced; zero `verifier_status: contradicted` in findings lists.
- **Cluster G — Phase 5 vertical syntheses (1 claim)**: per-area vertical syntheses produced; cite count.
- **Cluster H — Phase 6 horizontal syntheses (1 claim)**: per-cross-cutting-category horizontal syntheses produced; if no-op, manifest entry records the no-op state.
- **Cluster I — Phase 7 gate (1 claim)**: synthesis-review.md recorded with the human's actual response (PROCEED / REQUEST_REVISION / CANCEL).
- **Cluster J — Phase 8 overview (1 claim)**: overview.md produced with the three-section spine matching phase-review.md byte-for-byte.
- **Cluster K — manifest close (1 claim)**: manifest's top-level `status: complete` and `completed: <ISO>` set.

**Reality-test observation clusters** (one per assumption):

- **Cluster R1 — A3 verdict + evidence (1 claim)**: starter-set coverage observation grounded; cite category IDs.
- **Cluster R2 — A4 verdict + evidence (1 claim)**: synthesis-review gate behaviour observation; cite the human's response.
- **Cluster R3 — A6 verdict + evidence (1 claim)**: wall-clock measurement; cite total time + per-phase times where measurable.
- **Cluster R4 — A7 verdict + evidence (1 claim)**: manifest size observation; cite line count and any orchestrator context observations.
- **Cluster R5 — A8 verdict + evidence (1 claim)**: project-aware category unique-finding contribution; cite specific finding IDs from lessons-compliance and/or diagram-drift.

**In-scope-fix cluster**:

- **Cluster F — In-scope fixes (variable claims)**: each in-scope fix targeted, file path + line range + description.

Boilerplate ("all phases passed", "reality-test successful") = Phase A finding. Enumerate explicitly per cluster.

## Anchor live-verification discipline (per Phase 4 review Rec 4)

Before running the reality-test, verify each grep-content anchor referenced in your prompt (and in audit-route SKILL.md prose) resolves to a live line:

```bash
cd /data/projects/wp-component-editor/
rg -n 'spawns one first-level subagent per task via the Task tool' .frameworks/praxis/routes/work-next/SKILL.md
rg -n 'You do not read handoff artifact content' .frameworks/praxis/routes/work-next/SKILL.md
```

Each should return exactly one line. If drifted, document in the handoff's Deviations section — the live-file-wins override applies as in audit-4-1's documented friction.
