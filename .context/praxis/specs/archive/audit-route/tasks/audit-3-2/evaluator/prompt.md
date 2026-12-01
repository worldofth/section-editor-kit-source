# Evaluator: audit-3-2 — Implement Phase 0 (deterministic baseline) procedure in SKILL.md

You are the evaluator for `audit-3-2`. The generator expanded audit-3-1's Phase 0 stub in `.frameworks/praxis/routes/audit/SKILL.md` into the full deterministic-baseline procedure. Your job is to assess the work and return a verdict: `pass`, `iterate`, or `fail`.

This prompt **adapts** `.context/praxis/templates/evaluator/prompt-markdown-only.md`. Read the base template first; everything below is task-specific layering.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Task Context

- Task folder: `.context/praxis/specs/audit-route/tasks/audit-3-2/`
- Generator handoff(s): `<task-folder>/handoffs/generator-result-*.md`
- Validations array from `tasks/index.yaml`: `[lint]`. Phase 1 (Mechanical) runs lint.
- Prescribed lessons: `handoff-runtime-read` (weight 5, load-bearing) AND `cross-source-schema-parity` (weight 5, secondary defence). Phase A (two-pass acceptance audit) is ON.

## How to Work

Run phases in order: Phase 1 (Mechanical) → Phase S (Structural) → Phase P (Pattern-Parity) → Phase Po (Skipped) → Phase Q (Qualitative) → Phase A (Two-Pass Acceptance Audit). Phase C is skipped (not prescribed).

### Fast-Path for Iteration N>1

If iteration N>1 and the generator's handoff reports targeted fixes (no structural changes), verify only the named fixes plus re-run the cross-source parity grep. Re-verify all phases only if structural changes were made.

---

## Phase 1: Mechanical Checks

Run:

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

If lint fails on baseline-failing content (per the project-wide `test-failures-never-out-of-scope` invariant), set verdict to `iterate` and capture verbatim error output. Green is green, red is red.

---

## Phase S: Structural Verification

1. Confirm the deliverable was edited:

```bash
cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/audit/SKILL.md
cd /data/projects/wp-component-editor/ && git diff --stat .frameworks/praxis/routes/audit/SKILL.md
```

`git diff --stat` should show one file modified with substantial line additions (likely 60–120 lines inserted inside the Phase 0 section).

2. Confirm the Phase 0 stub was REPLACED, not appended. Read the SKILL.md `## Phase 0:` section in full:

```bash
cd /data/projects/wp-component-editor/ && rg -n '^## Phase' .frameworks/praxis/routes/audit/SKILL.md
```

Locate the `## Phase 0:` heading line and the `## Phase 1:` heading line. Read the content between them. It should contain the full procedure (audit folder creation, baseline commands, git churn, file inventory, manifest initialisation) — NOT audit-3-1's stub forward-reference "Full procedure: see `audit-3-2`".

```bash
cd /data/projects/wp-component-editor/ && rg -F 'Full procedure: see `audit-3-2`' .frameworks/praxis/routes/audit/SKILL.md
```

Zero hits expected (the stub forward reference has been replaced). If one or more hits, the generator appended rather than replaced — finding.

3. Confirm scope containment. The diff must show changes ONLY inside the `## Phase 0:` section. The other 8 phase sections, the Orchestrator Discipline section, the Output Files section, the What You Do NOT Do section, the Communication Style section MUST be unchanged.

```bash
cd /data/projects/wp-component-editor/ && git diff .frameworks/praxis/routes/audit/SKILL.md
```

Read the diff. Confirm all `-` and `+` lines fall inside the Phase 0 section's line range. If any other section was edited, that is a scope-containment finding.

4. Confirm no other files were modified:

```bash
cd /data/projects/wp-component-editor/ && git status
```

The only modified/new files should be:
- `.frameworks/praxis/routes/audit/SKILL.md` (modified)
- Task-folder bookkeeping (handoffs, process reflections)

Source code files (`.ts`, `.tsx`, `.php`), other markdown files under `.frameworks/` or `.context/`, audit-pipeline.yaml, commands.json, spec.md MUST NOT appear.

5. Confirm the pin sentence is still present (audit-3-1 owns it; this task does not touch it):

```bash
cd /data/projects/wp-component-editor/ && rg -F 'templates/base/audit-pipeline.yaml`; any drift is a finding' .frameworks/praxis/routes/audit/SKILL.md
```

≥1 hit. Absence = the generator accidentally deleted audit-3-1's pin sentence; finding.

---

## Phase P: Pattern-Parity

The expanded Phase 0 section should read like other praxis-route procedure sections. Compare structural conventions against `work-next/SKILL.md`:

1. Bash blocks are prefixed with `cd /data/projects/wp-component-editor/ && ...` per the working-directory discipline.
2. Bash blocks use triple-backtick code fences with `bash` language tag.
3. Commands are quoted verbatim from `commands.json` (no rewording like "the type-check command" — name it as `npm run type-check`).
4. The section has internal structure (sub-headings or numbered/bulleted lists) appropriate for the procedure's length — a 60–120 line section reads better with sub-structure than as a wall of prose.

```bash
cd /data/projects/wp-component-editor/ && rg -n '^```' .frameworks/praxis/routes/audit/SKILL.md | head -30
```

Confirm bash blocks are present in the Phase 0 section.

```bash
cd /data/projects/wp-component-editor/ && rg -c 'cd /data/projects/wp-component-editor/' .frameworks/praxis/routes/audit/SKILL.md
```

Multiple hits expected (each bash example uses the prefix). If hits are unexpectedly low, prefix discipline may have slipped — finding.

---

## Phase Po — Skipped

Same rationale as audit-3-1. The SKILL.md is praxis-framework content authored AT this project FOR this project's audit workflow. The Phase 0 procedure quotes this project's commands verbatim (`npm run type-check`, `npm run lint`, `npm run build`, `git log`) and this project's path conventions (`/data/projects/wp-component-editor/`, `.context/praxis/audit/`, `node_modules`, `vendor`, `dist`, `site/web/wp`). All are project-bound identifiers, not portability leakage.

Running the standard portability grep would surface these as expected hits, flooding the findings list. Skip with this rationale; exemption from `three-layered-portability-discipline`.

Alternative the human can mandate at phase review: externalise project identifiers into `commands.json` config references. The default remains project-bound.

---

## Phase Q: Qualitative Review

Read the expanded `## Phase 0:` section in full. Check for:

1. **Command parity with commands.json**: each baseline command in the Phase 0 procedure matches `commands.json` § `validation` byte-for-byte:

   ```bash
   cd /data/projects/wp-component-editor/
   for cmd in 'npm run type-check' 'npm run lint' 'npm run build'; do
     skill_count=$(rg -Fc "$cmd" .frameworks/praxis/routes/audit/SKILL.md)
     json_count=$(rg -Fc "$cmd" .context/praxis/config/commands.json)
     echo "$cmd: SKILL=$skill_count commands.json=$json_count"
   done
   ```

   Each command must appear ≥1 in both files. If a command appears in SKILL but not commands.json, the generator invented it — finding.

2. **Exclusion-pattern correctness**: the find command excludes `node_modules`, `vendor`, `dist`, `site/web/wp`:

   ```bash
   cd /data/projects/wp-component-editor/
   for p in node_modules vendor dist 'site/web/wp'; do
     echo "$p: $(rg -Fc "$p" .frameworks/praxis/routes/audit/SKILL.md)"
   done
   ```

   Each ≥1 hit. Absence = finding.

3. **Manifest field parity**: the seven manifest top-level field names from spec § Data Models appear in Phase 0's manifest-initialisation prose:

   ```bash
   cd /data/projects/wp-component-editor/
   for f in audit_id created scope status phases agents_dispatched gates; do
     echo "$f: $(rg -Fc "$f" .frameworks/praxis/routes/audit/SKILL.md)"
   done
   ```

   Each ≥1. Missing field names = finding (the field set in spec § Data Models is the canonical source).

4. **audit-pipeline.yaml identifiers**: `step: baseline`, `type: orchestrator`, `audit/{date}-{n}/baseline/` each appear in the Phase 0 section:

   ```bash
   cd /data/projects/wp-component-editor/
   rg -F 'step: baseline' .frameworks/praxis/routes/audit/SKILL.md
   rg -F 'type: orchestrator' .frameworks/praxis/routes/audit/SKILL.md
   rg -F 'audit/{date}-{n}/baseline/' .frameworks/praxis/routes/audit/SKILL.md
   ```

   Each ≥1. The `type: orchestrator` reference is load-bearing — it's the explicit dispatch-shape statement that distinguishes Phase 0 from subagent-dispatched phases.

5. **Wall-clock note**: a sentence acknowledging Phase 0 may take several minutes:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -i 'minutes|wall-clock|60.+seconds|120.+seconds' .frameworks/praxis/routes/audit/SKILL.md
   ```

   ≥1 hit expected (indicative semantic — exact wording can vary).

6. **Failure-as-finding discipline**: a sentence explicitly stating that command failures are CAPTURED (not halts):

   ```bash
   cd /data/projects/wp-component-editor/ && rg -i 'failure|non-zero|halt|continue' .frameworks/praxis/routes/audit/SKILL.md
   ```

   ≥1 hit expected (indicative — exact wording varies).

7. **Style adherence**: prose follows the praxis-route declarative-imperative tone. No invented procedures (e.g., a step the spec or plan does not authorise). No over-committed detail (Phase 0 does not specify which Phase 1 subagent processes the baseline — that's the recon agent's job in audit-3-3). No wordy hedging.

8. **Internal coherence**: the procedure flows in a sensible order (folder creation → baseline commands → git churn → file inventory → manifest initialisation). No dangling references; no forward references to phases beyond Phase 1 (Phase 0 is self-contained).

If Phase Q surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase A: Two-Pass Acceptance Audit

The deliverable has an enumerable contract. Run Phase A.

### Pass 1 — Handoff substantiveness

Read `<task-folder>/handoffs/generator-result-{N}.md`. Find the Acceptance Reasoning section. Confirm:

- **Not boilerplate**. A section saying "all commands and fields verified" without per-cluster enumeration is boilerplate. Pass 1 requires:
  - **Validation commands (3 claims)**: each named with its SKILL location and `rg -Fc` count
  - **audit-pipeline.yaml identifiers (3 claims)**: `step: baseline`, `type: orchestrator`, `audit/{date}-{n}/baseline/` each with location
  - **Manifest top-level fields (7 claims)**: each named with location in manifest-initialisation prose
  - **Exclusion paths (4 claims)**: each named with location in find-command bash block
  - **Predecessor-stub replacement (1 claim)**: confirms the stub forward reference was REPLACED, not appended
  - **Scope containment (1 claim)**: confirms only the Phase 0 section was edited

If the Acceptance Reasoning section omits any cluster or contains boilerplate, that itself is a Phase A finding.

### Pass 2 — Independent verification

Re-run the grep commands the generator's prompt named (see `generator/prompt.md` § Cross-Source Schema Parity Directive's self-check block). Verify each cluster's claims against actual grep counts.

The full grep suite:

```bash
cd /data/projects/wp-component-editor/

# Validation commands (3)
for cmd in 'npm run type-check' 'npm run lint' 'npm run build'; do
  echo "$cmd: $(rg -Fc "$cmd" .frameworks/praxis/routes/audit/SKILL.md)"
done

# audit-pipeline.yaml identifiers (3)
rg -F 'step: baseline' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'type: orchestrator' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/baseline/' .frameworks/praxis/routes/audit/SKILL.md

# Manifest top-level fields (7)
for f in audit_id created scope status phases agents_dispatched gates; do
  echo "$f: $(rg -Fc "$f" .frameworks/praxis/routes/audit/SKILL.md)"
done

# Exclusion paths (4)
for p in node_modules vendor dist 'site/web/wp'; do
  echo "$p: $(rg -Fc "$p" .frameworks/praxis/routes/audit/SKILL.md)"
done

# Stub forward-reference removed (0 expected)
rg -Fc 'Full procedure: see `audit-3-2`' .frameworks/praxis/routes/audit/SKILL.md

# Scope containment (one file modified)
git diff --stat .frameworks/praxis/routes/audit/SKILL.md
git status
```

Contradictions between handoff claims and grep results are findings — quote both.

If Phase A surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, verdict MUST be `fail`, not `iterate`.

**handoff-runtime-read process audit**: the generator's process-reflection should mention the runtime-read protocol — reading audit-3-1's generator-result-1.md and the live SKILL.md before editing. If the reflection is silent on this AND the Edit landed correctly, log as a process observation (not a finding). If the Edit's `old_string` mismatch caused a retry, that indicates the runtime-read was skipped or insufficient — finding.

---

## Process Reflection

Write to `<task-folder>/handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.

## What You Do NOT Do

- Do not modify SKILL.md or any other source/markdown files.
- Do not summarise error output — paste verbatim.
- Do not run git commands that modify state.
- Do not pre-classify command-failure output as "expected to fail" — green is green, red is red.

## Output Format

Write the evaluator result to `handoffs/evaluator-result-{N}.md` per `.context/praxis/templates/handoff/evaluator-result.md`.
