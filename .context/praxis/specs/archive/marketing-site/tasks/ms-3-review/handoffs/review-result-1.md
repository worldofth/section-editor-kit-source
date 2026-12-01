# Review Result — ms-3-review (Phase 3: Page assembly + routing)

## Verdict: APPROVE

First review of Phase 3 (no prior report; `reviews/` held only phase-1 and phase-2). Full report at `.context/praxis/specs/marketing-site/reviews/phase-3-review.md`.

## Scope reviewed

- Tasks: ms-3-1 (Home, deviation), ms-3-2 (Starter kit / How it works / Compare, standard), ms-3-3 (Article route + SHOW_ARTICLES flag + URL threading, deviation).
- Commits: `28a98dcd` (ms-3-1) → `48902e7d` (ms-3-2) → `aa3ee7b9` (ms-3-3), from phase base `c9ecd1e6`.

## Validation (re-run by this review, from `marketing-site/`)

| Check | Result |
|-------|--------|
| marketing-type-check (astro check) | PASS — 0 errors, 0 warnings, 0 hints |
| marketing-test (vitest, voice+smoke) | PASS — 50/50 |
| marketing-build (astro build) | PASS — 5 pages (`/`, `/starter-kit`, `/how-it-works`, `/compare`, `/article`) |

## Appendix verdicts (spec-designated reality-test)

- **Appendix A — Assembled-Page Hardening: MET.** Zero real Lightbox imports/mounts in pages (all hits are comments); BaseLayout owns the single dialog; pages emit only trigger buttons. All four routes exist; `aria-current` lights up on `/how-it-works` + `/compare` (server-rendered, browser-confirmed sessions 013/014). Reduced-motion collapse verified with `set media reduced-motion`. Zero static-subset residue (`determinism`/`fonts.googleapis.com`/`playground.css` hits are comment-only; zero absolute `/screenshots/`).
- **Appendix B — Article-Hide & URL-Threading: MET.** Exactly one `SHOW_ARTICLES` definition (`features.ts:16`) gating Home teaser + 5 MechanismSpine links + article `noindex` — one flip is the only launch edit. Article route built, unlinked (zero dist pages link `/article`), noindexed in dist. `rg 'https?://' src -g '!**/config/*'` = zero hardcoded hosts. Dist external hosts are only the four `.example.invalid` placeholders tracing to `urls.ts`/`placeholder-hosts.ts` (docs×21, wp-org×4, freemium×2, site canonical). `Button`/`ContentCard` `href` prop defaults to `'#'` — diff confirms no-arg callers byte-identical.
- **Appendix C — Coordination/AVL: PASS.** No open coordination notes (`COORDINATION-NOTE (open)` sweep clear). AVL row A3 (the only Phase-3-targeted assumption) flipped to terminal **Confirmed** within ms-3-2 with substantive method/outcome.

## Findings

- **Critical / High / Medium: none.**
- **L1** (`features.ts:16`) — `SHOW_ARTICLES` typed as literal `false`, not `: boolean`. Type-check green; flip stays green. Forward-robustness nicety only (stricter lint could flag constant conditions). Non-blocking.
- **L2** (`urls.ts:22`) — `siteUrl` export currently unconsumed (canonical/OG derive from `Astro.site`, which shares the same `PLACEHOLDER_SITE_URL` literal, so no drift). Pre-existing Phase-1 (ms-1-4) surface, not a Phase-3 regression; expected consumer is Phase 7 sitemap/OG. Non-blocking.

## Lessons (Section 2)

All prescribed lessons applied with code evidence, no contradictions. One optional low-priority new-lesson candidate: generalise server-process discovery to port-keyed (`lsof -i`/port-probe) in both false-positive and false-negative directions — defer unless it recurs.

## Template recommendations (Section 3)

1. **(medium)** `no-emdash.test.ts` `BANNED_TERM_ALLOWLIST` is line-keyed and brittle — bit ms-3-1 and needed maintenance in ms-3-3 (60→62, 70→72). Re-key by content anchor, or at minimum instruct generators to author allowlist entries last.
2. **(low)** Codify the rediscovered agent-browser shapes (`screenshot <path> [--full]`, `set viewport <w> <h>`) and the port-keyed server-discovery note.
3. **(low)** Promote the recurring "general.md Mode-B self-contained-astro" customisation (7+ tasks) to a named generator sub-profile.

## Disposition

No review-fix cycle required. No task marked failed. Phase 3 is sound; invariants that compound into Phases 4/6/7/8 (lightbox hoist, single-flag hide, zero hardcoded hosts, no static residue) all hold. Proceed.
