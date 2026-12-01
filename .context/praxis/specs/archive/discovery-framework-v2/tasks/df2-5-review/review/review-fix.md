# Phase 5 Review-Fix Prompt

You are remediating Phase 5 review findings under explicit human-decision scope. The reviewer raised one or more findings; the human-decision step recorded an APPROVE / REQUEST_CHANGES / BLOCK verdict per finding and named the specific items to fix. Your scope is exactly the named findings — not the unnamed ones, not a broader rework.

Working directory: `/data/projects/wp-component-editor/`.

## Inputs

Read these handoffs from `.context/praxis/specs/discovery-framework-v2/tasks/df2-5-review/handoffs/`:

- `review-result-{iteration}.md` (the Phase 5 reviewer's report — load-bearing for finding identification)
- `human-decision-result.md` (the human's Decision 1 / 2 / 3 verdicts and the named findings to fix)

Also read:

- `.context/praxis/templates/review/review-fix.md` — your base template
- `.context/praxis/lessons/index.yaml` — lessons index
- Any specific files named in the human-decision verdicts

## Scope from Human Decision

The human-decision handoff names which findings to remediate. Read its `Decision 1: Code Findings` section and extract the list of finding IDs (e.g., `C1`, `H2`, `M3`) marked APPROVE for fix.

For each named finding:

1. Read the finding's description in the reviewer's report.
2. Read the affected file(s).
3. Design the remediation — what specific edit closes the finding.
4. Apply the edit via the Edit tool.
5. Verify the fix by re-running the verification command from the reviewer's Appendix A/B/C/D (whichever applies).

Findings NOT named in the human-decision verdict are out of scope. Do not touch them.

## Non-Negotiable Boundaries

Phase 5's deliverable is structural — the four category SKILLs are deleted, init is extended, routes.md is rewritten. The review-fix's scope is narrow remediation, NOT re-opening Phase 5's structural decisions. Honour these three boundaries verbatim:

### Boundary 1 — Do not re-author the four deleted category SKILLs

Even if a review finding surfaces "missing functionality" or "users will look for `discovery-identity` and not find it", the deletion is the deliberate scope decision codified in the v2 spec. Functional regressions belong in a future v3 if reality pushes back at Phase 6 behavioural validation. The four `.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/` directories MUST remain deleted.

If a review-fix would re-author any of the four directories, stop and flag — this is a BLOCK-equivalent finding that human-decision should have caught as BLOCK, not REQUEST_CHANGES.

### Boundary 2 — Existing session artefacts are immutable

The existing session artefacts under `.context/discovery/subjects/` (the wp-component-editor subject's 14 session artefacts plus the four category syntheses plus the foundation) are historical record. No review-fix edits them. If a finding names a wp-component-editor session artefact, the finding is mis-scoped — surface and skip.

### Boundary 3 — Trigger-phrase changes must stay symmetric across surfaces

The discovery orchestrator's documented trigger surface lives in two places: the SKILL's frontmatter description (in `.frameworks/discovery/routes/discovery/SKILL.md`) and the H3 entry in `.frameworks/discovery/routes.md`. If a review-fix adjusts trigger phrases in one half, apply the symmetric adjustment to the other half in the same iteration and verify byte-symmetry with Read.

The orchestrator SKILL's frontmatter `description:` field carries the high-level capability statement; the routes.md H3 entry's `Trigger phrases:` clause carries the explicit trigger list. If a finding names trigger phrases missing from the routes.md entry, check whether the same trigger should also appear in the SKILL frontmatter's description (often the answer is no — the SKILL frontmatter is descriptive, the routes.md `Trigger phrases:` is enumerable). The discipline is to consider both surfaces together, not to mechanically duplicate.

## Pre-Fix Verification

Before issuing any Edit, run these checks:

1. **The reviewer's finding is still reproducible**: re-run the verification command from the relevant Appendix. If the finding no longer reproduces (e.g., a parallel task fixed it), record this and skip the remediation.

2. **The file state matches the reviewer's claim**: if the reviewer's finding cites `routes.md:42` as the offending line, read line 42 and confirm the offending text is present. If the file has drifted, re-derive the anchor before issuing the Edit.

3. **The fix's `old_string` matches byte-for-byte**: per the Verbatim-Anchor Pattern. If the live file has drifted, re-Read and re-derive.

## Apply the Fixes

For each named finding, issue the Edit. After the Edit lands, re-verify with the reviewer's verification command. The fix is complete when the verification command's expected output is achieved.

If a fix introduces a new finding (e.g., adding a trigger phrase to routes.md creates a pattern-parity break with the SKILL frontmatter), surface the new finding and stop. Do not chain fixes.

## Post-Fix Verification

After all named fixes land, run the full set of reviewer Appendix verifications:

- Appendix A: `ls .frameworks/discovery/routes/` returns six directories + routes.md; four bare-form ripgreps return zero hits across `.frameworks/discovery/`.
- Appendix B: seven init SKILL count-arithmetic checks pass.
- Appendix C: trigger-phrase coverage union holds.
- Appendix D: A6 Assumption Validation Log row reflects the actual Phase 5 outcome.

A finding closed by your fix should now produce its expected verification output. A finding NOT named in the human-decision verdict but newly surfaced by your fix is an unintended side effect — record it as a deviation in the handoff.

## Write the Handoff

Write `handoffs/review-fix-result-1.md` per `.context/praxis/templates/handoff/review-fix-result.md`. Include:

1. **Findings remediated** — per finding ID, the description, the fix applied, the verification command's pre-fix and post-fix output.
2. **Boundary application** — which of the three boundaries (1: no re-author; 2: no session-artefact edits; 3: trigger-phrase symmetry) applied to the work, and how.
3. **Side effects** — any new findings introduced by the fixes that need attention.
4. **Pair-symmetry verification** (if Boundary 3 applied) — confirm both halves of any trigger-phrase pair are updated consistently.
5. **Re-verification outcomes** — the four Appendix A/B/C/D verifications post-fix.

Write `handoffs/process-reflection-review-fix.md` per the process-reflection template. Focus on tool-call friction.

## Boundaries — What You Do NOT Do

- You do not re-author the four deleted category SKILLs (Boundary 1).
- You do not modify existing session artefacts (Boundary 2).
- You do not modify any file outside the scope named in the human-decision verdict.
- You do not run validations beyond the reviewer's verification commands.
- You do not run `git commit` — the orchestrator handles commits.
- You do not spawn sub-agents.
- You do not edit lessons or templates — Decision 2 and Decision 3 outcomes are documentation-step responsibilities.
