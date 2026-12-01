# Human Decision — ms-7-review (Phase 7: Instrumentation + deploy-readiness)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread (not a subagent): read the Phase 7 review report at `.context/praxis/specs/marketing-site/reviews/phase-7-review.md`, present its three sections to the human across the three sequential decision gates below, and record the human's answers in the human-decision handoff. Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics; this file adapts it to Phase 7.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings grouped by severity, plus the Phase-7 appendix verdict (Instrumentation & Deploy-Readiness Audit) since it gates the phase's acceptance criteria:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]
- **Appendix A (instrumentation & deploy-readiness) verdict** — [MET / UNMET]

Options: **APPROVE** (no code issues need fixing now), **REQUEST_CHANGES** (proceed to review-fix; "fix all" means every severity including Low), or **BLOCK** (critical issues; the most relevant task is marked `failed`). An UNMET on the appendix (a red gate, an analytics request without a key, a cookie set by analytics, a config contradicting the Privacy Notice, a placeholder-literal outbound match, a sitemap listing `/article` or silently empty, a missing/mis-sized OG PNG, a hardcoded domain in robots/netlify, a Netlify adapter, or a dishonest A5 flip) is REQUEST_CHANGES-or-BLOCK material rather than a deferrable Low — these are acceptance criteria and Phase 8's isolated-build + extraction depends on the build staying green and self-contained.

**Phase-7 maker-visible decision points.** Both ms-7-1 and ms-7-2 are `requires_human_review: false`, but Phase 7 carries two sanctioned deviations from the plan's literal wording and one deferred-assumption disposition worth your explicit sign-off — read them now and either accept or raise a REQUEST_CHANGES with specifics:

- **OG-image production approach** — the plan said "hand-made static PNGs"; because a coding agent cannot hand-draw and build-time generators (satori/og-canvas) were rejected as fragile, the images are authored as one SVG per live page and rasterized once via a `sharp` one-shot script, committed as static PNGs. This is the one visual-quality latitude point — if the cards are below bar, call a visual redo here (REQUEST_CHANGES on the OG images). Otherwise confirm the approach.
- **robots.txt as an endpoint, not a static file** — the plan said static `public/robots.txt`; it was authored as a `robots.txt.ts` endpoint deriving the domain from `site`, to honour the single-swap-point principle (a static `Sitemap:` directive would hardcode the domain). Confirm the endpoint is what you want.
- **A5 disposition** — assumption A5 (cookieless PostHog stores/reads nothing on-device) stays **Pending**: this phase reconciled only the code side (the init config honours the Privacy Notice's cookieless claims, verified cookieless-with-a-test-key); live-data validation is genuinely the follow-up live-wiring spec's. Confirm you accept A5 staying Pending with the code side reconciled (not flipped to Confirmed).

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings / which decision>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges) — or "None". (Likely candidates: `spec-assumption-verification` applied as a cross-surface code-↔-written-prose reconciliation (the analytics config vs the Privacy Notice) is a slightly different shape than its usual source/route verification — if the reviewer recommends capturing that facet, surface it. A new lesson on the inert-by-default / config-gated third-party-script pattern, or on the client-side `PUBLIC_`-prefix env trap in Astro, may be worth recording if the reviewer judges it recurring.)

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations (pattern additions, modifications, deprecations) — or "None". (Likely candidates: the `self-contained-astro-subpackage` sub-profile has now been re-applied across Phases 1–7 and may be at the threshold for promotion to a standalone sibling file (`templates/generator/isolated-astro-subpackage.md`) per its own promotion note — the reviewer should judge whether Phase 7 is the third-distinct-sub-package trigger or still the same two sub-packages. A deploy-config or third-party-script-integration generator variant may be worth noting if the reviewer sees recurrence.)

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK triggers the review-fix step; Decision 2/3 Approve/Modify entries are applied inline by review-fix (lesson-index and template-catalogue edits happen regardless of the code-fix decision). The documentation step always runs afterward to record the outcome and close the review task. "Fix all" in any decision means every item in that category.
