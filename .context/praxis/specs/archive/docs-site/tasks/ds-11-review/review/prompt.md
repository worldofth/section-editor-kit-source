# Review — ds-11-review: Phase 11 (post-closure content polish)

You are the reviewer for Phase 11 of the `docs-site` spec. This prompt **adapts
`.context/praxis/templates/review/phase-review.md`** — read that template and follow its full
methodology, its Context Loading Procedure, and its Output Format **verbatim**. This prompt only
adds the Phase-11-specific focus areas; it does not restate or override the report shape.

Spec: `docs-site`. Phase: `11`. Spec path: `.context/praxis/specs/docs-site/`.

## The report shape is the base template's — honour it verbatim

Produce the report exactly as `phase-review.md` prescribes:

- The **three-section spine**, in order and equally prominent: `## Section 1: Code Findings`
  (severity-categorised C/H/M/L — here "code" means docs/content/manifest findings),
  `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`.
- The **four pre-spine headers**: `## Summary`, `## Changes Overview`, `## Validation Results`,
  `## What's Good`.
- Section 2's two sub-headers and Section 3's four sub-headers (including the Manifest Summary
  table) as the base template requires.
- Finding IDs use the `C1/H1/M1/L1` scheme.

Do NOT re-author the report scaffold in this prompt's terms — the base template is authoritative
for structure. The phase-specific material below is layered as a **`## Phase 11-Specific
Analyses` appendix placed after Section 3 and before the final Recommendation** (the
Phase-4-review appendix pattern), except where a finding is genuinely content/manifest-level
(then it is a Section 1 finding) or lesson-/template-flavoured (Section 2 / Section 3).

## What Phase 11 is — and why its gate is docs-only

Phase 11 ("post-closure content polish") is a small, DOCS-ONLY phase (unlike the MIXED Phase 10)
— it touches no product code, no CLI, no Astro integration. Its validation surface is
`docs-build` plus recorded agent-browser capture evidence, NOT `php-test` / `cli-test`. Its two
standard tasks:

- **ds-11-1** (docs + manifest) — removed the redundant second frontend-render image from
  `core-concepts/handles-and-blade.mdx` (both plain-PHP and Sage/Blade themes produce identical
  frontend output; the difference is the code, not the render), reworded the surrounding prose
  to make the identical-output point in words, KEPT `frontend-render-free-hero`, removed the
  `frontend-render-premium-cta` embed on that page only (the PNG survives — still consumed by
  `render-pipeline.mdx`), and reconciled the manifest `consumedBy`.
- **ds-11-2** (docs + seeded captures) — added seeded captures of the premium Mass Migration
  interface showing what migrations you can run (scope/operation picker, a populated preview
  diff, per-row actions, apply-all), embedded each with prose into
  `schema-evolution/mass-migration.mdx`, seeded real usage data (enabled by the ds-10-review M1
  UsageIndexer fix that indexes editor-saved posts) with fixture isolation, and reconciled the
  manifest.

## Phase 11-Specific Analyses (appendix content)

Add a `## Phase 11-Specific Analyses` appendix (after Section 3, before the Recommendation)
covering the following. Where any check surfaces a defect, ALSO raise it as a numbered Section 1
finding at the right severity.

1. **Redundant-image dedupe correctness (ds-11-1).** Verify against the shipped diff:
   `frontend-render-premium-cta` is no longer embedded in `handles-and-blade.mdx` (embed +
   lead-in both gone, no dangling lead-in); `frontend-render-free-hero` is still embedded there;
   the surrounding prose now makes the identical-output point in WORDS (a single rendered
   example suffices; the difference between theme kinds is the template code, not the render);
   the PNG `frontend-render-premium-cta.png` was NOT deleted and is still embedded by
   `render-pipeline.mdx`; and the manifest is a clean two-way index — `frontend-render-premium-cta`
   `consumedBy` is exactly `[defining-sections/render-pipeline]` (the `handles-and-blade` entry
   removed), `frontend-render-free-hero` `consumedBy` unchanged, no orphaned record.

2. **Mass Migration captures + product-tier discipline (ds-11-2).** Verify all four UI states
   (scope/operation picker, populated preview diff, per-row actions, apply-all) are covered by
   present non-zero shots wired two-way into `schema-evolution/mass-migration.mdx` with
   explanatory prose; the existing `premium-mass-migration-admin` overview shot is retained; the
   captured preview was demonstrably NON-EMPTY (real migration targets, grounded in the e2e
   setup + the ds-10-review M1 UsageIndexer fix), not an empty placeholder; the manifest is a
   clean two-way index; and the product-tier anti-grep is clean (descriptions/prose name only
   what the image shows + "a premium-download feature", no gating/build-flag/feature-flag/licensing
   exposition — the recurring ds-4-2/ds-6-1/ds-10-3 leak must not recur). Confirm the
   completeness total is derived from the reconcile-table sum, not re-counted in prose
   (ds-9.5-review T1).

3. **Fixture isolation (ds-11-2).** Verify the capture evidence records BOTH parts of the
   fixture-isolation contract: on-disk fixtures reverted (`git status --porcelain -- site/
   docker/` empty; committed `tests/e2e/fixtures/**` untouched) AND the seeded DB state
   (posts/rows/usage-index) hard-deleted (the git-status check does not cover DB state). A
   missing DB teardown, or a non-empty final git status, is a finding.

4. **Coordination-note closure (cross-cutting).** Grep the spec's progress sessions for
   `COORDINATION-NOTE (open)`. Confirm the domain-binding note (astro.config `site` unset /
   `@astrojs/sitemap` skipped — located by the grep, not a fixed line number) is still
   legitimately re-carried; disposition any note this phase opened (e.g. a ds-11-2 capture
   deferral) and confirm no earlier note silently regressed. Note that Phase 999 (`ds-review-full`
   full-spec review + `ds-final` closure) follows this phase.

## Re-review

If a prior `phase-11-review.md` report exists, this is a re-review: scope the diff to the
remediation commits and verify the previously-raised findings are resolved, per the base
template's re-review guidance (output to `phase-11-re-review.md`).

## Output

Write the review report per `phase-review.md`'s Output Format to the path that template
prescribes, and return it as your handoff (`handoffs/review-result.md`). Conclude with the
Recommendation (APPROVE / REQUEST_CHANGES / BLOCK) the base template defines.
