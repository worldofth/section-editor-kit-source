# Review-Fix Result — audit-3-review

Phase 3 review-fix executed inline. Scope per `handoffs/human-decision-result-1.md`: fix M1, M2, L1a (Decision 1); skip all lesson changes (Decision 2); apply S3-1, S3-2, S3-3 template changes (Decision 3). M1 ↔ S3-1 and M2 ↔ S3-3 collapse to single edits per the human-decision overlap note.

## 1. Findings addressed

### M1 — Applicability-constraint enumeration in audit-recon.md (collapsed with S3-1)

- **File**: `.context/praxis/templates/generator/audit-recon.md`
- **Change**: Inserted a new **Step 7 — Verify applicability constraints (BEFORE writing output)** in the `## How to Work` section (lines 40–50). Renumbered the existing "Write both output files" step from Step 7 to **Step 8** (line 52).
- **Step 7 content**: Mechanical enumeration of the five applicability shapes (`language: ts`, `language: php`, `language-agnostic`, `project-aware`, `scope-globbed`) with the reject/substitute rule for each. Names that uncatalogued IDs must be rejected at output-write time. Names that the Phase R (Reality-Test Verification) evaluator phase is a backstop, not the primary check.
- **One-line description**: Generator-side applicability verification step, mirroring the discipline Phase R §6 enforces today, moved earlier into the recon agent's procedure so iteration cycles are reduced.
- **Why this lands the M1 fix**: The audit-3-3 iteration-1 failures (uncatalogued `dependency-direction`; `boundary-contract-drift` × 2 PHP areas; `dead-code` × 1 PHP area) would have been caught at Step 7 before output-write, eliminating the iterate cycle.

### M2 — `rg -Fc` line-vs-occurrence discipline note (collapsed with S3-3)

- **File**: `.context/praxis/specs/audit-route/tasks/audit-3-3/generator/cross-source-parity-table.md` (the latest canonical task-instance, which Phase 4–5 task-creation copies from as the precedent)
- **Change**: Added a one-paragraph discipline note after the existing "Any zero-count for a verbatim-grep identifier..." sentence in the `## Discipline` section (line 69).
- **Note content**: `rg -Fc` returns matching-LINE count, not pattern-occurrence count. A line containing the pattern twice counts as 1. When parity claims are phrased as occurrence counts, the `rg -Fc` self-check can disagree without the content being defective — the discrepancy is a tool artefact, not a content bug. To count occurrences, use a per-claim location list (cite each occurrence's line range) or `rg -F | wc -l` after confirming single-occurrence lines.
- **One-line description**: Adds the missing semantic disambiguation between line-counts and occurrence-counts to the parity-table discipline section.
- **Why this lands the M2 fix**: audit-3-2's `rg -Fc 'audit/{date}-{n}/baseline/' SKILL.md = 3` claim (actual = 2) was a tool-vs-claim mismatch the note now flags explicitly. audit-3-3's process reflection also raised a related concern, confirming the recurrence pattern.
- **Scope note**: No generic `.context/praxis/templates/cross-source-parity-table.md` exists — the artefact is a per-task briefing pattern that propagates by future task-creation skills copying the latest precedent. The audit-3-3 instance is the latest precedent; adding the note there ensures Phase 4–5 task-creation picks it up. Forward-compatibility recorded in the L1a project-plan.md addition (see below) by adjacency.

### L1a — canonical-sources.md briefing convention (grep-content anchors)

- **File**: `.context/praxis/specs/audit-route/project-plan.md`
- **Change**: Added a new section **"Task-Creation Convention Update — canonical-sources.md briefing anchors (forward-only, Phase 4+)"** between the Phase 3 block and the Phase 4 block (lines 223–238).
- **Section content**: Names the convention: per-task `canonical-sources.md` briefings authored in Phase 4+ should cite work-next/SKILL.md (and any other live-evolving canonical document) via grep-content anchors (a distinctive verbatim phrase) rather than line-range citations. Names the rationale (audit-3-1's `:583–592` had drifted to line 644 by run time), gives a good-vs-bad example, scopes the convention to evolving framework documents only (stable spec sections, config keys, and in-spec template files are not in scope), and explicitly bounds the convention as forward-only — the already-shipped audit-route/SKILL.md citations are NOT retroactively rewritten.
- **One-line description**: Forward-only convention shift to grep-content anchors for canonical-sources.md briefings; documented in project-plan.md so Phase 4–5 task-creation reads it.
- **Why this is the correct landing site**: No generic `.context/praxis/templates/canonical-sources.md` exists; the artefact is a per-task briefing pattern. The project-plan is the spec-level instruction document Phase 4 task-creation will read; codifying the convention there makes it auditably forward-binding without retroactive rewrites.

### L2, L3 — skipped per Decision 1 scope

L2 (recon-plan project-aware applicability duplication) and L3 (Phase 6 forward reference to audit-5-1) were explicitly excluded from scope by the human-decision step. Not addressed.

## 2. Lessons updated

**None.** Decision 2 = SKIP all Section 2 recommendations. No edits to `.context/praxis/lessons/index.yaml` or any lesson detail file. The three prescribed lessons (`cross-source-schema-parity`, `handoff-runtime-read`, `test-failures-never-out-of-scope`) remain unchanged. The deferred candidates (`reality-test-as-acceptance-criterion`, `four-static-context-file-pattern`, `applicability-constraint-as-parity-discipline`) are deferred per Decision 2's notes pending Phase 4–5 recurrence confirmation.

## 3. Templates updated

### S3-1 — `audit-recon.md` applicability-constraint enumeration

Applied as the M1 remediation (single edit, no double-apply). See §1 — M1 above.

- **File**: `.context/praxis/templates/generator/audit-recon.md`
- **Change**: New Step 7 in `## How to Work`, write-output step renumbered to Step 8.

### S3-2 — Phase R promotion in `prompt-markdown-only.md`

- **File**: `.context/praxis/templates/evaluator/prompt-markdown-only.md`
- **Changes**:
  1. **Phase taxonomy section** (lines 28–37): Renamed "Optional-by-default phase" header to plural "Optional-by-default phases" and added a new bullet entry for **Phase R — Reality-Test Verification**, gated on `reality_test: true` in `tasks/index.yaml`. Updated the closing paragraph that names which phases to run to include Phase R when the flag is true.
  2. **Phase R section** (lines 285–352): Inserted full Phase R section after the Qualitative Feedback Rules block and before the Verdict Rules table. The section codifies seven sub-checks (R1–R7) matching audit-3-3's evaluator prompt shape, generalised so other routes can adapt the literal paths:
     - **R1** — Folder structure (audit-folder existence check)
     - **R2** — YAML structure (data-model conformance)
     - **R3** — Markdown structure (twin-file consistency)
     - **R4** — Assumption-validation observation (grounded verdict, not boilerplate)
     - **R5** — Manifest at end of reality-test (dry-run boundary correctness; no overclaim)
     - **R6** — Sensibility / constraint-compatibility check (path existence, catalogue-ID resolution, applicability constraints, reasoning legibility)
     - **R7** — In-scope fixes (test-failures-never-out-of-scope verification)
     - Plus a closing **Phase R Verdict** sub-section naming the iterate/fail behaviour
  3. **Verdict Rules table** (line 356): Updated "All phases run" condition row to name `R when reality_test: true` alongside C / A.
  4. **Phase skipping rule paragraph** (lines 360–362): Added Phase R to the list of must-run phases ("Phase R must be run if the task carries `reality_test: true`") and extended the "skipping a prescribed phase" rule to include Phase R.
- **One-line description**: Phase R promoted from audit-3-3 task-specific adaptation to a first-class optional-by-default phase in the base evaluator template, conditional on `reality_test: true`. Codifies R1–R7 shape verified at Phase 3.

### S3-3 — `rg -Fc` discipline note

Applied as the M2 remediation (single edit, no double-apply). See §1 — M2 above.

- **File**: `.context/praxis/specs/audit-route/tasks/audit-3-3/generator/cross-source-parity-table.md`
- **Change**: One-paragraph discipline note appended to the `## Discipline` section.

## 4. Validation pass

### Lint

```
$ cd /data/projects/wp-component-editor/ && npm run lint
> wp-component-editor@0.0.0 lint
> eslint .
(no output, no errors)
```

**PASS.** Lint clean. (ESLint does not lint markdown content; the parity-check edits are markdown-only, so lint coverage is structural rather than content-level.)

### Cross-source-parity self-check (sample, post-edit)

No identifier-drift was at issue in Phase 3 (no Critical or High findings) and no identifier changes were made by the review-fix. Sample re-grep confirms baseline holds:

```
$ rg -F 'templates/base/audit-pipeline.yaml`; any drift is a finding' .frameworks/praxis/routes/audit/SKILL.md
1 hit (pin sentence at line 12)

$ for cmd in 'npm run type-check' 'npm run lint' 'npm run build'; do
    echo "$cmd: $(rg -Fc "$cmd" .frameworks/praxis/routes/audit/SKILL.md)"
  done
npm run type-check: 2
npm run lint: 2
npm run build: 4

$ for step in 'step: baseline' 'step: recon' 'step: step2-decision'; do
    echo "$step: $(rg -Fc "$step" .frameworks/praxis/routes/audit/SKILL.md)"
  done
step: baseline: 1
step: recon: 2
step: step2-decision: 1
```

These match the Phase 3 review's Dimension 3 and Dimension 4 reported counts. **Cross-source-parity surface is unchanged by this review-fix.**

### Structural check on edited templates

- `audit-recon.md`: Step 7 (applicability) and Step 8 (write) both present; `rg -Fc 'Step 7' .context/praxis/templates/generator/audit-recon.md` = 1 (the new step); `rg -Fc 'Step 8' .context/praxis/templates/generator/audit-recon.md` = 1 (the renumbered write step).
- `prompt-markdown-only.md`: Phase R section present at `## Phase R: Reality-Test Verification (Optional-by-Default)`; seven `R1`–`R7` sub-headings landed; Verdict Rules table updated to name `R`.
- `cross-source-parity-table.md` (audit-3-3 instance): discipline note present (`rg -Fc 'rg -Fc' returns the count of MATCHING LINES`).
- `project-plan.md`: new section heading present (`### Task-Creation Convention Update — canonical-sources.md briefing anchors (forward-only, Phase 4+)`).

## 5. Boundary observations

### Inline path (no task-creation)

All four edits landed inline. Surface size:

- 1 edit to `audit-recon.md` (one Step 7 insertion + Step 8 renumber)
- 3 edits to `prompt-markdown-only.md` (phase taxonomy block + Phase R section + verdict-rules block; one Edit, three contiguous sub-edits)
- 1 edit to audit-3-3's `cross-source-parity-table.md` (one paragraph appended to Discipline section)
- 1 edit to `project-plan.md` (one new section between Phase 3 and Phase 4 blocks)

The base template's complexity-assessment threshold for inline vs task-creation (substantial new template from scratch) was not approached — Phase R promotion is a refactor of audit-3-3's existing evaluator-prompt content into the base template, not a new template authored from scratch. No task-creation routing was triggered.

### Out-of-scope findings ruled out at human-decision

- **L2** (recon-plan `lessons-compliance` per-area + project-aware duplication): Skipped. The Phase 2 human-decision gate is designed to correct this kind of catalogue-misassignment at audit-run time; no template fix needed.
- **L3** (Phase 6 forward reference to `audit-5-1`): Skipped. By design — the audit-5-1 task spans both Phase 5 and Phase 6 implementation, so the dual reference is correct.

### Section 1 / Section 3 collapse

The human-decision handoff explicitly named M1 ↔ S3-1 and M2 ↔ S3-3 as the same operations. Both were applied as single edits per affected file. **No double-application.** §1 above records the edit once; §3 names it as "applied as the M-finding remediation" without duplicating the change description.

### L1a target choice

No `.context/praxis/templates/canonical-sources.md` generic file exists; per the prompt's fallback ("otherwise document the convention change in the spec's project-plan.md or in a Phase 4 readiness note"), the convention landed in `project-plan.md` as a new section between Phase 3 and Phase 4 blocks. The convention is **forward-only** — already-shipped audit-route/SKILL.md citations (`:101–102`, `:287–296`, `:583–592`) are explicitly NOT retroactively rewritten.

### M2 / S3-3 target choice

No `.context/praxis/templates/cross-source-parity-table.md` generic file exists; the artefact is a per-task briefing pattern. The discipline note landed in audit-3-3's instance (the latest precedent) so Phase 4–5 task-creation copies it forward. The note is doctrinally lined up with the L1a project-plan addition such that Phase 4 task-creation reading the project-plan will pick up both conventions.

### Reality-test artefacts

No reality-test artefacts under `.context/praxis/audit/{date}-{n}/` were modified by the review-fix — these are observational artefacts from the Phase 3 audit-3-3 dry run and persist as historical record.

### Validation discipline

Per `test-failures-never-out-of-scope`: ran `npm run lint` after applying all four edits; lint passed clean. No baseline failures surfaced and no in-scope fixes were required.
