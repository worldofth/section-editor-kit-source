# Human Decision — ms-6-review (Phase 6: Starter-kit ZIP subsystem)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread (not a subagent): read the Phase 6 review report at `.context/praxis/specs/marketing-site/reviews/phase-6-review.md`, present its three sections to the human across the three sequential decision gates below, and record the human's answers in the human-decision handoff. Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics; this file adapts it to Phase 6.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings grouped by severity, plus the Phase-6 appendix verdict (Kit-Packaging & Activation Audit) since it gates the phase's acceptance criteria:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]
- **Appendix A (kit-packaging & activation) verdict** — [MET / UNMET]

Options: **APPROVE** (no code issues need fixing now), **REQUEST_CHANGES** (proceed to review-fix; "fix all" means every severity including Low), or **BLOCK** (critical issues; the most relevant task is marked `failed`). An UNMET on the appendix (a red or hard-failing build, a shell-string subprocess call, a dirty theme tree after build, a committed ZIP, a missing Sage `public/build/`, a banned term in the README, a missing §5 item, an MIT/GPL conflation, an unwired/unresolved Download CTA, or a dishonest A1 terminal state) is REQUEST_CHANGES-or-BLOCK material rather than a deferrable Low — the ZIP is the site's primary conversion and an acceptance criterion, and Phase 7/8 depend on the build staying green and extraction-tolerant.

**ms-6-1 maker-visible decision points (requires_human_review: true).** ms-6-1 was flagged for human review. This is the gate to sign off on its maker-visible decisions — read them now and either accept or raise a REQUEST_CHANGES with specifics:

- The **plugin-distribution gap** is maker-accepted: the kit is knowingly non-functional until the SEK plugin is on wp.org; the README documents the manual install via a placeholder URL. Confirm you still accept this posture.
- The **pre-built-Sage decision** (ship Sage's `public/build/` so it renders on activation with the build step optional) — confirm, in light of the A1 activation evidence (or the grounded fallback if docker was unavailable).
- The **build-vs-extraction guard** (the astro build-hook regenerates the ZIP in the monorepo but skips gracefully when theme sources are unreachable, so Phase 8's standalone build stays green) — confirm the approach is what you want, since it shapes Phase 8.
- The **Sage pre-build isolation + any freshness-skip** — ms-6-1 builds Sage in a throwaway copy (never in the committed theme) and may add a freshness-skip so repeat builds are cheap. Confirm the review verified the committed theme tree ended byte-clean after a build, and that any freshness-skip still leaves a valid ZIP in both `public/downloads/` and `dist/downloads/`. This is the latitude point most likely to be corner-cut (building in place "just once"), so it is called out for your explicit sign-off.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings / which decision>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges) — or "None". (Likely candidates: `fixture-isolation-for-round-trip-tests`, `subprocess-injection-via-args-array`, or `host-vs-container-path-discipline` applied to a new surface (a Node packaging script + a docker theme-activation check) and may warrant a sharpening or a weight note; `enumerate-then-reconcile-for-completeness-contracts` was load-bearing on a NON-gated artefact (the kit README) for the first time — if the reviewer recommends capturing the "manual sweep where the automated gate cannot reach" facet, surface it.)

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations (pattern additions, modifications, deprecations) — or "None". (Likely candidates: a `generator/` Node-build-script variant (the ms-6-1 shape — `git ls-files`-driven packaging, args-array subprocess discipline, throwaway-copy build isolation, generated-artefact gitignore — is distinct from the content/astro shapes and may recur); and the content-authoring shape (empty `context[]` + runtime-read list + per-item content checklist + enumerate-then-reconcile sweep) has now recurred across ms-4-1 / ms-5-1 / ms-6-2 and may be ripe for promotion to a named `generator/` content-authoring variant.)

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK triggers the review-fix step; Decision 2/3 Approve/Modify entries are applied inline by review-fix (lesson-index and template-catalogue edits happen regardless of the code-fix decision). The documentation step always runs afterward to record the outcome and close the review task. "Fix all" in any decision means every item in that category.
