# Review — far-1-review: Phase 1 (Framework tree)

You are reviewing Phase 1 of the `frameworks-and-routes` spec. Phase 1 consists of a single implementation task, far-1-1, which built the new `frameworks/praxis/` tree by copying 46 framework-classified files out of `.claude/` and rewriting internal path references. Your job is to analyse the change set for quality, correctness, and consistency, and to produce a structured review report with findings categorised by severity.

This task follows the review pipeline. You produce a single review report; the human-decision step that follows you routes outcomes; the review-fix step remediates findings if the human chooses REQUEST_CHANGES.

Spec directory: `.claude/specs/frameworks-and-routes/`.

## Context loading procedure

Load context in this order:

1. **Task index**: Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`. Identify all tasks in Phase 1 (expected: `far-1-1`, `far-1-review` — but you are `far-1-review`, so the task to review is `far-1-1`). Note `far-1-1`'s status, failure count, deviations, and `lessons` field (prescribed: `fix-all-errors`, `sweep-table-in-handoff`).

2. **Progress sessions**: Read `.claude/specs/frameworks-and-routes/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` is `far-1-1`. Read every matching session `.md` file for the full narrative — decisions, deviations, retries, reflections.

3. **Task-creation handoff for far-1-1**: Read `.claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/task-creation-result.md`. This handoff contains the task author's reasoning — template selections, context file choices, anticipated risks, scope framing. Use this to understand what the task author intended, so you can assess whether the generator's implementation matched those intentions.

4. **Generator and evaluator handoffs for far-1-1**: Read every iteration of `.claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/generator-result-*.md` and `evaluator-result-*.md`. The generator-result handoffs contain the sweep table — the load-bearing artifact of the migration. The evaluator-result handoffs show which checks passed or failed per iteration.

5. **Previous review check**: Glob `.claude/specs/frameworks-and-routes/reviews/phase-1-review.md` and `.claude/specs/frameworks-and-routes/reviews/phase-1-re-review.md`. If a previous review report exists, this is a **re-review** (verification pass after remediation). Read the previous report to understand what findings were raised, and also filter `progress/index.yaml` for sessions with `type: review-fix` related to Phase 1. Scope your diff to only the remediation commits in that case.

6. **Git history**: Run `git log --oneline` to find commits associated with Phase 1. Phase 1's output should be a single atomic commit (per the orchestrator-owns-commits discipline — see the user's project memory). Identify the start commit (pre-far-1-1) and the end commit (post-far-1-1, or post-review-fix if this is a re-review).

7. **Git diff**: Run `git diff [phase-start]..HEAD` to see all changes in Phase 1. You should see only additions under `frameworks/praxis/` and task-folder artefacts under `.claude/specs/frameworks-and-routes/tasks/far-1-1/`. Any modification to a `.claude/` source file is a hard finding — the migration is supposed to be additive.

8. **Lessons**: Read `.claude/lessons/index.yaml` for lesson summaries. Read `.claude/lessons/fix-all-errors.md` and `.claude/lessons/sweep-table-in-handoff.md` for the full patterns to validate against, since both are prescribed for far-1-1.

9. **Spec contract and plan**: Read `.claude/specs/frameworks-and-routes/spec.md` (Requirements, Acceptance Criteria, What We Know / What We're Assuming sections) and `.claude/specs/frameworks-and-routes/project-plan.md` Phase 1 section. Reviewer cannot assess whether the migration is correct without knowing the contract it's measured against.

10. **Config**: Read `.claude/config/commands.json` for validation commands (not directly needed here — far-1-1's validations array was empty — but review the task's evaluator handoff for the custom migration-sweep output instead of assuming standard validations).

## Phase 1-specific focus areas

Inject these into the standard phase-review analysis. They reflect the concerns that far-1-1's author flagged in the task-creation-result handoff's "Concerns and risks" section, plus the broader spec's own review triggers.

### A. Path-rewrite completeness

The primary correctness dimension. The spec's Acceptance Criteria state that a grep for `.claude/(lessons|templates|references|docs|scripts|config|specs|diagrams/praxis|diagrams/architecture|diagrams/preview|context/research|skills)` in any file under `frameworks/praxis/` must return zero hits (with `specs/archive/` and `skills/agent-browser/` allowed). Run this sweep yourself:

```
rg -n "\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))" frameworks/praxis/
```

Every non-zero hit is a Critical finding — not because it crashes anything today, but because a missed rewrite cascades into Phase 2 path references pointing at nonexistent locations and Phase 8's end-to-end routing exercise failing.

### B. Sweep-table quality

The `sweep-table-in-handoff` lesson was prescribed for far-1-1 specifically to make rewrite coverage auditable by structure, not by careful reading. Assess:

- Does the generator-result handoff contain a sweep table with per-file rows?
- Do the columns match what the task-creation-result handoff's "Prompt design choices" section requires: source, destination, families applied, refs remaining, notes?
- Are the "refs remaining" entries consistent with what `rg` finds in each file? Spot-check 3–5 rows by running `rg -n "\.claude/" <destination-file>` and comparing against what the table claims.
- Does the table account for every file in the 46-file manifest (`tasks/far-1-1/generator/file-manifest.md` Section F)?
- Do the gotcha rows (composition-diagram line 5, shell scripts with `$(dirname "$0")`, praxis diagrams with archive-path rewrites) have explicit Notes entries?

A sweep table that exists but is clearly skeletal — rows without all columns, or columns that say "see git diff" — is a process violation. The lesson's purpose is to make the work auditable without the reader re-running grep; a table that offloads that back to the reader is not serving its purpose.

### C. File count vs. manifest

Verify:

- `find frameworks/praxis -type f | wc -l` returns `46` (or the count the generator's handoff justifies if there was a documented deviation).
- No files from the three excluded generator templates (`add-field-type-yaml.md`, `test-values.md`, `browser-procedure.md`) appear under `frameworks/praxis/templates/generator/`.
- No `browser-testing/` subdirectory exists under `frameworks/praxis/templates/` (that's project-bleed, goes to context).
- `frameworks/praxis/routes/` exists and is empty (Phase 2 populates it).

### D. `scout/` disposition

The task-creation-result flagged that the source repo has an unexpected empty `.claude/templates/scout/` directory that the plan doesn't mention. The generator was instructed to record its disposition in the sweep table. Verify:

- The sweep table has an entry describing what the generator did with `scout/` and why.
- Whatever it did (skipped, copied as empty dir, created as empty dir in copy) is consistent with the gotchas file's discipline ("record surprise in sweep table with explicit decision and reason").
- The human will want to weigh in on this disposition during the human-decision step. In your findings, surface scout/ as a dedicated item (Medium severity — it's process/visibility, not code correctness).

### E. Shell-script internal-path preservation

The nine worktree scripts use `$(dirname "$0")/...` for runtime path resolution and reference `.claude/parallel-worktrees/` directly (which stays in `.claude/` by design). Verify:

- `rg -n 'dirname "\$0"' frameworks/praxis/scripts/` returns the same line-count profile as the `.claude/scripts/` originals (i.e., the `$(dirname "$0")` expressions survived the copy).
- `rg -n "\.claude/parallel-worktrees" frameworks/praxis/scripts/` returns the preserved-intentionally references. These are **not** findings; they're legitimate by the spec's Architecture Overview.
- No shell script has had its shebang line altered or its internal logic modified. The copy is byte-identical to the source except where the path-rewrite rules apply.

### F. Praxis diagram frontmatter archive rewrites

The four diagrams at `frameworks/praxis/diagrams/` should have frontmatter `spec:` lines rewritten to point at `.claude/specs/archive/<name>` (archived specs stay in `.claude/`). Read at least two of the four copies and confirm:

- Frontmatter `spec:` references the archived path (e.g., `spec: .claude/specs/archive/praxis-v3.1`), not the non-archive form.
- The referenced archive path actually exists on disk (`ls .claude/specs/archive/` should show the directory). If the generator flagged a missing archive in its handoff, verify the flag.
- Prose cross-references to `.claude/templates/composition-diagram.md` or other framework content now point at `frameworks/praxis/templates/composition-diagram.md`.

### G. `.claude/` source preservation

Run:

```
git status .claude/
git diff HEAD -- .claude/templates/ .claude/references/ .claude/docs/ .claude/diagrams/praxis/ .claude/scripts/
```

Both commands should return empty output (no changes under `.claude/` framework-content trees). A modification to any `.claude/` source file is a Critical finding — the migration is supposed to be additive per the spec's explicit rule in `tasks/index.yaml` meta.rules.

The only acceptable additions under `.claude/` this task produces are:

- `.claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/...` (task bookkeeping)
- `.claude/specs/frameworks-and-routes/progress/session-NNN.md` (progress record)
- Updates to `.claude/specs/frameworks-and-routes/tasks/index.yaml` and `progress/index.yaml` (state advancement)

All of these are under the spec's own tracking tree, not the framework content trees that should remain untouched.

## How to work

Apply the standard phase-review analysis dimensions from `.claude/templates/review/phase-review.md`:

- **Security**: minimal surface for this task (no credentials, no auth, no input handling touched). Note it as N/A if no issues surface.
- **Type safety**: N/A (no TypeScript touched).
- **Logic correctness**: assess the rewrite families. Did any family rule get applied where it shouldn't? Did any file get the wrong destination?
- **Pattern consistency**: does the new `frameworks/praxis/` tree follow the spec's Requirements section shape exactly? Spot-check `frameworks/praxis/templates/base/` vs the spec's diagram.
- **Performance**: N/A.
- **Test coverage**: N/A — no test changes. The spec's own validation discipline is the `rg` sweep, which lives in the evaluator prompt.
- **Assumption validation log**: spec.md's Assumption Validation Log has rows A1–A8. Phase 1 does not validate any of these; all remain Pending. Confirm the log is still Pending (not prematurely marked Confirmed). No finding expected here — noting for completeness.

### Task Design Assessment

Read far-1-1's `task-creation-result.md`. Compare the author's stated intentions against the actual execution outcomes captured in the generator and evaluator handoffs. Specifically:

- **Prompt effectiveness**: did the generator produce the sweep table described in the prompt's step 5? Did it apply the rewrite families correctly? Where did the generator follow the prompt faithfully, and where did it deviate?
- **Prompt issues**: were any generator struggles traceable to ambiguous or missing instructions in the prompt? Cite specific friction from process reflections if present.
- **Template catalogue usage**: did `generator/general.md` fit the task? Were the static context files (`file-manifest.md`, `gotchas.md`) used effectively, or did the generator ignore them?
- **Validations accuracy**: was the empty validations array correct? Did the evaluator's custom migration-sweep substitute adequately for the standard checks?

### Process Observations

Read any `process-reflection-*.md` files in `tasks/far-1-1/handoffs/`. Aggregate friction patterns across the generator, evaluator, and (if run) documentation reflections. Common friction in migration tasks includes Edit calls failing on non-unique `old_string` (because path tokens repeat within a file), ripgrep pattern debugging, and filesystem-discovery loops.

### Template Evolution Analysis

Read `tasks/far-1-1/manifest.yaml`. Record the base pipeline and step templates used. Note the customisations list — the heavy evaluator adaptation and the two static context files are explicit signals of where the catalogue might evolve. Specifically consider:

- Is there a recurring need for a migration-focused evaluator variant, distinct from `evaluator/prompt.md`? (Future-spec migrations would reuse the pattern.)
- Does the "sweep table with per-file rows + gotchas notes" pattern warrant promotion into a reusable handoff template, alongside `handoff/generator-result.md`?
- Do the static context files (`file-manifest.md`, `gotchas.md`) represent a generalisable task-folder pattern for scoped copy+rewrite tasks? If so, propose adding them to the catalogue.

### Lesson Alignment Verification

Three-step check on each prescribed lesson:

**`fix-all-errors`** (weight 3):

- Prescribed: yes, explicit in `tasks/index.yaml`.
- Self-reported: check the generator's handoff for a `Lessons Applied` section describing how fix-all-errors influenced specific decisions.
- Code evidence: the `rg` sweep output. If hits are present in files that weren't in the explicit rewrite scope but were touched anyway (e.g., a stray path in a file the generator happened to copy), that's in-the-spirit application. If hits are present in files the generator did modify but left stragglers, that's a violation.

**`sweep-table-in-handoff`** (weight 2):

- Prescribed: yes.
- Self-reported: the sweep table's existence and completeness is the self-report.
- Code evidence: cross-reference a few rows against `rg`. The table's accuracy *is* the evidence.

Flag any discrepancy where a lesson was claimed as applied but the code contradicts it.

### Running validation

far-1-1's `validations` array is empty, so no npm commands to run. The evaluator handoff already captured the migration-sweep outcomes; reference those rather than re-running them yourself unless the handoff is missing or suspect. If you do want a fresh sweep, run the primary grep from focus area A above.

## Severity categories and recommendation

Use the standard categories:

- **Critical (C)**: missed path rewrites that break the Phase 2+ dependency chain; `.claude/` source files modified (violates additive-migration rule).
- **High (H)**: sweep table missing or obviously unreliable; large numbers of path-rewrite leaks; file-count mismatch without justification.
- **Medium (M)**: one or two isolated path-rewrite leaks; scout/ handled without explicit decision; gotcha rewrites (line-5 wording, archive frontmatter) missed; sweep table missing notes for known judgement calls.
- **Low (L)**: cosmetic sweep-table issues (missing a column header, inconsistent notation); minor prose consistency issues in copied files that might indicate non-mechanical editing.

Number findings sequentially within each severity: C1, C2, H1, H2, M1, etc.

### Re-review verification (if applicable)

If a previous `phase-1-review.md` exists, this is a re-review. For each previous finding, determine: RESOLVED, PARTIALLY_RESOLVED, UNRESOLVED, or REGRESSED. Also flag any new issues the remediation introduced.

### Recommendation

- **APPROVE**: no critical or high findings; any medium/low findings are acceptable to address in future work.
- **REQUEST_CHANGES**: one or more critical or high findings require fixing before Phase 2 can safely proceed; medium findings that would compound in later phases also warrant changes now.
- **BLOCK**: `.claude/` source modifications; large-scale path-rewrite failures (>10% of files affected); sweep table fabricated or missing entirely.

## Output format

Save the report to `.claude/specs/frameworks-and-routes/reviews/phase-1-review.md`. If this is a re-review, save to `phase-1-re-review.md` instead (preserves the original as audit trail).

The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a final decision. Follow the structure in `.claude/templates/review/phase-review.md` under "Output Format". Specifically:

- `# Code Review: frameworks-and-routes - Phase 1: Framework tree`
- `## Summary` — one or two paragraphs on what changed and the overall verdict
- `## Changes Overview` — file-level summary table
- `## Validation Results` — the migration-sweep results; note that standard type-check/lint/test/build are N/A for this task
- `## What's Good` — call out where the generator handled complex gotchas well, where the sweep table discipline held, where prose remained byte-identical in copies
- `## Section 1: Code Findings` — by severity (Critical, High, Medium, Low), plus Process Observations subsection
- `## Section 2: Lesson Recommendations` — assessment of fix-all-errors and sweep-table-in-handoff application, plus any new lesson candidates this work surfaces
- `## Section 3: Template Catalogue Recommendations` — task design assessment, manifest summary, pattern observations, specific recommendations (see focus area G's Template Evolution Analysis notes for concrete candidates)
- `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` — with rationale

Every section is actionable — do not subordinate Lesson or Template recommendations to Code Findings.

Do not skip the "Low" severity tier. `review-fix-all-scope` says low findings are equally actionable when the human says "fix all".
