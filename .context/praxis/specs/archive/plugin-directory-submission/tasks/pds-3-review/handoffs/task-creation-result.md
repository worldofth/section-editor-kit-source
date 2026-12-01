# Task Creation Result — pds-3-review

## Task overview

pds-3-review is the single-phase review closing Phase 3 (Release pipeline). It reviews two tasks: pds-3-1's `package:free`, which builds the deterministic SVN-ready tree and ZIP, and pds-3-2's `check:package`, a release gate with eight named rules and a mutation-tested Vitest file. It checks them against spec Acceptance Criterion 4 and the packaging Success Criterion. On pass it advances the spec to Phase 4. Phase 5 (pds-5-1) depends on this review, because its Plugin Check harness runs against the artifact this phase produces.

## Template catalogue patterns referenced

This uses the standard review pipeline, with `review/prompt.md` adapted from `templates/review/phase-review.md` as a spine-preserving overlay, mirroring pds-1-review and pds-2-review. The three-section spine and output scaffold are deferred to the base template. Phase-3 focus areas sit on top, plus one appendix after Section 3 (Distribution Acceptance Closure under the AC Domain Rule) in the canonical appendix position. `review/human-decision.md` keeps the three gates and adds four sign-off points. `review/review-fix.md` keeps the scope-honouring clause and adds replace-not-workaround notes per finding class. `documentation/prompt.md` uses `documentation/review.md`.

## Validations rationale

Empty (`[]`), per the review-task convention. As review activities, the reviewer independently re-runs `package:free` twice, `check:package` with and without the bypass flag, the full TypeScript, Vitest and PHPUnit gates, an unzip-and-assert of the artifact, and its own mutation set.

## Prompt design choices

The phase carried four maker decisions taken at task creation, each correcting the plan after a live-tree probe. The review prompt lists them as decided scope, so the reviewer judges their implementation rather than re-litigating them. The focus areas target what a passing evaluator could still miss:

- determinism checked by an independent re-run;
- a keep/strip set rebuilt by the reviewer rather than read from the handoff;
- rules exercised with mutations chosen to differ from both the test file and the evaluator;
- allowlist entries judged one by one against the reconciled dry-run inventory;
- side effects on committed trees.

Plugin Check against the artifact is explicitly out of scope, so that the review does not duplicate or pre-empt Phase 5. The appendix states the "runnable" split for the same reason: shape, syntax and classmap are certified here, and activation is certified in Phase 5. The sign-off points surface the decisions only the maker can take: which Pro-mentioning lines may ship, the placeholder bypass until the domains exist, whether the gate becomes mandatory in a release command, and whether a snapshot denylist is enough. Coordination notes were listed from the register at authoring time (12 open in `session-015.md`), with Phase-3 outcomes phrased as record-as-found. The documentation step is raised to sonnet under the register-work rule.

## Concerns and risks

The review needs the free Docker stack for `package:free`, and runs the full PHPUnit suite for regression coverage although no PHP changed. That is proportionate, because packaging reads every plugin file and `build:free` rebuilds the bundle. If Phase 3's documentation steps emitted notes this prompt does not name, the record-as-found phrasing covers them. Sign-off point 3 (release wiring) may create a small review-fix in `package-free.mjs`. The review-fix notes keep it to one guarded path.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

The review prompt now:

- defines Pass S by pointing to `pcp-baseline.md` § 2;
- requires `rg -uu` with positive controls for every artifact sweep (H1);
- scopes the strip-list check to its two scopes (H3) and adds the fail-closed check;
- names the co-firing pairs (H2) and uses the corrected mapping-comment freshness case (M4);
- corrects the Tier A count to 64 (M7);
- tests hidden files, not dot-directories (M8);
- adds a one-line un-minified-source observation for A7;
- forbids parallel check runs.

The release-wiring sign-off point, `human-decision.md` and `review-fix.md` now state the D1 consequence: wiring the check into `package:free` before pds-6-1 makes it exit non-zero unless it passes `--allow-placeholder-urls`, with a note to drop the flag (M9). The likely lesson and catalogue candidates moved from `human-decision.md` into a "Section 2 and Section 3 considerations" block in the review prompt. The human-decision script now presents only what the report contains (M10). The candidates gained the ripgrep/gitignore observation and the co-firing-pairs element.

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The detector self-sweep in the review prompt uses the same seven tokens as pds-3-2. In `human-decision.md`, choosing a sign-off option marked "review-fix item" now makes Decision 1 REQUEST_CHANGES for that item, so it is routed to review-fix. The documentation step records each Phase-3 note's state across every copy, flips stale `(open)` copies of closed notes, and re-carries notes that legitimately stayed open.

## Third post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The human-decision routing rule now covers every sign-off answer that changes code, the allowlist (removing or rewording an entry), the release wiring, or creates a task. Each such answer makes Decision 1 REQUEST_CHANGES for that item, and the options are labelled to match. Answers that need no change, or only a coordination note, stay under APPROVE.
