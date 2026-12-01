# Task Creation Result — lpl-1-1

## Task overview

lpl-1-1 is Phase 1 of the live-preview-lifecycle spec: enable live preview in the free tier. The task
flips `features.live-preview` from `false` to `true` in `build-profiles/free.yaml`, flips the matching
free-profile manifest assertion in `vite-plugins/feature-flags.test.ts` (around line 272; the premium
assertion at line 213 is untouched), and adds one Vitest case to `src/integrations/yoast/index.test.ts`
covering the Yoast debounce rider — `DEBOUNCE_WINDOW_MS` at `src/integrations/yoast/index.ts:77`
tightens from 1000ms to 500ms when the flag is true, an accepted FR1 behaviour change. The change is
two-line-tiny but its blast radius is not: the flag un-tree-shakes `App.tsx`'s preview branches into
the free bundle, which is why the full validation gate set runs. The phase exists so the spec's later
server/client contract work lands on a surface that is already user-reachable in both tiers.

## Template catalogue patterns referenced

The structural backbone is `generator/config-file-edit.md`: the task brief inlines exact
`old_string`/`new_string` shapes for both edits, and the template's inline-literal-edits contract,
convention discipline, and acceptance-gate self-checks (structural `rg -F` sweep, targeted tool sweep,
surface-containment `git status`) carry through directly. The one deliverable that template does not
cover — authoring the new debounce-rider test — borrows the Vitest-mocking discipline that
`generator/react-component.md`'s non-JSX edge-case guidance codifies (the Yoast bridge module wpi-4-2
is that guidance's canonical example): module-import-time const evaluation, `vi.resetModules()` plus
dynamic `await import('./index')`, stub lifecycle management. Rather than pulling the whole
react-component template in (its hooks/JSX/component-test patterns would be noise), the prompt pins
the test's mechanics to the target file's OWN established pattern — the feature-detection describe
block at lines 358–427 already does resetModules-plus-dynamic-import, so the generator mirrors an
in-file worked example instead of a template abstraction. This is a combining approach: config-file-edit
structure, one section of react-component discipline expressed through an in-file precedent.

## Validations rationale

The array is `[type-check, lint, test, build:free, build:premium, php-test, lint-config, browser]` —
every command confirmed present in `.context/praxis/config/commands.json` (`npm run type-check`,
`npm run lint`, `npm run test --`, `npm run build:free`, `npm run build:premium`, `make test`,
`npm run lint:config`, agent-browser for browser). This is a documented deviation from
config-file-edit.md's usual `[type-check, lint]` subset, per the spec's Phase 1 note: the flag flip
changes the free bundle's contents (editor preview branches un-tree-shake in), so both builds must
succeed, the full Vitest suite guards the flipped assertion and the new rider test, `make test` guards
against PHP-side surprises (none expected — research confirmed no PHP gating — but the gate is cheap
insurance), config lint guards the YAML surface, and the browser smoke is the actual acceptance
criterion: the free site renders the preview panel for a `preview: true` post type.

## Prompt design choices

The generator prompt is optimised for surgical containment and for not fumbling the one genuinely
tricky mechanic. Containment: exact literals inlined for both edits, an explicit three-file surface,
and a boundaries section pre-empting the four known traps (the runtime `feature-flags.json` manifest
is inert with zero consumers — do not add any; both `__FEATURE_LIVE_PREVIEW__` declaration touchpoints
already exist — no `.d.ts`/`vite.config.ts` edits; the Yoast 500ms tightening is accepted FR1
behaviour — do not "fix" it; `main.yaml` already carries `preview: true` — nothing to enable). The
tricky mechanic: `DEBOUNCE_WINDOW_MS` is a module-level const computed at import time and not
exported, so the prompt states outright that the static imports are permanently on the 1000ms window
and the 500ms branch is only reachable via stub-true → resetModules → dynamic import, asserting
behaviourally in the 500–1000ms discrimination window, with stub restoration in cleanup. The evaluator
prompt mirrors these as first-class qualitative checks (a vacuous static-import test is a named
finding) and carries the free-bundle staleness trap (`npm run build` alone rebuilds premium only).
Context arrays are empty by design: the prompt carries an annotated runtime-read list (the two target
files, the Yoast module and test, `free-tier-surface.md` at its stable research path, and App.tsx
read-only), per the self-contained-prompt convention. The lesson `config-enablement` is embedded as
stated facts (the `main.yaml:1` citation) rather than as a copied lesson body.

## Concerns and risks

Low overall. Three residual risks worth naming. First, the new rider test combines two patterns that
never co-occur in the target file — fake timers (debounce block) and resetModules-plus-dynamic-import
(feature-detection block) — and the fresh import re-runs the module IIFE's bootstrap under the active
fake timers. The prompt now names this combination explicitly in Addition 3 (per the phase review's
finding) and directs the generator to drain the bootstrap's initial fetch exactly as the 1000ms test
does before counting; residual risk is a single burned iteration if the interaction still surprises.
Second, the browser smoke depends on the free Docker site being healthy and a `main` entry existing;
the evaluator has create-if-empty instructions but an unhealthy stack becomes a preflight failure
iteration. Third, the free-bundle growth is expected but unquantified here — the Phase 1 review
verifies the un-tree-shaking by content marker (`sek-editor--preview-active` must appear in the free
main chunk post-flip; it is verified absent pre-flip), so an inert flip or a broken free build gets
caught at the phase boundary rather than in Phase 4.
