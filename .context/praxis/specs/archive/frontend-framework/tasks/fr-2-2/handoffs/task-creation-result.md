# Task Creation Result — fr-2-2

## Task overview

fr-2-2 (Phase 2, Playground infrastructure) builds the navigation device: a generated nav shell listing
target → page → variant that a human roams and `agent-browser` navigates deterministically (spec
assumption A3, one artefact / two consumers), plus the determinism config (fixed viewport, disabled
animations, seeded content) that stabilises screenshot capture. It extends the render surface fr-2-1
built and completes the phase.

## Template catalogue patterns referenced

- Generator: `templates/generator/general.md` — adapted. The distinguishing feature is a Predecessor
  Output section that forces a runtime read of fr-2-1's actual `playground/` output and its
  generator-result handoff before building, per `handoff-runtime-read` — fr-2-1 runs first in the same
  phase and its resolved config/entry/target shape is the ground truth, not this prompt's description.
- Evaluator: `templates/evaluator/prompt.md` — adapted. Mechanical set matches fr-2-1 (type-check /
  lint / build + a `build:free` arm; `test` and `php-test` stripped). Browser phase is the
  agent-browser INTERACTIVE flow with a dual-path scenario (human-roam click-through AND
  deterministic direct-route navigation) plus a determinism-stability assertion — the concrete test of
  A3 and research §3.
- Documentation: `templates/documentation/deviation.md` — chosen because the nav-generation approach
  and determinism mechanism are generator-resolved design decisions and A3 is under reality-test.

## Validations rationale

`[type-check, lint, build, browser]`, all in `.context/praxis/config/commands.json`. `test` excluded
(nav generator + static HTML, no unit-test surface); `php-test` excluded (no PHP). The `build:free`
arm lives inside the evaluator's build gate for the same reason as fr-2-1 — the composition contract
keys on the four canonical validation names.

## Prompt design choices

The generator prompt's load-bearing feature is the predecessor runtime-read: rather than staging a
frozen snapshot of fr-2-1's output (which does not exist at task-creation time and would go stale), the
prompt directs the generator to read fr-2-1's handoff + live `playground/` files and re-locate the
serve, stylesheet, and variant routes from reality. The Phase 2 constraints (build isolation, Tailwind
scoping, ELOOP guard, SEK-rename dist paths) are carried forward as explicit rules so they are not
re-litigated. The nav-generation and determinism mechanisms are left to the generator's judgement with
a "do not over-build — this is Phase 2 infra" guard, and the choice is captured in the handoff.

## Concerns and risks

- fr-2-2 depends on fr-2-1, which is an IN-PHASE predecessor not yet executed at task-creation time.
  The Predecessor Output section is therefore a runtime-read instruction rather than a
  concrete-deviation carry-forward; the generator must read fr-2-1's landed output. This is the correct
  handling for sequential same-phase tasks and is called out in the prompt.
- A3 (nav dual-consumer) is a medium-confidence assumption first exercised here; the evaluator's
  dual-path browser scenario is the empirical test. If the nav index turns out to need scraping to
  navigate (not deterministically addressable), that is an A3 challenge the fr-2-review gate resolves.
- Determinism stability (disabled animations / fixed viewport) is a capture-hygiene requirement whose
  correctness only shows under agent-browser; the evaluator asserts it directly.

## Post-review revisions (fr-2-review iter-1 REQUEST_CHANGES)

- [Medium] `handoff-runtime-read` is now recorded in fr-2-2's `lessons` array in
  `tasks/index.yaml` (it was empty). The generator prompt, manifest, and this handoff already treated
  it as the prescribed lesson driving the predecessor runtime-read; the index now matches, so the
  generator's "enumerate every prescribed lesson" instruction and the review's lesson-alignment check
  resolve to the intended lesson.
- [Low] The evaluator's browser phase now explicitly neutralises the `harness-url` note in
  `commands.json` — it refers to the removed app-editor harness, not the playground `design:dev`
  server, which IS this task's browser-test target.
