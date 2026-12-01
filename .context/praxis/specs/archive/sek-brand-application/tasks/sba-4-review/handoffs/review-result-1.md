# Review Result — sba-4-review (Phase 4: Token Pipeline)

## Recommendation: APPROVE

Report written to `.context/praxis/specs/sek-brand-application/reviews/phase-4-review.md` (first review — no prior phase-4 report existed, so not a re-review).

## Outcome in one line

The generative token pipeline (`sba-4-1`) is correct, deterministic, gate-proven, brand-contract-faithful, and passes the full phase-exit gate set. Three Low findings, no Critical/High/Medium. Nothing blocks Phase 5.

## What was verified independently (post-commit at HEAD `04e37d1c`)

- **Appendix A — pipeline reproduction (all pass):** idempotent at HEAD (regenerate from clean tree → 0 dirty lines); `check:tokens` green; synthetic AA violation (independently chosen pairing `on-secondary-container`) → exit 1 naming the pair + both hexes + both-layer ratios, and fails *before* CSS emission (no partial write); CSS-hex perturbation trips `check:tokens` → exit 1 with regeneration directive, side-effect-free. Restored via `git checkout --` each time; tree clean, HEAD unchanged.
- **Appendix B — write-back integrity (clean):** tokens.json diff touched ONLY 24 primitive `$value` hexes + the `notes[0]` provenance line (names script, spec, date). Aliases / `$extensions` / `$description` / key order / one-line layout intact; strict `JSON.parse` OK. Generated CSS: single `:root`, all `--sek-` prefixed, light-only, zero `@theme`/`.dark`/`prefers-color-scheme`. Scope contained — no `src/index.css`, no components, no other brand files.
- **Appendix C — maker sign-off (honoured):** session-014 records the pause, the three sign-off surfaces, and the maker's actual decision ("approved as-is, 2026-07-11"). Value-diff table walked exhaustively across all six palettes — every changed hex correct; recovered-coordinates table covers all six pinned anchors and reproduced identically in my run. A8 transitioned to Confirmed with substantive evidence; no brand-file escalation improvised. One caveat feeds finding L1 (below).
- **Appendix D — phase-exit gate set (all green):** brought both Docker sites up (isAccessible 200/200). type-check, lint, Vitest (131 files/2049 tests, token-freshness test discovered), build:free, build:premium, PHPUnit free (462/1-skipped baseline), PHPUnit premium (255 — premium branch confirmed to run), CLI (51), lint:config ×2, check:schema, check:tokens (NEW gate), Playwright spot-check-free (25+2, 27s) and spot-check-premium (33, 45s). All exit 0. `test-results/` gitignored → tree left clean.

## Findings (all Low — none block)

- **L1** — Sign-off narrative prose (generator-result-1 preamble, echoed in session-014) misnames the 8th unchanged token as "amber.10's coincidental match"; `amber.10` actually changed (`#281900`→`#281800`), the true 8th unchanged is `neutral.90`. The machine-checkable per-row value-diff TABLE is correct, so the maker's decision rests on a faithful artefact — narrative-only defect.
- **L2** — `generate-tokens.test.ts` collapses `check-tokens-freshness.js`'s exit-1 (stale) and exit-2 (contrast/computation failure) into one "run generate:tokens" message; a genuine contrast regression would be misdirected one step. Mirrors the `check-schema` freshness-test precedent it was told to follow.
- **L3** — The MCU direct-file-path import workaround couples to `0.4.0`'s internal file layout; durability rests entirely on the exact pin. Forward marker: re-verify the four submodule paths (and retest a bare-specifier import) on any MCU bump.

## Section 2 / Section 3 leads assessed (evidence-backed, ready for the human-decision gate)

- **Section 2 — promote `schema-generation-invariant` 2→3.** Confirmed a clean third independent application (after cef-5-2, ftc-3-1); notably it *extends* the pattern from `generate:schema` to a second generator (`generate:tokens`) with a CSS artefact + brand-file write-back. Recommended promotion + a summary refinement to "any script-generated committed artefact guarded by a freshness test."
- **Section 3 — add `check-tokens` commands.json validation key.** Token freshness is a phase-exit gate from Phase 4 onward but has no key; the review had to invoke it verbatim. Follows the `cli-test` precedent (added via sba-3-3's recommendation). Also recommended: codify the evaluator's three-phase generative-artefact Phase T shape as a reusable overlay, and two prompt/research-authoring caveats (smoke-test pinned deps under plain Node ESM; spell out exact-pin manifest string form).

## Standing-rule compliance

No fixes pre-applied (including the trivial Lows). Per the review prompt's closing note and the maker-sign-off re-open rule, the orchestrator presents these findings at the human-decision gate and WAITS for APPROVE / REQUEST_CHANGES / BLOCK. No value-changing code fix was made, so the maker sign-off surface is not re-opened.

## Verification hygiene

All perturbations restored via `git checkout --` with per-step re-verification. Final state: `git status` clean, HEAD unchanged at `04e37d1c`, both Docker sites left up.
