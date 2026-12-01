# Session 030 - 2026-10-02T00:00:00Z

## Task: ms-review-full - Full-spec review
**Status**: passed
**Complexity**: full-spec review

## Summary

The full-spec review of marketing-site examined all 8 implementation phases and their 8 phase reviews, finding one acceptance-criterion gap (H1: reduced-motion gating on shared hover animations), three medium-severity findings (A5 non-terminal, SHOW_ARTICLES filter hardcoding, contact literal in three files, missing deferral record), and nine low-severity findings (stale comments, register hygiene, documentation issues). The human decision was "fix all" for code findings and "approve all" for lesson and template catalogue updates. Review-fix applied remediation across both nested repositories and the monorepo, updating lessons and templates as approved. All closure gates pass, and the spec is now closure-clean with recorded deferrals.

## Review Findings

### High Severity

**H1: Motion under reduced-motion not gated (acceptance criterion 3 unmet)** — FIXED

The review found that `Card.astro`, `ArrowLink.astro`, and `ContentCard.astro` each maintain a 250ms hover translation under reduced-motion. The three components were gated with `motion-reduce:transition-none motion-reduce:duration-0` plus matching translate resets. Review-fix also extended the gating to the opacity cross-fade idiom in `ProductShowcase.astro` and the home-hero trigger for consistency. A domain-enumeration verification confirmed no remaining transitions >10ms exist on motion-bearing elements across all routes under reduced-motion.

### Medium Severity

**M1: A5 row non-terminal (Pending (follow-up spec))** — FIXED

The Assumption Validation Log row A5 remained non-terminal at spec closure. Code-side evidence (cookieless_mode, persistence, and browser verification with test key) was confirmed in Phase 7 (ms-7-1); the live-key dimension is deferred. The row flipped to "Confirmed (code-side); closed-with-deferral (live key → follow-up.md)" with aligned Validated When, Validation Method, and Outcome cells. The embedded `[ms-7-1]` coordination note token is byte-identical.

**M2: SHOW_ARTICLES filter hardcoded (single toggle broken)** — FIXED

The `features.ts` flag controls article surfaces (index composition, navigation, noindex), but `astro.config.mjs` hardcoded the substring `/article` instead of consulting the flag. Review-fix imported `SHOW_ARTICLES` and updated the sitemap filter to `filter: (page) => SHOW_ARTICLES || !new URL(page).pathname.startsWith('/article/')`. The comment was rewritten. Verified: default build lists 6 URLs without `/article`; a scratch clone with the flag `true` (never committed) lists 7 including `/article/`. Recorded in follow-up.md that `article.astro` has no `ogImage` fallback.

**M3: Maker contact in three files (swap-surface broken)** — FIXED

The contact `contact@sek.example.invalid` appeared in `Footer.astro`, `terms.astro`, and `privacy.astro`, breaking the "every swap is a single edit" contract. The plan's sanctioned deviation counted two files. Review-fix created `src/config/identity.ts` exporting `contactEmail` as a plain constant and consumed it at all three sites. The Footer header comment was corrected. One edit site now.

**M4: No deferral record** — FIXED

The spec closed with no greppable home for the launch-gating impressum and live-config confirmations. Five live coordination notes pointed at a "live-wiring follow-up spec" that did not exist. Review-fix wrote `follow-up.md` with items 1–7 (environment configuration, article rendering, contact identity, domain and DNS, PostHog live provisioning, multi-repo coordination, impressum identity, and legal-review confirmation). The impressum token and the merged `[ms-7-2 + ms-8-2]` token are emitted verbatim below for documentation to register.

### Low Severity

**L1: Out-of-pipeline commit f234f60d unreviewed** — ADDRESSED (no code change)

The commit (SiteHeader wordmark, Analytics workaround, Lightbox workaround) landed between Phase 7 and Phase 8 without a phase review. Content was verified sound (wordmark aria-current singular on `/`, workaround comments accurate for installed Astro 7.3.5, no stale `<script` markers). Process routing: the 7.3.6 removal trigger goes into follow-up.md Process Notes (Rec 2).

**L2: Legal-review comment stale (terms.astro)** — FIXED

The header comment said MIT, GPL, and no-warranty clauses "are pending human legal review", but ms-5-review accepted all three. Only the impressum identity remained pending. Review-fix reworded the comment so only the legal name and postal address stay pending. No literal lowercase `<` + `script` substring remains in frontmatter comments.

**L3: netlify.toml comment understates build env** — FIXED

The comment called `SITE_URL` "the one real-world env var", but the build reads six: `SITE_URL`, `DOCS_URL`, `WP_ORG_URL`, `FREEMIUM_URL`, `PUBLIC_POSTHOG_KEY`, `PUBLIC_POSTHOG_HOST`. Review-fix listed all six with readers and fallbacks, and pointed at `src/env.d.ts`. Recorded in follow-up.md item 1.

**L4: Stale placeholder README comments in kit script** — FIXED

Comments in `build-kit-zip.mjs` predate ms-6-2. Review-fix rewrote them to say that `kit/README.md` is the authored kit README, copied verbatim to the ZIP root. ZIP inputs unchanged; hash still `df02a50c…debfb7`.

**L5: siteUrl design sound, justification stale** — FIXED

`src/config/urls.ts` said siteUrl's "expected consumer is Phase 7", but Phase 7 used `Astro.site`. Review-fix reworded it to "not consumed; `Astro.site` is the canonical source in Astro context; kept as the spec's named record entry for a future non-Astro script; do not delete (ms-3-review decision)". Export unchanged.

**L6: ProductShowcase transitions box-shadow (paint-bound jank)** — FIXED

The lightbox trigger used `transition-shadow … hover:shadow-lg`, violating the opacity cross-fade convention (Card uses ::before/::after opacity). Review-fix applied the same cross-fade with reduced-motion gating (`motion-reduce:before/after:transition-none motion-reduce:duration-0`). Home-hero trigger got the same fix (scope extension, flagged by enumeration). All cross-fade pseudos now consistently gated.

**L7: Register hygiene** — FIXED

(a) Older live-note copies flipped from open to closed states (session-025.md at three locations, session-027.md at two locations, session-028.md at two locations); `[ms-7-1]` older copies superseded by the session-028 live copy; `[ms-7-2]` and `[ms-8-2]` older copies merged into the session-030 closure token. (b) Stale `[ms-6-2]` wp.org URL corrected in follow-up.md item 5 only; note body untouched. Plugin-directory-submission inbound pointer already carries the correct URL.

**L8: docs-site follow-up.md stale after extraction** — FIXED

`.context/praxis/specs/docs-site/follow-up.md` items 1–2 scope a live check that "the whole-repo checkout resolves relative imports". ms-8-1 removed that import; ms-8-2 moved docs-site to a standalone repo. Review-fix appended a dated "Superseded context" note saying docs-site is now standalone with internalized copies, the live verification is now of that repo's root netlify.toml, and domain/site binding is cross-referenced by marketing-site follow-up.md item 4. Items 1–2 unchanged.

**L9: Deviation register internally inconsistent** — ADDRESSED (no code change)

19 budget-counted entries break down as 11 pre-approved + 5 mechanical voice-gate fixes + 3 genuine discoveries. Adding uncounted genuine ones (ms-7-2 font environment, ms-8-2 ignore coverage) gives 5 genuine discoveries, inside the plan's 6–8 band. Overrun comes from the counting rule, not drift. Recorded in this session under Section 3 Rec 3.

## Human Decisions

The human decided "fix all" for code findings (H1, M1–M4, L1–L9) and "approve all" for lesson and template catalogue updates.

**Code Findings**: All findings at all severities in scope for review-fix. H1 required motion-reduce gating. M1 accepted the terminal disposition with flipped row text. M2 required the filter to follow the flag. M3 accepted the recommended fix (new identity export). M4 accepted the follow-up.md scope (items 1–7). L1–L9 all fixed per the review.

**Lessons (approved)**: Three lesson updates approved:
1. Sharpen `enumerate-then-reconcile-for-completeness-contracts` — add "inventory domain" facet: universally quantified requirements enumerate their domain from the live tree or built output, not the source's coverage.
2. Sharpen `flip-avl-row-at-validating-phase-not-closure` — add terminal disposition for split-evidence assumptions (`Confirmed (code-side); closed-with-deferral (… → follow-up.md)`), applied at the phase where local evidence lands.
3. Weight +1 for `server-process-discovery-is-port-keyed` (2 → 3) with astro@7.3.x addendum: `astro preview` daemonizes; stop with `npx astro preview stop` and confirm with a port probe.

**Templates (approved)**: Five template catalogue updates approved:
1. AC domain rule in `phase-review.md` and `full-spec-review.md` Completeness.
2. Out-of-pipeline-commit sweep in `phase-review.md` Context Loading and `full-spec-review.md` step 6.
3. Deviation counting calibration in `deviation.md`, `generator-result.md`, and create-plan guidance.
4. `phase-review.md` Recommendation Decision section and `review-fix.md` scope.
5. Deferral Record and Closure Register in `full-spec-review.md` §5c, `follow-up.md` appendix, and nested-repo step-6 variant.

**Closure sign-offs** (all accepted):
1. A5 terminal disposition: accepted the flip to "Confirmed (code-side); closed-with-deferral (live key → follow-up.md)".
2. follow-up.md: approved as drafted, amended for landed fixes (M2, M3) and L3 netlify comment fix.
3. Impressum: confirmed launch-gating; register the Appendix D token; follow-up.md item 6 (pre-launch checklist).
4. Coordination-note merge: approved; merge `[ms-7-2]` + `[ms-8-2]` into the session-030 closure token; flip older copies to closed states.

## Remediation Applied

Review-fix applied all findings across monorepo and nested sites. All tests, type-check, lint, and build gates passed in place and on fresh clones.

### Monorepo (`.context/` and spec artifacts)

- **M1**: spec.md A5 row flipped to terminal text (3 cells changed: Current Status, Validated When, Validation Method, Outcome sentence). Embedded `[ms-7-1]` token unchanged.
- **M4**: follow-up.md written with 7 items (items 1, 3–7; item 2 merged), Process Notes (Astro 7.3.6 trigger, missing ogImage, IP capture note, all six env vars, out-of-pipeline commit routing), and a "Coordination notes at closure" section.
- **L7**: Coordination-note flips applied to session-025.md (×3 flips), session-027.md (×2), session-028.md (×2); new register tokens prepared for documentation to emit.
- **L8**: Dated "Superseded context" note appended to docs-site follow-up.md items 1–2.
- **Lessons**: Three lesson detail files updated (enumerate-then-reconcile, flip-avl-row, server-process-discovery) with added facets, counter-examples, and an addendum. Weight updated in lessons/index.yaml (server-process-discovery: 2 → 3).
- **Templates**: Five template files updated per the human decisions (phase-review.md, full-spec-review.md, review-fix.md, deviation.md, generator-result.md, project-plan.md, tasks-index.yaml, composition-diagram.md). Create-plan SKILL.md updated with deviation-budget guidance.

### marketing-site (nested repo, 14 files + 1 new)

- **H1**: Card.astro (motion-reduce gating on translate), ArrowLink.astro (arrow wrapper gating), ContentCard.astro (arrow span gating). All added `motion-reduce:transition-none motion-reduce:duration-0` plus matching translate resets.
- **H1 consistency extension**: ProductShowcase.astro `::before`/`::after` opacity cross-fade (replaced transition-shadow) with motion-reduce gating. Home-hero trigger (index.astro) identical fix (scope extension via enumeration).
- **M2**: astro.config.mjs imports `SHOW_ARTICLES` and uses it in the sitemap filter. features.ts comment updated. Verified: default build 6 URLs (no `/article`); flag-true scratch build 7 URLs (includes `/article/`).
- **M3**: New src/config/identity.ts exports `contactEmail`. Consumed at Footer.astro, terms.astro, privacy.astro. Footer header comment corrected. Built output unchanged (same mailto on all pages).
- **L2**: terms.astro comment reworded (MIT, GPL, no-warranty accepted; only legal name/address pending). No literal `<script` substring in any frontmatter comment.
- **L3**: netlify.toml comment lists all six build env vars with readers and fallbacks.
- **L4**: build-kit-zip.mjs comments (lines 75–79, 181–183) say `kit/README.md` is the authored README copied verbatim. ZIP unchanged (hash `df02a50c…debfb7`); comment-only edit, regeneration skipped.
- **L5**: urls.ts `siteUrl` comment reworded (not consumed; kept for future non-Astro script; per ms-3-review).
- **L6**: ProductShowcase and home-hero already addressed above (H1 consistency extension).

### docs-site (nested repo)

- No code changes (git status porcelain empty). L8 monkey-patched by monorepo follow-up.md annotation.

## Deferrals

All deferrals are recorded in follow-up.md with coordination-note tracking:

1. **Live PostHog provisioning** — A5's live-key dimension (deferred): re-verify with the real CDN-loaded PostHog library under `prefers-reduced-motion` if configured, and confirm zero cookies/localStorage/sessionStorage with the live project key. Coordination token: merged `[ms-7-2 + ms-8-2]` (live-wiring follow-up spec).
2. **Site deployment infrastructure** — domain, DNS, Netlify accounts, remote hosting (deferred): buy domain(s), set DNS, provision remotes for each nested repo, push, create Netlify site per repo's `netlify.toml` (no base, publish dist, NODE_VERSION 24.9.0). Coordination token: merged `[ms-7-2 + ms-8-2]`.
3. **Impressum identity** — registered legal name, postal address, real contact (deferred): fill maker's real identity before launch. Coordination token: `[ms-5-review → pre-launch checklist]` (launch-gating; maker's identity is a human account decision).
4. **Article OG image fallback** — article.astro passes no `ogImage` (deferred): un-hiding the article requires OG image handling; recorded in Process Notes for the live-wiring follow-up spec.

## Follow-on Tasks

No follow-on tasks were created by review-fix. The spec is now closure-clean and ready for `ms-final` (spec completion: remove from active, add to completed).

## Lessons Applied

**Five lessons prescribed to ms-review-full**: test-failures-never-out-of-scope, nested-repo-extraction-inheritance-breaks, flip-avl-row-at-validating-phase-not-closure, enumerate-then-reconcile-for-completeness-contracts, agent-git-discipline.

**Lessons evolved during review-fix per human decisions**:
1. enumerate-then-reconcile-for-completeness-contracts (weight 3) — inventory-domain facet added. Origin: H1 (Phase 2 parity check missed universally quantified domain).
2. flip-avl-row-at-validating-phase-not-closure (weight 3) — split-evidence terminal disposition added, with docs-site A3 and marketing-site A5 as counter-examples.
3. server-process-discovery-is-port-keyed (weight 2 → 3) — astro@7.3.x daemonization addendum. Origin: ms-7-1 regression after lesson creation; this review adds the pattern.

## Validation

All gates passed on the final tree, fresh clones, and orchestrator's option-a browser spot-check.

**In-place tests and build**:
- marketing-build: 0 (7 pages; sitemap 6 URLs, no `/article`; ZIP fresh)
- marketing-type-check: 0 (49 files, 0 errors)
- marketing-test: 0 (2 files, 53/53 passes; em-dash and banned-term gates green; allowlist anchors intact)
- root type-check: 0
- root lint: 0
- root test: 0 (135 files, 2123/2123)
- root build: 0

**Clone-with-delta**: Fresh clone + HEAD diff + untracked identity.ts (14 delta files). Clone 0, apply 0, npm ci 0. Build 0 (standalone-extraction guard skip, ZIP sha unchanged), type-check 0, test 0 (53/53). Clone removed.

**SHOW_ARTICLES flag scratch build**: Separate fenced clone + delta, flag `true` (never committed). Sitemap 7 URLs including `/article/`; article `noindex` absent. Clone removed.

**Orchestrator browser spot-check (option a, recorded 2026-10-02)**: Ran post-review-fix before documentation.
- Routes render (0, /starter-kit/, /how-it-works/, /compare/, /privacy/, /terms/): all HTTP 200.
- Wordmark aria-current: singular on `/` (wordmark only); multi on `/compare/` (nav pair only); none on `/starter-kit/`, `/how-it-works/`.
- Lightbox (home, ProductShowcase): opens modal, focus traps, Escape closes and restores focus.
- Mobile nav: hamburger visible at 390px, Tab focus-within rule works.
- **Reduced-motion domain enumeration**: all elements on all routes enumerated; every transition >10ms is colour/opacity/text-decoration (no motion). H1 and L6 confirmed fixed: computed `transition-duration 0s`, `transition-property none`.
- Teardown: `npx astro preview stop` exit 0, port probe curl exit 7 (refused).

**AVL closure**: A5 terminal; A1–A6 all terminal or closed-with-deferral.

## Coordination Notes at Closure

Two live coordination notes remain (plus five older copies now closed):

**New tokens registered (below)**: Merged `[ms-7-2 + ms-8-2 → live-wiring follow-up spec]` consolidates the domain, DNS, Netlify, and PostHog-key provisioning previously split. Impressum `[ms-5-review → pre-launch checklist]` records the launch-gating identity fill-in.

**Live copies to track**:
- `spec.md:103` — `[ms-7-1]` AVL anchor (analytics posture, live key deferred).
- `progress/session-028.md:83` — `[ms-7-1]` live copy (analytics code-side).
- `progress/session-028.md:87` — `[ms-6-2]` live copy (stale URL in body, tracked separately).
- `progress/session-029.md:91` — `[ms-8-review]` live copy (nested-repo extraction).
- **session-030.md (this session)**: two new register tokens (below).

All deferrals and launch-gating items are now accessible to live-wiring follow-up spec or pre-launch checklist. The closure register sweep is complete.

---

COORDINATION-NOTE (closed: re-carried to go-live by phase-4-review, from ms-7-2 + ms-8-2): [ms-7-2 + ms-8-2 → live-wiring follow-up spec] marketing-site and docs-site are deploy-ready nested repos with no live hosting: buy the domain(s) and set DNS; provision a remote for each nested repo and push (until then the nested repos are the only copy of post-062f57b8 site state); create one Netlify site per nested repo from its repo-root netlify.toml (no base, publish dist, NODE_VERSION 24.9.0) and repoint any CD still wired to the monorepo; set marketing-site's build env SITE_URL, DOCS_URL, WP_ORG_URL and FREEMIUM_URL (PostHog env per [ms-7-1]) (deferred: domain, DNS, Netlify accounts and remote hosting are human account-level decisions outside marketing-site scope; merged at ms-review-full closure from [ms-7-2] and [ms-8-2]); see follow-up.md. (re-carried at go-live phase-4-review L5 as `[ms-7-2 + ms-8-2, re-carried → gl-6-1 + gl-6-2 + gl-6-4]` in the go-live progress register: gl-6-1 provisions the remotes and first push, gl-6-2 the Netlify sites and env, gl-6-4 the web DNS, custom domains and SSL)

COORDINATION-NOTE (closed: go-live phase-4-review, from ms-5-review): [ms-5-review → pre-launch checklist] marketing-site impressum identity is a placeholder (contact@sek.example.invalid; no registered legal name or postal address), shown on /terms, in the Footer identity line, and as the privacy-request contact on /privacy; fill the maker's real registered identity and contact before the site goes live (deferred: launch-gating per ms-5-review human decision item 4, registered as a token at ms-review-full closure; the maker's registered identity is a human launch decision); see follow-up.md. (closed by go-live gl-4-2 and confirmed at go-live phase-4-review L5: the impressum, `src/config/identity.ts` and every published address were deleted, and contact is the /contact/ form (go-live spec D12), so no identity placeholder remains to fill)

---

## Coordination-Note Token Count

This session registers exactly 2 new coordination-note tokens (per review-fix "New register tokens for documentation" section). The register sweep will verify token positions against the review-fix expected post-fix list and record the sweep output in the documentation handoff.

---

## Index Updates

**progress/index.yaml**: incremented total_sessions to 30, updated last_session to 30, appended entry for session-030 (type: review-fix, lessons: test-failures-never-out-of-scope, nested-repo-extraction-inheritance-breaks, flip-avl-row-at-validating-phase-not-closure, enumerate-then-reconcile-for-completeness-contracts, agent-git-discipline).

**tasks/index.yaml**: set ms-review-full status to `passed`, cleared last_failure_reason, left failure_count at 0, advanced next_task to `ms-final`.

---

## Lessons and Template Catalogue

Three lessons evolved per human approval:
1. enumerate-then-reconcile-for-completeness-contracts: weight 3, added inventory-domain facet.
2. flip-avl-row-at-validating-phase-not-closure: weight 3, added split-evidence terminal disposition.
3. server-process-discovery-is-port-keyed: weight 2 → 3, added astro@7.3.x daemonization addendum.

Five template updates applied (phase-review.md, full-spec-review.md, review-fix.md, deviation.md, generator-result.md, project-plan.md, tasks-index.yaml, composition-diagram.md, create-plan SKILL.md).

---

## Next Phase

ms-final is the sole remaining task. It closes the spec: moves marketing-site from `.context/praxis/specs/active.yaml` to `.context/praxis/specs/completed.yaml` and records the handoff.
