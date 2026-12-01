# Evaluator: audit-4-1 — Phase 3 (Finder Wave) Procedure

You are the evaluator for `audit-4-1`. The generator authored the Phase 3 (finder wave) procedure in `.frameworks/praxis/routes/audit/SKILL.md`. Your job: assess the work and return a verdict (`pass`, `iterate`, `fail`).

This prompt **adapts** `.context/praxis/templates/evaluator/prompt-markdown-only.md`. Phase R (Reality-Test Verification) is **NOT** included — audit-4-1 does not run a reality-test (audit-4-2 does).

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Task Context

- Task folder: `.context/praxis/specs/audit-route/tasks/audit-4-1/`
- Generator handoff(s): `<task-folder>/handoffs/generator-result-*.md`
- Validations array: `[lint]`. Phase 1 (Mechanical) runs lint.
- Prescribed lesson: `handoff-runtime-read` (weight 5).
- This task has `requires_human_review: false`.

## How to Work

Run phases in order: Phase 1 (Mechanical) → Phase S (Structural) → Phase P (Pattern-Parity) → Phase Po (Skipped) → Phase Q (Qualitative) → Phase A (Two-Pass Acceptance Audit).

### Fast-Path for Iteration N>1

If iteration N>1 and the generator's handoff reports targeted fixes, verify only the named fixes plus re-run cross-source parity. Re-verify all phases only on structural changes.

---

## Phase 1: Mechanical Checks

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

If lint fails (including baseline-failing content): `test-failures-never-out-of-scope` is not formally prescribed for this task but the project-wide convention still applies. Treat any lint failure as `iterate` and capture verbatim error.

---

## Phase S: Structural Verification

1. Deliverable file existence:

```bash
cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/audit/SKILL.md
```

2. Phase 3 stub replacement:

```bash
cd /data/projects/wp-component-editor/ && rg -Fc 'Full procedure: see `audit-4-1`' .frameworks/praxis/routes/audit/SKILL.md
```

Zero hits expected. ≥1 hit = stub forward-reference not removed (finding).

3. Scope containment. Allowed modifications:
   - `.frameworks/praxis/routes/audit/SKILL.md` (Edit — Phase 3 section only)
   - Task-folder bookkeeping (handoffs, process reflections)

Disallowed:
   - Phase 0/1/2 prose in SKILL.md (audit-3-2/3-3 owned these)
   - Phase 4+ stubs in SKILL.md
   - Orchestrator Discipline / Output Files / What You Do NOT Do / Committing / Communication Style sections of SKILL.md
   - routes.md, audit-pipeline.yaml, audit-finder.md, spec.md, commands.json, composition-diagram.md
   - Source code files (`.ts`, `.tsx`, `.php`)
   - Any `.context/praxis/audit/*/` content (audit-4-1 does NOT run a reality-test)

```bash
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat
```

Cross-reference modified files against the generator handoff's Files Changed. Unaccounted modifications = scope-containment finding.

4. Pin sentence preserved:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'templates/base/audit-pipeline.yaml`; any drift is a finding' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit. Absence = finding.

5. Phase 0/1/2 unchanged from audit-3-2/3-3's commits:

```bash
cd /data/projects/wp-component-editor/
git log --oneline -- .frameworks/praxis/routes/audit/SKILL.md | head -5
# Compare against the commit that landed audit-3-3 (most recent SKILL editor before audit-4-1)
git diff <audit-3-3-commit-sha>..HEAD -- .frameworks/praxis/routes/audit/SKILL.md
```

The diff should show only Phase 3 changes. Phase 0/1/2 lines unchanged.

6. Phase 4+ stubs intact:

```bash
cd /data/projects/wp-component-editor/
rg -Fc 'Full procedure: see `audit-4-2`' .frameworks/praxis/routes/audit/SKILL.md
rg -Fc 'Full procedure: see `audit-5-1`' .frameworks/praxis/routes/audit/SKILL.md
rg -Fc 'Full procedure: see `audit-5-2`' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1. Zero hits = a Phase 4+ stub was accidentally modified (finding).

---

## Phase P: Pattern-Parity

The Phase 3 section should read like audit-3-3's Phase 1 + Phase 2 procedures — same H3 sub-section granularity, same bash-block format, same working-directory prefix discipline, comparable paragraph length.

```bash
cd /data/projects/wp-component-editor/
rg -n '^## Phase ' .frameworks/praxis/routes/audit/SKILL.md
rg -n '^### ' .frameworks/praxis/routes/audit/SKILL.md
```

Phase 3 section should have multiple H3 sub-sections (recon plan loading, per-area dispatch wave, pre-filter delegation, handoff verification, manifest update). Exact sub-heading wording can vary; what matters is the structural pattern.

Working-directory prefix discipline (if Phase 3 includes bash blocks):

```bash
cd /data/projects/wp-component-editor/ && rg -c 'cd /data/projects/wp-component-editor/' .frameworks/praxis/routes/audit/SKILL.md
```

If Phase 3 added bash blocks, expect the count to increase versus the pre-edit state. If Phase 3 added no bash blocks (procedure is purely prose), that is also acceptable — the pattern is "match audit-3-3's style", not "force-fit bash blocks".

---

## Phase Po — Skipped

Same rationale as audit-3-1/3-2/3-3. Praxis-framework content authored AT this project FOR this project's audit workflow. Phase 3 procedure names this project's paths verbatim (`.context/praxis/audit/`, `.frameworks/praxis/routes/audit/categories/`, etc.) and references this project's templates by path. Project-bound by design.

Exemption from `three-layered-portability-discipline`.

---

## Phase Q: Qualitative Review

Read the expanded Phase 3 section in full. Run the parity self-check from `generator/cross-source-parity-table.md` § Self-check grep block. Every row should return ≥1 hit.

Then verify the following qualitative properties:

1. **Step ID and template path** (parity rows 1, 3):

```bash
cd /data/projects/wp-component-editor/
rg -F 'step: finder' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'generator/audit-finder.md' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit.

2. **Handoff path** (parity row 4):

```bash
cd /data/projects/wp-component-editor/ && rg -F 'audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit. Absence = finding.

3. **Catalogue entry path** (parity row 5):

```bash
cd /data/projects/wp-component-editor/ && rg -F '.frameworks/praxis/routes/audit/categories/{category}.md' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit.

4. **Manifest schema** (parity rows 6, 7, 8):

```bash
cd /data/projects/wp-component-editor/
rg -F 'agents_dispatched' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'finder-{area}-{category}' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'role: finder' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit.

5. **Recon-plan structure** (parity rows 9, 10, 11): read Phase 3 prose and confirm it describes loading the recon plan from `manifest.scope.areas` and enumerating per-area `path` and `categories` sub-fields. Style-wording check.

6. **Wave-based parallel dispatch citation**: Phase 3 prose should reference work-next's wave-based parallel dispatch discipline (one Task-tool call per finder, all in a single assistant message). The reference uses grep-content anchors per L1a convention, NOT line numbers:

```bash
cd /data/projects/wp-component-editor/ && rg -in 'one assistant message\|single assistant message\|parallel.*wave\|wave.*parallel' .frameworks/praxis/routes/audit/SKILL.md | head -5
```

≥1 hit reasonable. The exact phrasing can vary; the discipline must be named.

7. **Per-area batching discipline**: Phase 3 prose should explicitly name the sequential-across-areas, parallel-within-area constraint and the practical Task-tool cap rationale:

```bash
cd /data/projects/wp-component-editor/ && rg -in 'per.area\|per area\|sequential.*area\|wait for' .frameworks/praxis/routes/audit/SKILL.md | head -10
```

Indicative grep. Read Phase 3 prose to confirm the discipline is named explicitly.

8. **Pre-filter delegation**: Phase 3 prose should state that the orchestrator does NOT run pre-filter commands; each finder runs its own:

```bash
cd /data/projects/wp-component-editor/ && rg -in 'pre.?filter\|prefilter' .frameworks/praxis/routes/audit/SKILL.md | head -10
```

≥1 hit. Read the surrounding prose to confirm the orchestrator-does-NOT-run-pre-filter constraint is explicit.

9. **Paths-not-content discipline**: Phase 3 prose should restate or paraphrase work-next's "do not read handoff artifact content" constraint:

```bash
cd /data/projects/wp-component-editor/ && rg -in 'do not read handoff\|verify.*exist' .frameworks/praxis/routes/audit/SKILL.md | head -5
```

≥1 hit in Phase 3 section (Phase 0/1/2 may already reference this discipline; Phase 3 should too).

10. **Empty pre-filter handling**: Phase 3 prose should acknowledge that a finder may write `findings: []` and the orchestrator's behaviour is unchanged (verify file exists, advance):

```bash
cd /data/projects/wp-component-editor/ && rg -in 'findings: \[\]\|empty.*pre' .frameworks/praxis/routes/audit/SKILL.md | head -5
```

≥1 hit expected (the literal `findings: []` is fine; equivalent paraphrasing is also fine).

11. **Phase 3 → Phase 4 transition sentence**: read the last paragraph of Phase 3 prose. It should name Phase 4 (verifier pass) as the next phase. The Phase 4 stub itself remains unchanged.

12. **Internal coherence**: read end-to-end; no dangling references; Phase 2 → Phase 3 → Phase 4 transitions read smoothly.

If Phase Q surfaces findings, `iterate` (or `fail` on iteration 3).

---

## Phase A: Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Read `<task-folder>/handoffs/generator-result-{N}.md`. Find the Acceptance Reasoning section. Confirm it contains per-cluster enumeration per `cross-source-parity-table.md`:

- Cluster A — audit-pipeline.yaml parity (4 claims): step ID, model, prompt path, handoff path
- Cluster B — catalogue path parity (1 claim)
- Cluster C — manifest schema parity (3 claims): agents_dispatched, agent_id pattern, role
- Cluster D — recon-plan structure parity (3 claims): scope.areas, area path, area categories
- Cluster E — discipline citations (2 claims): wave-based dispatch anchor; paths-not-content anchor
- Cluster F — per-area batching (1 claim)
- Cluster G — pre-filter delegation (1 claim)
- Cluster H — empty pre-filter (1 claim)
- Cluster I — stub replacement (1 claim)

Boilerplate ("all parity verified") = Phase A finding.

### Pass 2 — Independent verification

Re-run the parity self-check grep block from `cross-source-parity-table.md` § Self-check. Verify each cluster's claims by independent grep, not by accepting the handoff's prose at face value.

Contradictions between handoff claims and grep results = findings; quote both.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase 1 + S + P + Q + A pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical**: On iteration 3, verdict MUST be `fail` not `iterate`.

**handoff-runtime-read process audit**: the generator's process-reflection should mention reading audit-3-3's generator-result handoff AND the live SKILL.md before editing. If reflection is silent AND Edits landed correctly, log as process observation. If Edits had `old_string` mismatches → finding.

---

## Process Reflection

Write to `<task-folder>/handoffs/process-reflection-evaluator.md` per the standard format. Focus on: parity-table grep friction (false positives/negatives on `path` and `categories` rows); qualitative judgement of Phase 3 prose tone vs audit-3-3 style; any iteration-2 fast-path observations.

## What You Do NOT Do

- Do not modify SKILL.md or any other files. Read-only.
- Do not run the finder subagent yourself — no reality-test in this task.
- Do not summarise error output — paste verbatim.

## Output Format

Write `handoffs/evaluator-result-{N}.md` per `.context/praxis/templates/handoff/evaluator-result.md`.
