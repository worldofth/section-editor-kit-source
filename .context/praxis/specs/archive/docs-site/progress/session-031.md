# Session 031: Documentation — ds-9.5-7

**Task**: Home landing page — replace the index.mdx stub with a real landing page (hero, the seven-part spine, the dev/editor fork entry points, and an install CTA)

**Status**: Passed

**Type**: Deviation

**Timestamp**: 2026-09-15T14:45:00Z

## What Happened

The generator (iteration 1) replaced the docs-site home stub (`docs-site/src/content/docs/index.mdx`) with a real docs-home orientation page using Starlight's `template: splash` layout. The page carries a hero section with an install CTA, a "Find your track" fork (two cards directing readers to dev vs editor content), and a seven-part spine section listing all content areas.

The evaluator (iteration 1) ran mechanical verification: docs-build passed (exit 0, 33 pages built), all 8 distinct link targets in the page resolve to real existing pages on disk (confirmed against both `astro.config.mjs` sidebar slug list and built `dist/` filesystem), and the page carries all required elements in orientation-appropriate register (no marketing copy, no pricing, register reads as "what's here, where do I start").

**Verdict**: `pass` (iteration 1).

## Deviations from Plan

### Specification scope tension (pre-approved)

The docs-site spec's v1 "Out of scope" section (line 166 of `spec.md`) names "a dedicated docs landing/marketing page (the website routes readers here)" as excluded from scope. Phase 9.5 task ds-9.5-7 deliberately supersedes that line for a lightweight **docs-home orientation page** — distinct from the broader marketing/conversion landing page the v1 out-of-scope line was written to exclude.

The distinction is material: the page built here carries no pricing, no persuasion copy, no conversion mechanics, and no urgency language. It is purely a "what's here, where do I start" orientation surface for a reader who already wants SEK. The tagline states what SEK *is* ("a config-driven section editor for WordPress"), not why to buy it. The dev/editor fork gives experienced readers a shortcut; the seven-part spine below serves both new readers and those who want the complete map.

This supersession is scoped narrowly to exactly this lightweight orientation surface and should not be read as reopening the broader marketing-landing exclusion or as a blanket scope expansion. The phase-9.5 framework, inserted post-review specifically to complete post-review content work, authorized this narrow reframing at task-creation time.

**Recording**: `pre_approved: true`, `budget_counted: false` (a sanctioned scope decision made at phase-9.5 insertion, not a runtime expansion).

## Assumption Validation Log Audit

Read `spec.md` and confirmed the Assumption Validation Log is present (lines 108–116). The table carries rows A1–A5:

- **A1** — Astro integration beats a prebuild script (Confirmed in Phase 3, ds-3-1)
- **A2** — Docs build consumes committed generated artifacts (Confirmed in Phase 8, ds-8-1)
- **A3** — Relative import of tokens.generated.css resolves in Netlify context (Refined in Phase 1, ds-1-3)
- **A4** — Getting-started reproduces against starterkit-classic (Confirmed in Phase 5, ds-5-1)
- **A5** — Starlight peer range covers astro@6.4.8 (Refined in Phase 1, ds-1-1)

**Disposition**: No row closes this phase. The landing page task does not exercise any assumption's validation method. A1–A5 remain in their previously-recorded terminal states. The task is a content deliverable (a new mdx file authored using Starlight primitives already validated in Phase 1/2/3) rather than a machinery or integration exercise. None of A1–A5 require modification.

## Lessons Applied

- **spec-assumption-verification**: Read the `astro.config.mjs` sidebar array as the authoritative source for the seven-part spine's routes and labels, rather than treating the task prompt's prose as the specification. Re-read each destination page's own frontmatter `title` before writing card copy, ensuring accuracy. Confirmed every link target by both slug-list matching and filesystem existence check post-build.

## Coordination Notes

None. This task touches only `index.mdx`, which no sibling task in Phase 9.5 owns or depends on. The narrow scope (single file, new content only) carries zero cross-task coupling.

## Summary

Generator (iteration 1) produced a real landing page with hero, fork, spine, and install CTA in orientation-appropriate register. Evaluator (iteration 1) verified build success, link resolution, and content completeness. No changes required; task passed on first iteration.
