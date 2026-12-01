# Task Creation Result: psl-1-1

## Task overview

psl-1-1 opens Phase 1 (Source split) of `public-source-launch`. It records how the global-sections flow behaves on the premium site before anything moves, which is the before-state of assumption A1's browser evidence that psl-1-6 cites when it flips the row. It also settles whether `InsertionPoint` fails to insert a global section, a bug the source-split research (`pro-free-source-split.md` §2) only suspected. The fix, if one is needed, stays local because psl-1-4 later routes every `onSelect` caller through one registry-aware helper. The task also records two neighbouring findings: what the Global Sections tab does inside the multi-select section picker, and whether a global section inside a `children` field can reload as a lost stub.

## Template catalogue patterns referenced

The generator combines `generator/react-component.md` (the fix is in `.tsx` components) with a static-context file, `generator/insertion-point-diagnostic.md`, built from `generator/three-outcome-categorisation-context.md`. The static file carries the template's five required sections: the question, the three outcomes (A: the missing `syntheticConfig`; B: not reproducible; C: a different root cause, escalated if it needs psl-1-4's registries), the verification discipline (observe in the browser before reading `addSectionRecipe`), action paths (inline under each outcome in §2, with the documentation format and test latitude stated after them), and the dual-recording convention (§5), with the heading literal and the `D1` flags pinned. §4 holds the two neighbouring probes (section picker, `children` reachability). The template's composition note recommends `general.md` as the backbone; react-component was chosen because the only plausible fix is a component edit. The evaluator adapts `evaluator/prompt.md` and adds an outcome-decision verification phase (the evaluator side of `three-outcome-categorisation-context.md` §5), which reads `## Outcome decision:` by name. Documentation uses `documentation/standard.md` with its runtime deviation switch; D1 is always present, so the deviation format will apply.

## Validations rationale

The array is unchanged: `[type-check, lint, test, build:premium, browser]`. `type-check`, `lint` and `test` cover any `.tsx` change and the new `InsertionPoint.test.tsx` case. `build:premium` is the bundle the premium site serves, and lesson `bundle-rebuild-precondition-for-typescript-regressions` makes it a precondition for the browser step. `browser` is the deliverable, since the diagnostic is a live-site reproduction. `build:free` and `php-test` are excluded because the change is premium-surface TypeScript only. Every token except `browser` (the framework's built-in browser-phase token) is a `commands.json` validation key.

## Prompt design choices

The prompt is built so the generator observes before predicting. The code read at authoring (`findSectionConfigByPath` has no all-lists fallback) makes Outcome A likely, but the prompt states only the question and sends source-reading after the observation. Four environment facts are inlined so the generator does not have to rediscover them. Only `sage` ships `config/post-types/global.yaml`, so the theme gate is resolved with a switch and restore. `InsertionPoint` mounts its modal only when at least two sections are allowed. The free site's certificate has expired, which needs `--ignore-https-errors` on the first `open`. And `wp db query` fails on this stack, so readback uses `wp post meta get`. The section-picker probe carries the maker's decision from task creation: no live config or fixture uses a `section-picker` field, so a throwaway seeded section with a git-clean proof is allowed, with a Vitest render as the fallback. The `children` finding is fix-only-if-reachable, and otherwise routes to psl-1-4 by coordination note. That is why the documentation step runs on sonnet.

## Concerns and risks

The section-picker seed touches a theme directory on a live dev site. The prompt bounds it to one untracked file, any edited YAML reverted byte for byte, and an empty `git status` proof, but a missed revert would leak into a commit. An Outcome C that needs registries ends the task with `decision: needed`, so the orchestrator must route it before psl-1-2 can start, because psl-1-2 depends on psl-1-1. The premium Docker stack was down at authoring, so the generator's preflight will bring it up.

## Revisions after review

Round 1 found the tab-gate description wrong (the trigger and content gate on the flag and `!isGlobalSectionEditContext`; `isPremiumActive && globalSectionsEnabled` only chooses the live tab over the upsell), two commit subjects over 72 characters, and an unworkable scratch-revert check in the evaluator, now replaced by reading the tests against `git show HEAD`. The static file now names the theme section-config directories and states the documentation format and test latitude for every outcome.

Review rounds: `task-creation-review-1.md` (full, REQUEST_CHANGES: 9 H, 11 M, 10 L), `task-creation-review-2.md` (delta, REQUEST_CHANGES: 2 H, 2 L), `task-creation-review-3.md` (delta, APPROVE: 3 L, fixed at the maker's request), `task-creation-review-4.md` (Lows-only, APPROVE: 3 L carried as reviewer notes in psl-1-6 and psl-1-review).
