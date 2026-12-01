# Review Fix — ds-7-review: Phase 7 (Editing editor track)

Remediate the approved findings from the Phase 7 review report. Adapts
`.context/praxis/templates/review/review-fix.md` — read that template in full at runtime and
follow its two execution paths (inline fix vs task/sub-phase creation), its complexity
thresholds, its lesson- and template-catalogue-change handling, and its validation and
progress-documentation steps.

## Scope is already decided — do not re-ask

The human-decision step has already recorded the scope (which code findings, which lesson
recommendations, which template catalogue updates). Read the human-decision handoff
(`handoffs/human-decision-result.md`) and honour those decisions. Present the scope you are about
to execute for confirmation, but do NOT re-run the scoping dialogue from scratch — the base
template's "present findings, ask what to fix" step is already satisfied by the human-decision
handoff. ("Fix all" means every severity including Low.)

## Phase-7-specific remediation guards

Phase 7's deliverable is content-editor-track documentation content (five MDX pages). Apply these
guards to any fix:

- **Content fixes are prose/MDX edits.** Fixes to accuracy (composing / editing-values /
  history-and-clipboard / lost-values / live-preview), the live-preview tier label, cross-link
  integrity, or the field-type count are edits to the five `editing/*.mdx` pages. Replace the
  problematic prose — do not layer a correction alongside it. Ground any corrected behaviour claim
  in the live `src/` source named in the review (do not correct from memory —
  `spec-assumption-verification`).
- **Keep the editor track prose-only.** Do NOT add screenshots to fix a finding while the ds-9-1
  screenshot top-up is pending — the prose-only convention is deliberate. In particular NEVER add a
  reference to `editor-inactive-fields-panel.png` (deferred/never captured — it would break the
  build). If a finding is a stray image embed, the fix is to REMOVE it and carry the wiring to
  ds-9-1, not to source a replacement image.
- **Live preview stays FREE.** Any mis-tiering is fixed by rewriting the prose to state live
  preview ships in the free build and is opt-in per post type via `preview: true`.
- **Premium tier-label discipline**: any leak of build/flag/gating/licensing mechanics (rare in the
  free editor track) is fixed by rewriting to badge product tier only, via the existing
  `Premium.astro`.
- **Author-in-place**: do not re-slug pages or edit `astro.config.mjs`; a re-slug orphans the
  sidebar entry. Do not edit any file under `src/` — a docs review does not remediate app source; a
  genuine source-accuracy problem is fixed by correcting the docs prose to match source, not by
  changing source.

## Post-fix validation

If any content page changed, re-run `cd docs-site && npm run build` and confirm it exits clean.
If a lesson or template catalogue change was approved, apply it inline (metadata edits, always
applied regardless of the code-fix path) — and if any template FILE under `templates/` was
added/renamed/removed or materially changed, update `templates/composition-diagram.md` in the same
pass per the base template's checklist.

Record a `type: review-fix` progress session (the documentation step also runs and is the single
status writer). Recommend a re-review after non-trivial remediation.
