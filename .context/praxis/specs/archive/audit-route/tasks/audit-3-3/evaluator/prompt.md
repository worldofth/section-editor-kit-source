# Evaluator: audit-3-3 — Phase 1 + Phase 2 procedures + reality-test

You are the evaluator for `audit-3-3`. The generator authored Phase 1 (recon) and Phase 2 (step-2 gate) procedures in `.frameworks/praxis/routes/audit/SKILL.md` AND ran a reality-test recon dry run that produced `.context/praxis/audit/{YYYY-MM-DD}-1/` artefacts. Your job: assess the work and return a verdict (`pass`, `iterate`, `fail`).

This prompt **adapts** `.context/praxis/templates/evaluator/prompt-markdown-only.md` with a new phase: **Phase R (Reality-Test Verification)**.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Task Context

- Task folder: `.context/praxis/specs/audit-route/tasks/audit-3-3/`
- Generator handoff(s): `<task-folder>/handoffs/generator-result-*.md`
- Validations array: `[lint]`. Phase 1 (Mechanical) runs lint.
- Prescribed lessons: `handoff-runtime-read` (weight 5) + `test-failures-never-out-of-scope` (weight 5) + `cross-source-schema-parity` (weight 5). All three are formally in the lessons array; Phase A (Acceptance Audit) is ON and explicitly verifies cross-source-schema-parity application across the 16-identifier surface.
- This task has `requires_human_review: true`. The evaluator's pass verdict is necessary but not sufficient — the human reviews after the evaluator passes.

## How to Work

Run phases in order: Phase 1 (Mechanical) → Phase S (Structural) → Phase P (Pattern-Parity) → Phase Po (Skipped) → Phase Q (Qualitative) → Phase A (Two-Pass Acceptance) → **Phase R (Reality-Test Verification, NEW)**.

### Fast-Path for Iteration N>1

If iteration N>1 and the generator's handoff reports targeted fixes, verify only the named fixes plus re-run cross-source parity + Phase R. Re-verify all phases only on structural changes.

---

## Phase 1: Mechanical Checks

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

If lint fails on baseline-failing content (`test-failures-never-out-of-scope` is prescribed AND project-wide), `iterate` verdict and capture verbatim error. Green is green, red is red.

---

## Phase S: Structural Verification

1. Deliverable file existence:

```bash
cd /data/projects/wp-component-editor/
ls .frameworks/praxis/routes/audit/SKILL.md
ls -d .context/praxis/audit/$(date -I)-1/
ls .context/praxis/audit/$(date -I)-1/baseline/
ls .context/praxis/audit/$(date -I)-1/recon-plan.yaml
ls .context/praxis/audit/$(date -I)-1/recon-plan.md
ls .context/praxis/audit/$(date -I)-1/manifest.yaml
```

Note: `$(date -I)` may resolve to a different date than the generator's run if more than one day passed between generator and evaluator. If so, list the actual audit folder by pattern:

```bash
cd /data/projects/wp-component-editor/ && ls -d .context/praxis/audit/*-1/ | tail -1
```

All seven listed paths should resolve. Missing = Phase R finding (Phase S structural check); proceed to Phase R for detailed verification.

2. Stub replacement: Phase 1 + Phase 2 stub forward references are GONE:

```bash
cd /data/projects/wp-component-editor/ && rg -Fc 'Full procedure: see `audit-3-3`' .frameworks/praxis/routes/audit/SKILL.md
```

Zero hits expected. ≥1 = stub was appended not replaced (finding).

3. Scope containment. Allowed modifications:
   - `.frameworks/praxis/routes/audit/SKILL.md` (Edit — Phase 1 + Phase 2 sections)
   - `.context/praxis/audit/<date>-1/` and contents (new, expected reality-test artefacts)
   - Task-folder bookkeeping (handoffs, process reflections)
   - Possibly in-scope fix targets per `test-failures-never-out-of-scope` (audit-recon.md, audit-3-1's SKILL prose, audit-3-2's SKILL prose) — verify against the generator handoff's Deviations section

Disallowed (unless explicitly named in Deviations as in-scope fixes):
   - routes.md, audit-pipeline.yaml, commands.json, spec.md, composition-diagram.md
   - Other audit-* templates beyond audit-recon.md
   - Source code files (`.ts`, `.tsx`, `.php`)

```bash
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat
```

Cross-reference modified files against the generator handoff's Files Changed and Deviations sections. Unaccounted modifications = scope-containment finding.

4. Pin sentence preserved:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'templates/base/audit-pipeline.yaml`; any drift is a finding' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit. Absence = finding.

5. Phase 0 unchanged: audit-3-2's expanded Phase 0 section should be untouched. Diff against the commit that landed audit-3-2:

```bash
cd /data/projects/wp-component-editor/
# Inspect that Phase 0 section's content is unchanged from audit-3-2's commit
git log --oneline -- .frameworks/praxis/routes/audit/SKILL.md | head -5
git diff <audit-3-2-commit-sha>..HEAD -- .frameworks/praxis/routes/audit/SKILL.md
```

The diff should show only Phase 1 + Phase 2 changes. Phase 0 lines unchanged.

---

## Phase P: Pattern-Parity

Phase 1 and Phase 2 sections should read like audit-3-2's Phase 0 procedure — same bash-block format, same working-directory prefix discipline, same sub-heading granularity (H3 sub-sections), comparable paragraph length.

```bash
cd /data/projects/wp-component-editor/
rg -n '^## Phase ' .frameworks/praxis/routes/audit/SKILL.md
rg -n '^### ' .frameworks/praxis/routes/audit/SKILL.md
```

Note H3 sub-sections inside each Phase 0/1/2 section; verify Phase 1 + Phase 2 use H3s similarly to Phase 0. The exact sub-heading wording can vary; what matters is the structural pattern (each phase has internal sub-structure when the procedure is non-trivial).

Bash blocks:

```bash
cd /data/projects/wp-component-editor/ && rg -n '^```bash' .frameworks/praxis/routes/audit/SKILL.md | head -20
```

Expect multiple bash blocks per phase section. Working-directory prefix discipline:

```bash
cd /data/projects/wp-component-editor/ && rg -c 'cd /data/projects/wp-component-editor/' .frameworks/praxis/routes/audit/SKILL.md
```

Multiple hits (count appropriate to the bash-block count).

---

## Phase Po — Skipped

Same rationale as audit-3-1 and audit-3-2. Praxis-framework content authored AT this project FOR this project's audit workflow. Phase 1 + Phase 2 procedures name this project's paths verbatim (`.context/praxis/audit/`, etc.) and reference this project's templates by path. Project-bound by design; standard portability grep would flood with expected hits.

Exemption from `three-layered-portability-discipline`. Alternative externalisation pattern documented in `generator/skill-implementation.md`.

---

## Phase Q: Qualitative Review

Read the expanded Phase 1 + Phase 2 sections in full.

1. **audit-recon.md template reference**:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'generator/audit-recon.md' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit in Phase 1 section. Absence = finding.

2. **audit-step2-decision.md template reference**:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'review/audit-step2-decision.md' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit in Phase 2 section.

3. **Step ID and handoff-path verbatim citations**:

```bash
cd /data/projects/wp-component-editor/
rg -F 'step: recon' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'step: step2-decision' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/recon-plan.yaml' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/recon-plan.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/gates/step2-decision.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'type: human' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit. Missing identifier = cross-source-schema-parity finding.

4. **Three sequential decisions named in Phase 2 prose** (indicative-keyword grep):

```bash
cd /data/projects/wp-component-editor/
rg -in 'decision 1' .frameworks/praxis/routes/audit/SKILL.md | head -5
rg -in 'decision 2' .frameworks/praxis/routes/audit/SKILL.md | head -5
rg -in 'decision 3' .frameworks/praxis/routes/audit/SKILL.md | head -5
```

The three decision names (Areas, Categories, Effort estimates) should appear in Phase 2 prose. Exact wording can vary; indicative.

5. **Manifest field references**:

```bash
cd /data/projects/wp-component-editor/
for f in agents_dispatched gates phases; do
  echo "$f: $(rg -Fc "$f" .frameworks/praxis/routes/audit/SKILL.md)"
done
```

Each ≥2 (now-appearing in Phase 1 + Phase 2 prose plus Phase 0's earlier references).

6. **Orchestrator-discipline alignment** (indicative): Phase 1 prose should NOT direct the orchestrator to read recon-plan content. Phase 2 prose's main-thread dispatch is the exception (the human-decision step reads the recon-plan.md surface in the main thread, which is NOT orchestrator content-read).

   Read Phase 1's "Orchestrator role in Phase 1" sub-section (or equivalent) and confirm it says "verifies handoff existence; does NOT read recon-plan content." Style-wording-finding-only-if-clearly-violated.

7. **Cancellation path in Phase 2**: indicative keyword grep:

```bash
cd /data/projects/wp-component-editor/ && rg -i 'cancel\|abort' .frameworks/praxis/routes/audit/SKILL.md | head -5
```

≥1 hit expected. Phase 2 prose should name the cancellation endpoint.

8. **Internal coherence**: read end-to-end; no dangling references; Phase 1 transitions to Phase 2 naturally; Phase 2 transitions to Phase 3 (still stubbed by audit-3-1).

If Phase Q surfaces findings, `iterate` (or `fail` on iteration 3).

---

## Phase A: Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Read `<task-folder>/handoffs/generator-result-{N}.md`. Find the Acceptance Reasoning section. Confirm it contains:

- Step IDs (2 claims): `step: recon`, `step: step2-decision`
- Template paths (2 claims): audit-recon.md, audit-step2-decision.md
- Handoff paths (3 claims): recon-plan.yaml, recon-plan.md, gates/step2-decision.md
- Dispatch markers (1 claim): `type: human` for Phase 2
- Decision names (3 claims): Areas, Categories, Effort estimates
- Manifest field references (4 claims): agents_dispatched, gates, scope.areas, phases
- Cancellation path (1 claim)
- Predecessor-stub replacement (2 claims): both Phase 1 and Phase 2 stub forward references gone
- Reality-test artefact existence (2 claims): recon-plan.yaml and recon-plan.md exist
- A5 observation (1 claim): handoff records explicit A5 verdict (Confirmed / Refined / Invalidated)
- Scope containment (1 claim)

Boilerplate ("all parity verified") = Phase A finding.

### Pass 2 — Independent verification

Re-run the grep suite from the generator's self-check block. Verify each cluster's claims.

```bash
cd /data/projects/wp-component-editor/

# Step IDs, template paths, handoff paths, dispatch markers (already greppes above in Phase Q)

# Stub replacement (0 expected)
rg -Fc 'Full procedure: see `audit-3-3`' .frameworks/praxis/routes/audit/SKILL.md

# Reality-test artefacts (1 expected each)
audit_dir=$(ls -d .context/praxis/audit/*-1/ 2>/dev/null | tail -1)
ls "$audit_dir/recon-plan.yaml"
ls "$audit_dir/recon-plan.md"
ls "$audit_dir/manifest.yaml"
ls -d "$audit_dir/baseline/"
```

Contradictions between handoff claims and grep results = findings; quote both.

---

## Phase R: Reality-Test Verification (NEW)

The novel phase for audit-3-3. Confirms the reality-test executed correctly and the A5 verdict is grounded.

1. **Audit folder exists with expected contents**:

```bash
cd /data/projects/wp-component-editor/
audit_dir=$(ls -d .context/praxis/audit/*-1/ 2>/dev/null | tail -1)
echo "Audit dir: $audit_dir"
ls "$audit_dir/baseline/"
ls "$audit_dir/recon-plan.yaml"
ls "$audit_dir/recon-plan.md"
ls "$audit_dir/manifest.yaml"
```

All expected paths resolve. The baseline directory should contain (at minimum) `type-check.txt`, `lint.txt`, `build.txt`, `git-log-recent.txt`, `git-stat-recent.txt`, `file-inventory.txt` — the six artefacts audit-3-2's procedure prescribes. Missing baseline files = Phase R finding (the generator did not faithfully execute Phase 0's procedure during the reality-test).

2. **recon-plan.yaml structure**: Read the file. Confirm it has the expected top-level shape per spec § Data Models extended for recon scope: `audit_id`, `generated`, `proposed_scope`, `areas`. The `areas` array should have entries with name/path/categories/cross_cutting/effort_estimate/reasoning.

3. **recon-plan.md structure**: Read the file. Confirm it presents the same data as the .yaml in markdown form — areas listed with their per-area details, reasoning prose legible. This is the surface Phase 2 would present to the human.

4. **Generator handoff A5 observation**: Read the `## Reality-Test Execution Notes` section of `generator-result-{N}.md`. Confirm:
   - A5 status named explicitly (Confirmed / Refined / Invalidated)
   - Rationale grounded in observations from the recon-plan content
   - Any in-scope fixes named with file path + line range + description

   If the A5 observation is missing, boilerplate, or unsupported by the recon-plan content, set verdict to `iterate` (Phase R finding).

5. **Manifest at end of reality-test**: Read `$audit_dir/manifest.yaml`. Confirm:
   - `audit_id` matches the folder name
   - `status: in_progress` (NOT complete — the dry run stopped after Phase 1)
   - `phases` array has entries for `phase: 0` and `phase: 1`, both status: complete
   - `agents_dispatched` has the recon entry
   - `gates` is empty (the dry run stopped before Phase 2)
   - `scope.areas` is empty (Phase 2 populates this; the dry run didn't run Phase 2)

6. **Sensibility check on the recon-plan**: Read the recon-plan.md prose briefly. Ask:
   - Do the proposed areas correspond to actual structural divisions of this project (e.g., `src/`, `src/lib/`, `tests/`, `site/wp-content/`, etc.)?
   - Do the categories assigned per area match the catalogue's 14 starter categories?
   - Is the reasoning legible (not boilerplate, not vacuous)?

   This is a qualitative check; subjective findings are possible. If the recon plan is clearly nonsensical (areas point at directories that don't exist; categories include ones not in the catalogue; reasoning is incoherent), set verdict to `iterate`.

7. **In-scope fix verification**: If the generator's Deviations section names in-scope fixes (audit-3-1 SKILL prose / audit-3-2 SKILL prose / audit-recon.md), inspect each fix briefly. Was the fix targeted? Did it actually address the bug? Is the fix recorded with file path + line range?

If Phase R surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase 1 + S + P + Q + A + R pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical**: On iteration 3, verdict MUST be `fail` not `iterate`.

**handoff-runtime-read process audit**: the generator's process-reflection should mention reading BOTH audit-3-1's AND audit-3-2's generator-result handoffs. If reflection is silent AND Edits landed correctly, log as process observation. If Edits had `old_string` mismatches → finding.

**test-failures-never-out-of-scope**: if the reality-test surfaced a bug that the generator DEFERRED to a successor task (instead of fixing in scope), that is a Critical finding.

---

## Process Reflection

Write to `<task-folder>/handoffs/process-reflection-evaluator.md` per the standard format. Focus on: Phase R verification friction, ambiguity in the reality-test acceptance criteria, the qualitative judgement of the recon-plan sensibility check.

## What You Do NOT Do

- Do not modify SKILL.md, reality-test artefacts, or any other files. Read-only.
- Do not interpret recon-plan sensibility as a hard pass/fail unless clearly nonsensical (subjective judgement; bias toward generator's verdict).
- Do not run the recon subagent yourself — the reality-test was executed by the generator; you verify its outcome.
- Do not summarise error output — paste verbatim.

## Output Format

Write `handoffs/evaluator-result-{N}.md` per `.context/praxis/templates/handoff/evaluator-result.md`.
