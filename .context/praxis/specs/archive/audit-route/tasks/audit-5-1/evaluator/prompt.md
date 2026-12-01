# Evaluator: audit-5-1 — Phase 5 + Phase 6 Procedures

You are the evaluator for `audit-5-1`. The generator authored both the Phase 5 (vertical synthesis) and Phase 6 (horizontal synthesis) procedures in `.frameworks/praxis/routes/audit/SKILL.md`. Your job: assess the work and return a verdict (`pass`, `iterate`, `fail`).

This prompt **adapts** `.context/praxis/templates/evaluator/prompt-markdown-only.md`. Phase R is OFF (no reality-test in this task). Phase Po is SKIPPED (sixth consecutive — praxis-framework content project-bound by design).

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Task Context

- Task folder: `.context/praxis/specs/audit-route/tasks/audit-5-1/`
- Generator handoff(s): `<task-folder>/handoffs/generator-result-*.md`
- Validations array: `[lint]`. Phase 1 (Mechanical) runs lint.
- Prescribed lessons: `handoff-runtime-read` (weight 5). Formally prescribed.
- This task has `requires_human_review: false`.
- `reality_test: false` — Phase R is OFF.

## How to Work

Run phases in order: Phase 1 (Mechanical) → Phase S (Structural) → Phase P (Pattern-Parity) → Phase Po (Skipped) → Phase Q (Qualitative) → Phase A (Two-Pass Acceptance).

### Fast-Path for Iteration N>1

If iteration N>1 and the generator's handoff reports targeted fixes, verify only the named fixes plus re-run cross-source parity. Re-verify all phases only on structural changes.

---

## Phase 1: Mechanical Checks

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

If lint fails on baseline-failing content, `test-failures-never-out-of-scope` (project-wide weight 5) applies — `iterate` verdict and capture verbatim error.

---

## Phase S: Structural Verification

1. Deliverable file existence:

```bash
cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/audit/SKILL.md
```

2. Phase 5 + Phase 6 stub replacement:

```bash
cd /data/projects/wp-component-editor/
rg -Fc 'Full procedure: see `audit-5-1`' .frameworks/praxis/routes/audit/SKILL.md
```

Zero hits expected (both Phase 5 and Phase 6 stubs replaced; the "see `audit-5-1`" forward references should be gone). ≥1 hit = stub forward-reference not removed (finding).

3. Scope containment. Allowed modifications:
   - `.frameworks/praxis/routes/audit/SKILL.md` (two Edits — Phase 5 and Phase 6 sections only)
   - Task-folder bookkeeping (handoffs, process reflections)

Disallowed (unless explicitly in Deviations):
   - routes.md, audit-pipeline.yaml, audit-synthesis-vertical.md, audit-synthesis-horizontal.md, commands.json, spec.md, composition-diagram.md
   - Phase 0/1/2/3/4 prose in SKILL.md (predecessor territory)
   - Phase 7/8 stubs in SKILL.md (audit-5-2 territory)
   - Orchestrator Discipline / Output Files / What You Do NOT Do / Committing / Communication Style sections
   - Source code files (`.ts`, `.tsx`, `.php`)
   - `.context/praxis/audit/2026-05-12-1/` (read-only this task)

```bash
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat
```

Cross-reference modified files against generator handoff's Files Changed and Deviations. Unaccounted modifications = scope-containment finding.

**Note**: spec.md modifications are NOT expected for this task (audit-5-3 will edit the A-rows). If spec.md appears in the diff, that is a finding — audit-5-1 has no assumption-validation updates.

4. Pin sentence preserved:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'templates/base/audit-pipeline.yaml`; any drift is a finding' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit. Absence = finding.

5. Phase 0/1/2/3/4 unchanged:

```bash
cd /data/projects/wp-component-editor/
git log --oneline -- .frameworks/praxis/routes/audit/SKILL.md | head -10
```

Identify the audit-4-2 commit SHA. Diff from there to HEAD:

```bash
cd /data/projects/wp-component-editor/ && git diff <audit-4-2-commit-sha>..HEAD -- .frameworks/praxis/routes/audit/SKILL.md
```

Diff should show only Phase 5 + Phase 6 changes. Phase 0/1/2/3/4 lines unchanged.

6. Phase 7/8 stubs intact:

```bash
cd /data/projects/wp-component-editor/
rg -Fc 'Full procedure: see `audit-5-2`' .frameworks/praxis/routes/audit/SKILL.md
```

Each Phase 7 and Phase 8 stub should still carry its "see `audit-5-2`" forward reference. ≥2 hits across the two stubs. Zero hits = Phase 7/8 stubs accidentally modified (finding).

---

## Phase P: Pattern-Parity

The Phase 5 + Phase 6 sections should read like audit-4-1's Phase 3 + audit-4-2's Phase 4 — same H3 sub-section granularity, comparable paragraph length, same working-directory prefix discipline if bash blocks are used, same grep-content anchor convention for work-next citations.

```bash
cd /data/projects/wp-component-editor/
rg -n '^## Phase ' .frameworks/praxis/routes/audit/SKILL.md
rg -n '^### ' .frameworks/praxis/routes/audit/SKILL.md
```

Phase 5 section should have multiple H3 sub-sections covering: verifier output enumeration; per-area vertical-synthesis dispatch wave; handoff verification; manifest update. (5-7 sub-sections is the audit-4-1/4-2 precedent.)

Phase 6 section should have multiple H3 sub-sections covering: cross-cutting category derivation from recon plan; per-category horizontal-synthesis dispatch wave; no-op handling; handoff verification; manifest update. (5-7 sub-sections.)

Grep-content anchor convention applied (NOT line ranges):

```bash
cd /data/projects/wp-component-editor/
rg -F 'spawns one first-level subagent per task via the Task tool' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'You do not read handoff artifact content' .frameworks/praxis/routes/audit/SKILL.md
```

Both should appear in Phase 5 and/or Phase 6 prose (via the "locate via: rg -n ..." citation pattern). Zero hits across both phases = grep-content anchor convention not applied; pattern-parity finding.

---

## Phase Po — Skipped

**What the deliverable is**: `.frameworks/praxis/routes/audit/SKILL.md` Phase 5 + Phase 6 sections — praxis-route prose authored AT this project FOR this project's audit workflow.

**Why project-bound is the correct framing**: praxis-framework content; CLI examples, working-directory anchors (`/data/projects/wp-component-editor/`), and command references are this project's identifiers by design.

**What the standard grep would surface and why those are not findings**: working-directory paths, npm commands. None are portability leakage; all are correct project-bound identifiers.

**Why running the phase anyway would be worse than skipping**: flooding the findings list with expected hits would obscure real findings.

**The exemption claim**: this task is exempt from `three-layered-portability-discipline` because the praxis-framework content is project-bound by design — same rationale as audit-3-1/3-2/3-3/4-1/4-2 (sixth consecutive skip).

---

## Phase Q: Qualitative Review

Read the expanded Phase 5 and Phase 6 sections in full. Run the parity self-check from `generator/cross-source-parity-table.md` § Self-check grep block.

1. **Phase 5 step ID, model, template path** (parity rows 1, 2, 3):

```bash
cd /data/projects/wp-component-editor/
rg -F 'step: vertical-synthesis' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'model: sonnet' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'generator/audit-synthesis-vertical.md' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit.

2. **Phase 5 handoff paths** (parity rows 4, 5):

```bash
cd /data/projects/wp-component-editor/
rg -F 'audit/{date}-{n}/syntheses/vertical/{area}.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit.

3. **Phase 5 manifest schema** (parity rows 6, 7, 8):

```bash
cd /data/projects/wp-component-editor/
rg -F 'agents_dispatched' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'vertical-synthesis-{area}' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'role: vertical-synthesis' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit.

4. **Phase 6 step ID, template path, handoff path** (parity rows 9, 11, 12):

```bash
cd /data/projects/wp-component-editor/
rg -F 'step: horizontal-synthesis' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'generator/audit-synthesis-horizontal.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/syntheses/horizontal/{category}.md' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit.

5. **Phase 6 cross-cutting flag** (parity row 14):

```bash
cd /data/projects/wp-component-editor/ && rg -F 'cross_cutting: true' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit. Phase 6 prose must explicitly reference the `cross_cutting: true` flag because the cross-cutting category derivation depends on it.

6. **Phase 6 manifest schema** (parity rows 15, 16):

```bash
cd /data/projects/wp-component-editor/
rg -F 'horizontal-synthesis-{category}' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'role: horizontal-synthesis' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit.

7. **Per-area / per-category dispatch shape**: Phase 5 prose should describe "one vertical-synthesis subagent per area"; Phase 6 prose should describe "one horizontal-synthesis subagent per cross-cutting category" — read the sections to confirm.

8. **Map-then-map-then-reduce framing** (parity Cluster I): the phrase "map-then-map-then-reduce" (or equivalent — "map-then-map" + "reduce" in close proximity) must appear in Phase 5 or Phase 6 prose (or both).

```bash
cd /data/projects/wp-component-editor/ && rg -in 'map.then.map' .frameworks/praxis/routes/audit/SKILL.md | head -5
```

≥1 hit somewhere in Phase 5/6 prose. The discipline is named explicitly.

9. **Phase 6 no-op handling** (parity Cluster J): Phase 6 prose must explicitly name the no-op case (zero cross-cutting categories → Phase 6 skips):

```bash
cd /data/projects/wp-component-editor/ && rg -in 'no.op\|no cross.cutting' .frameworks/praxis/routes/audit/SKILL.md | head -5
```

≥1 hit in Phase 6 prose. Absence = Phase 6 incomplete (no-op handling missing); finding.

10. **Phase 5 → Phase 6 transition**: last paragraph of Phase 5 prose should name Phase 6.

11. **Phase 6 → Phase 7 transition**: last paragraph of Phase 6 prose should name Phase 7.

12. **Internal coherence**: read end-to-end; Phases 4 → 5 → 6 → 7 transitions are smooth; no dangling cross-references between Phase 5 and Phase 6 (Phase 6 may reference Phase 5's output paths but should not duplicate Phase 5's prose).

If Phase Q surfaces findings, `iterate` (or `fail` on iteration 3).

---

## Phase A: Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Read `<task-folder>/handoffs/generator-result-{N}.md`. Find the Acceptance Reasoning section. Confirm per-cluster enumeration per `cross-source-parity-table.md`:

- Clusters A–H (SKILL.md parity, 16 claims total — 8 per phase)
- Clusters I, J (structural claims — map-then-map-then-reduce framing; Phase 6 no-op handling)

Boilerplate ("all parity verified" or "both phases match the pattern") = Phase A finding.

### Pass 2 — Independent verification

Re-run the parity self-check grep block from `cross-source-parity-table.md`. Contradictions between handoff claims and grep results = findings; quote both.

---

## Phase R — Off

`reality_test: false`. Phase R is OFF.

The full-pipeline reality-test belongs to audit-5-3. This task authors prose only.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase 1 + S + P + Q + A pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical**: On iteration 3, verdict MUST be `fail` not `iterate`.

**handoff-runtime-read process audit**: the generator's process-reflection should mention reading BOTH audit-4-1's generator-result AND audit-4-2's generator-result AND the live SKILL.md before editing (two-predecessor read pattern). Per the M3 finding from Phase 4 review, an audit-trail expectation: the process-reflection should name each predecessor task-id read. If reflection is silent on predecessor IDs but Edits landed correctly, log as process observation; do not block. If Edits had `old_string` mismatches AND process-reflection is silent on runtime-read → finding.

---

## Process Reflection

Write to `<task-folder>/handoffs/process-reflection-evaluator.md` per the standard format. Focus on: paired-phase Edit verification friction (two Edits to verify, not one); cross-source parity grep workflow at the 16-identifier surface; whether map-then-map-then-reduce framing and Phase 6 no-op handling are stated explicitly or buried.

## What You Do NOT Do

- Do not modify SKILL.md or any other files. Read-only.
- Do not Edit spec.md A-rows — that is audit-5-3's documentation step's responsibility, not this task.
- Do not summarise error output — paste verbatim.

## Output Format

Write `handoffs/evaluator-result-{N}.md` per `.context/praxis/templates/handoff/evaluator-result.md`.
