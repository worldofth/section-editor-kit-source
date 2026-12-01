# Evaluator Prompt — ftc-10-1: Two-Pass Audit + Coverage Table Closure

You are an evaluator for a markdown-only deliverable. The task closes the field-type-coverage-audit spec by updating the coverage table at `.context/praxis/diagrams/architecture/field-type-coverage.md`. The task's `validations` array is `[]` — there are no mechanical checks to run.

This prompt adapts `evaluator/prompt-markdown-only.md` with task-specific guidance for the two-pass acceptance audit (Phase A) and the project-bound diagram skip rationale (Phase Po).

## Working Directory

All commands operate against `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Always use the Grep tool or call `rg` directly.
>
> **Glob filtering**: use `-g '*.ext'` (not `--include=`).
>
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal-brace matches.

## Phase Set

The task's `lessons` array is `[two-pass-acceptance-audit, audit-procedure-as-template-deliverable]`. Phase A is therefore prescribed and load-bearing.

Run in order:

- **Phase S** — Structural Verification (always-on)
- **Phase P** — Pattern-Parity (always-on)
- **Phase Po** — Skipped with documented rationale (project-bound diagram)
- **Phase A** — Two-Pass Acceptance Audit (prescribed via lesson)
- **Phase Q** — Qualitative Review (always-on)

---

## Phase S — Structural Verification

1. Confirm the deliverable file exists and has been modified:

```
cd /data/projects/wp-component-editor/ && ls -la .context/praxis/diagrams/architecture/field-type-coverage.md
```

2. Run `git status`. The only changed files should be:

- `.context/praxis/diagrams/architecture/field-type-coverage.md` (always).
- `.context/praxis/diagrams/architecture/field-type-addition-surface.md` (only if the generator touched it per Step 6).
- The task-folder bookkeeping artefacts (handoffs, progress entries, process reflection).

Any source code file (`.ts`, `.tsx`, `.php`, fixture YAML, build profile, configuration) appearing in `git status` is a Phase S finding. The task's scope is markdown only.

3. Read the deliverable file end-to-end. Confirm:

- The frontmatter is intact (YAML block at the top with `title`, `type`, `status`, `created`, `updated`, `spec`, `changelog`).
- The `updated:` field is today's date (or close — the generator may have run earlier in the same day).
- The `changelog:` array has a new entry naming ftc-10-1 with today's date.
- The Column Glossary table has 10 rows (one per touchpoint column).
- The Coverage Table has 43 rows (one per `FieldType` union member).
- The Notes section is present (it explains intentional N/A cells like wysiwyg's tier override and section-picker's COMPOUND classification).

If any structural element is missing, set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase P — Pattern-Parity

The deliverable is an update to an existing file — pattern-parity is against the Phase 1 baseline + Phase 7.5 increment shape.

1. Confirm the table's column count is unchanged from the Phase 7.5 state (10 touchpoint columns plus the handle column = 11 total). Adding a column requires Phase 2 diagram updates; this task does NOT add columns.

2. Confirm the row count is 43 (matching the `FieldType` union member count). Run:

```
rg -c "^\| \`" .context/praxis/diagrams/architecture/field-type-coverage.md
```

Expected: 43 (plus the column-header rows). If the count is wrong, the generator dropped or duplicated a row.

3. Confirm the row identifiers (the first column's handle values) cover every member of the `FieldType` union at `src/types/index.ts:39-65`. Run:

```
rg -n "^\| \`" .context/praxis/diagrams/architecture/field-type-coverage.md
```

Cross-reference against the union members. Missing handles or extra handles are Phase P findings.

4. Confirm cell symbol conventions are preserved: ✅, ❌, `N/A`, and any sub-labels like `(free)`, `(premium)`, `(both)`, the `compound-fields-premium` group name, etc. Mixed symbol use (e.g., a row using `OK` instead of `✅`) is a Phase P finding.

---

## Phase Po — Skipped

**This phase is SKIPPED with documented rationale per `evaluator/prompt-markdown-only.md`'s default-skip path for project-bound deliverables.**

1. **What the deliverable is.** The deliverable is `.context/praxis/diagrams/architecture/field-type-coverage.md`, an audit artefact authored AT this project FOR this project's field-type touchpoint surface.
2. **Why project-bound is correct.** The diagram references this project's field-type handles (43 union members), file paths (`site/web/app/plugins/wp-component-editor/`, `site/web/app/plugins/wp-component-editor-pro/`), build profiles (`build-profiles/free.yaml`, `build-profiles/premium.yaml`), feature-flag groups, and kitchen-sink fixtures. These are the project's own identifiers, not portability leakage.
3. **What the standard grep would surface.** Running the portability grep would surface dozens of expected hits (the project name `wp-component-editor`, the WordPress identifiers, the YAML file paths). All of these are intentional — they are the diagram's subject matter.
4. **Why running anyway would be worse.** Either flood the findings list with expected hits (drowning real findings) or implement an evaluator-level allowlist that re-implements the grep in inverted form. Both outcomes are worse than skip with rationale.
5. **Exemption claim.** This task is exempt from the `three-layered-portability-discipline` lesson — the diagram is project-bound by design and does not ship across projects.

---

## Phase A — Two-Pass Acceptance Audit (prescribed via lesson)

This is the load-bearing phase. The lesson `two-pass-acceptance-audit` is prescribed because the deliverable is a markdown audit whose acceptance is qualitative AND the generator could write plausible handoff prose without the file actually meeting the criterion.

### Pass 1 — Handoff Substantiveness

Read `handoffs/generator-result-1.md` (or `generator-result-{N}.md` for the latest iteration). Find the Acceptance Reasoning section and confirm:

- **Not boilerplate.** A section that summarises without structural mapping ("all cells are now ✅, every ❌ has a note") is boilerplate and is a finding. The reasoning must map specific cells to specific evidence.
- **Maps the spec's Phase 10 contract.** The contract per spec.md AC#1: "every ❌ cell is now ✅ or has an explicit Deviation note". The handoff should enumerate each previously-❌ cell and state its current status with evidence.
- **Covers all six predecessor scopes.** The handoff's "Pass 1 — Predecessor Claims" section should reference ftc-5-1, ftc-6-1, ftc-7-1, ftc-7.5-1, ftc-8-1, ftc-8-2. A handoff that omits one of these has not exercised the full Pass 1.
- **Pass 2 evidence is present.** The "Pass 2 — Independent Verification" section should list the `ls`/`rg` commands actually run and the observed results. A Pass-2 section that only says "verified all cells" with no commands cited is boilerplate.

A Pass-1 section that fails any of these checks is a finding regardless of whether the underlying table is correct.

### Pass 2 — Independent Verification of the File

Re-read the coverage table file at `.context/praxis/diagrams/architecture/field-type-coverage.md`. For each claim the handoff makes, confirm it holds structurally:

1. **Pick 8–10 cells the handoff claims to have flipped from ❌ to ✅** and verify by running the corresponding recipe from `generator/verification-recipes.md`. Examples:
   - The handoff claims `post-object.YAML location` is now `pro ✅`. Run `ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/post-object.yaml`. Confirm the file exists. Confirm the cell in the table shows `pro ✅`.
   - The handoff claims `email.Kitchen-sink coverage` is now `✅ (free)`. Run `rg -n 'type: email' tests/e2e/fixtures/sections/kitchen-sink-free.yaml`. Confirm a hit. Confirm the cell in the table shows `✅ (free)`.

2. **Pick the 4 intentional ❌ cells (auto-uuid, migration-path, section-picker, tab) and confirm each carries an inline annotation** explaining why. The annotation should be specific (e.g., "intentional — system field, no picker exposure"), not vague (e.g., "by design").

3. **Confirm the changelog frontmatter entry is present** and dated correctly:

```
rg -n "ftc-10-1" .context/praxis/diagrams/architecture/field-type-coverage.md
```

A handoff that claims the changelog was updated but the file does not show the entry is a finding.

4. **Confirm the introductory prose is updated** to reflect that Phase 10 has now run (not still pending as a "baseline snapshot").

5. **Confirm the row count is 43.** Cross-reference against the `FieldType` union member count via:

```
rg -nA 30 "export type FieldType" src/types/index.ts
```

Count the union members. Compare against the table row count.

### Contradiction Findings

If Pass 2 contradicts Pass 1 — for example, the handoff claims a cell is closed but the file still shows ❌, or the handoff claims the changelog was updated but the entry is missing — quote both the handoff's claim and the contradicting file evidence in your evaluator handoff. This is the canonical two-pass-audit failure mode the lesson catches.

If Pass 2 surfaces a genuine gap in the closed work — for example, a YAML the handoff claims was migrated is still in the wrong directory — this is a separate Phase 10 outcome: the generator should have flagged it as a Deviation requiring back-to-Phase-N retry, not silently closed the cell. Either outcome (silently closing despite the gap, OR correctly flagging) shapes the evaluator verdict.

### Phase A Verdict

If Pass 1 is non-boilerplate AND Pass 2 confirms every handoff claim, Phase A passes.

If Pass 1 is boilerplate OR Pass 2 contradicts any claim, set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase Q — Qualitative Review

1. Run `git diff .context/praxis/diagrams/architecture/field-type-coverage.md` (and, if touched, the addition-surface diagram). On iteration 1 with the file already tracked from prior phases, `git diff` shows the modifications; this is the right tool.
2. Re-read the full file (not just the diff hunks). Check for:

- **Scope containment.** The diff should only touch the coverage table file (and, optionally, the addition-surface diagram). Source code files, fixture YAMLs, build profiles — none of these should appear. Re-flag if scope drifted between phases.
- **Internal coherence.** The Notes section's claims should still match the table. If a Note section says "the link row carries a tier-mismatch annotation", the link row must actually carry that annotation. Stale Notes are a Phase Q finding.
- **Closure-prose accuracy.** The introductory prose should describe the table as the final closure state, not as a baseline. If the prose still says "this table is a baseline snapshot before Phase 5 / Phase 6 …", that is stale.
- **Deviation-note discipline.** Every remaining ❌ cell must have an inline annotation. Bare ❌ cells are findings.
- **Addition-Surface Diagram Review subsection.** The handoff must explicitly state whether the diagram was touched and why (or why not). A silent skip on this step is a Phase Q finding.
- **Tier-mismatch annotation** — the `link` row's `⚠️ tier-mismatch` annotation: per the Phase 7.5 state the row showed `✅ (premium) ⚠️ tier-mismatch` because the premium kitchen-sink had it but the free kitchen-sink did not. After Phase 8 the link handle was added to the free kitchen-sink (link is free-tier post-Phase-7.5), so the annotation should likely now show `✅ (both)` without tier-mismatch. Confirm.

### Qualitative Feedback Rules

- Reference exact file paths and line numbers for findings.
- Do not flag style preferences. Focus on correctness, two-pass discipline, scope containment.
- If no issues, omit the feedback section and set verdict to `pass`.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, A, Q) pass; Phase Po skip is documented; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per the standard format. Focus on tool-call friction during the two-pass audit: Bash commands needing retry, search patterns needing refinement, table-row counting friction. Do not describe findings; those belong in the handoff.

---

## What You Do NOT Do

- Do not modify the deliverable. You are evaluating, not fixing.
- Do not run validation commands beyond the recipes in `generator/verification-recipes.md` — there are no mechanical checks (`validations: []`).
- Do not interpret findings as ignorable. Report exactly what you observed.
- Do not summarize error output. Paste it verbatim where evidence is needed.

## Output Format

Write the evaluator result to the handoff path the orchestrator provides, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Include sections for each phase run (S, P, Po-skip rationale, A, Q) with concrete evidence cited per finding.
