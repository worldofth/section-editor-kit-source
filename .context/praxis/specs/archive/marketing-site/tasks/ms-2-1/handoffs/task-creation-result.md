# Task Creation Result — ms-2-1

## Task overview

- **ID**: ms-2-1
- **Title**: Lift the 5 elements + wire the icon sprite
- **Phase**: 2 (component lift + hardening), first task
- **What it accomplishes**: Re-derives the five shared design elements (`Button`, `Card`, `ContentCard`, `ArrowLink`, `Icon`) from the playground into `marketing-site/src/components/elements/`, and stands up a self-contained, regenerable icon sprite so the `Icon` element resolves at runtime. It is the foundation the section lifts (ms-2-2/2-3/2-5) compose from.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml` (generator → evaluator → documentation).
- **Generator**: `templates/generator/general.md`, adapted in its Mode-B self-contained-astro shape — empty `context[]`, annotated runtime-read list, live `playground/` + `marketing-site/` trees authoritative. This is the identical shape all five Phase-1 tasks used (ms-1-review Section 3 Rec 1 flagged it as a recurring brief worth a named variant). Added a Predecessor Output section citing the real Phase-1 surface (BaseLayout Props, urls.ts, global.css @theme, self-hosted fonts) per the skill's predecessor-alignment requirement.
- **Evaluator**: `templates/evaluator/prompt.md`, adapted to the Isolated Sub-Package profile (root type-check/lint/test/build → not-applicable; run marketing-type-check + marketing-build). No browser phase (elements have no interactive surface). Qualitative review tuned to element parity, sprite-generated-not-hand-written, sprite completeness, and self-containment.
- **Documentation**: `templates/documentation/standard.md` — mechanical lift with clear constraints, low deviation expectation.

## Validations rationale

`[marketing-type-check, marketing-build]`. Both confirmed present in `config/commands.json`. `marketing-type-check` (astro check) is the load-bearing gate for the element props; `marketing-build` confirms the sprite reference + tokens compile. `marketing-test` is excluded — the Vitest brand gate scans `src/pages`/`src/content`, which this task does not touch. `browser` is excluded — no interactive surface. This corrects the create-tasks index default of `[type-check, build]` (generic root tokens that do not cover the isolated package) to the marketing-scoped tokens Phase 1 established.

## Prompt design choices

- Empty `context[]` + runtime-read list: the playground sources and marketing-site Phase-1 files are canonical live files; a frozen snapshot would go stale (per the "static context declined for canonical files" discipline). No static context files created — none would carry signal beyond the live sources.
- **Icon sprite decision (the one genuine scope choice)**: authored as a self-contained regenerable artefact (marketing-local `scripts/build-icons.mjs` + `src/icons/manifest.json` + `build:icons` script + sprite-build devDeps), recommended over the lighter committed-artifact-only path, because self-containment is the spec's #1 architectural principle and Phase 8 extraction gates on the tree being self-sufficient; also honours `schema-generation-invariant` (sprite is script-emitted). The human approved this at the authoring gate. The generator may fall back to the lighter path but must record it as a deviation.

## Concerns and risks

- **New devDeps**: `@tabler/icons` + `svgstore` are added to marketing-site's `package.json`; the generator verifies exact published versions against the registry and documents any `--legacy-peer-deps` need. Low risk (both are the same deps the working repo-root script already relies on).
- **Sprite regeneration parity**: the marketing-local build must reproduce the root script's per-symbol normalisation (`fill:none`/`stroke:currentColor`/`stroke-width:2`/round caps+joins) faithfully; the evaluator's 12-symbol completeness sweep is the net.
- No predecessor deviations affect this task — Phase 1 landed clean (all ms-1-* single-iteration passes); the only Phase-1 addition of note (ms-1-4's `env.d.ts` + the L1 `placeholder-hosts.ts` extraction) does not change the surface this task builds on.

## Post-review adjustment (ms-2-review authoring-review, finding Q-1)

`schema-generation-invariant` was added to this task's `lessons` array in `tasks/index.yaml` (previously `[]`). The generated-artefact discipline genuinely applies to the script-emitted icon sprite (mirroring ms-1-2 and ms-8-1, which both carry the lesson); the generator/evaluator prompts already invoked it in prose, so this aligns the prescribed-lessons audit trail with the guidance the prompts embed. The plan's "Phase 2: none with a specific match" note is scoped to React-component disciplines, which do not apply here — the generated-artefact discipline is the exception.
