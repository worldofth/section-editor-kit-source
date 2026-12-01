# Process Reflection — Review e2e-2-review

## Tool Friction

- **Bash output combining `ls` of two directories**: An early exploratory call combined `ls .../e2e-2-1/handoffs/` and `ls .../reviews/` outputs. The combined listing made `phase-1-review.md` look like it was inside the `e2e-2-1/handoffs/` directory, which I almost flagged as a misplaced file. Re-running the two `ls` calls separately resolved the false positive immediately. Lesson: when listing two directories whose contents look related, separate them with a clear delimiter or run them in two distinct calls.
- **Read-tool 1-indexed line numbers vs `rg -n` 1-indexed line numbers**: No friction; both consistent. Worth flagging because past reflections have caught off-by-one issues here.
- **No Read failures, no Edit retries, no permission denials.** All Bash invocations (npm run type-check / lint / test / build, Read of node_modules build types, rg -F structural greps) ran clean on first attempt.

## What Went Smoothly

- **Validation re-run was straightforward.** The user's instruction to independently re-run all four gates was clear and the commands from `commands.json` worked first try. Type-check, lint, test, and build all returned exit 0 with no orchestration friction.
- **Cross-source schema parity verification was mechanical.** Three `rg -F` calls with literal strings produced expected counts immediately. The discipline pays off at review time — once the canonical sources are pinned, the verification grep is a one-liner.
- **The new lesson was clearly load-bearing for this review.** Reading `test-failures-never-out-of-scope.md` BEFORE drafting the report meant the H1 finding's framing was clear from the start: not "the evaluator made a mistake" but "the convention the evaluator was following has been superseded; the failure is structural."
- **All handoff files were where the prompt said they would be.** No path searching needed. The handoff index conventions are self-explaining.

## What Could Be Improved

- **The conflict between TR1 (Baseline-Failure Triage in evaluator template) and the new lesson (`test-failures-never-out-of-scope`) was not pre-flagged in the user's framing.** I worked it out from context, but a prompt-level note saying "TR1 is now in conflict with the new lesson; surface this as a Section 3 finding" would have saved one round of re-reading the templates to confirm the conflict is real and complete. Worth feeding into future review prompts as a "known structural conflicts to surface" subsection.
- **The reviews directory output path collision wasn't pre-cleared.** The prompt instructed me to save to `reviews/phase-2-review.md` AND the user instructed me to write the handoff to `tasks/e2e-2-review/handoffs/review-result.md`. I wrote to both via copy. Working but worth noting that the conventions point at different locations.

## Iteration Cost Reflection

This was a single-pass review (no re-review). The validation re-run took ~2 minutes total wall-clock; the rest was reading and analysis. The new lesson's discipline made the analysis cleaner — once "all gates must be green" is the binding rule, the H1 finding writes itself; there's no judgment call about whether to surface it.

## Tooling Suggestions

- **For future reviews where TR1 is in flux**: add a single-line "TR1 reconciliation status" check to the review prompt — "Is TR1 still the standing template guidance? If not, name the lesson that supersedes it." This collapses one round of inference.
- **For the reviewer's recurring need to verify storageState contents**: a small one-liner pattern in the review template would help — `rg -F '"<expected-domain>"' playwright/.auth/<env>.json | head -3` plus the inverted check `rg -F '"<unexpected-domain>"' playwright/.auth/<env>.json` as a counter-grep to detect wiring inversion. Worth adding to the review-template's Phase-2-specific section if this pattern recurs.
