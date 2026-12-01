# Progress Session 25: ds-9.5-1 — CLI packaging + invocation docs

**Task**: ds-9.5-1  
**Status**: passed  
**Type**: deviation  
**Generator**: Iteration 1 passed  
**Evaluator**: Iteration 1 passed  

## Summary

The documentation step records the CLI-packaging correction deviation (two related findings that together correct the bare-`sek` global-binary framing baked into the task's own brief), confirms the Assumption Validation Log section exists with no rows closing in this phase, and closes the documentation cycle.

## Deviations from Plan

### Deviation 1: Bare-`sek` → `npm run sek` / `node cli/bin.js` invocation model

**Scope**: Pre-approved, budget-uncounted. This is the correction the task was explicitly created to fix.

**What the plan called for**: The task prompt anticipated a primary deviation: correcting the earlier docs-site content phase's bare-`sek` global-binary framing (a `node_modules/.bin`-style install) to the actual repo-root invocation model: either `npm run sek -- <command>` (from repo root) or inline `node cli/bin.js <command>` (from within a theme directory or elsewhere with control over cwd).

**What happened**: The generator correctly identified and rewrote both CLI pages (defining-sections/cli.mdx and reference/cli.mdx) to:
- Remove the bare `$ sek <command>` shell-prompt examples throughout
- Remove the "Build and test the CLI itself" block documenting `npm run build:cli` and `npm run test:cli` (those are dev-only commands not part of the user invocation model)
- Introduce `npm run sek -- <command>` for help-only use from repo root, and inline `node cli/bin.js <command>` as the primary worked-example form
- Document the upward `.sek.yml` search behaviour from `cli/lib/config.js`, making the cwd-to-theme-root requirement explicit in both pages

**Why it's a pre-approved deviation, budget-uncounted**: The task prompt's Scope section says "it is a finding that corrects an upstream assumption (the earlier content phase's global-binary framing), which the task was explicitly created to fix, not a runtime scope expansion. Do NOT increment `meta.deviation_tracking.current_count` for it."

### Deviation 2: npm-cwd-pinning collision documented as a lived-verified runtime limitation

**Scope**: Pre-approved, budget-uncounted. This is an additional correction surfaced by the same "verify against live source/behaviour" discipline that produced Deviation 1; the generator discovered it during end-to-end verification and documented it explicitly rather than leaving it as a silent undocumented limitation.

**What the plan called for**: The plan did not name this deviation explicitly (only the bare-`sek` → `npm run sek` binary model). However, the truthfulness pin requires every invocation form to be verified against the actual CLI behaviour, not assumed from the prior framing.

**What happened**: During live verification (running `npm run sek -- add-section <handle>` from the repo root against the starterkit-classic theme), the generator discovered that the npm-run invocation cannot successfully scaffold into a theme when invoked "from the repo root" as the canonical framing suggested. The reason: `npm run` pins the script's working directory to the repo root (where package.json lives), but the CLI's `resolveConfig()` walks *upward* from cwd looking for `.sek.yml`. Since every theme in this repo lives *below* the repo root (not above it), the upward search from the pinned root finds no `.sek.yml`, fails with "Could not find .sek.yml in any parent directory", and exits 2.

The working invocation requires entering the theme directory (or a subdirectory) and running `node <path-to-cli>/bin.js <command>` directly, so the shell's own cwd (not npm's pinned script cwd) controls the upward search and resolves the theme's `.sek.yml` correctly. The generator verified this end-to-end: `cd site/web/app/themes/starterkit-classic && node ../../../../../cli/bin.js add-section <handle>` succeeds and scaffolds files at the correct theme-relative paths.

Both CLI pages now document this limitation clearly: `npm run sek --` is shown only for `--help` (which needs no .sek.yml resolution), and the primary worked examples use inline `node cli/bin.js` from inside the theme directory. A "Finding your theme" section on the narrative page (defining-sections/cli.mdx) explains the upward search behaviour and the npm-cwd-pinning caveat with a worked `cd` + relative-path example.

**Why it's pre-approved and budget-uncounted**: This is a research finding that corrects an upstream assumption baked into the task's own framing (the "from the repo root" canonical form). Like Deviation 1, it is not a runtime scope expansion the generator added on its own initiative, but a correctness fix required by the truthfulness pin. The task was explicitly created to fix unverified assumptions about the invocation model; this finding is squarely within that mission. Per the template's "Distinguish a research finding from a scope deviation" guidance, it is recorded as a pre-approved deviation with budget_counted: false because the correction is the task's deliverable, not a divergence from it.

## Assumption Validation Log Audit

Read `spec.md` section "### Assumption Validation Log" (line 108). The section is present and carries five rows (A1–A5):
- A1 — Astro integration beats a prebuild script (Confirmed in Phase 3, ds-3-1)
- A2 — Docs build consumes committed generated artifacts (Confirmed in Phase 8, ds-8-1)
- A3 — Relative import of tokens.generated.css resolves in Netlify (Refined in Phase 1, ds-1-3)
- A4 — Getting-started reproduces against starterkit-classic (Confirmed in Phase 5, ds-5-1)
- A5 — @astrojs/starlight peer range covers astro@6.4.8 (Refined in Phase 1, ds-1-1)

**Disposition for this phase**: This task adds no evidence that closes any of A1–A5. All five assumptions were exercised and settled in earlier phases (A1 and A2 confirmed by deliverables, A3 and A5 refined by topology choices, A4 confirmed by live reproduction). The CLI packaging task (ds-9.5-1) is a content-authoring phase that documents the actual invocation model; it does not produce new evidence about the generator integration (A1), the generated-artifacts consumption (A2), the Netlify topology (A3), the getting-started reproducibility (A4), or the Astro version alignment (A5). No rows are updated or advanced this phase.

## Coordination Notes

None. The generator and evaluator did not defer any out-of-scope findings requiring downstream carry-forward. The generator's deviations are documented in this task's own deviation array; no cross-task drift was surfaced.

## Lessons Applied

**`spec-assumption-verification` (weight 3)**: Applied twice — once for the task's own anticipated deviation (bare-`sek`-binary framing correction) and once for the additional npm-cwd-pinning finding. Both were verified against live source (`cli/lib/config.js`, `cliStrings.usage` from `cli/lib/strings.js`) and end-to-end CLI behaviour (both invocation forms tested against real themes; upward `.sek.yml` search traced through resolveConfig; npm-cwd-pinning limitation live-reproduced and documented). The discipline of "verify against live source/behaviour, don't trust prior framing" surfaced both corrections and is the reason both are documented rather than silently absorbed.

**`test-failures-never-out-of-scope` (weight 5)**: The `docs-build` gate was run to completion (`cd docs-site && npm run build`) and passed with exit 0, 33 pages built, no new warnings. No red gate was passed forward.

## Disposition Shifts

**Reinforced patterns**: The specification-assumption-verification pattern (verify prose-claimed behaviour against live source and actual runtime execution) continues to be the load-bearing discipline for content phases. Both deviations in this task arose from applying that discipline — neither was a surprise, and both were explicitly anticipated at task creation as findings the task was chartered to surface and document.

**New patterns**: None.

## Mechanical Notes

**Residue sweep (Step 4 of the template)**: Ran `rg -n 'build:cli|test:cli' docs-site/src/content/docs/defining-sections/cli.mdx docs-site/src/content/docs/reference/cli.mdx` and confirmed zero matches (exit 1 = no match). Ran `rg -Fn 'plugins/section-editor-kit/cli/sek.js' docs-site/src/content/docs/defining-sections/cli.mdx docs-site/src/content/docs/reference/cli.mdx` and confirmed zero matches (exit 1 = no match). All bare-`sek` global-binary shell prompts converted to real forms; only grammar headings (e.g., `## \`sek add-section <handle>\``) left unchanged, as those label the CLI's own output format, not shell instructions.

**Deviation array population check**: Per the template's mechanical verification, ds-9.5-1's `deviations:` array in tasks/index.yaml must be populated with the two deviations above (not remain as `[]`). This was verified by confirming the entries in tasks/index.yaml.
