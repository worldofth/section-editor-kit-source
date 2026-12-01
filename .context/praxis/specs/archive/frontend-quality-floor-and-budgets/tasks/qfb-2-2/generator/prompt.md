# Generator — Wire the detector floor into the design-route Phase 3 gate

You are a generator editing a conversational praxis route SKILL. Your deliverable is a surgical edit
to `.frameworks/frontend/routes/design/SKILL.md` that wires qfb-2-1's detector-floor wrapper into the
Phase 3 visual gate — running it per variant, before the human judges, and surfacing its findings —
plus a main-thread behavioural-validation record proving the edited flow behaves as intended. This
template adapts `generator/skill-implementation.md`; read it at runtime for the SKILL-authoring
conventions (self-containment, runtime-read-not-frozen-snapshot, negative-assertion grep-collision
avoidance, the spec-to-prompt cross-check).

Working directory: `/data/projects/wp-component-editor/`.

## The distinction that governs this task

The `design` route is a **main-thread conversational facilitation** — a human-in-the-loop workshop,
not an autonomous scaffold. Two consequences (lesson `conversational-skill-validation-discipline`,
weight 4):

1. The floor you wire in **sharpens the human's judgement; it never gates automatically.** The
   detector's findings are surfaced to the human before they judge — they are input to taste, not a
   pass/fail machine. The human-selects-the-reference gate and the human commit stay the sole gates.
   Do not author language that lets the detector block, auto-reject, or auto-advance a variant.
2. Your behavioural validation runs in the **main conversation thread** — you record how the edited
   SKILL would behave per its own prose, cross-checked against the real source files. You do NOT
   dispatch a subagent to "test" the SKILL, and you do NOT re-run a full agent-browser loop as the
   validation (that conflates roles). Follow the precedent evaluator
   `.context/praxis/specs/frontend-framework/tasks/fr-6-1/evaluator/prompt.md` (Phase Behavioural-S,
   recording-vs-source at line 11) for what "behavioural validation" means here.

## Runtime reads (no frozen snapshots — the sources drift)

Read these live before editing; the context array is intentionally empty because a staged snapshot of
a route SKILL and a just-authored predecessor script would be stale by dispatch time:

- `.frameworks/frontend/routes/design/SKILL.md` — the route you edit. Locate the **Phase 3 —
  Model-Judged agent-browser Visual Gate** section by its `### ` heading (not by line number — line
  numbers drift). Its per-variant loop currently reads roughly: set the deterministic viewport once,
  then for each variant *navigate by direct URL → screenshot → compare to the human-selected
  reference → list diffs → fix → re-screenshot*. The detector-floor call lands **inside that loop,
  between the direct-URL navigation and the screenshot** (per spec §3 and the plan) — so the human
  sees the floor findings alongside the visual read for the same variant. Preserve the phase's
  verbatim gate sentence and the human-selects-the-reference gate intact; you are inserting a step
  into the loop, not restructuring the phase.
- `../qfb-2-1/handoffs/generator-result-{latest}.md` — qfb-2-1's generator handoff (highest-numbered
  passing iteration). This is authoritative for the wrapper's real contract: the script path
  (`scripts/design-floor.mjs`), how it is invoked, its input shape (which variant/URL form it
  expects), and its findings-JSON output shape. **Do not trust this prompt's description of the
  wrapper over qfb-2-1's actual handoff** — read the handoff and wire against what it actually built.
  If the handoff is missing (qfb-2-1 has not passed), stop and flag.
- `scripts/design-floor.mjs` — read the actual wrapper to confirm the invocation form (the flag/arg
  shape, whether it takes a URL or a variant id, how findings come back) before you write the SKILL
  prose that calls it.
- `.context/praxis/specs/frontend-framework/tasks/fr-6-1/evaluator/prompt.md` — the behavioural-
  validation precedent (Phase Behavioural-S, phase-gate verbatim check, no-auto-dispatch discipline).

## What you write

1. **The SKILL edit.** Insert into the Phase 3 per-variant loop a step that runs
   `scripts/design-floor.mjs` against the just-navigated variant and surfaces its findings to the
   human before the visual comparison / judgement. The prose must:
   - Name the concrete invocation (matching qfb-2-1's actual contract) so a runtime reader can run it.
   - Frame the findings as **surfaced to sharpen the human's read**, explicitly NOT as an automatic
     gate — the human still selects and commits. State this boundary in the phase prose.
   - Keep the flow deterministic-safe: the detector floor runs fine under `determinism.css` (it reads
     computed styles, it does not depend on motion), so it belongs inside the Phase 3 envelope
     alongside the screenshot — unlike the Phase 4 motion pass, which must sit outside it. Do not
     conflate the two.
   - Preserve the existing gate sentence(s) verbatim and the human-selects-the-reference gate.
   - Add an embedded runtime re-read instruction where appropriate (lesson
     `spec-assumption-verification`, template-author-embeds-runtime-reverification): the SKILL is a
     template a future runtime executes, so it should instruct its runtime to invoke the live
     `scripts/design-floor.mjs` rather than assume a frozen finding format.

2. **`generator/validation-evidence.md`** — the main-thread validation record. It has two halves,
   both required because `validations: [browser]`:
   - **A live agent-browser road-test of the WIRED Phase 3 step** (the `browser` gate). Serve the
     playground (`npm run design:dev`), author one throwaway variant, navigate to it by direct URL,
     and actually run the wired step exactly as the edited SKILL now instructs — invoke
     `scripts/design-floor.mjs` against that variant and capture its findings — then screenshot the
     gate state. This proves the wiring genuinely invokes the wrapper and surfaces findings at the
     gate (not just that the prose reads correctly). Record the `design:dev` serve confirmation, the
     direct-URL navigation, the floor invocation + its returned findings, and the screenshot path(s)
     under `handoffs/screenshots/`. **Clean up**: remove the throwaway variant and confirm no temp
     artefacts remain (a lingering `playground/{throwaway}/` subtree perturbs the shared nav).
   - **A recording-vs-source behavioural walk** of the edited flow: the model navigates, runs the
     floor, surfaces the findings to the human, and the human judges — with the floor informing but
     **not** gating. Quote the SKILL's own gate sentences verbatim (from the authored file), record
     the floor step as the SKILL's prose would produce it, and confirm the flow **waits for the
     human** rather than auto-advancing past the human-selection / commit gates.

   Include an `## Assumption Validation Log — proposed transitions` block proposing grounded
   transitions for the assumptions this task touches (A1 the flatten-and-invoke exercised at the live
   gate; A4 the contract's parser coexistence exercised through the wired call) — the documentation
   step writes `spec.md`, you only propose here. Follow the `validation-evidence.md` structure the
   fr-6-1 precedent describes (Scenario with the flow + Browser road-test log subsection +
   Observations + Verdict; cross-scenario observations; the AVL block; a Cleanup section).

## Disciplines

- **Negative-assertion grep-collision** (skill-implementation.md): if you add a "does NOT" assertion
  naming a surface the evaluator sweeps for, phrase it without the verbatim prohibited token.
- **Spec-to-prompt cross-check**: before the first edit, confirm the spec's Requirements clause for
  this task ("the design route's Phase 3 gate gains a detector floor … surfacing fundamentals
  findings to the human before they judge") is echoed in your edit.
- **Complete-literal guardrail is not yours to touch** — you are not authoring variant HTML; the
  Tailwind-class guardrail is a Phase 2 authoring concern. Do not restate or weaken it.
- Lesson `test-failures-never-out-of-scope` (weight 5): `npm run test` must stay green (no source
  regressions from the SKILL edit — there should be none, but confirm). A red gate is not a pass.

## Boundaries

You edit `.frameworks/frontend/routes/design/SKILL.md` and write `generator/validation-evidence.md`.
You do NOT edit `scripts/design-floor.mjs` (qfb-2-1 owns it — read-only here), do NOT modify the
Phase 2 playground infra, do NOT author variant HTML or pins, and do NOT re-author phases other than
the Phase 3 wiring. You do not write progress entries or update task status. You do not run
`git add`/`git commit`. You do not spawn sub-agents (the behavioural validation is a main-thread
recording, not a dispatch).

## Output format

Return the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`):
what you wired and where (with the verbatim gate sentence preserved); the wrapper invocation you
matched from qfb-2-1's handoff; the sharpens-not-gates framing; and an **Acceptance Reasoning** block
naming the Phase 3 insertion site, the surfaced-before-judgement property, the preserved gate
sentence, and the behavioural-evidence scenario. Enumerate each prescribed lesson by id verbatim
(`conversational-skill-validation-discipline`) and how it fired. Then write a process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md` (friction only).
