decision_1: REQUEST_CHANGES
decision_1_scope: all numbered findings (H1, M1, L1, L2, L3, L4, L5, L6); no opt-outs. C1 decided separately: accepted as public (option 1), record-only
decision_2: Approve all (Suggested Actions 1 to 5)
decision_3: Approve all (Recommendations 1 to 6)
maker_replies: "lets just accept option 1" (C1); "code fix all" (Decision 1); "lessons and templates approve" (Decisions 2 and 3)
routing: review-fix
next_step: review-fix

# Human decision: psl-4-review (Phase 4), 2026-12-01

The orchestrator recorded this from the main-thread transcript. The report is `.context/praxis/specs/public-source-launch/reviews/phase-4-review.md` (`review-result-1.md`). Its recommendation was BLOCK (review-fix: 9 items, ~medium; C1 a human decision).

## C1, presented first and alone

The orchestrator presented C1 on its own, as the gate requires. The maker's account email address is public in 9 archived records in commit `b036539528e4ecc9933be7c71c31263fa5fa4be5` of `worldofth/section-editor-kit-source`. The orchestrator gave the three options: (1) accept it as public; (2) redact and publish a second snapshot, with `b0365395` staying in history; (3) redact, then delete and recreate the repo outside the runbooks. It recommended option 3 if the address's privacy mattered, and option 1 as the cheapest if it did not.

The maker's reply: "lets just accept option 1".

**Recorded: C1 is accepted as public. This is a record-only answer and creates no task.**

- No redaction and no second snapshot. The 9 lines stay as they are in the monorepo and in the published commit.
- The address is **not** added to `EXPORT_PRIVACY_VALUES`. Adding it would make every future export fail closed on the 9 accepted hits (exit 1). The report's sign-off 1 suggests adding it "whichever you choose", which contradicts option 1, so the maker's choice governs. Whether a future snapshot should guard the address in some other way (for example a value list that skips these 9 accepted paths) is for psl-6-5 to judge, as a documentation-step note.
- M1 (A5) is fixed under the accepted reading: A5 becomes `Refined`, with C1 named as the counterexample and the accepted exception (see Decision 1).

## Decision 1: Code findings

The maker's reply: "code fix all". REQUEST_CHANGES, with every numbered finding in scope and no opt-outs:

- **H1.** "A newly tracked path fails closed" holds only for paths outside every rule. Fix with option **(A)**, which the reviewer recommends:
  - correct the three statements (`operations/publish-source.md:316`, `scripts/export-source.manifest.yaml:21-22`, `.context/praxis/config/commands.json` `notes["export-source"]`) to say what the code does;
  - have `publish-source.md` Block D step 2 list the paths added since the last snapshot (`git diff --cached --name-only --diff-filter=A` to a file, then its count and the first 200 lines);
  - make the Pass require the maker to read them and stop on any path not meant to be public;
  - mirror the listing in Block B against the source working copy's `HEAD` tree when one exists.

  The maker did not choose between (A) and (B), so the reviewer's recommended option is recorded.
- **M1.** Flip A5 in `spec.md` to `Refined`, naming the counterexample: the value list was built from an inventory "not found" that was wrong, and the account address was published in 9 archived records and accepted as public by the maker on 2026-12-01. Keep the two existing limits: only listed values are scanned, and text in pixels is unread.
- **L1 to L6,** as written in the report:
  - L1: `publish-source.md:155` "No branch of this block has run yet".
  - L2: three edits to `accounts.md` (the `:8` "four-repo map" and the J2 omission, J2's "expected result today", and a retry-after-a-minute line for a fresh 404).
  - L3: the stale `site_env.key_source` and its comment.
  - L4: `session-031.md:28`, "staged with the handoffs".
  - L5: the `SRC_PRIVACY` label in `release-pipeline.md`.
  - L6: the stale peer-dependency example in `generator/general.md:308-319` and `composition-diagram.md:862`.

  L5's render of `release-pipeline.md` is main-thread or maker work, never a dispatched step. The orchestrator's own `npx --yes @mermaid-js/mermaid-cli` render was refused by the auto-mode classifier on 2026-12-01, so the render is owed to the maker.

## Phase 4 sign-off points

C1 was answered as above. The maker's "code fix all" reply raised no objection to the others, so each is recorded as the reviewer's read under the accepted C1, following the psl-3-review precedent:

1. **C1.** Accepted as public (above).
2. **A5's wording.** `Refined` with the counterexample (M1). No manual screenshot review was requested. Record-only beyond M1.
3. **The dangling-link volume.** 37 targets, 2,031 references today and 1,989 at the snapshot. Accepted as explained by the README ("about 2,000"). Record-only.
4. **The Docker proof's env-file limit.** Accepted. The proof copied the two env files, and README `:76`, `:93`, `:106` and `:125` stay as the psl-4-3 gate's three open notes. Record-only; no from-scratch proof.
5. **Readiness for Phase 5.** No hold and no fractional phase 4.5, because C1 is accepted (the report: "If the human accepts C1 as public (option 1), Phase 5 can start once review-fix lands H1, M1 and the Lows"). psl-5-1 starts after review-fix.

## Decision 2: Lessons

The maker's reply: "lessons and templates approve". Approve all:

1. Sharpen `secret-value-checks-run-in-process` (weight 3 to 4), with two facets: (a) containers; (b) the value list is a completeness contract built from an enumeration, never from an inventory's "not found". Cross-reference `enumerate-then-reconcile-for-completeness-contracts`.
2. Sharpen `rehearse-by-identity-independent-values` (weight 3 to 4) with the self-including-snapshot facet: pin `e_head`, no commit before execute, and explain later differences by commit.
3. New lesson `new-path-fail-closed-needs-a-baseline` (architecture, weight 2).
4. No new lesson for the maker-run Docker proof with untracked env files (re-weigh after a second instance). Recorded as the report states it.
5. No new lesson for the inserted-sibling pattern. Recorded as the report states it.

## Decision 3: Template catalogue

The maker's reply: "lessons and templates approve". Approve all:

1. (high) `evaluator/prompt.md` Secret checks: webmail and known-address shape sweeps, the value list as a completeness contract, and archive inflation scope.
2. (medium) `generator/node-build-script.md`: a new `## Export / Snapshot Extraction Shape`, including H1's baseline-diff rule.
3. (medium) `base/irreversible-operation-pipeline.yaml` rule (a): the self-including-snapshot case.
4. (medium) `create-next-tasks/SKILL.md` Step R1 item 7: fact rows for clean-clone exit-0 claims and for inventory "not found" claims that narrow a gate's input.
5. (medium) `documentation/standard.md` Step 3d: the register source is `last_session`, a bounded sweep, a withdrawn-deviation sentence, and the Read split.
6. (low) `shared/shell-hazards.md`: hazard 14 (background scripts, literal-path cleanup, `NO_COLOR=1`).

## Routing

Review-fix applies every Decision 1 item (H1 option A, M1, L1 to L6), plus the Decision 2 and 3 Approve entries inline. Documentation then records the C1 acceptance and the sign-off answers, and closes Phase 4. The `release-pipeline.md` render stays owed to the maker.
