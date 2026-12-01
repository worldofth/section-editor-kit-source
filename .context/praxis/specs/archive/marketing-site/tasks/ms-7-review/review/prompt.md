# Review: ms-7-review — Phase 7 (Instrumentation + deploy-readiness)

You are conducting the single-phase code review of Phase 7 of the `marketing-site` spec.

- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`
- Phase number: `7`
- Phase title: Instrumentation + deploy-readiness
- Report output path: `.context/praxis/specs/marketing-site/reviews/phase-7-review.md` (or `phase-7-re-review.md` if a prior report exists)

Phase 7 makes the site deploy-ready without wiring any live account. ms-7-1 adds config-gated, cookieless PostHog event hooks (page view, kit download, outbound wp.org click) that no-op without a key. ms-7-2 adds the deploy artefacts: `@astrojs/sitemap`, per-page OG images, a robots endpoint, and `netlify.toml`. The review centres on the inert-without-key contract, the cookieless-config ↔ Privacy-Notice (A5) reconciliation, the sitemap's exclusion of the hidden `/article` route, the OG-image approach and wiring, and the single-swap-point discipline across the deploy artefacts.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. In particular, honour verbatim:

- The **three-section spine** — `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations` — in that order, each equally prominent, none subordinated.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding scheme (`C1`, `H1`, `M1`, `L1`).
- The sub-header requirements inside Sections 2 and 3, the Context Loading Procedure (including the open coordination-note sweep and the AVL terminal-state checkpoint), the Lesson Alignment Verification, and the final `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Do not re-state or re-derive the base template's output-format scaffold here — it is loaded via this reference. The sections below ADD Phase-7-specific focus areas on top of that spine; they do not replace it.

## Phase 7 tasks under review

Two standard tasks plus this review:

- **ms-7-1** (PostHog event hooks) — `deviation` documentation variant; `requires_human_review: false`. One prescribed lesson: `spec-assumption-verification` (the A5 reconciliation). Check its deviation records (likely: the PostHog loader choice, event naming, any `privacy.astro` reconciliation edit).
- **ms-7-2** (OG images + sitemap + robots + netlify) — `deviation` documentation variant; `requires_human_review: false`. No prescribed lessons. Check its deviation records (expected: the SVG+sharp one-shot OG approach, the robots endpoint-vs-static choice, the `sharp` devDependency).

Load each task's task-creation-result, generator/evaluator/documentation handoffs, progress session, and manifest per the base template's Context Loading Procedure.

The authored surface: `marketing-site/src/lib/analytics/*` (new) + a `BaseLayout.astro` wiring + `src/env.d.ts` types (ms-7-1); `marketing-site/astro.config.mjs` (sitemap integration added), `marketing-site/public/og/*.png` + `scripts/build-og-images.mjs` (new), `src/pages/robots.txt.ts` (new), `marketing-site/netlify.toml` (new), per-page `ogImage` props, and the `sharp` devDependency (ms-7-2).

## Phase-7-specific focus areas (fold into Section 1 findings + the appendix below)

Prioritise:

- **Inert-without-key contract** (the acceptance criterion) — the analytics module short-circuits BEFORE any network/script-injection/global mutation when `PUBLIC_POSTHOG_KEY` is absent. A module that loads PostHog and then declines to send is NOT inert — a High finding. Re-verify in the browser (zero analytics requests with no key), do not trust the handoff table alone.
- **PUBLIC_-prefix correctness** — the key is read client-side as `import.meta.env.PUBLIC_POSTHOG_KEY`; a bare non-`PUBLIC_` read resolves to `undefined` in the browser (silently permanently inert, which would also fail the with-key path). Confirm the prefix.
- **Cookieless config ↔ Privacy-Notice (A5) reconciliation** (`spec-assumption-verification`, weight 3) — the init config honours every claim the ms-5-1 Privacy Notice makes ("Analytics, without cookies": no cookies → `persistence: 'memory'`; EU region → EU host; IP off). Re-verify cookieless-with-a-test-key in the browser (no cookie set). A config contradicting the written notice (and the notice left unchanged) is a High finding — the fix is in the code, not by weakening the notice. A5 stays Pending (live-data validation is genuinely deferred to the follow-up spec); A5 flipped to Confirmed here is a finding.
- **Outbound detection is swap-safe** — the outbound wp.org listener compares the anchor host to `wpOrgUrl`'s resolved host (via `new URL`), not a match on the `.invalid` placeholder literal. A placeholder-literal match silently breaks on the real-domain swap — a finding.
- **Sitemap excludes /article** — `@astrojs/sitemap` is wired alongside the build-kit-zip integration (not replacing it); the emitted `dist/sitemap-index.xml` lists the four live routes and does NOT list `/article` (hidden/`noindex` via `SHOW_ARTICLES=false`). A sitemap advertising the hidden route is a High finding; a silently-empty sitemap (`site` unresolved) is a High finding.
- **OG images** — each live page (Home, Starter kit, How it works, Compare) carries an `og:image` resolving to an existing 1200×630 committed PNG under `public/og/`; the PNGs are static artefacts produced by the one-shot `scripts/build-og-images.mjs` (NOT a build-time generator wired into `astro build`); `sharp` is declared as a devDependency. Confirm the hidden `/article` carries no custom OG.
- **Single-swap-point discipline** — the robots `Sitemap:` line derives the host from `site`/`Astro.site`, not a hardcoded domain; `netlify.toml` carries no hardcoded domain, no Netlify adapter, no SSR runtime, no secrets/account IDs. A hardcoded domain anywhere is a finding (it breaks the spec's load-bearing single-swap-point principle).
- **Deploy-ready, not live-wired** — confirm nothing in this phase wires a live PostHog key, a real Netlify account, or a real domain; the artefacts are present and inert/placeholder-driven. Live wiring is explicitly the follow-up spec's.
- **Open coordination notes** — confirm the carried notes are honoured and still correctly stated: the A5 analytics-posture note stays OPEN (owner: the follow-up live-wiring spec), now annotated that ms-7-1 reconciled the code side; the ZIP-commit-at-extraction note stays OPEN owned by Phase 8; the kit README wp.org-URL manual-swap note stays OPEN owned by the wp.org-publication spec.

## Phase 7-Specific Analyses (appendix — after Section 3, before the Recommendation)

Add this appendix under a single `## Phase 7-Specific Analyses` header, per the base template's appendix pattern. Keep the three-section spine dominant; it does not compete with the spine.

### Appendix A — Instrumentation & Deploy-Readiness Audit

Independently verify and record:

- **Build green**: `cd marketing-site && npm run type-check` and `npm run build` pass; `npm run test` (voice gate over the BaseLayout + per-page edits) green.
- **Inert-without-key (browser)**: with no key, preview + agent-browser → zero analytics network requests on load and on Download/wp.org clicks; read the module to confirm the guard short-circuits before the library load. Locate the preview server by port; tear it down after.
- **Cookieless-with-test-key (browser)**: with a throwaway `PUBLIC_POSTHOG_KEY`, confirm the three events fire with their stable names, the outbound detection is host-based, and NO cookie is set.
- **A5 reconciliation**: map each Privacy-Notice cookieless claim to the honoured init option; confirm A5's terminal state is honest (Pending, code-side reconciled).
- **Sitemap**: `dist/sitemap-index.xml` present; grep `dist/sitemap-*.xml` → `/article` absent, the four live routes present; the integration is additive to build-kit-zip.
- **OG images**: each live page's built HTML carries its `og:image`; every referenced `public/og/*.png` exists at 1200×630; the one-shot script produced them (not a build-time generator); `sharp` is a devDependency.
- **robots + netlify**: built `dist/robots.txt` carries the `Sitemap:` line with the `site`-derived host (not hardcoded); `netlify.toml` is well-formed (`command`/`publish`, and NO `base = "marketing-site"` — it deploys as its own repo root), no adapter, no secrets.

Verdict: MET / UNMET for "PostHog hooks are present and no-op without a key; `netlify.toml` is present; sitemap/robots/per-page OG images are present; no live account wiring".

## Recommendation

Close with the base template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and rationale. An UNMET on the appendix (a red gate, an analytics request without a key, a cookie set by analytics, a config contradicting the Privacy Notice, a placeholder-literal outbound match, a sitemap listing `/article` or silently empty, a missing/mis-sized OG PNG, a hardcoded domain in robots/netlify, a Netlify adapter, or a dishonest A5 flip) is REQUEST_CHANGES-or-BLOCK material rather than a deferrable Low — these are acceptance criteria and Phase 8's isolated-build + extraction depends on the build staying green and self-contained. Note separately, as matters for the human-decision gate rather than code findings: the OG-image production approach (SVG+sharp one-shot — the human may call a visual redo if the cards are below bar) and the robots endpoint-vs-static choice, both sanctioned deviations from the plan's literal wording; and confirm the still-open coordination notes should remain open. Save the report to the output path above.
