# Review Prompt: disc-3-review — Phase 3 of discovery-framework

Instructions for conducting the Phase 3 code review of the discovery-framework spec. Produces a review report as the handoff artifact.

## Your Task

Review all changes made during Phase 3 (Init route and context scaffold) of the discovery-framework spec. Phase 3 comprises three standard tasks (disc-3-1, disc-3-2, disc-3-3). Analyse every commit, file change, deviation, and task-creation decision against the review dimensions below. Produce a structured review report with findings categorised by severity, plus lesson and template-catalogue recommendations.

## Context

You are reviewing Phase 3 of the discovery-framework spec. The spec directory is at `.context/praxis/specs/discovery-framework/`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

### Context Loading Procedure

Load context in this order:

1. **Task index** — Read `.context/praxis/specs/discovery-framework/tasks/index.yaml`. Identify the three Phase 3 standard tasks (disc-3-1, disc-3-2, disc-3-3) — their IDs, statuses, complexity, deviations, and `lessons` fields. Note: you are disc-3-review and your own entry is not in scope.

2. **Spec** — Read `.context/praxis/specs/discovery-framework/spec.md`. Pay specific attention to: the Data Models section (defining what the init scaffold must produce), the Acceptance Criteria section (init produces a complete `.context/discovery/` tree with seeded corpus for 13 frameworks, refuses overwrite), and the Assumption Validation Log (check whether Phase 3 validated or challenged any assumption — A1 about the nine-skill surface is potentially relevant).

3. **Plan** — Read `.context/praxis/specs/discovery-framework/project-plan.md` Phase 3 section. This is the authoring intent against which implementation outcomes are compared.

4. **Progress sessions** — Read `.context/praxis/specs/discovery-framework/progress/index.yaml` and filter for sessions whose `task_id` starts with `disc-3-`. Read every matching session `.md` file for decisions, deviations, retries, and reflections.

5. **Task-creation handoffs** — For each Phase 3 task, read:
   - `.context/praxis/specs/discovery-framework/tasks/disc-3-1/handoffs/task-creation-result.md`
   - `.context/praxis/specs/discovery-framework/tasks/disc-3-2/handoffs/task-creation-result.md`
   - `.context/praxis/specs/discovery-framework/tasks/disc-3-3/handoffs/task-creation-result.md`

   These describe why each prompt was crafted the way it was. Compare intent against execution.

6. **Generator and evaluator handoffs** — For each Phase 3 task, read the latest (highest-numbered iteration) of:
   - `{task-folder}/handoffs/generator-result-*.md` — what the generator actually produced
   - `{task-folder}/handoffs/evaluator-result-*.md` — per-phase verdicts and any findings

   For disc-3-2 specifically, also read `tasks/disc-3-2/generator/findings.md` — the audit deliverable. The findings themselves are signal for the review; they may surface init-route issues that disc-3-review should route to remediation.

7. **Previous review check** — Glob `reviews/phase-3-review.md` and `reviews/phase-3-re-review.md`. If a previous review exists, this is a re-review; load the previous report and filter progress/index.yaml for sessions with `type: review-fix` related to Phase 3.

8. **Git history** — Run `cd /data/projects/wp-component-editor/ && git log --oneline` to find Phase 3's start and end commits. Phase 3 commits will have prefixes like `[disc-3-1]`, `[disc-3-2]`, `[disc-3-3]`.

9. **Git diff** — Run `cd /data/projects/wp-component-editor/ && git diff <phase-2-end-commit>..HEAD` (or equivalent) to see all Phase 3 changes.
   - **Re-review scoping**: if this is a re-review, scope the diff to review-fix commits only.

10. **Lessons** — Read `.context/praxis/lessons/index.yaml` for summaries. Read detail files for any lessons prescribed in Phase 3's tasks: `three-layered-portability-discipline.md`, `acceptance-criteria.md`, `two-pass-acceptance-audit.md`.

11. **Config** — Read `.context/praxis/config/commands.json` for validation commands.

## How to Work

### Phase 3–Specific Focus Areas

Beyond the standard review dimensions, these Phase 3-specific areas demand explicit verdicts:

**F1 — Init route 5-step-pattern fidelity against praxis init.** Compare `.frameworks/discovery/routes/init/SKILL.md` against `.frameworks/praxis/routes/init/SKILL.md`. The five steps (idempotence check, directory creation, scaffold writing, verification, success report) must mirror praxis's shape. Within Step 3, the `File N of M` convention must be used; count the files independently and confirm the count matches the label numbering. Refusal-message structure must include both recovery paths (rm -rf and hand-write). Success-report counts must match Step 2 (6 directories) and Step 3 (9 inline files + 2 copy trees, 13 frameworks copied). Any structural drift without a documented justification in the generator handoff's Deviations section is a Medium-to-High finding.

**F2 — Three-layered portability enforcement.** Run the confirmatory grep against the init SKILL.md:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/routes/init/SKILL.md
```

Expected: zero matches. Also grep `.frameworks/discovery/routes.md` (touched by disc-3-3). Any hit is a High finding — layer 3 caught a leak that layers 1 and 2 failed to prevent. Named the verdict "portability leak" so review-fix routes it clearly.

**F3 — Framework-count correctness.** The init SKILL.md's Step 3 File 1 of 9 inline scaffold is `.context/discovery/frameworks/index.yaml` with a hardcoded registry. Confirm:
- `total_frameworks: 13`
- Exactly 13 entries in the `frameworks:` array
- Category distribution: 4 `identity` + 3 `positioning` + 3 `audience` + 3 `messaging` = 13
- All 13 framework IDs match the authoritative list: `ikigai`, `dharma`, `golden-circle`, `archetypes`, `dunford-positioning`, `three-word-brief`, `jobs-to-be-done`, `ideal-client`, `empathy-map`, `cx-journey`, `storybrand`, `value-proposition`, `three-word-brief-voice`

A registry that silently merged `three-word-brief` and `three-word-brief-voice` to produce 12 entries is a High finding — the human chose Option A in disc-2-review specifically to keep the two distinct for deliberate-contrast diagnostic value. Record the finding with the disc-2-review human-decision handoff as authoritative reference.

**F4 — Audit no-fix discipline (disc-3-2).** Examine disc-3-2's work:
- Read `tasks/disc-3-2/generator/findings.md` and confirm it is structurally sound (Header, Summary, Per-step verdict table, Findings, Recommendations, Out-of-scope, Git status)
- Run `cd /data/projects/wp-component-editor/ && git log --name-only --format= disc-3-2 | sort -u` (or equivalent) to list files the disc-3-2 commit touched. The only expected changes are the findings deliverable, the task-folder handoffs/, and possibly the tasks-index.yaml entry update. Anything under `.frameworks/discovery/routes/init/` or `.context/discovery/` in disc-3-2's commit is a Critical no-fix-discipline violation.
- Confirm `.context/discovery/` does NOT exist on disk at the current HEAD — if it does, disc-3-2 failed to restore and the tree polluted subsequent commits.

**F5 — Two-pass acceptance audit quality (disc-3-1).** disc-3-1 prescribed `acceptance-criteria` and `two-pass-acceptance-audit`. Read the latest `tasks/disc-3-1/handoffs/generator-result-*.md` Acceptance Reasoning section. Confirm it is enumerable (maps the contract to specific structural elements with file paths, counts, field names) rather than boilerplate prose. Then independently re-read the init SKILL.md and spot-check a few claims against the actual file. A divergence (handoff claims X, file contains Y) is a Medium-to-High finding regardless of whether disc-3-1's evaluator caught it — this is the review-level re-verification the `two-pass-acceptance-audit` lesson prescribes.

**F6 — Routes.md honesty post-update (disc-3-3).** Read `.frameworks/discovery/routes.md`'s revised Status paragraph and init entry. Confirm:
- The Status paragraph claims about init's state align with disc-3-2's findings.md verdict (if disc-3-2 had critical findings, the Status paragraph should qualify init's usability; if no critical findings, an unqualified "usable" claim is fine)
- Trigger phrases in the init entry match the init SKILL.md's frontmatter description field verbatim
- The diff for routes.md is scope-contained (two regions only — Status paragraph and init entry)

### Standard Analysis Dimensions

Also analyse across these dimensions (adapted from the phase-review template):

- **Security** — init scaffolds config files and preference stubs; verify none leak secrets or expose capability
- **Type safety** — not applicable (no TypeScript)
- **Logic correctness** — init's directory-creation order is parent-before-child; scaffold files exist at correct paths; copy step preserves source tree structure
- **Pattern consistency** — adherence to praxis infrastructure conventions; communication-style prose-over-lists; skill frontmatter conventions
- **Assumption validation log** — did Phase 3 validate any spec assumption? A1 (nine-skill surface) is in play because init is the first of the nine; if any friction surfaced that challenges the nine-skill decomposition, surface as a Medium finding and direct the Assumption Validation Log to be updated.

### Task Design Assessment

For each Phase 3 task, compare intent (from `task-creation-result.md`) against execution (handoff artefacts, progress sessions, evaluator verdicts):

1. **Prompt effectiveness** — did the generator produce what the task-creation reasoning intended? Were there structural drifts?
2. **Prompt issues** — were generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite specific friction from process-reflection-*.md files if present.
3. **Template catalogue usage** — did the task-author's template selection match the actual task shape?
4. **Validations accuracy** — were the validations arrays correct for what the task actually touched?

Summarise per task, then identify cross-task patterns. Findings inform the **Template Catalogue Recommendations** section.

### Process Observations

Read all `process-reflection-*.md` files from each Phase 3 task's `handoffs/` directory. Aggregate:

1. Common friction points across multiple agents (systemic prompt problems)
2. Effective patterns (things that consistently went well)
3. Prompt improvement recommendations with specific cited friction and target template/prompt files

### Template Evolution Analysis

For each Phase 3 task, read the manifest.yaml. Compare planned templates against what actually happened:

- Which customisations were applied, and do they recur across tasks? (Customisations in 2+ tasks are candidates for template modification.)
- Were any static context files unused by the generator?
- Were any pipeline steps skipped?

### Lesson Alignment Verification

For each Phase 3 task with a non-empty `lessons` array, three-step verification:

1. **Prescribed** — the task's `lessons` array
2. **Self-reported** — the progress session's `lessons_applied` and `### Lessons Applied` narrative
3. **Code evidence** — the git diff confirms or contradicts the claimed application

Specifically, for disc-3-1:
- `three-layered-portability-discipline` — is the init SKILL.md actually free of authoring-project identifiers? (Confirmed by F2 above.)
- `acceptance-criteria` + `two-pass-acceptance-audit` — does the Acceptance Reasoning section survive a review-level re-read? (Confirmed by F5 above.)

Flag discrepancies.

### Severity Categories

- **Critical** (`C{n}`): init produces a broken `.context/discovery/` that cascades to later phases; no-fix discipline violation; portability leak that breaches the contract
- **High** (`H{n}`): framework-count error, trigger-phrase divergence, missing verification sub-step, mis-calibrated audit severity, generator-result Acceptance Reasoning that doesn't survive re-read
- **Medium** (`M{n}`): prose drift from praxis-init shape, missing sentinels, documentation gaps, assumption-validation-log updates not applied, style mismatches against communication-style.md
- **Low** (`L{n}`): typos, minor wording nitpicks, cosmetic inconsistencies

Number findings sequentially within each severity.

### Re-Review Verification

If a previous review exists, verify each previous finding:

- **RESOLVED** — fix confirmed in review-fix commits
- **PARTIALLY_RESOLVED** — attempted but incomplete
- **UNRESOLVED** — not addressed
- **REGRESSED** — fix introduced new problems

Also check for new issues introduced by remediation.

### Running Validation

Phase 3 has `validations: []` for every task. There are no mechanical checks to re-run. Record in the Validation Results table:

- Type-check: N/A (no TypeScript modified)
- Lint: N/A (no lint target)
- Tests: N/A (no tests)
- Build: N/A (no build target)

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE** — changes are sound; minor issues can be addressed later
- **REQUEST_CHANGES** — issues need fixing before proceeding to Phase 4
- **BLOCK** — critical issues must be resolved immediately; mark the most relevant task as `status: failed` in `tasks/index.yaml`

## Output Format

Save the report to `.context/praxis/specs/discovery-framework/reviews/phase-3-review.md`. If this is a re-review, save to `phase-3-re-review.md`.

Follow the phase-review template's structure: Summary / Re-Review Status (if applicable) / Changes Overview / Validation Results / What's Good / Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations / Recommendation.

Keep the three sections (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) equally prominent. Do not subordinate any section to the others.

Use the authoring-project identifier set (`wp-component-editor`, `wce-config`, `wordpress`, `wp-admin`, `npm run`, `make up`, `make down`, `make ps`, `make isAccessible`, `docker`, `site/web/app`) for the portability grep in F2; this list matches the evaluator's Phase Po pattern.
