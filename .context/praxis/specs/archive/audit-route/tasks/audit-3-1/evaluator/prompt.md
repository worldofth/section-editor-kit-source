# Evaluator: audit-3-1 — Author the audit-route SKILL.md and update routes.md

You are the evaluator for `audit-3-1`. The generator authored two files: `.frameworks/praxis/routes/audit/SKILL.md` (new) and `.frameworks/praxis/routes.md` (edited to add a new `## Audit` section). Your job is to assess the work and return a verdict: `pass`, `iterate`, or `fail`.

This prompt **adapts** `.context/praxis/templates/evaluator/prompt-markdown-only.md`. Read the base template first; everything below layers on top of its discipline (Search-Tool Discipline, Working Directory prefix rule, fast-path for iteration N>1, phase definitions S / P / Po / Q / A).

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Task Context

- Task folder: `.context/praxis/specs/audit-route/tasks/audit-3-1/`
- Generator handoff(s): `<task-folder>/handoffs/generator-result-*.md` (highest-numbered iteration is the latest)
- Validations array from `tasks/index.yaml`: `[lint]`. Phase 1 (Mechanical) runs lint.
- Prescribed lesson: `cross-source-schema-parity` (weight 5, fundamental) — load-bearing. Phase A (two-pass acceptance audit) is ON because the deliverable has an enumerable contract (36-identifier parity table). Phase C (source-citation spot-check) is OFF (no `spec-assumption-verification` prescribed).

## How to Work

Run the phases below in order: Phase 1 (Mechanical), Phase S (Structural), Phase P (Pattern-Parity), Phase Po (Skipped with documented rationale below), Phase Q (Qualitative), Phase A (Two-Pass Acceptance Audit). Phase C is skipped (lesson not prescribed).

### Fast-Path for Iteration N>1

If iteration N>1 and the generator's handoff reports targeted fixes (no structural changes), verify only the named fixes plus re-run the cross-source parity grep. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

---

## Phase 1: Mechanical Checks

The task's validations array is `[lint]`. Run:

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

The lint command's coverage of markdown is partial (depending on the project's lint config). If lint fails on content the generator did NOT touch, that is a baseline-failing condition — per the prescribed lesson `test-failures-never-out-of-scope`, baseline failures FAIL the task. (This lesson is not on audit-3-1's prescribed list but is in force project-wide. If lint is red, set verdict to `iterate` and capture the verbatim error output.)

If lint passes (or has no rules applicable to the generator's diff), proceed to Phase S.

---

## Phase S: Structural Verification

1. Confirm the deliverables exist:

```bash
cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md
```

Both must list. The SKILL.md is new; the routes.md is updated.

2. Confirm SKILL.md frontmatter is present and well-formed:

```bash
cd /data/projects/wp-component-editor/ && head -10 .frameworks/praxis/routes/audit/SKILL.md
```

Required fields: `name`, `description`, `user-invocable`, `argument-hint`, `model`, `effort`. Frontmatter sits between `---` delimiters at the top of the file.

3. Confirm SKILL.md top-level section ordering. Run:

```bash
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/praxis/routes/audit/SKILL.md
```

Expected H2 sections in order:

- `## Context Loading on Startup`
- `## Phase 0: Deterministic Baseline`
- `## Phase 1: Recon`
- `## Phase 2: Step-2 Human-Decision Gate`
- `## Phase 3: Finder Wave`
- `## Phase 4: Verifier Pass`
- `## Phase 5: Vertical Synthesis`
- `## Phase 6: Horizontal Synthesis`
- `## Phase 7: Synthesis-Review Gate`
- `## Phase 8: Overview`
- `## Orchestrator Discipline`
- `## Output Files`
- `## What You Do NOT Do`
- `## Committing After Completion` (optional but expected)
- `## Communication Style`

Minor variation in the H2 names (e.g., `## Phase 0: Baseline` vs `## Phase 0: Deterministic Baseline`) is acceptable if the prose mirrors the spec's Phase-N naming. Missing or reordered sections = finding.

4. Confirm routes.md gained the new `## Audit` section between `## Execution` and `## Maintenance`:

```bash
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/praxis/routes.md
```

Expected order: Authoring → Execution → **Audit** → Maintenance → Reflection → Diagrams → Bootstrap. Audit between Execution and Maintenance = pass. Anywhere else = finding.

5. Run `git status` in the working directory. The only modified/new files should be:
   - `.frameworks/praxis/routes/audit/SKILL.md` (new)
   - `.frameworks/praxis/routes.md` (modified)
   - Task-folder bookkeeping (handoffs, process reflections)

Source code files (`.ts`, `.tsx`, `.php`) MUST NOT appear. composition-diagram.md, audit-pipeline.yaml, audit-* templates MUST NOT appear (audit-3-1 does not edit them).

### Predecessor-Artefact Existence Check

The SKILL.md references files by relative path. Confirm each referenced path exists:

```bash
cd /data/projects/wp-component-editor/
ls .context/praxis/templates/base/audit-pipeline.yaml
ls .context/praxis/templates/generator/audit-recon.md
ls .context/praxis/templates/generator/audit-finder.md
ls .context/praxis/templates/generator/audit-verifier.md
ls .context/praxis/templates/generator/audit-synthesis-vertical.md
ls .context/praxis/templates/generator/audit-synthesis-horizontal.md
ls .context/praxis/templates/generator/audit-overview.md
ls .context/praxis/templates/handoff/audit-finding.md
ls .context/praxis/templates/review/audit-step2-decision.md
ls .context/praxis/templates/review/audit-synthesis-review-decision.md
ls .frameworks/praxis/routes/work-next/SKILL.md
ls .frameworks/praxis/references/communication-style.md
```

Every referenced path must resolve. A dangling link is a Phase S finding even if the prose is correct.

---

## Phase P: Pattern-Parity

The SKILL.md mirrors `.frameworks/praxis/routes/work-next/SKILL.md` structurally. Confirm shape parity.

1. Frontmatter field set. SKILL.md frontmatter should contain the same field set as work-next's:

```bash
cd /data/projects/wp-component-editor/ && head -10 .frameworks/praxis/routes/work-next/SKILL.md
cd /data/projects/wp-component-editor/ && head -10 .frameworks/praxis/routes/audit/SKILL.md
```

Same keys present: `name`, `description`, `user-invocable`, `argument-hint`, `model`, `effort`. Values differ (audit-specific).

2. routes.md `## Audit` section shape vs adjacent sections. Read the live routes.md and confirm the new section mirrors the run-e2e entry's shape:

   - H2 heading: `## Audit`
   - One-paragraph section preamble describing what the section covers
   - Single bullet (or more, but audit ships one route): `- [audit](routes/audit/SKILL.md) — <description>`
   - Description paragraph 4–6 sentences ending with `Trigger phrases: "...", "...", ...`

The diff for the routes.md edit should show only the new section's insertion; existing content above (Execution) and below (Maintenance) MUST NOT be modified.

```bash
cd /data/projects/wp-component-editor/ && git diff .frameworks/praxis/routes.md
```

If existing content was edited, that is a scope-containment finding (Phase Q).

---

## Phase Po — Skipped

This deliverable is **praxis-framework content authored AT this project FOR this project's audit workflow**. The SKILL.md is at `.frameworks/praxis/routes/audit/SKILL.md` and the routes.md edit registers it in the praxis routes index. The standard portability grep would surface dozens of expected hits — the SKILL prose names this project's commands (`npm run type-check`, `npm run lint`, `npm run build`, `git log`), this project's working-directory anchor (`/data/projects/wp-component-editor/`), and the project's output path convention (`.context/praxis/audit/`). All are this project's own identifiers, not portability leakage.

Running the standard portability grep against this content would flood the findings list with expected hits, drowning real findings in noise. Either outcome (flood vs allowlist) is worse than a skip with documented rationale.

**Exemption claim**: audit-3-1 is exempt from `three-layered-portability-discipline` because the deliverable is project-bound by design. The route is designed to run audits on this project; project-portability is not its contract.

The alternative the human can mandate at phase review: refactor the SKILL.md to externalise project-specific identifiers into config-references against `.context/praxis/config/commands.json`. The forward-debt pattern is captured in `generator/skill-implementation.md` § Externalise Project Identifiers via Config Lookup. The default remains project-bound; externalisation is the response to a portability mandate that the human has not yet made.

---

## Phase Q: Qualitative Review

1. Re-read `.frameworks/praxis/routes/audit/SKILL.md` in full (use the Read tool — for iteration 1 the file is untracked and won't appear in `git diff`). On later iterations, `git diff` shows the changes.

2. Check for:

   - **Scope containment**: only SKILL.md and routes.md are touched. No composition-diagram.md, audit-pipeline.yaml, audit-* template, or source code files were modified.
   - **Internal coherence**: SKILL prose's per-phase stubs reference successor tasks (audit-3-2, audit-3-3, audit-4-1, audit-4-2, audit-5-1, audit-5-2) correctly. No dangling forward references to phantom tasks.
   - **Pin-sentence presence**: the canonical-source pin sentence ("This route's step IDs, handoff paths, and template references mirror `.context/praxis/templates/base/audit-pipeline.yaml`; any drift is a finding.") appears near the top of SKILL.md.

   ```bash
   cd /data/projects/wp-component-editor/ && rg -F 'mirrors `.context/praxis/templates/base/audit-pipeline.yaml`' .frameworks/praxis/routes/audit/SKILL.md
   ```

   At least one hit expected. Absence = finding.

   - **Orchestrator-discipline citations**: the SKILL's `## Orchestrator Discipline` subsection cites `work-next/SKILL.md:101–102`, `:287–296`, `:583–592`. Verbatim grep — absence is a finding:

   ```bash
   cd /data/projects/wp-component-editor/
   rg -F 'work-next/SKILL.md:101' .frameworks/praxis/routes/audit/SKILL.md
   rg -F 'work-next/SKILL.md:287' .frameworks/praxis/routes/audit/SKILL.md
   rg -F 'work-next/SKILL.md:583' .frameworks/praxis/routes/audit/SKILL.md
   ```

   Each must return ≥1 hit. Absence is a finding.

   - **Trigger-phrase completeness**: the SKILL frontmatter `description` field and the routes.md audit entry's description each list all five trigger phrases. Verbatim grep:

   ```bash
   cd /data/projects/wp-component-editor/
   for phrase in 'run an audit' 'audit the codebase' 'deep audit' 'code audit'; do
     skill_count=$(rg -Fc "$phrase" .frameworks/praxis/routes/audit/SKILL.md)
     routes_count=$(rg -Fc "$phrase" .frameworks/praxis/routes.md)
     echo "$phrase: SKILL=$skill_count routes=$routes_count"
   done
   rg -Fc 'audit `src/`' .frameworks/praxis/routes/audit/SKILL.md
   rg -Fc 'audit `src/`' .frameworks/praxis/routes.md
   ```

   Each phrase must appear at least once in each file. The 5th phrase `audit `src/`` uses backticks; the literal-grep handles that.

   - **Style adherence**: prose follows praxis communication-style convention. Compare against work-next/SKILL.md's tone — declarative imperative, second-person ("You are..."), concise. Wordy or overly hedged prose is a Phase Q finding.

   - **No fabricated detail in stubs**: stub phases reference successor task IDs and audit-pipeline.yaml step IDs/handoff paths but do NOT invent commands, dispatch shapes, or procedural details beyond what spec.md + audit-pipeline.yaml authorise. A stub that says "Phase 3 dispatches three waves of seven categories each" would be over-committed without spec basis; the right shape names the wave-based pattern and refers to audit-4-1 for the full procedure.

3. Run `git diff .frameworks/praxis/routes.md` and confirm only the `## Audit` section was inserted. Existing sections (Authoring, Execution, Maintenance, Reflection, Diagrams, Bootstrap) MUST NOT be modified.

If Phase Q surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase A: Two-Pass Acceptance Audit

The prescribed lesson is `cross-source-schema-parity`. The deliverable has an enumerable contract (the 36-row parity table in `generator/cross-source-parity-table.md`). Run Phase A.

### Pass 1 — Handoff substantiveness

Read `<task-folder>/handoffs/generator-result-{N}.md`. Find the Acceptance Reasoning section. Confirm:

- **Not boilerplate**. A section that says "all 36 identifiers verified" without per-cluster enumeration is boilerplate. Pass 1 requires the per-cluster claim breakdown described in `generator/cross-source-parity-table.md` § Acceptance Reasoning enumeration shape: Step IDs (9 claims) / Handoff paths (9 claims) / Template paths (8 claims) / Step-type markers (2 claims) / work-next citations (3 claims) / Trigger phrases (5 claims) / routes.md insertion (1 claim) / Pin sentence (1 claim). Each cluster names where verification holds.

- **Per-claim verifiability**. For each cluster, the handoff names the SKILL section or filename where the identifier appears, plus the count or quoted occurrence. A claim like "step ID `recon` appears in SKILL.md at the Phase 1 heading and prose" is verifiable; a claim like "all step IDs are present" is not.

If Pass 1 surfaces a thin Acceptance Reasoning section, that itself is a finding (treat as Phase A finding).

### Pass 2 — Independent verification

Re-grep the deliverable independently and verify each handoff claim. Use the verbatim grep commands the generator's prompt named (see `generator/prompt.md` § Cross-Source Schema Parity Directive's self-check block) — re-run them and confirm the counts match the handoff's claims.

The full grep suite to run:

```bash
cd /data/projects/wp-component-editor/

# Step IDs (9)
for id in baseline recon step2-decision finder verifier vertical-synthesis horizontal-synthesis synthesis-review overview; do
  echo "$id: $(rg -Fc "$id" .frameworks/praxis/routes/audit/SKILL.md)"
done

# Handoff path roots (9 — confirm in Output Files section presence)
rg -Fc 'audit/{date}-{n}/' .frameworks/praxis/routes/audit/SKILL.md

# Template paths (8)
for t in generator/audit-recon.md generator/audit-finder.md generator/audit-verifier.md generator/audit-synthesis-vertical.md generator/audit-synthesis-horizontal.md generator/audit-overview.md review/audit-step2-decision.md review/audit-synthesis-review-decision.md; do
  echo "$t: $(rg -Fc "$t" .frameworks/praxis/routes/audit/SKILL.md)"
done

# Step-type markers (2)
rg -Fc 'type: orchestrator' .frameworks/praxis/routes/audit/SKILL.md
rg -Fc 'type: human' .frameworks/praxis/routes/audit/SKILL.md

# work-next citations (3)
rg -F 'work-next/SKILL.md:101' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'work-next/SKILL.md:287' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'work-next/SKILL.md:583' .frameworks/praxis/routes/audit/SKILL.md

# Trigger phrases (5) — both files
for phrase in 'run an audit' 'audit the codebase' 'deep audit' 'code audit'; do
  echo "$phrase: SKILL=$(rg -Fc "$phrase" .frameworks/praxis/routes/audit/SKILL.md) routes=$(rg -Fc "$phrase" .frameworks/praxis/routes.md)"
done
rg -Fc 'audit `src/`' .frameworks/praxis/routes/audit/SKILL.md
rg -Fc 'audit `src/`' .frameworks/praxis/routes.md

# Pin sentence (1)
rg -F 'templates/base/audit-pipeline.yaml`; any drift is a finding' .frameworks/praxis/routes/audit/SKILL.md
```

For each grep, the count or hit must be ≥1 (or the expected value the handoff named). Any zero-count for a required identifier is a finding. Contradictions between the handoff's claim and the grep result are findings — quote both.

If Phase A surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase 1 + S + P + Q + A pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, verdict MUST be `fail`, not `iterate`.

**Phase A is prescribed** (`cross-source-schema-parity` is in the lessons array AND the deliverable has an enumerable contract). Skipping Phase A and passing the verdict is a process failure.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `<task-folder>/handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Bash commands, search patterns that needed refinement, handoff-loading friction.

---

## What You Do NOT Do

- Do not modify source code, project files, or the deliverables (SKILL.md, routes.md). Read-only.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state (stage, commit, push). `git diff`, `git status`, `git log` are fine.
- Do not decide a failure is acceptable or can be skipped.
- Do not summarise error output. Paste it verbatim.

## Output Format

Write the evaluator result to `handoffs/evaluator-result-{N}.md` using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
