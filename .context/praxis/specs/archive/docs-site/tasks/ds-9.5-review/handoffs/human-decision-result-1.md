# Human Decision — ds-9.5-review (Phase 9.5)

Recorded from the main-thread decision gate. Review verdict presented: **APPROVE** (one Low finding L1 + two template recommendations, none blocking).

## Decision 1 — Code / content findings

**Verdict: REQUEST_CHANGES: fix all**

The human directed "code fix all" — every severity including Low. The only finding is:

- **L1** — `defining-sections/cli.mdx` (lines 42, 47) retains the `site/web/app/themes/` Bedrock-layout path, inconsistent with the phase-wide `wp-content/themes/` normalization applied by ds-9.5-2 and ds-9.5-8.

Per the reviewer's nuance, the fix is a decision, not a blind swap: the CLI worked example's `node ../../../../../cli/bin.js` relative depth counts up from `site/web/app/themes/starterkit-classic`, and `cli/lib/config.js` genuinely resolves the plugin under `site/web/app/plugins/`. Resolution routed to review-fix with instruction to make the page truthful AND consistent — reframe the worked example to a layout-agnostic form (generic theme path + correspondingly generic invocation depth) so path and depth stay coherent, verifying against `cli/lib/config.js`. Only if verification shows the CLI cannot operate outside the monorepo layout should it fall back to option (b) (close-as-intentional with a one-line on-page rationale). Given the human's "fix" directive, prefer the reframe.

## Decision 2 — Lessons

**No lesson recommendations to action.** Section 2 of the review recommends no new lessons and no weight changes (the phase's patterns are already captured as prescribed lessons and were applied faithfully). The human said "lessons … approve"; there is nothing to add — proceeding.

## Decision 3 — Template catalogue

**T1: Approve. T2: Approve.** (The human said "templates approve" — both accepted.)

- **T1 (priority medium)** — `templates/documentation/deviation.md`: the completeness-audit / enumerate-then-reconcile recording step must derive the prose total from the reconcile-table sum (`total = Σ table rows`) rather than re-count it in narrative. Evidence: ds-9.5-5 (19 vs 18), ds-9.5-6 (15 vs manifest).
- **T2 (priority low)** — `templates/generator/general.md` (residue/scrub brief shape): when a phase carries a repo-path normalization convention, the residue anti-grep on *every* page-editing task in that phase must include the path token, not only tasks whose scope names it. Evidence: ds-9.5-1's residue sweep omitted the token and left the L1 leak.

## Routing

REQUEST_CHANGES on Decision 1 + Approve on both Decision 3 items → **review-fix**. All three decisions feed the single review-fix step. review-fix will: (1) resolve L1 on cli.mdx, (2) apply the T1 edit to `templates/documentation/deviation.md`, (3) apply the T2 edit to `templates/generator/general.md`. Then documentation runs and the phase closes.
