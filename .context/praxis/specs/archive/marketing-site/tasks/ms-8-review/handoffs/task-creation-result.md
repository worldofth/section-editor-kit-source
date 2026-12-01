# Task Creation Result — ms-8-review

## Task overview

ms-8-review is the single-phase review closing Phase 8 (repo extraction), the last implementation phase of the `marketing-site` spec. It reviews two tasks. ms-8-1 internalized docs-site's monorepo token and field-reference schema reads. ms-8-2 prepared, rehearsed, executed and verified the extraction of both sites into nested git repos. The review checks them against the acceptance criteria "each site builds standalone with no reference outside its own tree" and "both are self-contained nested repos, gitignored by the monorepo, each building in isolation". On pass it hands the spec to the full-spec review (`ms-review-full`).

## Template catalogue patterns referenced

The composition is the standard review pipeline, mirroring ms-1-review through ms-7-review. `review/prompt.md` adapts `templates/review/phase-review.md` as a spine-preserving overlay. It defers the three-section spine and the output-format scaffold to the base template, and adds Phase-8 focus areas plus a single appendix (Self-Containment & Extraction Audit), placed after Section 3 and before the Recommendation. `review/human-decision.md` keeps the three-gate structure and adds four Phase-8 sign-off points: A4's terminal state, tooling visibility, the deferral of the live-deploy repoint, and the optional topology diagram. `review/review-fix.md` keeps the scope-honouring clause and adds a three-repo commit model. `documentation/prompt.md` uses `documentation/review.md`.

## Validations rationale

Empty (`[]`), per the review-task convention. The reviewer independently re-runs the acceptance proof as a review activity: fresh clones of both nested repos, the in-place site gates, copy-fidelity diffs, and the comparison between the pre-untrack tree and each initial commit. These are not task validations.

## Prompt design choices

The prompt is built for the post-extraction reality: the code under review now lives in two nested repos. The reviewer is given the exact places to look (ms-8-1's monorepo commit, each nested initial commit, ms-8-2's untrack commit), told to use read-only `git -C`, and told to use `mktemp` clones for gate runs. The checks are chosen for what a handoff table can hide:

- an unguarded out-of-tree read. marketing-site's guarded `REPO_ROOT` in `build-kit-zip.mjs` is named as the expected exception so it is not misreported;
- a hand-edited copy;
- a rewritten fragment set;
- a file silently lost between the monorepo's last tracked tree and an initial commit;
- a committed secret or build output;
- an in-place build that dirties a nested repo.

A tooling-visibility check is included because gitignoring nested repos changes what ripgrep and editor search see from the monorepo root. That affects every future praxis agent, so it goes to the lesson or catalogue sections instead of being treated as a code defect. The A4 terminal state is a human sign-off rather than a reviewer or documentation decision, because it settles an accepted risk (silent copy drift) rather than a verified fact.

## Concerns and risks

The main risk is the multi-repo commit model in review-fix. If a fix lands inside a site, the orchestrator must commit it in that nested repo. A habitual monorepo `git add` would either fail (the paths are ignored) or, with `-f`, silently re-track the site. Three prompts state this, and review-fix must return a per-repo changed-files list. A second consideration is that the fresh-clone gates need registry access; the `cp -a node_modules` fallback is documented. Finally, this review runs after an irreversible step. A BLOCK here cannot undo the extraction; it leads to human-owned repair in the nested repos, which the human-decision script makes explicit.
