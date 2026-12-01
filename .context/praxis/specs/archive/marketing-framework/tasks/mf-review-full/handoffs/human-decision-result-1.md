# Human Decision — mf-review-full (Full-spec review)

Source review: `.context/praxis/specs/marketing-framework/reviews/full-spec-review.md`
Review recommendation: REQUEST_CHANGES (tightly-scoped, mechanical closure pass)

The human reviewed all three decision gates and ruled. review-fix MUST honour the scoping below verbatim and MUST NOT re-ask.

## Decision 1 — Code Findings: REQUEST_CHANGES (scoped to L1 only)

Verdict: **REQUEST_CHANGES**. Apply exactly one code fix; nothing else in Section 1 requires change.

- **L1 — `init-subject` frontmatter drift** (`.frameworks/marketing/routes/init-subject/SKILL.md:1-4`).
  Add the three missing frontmatter fields so it matches its ten sibling argument-taking routes:
  - `argument-hint: <subject-id>`
  - `user-invocable: true`
  - `model: sonnet`
  Do NOT add `effort` (that is reserved for the opus/max routes). Do NOT touch `name` or `description`. This is a three-line addition within the `init-subject` frontmatter edit boundary. Functional impact is nil — consistency/discoverability only.

Closure verdicts accepted as-is (no edits required):
- Appendix A Dual-Write Sweep: PASS 8/8.
- Appendix B Schema Self-Consistency: all five sub-checks PASS.
- Appendix C AC Closure: all 10 MET, zero DRIFTED.
- Appendix D Portability Residue: PASS (zero leaks, zero in-flight markers).
- Appendix E AVL Disposition accepted: A1/A2/A5/A6 Confirmed; A7 Confirmed with hard-behavioural/soft-structural scope note; **A3 and A4 accepted as Pending, deferred-by-design first-cycle reality tests — explicitly NOT a gap and NOT a REQUEST_CHANGES trigger.** APPROVE of this row does not claim A3/A4 are validated.
- No BLOCK condition present. Live-Regression Closure Sidebar does not apply (no live-site reproduction work in this spec).

## Decision 2 — Lessons: APPROVE

Reconcile the `out-of-scope-validation` weight drift (routed here from mf-8-review). review-fix applies this inline regardless of the Decision 1 path.

- Edit `.context/praxis/lessons/out-of-scope-validation.md`: change `## Weight: 4 (core)` → `## Weight: 5 (core)`.
- Do NOT change `.context/praxis/lessons/index.yaml` (its `weight: 5` is the canonical anchor and is already correct).

No new lessons, no merges, no deprecations, no summary rewrites.

## Decision 3 — Template Catalogue: APPROVE (no template edits)

- The two items routed here from mf-8-review are dispositioned **no-change**:
  - `ls`→`eza` mtime note — already covered by `prompt-markdown-only.md`'s `stat --format='%y %n'` guidance.
  - "Read spec.md before first AVL Edit" — already covered by `documentation/standard.md`'s `git diff -- spec.md` post-audit.
- The three Section 3 recommendations (grep-hazards checklist consolidation; `current_phase` phase-advance robustness; explicit non-gated-conversational-route generator branch) are recorded as **future-work suggestions for later specs, not blockers for this closure**. No `templates/` edits are to be made in this review-fix pass.

## review-fix scope summary (the complete, exhaustive edit list)

1. `.frameworks/marketing/routes/init-subject/SKILL.md` — add `argument-hint: <subject-id>`, `user-invocable: true`, `model: sonnet` to frontmatter (L1).
2. `.context/praxis/lessons/out-of-scope-validation.md` — weight `4 (core)` → `5 (core)` (Decision 2).

No other files are in scope. Do not touch the schema surface, the runner body, any Acceptance Criterion, any template, or the lessons index. On successful review-fix, the next task is `mf-final`.
