# Human Decision: Full-Spec Review — in-plugin-docs (ipd-review-full)

This step pauses the pipeline for human review of the whole `in-plugin-docs` spec at closure. The orchestrator runs it in the main conversation thread (not a subagent) and presents the review report findings across three sequential decision gates. Adapt `.context/praxis/templates/review/human-decision.md`; keep all three gates intact. Complete all three before proceeding.

Read the review report at `.context/praxis/specs/in-plugin-docs/reviews/full-spec-review.md` and populate the placeholders below from it before presenting. Present Appendix A's closure dispositions alongside Decision 1 so the human sees the deferred-trigger and AVL disposition when voting.

---

## Decision 1: Code Findings

Present Section 1 findings grouped by severity, then take a verdict.

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Watch specifically for the load-bearing closure findings: the end-to-end substrate data flow (every one of the five surfaces reaching its docs URL through `sek_docs_url(DocsLinks::x())`, no hardcoded slug or domain); the single-source-of-truth criteria (base URL in exactly one place, each slug in exactly one `DocsLinks` method); the free-plugin ONE-hit vs premium ZERO-hit hardcoded-URL sweep semantics (the free `SEK_DOCS_BASE_URL` definition is the one legitimate hit, NOT a finding); the version-bump self-deactivation enabling code (both version constants at `1.1.0`, the duplicate-by-design gate untouched); `dist/` byte-identical (PHP-only); voice-ban closure and per-plugin text-domain separation across both plugins; the shared editor-tips factoring with the MetaBox tab unregressed; the dual-write sweep (all five `reviews/phase-{N}-review.md` present); and confirmation both PHPUnit suites ran (`premium-suite-default-test`).

Also present Appendix A's closure dispositions when taking this verdict: the two deferred review triggers (the `http://localhost:4321/` base URL awaiting a pre-publish swap; the slug-re-verification trigger already exercised) recorded as deferrals not findings, and the AVL A1-A5 Pending-by-design disposition.

**Options:**
- **APPROVE** — the spec is coherent and complete; no code issues need fixing. Continue past review-fix to documentation, which closes the review and sets `next_task: ipd-final`.
- **REQUEST_CHANGES** — issues need fixing now; continue to review-fix. "Fix all" means every severity including Low.
- **BLOCK** — fundamental problems undermining the spec's goals; mark the most relevant task `status: failed`; documentation still records the blocked state.

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally scoping which findings), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present Section 2 lesson recommendations, or "None".

- [list each recommendation, or "None"]

For each: **Approve** / **Modify** (specify) / **Skip**. If none, respond `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3 template catalogue recommendations, or "None".

- [list each recommendation, or "None"]

For each: **Approve** / **Modify** (specify) / **Skip**. If none, respond `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in this step's handoff so the routing is explicit. The orchestrator routes:
- Decision 1 REQUEST_CHANGES / BLOCK → review-fix step for code remediation.
- Decision 2 / Decision 3 Approve/Modify entries → review-fix applies the lesson-index / template-catalogue edits inline.
- Decision 1 APPROVE with no lesson/template changes → skip review-fix, go straight to documentation.

Note for the review-fix step: this handoff carries the settled scope. The review-fix template was written to scope with the human itself; here the scoping is already decided, so review-fix should honour this handoff's recorded decisions rather than re-asking.

## Closure-Phase Sidebar (Live-Regression Closure Verification): NOT APPLICABLE

The base template's Closure-Phase Sidebar applies only when the spec under review contains live-site reproduction work — a task whose acceptance criterion was "validate against named live-site post(s) with DO-NOT-REVERT markers" and whose browser gate was `agent-browser` against named live posts rather than synthetic Playwright fixtures. `in-plugin-docs` contains no such task: the browser gate throughout was agent-browser Help-dropdown / hub-page / inline-link spot-checks on the free and premium docker sites, not a named-live-post regression surface. There is therefore no deferred live-regression verification to resolve at this gate, and no Appendix-C-style live-verification deferral will appear in the review report. Do not withhold APPROVE waiting for a live-regression pass that this spec's testing strategy never required. (The genuinely-open item — the pre-publish `SEK_DOCS_BASE_URL` swap — is a deferred review trigger recorded in Appendix A, not a live-regression deferral; it is expected to remain open at closure and is not a blocker.)
