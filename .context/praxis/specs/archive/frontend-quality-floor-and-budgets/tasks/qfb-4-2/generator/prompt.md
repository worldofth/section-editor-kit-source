# Generator — Wire the motion pass into the route outside the determinism envelope

You are a generator editing a conversational praxis route SKILL. Your deliverable is a surgical edit to
`.frameworks/frontend/routes/design/SKILL.md` that wires qfb-4-1's motion-manifest script into the
`design` route as a **separate pass that runs outside the determinism envelope** — evaluating each
variant's manifest against the motion-axis budget cap and surfacing it to the human before they judge —
plus a main-thread behavioural-validation record proving the edited flow behaves as intended. This
template adapts `generator/skill-implementation.md`; read it at runtime for the SKILL-authoring
conventions (self-containment, runtime-read-not-frozen-snapshot, negative-assertion grep-collision
avoidance, the spec-to-prompt cross-check).

Working directory: `/data/projects/wp-component-editor/`.

## The distinction that governs this task

The `design` route is a **main-thread conversational facilitation** — a human-in-the-loop workshop, not
an autonomous scaffold. Two consequences (lesson `conversational-skill-validation-discipline`, weight 4):

1. The motion pass you wire in **sharpens the human's judgement; it never gates automatically.** The
   manifest and its cap evaluation are surfaced to the human before they judge — input to taste, not a
   pass/fail machine. The human-selects-the-reference gate and the human commit stay the sole gates. Do
   not author language that lets the motion pass block, auto-reject, or auto-advance a variant.
2. Your behavioural validation runs in the **main conversation thread** — you record how the edited
   SKILL would behave per its own prose, cross-checked against the real source files. You do NOT
   dispatch a subagent to "test" the SKILL. Follow the precedent evaluator
   `.context/praxis/specs/frontend-framework/tasks/fr-6-1/evaluator/prompt.md` (Phase Behavioural-S,
   recording-vs-source at line 11) and the qfb-2-2 sibling (which wired the Phase-2 floor) for what
   "behavioural validation" means here.

## The determinism-envelope inversion (the distinction from qfb-2-2)

qfb-2-2 wired the **detector floor INSIDE** the Phase 3 determinism envelope (the floor reads computed
colour/size, which `determinism.css` does not disturb). The motion pass is the **inverse**: it must run
**OUTSIDE** the envelope, strictly segregated from the byte-identical screenshot gate — because
`determinism.css` zeroes all animation/transition durations, so motion cannot be measured inside it.
qfb-2-2 already left an anchor for you: at the end of the Phase 3 floor wiring there is a sentence
naming "the Phase 4 motion pass, which must sit outside the envelope." Build against that anchor.

Your edit must:
- Place the motion pass as a **distinct pass**, clearly separated from the determinism-governed
  screenshot gate — not another step inside the byte-identical screenshot loop. It has its own
  navigation (the script owns it) and runs without the reduced-motion / determinism suppression the
  screenshot gate depends on. State the segregation explicitly so a runtime reader never conflates the
  two or runs the motion pass inside the determinism envelope.
- Evaluate each variant's manifest against the **motion-axis budget cap** (the `motion` axis from the
  five-axis budget vocabulary qfb-3-1 added to `design-contract.md`) and surface the manifest + the cap
  read to the human — **sharpens, never gates**.
- Name the concrete `scripts/design-motion.mjs` invocation (matching qfb-4-1's actual contract) so a
  runtime reader can run it, and embed a runtime re-read instruction (lesson
  `spec-assumption-verification`, template-author-embeds-runtime-reverification): the SKILL is a
  template a future runtime executes, so it must instruct its runtime to invoke the **live**
  `scripts/design-motion.mjs` and read the live `design-contract.md` motion cap, rather than baking in a
  frozen manifest format or cap set.
- Preserve every existing gate sentence verbatim (Phases 1/2/3/4), the human-selects-the-reference gate,
  and the Phase-3 floor wiring qfb-2-2 authored, all intact. You are inserting a pass, not restructuring
  the route.

## Runtime reads (no frozen snapshots — the sources drift)

Read these live before editing; the context array is intentionally empty because a staged snapshot of a
live route SKILL and a just-authored predecessor script would be stale by dispatch time:

- `.frameworks/frontend/routes/design/SKILL.md` — the route you edit. Locate the relevant sections by
  their `### ` headings (NOT by line number — line numbers drift). Find the Phase 3 section and the
  determinism-envelope sentence qfb-2-2 left (naming the Phase 4 motion pass); decide, from the live
  prose, exactly where the outside-the-envelope motion pass reads best (a distinct pass adjacent to but
  segregated from the Phase 3 screenshot gate is the expected shape). Preserve the verbatim gate
  sentences and the qfb-2-2 floor wiring.
- `../qfb-4-1/handoffs/generator-result-{latest}.md` — qfb-4-1's generator handoff (highest-numbered
  passing iteration). This is authoritative for the script's real contract: the path
  (`scripts/design-motion.mjs`), how it is invoked, its input shape (the variant direct URL), the
  determinism-envelope escape it performs internally, and its manifest-JSON output shape. **Do not trust
  this prompt's description of the script over qfb-4-1's actual handoff** — read the handoff and wire
  against what it actually built. If the handoff is missing (qfb-4-1 has not passed), stop and flag.
- `scripts/design-motion.mjs` — read the actual script to confirm the invocation form (URL arg, manifest
  output, whether it needs any flag to enable the optional reduced-motion render-proof) before you write
  the SKILL prose that calls it.
- `.context/frontend/subjects/wp-component-editor/design-contract.md` — the `motion` budget axis whose
  cap the manifest is evaluated against; confirm the live axis vocabulary you reference.
- `.context/praxis/specs/frontend-framework/tasks/fr-6-1/evaluator/prompt.md` — the behavioural-
  validation precedent (Phase Behavioural-S, phase-gate verbatim check, no-auto-dispatch discipline).

## What you write

1. **The SKILL edit** — as described under "The determinism-envelope inversion" above: a distinct,
   outside-the-envelope motion pass that runs `scripts/design-motion.mjs` per variant, evaluates the
   manifest against the motion-axis cap, and surfaces it to sharpen the human's read (never a gate),
   with the runtime re-read instruction and the verbatim gate sentences + qfb-2-2 floor wiring
   preserved.

2. **`generator/validation-evidence.md`** — the main-thread validation record. It has two halves, both
   required because `validations: [browser]`:
   - **A live agent-browser road-test of the WIRED motion pass** (the `browser` gate). Serve the
     playground (`npm run design:dev`), author one throwaway variant **that actually animates**,
     navigate to it, and actually run the wired step exactly as the edited SKILL now instructs — invoke
     `scripts/design-motion.mjs` against that variant, capture its returned manifest (confirm a non-empty
     `animations` inventory, proving the pass ran outside the envelope), evaluate against the motion cap,
     and screenshot the gate state. This proves the wiring genuinely invokes the script and surfaces the
     manifest (not just that the prose reads correctly). Record the `design:dev` serve confirmation, the
     direct-URL navigation, the script invocation + its returned manifest, the cap read, and the
     screenshot path(s) under `handoffs/screenshots/`. **Clean up**: remove the throwaway variant and
     confirm no temp artefacts remain.
   - **A recording-vs-source behavioural walk** of the edited flow: the model navigates, runs the motion
     pass outside the envelope, surfaces the manifest + cap read to the human, and the human judges —
     with the motion pass informing but **not** gating. Quote the SKILL's own gate sentences verbatim
     (from the authored file), record the motion-pass step as the SKILL's prose would produce it, and
     confirm the flow **waits for the human** rather than auto-advancing past the human-selection /
     commit gates.

   Include an `## Assumption Validation Log — proposed transitions` block proposing grounded transitions
   for the assumptions this task touches (the motion mechanism exercised at the live gate; any bearing on
   A6 — `delight` beyond motion — from the concrete motion measurement) — the documentation step writes
   `spec.md`, you only propose here. Follow the `validation-evidence.md` structure the fr-6-1 / qfb-2-2
   precedent describes (Scenario with the flow + Browser road-test log subsection + Observations +
   Verdict; cross-scenario observations; the AVL block; a Cleanup section).

## Disciplines

- **Determinism segregation is load-bearing.** The motion pass must be authored as running OUTSIDE the
  determinism envelope and segregated from the byte-identical screenshot gate. Prose that places it
  inside the envelope, or conflates it with the Phase-3 screenshot loop, defeats the whole task (it
  would measure zeroed motion) and is the primary failure mode.
- **Sharpens, never gates.** No pass/fail, no auto-reject, no auto-advance from the manifest or the cap
  evaluation. The human commit is the sole gate.
- **Negative-assertion grep-collision** (skill-implementation.md): if you add a "does NOT" assertion
  naming a surface the evaluator sweeps for, phrase it without the verbatim prohibited token.
- **Spec-to-prompt cross-check**: before the first edit, confirm the spec's Requirements clause for this
  task ("A motion-measurement pass, outside the determinism envelope, emits a deterministic
  `getAnimations()` manifest per variant and evaluates it against the motion budget") is echoed in your
  edit.
- **Complete-literal guardrail is not yours to touch** — you are not authoring variant HTML; the
  Tailwind-class guardrail is a Phase 2 authoring concern. Do not restate or weaken it.
- Lesson `test-failures-never-out-of-scope` (weight 5): `npm run test` must stay green (no source
  regressions from the SKILL edit — there should be none, but confirm). A red gate is not a pass.

## Boundaries

You edit `.frameworks/frontend/routes/design/SKILL.md` and write `generator/validation-evidence.md`. You
do NOT edit `scripts/design-motion.mjs` (qfb-4-1 owns it — read-only here) or `scripts/design-floor.mjs`
(qfb-2-1 owns it), do NOT modify the Phase 2 playground infra, do NOT touch the Phase-3 floor wiring
qfb-2-2 authored except to preserve it, do NOT author variant HTML or pins, and do NOT re-author phases
other than the motion-pass insertion. You do not write progress entries or update task status. You do
not run `git add`/`git commit`. You do not spawn sub-agents (the behavioural validation is a main-thread
recording, not a dispatch).

## Output format

Return the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`):
what you wired and where (with the verbatim gate sentences and the qfb-2-2 floor wiring preserved); the
script invocation you matched from qfb-4-1's handoff; the outside-the-envelope segregation and how the
prose enforces it; the sharpens-not-gates framing; and an **Acceptance Reasoning** block naming the
insertion site, the outside-the-envelope-and-segregated property, the manifest-surfaced-before-judgement
property, the motion-cap evaluation, the preserved gate sentences, and the behavioural-evidence
scenario. Enumerate each prescribed lesson by id verbatim (`conversational-skill-validation-discipline`)
and how it fired. Then write a process reflection to `handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md` (friction only).
