decision_1: REQUEST_CHANGES
decision_1_scope: all numbered findings (H1, H2, M1, M2, L1, L2, L3, L4, L5, L6, L7); no opt-outs
decision_2: Approve all (Suggested Actions 1 to 6)
decision_3: Approve all (Recommendations 1 to 9)
maker_replies: "fix all" (Decision 1); "lessons and templates approve" (Decisions 2 and 3)
routing: review-fix
next_step: review-fix

# Human decision: psl-3-review (Phase 3), 2026-11-27

Recorded by the orchestrator from the main-thread transcript. Report: `.context/praxis/specs/public-source-launch/reviews/phase-3-review.md` (`review-result-1.md`), recommendation REQUEST_CHANGES (review-fix: 11 items, ~small-medium).

## Decision 1: Code findings

Maker reply: "fix all". REQUEST_CHANGES with every numbered finding in scope:

- H1: `scripts/prefix-rename/allowlist.yaml:111` pointer `operations/release-free.md:164` → the current line (Vitest 3446/3447 at HEAD).
- H2: one context-anchored allowlist rule for the 1.0.1 changelog and Upgrade Notice lines naming `sek()` / `sek_render_sections()` (`readme.txt:121`, `:133`); the shipped readme is not edited.
- M1: require the exact package path (or reject dot-segments and `%2e`) in `GitHubUpdater::validate()` and the JS port, with `cases.json` rows for the raw and percent-encoded forms; ships at the next release (maker took the default: fix in source now).
- M2: adopt content anchors for allowlist `example:` (maker took the default), teach `check-prefix-sweep.test.ts`, migrate every example once.
- L1 to L7 as written in the report. L6 (render `release-pipeline.md` and `go-live-topology.md` with mermaid-cli) is main-thread work per the report ("never a dispatched step"): the orchestrator runs it; review-fix does not.

## Phase 3 sign-off points

The orchestrator presented each with the reviewer's read and its agreement; the maker's "fix all" reply raised no objection, so each is recorded as the recommended answer:

1. A4's wording: keep `Refined; closed-with-deferral (behaviour at update-check frequency over time → follow-up.md)`; `follow-up.md` (via psl-6-4) watches `update.json` fetch failures on GitHub-channel installs, reopen trigger: a 1.0.1+ GitHub copy not seeing a newer release within a day of publishing. Record-only.
2. `Tested up to`: stays 7.1; confirm the hand-off to psl-6-4 and the successor spec; no 1.0.2 requested now. Record-only.
3. Yoast handle `'WPComponentEditor'`: keep in this spec; route the rename to the next free release via `follow-up.md`. Record-only (a note).
4. M1 timing and M2 scheme: the defaults (M1 fixed in source now; M2 content anchors). Both in review-fix scope above.
5. Readiness for Phase 4: no hold, no fractional phase 3.5; psl-4-1 starts once review-fix has made the Vitest run and `check:prefix` green.

## Decision 2: Lessons

Maker reply: "lessons and templates approve". Approve all:

1. New lesson `line-number-anchors-couple-every-edit-above-them` (testing, weight 3).
2. Sharpen `runbook-corrections-follow-the-record` (weight 3 → 4): the correcting step runs the tests that read the files it edits.
3. Sharpen `rehearse-by-identity-independent-values` (weight 2 → 3): no wall-clock value in a rehearsed artefact.
4. Sharpen `cross-source-schema-parity` (weight 5): (a) generated differential over every axis from iteration 1; (b) parity is not conformance.
5. Record the inserted-task route in `defer-to-a-successor-owner-not-the-closure-task` (no weight change).
6. No new lesson for the successor-turned-on gate entry (goes to Section 3 Rec 8).

## Decision 3: Template catalogue

Maker reply: "lessons and templates approve". Approve all, Recommendations 1 to 9 (the orchestrator listed each after the approval and invited skips; none requested at recording time):

1. `templates/evaluator/prompt.md:102` example path → `build/wporg/section-editor-kit/`.
2. `templates/generator/product-docs-content.md:33` → `npm run release:free` (or the channel-explicit pair).
3. `templates/documentation/standard.md` Step 3f item 5: run the tests that read the edited files.
4. `routes/create-next-tasks/SKILL.md` Step 4: a spec-level completeness gate joins every task that edits text in its domain.
5. `templates/base/irreversible-operation-pipeline.yaml` rule (f): fences in a repo-local gitignored directory, never `/tmp`.
6. Same file, rehearsal rule: repeat-release notes.
7. `templates/evaluator/prompt.md` § Live served-bytes comparison: `#### Live install of a released plugin`.
8. `templates/generator/node-build-script.md` § Paired Release-Gate Checker Shape: channel-aware gates.
9. `routes/create-next-tasks/SKILL.md` Step R1 item 13: covers every severity.

## Routing

Decision 1 REQUEST_CHANGES → review-fix (scope: H1, H2, M1, M2, L1 to L5, L7; L6 by the orchestrator), applying Decisions 2 and 3 inline. Then documentation.
