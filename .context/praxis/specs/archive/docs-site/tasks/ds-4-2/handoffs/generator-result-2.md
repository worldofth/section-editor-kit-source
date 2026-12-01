# Generator Result (iteration 2) — ds-4-2

## Iteration context

Evaluator iteration 1 returned `iterate` with a single High finding (tier discipline): the
`premium-global-sections-list` deferral reason named the specific gating config file and the
gating implementation in both `handoffs/validation-evidence.md` and
`handoffs/generator-result-1.md`, violating this task's generator-prompt Tier-discipline
clause ("do NOT annotate images or the evidence log with build flags, feature-flag groups,
gating config, cross-plugin mechanics, or a licensing layer"). The prescribed sweep returned
3 hits instead of the required zero.

Everything else in iteration 1 passed (Phase S: 21 present non-zero PNGs; Phase Br: real
road-test evidence, clean two-way manifest reconciliation, both deferrals logged; Phase Q
recipe fidelity). No captures were re-run — this iteration is a documentation-only fix to the
handoff prose (the PNGs are unchanged and correct).

## What was fixed

Rewrote the `premium-global-sections-list` deferral reason in both deliverable files to state
only that the Global Sections admin page is not available/reachable in the seeded premium
showcase (does not appear in the submenu; its URL returns "not allowed") and that a later
pass needs a showcase seeded so the page is reachable and populated — WITHOUT naming any
gating config file, registration mechanism, gate condition, DB table, feature flag, or
licensing layer. Also adjusted the one `test-failures-never-out-of-scope` lessons line in the
generator handoff that referenced the gate.

Files edited:
- `handoffs/validation-evidence.md` — Global Sections deferral bullet rewritten.
- `handoffs/generator-result-1.md` — deviation 6 + lessons line rewritten.

## Verification

- `rg -n 'build-profile|feature.flag|global\.yaml|licen|activation|cross-plugin'` over the
  deliverable files (`validation-evidence.md`, `generator-result-1.md`,
  `process-reflection-generator.md`) now returns **zero matches (exit 1)** — the required
  clean sweep. (The tokens still appear in `evaluator-result-1.md`, which is the evaluator's
  own finding report quoting the rule and the offending text — not a capture deliverable, and
  outside the tier-discipline rule's scope.)
- No PNG changed; `docs-site/src/assets/screenshots/` still holds the same 21 present,
  non-zero captures. No new git surface beyond the prose edits.

## Deviations

Unchanged from iteration 1 (see `generator-result-1.md` deviations 1–7), except deviation 6
(the Global Sections deferral) is now stated as product-tier-label-only prose per the fix
above. No new deviations.

## Lessons applied

- Product-tier-label-only convention (ds-2-2/ds-2-review lineage): premium-surface
  documentation states what the surface is and whether it was reachable, never the build /
  gating / licensing mechanics behind it — now honoured in the deferral prose.
