# Review Result — ms-5-review (Phase 5: Legal / policy layer)

**Review report**: `.context/praxis/specs/marketing-site/reviews/phase-5-review.md`
**Type**: first review (no prior phase-5 report; not a re-review)
**Phase commit**: `083c455f` (single implementation commit, ms-5-1)

## Verdict summary

Phase 5 landed its full acceptance contract cleanly. Zero Critical, zero High, zero Medium findings; two Lows, neither phase-gating.

### Appendix A verdict: MET

"The Privacy Notice and Terms/Legal notice pages exist, the footer carries maker identity + contact, the cookieless statement is present, and the kit download license reads MIT (kept distinct from the GPL plugin)." — independently verified:

- **Gates green + honest**: type-check 0/0/0, `npm run test` 52/52, build 7 pages (incl. `/privacy` + `/terms`), external-URL zero-sweep clean, em-dash sweep zero. All re-run by the reviewer, exit 0.
- **Voice gate intact**: no em-dash allowlist; `BANNED_TERM_ALLOWLIST` = the 6 pre-existing `block` Tailwind-utility entries only, untouched by ms-5-1. Independent per-stem + gate-exact PCRE2 re-run over the 3 authored files → zero banned matches (only structural `ease-*`/`components` non-matches).
- **Privacy checklist**: all 7 research §4 items present in prose (processors / legitimate-interests / retention / ICO / cookieless / `__cf_bm` / EU-region transfer posture).
- **Terms checklist + license**: MIT scoped to download, GPL named + kept distinct ("not bundled… does not install it for you"), no-warranty, external-link disclaimer, maker identity + contact. No MIT/GPL conflation.
- **Footer**: identity+contact + `/privacy` + `/terms` render as default every-page content; top row preserved verbatim; static subset intact (no `className`/`class:list`/`{expr}`/`client:*`).
- **Scope**: exactly 3 files; no out-of-scope edits; legal pages are public (no `noindex`).

### Findings

- **L1** — AVL A5 `Validated When` cell reads "Phase 5 (ms-5-1)" while the row is intentionally `Pending` (runtime validation deferred to Phase 7). Cells are substantive/non-empty and the `Outcome` disambiguates, so this is NOT the empty-cell Medium finding — correct re-carry for a proof-of-intent phase. Optional one-cell `spec.md` wording clarification.
- **L2** — The analytics-posture ↔ live-config forward dependency is carried as prose + AVL A5 rather than a greppable `COORDINATION-NOTE (open)` token. Durably anchored by A5 (Pending, Phase-7 target), so no evaporation risk; optional belt-and-suspenders token in ms-7-1.

### Coordination-note sweep

No live open token. Prior ms-4-1 composer-dependency note at `session-017.md:96` is `(closed: ms-4-review review-fix)`. New ms-5-1 analytics note = disposition (c) re-carry via AVL A5 (see L2). Nothing silently carried past.

### Lesson alignment

`enumerate-then-reconcile-for-completeness-contracts` (w3) and `test-failures-never-out-of-scope` (w5) both prescribed, self-reported, and code-confirmed (reviewer reproduced the per-stem sweep and re-ran all gates). `handoff-runtime-read` (w5) applied implicitly and corroborated by the byte-preserved Footer top row. No discrepancy. No new lessons; no weight changes.

### Template recommendation (1, low priority)

Add a zsh array-subscript caveat (`${stem}[a-z-]*` not `$stem[a-z-]*`) to the enumerate-then-reconcile sweep example in `templates/review/phase-review.md` § Search-Tool Discipline and `templates/generator/general.md`. The sibling `${=ROOTS}` word-split note is already present; this is the other zsh gotcha the ms-5-1 generator hit.

## Human-decision gate (REQUIRED — not a code finding)

ms-5-1 is `requires_human_review: true`; the flag was correctly raised and carried forward. Five items authored from the research checklist await **human legal review** before launch and should be acted on at this gate:

1. MIT download-licence scope.
2. MIT/GPL distinction.
3. No-warranty / limitation-of-liability clause.
4. Impressum identity — UK Electronic Commerce Regulations 2002 wants the maker's registered name + geographic address; the page currently carries a UK-based descriptor + a placeholder contact email (`contact@sek.example.invalid`).
5. EU-region analytics posture + retention figures — stated as operating intent; must be confirmed against the live PostHog/Netlify/Cloudflare config before the notice goes live (Phase 7 / ms-7-1; tracked by AVL A5).

This review verifies presence, voice, and scope only; it does not certify legal adequacy — that is the human's call at this gate.

## Recommendation: APPROVE

Changes are sound. The two Lows are non-gating and can be addressed opportunistically (L1 in any later `spec.md` touch; L2 by ms-7-1). The human legal-review flag on the five items above is routed to the human-decision gate and must be dispositioned there before Phase 5 closes / the notice is published live; it does not block the phase's code-review APPROVE.
