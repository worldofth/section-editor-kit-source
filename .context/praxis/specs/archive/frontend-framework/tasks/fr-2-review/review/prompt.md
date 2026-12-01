# Review — fr-2-review: Phase 2 (Playground infrastructure)

You are conducting the single-phase review for Phase 2 (Playground infrastructure) of the
frontend-framework spec. This prompt **adapts** `.context/praxis/templates/review/phase-review.md` —
read that template in full and follow its methodology, its Context Loading Procedure, its severity
scheme, and especially its three-section-spine Output Format. This prompt only adds Phase-2-specific
focus and one phase-specific appendix; it does NOT restate the report shape the base template already
prescribes.

Spec: `frontend-framework`. Spec path: `.context/praxis/specs/frontend-framework`. Phase: 2. Phase
title: Playground infrastructure. This is the spec's ONE runtime-code phase — everything else is
markdown/YAML skill authoring — so the review weighs real code (Vite config, HTML/CSS/TS) and the
full-suite + browser evidence, not house-style conformance.

## Phase 2 scope

Two implementation tasks are under review, both runtime code (validations `[type-check, lint, build,
browser]`):

- **fr-2-1** — the playground render surface: an isolated `playground/vite.config.ts` (separate from
  the plugin build), a `playground/index.html` entry, a new unscoped `playground/playground.css`
  (`@import "tailwindcss"` + `src/styles/tokens.generated.css` + a small `@theme` map — deliberately
  NOT importing the scope-nested `src/index.css`), a sample `playground/website/` target with dummy
  variants, and the `design:dev` npm script.
- **fr-2-2** — the navigation device: a generated `playground/index.html` nav shell (target → page →
  variant) that a human roams and `agent-browser` navigates deterministically (spec A3), plus the
  determinism config (fixed viewport, disabled animations, seeded content).

Read each task's `task-creation-result.md`, generator/evaluator handoffs, and progress sessions per the
base template's Context Loading Procedure. Also grep the Phase 2 progress sessions for any
`COORDINATION-NOTE (open):` markers and disposition each.

## Phase-2-specific focus areas (layer into the standard dimensions and the appendix)

Route findings into Section 1 (code findings), Section 2 (lessons), or Section 3 (templates) as the
base template's spine dictates — do NOT create competing top-level sections.

- **Build isolation is the phase's contract with the rest of the repo.** The playground must not
  perturb the plugin's manifest build. Both `npm run build` (premium) and `npm run build:free` must
  pass, and the root `vite.config.ts` build config must be untouched. This gets an appendix
  verification.
- **Tailwind scoping is the phase's core reality-test (spec A6-adjacent).** `--sek-*` primitives live
  at `:root` and inherit onto a plain body, but `@tailwind utilities` and the shadcn `@theme inline`
  mappings in `src/index.css` are scoped to `.sek-editor, .sek-admin`. The playground's own unscoped
  stylesheet is the approved mitigation; confirm the render surface genuinely styles a plain body
  (this is where a wrong decision would have shipped an unstyled playground). Appendix verification.
- **Nav dual-consumer (spec A3).** The generated nav index must be ONE artefact serving both a human
  roam and deterministic `agent-browser` navigation — per-variant addressing stable and derivable
  without scraping. Appendix verification.
- **Determinism hygiene (research §3).** Fixed viewport, disabled animations, seeded/static content —
  the capture-stability preconditions the design route's visual gate will later depend on.
- **`test-failures-never-out-of-scope`** (prescribed lesson on fr-2-1, weight 5) — confirm no
  validation gate was passed while red, and that neither task carried a baseline-red build forward. A
  green-is-green audit of the two tasks' evaluator handoffs belongs in Section 1.
- **Design-only boundary** — neither task renders the SEK React editor, revives the removed app
  harness (`DevCmsProvider`), or authors Blade / SEK YAML / interactivity.

## AVL rows this phase exercises

The spec's Review Triggers name Phase 2 as the first implementation review, "especially A6 the port
hypothesis and A3 the nav-index dual-consumer assumption, both first exercised at Phase 2." Assess both
and flag the disposition as a Section 1 finding for the documentation step to action:

- **A3** (one generated nav index serves both human roaming and agent-browser determinism) — fr-2-2's
  dual-path browser road-test is the evidence. Confirm / Refine / Challenge with a quoted counterexample
  if the evidence questions it.
- **A6** (raw Tailwind HTML ports near-mechanically to Blade under the two guardrails) — Phase 2 does
  not port to Blade, but it is the first exercise of raw-Tailwind rendering on a real surface with the
  real tokens. Assess how much A6 the render surface actually evidences (it validates that raw Tailwind
  classes render correctly with the tokens; it does not yet validate the Blade port itself) and state
  the honest partial disposition rather than overclaiming Confirmed.

## Phase 2-Specific Analyses (appendix — after Section 3, before the Recommendation)

Add a single `## Phase 2-Specific Analyses` header after Section 3 and before the final
`## Recommendation`, containing three appendices. Follow the base template's appendix pattern; do not
let them balloon into pseudo-spine sections. Where an appendix requires running a command, run it
yourself — do not trust the task evaluators' reported results.

### Appendix A — Build-Isolation Verification

Independently confirm the playground does not perturb the plugin build:

- Run `npm run build` and `npm run build:free`; both must succeed. Capture the exit status.
- Confirm the root `vite.config.ts` build config is untouched (`git diff vite.config.ts` on the phase's
  commits — or read it — shows no change to the `build` block, the multi-entry input map, the
  `featureFlagsPlugin`, or the `define` block).
- Present a verdict (build premium pass/fail | build:free pass/fail | root vite.config.ts build
  untouched? | Verdict). Any perturbation of the plugin build is a High finding routed to Section 1.

### Appendix B — Token-Inheritance & Tailwind-Scoping Verification

Confirm the load-bearing scoping decision:

- Read `playground/playground.css` and confirm it does NOT import `src/index.css`, and that it imports
  `src/styles/tokens.generated.css` + `@import "tailwindcss"` + a small `@theme` map.
- Confirm (from fr-2-1's evaluator handoff / browser screenshots, and re-verify via a quick
  `design:dev` + agent-browser check if in doubt) that a `--sek-color-*` custom property resolves on a
  plain `<body>` and a raw Tailwind utility applies — i.e. the surface is genuinely styled, not the
  unstyled `src/index.css`-scoped fallback.
- Present a verdict (src/index.css NOT imported? | tokens.generated.css imported? | --sek-* resolves on
  body? | raw utility applies? | Verdict). A `src/index.css` import, or an unstyled body, is a High
  finding routed to Section 1.

### Appendix C — Nav Dual-Consumer & Determinism (A3)

Confirm the nav index serves both consumers and captures deterministically:

- Confirm per-variant routes are stable and derivable without scraping (a human roam AND a direct
  agent navigation both reach the same variant) — from fr-2-2's evaluator dual-path scenario, re-run if
  in doubt.
- Confirm the determinism config disables animations and fixes the viewport for stable capture.
- Present a verdict (deterministically addressable? | human-roam path works? | capture stable? |
  Verdict). A scrape-only nav index (not deterministically addressable) is an A3 Challenge and a High
  finding.

## Recommendation

Close with the base template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`. Save the report
to `.context/praxis/specs/frontend-framework/reviews/phase-2-review.md` (per the base template's Output
Format).
