# Human Decision — skt-review-full (Full-spec review)

This step pauses the pipeline for human review of the closure full-spec review. It runs in the **main conversation thread**, not a subagent — the orchestrator reads `handoffs/review-result.md` (the full-spec review report at `reviews/full-spec-review.md`), presents the findings across three sequential decision points, and records the human's responses. This prompt **adapts** `.context/praxis/templates/review/human-decision.md` — follow its three-gate structure and response formats verbatim; the notes below are the skt-closure bindings.

Complete all three decisions before the orchestrator routes.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity (Critical / High / Medium / Low). Because this is a closure review with six Phase-999-specific appendices, surface the appendix verdicts alongside the findings, with provenance:

- **Appendix A — Dual-Write Retroactive Sweep**: all nine `reviews/phase-{1,2,3,4,5,6,6.5,7,8}-review.md` present? (expected PASS; note `meta.phases` includes the fractional 6.5 sub-phase, so nine files are the contract, not eight).
- **Appendix B — Cross-Engine Parity & Preview-Seam / Free-Tier Self-Consistency**: the thirteen-pair (twelve sections + `cta`) byte-parity between `starterkit` (Sage) and `starterkit-classic` (PHP); the preview seam (callView classic branch + full-page `load_template` branch + render-mode filter + five-part traversal gate) coherent unit->live with the Sage path unregressed; the nine freed field types + ported shortcode route present in free with `global-section` still premium; the runtime Maps-key path shipping no key.
- **Appendix C — Acceptance-Criteria Closure Re-Affirmation**: present the AC table verdicts verbatim even when all MET, with the concrete evidence per criterion.
- **Appendix D — Rename-Completeness & Portability Residue**: the inventory-independent `fieldwork*` distinct-token reconcile — zero theme-slug/dir/constant/handle/test/config residue after the skt-8-1 rename, only the fictional "Fieldwork Studio" demo-company copy surviving; and the explicit note that the copy-and-own themes are project-bound teaching artefacts, so cross-project portability is not the frame.
- **Appendix E — Live-Deployment Standing Verdict (per site)**: for BOTH free (starterkit-classic) and premium (starterkit Sage) — still standing, theme active, importer-seeded (non-empty `_sek_data`, zero residual `@@` tokens), all twelve sections rendering (STYLED on premium), A4 static-map no-key parity live. agent-browser is the gate, NOT Playwright.
- **Appendix F — AVL Closure Disposition**: present verbatim — **all nine rows A1-A9 Confirmed** on genuine live/test evidence. Frame the fully-closed AVL as the EXPECTED, CORRECT closure outcome (this spec's assumptions were validated live across Phases 2/3/5/6/8, not deferred). The guard to watch here is the INVERSE of a spec that closes with Pending rows: a row recorded Confirmed on **paper-only** evidence that no live or test artefact actually backs would be a finding — that overclaim, not the Confirmed status itself, is what to weigh.

Also call out the **green-gate closure evidence** the review captured (`make test` for BOTH PHPUnit suites, `type-check`, `lint`, `test`, `build:free`, `build:premium`, `lint:config` at HEAD) and the **deviation disposition** (`meta.deviation_tracking.current_count: 0` — every recorded deviation is `budget_counted: false`; note the `tasks_with_deviations` meta list is stale, so present the review's RECONCILED deviating-task count against the actual per-task `deviations:` arrays, not the meta list's eight; the review assessed whether that uncounted classification is honest or whether any real scope expansion was mislabelled to keep the counter at zero) so the human can weigh whether any budget-counted-false deviation was actually silent scope drift, and whether the meta-counter drift is worth a bookkeeping fix.

**Closure-Phase Sidebar (Live-Regression Closure Verification): APPLICABLE.** The base human-decision template carries a closure-phase sidebar for specs whose acceptance rested on live-site verification through `agent-browser` (not Playwright against synthetic fixtures). This spec qualifies in spirit: Phase 8's deliverable is TWO STANDING live sites (free `starterkit-classic`, premium `starterkit` Sage), and `agent-browser` was the browser-gate throughout (lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 4). Before issuing the Decision-1 verdict, resolve the live verification by choosing one of:

- **(a) Run the live agent-browser spot-check now** — bring the sites up if needed (`make up SITE=free` / `make up SITE=premium`; check `make isAccessible SITE=free`/`SITE=premium`), navigate each showcase page via `agent-browser`, confirm the twelve sections render (styled on premium), the importer content is present with zero residual `@@` tokens, and the static-map card renders network-free — then record the outcome inline in the Decision-1 rationale (e.g. "Decision 1 APPROVE — live spot-check: both standing sites render all twelve sections; premium styled; zero `@@` residue; static-map network-free on both engines").
- **(b) Confirm the recorded skt-8-2/8-3 evaluator evidence is sufficient as the closure gate** — explicitly waive a fresh live pass with a one-line rationale (e.g. "Decision 1 APPROVE — live verification waived; skt-8-2/8-3 evaluator handoffs recorded both sites standing, seeded, and rendering, and Appendix E re-affirmed them from those handoffs").
- **(c) BLOCK on live verification** — withhold APPROVE until the live pass runs (request the human-decision step be re-dispatched after the operator confirms both sites behave as expected).

Do not silently APPROVE the closure review with an unresolved live-verification deferral — record the (a)/(b)/(c) choice in the Decision-1 rationale so the closure audit trail is complete.

Respond with `APPROVE`, `REQUEST_CHANGES` (optionally scoping which findings), or `BLOCK`. "Fix all" means every severity — high, medium, and low.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations (or "None"). This spec was the framework's first cross-engine dual-theme parity exercise, its first theme-agnostic preview seam, and its first standing-live-deployment capstone, and it heavily exercised `cross-source-schema-parity`, `premium-suite-default-test`, `test-failures-never-out-of-scope`, `enumerate-then-reconcile-for-completeness-contracts`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `section-callsites-must-mirror-reconciliations-recursive-descent`, and `handoff-runtime-read` across phases — the review may recommend a weight adjustment, a summary sharpening, or a new lesson candidate (e.g. on the two-engine byte-parity discipline, the fixture-isolation-inversion for standing deployments, or the teaching-voice comment razor). For each recommendation, respond `Approve` / `Modify` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations (or "None"). Candidates the closure view may surface (from the Manifest Summary / Customisation Frequency analysis across all phases): whether the comment-only / behaviour-preserving phase profile that Phase 6.5 exercised six times warrants first-class status; whether any customisation that recurred across 3+ tasks should fold into a base template; whether the standing-live-deployment review shape (fixture-isolation inverted) is a reusable review-appendix pattern. For each recommendation, respond `Approve` / `Modify` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 `REQUEST_CHANGES`/`BLOCK` -> review-fix (code remediation); `APPROVE` -> straight to documentation. Decision 2/3 `Approve`/`Modify` entries -> review-fix applies the lesson-index and template-catalogue edits inline (these happen even on the APPROVE code path). All three decisions feed a single review-fix step; "fix all" in any decision means every item in that category. On `BLOCK`, the documentation step marks the most relevant task `failed` and records the blocked state, and the advance of `current_phase` and `next_task` is withheld. On `APPROVE` (or successful REQUEST_CHANGES remediation), the documentation step advances `current_phase` 8 -> 999 and sets `next_task` -> `skt-final`. There is NO diagram-status flip in this spec's closure (no prescriptive diagram was authored).
