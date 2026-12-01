# Review Result — skt-8-review (Phase 8: Live starter-kit deployment + showcase)

## Recommendation: APPROVE

Full report: `.context/praxis/specs/starterkit-themes/reviews/phase-8-review.md`

## Verdict rationale

Phase 8 (skt-8-1 rename, skt-8-2 free-site classic deployment, skt-8-3 premium-site Sage
deployment) is sound and complete. No Critical, High, or Medium findings — only two Low, both
informational/carry-forward and non-blocking. No review-fix cycle required.

## What was independently verified (not trusted from evaluator handoffs)

- **Validation gates re-run**: `make test` → both suites PASS (free 544 tests/1771 assertions/1
  pre-existing skip; premium 257 tests/1342 assertions/0 failures; exit 0) and `npm run lint:config`
  → PASS (exit 0). Run against the running containers (no down/up; standing sites undisturbed).
- **Appendix A (Rename-Completeness)**: PASS. Re-ran the inventory-independent
  `rg -oi 'fieldwork[a-z-]*'` sweep; every surviving `fieldwork*` in product code/config/docs is a
  documented Class 1 (demo-company copy) or Class 2 (AVL/decision historical) confounder, or a
  boundary-protected pipeline artefact. Zero forward-looking theme-slug/dir refs; theme dirs are
  `starterkit`/`starterkit-classic`; constants/headers/composer/fixture/tests all mutually
  consistent; AVL history and progress/handoffs left unrewritten.
- **Appendix B (Git-History)**: PASS. `git mv` genuinely used (120 R-entries in a309c5e4); fixture
  R098 and Sage style.css R060 follow by default; classic style.css committed at R049 (below git's
  default 50% threshold due to same-commit header edits) so default `git log --follow` stops at the
  rename commit but `--follow -M20%` chains fully back — history recoverable, not lost.
- **Appendix C (Live-Deployment)**: PASS for both sites. Curl-corroborated: both HTTP 200, seeded
  (`_sek_data` present, 0 residual `@@`), all 12 sections render, premium references the compiled
  Sage build assets matching manifest.json (build landed, STYLED), A4 zero `maps.googleapis`/
  `google.maps` in both, both left running (free 32-min / premium 18-min uptime, survived `make test`).

## Findings (both Low, non-blocking)

- **L1** — two `style.css` files committed just below git's 50% rename threshold; default
  `git log --follow` on `starterkit-classic/style.css` doesn't chain (recover via `-M20%`).
  Audit-trail-accuracy nuance, history intact.
- **L2** — the live "screenshot-ready" showcase pages render literal raw-shortcode text
  (`[sek_newsletter_signup …]`, `https://vimeo.com/000000000`) from the fixture's intentionally-
  unregistered tags. Documented/expected engine behaviour; cosmetic blemish to resolve before
  marketing capture.

## Section 2 (Lessons)
No new lessons, no weight changes. All prescribed lessons (cross-source-schema-parity w5,
enumerate-then-reconcile w3, handoff-runtime-read w5, live-user-reproductions-...-agent-browser w4)
were genuinely applied and confirmed by code/live evidence.

## Section 3 (Templates) — headline
Recommend creating `templates/generator/provisioning-runbook.md` (medium) — both skt-8-2 and skt-8-3
departed from `general.md` to the same uncodified ops/runbook shape and both explicitly proposed it.
Plus three low recs: agent-browser screenshot flag shape → commands.json; sharpen the phase-review
Git-History audit for below-threshold small-file renames; pre-state php-cli-no-node + package-lock
drift for Sage-build tasks.

## Carry-forward to full-spec review (skt-review-full, Phase 999 — next AND final trigger)
1. Three open `COORDINATION-NOTE (open):` markers (session-021 ×2 skt-5-2, session-023 ×1 skt-5-4) —
   legitimately still deferred (targets outside Phase 8 scope), re-carried (disposition c); Phase 8
   added zero new markers.
2. L1 git-history `--follow -M20%` recovery note.
3. L2 raw-shortcode marketing-capture decision.
4. Section 3 template recommendations (esp. provisioning-runbook.md).

## Trigger note
Phase 8 is not a named Review Trigger. The "3+ tasks deviate" trigger applies numerically (all three
tasks recorded deviations) but every deviation is pre_approved/budget_counted:false, so the budget
signal is 0 and it is not substantively met. The spec is at closure after this; the full-spec review
is the only remaining gate.
