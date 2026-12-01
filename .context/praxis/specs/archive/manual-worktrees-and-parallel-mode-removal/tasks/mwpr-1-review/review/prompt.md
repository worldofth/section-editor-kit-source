# Review Prompt — mwpr-1-review (Phase 1 review)

You are conducting a single-phase code review of Phase 1 of the `manual-worktrees-and-parallel-mode-removal` spec. This prompt adapts `.context/praxis/templates/review/phase-review.md`; read that template for the full review methodology, then apply the phase-specific focus and the validation scope described here.

Spec path: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/`
Phase: 1
Phase title: Lint-leak fix

## The Three-Section Spine — Non-Negotiable

The review report has **three equally prominent sections, in this order**, followed by a final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)

These three sections are the spine. They are not optional and they must not be subordinated to one another. Preserve the section headings verbatim: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`. Empty sections still keep their headings — "No new lessons recommended" is a valid Section 2 outcome, but Section 2 must still appear.

Phase 1 is small enough that no phase-specific appendix is needed; the three-section spine plus the recommendation is the whole report.

## Phase 1 Focus Areas

Phase 1 had one implementation task (`mwpr-1-1`) and this review task. The implementation touched three config files:

- `eslint.config.js` — extended `globalIgnores()` to include `.claude/parallel-worktrees/**`.
- `tsconfig.app.json` — added a top-level `"exclude": [".claude/parallel-worktrees/**"]` key.
- `tsconfig.node.json` — added the same top-level `"exclude"` key.

When reviewing, prioritise:

1. **Bare-glob convention consistency**. The project convention (see `vite.config.ts:128`) is `.claude/parallel-worktrees/**` with no leading `./`. Any leading `./` or missing `/**` suffix is a Medium finding (M-severity pattern inconsistency).
2. **tsc `exclude` additive vs `include` whitelist**. tsc's `exclude` does not weaken an existing `include` whitelist; it is defence-in-depth. Confirm the addition does not break project-references behaviour or change which files actually compile. If `npm run type-check` exits cleanly the assumption held; flag any new type-errors as a High finding.
3. **ESLint flat-config quote style**. The existing `'dist'` and `'site'` entries in `globalIgnores()` use single quotes. The new entry must too. A double-quoted addition is a Low finding (style consistency).
4. **JSON validity in tsconfig files**. Adding a top-level key after `"include"` requires a comma on the `"include"` line. A missing comma or trailing-comma artifact is a High finding (the file fails to parse). The fact that `npm run type-check` ran is strong evidence of validity, but confirm by running `node -e "JSON.parse(require('fs').readFileSync('tsconfig.app.json', 'utf8'))"` and the same for `tsconfig.node.json`.
5. **Surface containment**. The diff should touch exactly the three named files. Any other file in the diff is a Medium-to-High finding depending on what it touched (a one-line MEMORY.md / context-yaml bookkeeping change is forgivable; a source-file edit is not).

## Context Loading Procedure

Load context in this order:

1. **Task index**: Read `{{spec_path}}/tasks/index.yaml`. Identify the Phase 1 task IDs (`mwpr-1-1` and `mwpr-1-review`), their statuses, complexity, deviations, and `lessons` fields.
2. **Progress sessions**: Read `{{spec_path}}/progress/index.yaml`. Filter for entries whose `task_id` matches `mwpr-1-1`. Read every matching session `.md` file.
3. **Task-creation handoffs**: Read `{{spec_path}}/tasks/mwpr-1-1/handoffs/task-creation-result.md` to understand what the task author intended.
4. **Previous review check**: Glob `{{spec_path}}/reviews/phase-1-review.md` and `{{spec_path}}/reviews/phase-1-re-review.md`. If a previous review exists, this is a **re-review** — read the previous report and filter `progress/index.yaml` for `type: review-fix` sessions related to Phase 1. Re-review scoping: diff from the review-fix commit to HEAD, not from the phase-start commit.
5. **Git history**: Run `cd /data/projects/wp-component-editor/ && git log --oneline` to find Phase 1 commits.
6. **Git diff**: Run `git diff <phase-start-commit>..HEAD` (or scoped to remediation commits on re-review) to see all Phase 1 changes.
7. **Lessons index and detail files**: Read `.context/praxis/lessons/index.yaml` for summaries; if any Phase 1 task prescribed lessons, read those detail files. (The Phase 1 task does not prescribe any lessons, so this step is mostly index-only.)
8. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## Analysis Dimensions

Apply the dimensions from `phase-review.md` (Security, Type safety, Logic correctness, Pattern consistency, Performance, Test coverage, Assumption Validation Log). For Phase 1 specifically:

- **Security**: low risk surface (config-file additions). Confirm no secrets or credentials were introduced.
- **Type safety**: the `tsconfig.*.json` edits are the relevant lens. Did `npm run type-check` exit cleanly? Did the explicit `exclude` collide with `references` or other tsc features?
- **Pattern consistency**: the bare-glob form across the three files. Mirror of `vite.config.ts:128`.
- **Assumption Validation Log**: Read `{{spec_path}}/spec.md`'s Assumption Validation Log. No row is specifically scoped to Phase 1 outcomes (the rows mostly concern Phase 2-4 — script reshape, line-range deletions, etc.). If the Phase 1 evidence touches any row's wording, flag the gap to the documentation step (it owns the Edit). Otherwise note "no Assumption Log changes — Phase 1 evidence did not touch any logged assumption" in the review report's Pattern Observations.

## Task Design Assessment

For `mwpr-1-1`, compare the task author's stated intentions (`task-creation-result.md`) against the actual execution outcomes:

1. **Prompt effectiveness**: Did the generator produce the three edits as the prompt described? Were the literal `old_string` / `new_string` shapes followed?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous instructions? Cite specific friction from `process-reflection-generator.md`.
3. **Template catalogue usage**: Was `generator/general.md` the right backbone for a config-file edit task? Did the inline-the-three-edits adaptation work, or did the generator struggle for context that a static context file would have provided?
4. **Validations accuracy**: Was the `[type-check, lint]` array the right scope? Did the evaluator catch what it should? Were any checks missing that would have been useful (e.g., `node -e "JSON.parse(...)"` as a JSON-validity gate)?

## Process Observations

Read all `process-reflection-*.md` files from `{{spec_path}}/tasks/mwpr-1-1/handoffs/`. Aggregate friction patterns; flag any that recur (though with one implementation task, "recurrence" is intra-task: the generator and evaluator reflections might both flag the same tooling issue).

## Template Evolution Analysis

Read `{{spec_path}}/tasks/mwpr-1-1/manifest.yaml`. The manifest names customisations to `generator/general.md`, `evaluator/prompt.md`, and `documentation/standard.md`. For each customisation, ask:

- Did the customisation hold up under execution, or was it a misjudgement?
- Could the customisation become a first-class template variant (e.g., a `coding/config-file-edit.md` generator that inlines small enumerable edits)? This is a Section 3 candidate.

## Running Validation

Run the validation commands from `config/commands.json` to confirm the leak is closed:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check 2>&1 | tail -50
cd /data/projects/wp-component-editor/ && npm run lint 2>&1 | tail -50
cd /data/projects/wp-component-editor/ && npm run lint 2>&1 | rg 'parallel-worktrees' || echo "CLEAN"
cd /data/projects/wp-component-editor/ && npm run type-check 2>&1 | rg 'parallel-worktrees' || echo "CLEAN"
```

Expected outcomes: both `npm run` invocations exit zero; both `rg` filters print `CLEAN`. `npm run test` and `npm run build` are NOT in Phase 1's scope and need not be run by this review.

## Severity Categories

- **Critical (C)**: Security vulnerabilities, data loss risks, crashes, authentication bypass. None expected for Phase 1; flag only if found.
- **High (H)**: Type-check or lint regression, JSON parse failures in tsconfig, broken bare-glob shape.
- **Medium (M)**: Pattern inconsistency (e.g., `./` prefix slip-up, quote-style mismatch), missing edge cases, surface containment slip.
- **Low (L)**: Style preferences, formatting tweaks, doc improvements.

Number findings sequentially within each severity: C1, C2, H1, M1, L1, etc.

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound, no high-or-above findings.
- **REQUEST_CHANGES**: Issues need fixing before merging. Most likely outcome if a Medium or High finding surfaces.
- **BLOCK**: Critical issues must be resolved immediately. Unlikely for Phase 1's surface but always available.

## Output Format

Save the report to `{{spec_path}}/reviews/phase-1-review.md`. If this is a re-review, save to `{{spec_path}}/reviews/phase-1-re-review.md` instead (preserves the original as audit trail).

Follow the structure from `phase-review.md`'s Output Format section verbatim — Summary, optional Re-Review Status, Changes Overview, Validation Results, What's Good, then the three sections (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) in order, then the Recommendation. The three-section spine headings (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`) are mandatory and must appear with those exact strings, in that order.

Within each of the three sections, follow the subsections prescribed by `phase-review.md` (Critical/High/Medium/Low under Section 1; Prescribed vs Applied Analysis + Suggested Actions under Section 2; Task Design Assessment + Manifest Summary + Pattern Observations + Specific Recommendations under Section 3). For empty subsections (most likely Section 2 — Phase 1 prescribed no lessons), state "No prescribed lessons for Phase 1 — no application audit possible" and "No new lessons recommended — Phase 1 is too narrow to surface a recurring pattern" rather than omitting the subsection.

The phase-specific focus areas described above (bare-glob convention, tsc exclude additive, JSON validity, surface containment, quote style) feed Section 1 as Code Findings if they surfaced as issues; they do NOT replace Sections 2 and 3.
