# Review Fix — ds-6-review: Phase 6 (Defining Sections dev track)

Remediate the approved findings from the Phase 6 review report. Adapts
`.context/praxis/templates/review/review-fix.md` — read that template in full at runtime and
follow its two execution paths (inline fix vs task/sub-phase creation), its complexity
thresholds, its lesson- and template-catalogue-change handling, and its validation and
progress-documentation steps.

## Scope is already decided — do not re-ask

The human-decision step has already recorded the scope (which code findings, which lesson
recommendations, which template catalogue updates). Read the human-decision handoff
(`handoffs/human-decision-result.md`) and honour those decisions. Present the scope you are
about to execute for confirmation, but do NOT re-run the scoping dialogue from scratch — the
base template's "present findings, ask what to fix" step is already satisfied by the
human-decision handoff. ("Fix all" means every severity including Low.)

## Phase-6-specific remediation guards

Phase 6's deliverable is developer-track documentation content (seven MDX pages). Apply these
guards to any fix:

- **Content fixes are prose/MDX edits.** Fixes to accuracy (render pipeline / CLI / config /
  `.sek.yml` / Config Editor), tier-label discipline, the field-type count, or the
  field-types page's guide scope are edits to the seven `defining-sections/*.mdx` pages.
  Replace the problematic prose — do not layer a correction alongside it.
- **NEVER hand-edit a `_generated/*.mdx` fragment** (`schema-generation-invariant`). If a
  finding says an options table is wrong, that is a generator/schema matter, not a docs fix —
  the fix on the docs side is to correct the *include* or the *prose*, never to patch the
  script-emitted fragment. If a fragment was hand-edited (the finding this guards), the fix is
  to REVERT the hand edit and regenerate via `cd docs-site && npm run generate:field-reference`,
  then confirm `git status --porcelain docs-site/src/lib/field-reference/_generated/` is clean
  and `npm run check:field-reference` passes.
- **Field-types page stays the guide.** If the finding is over-reach (the page tried to author
  the 43-page catalogue), the fix trims it back to the dev-track guide + worked examples and
  routes the catalogue work to ds-8-1 via a coordination note — do NOT author the catalogue
  here. If the finding is under-delivery, add the missing concept-level material, not per-type
  pages.
- **Premium tier-label discipline**: any leak of build/flag/gating/licensing mechanics is
  fixed by rewriting the prose to badge tier only, via the existing
  `Premium.astro`/`PremiumAside.astro` component.
- **Author-in-place**: do not re-slug pages or edit `astro.config.mjs`; a re-slug orphans the
  sidebar entry.

## Post-fix validation

If any content page changed, re-run `cd docs-site && npm run build` and confirm it exits
clean. If any `_generated` fragment was touched during remediation (e.g. a revert +
regenerate), also run `cd docs-site && npm run check:field-reference` and confirm it passes.
If a lesson or template catalogue change was approved, apply it inline (metadata edits, always
applied regardless of the code-fix path) — and if any template FILE under `templates/` was
added/renamed/removed or materially changed, update `templates/composition-diagram.md` in the
same pass per the base template's checklist.

Record a `type: review-fix` progress session (the documentation step also runs and is the
single status writer). Recommend a re-review after non-trivial remediation.
