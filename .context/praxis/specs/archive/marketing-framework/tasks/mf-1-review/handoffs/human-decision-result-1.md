# Human Decision Result — mf-1-review (iteration 1)

Recorded by the orchestrator from live dialogue in the main conversation thread, 2026-07-20.

Review report: `.context/praxis/specs/marketing-framework/reviews/phase-1-review.md`
Review handoff: `handoffs/review-result-1.md`

## Decision 1: Code Findings

**REQUEST_CHANGES — "fix all"**

Human response verbatim: `code: fix all`

Scope: every severity level, per the template's "fix all" rule — all three findings:

- **M1** — `editorial-calendar` registry seed summary restates the framework-level calendar frontmatter contract instead of describing a subject workshop (overlap risk with `production-workflow`). The reviewer had suggested forward-routing to mf-3-1; the human's unscoped "fix all" overrides — fix now in the File 1 registry seed within `.frameworks/marketing/routes/init/SKILL.md`.
- **L1** — cosmetic prose mislabel in the init SKILL.
- **L2** — `conversion-hub` seed borders on a terminology entry rather than a workshop framing (reviewer suggested forwarding to mf-2-1; "fix all" pulls the seed-level fix into this cycle).

## Decision 2: Lessons

**Approve** (as written)

Human response verbatim: `lessons approve`

The report's Section 2 recommends no new lessons and no weight changes (all five prescribed lessons confirmed effective). Approved as written — no lesson index edits for review-fix to apply.

## Decision 3: Template Catalogue

**Approve** (both recommendations)

Human response verbatim: `templates approve`

- **T1 (medium)** — disambiguate the evaluator template's registry `repeatable:` count check to an entry-scoped grep (unscoped whole-file count returns 4: 2 entries + 2 prose restatements).
- **T2 (low)** — flag inner-fenced inline files up front in the skill-implementation generator template.

## Routing

Decision 1 REQUEST_CHANGES + approved Decision 3 items → ONE review-fix dispatch applies: code fixes for M1, L1, L2 AND template catalogue updates T1, T2. No lesson edits. Scoping is decided here — review-fix must not re-ask.
