# Session 27: ds-9.5-3 — Blade/PHP synced code tabs

**Date**: 2026-09-15

**Task**: `ds-9.5-3` — Blade/PHP synced code tabs — introduce the Starlight `<Tabs syncKey="theme-lang">` / `<TabItem>` pattern and convert every paired plain-PHP/Blade example into synced tab sets that persist the choice site-wide in localStorage.

**Status**: Passed (iteration 1)

## Summary

The generator introduced Starlight's synced `<Tabs>` / `<TabItem>` pattern with a shared `syncKey="theme-lang"` for two pages carrying paired PHP/Blade section-template code blocks:

1. **`handles-and-blade.mdx`**: Merged the existing "### Plain PHP" and "### Blade" headings and their code blocks into one `<Tabs syncKey="theme-lang">` with `label="PHP"` and `label="Blade"` tabs, folding the heading text into tab intro prose.

2. **`your-first-section.mdx`**: Wrapped Step 2's PHP `promo` template in the same synced `<Tabs>` pattern and authored a faithful Blade twin (pre-approved authoring per task creation notes).

Both files received the same import added after frontmatter: `import { Tabs, TabItem } from '@astrojs/starlight/components';`

The `render-pipeline.mdx` page was correctly identified as having no PHP/Blade section-template code block (prose-only contrast + one js lifecycle snippet) and received no tabs. An exhaustive grep confirmed no fourth PHP/Blade block exists anywhere in `docs-site/src/content/docs/`.

The evaluator validated both the docs-build (exit 0, 33 pages) and live browser road-testing (cross-page sync via `localStorage` verified with determinism md5 hashes recorded separately).

## Deviations from Plan

### Deviation 1 — render-pipeline.mdx no-pair finding

**What the plan called for**: The task prompt named `render-pipeline.mdx` as one of the pages carrying a PHP/Blade section-template code block, implying it was eligible for synced-tabs conversion alongside `handles-and-blade.mdx` and `your-first-section.mdx`.

**What actually happened**: The generator verified the live file at `defining-sections/render-pipeline.mdx` and confirmed it carries exactly one fenced code block (a `js` lifecycle-hooks snippet), with no PHP or Blade section-template code block. The PHP-vs-Blade contrast lives entirely in prose under the "## Classic PHP vs Blade" heading (lines 56–74). Per the task's scope rule ("convert every paired plain-PHP/Blade example; do not touch pages without one"), no tabs were added to this page.

**Why**: The task's premise assumed paired examples there, but a prior live-file read at task-creation time corrected the assumption. The generator's exhaustive grep (anchored + un-anchored + indented-fence sweep) confirmed zero additional PHP/Blade blocks exist anywhere in `docs-site/src/content/docs/`. This is a finding-corrects-assumption per the spec-assumption-verification lesson.

**Deviation entry**: `pre_approved: true`, `budget_counted: false` (finding, not scope expansion).

### Deviation 2 — Authored Blade twin for your-first-section's promo template

**What the plan called for**: Step 2 of `your-first-section.mdx` showed only the PHP `promo` template; the task's own instruction (Step 2, Scope rules) says "wrap it in the same synced `<Tabs>` and author the missing twin."

**What actually happened**: The generator authored a faithful Blade translation of the PHP template following the truthfulness pin (Step 3 of the generator handoff) — same structure, fields, classes, and layout, differing only in templating syntax. The `$sekAttr` → `{!! $sekAttr !!}` (unescaped) convention matches the reference Blade example in `handles-and-blade.mdx`. The `if (! defined('ABSPATH'))` PHP guard and `<?php ?>` wrapper are dropped in Blade form, matching the reference page's precedent.

**Why**: The page did not carry a Blade form; the generator authored one per the task's explicit instruction and the truthfulness pin discipline.

**Deviation entry**: `pre_approved: true`, `budget_counted: false` (sanctioned at task creation, authoring per spec).

## Disposition Shifts

### Reinforced Patterns

- **Verification against installed source**: The generator verified the Starlight Tabs API facts (storage-key format, label-matching mechanism, sync persistence) directly from `docs-site/node_modules/@astrojs/starlight/` rather than relying on upstream prose or memory. The `starlight-synced-tabs__<syncKey>` storage-key format and the `textContent.trim()` label-matching are load-bearing for the cross-page sync road-test; reading them from installed source ensures code and truth track.

- **Exhaustive enumeration before conversion**: A single anchored grep could have missed indented fenced blocks inside admonitions or prose-only sections. The generator's un-anchored re-sweep and explicit indented-fence search across the entire content collection independently confirmed the three-hit enumeration (handles-and-blade, your-first-section PHP+Blade, no fourth block). This enumeration-then-reconcile discipline caught the render-pipeline no-pair case that the prompt's asset names alone would have missed.

- **Specification truth over upstream authority**: The task prompt named render-pipeline.mdx as a target without verifying the file still carries the premise it assumed. The generator read the live file, confirmed it has no PHP/Blade code blocks (only prose), and correctly declined to edit it. The live content is the source of truth; the prompt's description is a sketch.

### New Patterns

- **Component truthfulness pin for authored twins**: When a task authors a new code example (the Blade twin), the generator followed a three-step truthfulness model (Step 3 of their handoff): conventions verified against the reference page, structure verified for feature-complete equivalence, and syntax differences limited to template mechanics only. No semantic shrinkage or simplified version of the PHP form. This discipline prevents a Blade twin from silently becoming a reduced-capability example.

## Assumption Validation Log Review

The AVL contains five assumptions (A1–A5) covering Astro integration viability, docs-build freshness, Netlify topology, getting-started reproduction, and Astro/Starlight version compatibility. This task introduces no code changes that would exercise or validate any of these assumptions — the task is purely content-level (MDX + prose), adding no infrastructure, generator infrastructure, build steps, or deployment surface.

**Disposition**: No row closes this phase. All five rows remain at their current status (A1 Confirmed, A2 Confirmed, A3 Refined, A4 Confirmed, A5 Refined). Rows A1/A2 remain proven by Phase 3's generator infrastructure and Phase 8's build validation. Rows A3/A5 remain at Refined (Netlify deployment and Astro peer compatibility were verified at setup time but not re-tested in this phase). This phase's content-only scope introduces no new assumptions or evidence against any existing row.

## Lessons Applied

- **`verify-framework-specifics-against-installed-source` (weight 3)** — The task prompt explicitly cites this lesson. The generator verified Starlight's Tabs/TabItem API directly from `docs-site/node_modules/@astrojs/starlight/dist/user-components/Tabs.astro` and `TabItem.astro` rather than trusting prose docs. The storage-key format (`starlight-synced-tabs__<syncKey>`) and label-matching mechanism (`textContent.trim()`) are load-bearing for the cross-page localStorage sync to work; reading from installed source ensures the implementation matches the actual library in use.

- **`enumerate-then-reconcile-for-completeness-contracts` (weight 4)** — Applied by running the grep un-anchored and re-sweeping all indented fences across `docs-site/src/content/docs/` to independently confirm the three-hit enumeration (handles-and-blade php+blade, your-first-section php, no fourth block anywhere). The exhaustive re-sweep caught the render-pipeline case and confirmed the plan's completeness claim held despite the no-pair finding.

- **`spec-assumption-verification` (weight 4)** — Applied by reading `defining-sections/render-pipeline.mdx` at runtime (the live file, not the prompt's asset name) and confirming its live content (prose contrast + one js block, no PHP/Blade section template) rather than taking the prompt's description at face value. The file's actual path (`defining-sections/` not `core-concepts/`) was also verified by live inspection, correcting the prompt's sketch.

- **`test-failures-never-out-of-scope`** — The docs-build was run to completion (exit 0, 33 pages) and confirmed clean before considering the task done. No build errors were deferred.

- **`handoff-runtime-read`** — The generator re-read `your-first-section.mdx` at runtime (not the task-prompt's embedded excerpt) to confirm it already reflects ds-9.5-2's edits (the `make` block removed, `wp-content/themes/…` paths) before editing Step 2's code block. The generator's boundary note correctly identifies the task as orthogonal to ds-9.5-2's content changes.

## Validation Evidence

**Docs-build**: Ran `cd docs-site && npm run build` with exit 0, producing 33 pages, no errors. One pre-existing unrelated warning (`[WARN] [content] Entry docs → 404 was not found.`) present before this task's changes.

**Browser road-test**: Recorded separately in `handoffs/validation-evidence.md` per the task's instruction, including screenshots under `handoffs/screenshots/` with two determinism md5 hashes confirming cross-page sync via localStorage persists the user's tab choice across page navigation.

## Files Changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/handles-and-blade.mdx` — added Tabs/TabItem import; merged headings into one `<Tabs syncKey="theme-lang">`; preserved the `{!! $sekAttr !!}` unescaped-attribute note inside the Blade tab.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/getting-started/your-first-section.mdx` — added same import; wrapped Step 2 PHP `promo` template in `<Tabs syncKey="theme-lang">`; authored a faithful Blade twin; adjusted trailing prose noting the `ABSPATH` guard is PHP-form-only.

No other files were touched. No diagrams, no code changes outside docs-site/src/content/docs/.

## Process Notes

This documentation step faced no friction. The generator's handoff was clear and complete: the two deviations were already identified and marked pre_approved; the build and browser validation passed without iteration; and the lesson applications were explicitly cited with evidence. The AVL audit confirmed no assumptions are exercised by content-only changes. The mechanical deviation verification (Step 4 in the template) will confirm ds-9.5-3 is not in the `rg '^\s*deviations: \[\]'` output once the deviations array is populated in tasks/index.yaml.
