# Human Decision — ds-9-review (Phase 9: Changelog + consistency + deploy)

Recorded by the orchestrator from the main-thread decision gate. Source review report:
`.context/praxis/specs/docs-site/reviews/phase-9-review.md` (handoff: `handoffs/review-result-1.md`).

Reviewer's recommended verdict: **REQUEST_CHANGES**.

---

## Decision 1 — Code Findings

**Verdict: REQUEST_CHANGES — fix all.**

Scope: every finding, all severities.

- **M1 (Medium)** — Re-emit the four freshly re-carried coordination notes in `progress/session-023.md`
  as canonical per-item tokens on their own lines:
  - `COORDINATION-NOTE (open): [ds-9-1 → capture-top-up]` — `editor-inactive-fields-panel` +
    `premium-global-sections-list` deferred shots.
  - `COORDINATION-NOTE (open): [ds-9-1 → capture-top-up]` — `UsageIndexer.php` empty-data gap
    (`premium-section-usage-list` empty ranked table).
  - `COORDINATION-NOTE (open): [ds-9-1 → capture-top-up]` — ~17 admin PNGs carry the cosmetic
    `WP_DEBUG_DISPLAY` deprecation banner; re-shoot with `WP_DEBUG_DISPLAY=false`.
  - `COORDINATION-NOTE (open): [ds-9-1 → domain-binding]` — `astro.config.mjs` `site` unset; set once a
    real URL exists, rebuild, confirm `sitemap.xml`.
- **L1 (Low)** — Flip the three genuinely-closed `[→ ds-9-1]` tokens to `(closed: phase-9-review)`
  (`progress/session-019.md:60`, `progress/session-021.md:79`, `progress/session-021.md:80`) and
  reconcile the three superseded `[ds-4-2]` tokens (`progress/session-013.md:56,62,68`) so the ledger
  holds exactly one live token per still-deferred item.
- **L2 (Low)** — Handoff numeric slips (four→three premium badges; five→six importers). No site defect;
  do not echo the "four badges" figure forward. No source change required.

**Required post-fix verification:** re-run `rg -n 'COORDINATION-NOTE \(open\)'` across `progress/` and
`tasks/` and confirm the ledger greps clean (exactly one live token per still-deferred item, all four
ds-9-1 re-carries present) before ds-review-full.

## Decision 2 — Lessons

**Approve.** Summary rewrite of `enumerate-then-reconcile-for-completeness-contracts`: make explicit
that a completeness contract is satisfied only when the reconciliation lands in the **durable greppable
artefact** the downstream consumer scans, not merely in prose narrative. No new lessons, no weight
changes.

## Decision 3 — Template Catalogue

**Approve both.**

- **Rec 1 (high)** — `templates/documentation/deviation.md` (Coordination-Note Carry-Forward Register
  step) and mirror into `templates/documentation/standard.md` if it carries the same step: require each
  closed/open note to be written as a literal per-item token on its own line
  (`COORDINATION-NOTE (closed: <task-id>): …` / `COORDINATION-NOTE (open): [<task-id> → <owner>] …`),
  explicitly NOT a section header or bulleted paraphrase; add a mandatory self-verification
  (`rg -n 'COORDINATION-NOTE \(open\)' <session-file>` count equals the carried-forward set).
- **Rec 2 (medium)** — `templates/evaluator/prompt.md` (coordination-note-closure check): re-run
  `rg -n 'COORDINATION-NOTE \(open\)'` against the just-written progress session and confirm the
  greppable count matches the re-carried set, not only cross-check the generator's enumeration.

Non-urgent, deferred to the full-spec retrospective (no action this phase): the content-authoring
adaptation of `generator/general.md` recurring across ds-5-1…ds-9-1 is a candidate for a dedicated
`generator/content-authoring.md` variant.

---

## Routing

- Decision 1 REQUEST_CHANGES → run the **review-fix** step (code remediation: M1 + L1 + L2).
- Decision 2 Approve → review-fix applies the lesson summary rewrite.
- Decision 3 Approve (both) → review-fix applies the two template catalogue updates.
- The **documentation** step always runs and records the outcome.
