## Session 21 — 2026-04-23T02:00:00Z

### Task: far-9-review — Phase 9 review: backport sweep
**Status**: passed
**Complexity**: 1hr

### Summary

Phase 9 review evaluated the parity-backport phase, which walked a 17-row divergence manifest and applied backport actions from `.claude/` into `frameworks/praxis/` and `context/praxis/`. The review found a clean sweep on iteration 1 with one Low finding (minor prose polish), zero code remediation needed, and full respect for the Phase 8 R1–R4 carve-out. Human decision approved the single finding as-is and skipped all lesson and template recommendations per standing instruction. Review-fix was not needed; pipeline proceeds to full-spec review (far-review-full).

### Review Findings

**Verdict**: APPROVE

**Finding Counts**:
- Critical: 0
- High: 0
- Medium: 0
- Low: 1 (L1)

**L1 — Minor prose conflation in generator handoff** (Accepted as-is):
File: `.claude/specs/frameworks-and-routes/tasks/far-9-1/handoffs/generator-result-1.md`, "What was implemented" section. T4 merge is described as "merged three unique content blocks" uniformly in the summary, but strictly two blocks were forward-ported from source (PCRE paragraph, Path Conventions section) and one was target-retained (Fast-Path section). The Sweep Table reason column and session-020 narrative describe this correctly; only the summary conflates the three. Minor prose polish, not structural. No remediation required.

### Validation Results

**Authoritative diffs** (both re-run):
- Lessons diff: 2 residual lines (L2, L3), both path-rewrite-only. `index.yaml` absent — L1 weight bump landed.
- Templates diff: 24 residual lines. Every line maps to acceptable-residual category: path-rewrite-only (T6–T12, residuals in T1/T2/T4), target-ahead (T5), or context-owned scaffold (browser-testing/, diagram.md, scaffold content). `content-copy-audit.md` and `content-copy-with-path-rewrites.md` both present — T2/T3 landed.

**Rewrite-family sweep** (`rg --pcre2 '\.claude/(lessons|templates|...)' frameworks/praxis/ context/praxis/`): 3 hits, all identical PCRE illustrative code snippets in T2/T3/T4. Per rubric's illustrative-code-example exception. Acceptable.

**Scope containment** (`git status --short`): Clean post-commit `de1a214f`. No modifications to `.claude/templates/`, `.claude/lessons/`, spec.md, project-plan.md, src/, or site/.

**Phase 8 R1–R4 carve-out verification**: `rg "evaluator-first pipeline|Phase 1 replacement for migration"` returned nothing. `generator/general.md` unmodified. All three R1–R4 checks PASS.

**Assumption Validation Log**: Unchanged; A1–A8 retain pre-Phase-9 status. Correct — Phase 9 is parity work, not assumption validation.

### What was reviewed

- **Manifest completeness**: All 17 canonical rows plus 1 discovered row (D1) classified and reasoned with substantive decision explanations.
- **Actionable rows outcome**: Five rows (L1, T1, T2, T3, T4) landed changes correctly on target trees.
- **Twelve no-action rows**: Recorded with substantive reasons; no silent scope creep.
- **Path-rewrite discipline**: T2/T3 applied four rewrite families consistently; post-port sweep zero unintentional residuals; three PCRE-snippet hits documented per precedent.
- **Lesson alignment**: All three prescribed lessons (`sweep-table-in-handoff`, `fix-all-errors`, `handoff-runtime-read`) visibly applied in work and narrative.
- **R1–R4 carve-out**: Generator encountered two files (composition-diagram.md, evaluator/prompt.md) that Phase 8 had also recommended for additions. Neither received scope expansion beyond manifest scope. Session-020 "Scope Carve-out" section records this explicitly.
- **Discovered-row mechanism**: D1 (browser-testing directory parity check) was manifest-directed; three expected files confirmed present.

### Human Decisions

**Decision 1: Code Findings**
Verdict: APPROVE. Single Low finding (L1) accepted as-is. No code remediation applied.

**Decision 2: Lessons**
Verdict: Skip all. No lesson recommendations from the review. User directed no more lessons or templates for the remainder of the spec.

**Decision 3: Template Catalogue**
Verdict: Skip all. Three observations (TC1 parity-backport template, TC2 Phase-1-substitution catalogue entry, TC3 manifest+rubric pattern note) all post-spec deferred by reviewer. User directed skipping all per standing instruction.

### Routing

Review-fix was not invoked. Code: APPROVE → no remediation. Lessons: Skip all. Templates: Skip all. All three decisions are no-op for the review-fix step.

### Remediation Applied

None. Review-fix step was skipped per human decision. No on-disk changes to code, lessons, or templates. Session file and task bookkeeping only.

### Deferrals

Three template catalogue observations deferred to post-spec work (TC1, TC2, TC3). All documented in the review report at `/.claude/specs/frameworks-and-routes/reviews/phase-9-review.md` for future reference.

### Phase 9 Scope Acknowledgement

The Phase 8 review's R1–R4 recommendations remained fully deferred. No scope expansion was approved during Phase 9 review. The generator correctly respected the carve-out: Phase 9 was a parity-backport phase, not a spec-authoring phase. R1–R4 follow-up is captured as post-spec template-catalogue work.

### Process Observations

Three friction signals from process reflections:
- **Generator**: PCRE `--pcre2` flag required on first audit attempt. Suggestion: add explicit `--pcre2` flag in Bash snippet of audit pattern.
- **Evaluator**: Write tool truncated at triple-backtick boundary when writing result file. Suggestion: use 4-space-indented code blocks in handoff files rather than fenced blocks. Recurring Claude Code harness gotcha worth catalogue capture.
- **Documentation**: No friction.

### Validations

**Type-check**: Not applicable (markdown/YAML content only)
**Lint**: Not applicable
**Tests**: Not applicable
**Build**: Not applicable

### Next Action

Pipeline proceeds to far-review-full (full-spec review). Phase 9 is now complete with clean sweep on iteration 1, single Low finding accepted as-is, zero remediation applied, R1–R4 carve-out respected, and all prescribed lessons evidenced.

---
