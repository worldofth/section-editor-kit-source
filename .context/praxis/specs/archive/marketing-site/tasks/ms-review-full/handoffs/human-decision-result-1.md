# Human Decision Result — ms-review-full (Phase 999, full-spec review)

Recorded by the orchestrator from the main-thread decision gate.

Human's words (verbatim):

> code fix all
> lessons and templates approve

## Decision 1: Code Findings
**Verdict: REQUEST_CHANGES — fix all**

"Fix all" = every code finding at every severity is in scope for review-fix, plus the four closure sign-off actions below (full text in `.context/praxis/specs/marketing-site/reviews/full-spec-review.md` § Section 1 and Phase 999 Appendices C, D, F):

- **H1** — AC 3 unmet: `Card`, `ArrowLink`, `ContentCard` keep a 0.25s hover translation under reduced motion. Fix in nested marketing-site per the review: `motion-reduce:transition-none` plus the matching translate reset (`motion-reduce:hover:translate-y-0`, `motion-reduce:group-hover/arrowlink:translate-x-0`, `motion-reduce:group-hover:translate-x-0`). Re-probe under `set media reduced-motion`: all three must read `0s`/`0.001s` (see browser spot-check below).
- **M1** — A5 flip to the signed-off terminal text (sign-off 1); align `Validated When`, `Validation Method`, and the contradicting `Outcome` sentence per Appendix C. Embedded `[ms-7-1]` token stays byte-for-byte.
- **M2** — sitemap filter follows `SHOW_ARTICLES`: import it in `astro.config.mjs` and use `filter: (page) => SHOW_ARTICLES || !new URL(page).pathname.startsWith('/article/')`; update the `astro.config.mjs:32-40` comment. Verify default sitemap still 6 URLs without `/article`; scratch build with the flag `true` (never committed) includes `/article/`. Record the `article.astro` missing `ogImage` in `follow-up.md` Process Notes.
- **M3** — recommended fix (not the fallback): new `src/config/identity.ts` exporting `contactEmail = 'contact@sek.example.invalid'` (plain constant), consumed at `Footer.astro`, `terms.astro`, `privacy.astro`; correct the Footer comment. Swap-surface outcome: one edit site.
- **M4** — write `follow-up.md` (sign-off 2), register the impressum token (sign-off 3), apply the register flips (Appendix D).
- **L1** — no code change; Astro ≥ 7.3.6 removal trigger goes into `follow-up.md` Process Notes.
- **L2** — reword `terms.astro:14-17` so only the registered legal name + postal address remain pending. Never write the literal lowercase `<` + `script` substring in a frontmatter comment.
- **L3** — `marketing-site/netlify.toml:11-13` comment lists all six build env vars (or points at `src/env.d.ts`).
- **L4** — `scripts/build-kit-zip.mjs:75-79` and `:181-183`: say `kit/README.md` is the authored kit README copied verbatim to the ZIP root. If this edit changes ZIP inputs, regenerate via `npm run build:kit` from the monorepo working tree only (never hand-edit the ZIP); confirm ZIP hash/contents.
- **L5** — reword `src/config/urls.ts:22-27` `siteUrl` rationale per the review (do not delete).
- **L6** — fix (not accept): apply the `::before`/`::after` opacity cross-fade (same idiom as `Card.astro`) to `ProductShowcase.astro`'s lightbox trigger instead of `transition-shadow`; the cross-fade's opacity transition must itself be reduced-motion-gated consistent with H1.
- **L7** — (a) flip older `(open)` copies per Appendix D; (b) correct the `[ms-6-2]` wp.org URL in `follow-up.md` only (never rewrite the body).
- **L8** — append a dated "Superseded context" note under `.context/praxis/specs/docs-site/follow-up.md` items 1–2; do not rewrite the items.
- **L9** — no history rewrite; documentation records the reconciled deviation reading (Section 3 "Deviation-budget overrun") in the closure session.

### Closure sign-offs
The human answered "fix all" without amending the four sign-offs; the orchestrator records this as accepting the reviewer's recommendation on each (same convention as ms-8-review).

1. **A5 terminal disposition: accepted** — `Current Status` → `Confirmed (code-side); closed-with-deferral (live key → follow-up.md)`, with the Appendix C companion cell texts.
2. **`follow-up.md`: approved** as drafted in Appendix F (items 1, 3–7 + Process Notes; item 2 reserved/merged), amended only to reflect fixes that land here (M2 and M3 landed → drop the "if M3/M2 did not land" fallbacks or state the landed state; L3 landed → drop "the toml comment's 'one env var' is wrong").
3. **Impressum: confirmed launch-gating** — register the Appendix D impressum token (complete line) for documentation to emit, plus `follow-up.md` item 6 (pre-launch checklist). With M3 landed, the token/item may name the single `contactEmail` export as the edit site plus the `/terms` legal-notice name/address.
4. **Coordination-note merge: approved** — merge `[ms-7-2]` + `[ms-8-2]` into the Appendix D merged token; every `[ms-7-2]` and `[ms-8-2]` copy flips to `COORDINATION-NOTE (closed: merged into the session-030 closure token): …` (session 030 = `last_session` 29 + 1). `[ms-7-1]` older copies (`session-025.md:81`, `session-027.md:30`) flip to `(closed: superseded by session-028)`.

### Browser spot-check resolution
**Option (a), run from the main thread after review-fix.** The human did not choose explicitly; the orchestrator's stated recommendation was (a). The reviewer already verified the header (wordmark `aria-current` only on `/`, no conflict with nav, focus treatment identical to nav links), the Download CTA target, and no article surface. The orchestrator runs the remaining legs (four live routes render, lightbox open/focus-trap/Escape/restore, mobile nav, `aria-current`) plus the H1 reduced-motion re-probe (and L6 cross-fade check) against `npm run preview` of the built `dist/` after review-fix returns and before documentation, then records the outcome in the documentation context. Review-fix runs its own gates and may run its own probe; the orchestrator's run is the closure record.

## Decision 2: Lessons
**Approve all** (Section 2 Suggested Actions), applied inline by review-fix:
1. Sharpen `enumerate-then-reconcile-for-completeness-contracts` (weight stays 3) — "inventory domain" facet: universally quantified requirements enumerate the requirement's domain from the live tree / built output, not the source's existing coverage. Origin: ms-review-full H1.
2. Sharpen `flip-avl-row-at-validating-phase-not-closure` (weight stays 3) — named terminal disposition for split-evidence assumptions (`Confirmed (code-side); closed-with-deferral (<live dimension> → follow-up.md)` / `Refined; closed-with-deferral …`), applied at the phase where local evidence lands. Origin: docs-site A3, marketing-site A5.
3. `server-process-discovery-is-port-keyed` weight 2 → 3, plus addendum: `astro@7.3.x` `astro preview` daemonizes; stop with `npx astro preview stop` and confirm with a port probe.

No new lessons, deprecations, or merges.

## Decision 3: Template Catalogue
**Approve all** (Section 3 Specific Recommendations 1–5), applied inline by review-fix:
1. (high) AC domain rule in `templates/review/phase-review.md` (AC verdicts) and `templates/review/full-spec-review.md` §3 Completeness.
2. (medium) Out-of-pipeline-commit sweep in `phase-review.md` § Context Loading and `full-spec-review.md` step 6 (per nested repo via `git -C <site> log`).
3. (medium) Deviation counting calibration: `templates/documentation/deviation.md`, `templates/handoff/generator-result.md`, create-plan deviation-budget guidance.
4. (low) `phase-review.md` § Recommendation Decision ("Observations (no action)", stated review-fix load) and `templates/review/review-fix.md` (scope comes from the human-decision handoff).
5. (medium) `full-spec-review.md` §5c "Deferral Record and Closure Register" + `follow-up.md` appendix + nested-repo step-6 variant.

## Commit routing (three repos)
- Monorepo (review commit): M1 (`spec.md` A5), M4 (`follow-up.md`, register flips in sessions 025/027/028), L7, L8 (`docs-site/follow-up.md` annotation under `.context/`), lessons, templates, `.context/` bookkeeping.
- Nested marketing-site (`git -C marketing-site commit`): H1, M2, M3, L2, L3, L4 (+ regenerated ZIP only if inputs changed), L5, L6.
- Nested docs-site: none expected.
- Never `git add -f` a site path in the monorepo. Never push.

## Routing
- Decision 1 REQUEST_CHANGES → review-fix runs (fix all + sign-offs).
- Decisions 2 and 3 → review-fix applies all approved lesson and template edits inline.
- Orchestrator browser spot-check (option a) after review-fix.
- Documentation runs afterward: emits the merged + impressum tokens verbatim in session-030, records L9 reading, recomputes `next_task` to `ms-final`.
