# Review Fix — ds-8-review: Phase 8 (Schema Evolution + Reference)

Remediate the approved findings from the Phase 8 review report. Adapts
`.context/praxis/templates/review/review-fix.md` — read that template in full at runtime and follow
its two execution paths (inline fix vs task/sub-phase creation), its complexity thresholds, its
lesson- and template-catalogue-change handling, and its validation and progress-documentation steps.

## Scope is already decided — do not re-ask

The human-decision step has already recorded the scope (which code findings, which lesson
recommendations, which template catalogue updates). Read the human-decision handoff
(`handoffs/human-decision-result.md`) and honour those decisions. Present the scope you are about to
execute for confirmation, but do NOT re-run the scoping dialogue from scratch — the base template's
"present findings, ask what to fix" step is already satisfied by the human-decision handoff. ("Fix
all" means every severity including Low.)

## Phase-8-specific remediation guards

Phase 8's deliverable is Schema-Evolution + Reference documentation content (ten MDX pages). Apply
these guards to any fix:

- **Content fixes are prose/MDX edits.** Fixes to accuracy (any of the ten pages), the schema-union
  keyword, the migration order/scheme, a `.sek.yml` key, a CLI command, a REST route/capability, the
  live-preview/premium tier label, cross-link integrity, or the field-type count are edits to the
  `schema-evolution/*` or `reference/*` pages. Replace the problematic prose — do not layer a
  correction alongside it. Ground any corrected claim in the live source named in the review (do not
  correct from memory — `spec-assumption-verification`; the schema union is `oneOf`, the count is 43,
  the only premium field type is `global-section`).
- **Catalogue-completeness fixes are fragment imports, never hand-copies.** If the catalogue is
  missing a `_generated` fragment, the fix is to ADD the missing `import` + `<XOptions />` render
  (verify the relative import depth `../../../lib/field-reference/_generated/<type>.mdx`). NEVER
  hand-copy a fragment's options table into the page, and NEVER edit anything under `_generated/`
  (`schema-generation-invariant`) — a wrong fragment is a ds-3-1 generator matter, recorded, not
  patched here.
- **Keep the pages prose-only.** Do NOT add screenshots to fix a finding while the ds-9-1 screenshot
  top-up is pending. The generated-fragment `<XOptions />` imports are the expected catalogue
  mechanism and are not images. If a finding is a stray image embed, the fix is to REMOVE it and
  carry any wiring to ds-9-1.
- **Premium tier-label discipline.** Any leak of build/flag/`global.yaml`-gating/cross-plugin/
  licensing mechanics on `mass-migration` or the premium REST rows is fixed by rewriting to badge
  product tier only, via the existing `Premium.astro`. A mis-tiered endpoint is fixed by re-badging
  the row (free↔premium) to match source, NOT by editing the plugin.
- **Author-in-place**: do not re-slug pages or edit `astro.config.mjs`; a re-slug orphans the sidebar
  entry. Do not edit any file under `src/` or the plugins — a docs review does not remediate app
  source; a genuine source-accuracy problem is fixed by correcting the docs prose to match source. Do
  not author or wire the out-of-scope unlinked pages (`reference/field-types/select.mdx`,
  `premium-badge-demo.mdx`) — their disposition is ds-9-1's.
- **AVL (A2)**: if the finding is an overclaimed A2 close, the fix is a `spec.md` edit — either
  revert the A2 row to `Pending` with recorded evidence, or substantiate the Confirmed close with the
  real committed-artifact build evidence. Run `git diff -- spec.md` after any AVL edit.

## Post-fix validation

If any content page changed, re-run `cd docs-site && npm run build` and confirm it exits clean, and
re-run the catalogue-completeness check (`ls _generated/*.mdx` vs the catalogue's imports — symmetric
difference empty). If a lesson or template catalogue change was approved, apply it inline (metadata
edits, always applied regardless of the code-fix path) — and if any template FILE under `templates/`
was added/renamed/removed or materially changed, update `templates/composition-diagram.md` in the
same pass per the base template's checklist.

Record a `type: review-fix` progress session (the documentation step also runs and is the single
status writer). Recommend a re-review after non-trivial remediation.
