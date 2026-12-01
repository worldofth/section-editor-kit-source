# Human Decision Result — sba-4-review: Phase 4 (Token Pipeline)

Recorded by the orchestrator in the main conversation thread, 2026-07-11. The review
report is `.context/praxis/specs/sek-brand-application/reviews/phase-4-review.md`
(handoff `review-result-1.md`). All three gates were presented and the human responded
in one message; verdicts verbatim below.

## Decision 1: Code Findings

**Human response (verbatim):** `code: fix all issues`

**Verdict: REQUEST_CHANGES — fix all** (every severity including Low; the report has
no Critical/High/Medium, so scope is the three Lows):

- **L1** — Correct the sign-off narrative prose that misnames the 8th unchanged token
  as `amber.10` (it changed; the true 8th is `neutral.90`) in
  `tasks/sba-4-1/handoffs/generator-result-1.md` (Maker Sign-Off Surface preamble)
  and the echo in `progress/session-014.md`. The per-row value-diff table is already
  correct — prose-only fix.
- **L2** — `scripts/generate-tokens.test.ts`: distinguish the exit-1 (stale —
  regenerate) and exit-2 (contrast/computation failure — regeneration will not fix)
  paths instead of one collapsed "stale, regenerate" message.
- **L3** — Make the MCU `0.4.0` file-path-import coupling discoverable at upgrade
  time: an explicit forward marker (inline near `loadMcu()`) that the four submodule
  paths must be re-verified on any MCU version bump, and the workaround retested
  against a plain bare-specifier import (the barrel defect may be fixed).

**Routing note (phase-specific):** none of the three fixes changes token values, so
the maker sign-off surface does NOT re-open. If review-fix finds an approved fix WOULD
alter regenerated hexes, it must stop and re-present the value diff instead.

## Decision 2: Lessons

**Human response (verbatim):** `lessons: approve changes`

**Approved:** Promote `schema-generation-invariant` weight 2 → 3, with the one-line
summary refinement: the pattern covers any script-generated committed artefact
guarded by a freshness test (`generate:schema`, `generate:tokens`, ...), not only
TS→JSON-schema surfaces. Evidence: clean third independent application (cef-5-2,
ftc-3-1, sba-4-1), promotion trigger named in the lesson's own detail file. Apply via
the lessons two-step pattern (detail file update, then `lessons/index.yaml` edit).

## Decision 3: Template Catalogue

**Human response (verbatim):** `templates: approve changes`

**Approved (all three):**

- **T1 (medium)** — Add `"check-tokens": "npm run check:tokens"` to the validation
  block of `.context/praxis/config/commands.json` (optionally `check-schema`
  alongside for symmetry, per the report).
- **T2 (low)** — Codify the three-phase generative-artefact-pipeline verification
  shape (idempotence / gate-firing via sanctioned perturb-observe-restore /
  write-back integrity) as a reusable evaluator overlay, e.g.
  `templates/evaluator/generative-artefact-pipeline-verification.md`.
- **T3 (low)** — (a) Research-authoring caveat: smoke-test pinned dependencies under
  plain Node ESM (`node -e "import('<pkg>')"`); (b) generator prompts prescribing an
  exact devDependency pin must state the manifest string form explicitly
  (`"0.4.0"`, no caret/tilde). Targets: research-authoring guidance +
  `templates/generator/general.md`.

## Routing

Decision 1 is REQUEST_CHANGES → the pipeline proceeds to the **review-fix** step,
which applies the three Low code fixes AND the approved Decision 2/3 items
(lesson promotion, T1–T3 catalogue/config edits). Review-fix follows the scope
recorded here without re-asking. Documentation then records the outcome.
