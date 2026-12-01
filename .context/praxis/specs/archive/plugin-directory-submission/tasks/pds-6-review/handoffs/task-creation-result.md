# Task Creation Result — pds-6-review

## Task overview

pds-6-review is the single-phase review of Phase 6 (Submission & SVN runbook). It judges whether the plugin now points at live production sites, whether what was released to wp.org's SVN repository is the build the gates passed, whether the runbook matches what actually happened (it is the document every later release follows), whether reviewer-requested changes landed as proper fixes, and whether the inbound `[ms-6-2]` swap closed in both registers. Its recommendation decides whether the spec moves to the full-spec review.

## Template catalogue patterns referenced

`review/prompt.md` is a spine-preserving overlay on `review/phase-review.md`, the same shape pds-3-review, pds-4-review and pds-5-review used. It defers the spine, the pre-spine headers, the Context Loading Procedure, the AC Domain Rule and the Recommendation to the base template. It adds Phase-6 focus areas and one appendix after Section 3, Submission and Release Acceptance Closure. `review/human-decision.md` keeps the three gates, asks inline, and carries the routing rule for file-changing sign-off answers. `review/review-fix.md` adds replace-not-workaround notes per finding class. It never runs `svn`, and it says that a post-listing code fix reaches users only through the maker's next release. Documentation uses `documentation/review.md`.

## Validations rationale

The array is `[]`, the review convention. The review runs its own gate set (the PHP and TypeScript gates, `check-pot`, `release:free`, the Plugin Check harness, `check:wporg-assets`, marketing-site's build and test, and Playwright if a sibling changed runtime code) and records each in `## Validation Results`.

## Prompt design choices

The load-bearing check is "what was released". The reviewer exports `tags/1.2.0` and `trunk` (or falls back to the public HTTPS listing when `svn` is absent) and diffs them against a fresh build, so the phase cannot pass on the maker's word alone. The runbook is checked against pds-6-3's own records, because a runbook error the maker worked around is otherwise silently repeated at the next release. Two earlier-phase items are re-checked now that the plugin is public. One is the docs site's `sek` CLI mention, fixed at pds-4-review, which becomes a regression check. The other is the Bedrock notice in screenshots 2 and 4, which the maker accepted at pds-4-3, which becomes a re-confirmation sign-off. The spec's "Full-spec review before submission" trigger is recorded as overridden by the maker's pds-5-review sign-off, not reported as unmet. Coordination notes are listed from the live ledger at authoring time (18, in `session-032.md:107-124`) and phrased record-as-found, per the Step 3r rule.

## Concerns and risks

Phase 6 runs over weeks, and the number of sibling tasks is unknown at authoring time, so the prompt points the reviewer at `tasks/index.yaml` and the submission-results rather than naming outcomes. If `svn` is not installed when the review runs, the HTTPS fallback compares fewer files; the prompt makes the reviewer say which method was used. A code fix the review requests after the listing does not reach users until the maker releases it, and review-fix says so rather than implying it has shipped.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

The fixes in this pass:

- Blocks are cited by fixed letter and name, and the review confirms the fixed headings are intact (H1).
- The listing URL, slug and submitted sha256 come from pds-6-3's machine-readable lines (M3).
- The plugins API call uses `curl -g` (M4).
- The two earlier-phase items are reframed (M8). The docs CLI mention is now a regression check, because pds-4-review already fixed it. The screenshots item is a re-confirmation, because the maker accepted the Bedrock notice at pds-4-3. The CLI sign-off point is removed from all four prompts.
- The Section 2/3 considerations now sit above the appendix (L14).
- A fresh ZIP's sha256 is compared with the submitted one (L15).
- The readiness sign-off carries the recorded `pds-review-full` dependency gap: no `pds-2.5-review`, no `pds-6-3*` sibling (L17).
- `[pds-6-3]` narrow-exception commits are named as in-pipeline, so the out-of-pipeline sweep does not flag them.

## Second and third post-review revisions (create-next-tasks re-reviews, REQUEST_CHANGES: fix all)

The second pass carried pds-6-2's new runbook shape into the review's and review-fix's runbook checks: the commit sub-blocks H2 and I2, and SVN parts that `cd <SVN_WC>`. The third pass added three runbook checks: absolute monorepo paths in SVN parts, the narrow "Block E only" pattern, and the `rc` gate-logging shape (P-M1, P-M2, P-L1). It also listed pds-6-1's escalation design as decided scope: the rule (e) resume override, and its `[pds-6-1]` escalation-record commits, which are in-pipeline (P-L2). This section is the record the reviewer found missing (P-L3).

## Fourth post-review revision

The review's runbook checks now name everything the earlier records claimed (Q-L2): the placeholder-substituted `bash -n` (Q-M1), no directory change after a block's opening `cd` except inside a subshell, the `rc` gate shape, and the Block-E-only pattern.

## Fifth post-review revision

review-fix's runbook contract now includes the rule against a mid-block `cd` outside a subshell, matching the review's own check (R-L2).

## Eighth post-review revision

The diagram check expects only the first-release stages (Blocks H and H2) to be solid, with the later-release stages left dashed (U-L1).

## Tenth post-review revision

The review's readme-link check now accepts the corrected path that a pds-6-1 maker decision named, matching pds-6-1's own evaluator (W-L1).
