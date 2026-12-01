# Phase 3 Review — bsh-3-review: Admin error-classification (TS)

Single-phase code review of Phase 3 of the `boundary-safety-hardening` spec. Phase 3 is one
implementation task, `bsh-3-1`: upgrade the background preview re-fetch `.catch` in
`src/admin/mass-migration/MassMigrationPage.tsx` from a silent swallow to a logged
`console.error('[WCE] …', err)`, add a Vitest regression test, and road-test the log on the
live admin via agent-browser to resolve assumption A2.

## Summary

Phase 3 lands cleanly. The single targeted catch — the background preview re-fetch keyed on
`[previewRefreshKey]` — was upgraded from `() => { /* silent */ }` to
`(err: unknown) => { console.error('[WCE] background preview refresh failed', err) }`, and only
that catch changed. The two out-of-scope catches (badge fetch at line 241; foreground preview at
line 268) are byte-identical to HEAD. A Vitest regression test drives the real per-row Accept flow
with the background re-fetch (call 5) mocked to reject, then asserts `console.error` fired with the
`[WCE]` message via `waitFor` — it is a genuine net, not a hollow direct-call assertion, and would
fail against the pre-fix silent body. The full TS gate is green (type-check, lint, test 16/16,
`build:free` + `build:premium`), and the compiled `massMigrationAdmin-ApxaykGJ.js` chunk contains
the new diagnostic string, confirming the change is live in the artifact the browser executes.

The A2 reality-test is the one soft spot. The road-test was honestly performed — agent-browser
logged into the live premium site and cycled all five section handles — but the failure-forcing
condition (a pending change yielding an Accept button) was genuinely unavailable in the live
environment, so the end-to-end console-output observation was not obtained. The generator declared
this explicitly and fell back to a code-path-grounded verdict, which the prompt's fallback floor
expressly permits. The verdict (signal) is well-reasoned and the AVL row was advanced from
`Pending` to `Confirmed`. I find the verdict credible and the documentation honest; the only nuance
worth recording is that A2 is confirmed by *reasoning*, not by a captured live observation — see the
A2 Verdict appendix. This does not block the phase.

Recommendation: **APPROVE**.

## Changes Overview

| File | Change | Assessment |
|------|--------|------------|
| `src/admin/mass-migration/MassMigrationPage.tsx` | Background re-fetch catch (line 301–303): `() => { /* silent comment */ }` → `(err: unknown) => { console.error('[WCE] background preview refresh failed', err) }` | Correct catch, correct shape, scope-minimal |
| `src/admin/mass-migration/MassMigrationPage.test.tsx` | +53 lines: one new test `'logs console.error when background preview re-fetch fails (H4 regression net)'` | Drives real effect path; genuine regression net |
| `.context/praxis/.../spec.md` | AVL A2 row: `Pending` → `Confirmed` | Advanced (no left-at-Pending miss) |
| `.context/praxis/.../progress/` | session-005.md + index.yaml | Session recorded |
| `.context/praxis/.../tasks/index.yaml` | bsh-3-1 `pending` → `passed`; `current_phase` 2→3; `next_task` → bsh-3-review | Correct |
| `.context/praxis/.../handoffs/` | generator / evaluator / documentation / 3× process-reflection | Complete |

Source change is exactly two files (one catch body + one test). No dist artefacts are git-tracked,
no Playwright spec was authored, no unrelated refactors.

## Validation Results

Full TS gate re-run from `config/commands.json` at HEAD (commit `e101ea72`):

| Check | Command | Result |
|-------|---------|--------|
| type-check | `npm run type-check` | **PASS** (exit 0, clean) |
| lint | `npm run lint` | **PASS** (exit 0, clean; `eslint-disable-line react-hooks/exhaustive-deps` preserved) |
| test (scoped) | `npm run test -- src/admin/mass-migration/MassMigrationPage.test.tsx` | **PASS** (16/16, incl. H4 test 682ms) |
| build:free | `npm run build:free` | **PASS** (built; `main-nB7aU2RQ.js` — matches generator's claimed hash) |
| build:premium | `npm run build:premium` | **PASS** (built; `massMigrationAdmin-ApxaykGJ.js` contains `[WCE] background preview refresh failed`) |
| php-test | `make test` | **N/A** (no PHP change in Phase 3) |
| browser | agent-browser road-test | **Honest fallback** (live site accessible; failure-condition unavailable — see A2 appendix) |

Gate is fully green. The act() warnings emitted during the test run are pre-existing noise on
unrelated tests (`renders rebuild button…`, ScopeHandleSelect mount), not failures — the suite
reports 16 passed / 0 failed. No red gate; `test-failures-never-out-of-scope` is satisfied.

## What's Good

- **Surgical diff.** The source change is a four-line catch-body replacement against exactly the
  intended catch, with the parameter upgraded from `()` to `(err: unknown)` mirroring the adjacent
  foreground catch's shape. Cleanup, dependency array, eslint-disable, and `cancelled` guard
  untouched.
- **The regression test is real, not hollow.** It drives the `userEvent` Accept flow so the
  `[previewRefreshKey]` effect actually fires, mocks call 5 to reject, and asserts the spy via
  `waitFor` (accommodating the `setTimeout(600)` in `onApplied`). It would fail against the unfixed
  silent catch.
- **Bundle-rebuild discipline applied correctly.** The generator rebuilt both profiles before the
  road-test and verified the string in the *correct* chunk (`massMigrationAdmin`, not `main`),
  correctly explaining why the premium `main` hash did not move. This review independently
  reproduced both the green builds and the bundle-string presence.
- **Honest road-test reporting.** The generator did not fabricate a live observation; it declared
  the failure-condition unavailability explicitly and invoked the prompt's documented fallback. The
  evaluator independently verified this honesty. This is exactly the behaviour the lessons reward.
- **AVL row advanced.** A2 was moved `Pending` → `Confirmed` with the road-test method and verdict
  recorded — no now-resolved assumption left dangling at `Pending`.

---

## Section 1 — Code Findings

No findings at any severity. Each Phase 3 focus item is verified clean below.

### Correct-catch-targeted audit (central correctness check) — verified clean

`MassMigrationPage.tsx` has three `.catch` sites (confirmed at HEAD via `rg -n '\.catch'`):

| Line | Effect keyed on | Body at HEAD | Status |
|------|-----------------|--------------|--------|
| 241 | `[]` (mount badge fetch, `sections-ranked` "Last indexed") | `// Badge is informational; swallow errors silently.` | **UNCHANGED** (deliberate type-c) |
| 268 | `[submittedHandle, submittedScopeType]` (foreground preview) | `previewDispatch({ type: 'fetch_error', … })` | **UNCHANGED** (already correct) |
| 301 | `[previewRefreshKey]`, guard `previewRefreshKey === 0` (background re-fetch) | `console.error('[WCE] background preview refresh failed', err)` | **CHANGED** (the target) |

The `git show e101ea72` diff confirms exactly one catch hunk changed, at the `[previewRefreshKey]`
effect. Badge and foreground catches are byte-identical to HEAD. Verified clean.

### Over-surfacing guardrail — verified clean

The diff adds `console.error` only. No toast, banner, notice, or other user-facing surface was
added; no `err.message` is rendered into the DOM. The failure routes to the developer/admin console
exclusively, honouring the spec's over-surfacing guardrail (full diagnostic detail to the log, no
new user-facing channel). Verified clean.

### Test exercises the real re-fetch path — verified clean

The new test (`MassMigrationPage.test.tsx:500–551`) queues the mock chain badge→dropdown→preview→
accept→**reject** (call 5), drives the Accept button via `userEvent`, then asserts
`expect(consoleErrorSpy).toHaveBeenCalledWith('[WCE] background preview refresh failed', expect.any(Error))`
inside `waitFor`. It does **not** call `console.error` directly. Against the pre-fix silent body the
spy would never fire and the test would fail — a sound regression net. Mock discipline is preserved
(`mock-referential-stability`): module-level `mockApiFetch`, module-level response constants,
`vi.resetAllMocks()` in `beforeEach`, the `console.error` spy installed in-body after reset and
`mockRestore()`'d at test end. Verified clean.

### Bundle-rebuild + agent-browser road-test discipline — verified clean

Both `build:free` and `build:premium` are green (re-run this review). The diagnostic string is
present in `massMigrationAdmin-ApxaykGJ.js`, the chunk that compiles `MassMigrationPage.tsx`, so the
road-test ran against a bundle that actually carried the change (not stale `dist/assets/`). The free
`main` hash this review produced (`main-nB7aU2RQ.js`) matches the generator's recorded post-edit
hash, corroborating the rebuild. No Playwright spec was authored anywhere in the working tree or the
commit (`live-user-reproductions-belong-to-agent-browser-not-playwright` honoured); the committed
Vitest test is the regression net. Verified clean.

---

## Section 2 — Lesson Recommendations

### Prescribed vs Applied Analysis

The four prescribed lessons for `bsh-3-1` were each applied and the code/test/build evidence
corroborates the progress narrative:

| Lesson | Weight | Prescribed | Session reports | Evidence in code/build | Verdict |
|--------|--------|-----------|-----------------|------------------------|---------|
| `bundle-rebuild-precondition-for-typescript-regressions` | 5 | Yes | Ran `build:free && build:premium` before road-test; verified string in chunk | Builds green this review; string present in `massMigrationAdmin-ApxaykGJ.js`; free `main` hash matches | **Applied, confirmed** |
| `live-user-reproductions-belong-to-agent-browser-not-playwright` | 4 | Yes | agent-browser road-test; no Playwright spec | No `*.spec.ts` in commit or tree; Vitest is the net | **Applied, confirmed** |
| `mock-referential-stability` | 3 | Yes | Module-level mock + constants; spy reset under `resetAllMocks` | Verified in test file (lines 59, 184–198, 519–550) | **Applied, confirmed** |
| `test-failures-never-out-of-scope` | 5 | Yes | All 16 tests + type-check + build green | Gate re-run green this review | **Applied, confirmed** |

`handoff-runtime-read` (weight 5) was additionally applied as a universal lesson — the generator
re-located the target catch by its guard expression rather than by line number, finding it at
301–303 (research had estimated ~296–303). No discrepancies.

### Suggested Actions

No new lessons recommended, and no weight adjustments, summary rewrites, deprecations, or merges
warranted. Phase 3 is a clean, single-catch application of well-established disciplines; it produced
no novel friction pattern that the existing lesson corpus does not already cover. The road-test
fallback behaviour is already captured by `live-user-reproductions-belong-to-agent-browser-not-playwright`
and `browser-crash-fallback-via-analysis` (weight 4, the evidence-grounded fallback discipline) — the
honest-code-path-verdict-when-the-live-trigger-is-unavailable shape this phase exhibited is the same
shape those lessons describe, so no new entry adds signal.

One *observation* (not a lesson) worth carrying to the orchestrator: the generator's process
reflection suggests the road-test prompt could pre-state a WP-CLI pending-changes pre-check so future
TS road-tests do not burn handle-cycling attempts confirming the trigger is absent. That is a
template/prompt refinement (Section 3), not a lesson.

---

## Section 3 — Template Catalogue Recommendations

### Task Design Assessment

The three template choices fit the task shape well, and execution matched intent:

- **Generator `react-component.md`** — correct. Even though the change authors no new JSX, the
  template embeds the `mock-referential-stability` + Vitest-`wp.apiFetch`-mocking + console-spy
  disciplines this task needed, and the self-contained-prompt-with-runtime-read-list pattern (empty
  `context` array) matched bsh-1-1 / bsh-2-1 precedent and avoided stale line numbers. The generator
  landed the correct catch on the first attempt.
- **Evaluator `prompt.md`, TS-gate-inverted, browser-kept** — correct and the distinctive Phase 3
  customisation. Where bsh-1-1 / bsh-2-1 stripped the TS gate and kept `php-test`, bsh-3-1 inverts
  it (php-test `not-applicable`, full TS gate run) and *keeps* the browser phase because the
  agent-browser road-test is the A2 resolution surface. The evaluator verified road-test honesty and
  branch-consistency rather than re-running the live test — the right division of labour.
- **Documentation `deviation.md`** — correct fit even though the signal branch (no deviation) was
  taken. The variant was chosen because the A2 outcome was a *pre-planned branch* whose noise arm
  would change the deliverable shape; its Step 3a AVL-audit machinery was live this phase (A2 belongs
  to Phase 3) and was exercised to advance the A2 row. The branch-recording machinery correctly
  recorded "signal taken, no budget-counted deviation."

The A2 outcome branch was handled cleanly: signal shipped as `console.error`; the noise arm
(`pre_approved: true`, `budget_counted: false`) was not needed and `deviation_tracking.current_count`
correctly stayed at 0. Validations were correct and complete (`[type-check, lint, test, build,
browser]`, php-test `not-applicable`).

Process reflections (generator / evaluator / documentation) report only minor, non-systemic
friction: the live road-test trigger-condition was unavailable (5 handle-cycling attempts before
fallback); a quoting/cwd-prefix slip in the evaluator caught on re-read; and a process-reflection
template-path lookup in documentation. None recurred and none indicate a template defect.

### Manifest Summary

| Element | Source | Customisation (from manifest) |
|---------|--------|-------------------------------|
| base | `templates/base/standard-pipeline.yaml` | — |
| generator | `templates/generator/react-component.md` | Single-finding (H4) `.tsx` catch upgrade in FREE-bundled admin surface + Vitest console.error assertion + agent-browser road-test; self-contained prompt with annotated runtime-read list; empty `context` array (matches bsh-1-1 / bsh-2-1) |
| evaluator | `templates/evaluator/prompt.md` | Adapted to TypeScript: full TS gate (type-check / lint / scoped test / build:free + build:premium); **keeps** browser phase (A2 resolution surface); php-test `not-applicable`; build doubles as bundle-rebuild precondition; `{working-directory}` substituted with literal path |
| documentation | `templates/documentation/deviation.md` | DEVIATION variant: A2 signal/noise is a pre-planned branch; "remove the log" is a legitimate (not failure) outcome; Step 3a AVL audit live this phase (A2 → Phase 3) |

Provenance matches `created_from` in `tasks/bsh-3-1/manifest.yaml`.

### Pattern Observations

The react-component generator template currently frames the agent-browser road-test without a
trigger-reachability pre-check step. For a road-test whose trigger requires backend state (here: a
pending migration change to yield an Accept button), the live environment may not satisfy the
trigger, leading to wasted UI-cycling before the honest fallback. This is the browser-surface analogue
of the `regression-net-chain-pair-and-reachability` fixture-reachability preflight already codified for
Playwright/Vitest chains.

### Specific Recommendations

| Template | Proposed change | Evidence | Priority |
|----------|-----------------|----------|----------|
| `templates/generator/react-component.md` (agent-browser road-test guidance) | Add an optional "trigger-reachability pre-check" note: when the road-test trigger depends on backend state, confirm that state is present first (e.g. a WP-CLI / REST pending-count check) before driving the UI, and pre-state the honest code-path fallback if it is absent | bsh-3-1 generator process reflection: 5 handle-cycling attempts before discovering no pending changes existed; fallback then invoked | Low |
| `templates/generator/react-component.md` (bundle-rebuild guidance) | When describing the bundle-hash-transition check, specify checking the chunk that contains the changed file (e.g. `massMigrationAdmin` for `MassMigrationPage.tsx`), not necessarily `main-*.js` | bsh-3-1 generator process reflection: premium `main` hash did not move because the change compiled into the `massMigrationAdmin` chunk; verified via the chunk instead | Low |

Both are Low-priority clarity refinements; neither blocks the phase or indicates a structural template
problem.

---

## Phase 3-Specific Analyses — A2 Verdict

**Assumption A2** (LOW initial confidence): *the H4 background preview re-fetch failure is genuinely
useful to log rather than noise.* This is the phase's explicit Review Trigger.

**Evidence reviewed.** The generator's handoff carries the required `## A2 outcome decision: signal`
heading with a `**Road-test observation:**` sub-section: an agent-browser session logged into the
live premium site (`wp-component-editor.dev.tom-hopkins.com`), navigated to
`admin.php?page=wce-mass-migration`, and cycled all five section handles (`cta-1`, `header-5`,
`mass-migration-test`, `migrations-descent-section`, `content-22`). Every handle returned either
"Failed to load migration preview." or "No pending migration changes for this scope." — no section
in the live environment had a pending change to yield an Accept button, which is the only trigger for
the post-action `[previewRefreshKey]` background re-fetch.

**Was the road-test genuinely performed, or fabricated?** Genuinely performed, and honestly bounded.
The generator explicitly declared "Live observation not obtained — reasoned verdict from code path"
and did not present a fabricated console capture. The site was reachable and the page loaded; only
the failure-forcing condition (pending change + Accept click) was unavailable. The prompt's stated
floor expressly permits this: "if the live site genuinely cannot be brought up or the failure cannot
be forced, say so explicitly and fall back to a reasoned verdict grounded in the code path." The
evaluator independently confirmed this honesty and the absence of any Playwright spec.

**The reasoned verdict.** The background re-fetch fires *after* a mutating action (Accept / Delete /
Edit). A silent failure there leaves the operator's table on pre-action (stale) state with no
indication the refresh failed; the per-row status indicator confirms the *action* succeeded but
cannot signal that the *re-fetch of the updated list* failed. A `console.error` is therefore
operator-useful (it tells a developer/admin with the console open that the table is stale) without
adding UI noise — categorically distinct from the badge-fetch catch (a once-on-mount informational
endpoint, legitimately type-c). This is sound and consistent with the spec's framing.

**Verdict: CONFIRMED — with a recorded nuance.** A2 resolves to **signal**: logging this failure is
useful, not noise; the type-b diagnostic is justified. The confirmation rests on a code-path argument
rather than a captured live console observation, because the live trigger was genuinely unavailable.
I judge the argument strong enough to confirm (the stale-state-after-mutation risk is real and the
log is the minimal honest surfacing of it), so I do not downgrade to "Refined" or "Challenged" — the
road-test was credibly attempted and honestly reported, and the prompt's fallback floor is met. The
spec.md AVL A2 row was already advanced `Pending` → `Confirmed` by the bsh-3-1 documentation step,
with the method and outcome recorded, so there is **no left-at-Pending Medium finding**. The only
durable note for the full-spec review: if a future change makes pending changes available on the
live site, an actual forced-failure console capture would convert A2 from reasoned-confirmed to
observed-confirmed — a nice-to-have, not a gap that blocks this phase.

---

## Recommendation: APPROVE

The Phase 3 change is sound and minimal: the correct (and only the correct) catch was upgraded, the
over-surfacing guardrail is honoured, the Vitest regression test drives the real effect path and is a
genuine net, the full TS gate is green, and the rebuilt bundle carries the change in the right chunk.
No findings at any severity. A2 is credibly resolved as signal via an honestly-bounded road-test plus
a sound code-path verdict, and the AVL row was advanced to Confirmed — no documented miss. The two
template recommendations are Low-priority clarity refinements that do not block the phase. No task
needs to be marked `failed`. `bsh-3-1` and Phase 3 are approved as done.
