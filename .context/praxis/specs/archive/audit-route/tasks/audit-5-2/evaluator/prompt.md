# Evaluator: audit-5-2 — Phase 7 + Phase 8 Procedures

You are the evaluator for `audit-5-2`. The generator authored both the Phase 7 (synthesis-review gate) and Phase 8 (overview) procedures in `.frameworks/praxis/routes/audit/SKILL.md`. Your job: assess the work and return a verdict (`pass`, `iterate`, `fail`).

This prompt **adapts** `.context/praxis/templates/evaluator/prompt-markdown-only.md`. Phase R is OFF (no reality-test in this task). Phase Po is SKIPPED (seventh consecutive — praxis-framework content project-bound by design).

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Task Context

- Task folder: `.context/praxis/specs/audit-route/tasks/audit-5-2/`
- Generator handoff(s): `<task-folder>/handoffs/generator-result-*.md`
- Validations array: `[lint]`. Phase 1 (Mechanical) runs lint.
- Prescribed lessons: `handoff-runtime-read` (weight 5). Formally prescribed.
- This task has `requires_human_review: false`.
- `reality_test: false` — Phase R is OFF.

## How to Work

Run phases in order: Phase 1 (Mechanical) → Phase S (Structural) → Phase P (Pattern-Parity) → Phase Po (Skipped) → Phase Q (Qualitative) → Phase A (Two-Pass Acceptance).

### Fast-Path for Iteration N>1

If iteration N>1 and the generator's handoff reports targeted fixes, verify only the named fixes plus re-run cross-source parity.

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

2. Phase 7 + Phase 8 stub replacement:

```bash
cd /data/projects/wp-component-editor/
rg -Fc 'Full procedure: see `audit-5-2`' .frameworks/praxis/routes/audit/SKILL.md
```

Zero hits expected. ≥1 hit = stub forward-reference not removed (finding).

3. Scope containment. Allowed modifications:
   - `.frameworks/praxis/routes/audit/SKILL.md` (two Edits — Phase 7 and Phase 8 sections only)
   - Task-folder bookkeeping

Disallowed (unless explicitly in Deviations):
   - routes.md, audit-pipeline.yaml, audit-overview.md, audit-synthesis-review-decision.md, phase-review.md, commands.json, spec.md, composition-diagram.md
   - Phase 0-6 prose in SKILL.md (predecessor territory)
   - Orchestrator Discipline / Output Files / What You Do NOT Do / Committing / Communication Style sections
   - Source code files (`.ts`, `.tsx`, `.php`)
   - `.context/praxis/audit/` folders

```bash
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat
```

Cross-reference modified files against generator handoff. Unaccounted modifications = scope-containment finding.

**Note**: spec.md modifications are NOT expected (audit-5-3 will edit A-rows). If spec.md appears in the diff, that is a finding.

4. Pin sentence preserved:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'templates/base/audit-pipeline.yaml`; any drift is a finding' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit. Absence = finding.

5. Phase 0-6 unchanged:

```bash
cd /data/projects/wp-component-editor/
git log --oneline -- .frameworks/praxis/routes/audit/SKILL.md | head -10
```

Identify the audit-5-1 commit SHA. Diff from there to HEAD:

```bash
cd /data/projects/wp-component-editor/ && git diff <audit-5-1-commit-sha>..HEAD -- .frameworks/praxis/routes/audit/SKILL.md
```

Diff should show only Phase 7 + Phase 8 changes.

6. Closing sections intact:

```bash
cd /data/projects/wp-component-editor/
rg -n '^## Orchestrator Discipline' .frameworks/praxis/routes/audit/SKILL.md
rg -n '^## Output Files' .frameworks/praxis/routes/audit/SKILL.md
rg -n '^## What You Do NOT Do' .frameworks/praxis/routes/audit/SKILL.md
rg -n '^## Committing After Completion' .frameworks/praxis/routes/audit/SKILL.md
rg -n '^## Communication Style' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit. The Phase 8 Edit ends at `## Orchestrator Discipline` heading — the closing sections must be intact and unchanged.

---

## Phase P: Pattern-Parity

The Phase 7 + Phase 8 sections should read like audit-5-1's Phase 5 + Phase 6 — same H3 sub-section granularity, comparable paragraph length, grep-content anchor convention for work-next citations.

For Phase 7 specifically, the section should also mirror the **EXISTING Phase 2 (step-2 gate) section in SKILL.md** — Phase 2 is the canonical `type: human` precedent. Read both sections; structural shape should match (read gate template; substitute placeholders; present to human; record decision; update manifest).

```bash
cd /data/projects/wp-component-editor/
rg -n '^## Phase ' .frameworks/praxis/routes/audit/SKILL.md
rg -n '^### ' .frameworks/praxis/routes/audit/SKILL.md
```

Phase 7 section should have multiple H3 sub-sections covering: read synthesis outputs from manifest; present the gate dialogue; record the decision; handle REQUEST_REVISION; handle CANCEL; manifest update. (5-7 sub-sections is the precedent.)

Phase 8 section should have multiple H3 sub-sections covering: read synthesis outputs from manifest; dispatch overview subagent; handoff verification; manifest update and audit completion. Optional: map-then-map-then-reduce framing; three-section spine reference. (4-7 sub-sections.)

Grep-content anchor convention applied (NOT line ranges):

```bash
cd /data/projects/wp-component-editor/
rg -F 'spawns one first-level subagent per task via the Task tool' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'You do not read handoff artifact content' .frameworks/praxis/routes/audit/SKILL.md
```

Both should appear in Phase 7 or Phase 8 prose. The paths-not-content discipline appears in both phases.

---

## Phase Po — Skipped

**What the deliverable is**: `.frameworks/praxis/routes/audit/SKILL.md` Phase 7 + Phase 8 sections — praxis-route prose authored AT this project FOR this project's audit workflow.

**Why project-bound is the correct framing**: praxis-framework content; CLI examples, working-directory anchors (`/data/projects/wp-component-editor/`), and command references are this project's identifiers by design.

**What the standard grep would surface and why those are not findings**: working-directory paths, npm commands. None are portability leakage; all are correct project-bound identifiers.

**Why running the phase anyway would be worse than skipping**: flooding the findings list with expected hits would obscure real findings.

**The exemption claim**: this task is exempt from `three-layered-portability-discipline` because the praxis-framework content is project-bound by design — same rationale as audit-3-1/3-2/3-3/4-1/4-2/5-1 (seventh consecutive skip).

---

## Phase Q: Qualitative Review

Read the expanded Phase 7 and Phase 8 sections in full. Run the parity self-check from `generator/cross-source-parity-table.md` § Self-check grep block.

1. **Phase 7 step block** (parity rows 1, 2, 3, 4):

```bash
cd /data/projects/wp-component-editor/
rg -F 'step: synthesis-review' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'type: human' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'review/audit-synthesis-review-decision.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/gates/synthesis-review.md' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit. The absence of a `model:` field in Phase 7's step description is itself a Phase Q sign that the `type: human` distinction is correctly named — verify by reading the prose: Phase 7 should explicitly state "no subagent is dispatched" or "main-thread human-decision step".

2. **Phase 7 manifest gates entry** (parity rows 5, 6):

```bash
cd /data/projects/wp-component-editor/
rg -F 'gate: synthesis-review' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit. The `gates:` field should appear in a YAML example in Phase 7 prose; visual inspection confirms.

3. **Phase 7 three-option decision shape**: Phase 7 prose should explicitly name PROCEED, REQUEST_REVISION, and CANCEL as the three options.

```bash
cd /data/projects/wp-component-editor/
rg -wF 'PROCEED' .frameworks/praxis/routes/audit/SKILL.md
rg -wF 'REQUEST_REVISION' .frameworks/praxis/routes/audit/SKILL.md
rg -wF 'CANCEL' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit in Phase 7 prose. Missing option = High finding (the gate's contract is undefined).

4. **Phase 7 Phase 2 precedent acknowledgement**: read Phase 7 prose; confirm it references Phase 2 (step-2 gate) as the canonical `type: human` precedent. The phrase "Phase 2" should appear in Phase 7 prose with context.

5. **Phase 8 step block** (parity rows 7, 8, 9, 10):

```bash
cd /data/projects/wp-component-editor/
rg -F 'step: overview' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'generator/audit-overview.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/overview.md' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit. `model: sonnet` appears in earlier phases; verify it also appears in Phase 8 prose specifically (visual inspection of the Phase 8 section).

6. **Phase 8 synthesis input paths** (parity rows 11, 12):

```bash
cd /data/projects/wp-component-editor/
rg -F 'audit/{date}-{n}/syntheses/vertical/{area}.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/syntheses/horizontal/{category}.md' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit. Phase 8 prose must reference both vertical and horizontal synthesis paths as the overview subagent's inputs.

7. **Phase 8 three-section spine reference** (parity row 13):

```bash
cd /data/projects/wp-component-editor/ && rg -F 'templates/review/phase-review.md' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit. Phase 8 prose must reference `templates/review/phase-review.md` as the contract source for the three-section spine. Optional but recommended: Phase 8 prose enumerates the three section headings (Section 1: Code Findings; Section 2: Lesson Recommendations; Section 3: Template Catalogue Recommendations); partial enumeration is misleading.

8. **Phase 8 agent_id** (parity row 14):

```bash
cd /data/projects/wp-component-editor/ && rg -F 'agent_id: overview' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit. The Phase 8 manifest-update YAML example should show `agent_id: overview` (no area/category suffix because there's one overview agent per audit).

9. **Audit completion** (parity Cluster L): Phase 8 prose should name the manifest's `status: complete` update at audit close.

```bash
cd /data/projects/wp-component-editor/ && rg -in 'status: complete' .frameworks/praxis/routes/audit/SKILL.md | head -5
```

≥1 hit in Phase 8 prose (the `status: complete` final manifest update). Phase 0-7 may also use the phrase for per-phase status; visual inspection confirms Phase 8 specifically marks audit close.

10. **Phase 7 → Phase 8 transition**: last paragraph of Phase 7 prose should name Phase 8.

11. **Phase 8 close** (audit complete transition): last paragraph of Phase 8 prose should name the audit close — the manifest's `status: complete` and the Committing section.

12. **Internal coherence**: read end-to-end; Phases 6 → 7 → 8 → Orchestrator Discipline transitions are smooth.

If Phase Q surfaces findings, `iterate` (or `fail` on iteration 3).

---

## Phase A: Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Read `<task-folder>/handoffs/generator-result-{N}.md`. Find the Acceptance Reasoning section. Confirm per-cluster enumeration per `cross-source-parity-table.md`:

- Clusters A–H (SKILL.md parity, 14 claims total)
- Clusters I, J, K, L (discipline citations; Phase 2 precedent; stub replacement; audit completion)

Boilerplate = Phase A finding.

### Pass 2 — Independent verification

Re-run the parity self-check grep block. Contradictions = findings; quote both.

---

## Phase R — Off

`reality_test: false`. Phase R is OFF. The full-pipeline reality-test belongs to audit-5-3.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase 1 + S + P + Q + A pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical**: On iteration 3, verdict MUST be `fail`.

**handoff-runtime-read process audit**: the generator's process-reflection should mention reading audit-5-1's generator-result AND the live SKILL.md (the Phase 2 section in particular for `type: human` precedent) before editing. Per the M3 finding from Phase 4 review, the process-reflection should name each predecessor task-id read. Silent reflection + clean Edits = process observation; silent reflection + Edit mismatches = finding.

---

## Process Reflection

Write to `<task-folder>/handoffs/process-reflection-evaluator.md`. Focus on: paired-phase Edit verification at the closing-section boundary (Phase 8 Edit ends at `## Orchestrator Discipline`); whether Phase 7's `type: human` shape matched the Phase 2 precedent; whether Phase 8's three-section spine reference was substantive or boilerplate.

## What You Do NOT Do

- Do not modify SKILL.md or any other files. Read-only.
- Do not Edit spec.md — audit-5-3's territory.
- Do not summarise error output — paste verbatim.

## Output Format

Write `handoffs/evaluator-result-{N}.md` per `.context/praxis/templates/handoff/evaluator-result.md`.
