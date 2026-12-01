# Review result 1: psl-3-review (Phase 3: Channel builds, updater, free 1.0.1)

**Report:** `.context/praxis/specs/public-source-launch/reviews/phase-3-review.md`. This is the first review: no `phase-3-review.md` existed before.

**Recommendation: REQUEST_CHANGES (review-fix: 11 items, ~small-medium).** There are 0 Critical, 2 High, 2 Medium and 7 Low findings.

The release is right:

- Today's `npm run release:free` rebuilds the published 1.0.1 assets byte for byte: github ZIP `5c5346f7…a61842`, `update.json` `5628f9bf…09f950`, wporg ZIP `5d432c84…62644c`. No shipped input changed since `f3e071fb`.
- The served assets, the mirror clone (2 noreply commits, tree `9f24ec4c…`, `diff` exit 0) and a fresh sandbox install all agree with the record. The sandbox read `no_update 1.0.1`, and `plugins_api` answered.
- A4 and A7 are terminal and supported.

The REQUEST_CHANGES comes from two gates that are red at HEAD, which no Phase 3 task ran after the change that broke them.

## Gates re-run (sequential, exit read off each command)

| Gate | Result |
|---|---|
| Docker preflight (both sites up and accessible) | exit 0 |
| type-check, type-check:pro, lint | exit 0 |
| Vitest free | **exit 1**: 3446/3447. `check-prefix-sweep.test.ts` fails on `allowlist.yaml:111` → `release-free.md:164` (H1). |
| Vitest Pro | 17 files, 163 tests |
| `make test` | free 939 / 8400 / 1 skip; premium 342 / 1736 |
| `make check-pot` | both up to date |
| `release:free` | both channels OK. The three shas equal `execute-result-1.md`. `update.json` is deterministic (two builds, one sha). |
| `release:pro` | OK, `c733f828…`. P0 `c80e25ba…` moved only through psl-3-5's Pro header and psl-3-4a's `src` change (O5). |
| `plugin-check.sh` (real, twice) | exit 0, A 0/0, A_repo 0/0, V 477/14, K 3/0. Planted `Update URI` control: exit 1, `plugin_updater_detected` in A, A_repo, V, V_repo. |
| `check:prefix` | **exit 1**: 4 hits in `readme.txt:121,133` (H2). `--include-docs` reads 79/18 (recorded 73/16). |
| check:free-source, docs build and test | exit 0 |

**Probes.** The 18 gate-scope probes all matched their pre-written expectations: stray vendor dir, loader `require`, missing `requiredPaths`, untracked `includes/` PHP (via the CLI too), plus each stated unread class and the accepted gap. Yoast: `WPComponentEditor` registered on a plain load with two render requests; Yoast restored to inactive.

## Findings

- **H1.** HEAD's Vitest run is red.
  - Cause: `c2cec3c5` (psl-3-6 documentation step) added two lines to `release-free.md` Block D, which moved `SEK_TIER_A_EOF` from `:164` to `:166`. The step ran no tests.
  - Fix: set the pointer to `:166`.
- **H2.** `check:prefix` is red, so AC3 is UNMET at HEAD.
  - Cause: psl-3-5's 1.0.1 changelog and Upgrade Notice name `sek()` and `sek_render_sections()` on purpose (D7). No task listed `check-prefix`.
  - Fix: add a context-anchored allowlist rule. Never edit the shipped readme.
- **M1.** The package-URL validation can be bypassed after the tag.
  - Detail: a URL with dot-segments after the tag passes both `GitHubUpdater::validate()` and the JS port. WordPress Requests' `Iri::remove_dot_segments` then fetches outside `/worldofth/section-editor-kit/releases/download/`. Low threat (the maker's own immutable asset), but the defence has a hole.
  - Fix: require the exact path in PHP, JS and `cases.json`. It ships in the next release, and psl-4-2's `dist/` gate is unaffected.
- **M2.** Decide the allowlist anchor scheme.
  - Detail: line-number `example:` anchors broke four times this phase (three budget-counted deviations plus H1).
  - Fix: adopt content anchors. Opt-out: keep line numbers and rely on Section 3 Rec 3.
- **L1.** Stale "until psl-3-4" comments at `check-package.mjs:191`, `:1297-1298` and `package-free.mjs:48-49`.
- **L2.** A test title says "64 Tier A names" while asserting 95; `release-free.md:210` still quotes 64.
- **L3.** Seven `operations/` lines point at the missing `specs/go-live/`.
- **L4.** `release-pipeline.md:250` key point names `build/section-editor-kit/`.
- **L5.** Block M has no "confirm Block L first" line.
- **L6.** `release-pipeline.md` and `go-live-topology.md` have never been rendered. The main thread runs mermaid-cli.
- **L7.** Duplicate Yoast banner at `src/integrations/yoast/index.ts:219`. Confirm the chunk bytes are unchanged after removing it.

**Observations.** O1 to O8 are recorded in the report, including:

- the deviation trigger fired: 4 tasks, `meta` reconciles at 12 counted and 7 sanctioned, no re-plan needed;
- the version gate held;
- A3's watch points held.

## Register work done by this review

- I flipped three newest copies in `session-023.md` to `(closed: phase-3-review)`, with the bodies verbatim and a closure clause appended:
  - `[psl-3-4 → psl-3-review]` cases.json baseline;
  - `[psl-3-6 → psl-3-review]` Tier A 89 UI keys;
  - `[psl-3-6 → psl-3-review]` `unrun_blocks` D, F, N.
- Notes routed to findings, which review-fix flips: allowlist anchor (M2), two render notes (L6), stale go-live paths (L3), stale comments (L1), Block M (L5), the Yoast banner (L7; the handle half is a sign-off point).
- Notes routed to Section 3, which the documentation step closes at sign-off: evaluator/prompt.md:102 (Rec 1), product-docs-content.md:33 (Rec 2), `/tmp` scratch (Rec 5), verify-template Lows (Rec 7).
- Re-carried: the psl-4-1, psl-4-2 and psl-5-1 notes. The psl-6-4 (follow-up.md) tokens are confirmed and not re-carried. No note to a Phase 3 implementation task is open.

## Sign-off points (for the human-decision gate)

1. **A4's wording:** keep it. follow-up.md watches `update.json` fetch failures, with a reopen trigger.
2. **`Tested up to`:** the latest offer is still 7.1.5. Confirm the hand-off; a 1.0.2 is optional and task-creating.
3. **Yoast handle `'WPComponentEditor'`:** keep it in this spec, since a rename changes `dist/` and breaks the 1.0.1 comparison. Route the rename to the next release.
4. **M1 and M2:** M1, fix in source now (default) or follow-up. M2, content anchors (default) or keep line numbers.
5. **Readiness:** no phase 3.5 is needed. psl-4-1 can start after review-fix restores green gates.

## Files written by this step

- `.context/praxis/specs/public-source-launch/reviews/phase-3-review.md` (the report)
- `.context/praxis/specs/public-source-launch/progress/session-023.md` (three token flips)
- `.context/praxis/specs/public-source-launch/tasks/psl-3-review/handoffs/screenshots/review-01-yoast-registered.png`
- this handoff

Not staged or committed.

Transient state, all restored:

- `build/` was rebuilt (gitignored), and `build/pcp-report.json` holds a real run.
- The sandbox was torn down (port 8089 refuses, no container).
- Yoast on the free site is back to inactive.
- The source-tree probe files were deleted, and `git status` shows only the files above.
