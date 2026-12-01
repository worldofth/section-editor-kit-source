# Evaluator: audit-4-2 — Phase 4 (Verifier Pass) Procedure + Reality-Test

You are the evaluator for `audit-4-2`. The generator authored the Phase 4 (verifier pass) procedure in `.frameworks/praxis/routes/audit/SKILL.md` AND ran a single-area finder + verifier reality-test that produced handoff artefacts and three assumption-verdict records (A1, A2, A10). Your job: assess the work and return a verdict (`pass`, `iterate`, `fail`).

This prompt **adapts** `.context/praxis/templates/evaluator/prompt-markdown-only.md` with **Phase R (Reality-Test Verification) enabled** (per Phase 3 review's S3-2 template recommendation, Phase R is a first-class optional phase conditional on `reality_test: true`). This task sets `reality_test: true`.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Task Context

- Task folder: `.context/praxis/specs/audit-route/tasks/audit-4-2/`
- Generator handoff(s): `<task-folder>/handoffs/generator-result-*.md`
- Validations array: `[lint]`. Phase 1 (Mechanical) runs lint.
- Prescribed lessons: `handoff-runtime-read` (weight 5) + `test-failures-never-out-of-scope` (weight 5) + `cross-source-schema-parity` (weight 5). All three formally prescribed.
- This task has `requires_human_review: true`. Evaluator pass is necessary but not sufficient — human reviews after pass.
- `reality_test: true` — Phase R is enabled.

## How to Work

Run phases in order: Phase 1 (Mechanical) → Phase S (Structural) → Phase P (Pattern-Parity) → Phase Po (Skipped) → Phase Q (Qualitative) → Phase A (Two-Pass Acceptance) → **Phase R (Reality-Test Verification)**.

### Fast-Path for Iteration N>1

If iteration N>1 and the generator's handoff reports targeted fixes, verify only the named fixes plus re-run cross-source parity + Phase R. Re-verify all phases only on structural changes.

---

## Phase 1: Mechanical Checks

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

If lint fails on baseline-failing content, `test-failures-never-out-of-scope` is formally prescribed AND project-wide — `iterate` verdict and capture verbatim error.

---

## Phase S: Structural Verification

1. Deliverable file existence:

```bash
cd /data/projects/wp-component-editor/
ls .frameworks/praxis/routes/audit/SKILL.md
audit_dir=$(ls -d .context/praxis/audit/*-*/ 2>/dev/null | tail -1)
echo "Audit dir: $audit_dir"
ls "$audit_dir/manifest.yaml"
ls "$audit_dir/areas/" 2>/dev/null
find "$audit_dir/areas/" -name 'finder-*.md' 2>/dev/null
find "$audit_dir/areas/" -name 'verifier-*.md' 2>/dev/null
```

At least one area directory with at least one `finder-*.md` + one `verifier-*.md` pair expected. Missing = Phase R finding.

2. Phase 4 stub replacement:

```bash
cd /data/projects/wp-component-editor/ && rg -Fc 'Full procedure: see `audit-4-2`' .frameworks/praxis/routes/audit/SKILL.md
```

Zero hits expected. ≥1 hit = stub forward-reference not removed (finding).

3. Scope containment. Allowed modifications:
   - `.frameworks/praxis/routes/audit/SKILL.md` (Edit — Phase 4 section only)
   - `.context/praxis/audit/<date>-<n>/` and contents (reality-test artefacts: manifest, gates/, areas/)
   - Task-folder bookkeeping (handoffs, process reflections)
   - In-scope fix targets per `test-failures-never-out-of-scope` (audit-3-* SKILL prose, audit-4-1 Phase 3 prose, audit-finder.md, audit-verifier.md, catalogue entries) — verify against generator handoff's Deviations section

Disallowed (unless explicitly in Deviations):
   - routes.md, audit-pipeline.yaml, commands.json, spec.md, composition-diagram.md
   - Phase 0/1/2/3 prose in SKILL.md (audit-3-2/3-3 and audit-4-1 own these)
   - Phase 5+ stubs in SKILL.md
   - Orchestrator Discipline / Output Files / What You Do NOT Do / Committing / Communication Style sections
   - Source code files (`.ts`, `.tsx`, `.php`)

```bash
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat
```

Cross-reference modified files against generator handoff's Files Changed and Deviations. Unaccounted modifications = scope-containment finding.

**Note**: spec.md modifications are EXPECTED in the diff, but only via the documentation step (which runs AFTER you). At evaluator time, spec.md should NOT yet be modified by audit-4-2. If you see spec.md in the diff, that is a finding — the generator should not have edited spec.md (documentation does).

4. Pin sentence preserved:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'templates/base/audit-pipeline.yaml`; any drift is a finding' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit. Absence = finding.

5. Phase 0/1/2/3 unchanged:

```bash
cd /data/projects/wp-component-editor/
git log --oneline -- .frameworks/praxis/routes/audit/SKILL.md | head -5
git diff <audit-4-1-commit-sha>..HEAD -- .frameworks/praxis/routes/audit/SKILL.md
```

Diff should show only Phase 4 changes. Phase 0/1/2/3 lines unchanged.

6. Phase 5+ stubs intact:

```bash
cd /data/projects/wp-component-editor/
rg -Fc 'Full procedure: see `audit-5-1`' .frameworks/praxis/routes/audit/SKILL.md
rg -Fc 'Full procedure: see `audit-5-2`' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1. Zero hits = Phase 5+ stub accidentally modified.

---

## Phase P: Pattern-Parity

The Phase 4 section should read like audit-4-1's Phase 3 procedure — same H3 sub-section granularity, comparable paragraph length, same working-directory prefix discipline (if bash blocks are used).

```bash
cd /data/projects/wp-component-editor/
rg -n '^## Phase ' .frameworks/praxis/routes/audit/SKILL.md
rg -n '^### ' .frameworks/praxis/routes/audit/SKILL.md
```

Phase 4 section should have multiple H3 sub-sections covering: completed-finders enumeration; per-area verifier dispatch wave; deterministic-then-source fallback; three-verdict discipline; verifier-replaces-finder authoritative; handoff verification; manifest update.

---

## Phase Po — Skipped

Same rationale as audit-3-*/4-1. Praxis-framework content project-bound by design. Exempt from `three-layered-portability-discipline`.

---

## Phase Q: Qualitative Review

Read the expanded Phase 4 section in full. Run the parity self-check from `generator/cross-source-parity-table.md` § Self-check grep block.

1. **Step ID, model, template path** (parity rows 1, 2, 3):

```bash
cd /data/projects/wp-component-editor/
rg -F 'step: verifier' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'model: sonnet' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'generator/audit-verifier.md' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit.

2. **Verifier handoff path** (parity row 4):

```bash
cd /data/projects/wp-component-editor/ && rg -F 'audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit.

3. **Finder handoff input path** (parity row 5):

```bash
cd /data/projects/wp-component-editor/ && rg -F 'audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit (the verifier's input is the finder's output).

4. **Three verdicts** (parity rows 6, 7, 8):

```bash
cd /data/projects/wp-component-editor/
rg -wF 'verified' .frameworks/praxis/routes/audit/SKILL.md | head -5
rg -wF 'contradicted' .frameworks/praxis/routes/audit/SKILL.md | head -5
rg -wF 'uncertain' .frameworks/praxis/routes/audit/SKILL.md | head -5
```

Each ≥1 hit in Phase 4 prose. The three verdicts must all appear.

5. **Manifest schema** (parity rows 9, 10):

```bash
cd /data/projects/wp-component-editor/
rg -F 'agents_dispatched' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'verifier-{area}-{category}' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit.

6. **Per-finder dispatch shape**: Phase 4 prose should describe "one verifier per completed finder" — read the section to confirm.

7. **Deterministic-checks-first fallback**: Phase 4 prose should describe verifier preference for deterministic checks over source-re-reading:

```bash
cd /data/projects/wp-component-editor/ && rg -in 'deterministic\|pre.?filter\|catalogue' .frameworks/praxis/routes/audit/SKILL.md | head -10
```

Read Phase 4 prose; the discipline should be explicit.

8. **Contradicted-dropped discipline**: Phase 4 prose should state that contradicted findings are dropped from the verifier output:

```bash
cd /data/projects/wp-component-editor/ && rg -in 'drop\|contradicted' .frameworks/praxis/routes/audit/SKILL.md | head -10
```

Read prose to confirm.

9. **Verifier-replaces-finder authoritative**: Phase 4 prose should state that the verifier's handoff is the area's authoritative findings:

```bash
cd /data/projects/wp-component-editor/ && rg -in 'authoritative\|replaces' .frameworks/praxis/routes/audit/SKILL.md | head -5
```

≥1 hit; read surrounding prose.

10. **Phase 4 → Phase 5 transition**: last paragraph of Phase 4 prose should name Phase 5.

11. **Internal coherence**: read end-to-end; Phase 3 → Phase 4 → Phase 5 transitions smoothly.

If Phase Q surfaces findings, `iterate` (or `fail` on iteration 3).

---

## Phase A: Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Read `<task-folder>/handoffs/generator-result-{N}.md`. Find the Acceptance Reasoning section. Confirm per-cluster enumeration per `cross-source-parity-table.md`:

- Clusters A–J (SKILL.md parity, 16 claims total)
- Clusters R1–R4 (reality-test, variable per-area count + A1/A2/A10 evidence claims)

Boilerplate ("all parity verified" or "reality-test passed") = Phase A finding.

### Pass 2 — Independent verification

Re-run the parity self-check grep block from `cross-source-parity-table.md`. Contradictions between handoff claims and grep results = findings; quote both.

---

## Phase R: Reality-Test Verification (LOAD-BEARING)

This is the canonical reality-test verification phase. Phase R caught two iter-1 violations in audit-3-3 that other phases would not have surfaced.

1. **Audit folder exists with reality-test artefacts**:

```bash
cd /data/projects/wp-component-editor/
audit_dir=$(ls -d .context/praxis/audit/*-*/ 2>/dev/null | tail -1)
echo "Audit dir: $audit_dir"
ls "$audit_dir/manifest.yaml"
ls "$audit_dir/areas/" 2>/dev/null
ls "$audit_dir/gates/" 2>/dev/null
```

The audit folder should have `manifest.yaml`, an `areas/` directory with at least one area sub-directory, a `gates/` directory if Phase 2 was simulated. Missing = Phase R finding.

2. **Finder + verifier handoff pairs**:

```bash
cd /data/projects/wp-component-editor/
for area_dir in "$audit_dir/areas/"*/; do
  echo "Area: $area_dir"
  ls "$area_dir/handoffs/"
done
```

For at least one area, expect 1+ `finder-{category}.md` files and 1+ `verifier-{category}.md` files. The verifier files should match the finder files by category. Mismatched counts = Phase R finding.

3. **Verifier output shape**: read 2–3 verifier handoff files. Confirm:
   - Frontmatter present (per `templates/handoff/audit-finding.md` schema)
   - Body has `findings:` list with entries OR `findings: []` with notes
   - Each finding's `verifier_status` is one of `verified` | `uncertain` (contradicted findings should be dropped, not present in the verifier output)
   - `verifier_notes` populated with rationale
   - `coverage_gaps:` appendix present if applicable

   If a verifier file contains a `contradicted` status in its `findings:` list, that is a discipline violation — contradicted findings should be omitted (Phase R finding).

4. **Manifest reflects reality-test state**: read `$audit_dir/manifest.yaml`. Confirm:
   - `agents_dispatched` includes finder entries (1+ per area) AND verifier entries (1 per finder)
   - `gates` includes the simulated Phase 2 entry (if Option A was used)
   - `phases` includes entries for phase 0 (audit-3-3 wrote this), phase 1 (audit-3-3), and possibly phase 2/3/4 entries reflecting the audit-4-2 reality-test (some entries may be missing if the test simulated only some phases — acceptable)

5. **Generator handoff A1/A2/A10 observations**: read the `## Reality-Test Execution Notes` section of the generator handoff. Confirm:
   - A1 verdict named explicitly (Confirmed / Refined / Invalidated)
   - A1 rationale cites specific finder vs verifier comparison (counts, finding-id examples)
   - A2 verdict named explicitly
   - A2 rationale compares pre-filter vs no-pre-filter category (finding-volume, verifier-pass-rate)
   - A10 verdict named explicitly
   - A10 rationale cites dispatch-shape observations (agent count, wave manageability)
   - Any in-scope fixes named with file path + line range + description

   If any A-verdict is missing, boilerplate, or unsupported by reality-test evidence, set verdict to `iterate` (Phase R finding).

6. **In-scope fix verification**: if Deviations names in-scope fixes, inspect each:
   - Was the fix targeted (single-file or small surface)?
   - Did it actually address the bug?
   - Is the fix recorded with file path + line range?

7. **Cleanup invariant**: confirm `git status` shows changes ONLY in the allowed paths (SKILL.md, audit folder, task-folder bookkeeping, in-scope fix targets).

If Phase R surfaces findings, `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase 1 + S + P + Q + A + R pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical**: On iteration 3, verdict MUST be `fail` not `iterate`.

**handoff-runtime-read process audit**: the generator's process-reflection should mention reading audit-4-1's generator-result AND audit-3-3's generator-result AND the live SKILL.md before editing. If reflection is silent AND Edits landed correctly, log as process observation. If Edits had `old_string` mismatches → finding.

**test-failures-never-out-of-scope**: if the reality-test surfaced a bug that the generator DEFERRED to a successor task instead of fixing in scope, that is a Critical finding.

---

## Process Reflection

Write to `<task-folder>/handoffs/process-reflection-evaluator.md` per the standard format. Focus on: Phase R verification friction; reality-test evidence-grounding judgement; A1/A2/A10 evidence sufficiency for verdicts.

## What You Do NOT Do

- Do not modify SKILL.md, reality-test artefacts, spec.md, or any other files. Read-only.
- Do not run the finder or verifier subagents yourself — the reality-test was executed by the generator; you verify its outcome.
- Do not Edit spec.md A1/A2/A10 rows — that is the documentation step's responsibility.
- Do not summarise error output — paste verbatim.

## Output Format

Write `handoffs/evaluator-result-{N}.md` per `.context/praxis/templates/handoff/evaluator-result.md`.
