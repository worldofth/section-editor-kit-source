# Human Decision Result: Phase 1 review (dvr-1-review)

Recorded from the main-thread decision gate. The human reviewed the Phase 1 review
report (`reviews/phase-1-review.md`, recommendation APPROVE) across the three sequential
gates and responded: **"code: fix all / lessons and templates approve."**

## Decision 1 — Code findings

**Verdict: REQUEST_CHANGES (fix all — every severity, including Low)**

Section 1 carried no Critical / High / Medium findings and two Low findings. Both are
approved for remediation:

- **L1** — `skill-implementation.md:71` cites `voice.yaml` as a "stable canonical anchor
  (per `context-references-conventions.md`)", overloading the convention card's **Mode A**
  selection-trigger phrase to justify what is correctly a **Mode B** live runtime-read entry.
  *Fix*: re-word the parenthetical so it cites the Mode-B live-read rationale (the file drifts
  and the live copy must win) rather than the Mode-A anchor phrase.

- **L2** — `voice-rulebook.md:27` provenance caption claims all eight hard rules are
  "Confirmed against `voice.yaml`'s `punctuation` and `grammar` keys", but only H1-H5 derive
  from those two keys (H6/H7 trace to the typography corpus; H8 restates the terminology bank).
  *Fix*: scope the caption, e.g. "H1-H5 confirmed against `voice.yaml`'s `punctuation`/`grammar`
  keys; H6-H8 drawn from the typography corpus and the terminology bank."

Routing: REQUEST_CHANGES on Decision 1 **triggers the review-fix step**.

## Decision 2 — Lessons

**Verdict: APPROVE (accept Section 2 as-is — no new lessons, no weight/summary changes)**

Section 2's Suggested Actions recorded "No new lessons recommended, and no weight adjustments,
summary rewrites, deprecations, or merges are warranted from this phase." The human approves
this outcome. No lesson-index edits feed the review-fix step from Decision 2.

## Decision 3 — Template catalogue

**Verdict: APPROVE all three recommendations (they feed the review-fix step for application)**

- **Recommendation 1 (priority medium)** — Add a one-sentence authoring note to
  `templates/evaluator/prompt-markdown-only.md`'s Phase-Q "Voice-conformance anti-pattern grep"
  bullet (and secondarily `templates/generator/product-docs-content.md` Discipline 5): any rule/
  discipline text that must *name* the em dash (or any banned glyph) must reference it by codepoint
  (`U+2014`) or as a backticked mention, never as a live glyph, because the self-conformance grep
  will otherwise flag the rule text itself.

- **Recommendation 2 (priority low)** — Add a note to `templates/evaluator/prompt-markdown-only.md`
  "How to Work" (or the general read-before-edit guidance): when verifying a *known* edit to a large
  template past the ~25k-token single-Read cap (`skill-implementation.md`, `prompt-markdown-only.md`),
  prefer `git diff <file>` over a full paginated Read to land the exact hunk in one call.

- **Recommendation 3 (priority low)** — Add a short cross-reference to
  `templates/generator/skill-implementation.md` § "Content-Authoring Adaptation" noting that this
  template is also the base for net-new brand `system/`-tier prose digests and for surgical edits to
  framework sources (not only SKILL/agent authoring), so stripping the frontmatter/dispatch mechanics
  is an expected adaptation rather than a mismatch to flag.

## Combined review-fix scope

The review-fix step must apply, without re-asking the human:

1. Code fix **L1** (skill-implementation.md citation-mode re-word).
2. Code fix **L2** (voice-rulebook.md provenance caption scoping).
3. Template **Recommendation 1** (em-dash glyph-vs-codepoint authoring note).
4. Template **Recommendation 2** (git-diff-over-full-Read note for oversized templates).
5. Template **Recommendation 3** (skill-implementation.md Content-Authoring Adaptation cross-reference).

Re-run the Appendix A greppable conformance checks after the edits and confirm each item resolved.

## Routing

- Decision 1 = REQUEST_CHANGES → **review-fix runs** (scope above).
- Documentation step runs afterward to record the outcome.
