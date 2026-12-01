# Full-Spec Review Result — mf-review-full

**Recommendation: REQUEST_CHANGES** (light, mechanical review-fix scope)

The full review report is at `.context/praxis/specs/marketing-framework/reviews/full-spec-review.md`. This handoff summarises the outcome for the downstream human-decision gate and review-fix step.

## Verdict rationale

The spec is coherent and complete. Every load-bearing closure check passes:

- **Appendix A** — all 8 canonical `reviews/phase-{N}-review.md` present (8/8 PASS).
- **Appendix B** — all five schema self-consistency sub-checks PASS: registry shape (17 / 5-4-1-4-1-2 / two repeatables), six-key session appendix parity, cycle.yaml/kpis.yaml parity, zero-branching runner grep, living-document schema parity.
- **Appendix C** — all ten Acceptance Criteria re-affirm as MET; no DRIFTED verdict.
- **Appendix D** — zero project/subject-identifier leaks and zero in-flight markers in the portable tree; portability/reuse promise intact.
- **Appendix E** — AVL closes honestly: A1/A2/A5/A6/A7 Confirmed (A7 hard-behavioural / soft-structural scope-noted); A3/A4 legitimately Pending as scheduled first-cycle reality tests.
- Zero open coordination notes; every phase-review finding remediated; deviation budget intact (1 of ~8 counted, matching the meta block).

No BLOCK condition is present (no phase review missing, no AC UNMET, no runner branching, no portability residue). REQUEST_CHANGES is recommended **only** to land three trivial edits routed to this closure review.

## Review-fix scope (honour verbatim)

1. **Section 1 L1 (code finding)** — `.frameworks/marketing/routes/init-subject/SKILL.md` frontmatter: add `argument-hint: <subject-id>`, `user-invocable: true`, and `model: sonnet` to match the ten sibling routes. `init-subject` is the only argument-taking, user-invocable route lacking them (it patterned on its Phase-1 sibling `init`, whose minimal frontmatter is correct-by-donor-convention). Functional impact nil; consistency only.

2. **Section 2 (lesson governance)** — `.context/praxis/lessons/out-of-scope-validation.md`: change `## Weight: 4 (core)` to `## Weight: 5 (core)`. Reconciles the detail file with the canonical `lessons/index.yaml` value (weight 5). One-line metadata edit; the index is not changed.

3. **Section 3 (template catalogue)** — **no edit required.** The two Phase-8-routed template notes (`ls`→`eza` mtime; "Read spec.md before first AVL Edit") are dispositioned as no-change: `prompt-markdown-only.md` already carries the `stat --format='%y %n'` mtime guidance and `documentation/standard.md` already carries the `git diff -- spec.md` post-audit verification. Section 3 Recommendations 1–3 (evaluator grep-hazards checklist; documentation `current_phase` phase-advance robustness; explicit non-gated-conversational-route generator branch) are catalogue-improvement suggestions for future specs, not blockers for this closure.

## Downstream note for mf-final

Appendix E of the report is the source text for the spec's `## Closure Disposition` section (A1/A2/A5/A6/A7 dispositions, A3/A4 deferred-by-design, A7 soft-gate + A2 content-system-quartet as named first-cycle watch-items). Once review-fix lands items 1 and 2, closure proceeds: `mf-final` advances the spec from `active.yaml` to `completed.yaml`, archives the folder, and writes the Closure Disposition.
