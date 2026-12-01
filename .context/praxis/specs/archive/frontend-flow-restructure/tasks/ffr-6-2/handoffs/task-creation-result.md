# Task Creation Result — ffr-6-2

## Task overview

- **ID / title**: ffr-6-2 — "Update design/adversarial-pre-read.md input contract for the Astro variant primitive and built-output path shape"
- **Phase**: 6 (design Route Rework)
- **Dependencies**: ffr-6-1 (the design route rework — a runtime dependency)
- **What it accomplishes**: A targeted update to the fresh-context adversarial reviewer prompt the `design` route dispatches at Phase 3's close. ffr-6-1 migrated design's render primitive to Astro composition-model `.astro` variants; this task reconciles the reviewer prompt's input contract so its "variant itself" input and its built-output path references describe the `.astro` variant primitive rather than raw standalone Tailwind-HTML. The reviewer's methodology (three-artefact-plus-variant read, budget-adherence synthesis, `limitations` caveat, derived-not-felt disposition, no pass/fail/ranking) is unchanged.

## Template catalogue patterns referenced

- **Generator**: `generator/praxis-reference-or-template-authoring.md` (matches the advisory template). A targeted reviewer-prompt update, not a from-scratch author and not a full route rewrite — the template's reviewer-prompt-authoring shape plus the runtime-read + predecessor-output discipline fits. House convention: empty `context[]` + a folded-in runtime-read list (`adversarial-pre-read.md`, the reworked `design/SKILL.md`, `composition-model.md`) with a live-files-win override.
- **Evaluator**: `evaluator/prompt-markdown-only.md` (thin adapter). No application source, no browser gate (the reviewer has no browser by contract). Phases S / P / Po / Q + `npm run test` no-source-regression guard; no Phase Br.
- **Documentation**: `documentation/standard.md`. A low-latitude targeted edit; no plan-deferred decision is settled, so `standard` (not `deviation`) is correct.

## Validations rationale

`validations: []` — confirmed against `.context/praxis/config/commands.json`. The deliverable is a targeted markdown edit to a reviewer prompt: no `.ts`/`.tsx` (no type-check/lint), no business logic or component (no unit test beyond the no-source-regression guard), no build output, and no user-facing UI flow (no browser). The reviewer prompt itself has no browser access by contract, so a `[browser]` gate would be nonsensical here (contrast ffr-6-1, which drives the playground). The evaluator runs `npm run test` once as a no-source-regression guard per `test-failures-never-out-of-scope`.

## Prompt design choices

- The generator prompt is optimised for a **clean substrate-reference migration without a methodology drift**: it enumerates exactly what changes (the variant-primitive description; the built-output path shape) and what must NOT change (the reviewer's judgement sections), so a literal generator does not "improve" the reviewer's methodology while updating its references.
- **Runtime dependency handling**: ffr-6-1's reworked design handover does not exist until ffr-6-1 runs. The prompt carries a Predecessor Output section instructing the generator to runtime-read the by-then-reworked `design/SKILL.md` Phase 3 handover and reconcile the reviewer's input contract to it **cell-for-cell**, rather than trusting this prompt's paraphrase of a not-yet-existing handover.
- **Producer-consumer reconciliation** is stated explicitly (the qfb-5-review M1/L1 drift shape): the reviewer prompt's consumer-side input contract and design's producer-side handover list drift silently unless a check reconciles them; both the generator prompt and the evaluator prompt carry that cross-check.

## Predecessor deviations

- **ffr-6-1** (design route rework) migrates the render primitive to Astro composition-model `.astro` variants and the built-output path shape, and reworks the Phase 3 adversarial-dispatch handover (what design hands the reviewer). That reworked handover is exactly what ffr-6-2's reviewer-prompt input contract must match — the runtime-read + producer-consumer reconciliation discipline handles the fact that the handover does not exist at ffr-6-2's authoring time. No other predecessor renamed a path ffr-6-2 depends on.

## Post-authoring review fixes (ffr-6 task-authoring review)

The phase-authoring review's "fix all" pass touched ffr-6-2 in two places: (1) the documentation prompt's `current_phase` instruction was corrected from "leave at 5" to "leave at 6" (the live index sets `current_phase` to the phase of `next_task`, which stays within Phase 6); (2) the documentation prompt's standing-open-notes list now includes the new `[ffr-6-1]` → ffr-8-1 note (library reads `library/{pin-id}/` while design writes altitude `design/` folders) so ffr-6-2's doc step carries it forward rather than silently dropping it.

## Concerns and risks

- **Ordering dependency.** ffr-6-2 must run after ffr-6-1 (declared in the index `dependencies: [ffr-6-1]`). If run before, the reviewer prompt's input contract would reconcile against the un-reworked design handover — the runtime-read discipline is the guard, but the dependency order is the primary protection.
- **Scope discipline.** The write surface is `adversarial-pre-read.md` ONLY; the evaluator's boundary-integrity check confirms no leak into `design/SKILL.md`, `composition-model.md`, or the pin templates.
- **Model choice.** Generator sonnet (matches `default_model: sonnet`; a small targeted reviewer-prompt update), evaluator sonnet, documentation haiku.
