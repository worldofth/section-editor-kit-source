# Human Decision — ds-review-full

Timestamp: 2026-09-17T10:08:11Z
Review report: `.context/praxis/specs/docs-site/reviews/full-spec-review.md` (canonical) / `tasks/ds-review-full/handoffs/review-result-1.md` (handoff). Review verdict: **APPROVE** (no Critical/High).

## Decision 1 — Code Findings: **REQUEST_CHANGES — fix all**

The human directed "fix all" — every finding (Medium + all Lows) is in scope for review-fix.

**Live-verification sidebar resolution: (b) WAIVE.** The recorded ds-5-1 (A4 getting-started), ds-10-1 (opt-in gate), and ds-11-2 (premium Mass Migration) agent-browser evidence is accepted as the closure-time pin; live re-run waived. Green PHPUnit (free 550 / premium 260) + verified-from-record captures corroborate at HEAD. The live Netlify deploy verification (M1) carries forward to `follow-up.md`. Chosen because the human elected the documentation-remediation path and did not request a live run.

Scope handed to review-fix:

- **M1 [D2]** — Annotate `spec.md` AVL row A3 as **closed-with-deferral**: keep status "Refined", append that live Netlify verification is intentionally deferred until the custom domain is purchased. Do NOT advance to "Confirmed". Carry the live-deploy verification into `follow-up.md`.
- **L1 [D8.2]** — Add rows for phases 9.5, 10, 11 to the `spec.md` Implementation-Phases table, each marked "post-review insertion".
- **L2 [D9.1]** — Close the two live `(open)` coordination-note tokens per their dispositions: `[ds-9-1 → domain-binding]` → carry-forward into `follow-up.md`; `[ds-10-5]` (cosmetic free-showcase deprecation banner) → flip to `(closed: ds-review-full — cosmetic, no fix owed)` in `progress/session-038.md`.
- **L3 [D6.2]** — Process note only (no code defect): add a one-line reinforcement that DB-seeding tasks record an explicit hard-delete + verification line (as ds-10-3 / ds-11-2 did). No demonstrated leak — closure `git status --porcelain -- site/ docker/` empty.
- **follow-up.md** — Author `.context/praxis/specs/docs-site/follow-up.md` capturing the deferred, successor-spec work: (1) custom-domain binding + `astro.config.mjs` `site` + sitemap emission (D9); (2) live Netlify deploy verification (M1); (3) REST security hardening pointer to `plans/rest-security-hardening.md` (D7).

## Decision 2 — Lessons: **Approve**

- `enumerate-then-reconcile-for-completeness-contracts` — **Approve sharpening**. Fold in the ds-9-review clause: the reconciliation must land in the durable, greppable artifact, not free prose. Apply to the lesson detail file.
- `capture-evidence-verified-not-re-run-for-asset-gates` — no change (confirmatory only).

## Decision 3 — Template Catalogue: **Approve both**

- **T1 — Approve**: author a `generator/product-docs-content.md` content-authoring variant of `generator/general.md` (prose-only-page conventions, screenshot-wiring-via-manifest-`consumedBy`, source-of-definition helper attribution, product-tier-badge discipline).
- **T2 — Approve**: add a documentation-template "literal-per-item token + self-grep" ledger clause (emit one greppable line-start token per item and self-grep before close).

## Routing

Decision 1 REQUEST_CHANGES → **review-fix runs** with the combined scope from Decisions 1 + 2 + 3. Documentation runs after; closure pending the review-fix outcome. `next_task` advances to `ds-final` on a clean pass.
