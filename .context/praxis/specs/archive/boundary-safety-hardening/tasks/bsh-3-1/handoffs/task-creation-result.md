# Task Creation Result — bsh-3-1

## Task overview

`bsh-3-1` is the single implementation task of Phase 3 (Admin error-classification, TS). It closes audit
finding H4: the background preview re-fetch in `src/admin/mass-migration/MassMigrationPage.tsx` swallows
its failure silently with a justifying comment, but because that re-fetch fires *after* a mutating
per-row action (Accept / Delete / Edit), a silent failure leaves the operator on pre-action (stale)
state — a stale-data-drives-wrong-decision loop. The deliverable upgrades the one background-refresh
`.catch` from a silent swallow to a logged `console.error('[WCE] …', err)` (type-b), adds a Vitest
regression test that drives the real re-fetch path and asserts the log fires, and road-tests the log on
the live WordPress admin via agent-browser to resolve assumption **A2** (is the log signal or noise?).
The badge-fetch catch and the foreground-preview catch are explicitly out of scope and left unchanged.

This task carries the spec's only live assumption reality-test. A2 has two pre-planned outcomes: signal
(ship the `console.error`) or noise (re-affirm the swallow as a deliberate documented type-c choice,
recorded as a pre-approved deviation). Both are correct outcomes; the road-test decides.

## Template catalogue patterns referenced

The generator adapts `templates/generator/react-component.md`. Per that template's own selection
guidance, a `.tsx` catch upgrade with an accompanying Vitest test that mocks `wp.apiFetch` and asserts a
`console.error` on a rejection path is squarely react-component territory — the template embeds the
`mock-referential-stability` and Vitest-mocking disciplines this task needs, even though the change
authors no new JSX. The prompt is self-contained with an annotated runtime-read list (target file +
test file + ground-truth §H4 + `commands.json`); the `context` array is empty, matching the
self-contained-prompt pattern bsh-1-1 and bsh-2-1 established (line numbers in any static copy would go
stale exactly as `handoff-runtime-read` warns).

The evaluator adapts `templates/evaluator/prompt.md` but **inverts the technology** relative to bsh-1-1
/ bsh-2-1: where those stripped the TS gate and kept `php-test`, bsh-3-1 strips `php-test`
(`not-applicable`) and runs the full TS gate (type-check / lint / test scoped to
`MassMigrationPage.test.tsx` / build via `build:free` + `build:premium`). The browser phase is **kept**
(it was stripped for the two PHP phases) because the agent-browser road-test is the A2 resolution
surface; the evaluator verifies the road-test was genuinely performed (agent-browser, not Playwright)
and the A2 verdict is evidence-grounded rather than re-running the full live test.

The documentation prompt uses the **deviation** variant (`templates/documentation/deviation.md`), not
the standard variant — because the A2 signal/noise outcome is a pre-planned branch and the noise branch
changes the deliverable shape (a documented type-c comment + an inverted test instead of `console.error`).
The deviation variant's branch-recording machinery and its live Step 3a AVL audit fit this phase
(contrast bsh-1-1's deviation variant, which was chosen for the XOR-at-args expression risk, and
bsh-2-1's standard variant, which had no outcome branch).

## Validations rationale

The validations array is `[type-check, lint, test, build, browser]` (already set in the global index;
left unchanged). The task touches TypeScript (`MassMigrationPage.tsx` + `MassMigrationPage.test.tsx`):
`type-check` and `lint` for the `(err: unknown)` upgrade and ESLint conventions; `test` for the new
Vitest regression assertion; `build` because the WordPress admin executes the compiled bundle and the
build doubles as the bundle-rebuild precondition for the road-test (lesson
`bundle-rebuild-precondition-for-typescript-regressions`); `browser` for the agent-browser road-test
that resolves A2. There is no PHP change, so `php-test` is `not-applicable`. All commands were confirmed
present in `config/commands.json` (`type-check`, `lint`, `test`, `build:free`, `build:premium`, plus the
WordPress site URLs / credentials / `wp-login-flow` for the road-test).

## Prompt design choices

The generator prompt is optimised against this task's two principal risks. First, **targeting the wrong
catch**: `MassMigrationPage.tsx` has three `.catch` sites, and the prompt names all three by the
`useEffect` each lives in, explicitly ruling out the badge catch (`sections-ranked`, documented type-c,
out of scope) and the foreground catch (already dispatches `fetch_error`), so the generator can only
land on the `[previewRefreshKey]`-keyed background re-fetch. Second, **the A2 noise branch being read as
a failure**: the prompt names the branch explicitly under a `## A2 outcome decision: signal | noise`
heading, instructs the generator to record the noise branch as a pre-approved (`budget_counted: false`)
deviation and to invert the Vitest test accordingly, and tells it not to treat "the deliverable became a
comment" as failure — the plan's Deviation Budget pre-approves this branch.

The prompt also front-loads the two procedural lessons this task historically regresses on: the
bundle-rebuild precondition (the admin runs `dist/assets/`, not the `.tsx` source, so `build:free &&
build:premium` must run before the road-test) and the agent-browser-not-Playwright discipline (the
road-test is a live observation, not a committed Playwright spec — the Vitest test is the committed
regression net). The Vitest guidance points the generator at the existing "shows Applied indicator after
Accept action" test as the harness sibling to clone (it already drives the per-row Accept flow that
triggers the background re-fetch) and reminds it about the `setTimeout(600)` in the `onApplied` callback
(use `waitFor`) and the module-stable `console.error` spy reset under `vi.resetAllMocks()`.

No static context files were created — the prompt is self-contained with a runtime-read list, avoiding
duplication of source the generator must read live anyway.

## Concerns and risks

Scope is tightly bounded (one catch body plus one test in one file), and the change mirrors the
`(err: unknown)` shape an adjacent catch in the same file already uses, so the implementation risk is
low. The genuine uncertainty is **A2 itself** — whether the log proves signal or noise — which is by
design resolved only by the road-test; both outcomes are pre-planned and neither is a failure. A
secondary risk is **road-test fidelity**: the live observation requires the premium Docker site up and a
forced background-refresh failure (e.g. devtools request-blocking of `/wce/v1/migrations/preview`); the
prompt instructs an honest code-grounded fallback verdict if the live site genuinely cannot be exercised,
explicitly stating the live observation was not obtained rather than fabricating one, and the evaluator
checks for that honesty. The bundle-rebuild and agent-browser-not-Playwright lessons are weight-5 and
weight-4 respectively and have regressed in prior specs, which is why both are stated as load-bearing
steps in the generator prompt and audited in the evaluator.

## Post-review revisions (Phase 3 review, REQUEST_CHANGES)

Two clarity refinements applied after the phase review, neither changing the design choices above: the
generator prompt's A2 noise-branch now carries a concrete documented-type-c comment example (so the
generator has a verbatim shape to land if the road-test shows noise), and the evaluator's red-gate
verdict discipline now states explicitly that any red mechanical check is a finding and the task does not
pass (reinforcing `test-failures-never-out-of-scope`, previously implied by the "Verdict discipline on a
red gate" section).
