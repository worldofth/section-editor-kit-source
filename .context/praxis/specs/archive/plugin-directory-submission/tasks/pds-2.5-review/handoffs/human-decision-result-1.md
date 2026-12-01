# Human Decision — pds-2.5-review (Phase 2.5: Docs-site render default, template tag and first-run install pages)

Recorded by the orchestrator from the main-thread transcript (2026-10-05).

Human responses (verbatim):

> code fix all
> lessons and templates approve

The human did not answer the screenshot-owner or marketing-site sign-off points explicitly. The orchestrator applied the defaults below (the reviewer's recommendation for the screenshot owner; report-only for marketing) and surfaced them to the human for override.

## Decision 1: Code Findings

decision: REQUEST_CHANGES
scope: fix all — M1, M2, M3, M4, L1, L2, L3, L4 (every severity, including Low)

- M1–M3, L1–L3: prose edits in the nested docs-site repo (`render-pipeline.mdx`, `render-sections-template-tag.mdx`, `demo-sections.mdx`, `getting-started/install.mdx`, `getting-started/your-first-section.mdx`). M2 also aligns the `helpers.php:124-126` docblock (comment-only) so source and docs agree. Re-run the four docs gates (docs-build, docs-test, docs-type-check, docs-check-field-reference) after the edits.
- M4: re-emit the deferred-screenshot note in `session-014.md` as a line-start `COORDINATION-NOTE (open): [pds-2.5-1 → pds-4-3] …` token; self-grep and confirm the count is 1.
- L4: correct the four `session-014.md` record errors (open-note count 11; evaluator table 20 rows; A3 Pending; add `verify-framework-specifics-against-installed-source` to lessons applied in both `session-014.md` and `progress/index.yaml`).

### Sign-off points

- **AVL**: accepted — no assumption validates in sub-phase 2.5; no row flipped.
- **Screenshots** (orchestrator default, reviewer recommendation; human may override): owner **pds-4-3**. Add a scope addendum to pds-4-3 (task entry/prompt or project-plan § pds-4-3): one docs-sized capture of the first-run install confirmation screen on the same agent-browser run, a `docs-site/src/assets/screenshots/manifest.yaml` record, and the embed on `getting-started/demo-sections.mdx`.
- **Marketing site** (orchestrator default; human may override): report only, no note routed. The "a YAML file plus a Blade template" framing at `MechanismGrid.astro:37`, `MechanismSpine.astro:60`, `ArticleReadingBody.astro:38` is recorded here and not edited.

## Decision 2: Lessons

decision: Approve all

1. New lesson `trace-docs-claims-per-execution-path` (weight 3, category process) — Approve

## Decision 3: Template Catalogue

decision: Approve all (Section 3 Recommendations 1–4)

## Routing

next_step: review-fix
