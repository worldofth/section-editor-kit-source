# Task Creation Result — pds-1-review

## Task overview

pds-1-review is the single-phase review closing Phase 1 (Compliance cleanup). It reviews four tasks: the Plugin Check install and baseline (pds-1-1), the free-build upsell gate (pds-1-2), the self-hosted fonts (pds-1-3) and the PHP compliance sweep (pds-1-4). It checks them against the Phase-1 slice of the spec's acceptance criteria: no upsell in the free build, no remote-CDN font load, and no production `error_log`. On pass it advances the spec to Phase 2.

## Template catalogue patterns referenced

The standard review pipeline. `review/prompt.md` adapts `templates/review/phase-review.md` as a spine-preserving overlay, mirroring the marketing-site ms-*-review prompts. It defers the three-section spine and output scaffold to the base template, and adds Phase-1 focus areas plus one appendix after Section 3: Plugin Check Before/After Reconciliation, with MET/UNMET verdicts under the AC Domain Rule. `review/human-decision.md` keeps the three-gate structure and adds three sign-off points (AVL, prefixing severity, map-residue enforcement point). `review/review-fix.md` keeps the scope-honouring clause and adds replace-not-workaround notes per finding class. `documentation/prompt.md` uses `documentation/review.md`.

## Validations rationale

Empty (`[]`), per the review-task convention. The reviewer independently runs the full gate set, rebuilds both bundles, re-runs Plugin Check and two browser rows as review activities. These are not task validations.

## Prompt design choices

The focus areas target what a passing evaluator could still miss. The reviewer widens the Pro-mention sweep beyond pds-1-2's four tokens to any user-facing teaser string in the free compiled JS (guideline #5 is about the UI, not a token list). It re-proves font loading in a real browser rather than trusting the handoff. It samples pds-1-4's edits for correctness, opening the cited downstream sanitiser behind each annotation, rather than only checking completeness. It confirms the new ABSPATH guards cannot break any class load that happens before `ABSPATH` is defined. The three task-creation corrections (the `make composer` flag forwarding, `rg -L`, and the maps-excluded gate) are named so the reviewer judges them as decided scope rather than reporting them as gaps. The human-decision script pre-lists likely lesson and template candidates, including the php-evaluator baseline-pass exception that every Phase 1 evaluator prompt had to override.

## Concerns and risks

No assumption's validating phase is Phase 1, so the AVL checkpoint is a "nothing flipped early" check; the A6 dev-tree evidence is only noted for pds-5-2. The prefixing question may have no clean answer until the wp.org human review, so it is framed as a human sign-off with options, not a finding. If pds-1-4 landed partially (a large baseline), REQUEST_CHANGES routed through review-fix's Task Creation Path is the expected outcome, not a failure of the review.

### Phase-level catalogue note

Two patterns recurred across this phase's authoring and are flagged for the phase review to consider. First, every evaluator prompt that adapts `evaluator/php-evaluator.md` had to override its baseline-pass exception, which contradicts `test-failures-never-out-of-scope` and the general evaluator's own "No baseline-pass exception" rule. Fixing the template would remove the per-task override. Second, a "tool baseline, then sweep" pairing (a frozen external-tool inventory with a closed disposition set, consumed row by row by a later task) may be worth naming if pds-1-1 → pds-1-4 executes cleanly; Phase 5 repeats the shape.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

Appendix A now classifies every `example.com`/`localhost` hit in the free compiled output. Only a followable link violates "no example.com link"; input placeholders and URL-parse bases do not, which avoids a false UNMET on legitimate strings. A new focus area checks pds-1-2's two pds-3-2 inventories and their coordination notes, and baseline integrity now covers `escalate:human` rows and pds-1-2/1-3's baseline tables. The map-residue sign-off is reframed as already approved, raised only if the evidence changed. human-decision gains an escalated-findings sign-off with three options. The stale "compensates for drift" sentence was removed from review-fix, since the base template now handles a pre-scoped human-decision handoff itself. Lesson lists and pds-1-4's dependencies in the task list were synced.

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

Second re-review fixes: the pds-1-4 label now reflects the standard-session fallback; the reviewer's sign-off list gains an escalated-findings item that matches human-decision; the documentation step records every sign-off answer (AVL, prefixing, escalations, map residue); and the teaser sweep uses whole-word matching (`rg -i -w`), since a substring search returned about 5,700 irrelevant hits.
