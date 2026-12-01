# Task Creation Result — ffr-1-3

## Task overview

ffr-1-3 reconciles the `design-floor.mjs` gate wrapper with the Astro build-then-serve model from ffr-1-1 and keeps `design-floor.test.ts` green. It depends on ffr-1-1. Reading the live files during authoring showed the task is lighter than the plan's line-refs implied: `flattenVariant(variantUrl)` is URL-driven and agnostic to whether the page came from plain-Vite or Astro (build-time slot resolution yields a normal static DOM), and the spec's fixtures are pre-flattened detector inputs under `scripts/__fixtures__/design-floor/` that are unrelated to playground URLs. So the real deliverables are: reconcile the wrapper's built-model URL/route-shape assumptions (chiefly the doc comment) to ffr-1-1's actual built route, prove `flattenVariant` navigates the built page and still yields a standalone document, and keep the spec green.

## Template catalogue patterns referenced

Generator from `generator/general.md` (Node script rework), adapted into a self-contained prompt with an empty `context[]`, an annotated runtime-read list, and a Predecessor Output section pointing at ffr-1-1's handoff. The prompt was deliberately reframed against reality (URL-driven wrapper, detector-only fixtures) and explicitly authorises a near-no-op-with-evidence outcome per `regression-not-reproducible-is-a-valid-outcome`. Evaluator is `evaluator/prompt.md` adapted to type-check/lint/test plus a bespoke wrapper-run check. Documentation is `documentation/deviation.md`.

## Validations rationale

Widened from the plan's `[test]` to `[type-check, lint, test]`; all three exist in `config/commands.json`. The task may edit the `.mjs` wrapper and the `.test.ts` spec, so type-check and lint are cheap insurance against introduced type/lint errors, consistent with the user's `test-failures-never-out-of-scope` rule. `test` is scoped to the floor spec (plus a full `scripts/` pass) and confirms the load-bearing `low-contrast` full-engine-live assertion still fires.

## Prompt design choices

The prompt is optimised to keep the generator honest: it names the URL-driven, Astro-agnostic reality of `flattenVariant`, warns against churning the detector fixtures, and explicitly authorises (and defines the evidence shape for) a near-no-op. The Predecessor Output section ties the URL/route reconciliation to ffr-1-1's actual built route rather than the plan's example. No static context staged.

## Concerns and risks

The main risk is over-eager change: a generator pattern-matching on the plan's heavy line-refs could churn the wrapper or the detector fixtures unnecessarily. The prompt and evaluator both counter this by framing a small faithful diff as the correct outcome. The bespoke wrapper-run depends on a built playground being available; both the generator and evaluator prompts provide a Read-verify / reasoned-analysis fallback. If ffr-1-1's built route shape is unusual, the doc-comment reconciliation is the load-bearing edit and must match ffr-1-1's handoff exactly.
