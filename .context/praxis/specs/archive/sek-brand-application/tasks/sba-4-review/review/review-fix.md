# Review-Fix Prompt — sba-4-review: Phase 4 (Token Pipeline)

## Scoping Override — Read This First

The base template you are about to follow (`.context/praxis/templates/review/review-fix.md`) assumes you present findings and collect scoping decisions yourself (its Steps 1–2). In THIS pipeline that already happened: the human-decision step ran in the main thread and its handoff records the human's verdicts for all three categories (code findings, lessons, template catalogue). You receive that handoff at dispatch. Steps 1–2 therefore collapse to CONFIRMATION — read the recorded decisions, restate the scope in one short block, and execute. Do not re-present the findings, do not re-ask the human for scope. If the recorded decisions are ambiguous on a specific item (and only then), ask a narrowly-scoped clarifying question.

## Base Procedure

Read `.context/praxis/templates/review/review-fix.md` in full and follow it for everything this prompt does not override: complexity assessment (inline vs task creation vs sub-phase), the inline execution path's fixes-must-REPLACE discipline, lesson-change application (two-step: detail file then index), template-catalogue application including the composition-diagram sync checklist, validation, and output format.

Inputs: the review report at `.context/praxis/specs/sek-brand-application/reviews/phase-4-review.md`; the human-decision handoff in this task's `handoffs/` directory; spec at `.context/praxis/specs/sek-brand-application`; commands from `.context/praxis/config/commands.json`.

## Phase-Specific Remediation Rules

1. **Generated artefacts are never hand-edited.** Any fix touching regenerated values — tokens.json `$value` hexes or anything in `src/styles/tokens.generated.css` — must be made in `scripts/generate-tokens.mjs` (or its shared logic) and then materialised by running `npm run generate:tokens`. A hand-edited hex "to close a finding quickly" recreates the exact failure mode `schema-generation-invariant` exists to prevent and will trip the freshness gate. After ANY script change, re-run `npm run generate:tokens` and `npm run check:tokens` and commit script + regenerated artefacts together.
2. **Value-changing fixes re-open the maker sign-off.** If your remediation changes any regenerated hex (different anchor rule, gate threshold correction, palette fix), the earlier maker sign-off covered DIFFERENT values. Produce a fresh before/after value-diff table in your handoff and flag prominently that the orchestrator must re-present it to the maker before Phase 5 consumes the tokens. Do not treat the earlier sign-off as transferable.
3. **Brand-file scope stays surgical.** Fixes must not widen the tokens.json diff beyond `$value` hexes and the provenance note, and must not touch other brand files. If a finding seems to require restructuring the brand file, that is a brand-file escalation for the human, not a review-fix edit (spec Review Triggers).
4. **The Phase 5 seam stays closed.** No fix may add `@theme`/`@theme inline` content to the generated CSS or wire consumption into `src/index.css` — if a finding appears to demand it, surface the conflict with the phase boundary instead of implementing.
5. **Config edits.** If Decision 3 approved the commands.json `check-tokens` key, apply it inline (it is metadata, like catalogue edits): add `"check-tokens": "npm run check:tokens"` under the `validation` key, keeping existing key names stable.

## Validation

Run type-check, lint, and test from commands.json after code fixes, plus `npm run check:tokens` unconditionally (the phase's own gate). Fix all validation errors you encounter, including pre-existing ones. Follow the base template's output format; record every finding's disposition (fixed / deferred / skipped) against the human-decision scope.
