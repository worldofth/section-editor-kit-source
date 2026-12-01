# Task Creation Result — pds-998-1

## Task overview

pds-998-1 ("Fix: restrict Tailwind's sources so the shipped admin CSS depends only on release inputs (and widen package:free's release-input snapshot)") is the only implementation task of Phase 998, Closure fix. The pds-review-full review-fix created it from finding H1, after the maker chose to fix the defect in this spec rather than hand it to go-live (`tasks/pds-review-full/handoffs/human-decision-result-1.md:21`).

Tailwind v4's automatic source detection scanned every non-ignored file under the repository root, including about 17,500 `.context/` files and the two nested site repos that `.ignore` re-includes. So a `.context`-only planning commit changed the shipped admin CSS and the free ZIP sha256. The task pins the CSS input set and widens `package:free`'s release-input snapshot. It then proves, with a selector-set diff, that nothing the product uses was lost, and, with throwaway probes, that the ZIP sha is stable across non-source edits. go-live's sha identity checks (gl-2-3, gl-5-2, gl-7) depend on this contract.

Task creation added one item by maker decision (option (a), 2026-10-13): release builds must stop reading local `.env*` files. The gitignored root `.env` holds `VITE_GOOGLE_MAPS_KEY`. Nothing reads it any more: since skt-2-2 (`b930f1ff`) the Maps key is the plugin's stored option, delivered through `cmsData.googleMapsKey`. Task creation also confirmed the value is in neither dist nor in `build/section-editor-kit`. But `src/contexts/HistoryContext.tsx:7-8` reads two `VITE_*` variables at build time, so a value placed in `.env` would change the shipped bundle where no `git status` snapshot could see it. The maker also noted the stale `.env` line is theirs to remove; the task does not touch the real `.env`.

## Template catalogue patterns referenced

The generator adapts `generator/node-build-script.md`, built around its § "Enumerate the Build's Real Input Set". pds-review-full's Section 3 Rec 4 wrote that section from this exact defect, so it is the backbone. The template's five disciplines mostly do not apply, because the task authors no new packager, enumeration or build hook. Discipline 2 (args-array subprocesses) governs anything added to `package-free.mjs`. `generator/general.md` supplies working discipline. `tasks/pds-998-1.md`, the review-fix's task context, remains the authoritative statement of the six outcomes, and the prompt operationalises it step by step.

One deliberate correction to the template: its proof step names `focus:not-sr-only` as the example probe, which is the very string that caused H1. Reusing a written-down probe is unsound, because writing it into a prompt or template already put it in the old scanned set. The prompt therefore requires probes invented at run time. It also requires a positive control: the probe placed in `src/` must appear in the built CSS before the `.context` and nested-repo probes count. The pds-998-review prompt asks the phase review to consider amending the template.

The evaluator adapts `evaluator/prompt.md`. The validations include `type-check`, `lint` and `build:*`, so the single selection rule picks it over `php-evaluator.md`. It keeps the mechanical, Playwright-Dispatch, subprocess/packaging-audit, verdict and reflection structure, and adds five things:

- a Phase 0 independent "before" build: a temporary restore of `src/index.css` from HEAD with a `cmp`-proven restore, the template's patch round-trip narrowed to one file;
- its own selector extractor;
- its own determinism probes, in `marketing-site` where the generator uses `docs-site`;
- a `.env.local` probe on a different `VITE_` variable;
- a snapshot-completeness audit against the installed Vite source.

There is no agent-browser phase: the browser spot-check moved from pds-review-full belongs to pds-998-review.

The documentation step uses `documentation/standard.md` with its runtime deviation switch. It runs on sonnet because it flips the `[pds-review-full → pds-998-1]` register token and updates `architecture/release-pipeline.md`.

## Validations rationale

The validations array is unchanged from the review-fix's index entry: `[type-check, lint, test, build:free, build:premium, php-test, package-free, check-package, plugin-check, browser]`. Every token exists in `.context/praxis/config/commands.json` (`browser` is the project-wide convention for the browser phase).

- `type-check`, `lint` and `test` cover the `.mjs`, `vite.config.ts` and test edits.
- Both builds are where the shipped CSS changes.
- `php-test`, `package-free`, `check-package` and `plugin-check` are the closure gates the review-fix named: the CSS ships inside the free artifact, so the artifact gates must re-run.
- `browser` maps to the two Playwright spot-check projects, required because the shipped admin CSS changes.

`check-pot` and the docs gates are omitted (no strings or docs change). pds-998-review re-runs the whole closure set, including them.

## Prompt design choices

The generator prompt is optimised for evidence rather than assertion. Each required outcome has a step whose output is a table the evaluator and the phase review can re-derive:

- the input-set enumeration;
- the before/after selector counts with a classification of every removed selector that hits a product path;
- the determinism table with a positive control;
- the `.env` probes.

Three facts that would otherwise cost the generator discovery time are stated with their live locations:

- the Tailwind directive is a nested `@tailwind utilities` inside `.sek-editor, .sek-admin`, not `@import "tailwindcss"`. Task creation confirmed in the installed 4.1.18 `lib.js` that `@tailwind utilities` parses `source(none)` and quoted `source("…")` with no nesting guard, and the prompt still requires the generator to confirm it;
- `SOURCE_STATUS_PATHS` is not exported, and the end-of-run snapshot comparison throws;
- `notes.package-free` restates the snapshot list.

Vite 7.3.6's `envDir?: string | false` type was confirmed in `node_modules/vite/dist/node/index.d.ts`.

The prompt forbids printing, copying or editing the real `.env` in four places (generator scope, Step 4b, boundaries; evaluator header and 2d), because it holds a real credential.

The context array is empty (Mode B). Every runtime read is listed in the prompt, so no static context file was needed.

## Concerns and risks

- The determinism proof runs `package:free` several times, each with a container Composer step, and the full gate set includes `make plugin-check` and two Playwright projects. Generator and evaluator runtimes will be long, so the strict sequencing must hold.
- If `source(none)` on the nested directive does not behave as the installed source suggests, the generator must fall back to a deny-list. That is a recorded deviation.
- Class-(c) selectors (used in PHP or YAML and rescued only by prose) may exist. They are product decisions, so the prompt routes any broken markup it reveals to the handoff rather than letting the generator restyle anything.
- The process environment's `VITE_*` does reach a build under `envDir: false` (installed Vite `loadEnv`, confirmed at round 1). So the generator adds a mandatory fail-closed guard to `package-free.mjs` and imports it into `check-package.mjs`, a small extension of the checker that is in scope by the maker's decision.

## Review rounds

Round 1 (`handoffs/task-creation-review-1.md`, shared with pds-998-review) found 4 High, 4 Medium and 12 Low across both tasks: 93 facts checked, 83 true, 3 false, 7 unverifiable. The maker chose REQUEST_CHANGES ("fix all until recommended approve"). For this task:

- **H4.** The generator now adds a comment above the `@source` block; there was none to rewrite.
- **M1.** The `VITE_*` environment guard is mandatory. Installed Vite 7.3.6's `loadEnv` copies process-env `VITE_*` keys whatever `envDir` is, and task creation confirmed it in `config.js`. `package:free` refuses before building, and `check:package` imports the same function and exits 2 before its freshness rebuild. The generator's boundary therefore widens to `scripts/check-package.mjs` (the env-guard import, its could-not-run result and the header comment only) and `notes.check-package`.
- **M2.** A clean `FREE/dist` hash list is recorded immediately before each `.env.local` probe.
- **M3.** The diagram update names both copies of the snapshot list (the `SNAPSTART` node and the key point at about line 114) and the frontmatter `tasks:`.
- **M4.** The documentation session must not quote the open-note marker.
- **Lows.** L1 (`@source` stays top-level), L2 (the review-fix's `ConfigFormHandler.php` edit), L3 (`build` = `tsc -b && vite build`), L4 (wider evaluator sweep paths), L8 (why the diagram is a direct edit), L11 (an evaluator negative control showing the old config scanned a `.context` probe) and L12 (the exact closed-token form) are applied.

Round 2 (`handoffs/task-creation-review-2.md`) was a delta re-review. It found all 20 round-1 findings addressed (19 cleanly; L10's citation overstated go-live's plan) and raised N1-N11: 1 High, 2 Medium, 8 Low. For this task, N4 (guard tests pass explicit env objects, since Vitest injects `.env` `VITE_*` into `process.env`), N6 (the evaluator's negative control at a named tracked path, with a redo-then-stop branch), N7 ("without rebuilding" proven by the manifest mtime) and N9 (a list mirror is recorded, not edited) are applied. Round 3 (`handoffs/task-creation-review-3.md`) recommended APPROVE: all N1-N11 resolved, 28 of 28 facts true, 0 High, 0 Medium, 4 Low (P1-P4). The maker approved on 2026-10-13. Under the stop rule, the Lows were delivered as `## Reviewer notes (Low)` sections at the end of the affected prompts (pds-998-1 generator: P2; evaluator: P1, P2; pds-998-review review-fix: P3, P4).
