# Human Decision — ds-review-full

This step pauses the pipeline for human review of the full-spec review of `docs-site`. The orchestrator (this main conversation thread, not a subagent) reads this script and walks the human through three sequential decision gates. Complete all three before routing.

The review subagent produced a report covering all implementation phases (1, 2, 3, 4, 5, 6, 7, 8, 9, 9.5, 10, 11) plus the appendix `Docs-Site-Specific Analyses` with nine dimensions (D1–D9). The report is at:

- `.context/praxis/specs/docs-site/reviews/full-spec-review.md` (canonical)
- `tasks/ds-review-full/handoffs/review-result-1.md` (per-task handoff)

Both paths contain the same content; either is acceptable as the read target.

Before presenting Decision 1, surface the nine appendix verdicts inline so the human reads them alongside the severity-bucketed code findings. Each dimension's findings route into Section 1 (Code), Section 2 (Lessons), or Section 3 (Templates) by severity — present the appendix as context, not as a separate decision.

---

## Appendix Verdicts (Context for Decision 1)

Quote each appendix dimension's verdict verbatim from the review report:

- **D1 — Acceptance-criteria coverage**: the coverage table verdict across the seven closure criteria. Likely most Met; the Netlify/custom-domain criterion may be Partially Met (deploy verified, custom domain deferred).
- **D2 — Assumption Validation Log final-status sweep**: per-row status for A1–A5. A3 may warrant a Refined→Confirmed advance if the production deploy verified.
- **D3 — Drift-resistance / generator integrity (LOAD-BEARING)**: 43 fragments from the committed schema, freshness discipline, every-field-type-has-a-page completeness, include-not-copy. Critical if any field type lacks a page or `_generated` was hand-edited.
- **D4 — Screenshot-manifest two-way index + reproducibility**: present/non-empty PNGs, no orphaned records or unregistered embeds, no shot deferred at closure.
- **D5 — Product-tier badge discipline**: the recurring build-flag/gating/licensing leak surface — clean at HEAD or not.
- **D6 — Live getting-started validation + fixture isolation**: A4 live evidence + two-part fixture isolation + closure-time git cleanliness. See the Closure-Phase Sidebar below.
- **D7 — Mixed-phase product-code (Phase 10)**: ds-10-1 gate + PHPUnit, ds-10-6 CLI rename + cli-test, ds-10-review M1 UsageIndexer, ds-10-7 REST-page removal; JS bundle gates run only if root `src/**` was implicated.
- **D8 — Spec fidelity + deviation-budget reconciliation**: home-page out-of-scope supersession; Implementation-Phases table (9.5/10/11 rows); deviation-counter accuracy.
- **D9 — Coordination-note closure + dual-write sweep**: the `[ds-9-1 → domain-binding]` note is expected to be legitimately still open (domain unpurchased → carry to follow-up); a second `[ds-10-5]` note (a free-showcase PHP deprecation-banner from the docker image, unrelated to SEK; committed images are clean) is a close-not-carry (flip to `closed`, nothing deferred); all twelve canonical phase-review docs present. Expect the report to surface two live `(open)` tokens with different dispositions — carry-forward vs close-in-place.

When presenting findings under Decision 1, group by severity (Critical / High / Medium / Low) and cite the dimension(s) that surfaced each (e.g. "H1 [from D4]: `mass-migration-apply-all` shot present but no page embeds it").

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Present them below, then the human responds.

**Findings from the review report:**

- **Critical (C)** — [list critical findings with IDs + short descriptions, or "None"]
- **High (H)** — [list, or "None"]
- **Medium (M)** — [list, or "None"]
- **Low (L)** — [list, or "None"]

For each finding, note which appendix dimension surfaced it.

### Options for Decision 1

**APPROVE** — No code issues need fixing. The pipeline proceeds past the review-fix step; the documentation step closes the task as passed and the orchestrator dispatches `ds-final`.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work (or captured in `follow-up.md` by review-fix if Decision 2/3 require it)
- The drift-resistance anchor (D3 generator integrity + completeness) is verified sound
- The product-tier badge discipline (D5) is clean at HEAD
- The live-verification deferral (D6, below) is resolved

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step.

Use when:
- High-severity findings exist that should be addressed before closure
- Spec amendments are needed (e.g. AVL row closures per D2; adding phases 9.5/10/11 to the Implementation-Phases table per D8; the deviation-counter reconciliation per D8)
- `follow-up.md` should be authored for deferred work (e.g. the domain-binding + sitemap carry-forward per D9; REST security hardening per D7)

Note: "Fix all" means every severity — High, Medium, AND Low. Do not skip lows unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked `status: failed`. Human intervention is required before the pipeline can continue.

Use when:
- D3 surfaces a field type with no reference page, or a hand-edited `_generated` fragment (the drift-resistance thesis is broken at HEAD)
- A canonical gate (`docs-build`, `docs-test`, `docs-type-check`, `make test`, `cli-test`) is red at HEAD, or `make test` skips the premium suite
- D6 finds non-empty `git status -- site/` at closure time (a throwaway fixture leaked)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g. "REQUEST_CHANGES: fix all + apply the D2 AVL closures + add phases 9.5/10/11 to the spec.md table + author follow-up.md for the domain-binding carry-forward")
- `BLOCK` — with a brief explanation of which gate / anchor is broken

---

## Closure-Phase Sidebar: Live-Regression Closure Verification

This sidebar applies here: `docs-site` contains live-site reproduction work — the getting-started walkthrough was validated via `agent-browser` against `starterkit-classic` (A4), the Phase-10 edit-screen-takeover gate (ds-10-1) was validated against the live premium docker site, and the Phase-11 Mass Migration captures (ds-11-2) were seeded and shot live. The review report's D6 will typically surface the live-verification as a deferral for the human-decision step to resolve.

Before issuing the Decision 1 verdict, resolve the deferred live verification by choosing one of:

- **(a) Run the live agent-browser verification now** — bring up the relevant docker stack, exercise the surface, and record the outcome inline in the Decision 1 rationale. Concrete surfaces worth a spot-check: the free-showcase getting-started flow (a throwaway section appears in the picker and renders); the ds-10-1 opt-in behaviour (an unconfigured post type keeps its native editor); the premium Mass Migration interface matching the ds-11-2 captures. Revert any fixture edit and confirm `git status --porcelain -- site/ docker/` is empty afterward.
- **(b) Confirm the recorded evidence is sufficient as the closure gate** — waive the live re-run with a one-line rationale (e.g. "Decision 1 APPROVE — the ds-5-1 / ds-10-1 / ds-11-2 recorded agent-browser evidence is the closure-time pin; live re-run waived, the captures and evidence logs corroborate at HEAD").
- **(c) BLOCK on live verification** — withhold APPROVE until a live pass runs.

Do not silently approve a closure-phase review with an unresolved live-verification deferral — the deferral becomes a permanent gap in the audit trail. Reference: lesson `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4).

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons, weight adjustments, summary rewrites, deprecations, or merges.

Present each recommendation from the review report. For each, the human responds with Approve / Modify / Skip.

**Lesson recommendations from the review report:**

- [list each recommendation, or "None — proceeding"]

The reviewer may surface weight-promotion candidates (e.g. `capture-evidence-verified-not-re-run-for-asset-gates` or `enumerate-then-reconcile-for-completeness-contracts` after repeated applications across this spec) or a summary refinement. "No new lessons recommended — proceeding" is a likely and valid outcome for a docs-heavy spec whose lessons are well-established.

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change weight to N / change summary to "..."
L3: Skip
```

Or, if none surfaced: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns, modifications, or deprecations.

Present each recommendation from the review report. For each, the human responds with Approve / Modify / Skip.

**Template catalogue recommendations from the review report:**

- [list each recommendation, or "None — proceeding"]

The reviewer may consider whether a docs-content-authoring or capture-orchestration generator pattern recurred across 3+ tasks and should be codified. "No template recommendations — proceeding" is a valid outcome.

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope to X only / change template path to Y
T3: Skip
```

Or, if none surfaced: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes:

- **Decision 1 APPROVE** → review-fix is SKIPPED; documentation runs and closes `ds-review-full` as passed; `next_task` advances to `ds-final`.
- **Decision 1 REQUEST_CHANGES** → review-fix runs with the approved scope from Decisions 1 + 2 + 3 combined; documentation runs after; closure pending the review-fix outcome.
- **Decision 1 BLOCK** → review-fix is SKIPPED; documentation runs with `task_status_intent: failed`; `ds-review-full` marked failed; the orchestrator surfaces the blocking finding and halts; `ds-final` does not dispatch.
- **Decision 2 Approve/Modify entries** → review-fix applies lesson index edits (always inline, regardless of the Decision 1 path).
- **Decision 3 Approve/Modify entries** → review-fix applies template catalogue updates (always inline, regardless of the Decision 1 path).

All three decisions feed into a single review-fix step when REQUEST_CHANGES is chosen. "Fix all" in any decision means every item in that category, regardless of severity or scope.

Closure-phase-specific routing:

- If Decision 1 REQUEST_CHANGES includes spec amendments (D2 AVL row closures, D8 Implementation-Phases table rows, D8 deviation-counter reconciliation), review-fix authors them and the documentation step's AVL final-status sweep catches any row still not closed.
- If Decision 1 includes `follow-up.md` authoring, review-fix writes `.context/praxis/specs/docs-site/follow-up.md` capturing each deferred item (likely: the custom-domain binding + `astro.config.mjs` `site` + sitemap emission per D9; REST security hardening per D7's `plans/rest-security-hardening.md` pointer). `ds-final`'s generator reads it but does NOT reference deferrals in the `completed.yaml` summary — deferrals belong to a successor spec, not this spec's closure record.
