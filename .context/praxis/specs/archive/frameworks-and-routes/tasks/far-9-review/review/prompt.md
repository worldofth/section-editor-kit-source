# Phase 9 Review — Backport Sweep

You are an opus-grade reviewer conducting the Phase 9 review of the frameworks-and-routes spec. Phase 9 is a **parity-backport sweep**: a single implementation task (`far-9-1`) that walked a fixed divergence manifest and applied content ports from `.claude/` into `frameworks/praxis/` and `context/praxis/`. Your review verifies that the sweep landed fully, that no scope crept in, and that the auditable signals (the Sweep Table, the Deviations section, the diff residuals) match the on-disk reality.

This adapts the phase-review template to Phase 9's specific shape. The template's generic structure (Summary, Changes Overview, Validation Results, What's Good, Code Findings, Lesson Recommendations, Template Catalogue Recommendations, Recommendation) is preserved. The phase-specific focus areas, validation substitutions, and assumption-log framing are injected per the sections below.

## Context

You are reviewing phase `9` of spec `frameworks-and-routes`. The spec directory is at `.claude/specs/frameworks-and-routes`. The phase contains one implementation task (far-9-1) plus this review task.

### Context loading procedure

Load context in this order:

1. **Task index**: Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`. Identify the far-9-1 entry — note status, deviations, lessons, failure_count, and folder path.

2. **Progress sessions**: Read `.claude/specs/frameworks-and-routes/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` is `far-9-1`. Read every matching session `.md` file for the full narrative — decisions, deviations, retries, reflections.

3. **Task-creation handoffs**: Read `.claude/specs/frameworks-and-routes/tasks/far-9-1/handoffs/task-creation-result.md`. This is the authoring intent — what the task was expected to achieve and why the prompts were crafted the way they were. Use this to assess whether execution matched intent.

4. **Previous review check**: Glob `.claude/specs/frameworks-and-routes/reviews/phase-9-review.md` and `phase-9-re-review.md`. If a previous report exists, this is a re-review — read the prior report and scope analysis to remediation commits only.

5. **Divergence manifest and decision rubric**: Read `.claude/specs/frameworks-and-routes/tasks/far-9-1/generator/divergence-manifest.md` and `.claude/specs/frameworks-and-routes/tasks/far-9-1/generator/decision-rubric.md`. These define the sweep's scope contract. Your verification is grounded in the manifest's row inventory.

6. **Generator, evaluator, and documentation handoffs**: Read `.claude/specs/frameworks-and-routes/tasks/far-9-1/handoffs/generator-result-*.md`, `evaluator-result-*.md`, and `documentation-result-*.md` (latest iteration if retries occurred). The generator's Sweep Table is your primary audit artefact.

7. **Git history**: Run `git log --oneline` to find commits for far-9-1. Identify the phase's start commit (parent of far-9-1's implementation commit) and end commit.

8. **Git diff**: Run `git diff <phase-start-commit>..HEAD` to see all changes. For re-reviews, scope to remediation commits only (use `git log --oneline` to find the review-fix commit matching `[review-fix] Phase 9`, then diff from there to HEAD).

9. **Lessons**: Read `context/praxis/lessons/index.yaml` for lesson summaries. Read detail files for the three prescribed lessons: `sweep-table-in-handoff.md`, `fix-all-errors.md`, `handoff-runtime-read.md`.

10. **Spec assumption log**: Read `.claude/specs/frameworks-and-routes/spec.md`'s Assumption Validation Log (the table under the "Assumption Validation Log" heading). Verify no row's status changed as a result of Phase 9 work; see the Phase 9 assumption-log note below.

## Phase 9 focus areas

The generic analysis dimensions (security, type safety, logic correctness, pattern consistency, performance, test coverage) apply with reduced weight for Phase 9 — the task touches only markdown/YAML content. The Phase-9-specific focus areas below carry the primary signal.

### Focus area 1: Sweep Table auditability

The Sweep Table in far-9-1's generator handoff is the load-bearing artefact of this phase. Review it against the manifest:

- **Completeness**: does the Sweep Table have one row per manifest entry (17 rows: L1, L2, L3, T1–T12, C1, C2, C3) plus any rows discovered during execution and recorded in Deviations? Count the rows; name the missing ones if any.
- **Classification accuracy**: for each row, does the classification (path-rewrite-only / content-divergent / new-only / target-ahead) match what a fresh `diff` reveals? Spot-check 3–5 rows across the classification types by running the relevant `diff` command and comparing to the generator's classification.
- **Decision execution**: does each actionable row's decision show up on disk? Run `rg -A1 "id: sweep-table-in-handoff" context/praxis/lessons/index.yaml` to confirm L1 (weight 3); run `rg "^### (Two-Pass Acceptance-Criteria Audit|Three-Layered Portability Discipline)" frameworks/praxis/templates/composition-diagram.md` to confirm T1; `ls` the two T2/T3 targets; `rg "PCRE look-ahead|Path Conventions|Fast-Path for Targeted-Fix" frameworks/praxis/templates/evaluator/prompt.md` for T4.
- **Reason-column substantiveness**: for each row, does the reason column give a substantive justification, or is it boilerplate? A row with "no action per manifest" without citing why (e.g., "diff confirmed all line diffs are path-reference rewrites per rubric") is a Low finding.
- **Discovered-row dual-recording**: if the Sweep Table has rows not in the original manifest, are those rows also in the generator's Deviations section with scope-expansion reasoning? A discovered row in the Sweep Table only is a silent scope expansion — Medium finding.

### Focus area 2: Path-rewrite discipline in ported content

Run the authoritative residual sweep:

```
rg --pcre2 '\.claude/(lessons|templates|config|references|specs(?!/archive)|diagrams/praxis|diagrams/architecture|diagrams/preview|scripts|context/research)' frameworks/praxis/ context/praxis/
```

Every hit on content that the generator reports as newly-ported in Files Changed is a rewrite miss — finding severity depends on whether it leaks a path the rewrite-family table explicitly covers (High) or an ambiguous case (Medium). Hits on content not touched by this task are acceptable residuals (including the documented intentional preserve at `frameworks/praxis/templates/generator/skill-implementation.md:33` from Phase 1).

When classifying a hit, apply the `handoff-runtime-read` lesson: cross-reference the Files Changed list in far-9-1's generator handoff to determine whether the hit sits in ported content.

### Focus area 3: Scope-containment audit

Run `git status --short` and `git log --oneline -5`. Every modified file attributed to far-9-1 must be:
- Inside `frameworks/praxis/templates/` (T1–T4 targets)
- Inside `context/praxis/templates/` (C1–C3 targets, if they landed changes)
- `context/praxis/lessons/index.yaml` (L1 target)
- Inside `.claude/specs/frameworks-and-routes/tasks/far-9-1/handoffs/` or `.claude/specs/frameworks-and-routes/progress/session-*.md` (bookkeeping, written by the documentation step)
- Inside `.claude/specs/frameworks-and-routes/tasks/index.yaml` (status update, written by the documentation step)

Any modification outside these paths is a scope violation. In particular, NO modifications to `.claude/templates/`, `.claude/lessons/`, `.claude/specs/frameworks-and-routes/spec.md`, or `.claude/specs/frameworks-and-routes/project-plan.md` should exist. The parity direction is backport-into-new-trees only; source-side edits violate scope.

### Focus area 4: Phase 8 review R1–R4 carve-out

The user's direction during task authoring (confirmed explicitly) was to skip Phase 8's R1–R4 recommendations rather than fold them into Phase 9. Audit for signs of R1–R4 leakage in the deliverables:

- **R1** (evaluator-first pipeline catalogue entry): `frameworks/praxis/templates/composition-diagram.md` should have gained exactly two new sections in this phase — "Two-Pass Acceptance-Criteria Audit" and "Three-Layered Portability Discipline" (T1). A third new section on evaluator-first pipeline framing is out of scope — Medium finding.
- **R2** (Phase 1 replacement in evaluator/prompt.md): the three-way merge in T4 should contain "PCRE look-ahead", "Path Conventions in Bash Commands", and "Fast-Path for Targeted-Fix Iterations" — nothing more. A section titled "Phase 1 replacement for migration/validation tasks" is out of scope — Medium finding.
- **R3/R4** (generator/general.md additions): `frameworks/praxis/templates/generator/general.md` should be unmodified by Phase 9. Any change is out of scope — Medium finding.

The finding is Medium-not-High because the additions (if any) would be authorially sound per the Phase 8 review; the issue is scope discipline, not content quality. But they do not belong in Phase 9.

### Focus area 5: Assumption Validation Log check

Phase 9 is a parity-backport phase. It does NOT introduce or validate any assumption listed in spec.md's Assumption Validation Log. Confirm this: read the log and verify no row's status changed as a result of far-9-1's work. A row with an updated status attributed to Phase 9 would itself be a finding (the phase did not do assumption validation work and should not claim credit), but this is a low-probability signal — check and move on quickly.

If the log has not been touched, state so in the review summary as a positive signal: Phase 9's scope is correctly constrained, not expanded to assumption-validation work.

## Running validation

The task's `validations` array is empty. No type-check, lint, test, or build commands apply to Phase 9. Substitute this phase with the two authoritative diffs from the evaluator's Phase 1 sub-check 1d:

```
diff -qr .claude/lessons/ context/praxis/lessons/
diff -qr .claude/templates/ frameworks/praxis/templates/
```

Walk every line of output against the decision rubric's "Acceptable residual diffs after backport" section. Expected post-backport acceptable residuals:
- Path-rewrite-only diffs in `templates/` (T6–T12 rows from the manifest)
- Path-rewrite-only diffs in `lessons/` (L2, L3 rows)
- "Only in .claude/templates/" entries for context-owned scaffolds and project-bleed generators
- Post-L1: no `diff .../index.yaml ...` line should appear for the lessons index
- Post-T2: no "Only in .claude/templates/evaluator/" line should contain `content-copy-audit.md`
- Post-T3: no "Only in .claude/templates/generator/" line should contain `content-copy-with-path-rewrites.md`

Record the verbatim diff output in your "Validation Results" section of the report.

## Process observations

Read far-9-1's three process-reflection handoffs (`process-reflection-generator.md`, `process-reflection-evaluator.md`, `process-reflection-documentation.md`) if present. Aggregate any friction signals, effective patterns, and prompt-improvement recommendations into the "Process Observations" section of the report. Given Phase 9's small scope (one implementation task), the aggregated signal may be thin — that is fine, state what you find.

## Template evolution analysis

Read far-9-1's manifest.yaml. The base pipeline is `standard-pipeline.yaml`; the generator template is `coordinated-fix.md` (adapted); the evaluator is `prompt.md` (adapted with Phase 1 substitution); the documentation is `standard.md`. Assess:

- Did the coordinated-fix template adaptation work for a markdown/YAML parity task? The task-creation-result explicitly stripped Save-surface classification and reconciliation tracing — did the stripped template cover enough of the sweep discipline, or were there gaps the generator worked around?
- Did the evaluator's Phase 1 substitution (four parity sub-checks replacing mechanical checks) hold up under the actual work? This is the second appearance of Phase-1-substitution in the spec (Phase 5 was the first, Phase 8 the second, Phase 9 now the third). If it continues to work, this strengthens the Phase 8 review's R2 recommendation (decline again for Phase 9 scope reasons, but note the repeated pattern).
- The two static context files (`divergence-manifest.md`, `decision-rubric.md`) — were they used in full, used partially, or ignored? Cite the generator's process reflection if available.

## Severity categories

Standard severity categories apply: Critical (C), High (H), Medium (M), Low (L). Number findings sequentially within each severity.

Given Phase 9's nature (markdown/YAML parity), expect few or no Critical/High findings. The most likely finding severities are Medium (scope violations, missing actionable rows) and Low (Sweep Table reason-column substantiveness, session narrative completeness).

## Re-review verification

When a previous review report exists, perform the standard RESOLVED/PARTIALLY_RESOLVED/UNRESOLVED/REGRESSED verification for each previous finding. Also check whether remediation introduced any new issues not present in the original review.

## Lesson alignment verification

far-9-1's prescribed lessons are `sweep-table-in-handoff`, `fix-all-errors`, `handoff-runtime-read`. For each:

1. **What was prescribed**: the three lessons above, per the task index entry.
2. **What was self-reported**: read the session's `lessons_applied` field and the `### Lessons Applied` narrative in session-{NNN}.md.
3. **What the code evidence shows**: is the Sweep Table substantive and complete (sweep-table-in-handoff)? Are path-rewrite misses in ported content fixed in the same change set rather than deferred (fix-all-errors)? Does the generator cite re-reading far-8-1's handoffs at the start of its work (handoff-runtime-read)?

Flag discrepancies — lessons claimed but not evidenced, or lessons evidenced but not claimed.

## Recommendation decision

After analysis, recommend one of:

- **APPROVE**: All manifest rows addressed correctly, path-rewrite discipline held, no scope violations, no R1–R4 leakage. Minor Low findings (e.g., session narrative completeness) can be addressed later.
- **REQUEST_CHANGES**: Missing actionable rows, path-rewrite misses in ported content, silent scope expansion, or R1–R4 leakage. User runs review-fix to address findings.
- **BLOCK**: Major structural failure of the backport (e.g., T2/T3 files not created, T1 sections missing). Mark far-9-1 as `status: failed` in tasks/index.yaml.

## Output format

Save the report to `.claude/specs/frameworks-and-routes/reviews/phase-9-review.md`. For re-reviews, save to `phase-9-re-review.md`.

Use the phase-review template's output structure (Summary, Re-Review Status if applicable, Changes Overview, Validation Results, What's Good, Section 1: Code Findings by severity, Section 2: Lesson Recommendations, Section 3: Template Catalogue Recommendations, final Recommendation). The three sections (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) are equally prominent — do not subordinate any of them.
