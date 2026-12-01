# Session 009 — ipd-3-review: Review-fix (M1 spec.md AVL edit + AVL-audit template enforcement)

**Date:** 2026-09-21  
**Task:** ipd-3-review (Phase 3 review-fix)  
**Status:** passed  
**Type:** review-fix

## Scope

Phase 3 review returned **REQUEST_CHANGES** with one Medium finding (M1) and one medium template-catalogue recommendation. The human-decision gate recorded "fix all" (Decision 1), APPROVE lessons with no change (Decision 2), and APPROVE Template Recommendation 1 (Decision 3). Settled scope: land the M1 `spec.md` AVL edit and enforce AVL edit-and-verify in the documentation templates. No plugin source was touched, so no Docker preflight / `make test` / voice-ban / dist gate was run (nothing in the plugin source changed; the review already confirmed `make test` green at HEAD and that state is unchanged).

## Edits Applied

### Decision 1 — M1: `spec.md` Assumption Validation Log rows A5 + A3

The documentation step for ipd-3-1 narrated A5/A3 partial-evidence updates that never landed (commit `df9b44f8` touched no `spec.md`; `git log -- spec.md` showed ipd-2-2 as the last writer). Both rows now carry the Phase 3 evidence, **staying `Pending`** with no over-claim:

- **A5** (`The MetaBox help tab is acceptable editor-facing discoverability under the no-React boundary`) — was `Pending | - | - | -`. Now records `Validated When: Phase 3 (ipd-3-1) — partial`; `Validation Method`: tips tab gated on `hasConfig()` && `base === 'post'`, five curated tips with resolvable `Full guide →` links via `sek_docs_url(DocsLinks::x())`, three-way PHPUnit gate (positive + non-configured no-`main.yaml` temp-theme negative + non-post-base negative), one confirmatory browser screenshot on `post-new.php?post_type=page`; `Outcome`: positive branch proven live + PHPUnit, absent branch proven only in PHPUnit (unreachable live on the shipped catch-all themes), no live editor-feedback on acceptability yet — stays Pending, grounded partial evidence, not Confirmed.
- **A3** (`Help-tab prose describing behaviours/concepts … will not drift badly …`) — appended `Phase 3 (ipd-3-1) — partial` alongside the existing Phase 2 entry; `Validation Method`/`Outcome` extended to record the five editor tips in the `onboarding`/`support`/`handover` register (nine help-tab instances now span two voice registers, behaviours-not-labels holding). Stays `Pending`.

Landing verified with `git diff -- .context/praxis/specs/in-plugin-docs/spec.md` — both row hunks present before writing this note (dogfooding the enforcement added below).

### Decision 3 — Template Recommendation 1: AVL edit-and-verify enforcement

- `.context/praxis/templates/documentation/deviation.md` § Step 3a — added a **"Post-audit `git diff -- spec.md` verification (mandatory after any narrated row update)"** paragraph plus the gate sentence: *"A disposition narrative claiming a row was updated MUST be accompanied by the corresponding `spec.md` diff; do not describe an AVL update you have not written to the file."* deviation.md previously narrated dispositions with no landing check — this was the actual gap M1 exposed.
- `.context/praxis/templates/documentation/standard.md` § Step 3a — this template already carried the `git diff` verification (added by ftc-4-review M2). Strengthened it to require quoting the changed row(s) and to run **before writing the handoff narrative**, and appended the identical gate sentence for exact parity with deviation.md; cross-referenced the ipd-3-review M1 / ipd-1-review M1 recurrences.
- `.context/praxis/templates/composition-diagram.md` — synced with an "As of the ipd-3-review review-fix update" ledger entry under the Documentation Templates section recording that both templates' Step 3a now carry the mandatory post-audit diff verification and gate sentence.

### Decision 2 — Lessons

No change (reviewer recommended none; human APPROVEd with no concrete edit). `lessons/index.yaml` untouched; `total_lessons` unchanged. The AVL narrative-vs-file drift remains a candidate-to-note only — the targeted fix is the Decision 3 template change, since the failure is template-shaped, not knowledge-shaped.

## Validation

- No plugin source touched → no code-gate run (correct for a doc-only review-fix; `make test` green at HEAD per the review, state unchanged).
- `git diff --stat -- '**/dist'` → empty (exit 0). dist unchanged.
- `spec.md` AVL edit landed and verified via `git diff -- spec.md` (both A5 and A3 hunks present); both rows remain `Pending`.
- No `git commit` run — orchestrator owns commits (`agent-git-discipline`).

## Re-review

Not strictly warranted. The single remediation is a mechanical `spec.md` AVL edit whose landing was verified by `git diff` in-session, plus template/documentation enforcement edits; no runtime code changed. A downstream reviewer wanting to confirm need only re-read the A5/A3 rows in `spec.md`. Phase 3 is clear to close.
