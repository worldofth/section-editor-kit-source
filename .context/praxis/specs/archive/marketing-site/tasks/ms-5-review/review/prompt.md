# Review: ms-5-review — Phase 5 (Legal / policy layer)

You are conducting the single-phase code review of Phase 5 of the `marketing-site` spec.

- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`
- Phase number: `5`
- Phase title: Legal / policy layer
- Report output path: `.context/praxis/specs/marketing-site/reviews/phase-5-review.md` (or `phase-5-re-review.md` if a prior report exists)

Phase 5 authors the legal layer: a Privacy Notice page, a Terms/Legal notice page, and a footer maker-identity + legal-links block. It is a small, content-authoring phase (two new pages + one additive footer edit), so the review centres on legal-content completeness against research §4/§5, brand-voice conformance, and scope discipline — not on rendering mechanics or interaction.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. In particular, honour verbatim:

- The **three-section spine** — `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations` — in that order, each equally prominent, none subordinated.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding scheme (`C1`, `H1`, `M1`, `L1`).
- The sub-header requirements inside Sections 2 and 3, the Context Loading Procedure (including the open coordination-note sweep and the AVL terminal-state checkpoint), the Lesson Alignment Verification, and the final `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Do not re-state or re-derive the base template's output-format scaffold here — it is loaded via this reference. The sections below ADD Phase-5-specific focus areas on top of that spine; they do not replace it.

## Phase 5 tasks under review

One standard task plus this review: ms-5-1 (author Privacy Notice + Terms/Legal notice pages + footer identity). Load ms-5-1's task-creation-result, generator/evaluator/documentation handoffs, progress session, and manifest per the base template's Context Loading Procedure. ms-5-1 uses the deviation documentation variant — check its deviation records specifically (the likely ones: a `src/config/urls.ts` maker-contact export, any Footer edit beyond a minimal additive block, and any `BANNED_TERM_ALLOWLIST` addition for a proper noun such as "Custom Post Type").

The authored surface: `src/pages/privacy.astro` (new), `src/pages/terms.astro` (new), `src/components/sections/Footer.astro` (edited), and optionally one additive `src/config/urls.ts` export. The content contract is research §4 (per-page checklists) + §5 (MIT/GPL split).

## Phase-5-specific focus areas (fold into Section 1 findings + the appendix below)

Prioritise:

- **Privacy Notice completeness** — against research §4: PostHog/Netlify/Cloudflare named as processors; legitimate-interests basis; retention period; ICO complaint rights; the cookieless statement folded in (no cookies for analytics; server-side rotating hash); Cloudflare strictly-necessary cookie (`__cf_bm`) disclosure; an honest transfer posture (a no-international-transfer line if the EU region is committed to). A missing named acceptance item is a finding, not a nitpick — these are the spec's legal acceptance criteria.
- **Terms/Legal completeness + license correctness** — the download license reads **MIT** and is scoped to the kit download; the plugin's **GPL** license is named and kept **distinct** (separately distributed from wp.org, not bundled into or auto-installed by the kit — this respects the open coordination note). A conflation of MIT/GPL, or copy that claims the kit ships/auto-installs the plugin, is a finding. No-warranty / limitation-of-liability, external-link disclaimer, and maker identity + contact are present.
- **Footer** — the maker-identity + contact line and the `/privacy` + `/terms` links render as **default** content (present on every page, not gated behind the per-page `links` slot). The existing wordmark, `links` slot, and `Get the starter kit` button are intact; the static-subset idiom is preserved (no `className`/`class:list`/`{expr}`/`client:*` introduced).
- **Human-legal-review flag surfaced** — ms-5-1 is `requires_human_review: true`; the license + no-warranty clauses are flagged for human legal review. Confirm the flag was actually raised in the handoff / progress session and is routed to this review's human-decision gate — NOT silently passed. You verify presence + voice + scope; you do NOT certify the clauses' legal adequacy (that is the human's call at the decision gate).
- **Voice gate integrity + completeness (independent re-enumeration)** — `marketing-test` is green and honestly green: the em-dash gate is intact (absolute, no em-dash allowlist added) and any `BANNED_TERM_ALLOWLIST` additions target genuine proper-noun/utility collisions (e.g. "Custom Post Type") with inline reasons and a `context` anchor that is still a substring of its line — NOT banned legal prose excused via the allowlist. Do NOT certify from ms-5-1's reconciliation table; run your own inventory-independent per-stem distinct-token sweep (see Appendix A). This is the review-as-last-gate clause of `enumerate-then-reconcile-for-completeness-contracts` (weight 3).
- **Scope discipline + external-URL surface** — confirm the diff is limited to the two new pages, the Footer edit, and at most one additive `urls.ts` export. The other four pages, the component library, `BaseLayout`, `global.css`, `astro.config.mjs`, and `features.ts`/`SHOW_ARTICLES` are untouched; the legal pages do NOT set `noindex` (they are public). Run `rg 'https?://' marketing-site/src -g '!**/config/*'` and confirm zero hits — any external URL the legal copy or footer needs must live behind a `urls.ts` export. A hardcoded external URL, an indexed-off legal page, or an out-of-scope edit is a finding.

## Phase 5-Specific Analyses (appendix — after Section 3, before the Recommendation)

Add this appendix under a single `## Phase 5-Specific Analyses` header, per the base template's appendix pattern. Keep the three-section spine dominant; it does not compete with the spine.

### Appendix A — Legal-Layer Content & Conformance Audit

Independently verify and record:

- **Gate green + honest**: `cd marketing-site && npm run test` passes. Confirm the gate structure is unmodified except for sanctioned content-anchor allowlist additions: `rg -n 'BANNED_TERM_ALLOWLIST' -A40 marketing-site/src/lib/__checks__/no-emdash.test.ts` — every entry names a genuine proper-noun/utility collision with a reason; for each, Read the matched line and confirm the `context` anchor is still a substring of it. No em-dash allowlist exists.
- **Banned-term completeness re-enumeration**: per stem (`solution`, `page builder`, `component`, `block`, `custom`, `content type`, `seamless`, `frictionless`, `effortless`, `easy`, `simple`, `powerful`, `robust`, `disrupt`, `revolutionary`, `game-changing`, `innovative`, `smart`, `clever`), run `rg -oi '<stem>[a-z-]*' marketing-site/src/pages marketing-site/src/components marketing-site/src/layouts | sort -u` and reconcile every surviving distinct hit to an allowlist entry or a structural non-match (import `components/`, `block-padding`, `custom propert(y|ies)`). Any banned term in legal/footer prose with no valid allowlist entry is a finding. Em-dash: confirm zero literal U+2014 (author the sweep with the Unicode escape; make it self-signalling with a completion marker).
- **Privacy checklist (per item)**: read `src/pages/privacy.astro` and confirm each research §4 item is present (processors / legitimate-interests / retention / ICO rights / cookieless statement / Cloudflare cookie / transfer posture). Flag any absent item.
- **Terms checklist + license**: read `src/pages/terms.astro` and confirm MIT (scoped to the download), GPL named and kept distinct, no-warranty, external-link disclaimer, maker identity + contact. Flag any absent item or MIT/GPL conflation.
- **Footer**: read `src/components/sections/Footer.astro` and confirm the identity+contact line + both legal links render as default content, with the existing slot/button intact.
- **Scope-only + external-URL zero-sweep**: `git diff --stat` and a read of substantive hunks confirm in-scope edits; `rg 'https?://' marketing-site/src -g '!**/config/*'` returns zero.

Verdict: MET / UNMET for "the Privacy Notice and Terms/Legal notice pages exist, the footer carries maker identity + contact, the cookieless statement is present, and the kit download license reads MIT (kept distinct from the GPL plugin)".

## Recommendation

Close with the base template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and rationale. An UNMET on the appendix (a red or dishonestly-green gate, a banned term in prose, a missing legal acceptance section, an MIT/GPL conflation, a missing footer identity/legal link, a hardcoded external URL, or a silent out-of-scope edit) is REQUEST_CHANGES-or-BLOCK material rather than a deferrable Low — the legal layer is a launch-gating acceptance criterion and the voice gate guards the later copy-touching phases (6 kit READMEs, 7 OG/meta copy). Note separately, as a matter for the human-decision gate rather than a code finding, whether the license + no-warranty clauses still await human legal review. Save the report to the output path above.
