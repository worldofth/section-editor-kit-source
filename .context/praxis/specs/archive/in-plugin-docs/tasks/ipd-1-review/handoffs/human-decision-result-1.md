# Human Decision Result — ipd-1-review (Phase 1)

Recorded from the main-thread human-decision gate. This handoff carries the **settled scope** for the review-fix step — review-fix must honour these decisions rather than re-scoping with the human.

## Decision 1 — Code Findings

**Verdict: REQUEST_CHANGES — fix all (every severity, including Low).**

Route to review-fix for code remediation. Findings to apply:

- **M1 (Medium)** — spec.md Assumption Validation Log rows **A1** (`.context/praxis/specs/in-plugin-docs/spec.md:50`) and **A4** (`:53`) read `Pending | - | - | -` despite `progress/session-001.md` carrying full partial-evidence narrative. Populate the evidence columns (Validated When / Validation Method / Outcome) for both rows from the session-001 narrative. **Status must stay `Pending`** for both — this is an evidence-columns-only edit, not a status change.
- **L1 (Low)** — `tasks/ipd-1-1/handoffs/generator-result-1.md` states `DocsLinksTest` has 18 methods; it actually has 19 (evaluator's `--testdox` was correct). Correct the count in the generator handoff.

## Decision 2 — Lessons

**Approve.** Section 2 made no new-lesson or weight-change recommendations. Nothing to apply.

## Decision 3 — Template Catalogue

**Approve both recommendations.**

- **Rec 1 (medium)** — Add a Docker-preflight bullet to `.context/praxis/templates/generator/general.md` (the runtime-read / environment-preamble guidance) for any task whose `validations` include `php-test`: confirm `make ps` shows `sek_premium_*` and `sek_free_*` running before `make test`, and `make up SITE=free && make up SITE=premium` (then `make down` afterward) if not — mirroring the preflight the evaluator template already carries.
- **Rec 2 (low)** — Resolve the stale `coding/general.md` alias at its source so future task creation cites `generator/general.md` directly.

## Routing

Decision 1 REQUEST_CHANGES + Decision 3 approved template edits → **proceed to review-fix** with the scope above (code findings M1 + L1; template edits Rec 1 + Rec 2; no lesson edits). Then documentation.
