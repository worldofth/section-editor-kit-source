# Review Result — scd-2-review (iter-1)

## Recommendation

**APPROVE** (conditional on the human-decision step's behavioural re-test from a fresh Claude Code session).

## Report Location

The full review report is at
`.context/praxis/specs/slash-command-dispatch/reviews/phase-2-review.md`.

It follows the three-section spine (Section 1 Code Findings / Section 2
Lesson Recommendations / Section 3 Template Catalogue Recommendations)
with Phase 2-specific appendices (Appendix A behavioural re-test
verification, Appendix B cross-reference audit) before the final
recommendation.

## Headline Verdict

Phase 2 retired the inference-layer routing protocol cleanly across all
four edited files. The three load-bearing cross-references named in the
spec are swept; the `.frameworks/README.md` intro clause is trimmed; the
broader scan for inference-layer vocabulary (`dispatch protocol`,
`four-case`, `routing protocol`) returns zero hits across `.frameworks/`
and `.claude/CLAUDE.md`. The two `routes.md` opening paragraphs are
byte-symmetric except for the declared two-entry substitution table.
All three implementation tasks were single-iteration successes with
zero deviations.

## Severity Counts

- Critical (C): 0
- High (H): 0
- Medium (M): 1 — `.claude/CLAUDE.md:7` repeats `.frameworks/README.md`
  twice in one sentence; verbose but explicitly allowed by scd-2-2's
  task-creation handoff as acceptable generator judgement. Not a
  blocker.
- Low (L): 0

## Validation Results Summary

| Check | Status |
|---|---|
| Type-check | N/A (markdown-only phase) |
| Lint | N/A (markdown-only phase) |
| Tests | N/A (markdown-only phase) |
| Build | N/A (markdown-only phase) |
| Behavioural re-test | DEFERRED to human-decision step (Appendix A in-deliverable evidence supports APPROVE-conditional) |
| Cross-reference audit | PASS (Appendix B — all eight enumerated greps pass; broader scan zero hits) |

## Appendix B Audit Results

All eight enumerated grep checks pass:

- `rg -ni 'routing protocol'` across the four edited files: zero hits
- `rg -n 'pointed here'` across `.frameworks/`: zero hits
- `rg -n 'Route files are lazily loaded'` across `.frameworks/`: exactly
  two hits (`.frameworks/praxis/routes.md:5`,
  `.frameworks/discovery/routes.md:5`)
- `rg -n '/praxis' .claude/CLAUDE.md`: one hit (line 7)
- `rg -n '/discovery' .claude/CLAUDE.md`: one hit (line 7)
- `rg -n '^## Framework Registry' .frameworks/README.md`: one hit (line 5)
- `rg -n '^## Framework and Context Convention' .frameworks/README.md`:
  one hit (line 21)
- `wc -l .claude/CLAUDE.md`: 20 lines (within 19–23 guardrail)

Broader scan: `rg -ni 'dispatch protocol|four-case|routing protocol'`
across `.frameworks/` and `.claude/CLAUDE.md`: zero hits.

Cross-source parity walk (scd-2-3): exactly one differing line per file
between `.frameworks/praxis/routes.md:3` and
`.frameworks/discovery/routes.md:3`; the two token positions that
differ both classify as expected substitutions per the declared
substitution table (`praxis ↔ discovery`,
`` `/praxis <route>` ↔ `/discovery <route>` ``). Zero parity violations.

## Lessons Verification

All three prescribed lessons applied effectively (prescribed,
self-reported, code-confirmed):

- **scd-2-1 — `refactors-replace`** (weight 4): deletion produced a
  clean replacement boundary; no deprecated markers, no transitional
  shim, no commented-out blocks, no "previously..." prose. Surviving
  prose describes what IS, not what WAS.
- **scd-2-2 — `refactors-replace`** (weight 4): the new pointer states
  what TO DO at invocation time; no transitional vocabulary; no skill
  file paths; no expansion into sub-sections.
- **scd-2-3 — `cross-source-schema-parity`** (weight 5): substitution
  table enumerated in the handoff; the two rewritten paragraphs reduce
  to identical text under the two-entry table; independent diff
  re-audit confirms zero parity violations.

No new lessons recommended.

## Template Catalogue Recommendations

None — Phase 2 did not surface catalogue-evolution candidates.

Two Low-priority prompt-tweak candidates were recorded in the report
(parallel-Bash `rg`-exit-1 directive and wildcard-handoff-path
resolution). Both fold into existing templates as one-line additions
without catalogue restructuring.

## Assumption Validation Log Audit

- A2 ("`routes.md` files survive with only the line-3 cross-reference
  rewrite") — transitioned from `Pending` to `Confirmed` at scd-2-3's
  documentation step with substantive Outcome prose. **Correct
  recording.**
- A4 ("No protocol dependencies beyond the three load-bearing
  cross-references") — remains at `Pending`. Its validation surface is
  the end-of-Phase-2 behavioural re-test (Appendix A), which is the
  human-decision step. **Correctly held at `Pending`** until the
  re-test runs.
- A1, A3, A5 — Phase 1 behavioural-test surface, remain at `Pending`
  pending fresh-session re-test. Out of scope for Phase 2 review.

## Process Observations Summary

Across nine process reflections, two friction patterns surfaced. Both
are previously-observed patterns from Phase 1 with new manifestations,
not new authoring failures:

- `rg` exit-code 1 collapses parallel Bash calls (scd-2-3 evaluator) —
  same root cause as Phase 1's `&&`-chaining pattern. Recommend a
  unified prompt directive: "absence-check `rg` calls run sequentially,
  not chained with `&&` and not in parallel Bash batches".
- Wildcard-handoff-path forces a Glob round-trip (scd-2-2 generator) —
  context-references.md citing `generator-result-*.md` rather than the
  concrete `generator-result-1.md` filename.

Effective patterns: sequential predecessor-handoff runtime reads,
draft-praxis-first-then-mechanically-substitute (scd-2-3), targeted
Edit with old_string as the full deleted section (scd-2-1), clean
two-step progress-session-write-then-index-update pattern across all
three documentation steps.

## Human-Decision Surface

The APPROVE verdict is conditional on the human running Phase 1's five
behavioural invocations from a fresh Claude Code session and recording
the outcomes:

1. `/praxis create-spec` — Phase 1 dialogue begins without inference
   interference
2. `/discovery discovery wp-component-editor` — discovery orchestrator
   runs against the subject
3. `/praxis` alone — praxis route catalogue presented + ask which route
4. `/discovery` alone — discovery route catalogue presented + ask which
   route
5. `/praxis fubar` — fail-fast with catalogue, no autocomplete

If any of rows 1–5 fails despite the structural in-deliverable evidence
documented in Appendix A, the verdict should be revisited and A4
transitioned from `Pending` to `Invalidated`. Such a failure would
likely indicate an A4 invalidation inside an individual
`routes/<route>/SKILL.md` file — which is Phase 3 scope (scd-3-2 and
scd-3-3 sweep those files) — rather than a Phase 2 regression in the
strict sense.

If all five pass, A4 should transition from `Pending` to `Confirmed`
and Phase 2 is closed; Phase 3 (stale slash-command sweep) is the next
pipeline step.
