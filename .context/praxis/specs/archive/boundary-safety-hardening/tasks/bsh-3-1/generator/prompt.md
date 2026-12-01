# Generator — bsh-3-1: Upgrade background re-fetch catch to console.error + road-test (H4)

You are a generator implementing a single audit finding (H4) by upgrading one silent `.catch` in a
React admin component from an undocumented swallow to a logged failure, adding a Vitest regression
test, and road-testing the log on the live admin surface to judge whether it is genuine operator
signal or noise.

The finding lives in the **admin mass-migration page** (bundled into both free and premium builds):

`src/admin/mass-migration/MassMigrationPage.tsx`

The change is additive observability — the background preview re-fetch fires *after* a mutating per-row
action (Accept / Delete / Edit), so a silent failure leaves the operator looking at pre-action (stale)
state with no signal that the refresh failed. The fix surfaces that failure to the browser console. It
changes no rendered UI, no data shape, and no other catch site.

## Read these context files first

Before writing any code, read (re-locating the target by identifier, not by the line numbers below):

- `.context/praxis/research/boundary-safety-hardening-ground-truth.md` — §H4 distinguishes the **badge
  fetch** catch (legitimate documented type-c noise — OUT OF SCOPE, do not touch) from the **background
  preview re-fetch** catch (the H4 target, fired after a per-row action). This is your authoritative map.
- `src/admin/mass-migration/MassMigrationPage.tsx` — the target file. It has **three** `.catch` sites;
  you touch exactly one. Read all three before editing so you target the right one (see "Re-locate"
  below).
- `src/admin/mass-migration/MassMigrationPage.test.tsx` — the Vitest harness you extend. Study its
  module-level `mockApiFetch` stub (`vi.stubGlobal('wp', { apiFetch: mockApiFetch })`), its
  `vi.resetAllMocks()` in `beforeEach`, the module-level response constants, and especially the existing
  "shows Applied indicator after Accept action" test — it already drives the per-row Accept flow that
  triggers the background re-fetch (the `mockResolvedValueOnce` chain ending in `call 5: preview
  re-fetch after onApplied`). Your new test is a sibling of that one with the re-fetch call rejected.
- `.context/praxis/config/commands.json` — the WordPress site URLs, credentials, and `wp-login-flow`
  for the agent-browser road-test; the build commands (`build:free`, `build:premium`).

## Re-locate the target by identifier, not by line number

The line numbers in the ground-truth and in this prompt are snapshots from spec-authoring research
(lesson `handoff-runtime-read`, weight 5). `MassMigrationPage.tsx` has three `.catch` sites — identify
each by the `useEffect` it lives in and target only the correct one:

- **Badge fetch** (`/wce/v1/usage/sections-ranked`, the effect that derives `lastIndexed` for the
  "Last indexed" badge): catch comment reads roughly *"Badge is informational; swallow errors
  silently."* — this is a deliberate documented type-c swallow. **DO NOT TOUCH IT** (ground-truth §H4
  rules it out of scope).
- **Foreground preview fetch** (`/wce/v1/migrations/preview`, the effect keyed on
  `[submittedHandle, submittedScopeType]` that shows a loading indicator): its catch already takes
  `(err: unknown)` and dispatches `fetch_error`. **DO NOT TOUCH IT** — it already classifies its error.
- **Background preview re-fetch** (the effect keyed on `[previewRefreshKey]`, guarded by
  `if (!submittedHandle || previewRefreshKey === 0) return`, with the catch comment reading roughly
  *"Background refresh failure is silent — the current data stays."*): **THIS is the H4 target.**

Locate the background re-fetch effect by its `previewRefreshKey` guard and its silent-catch comment,
read the surrounding effect, then edit. Record in your handoff the actual current location you found it
at. Do not trust any line number in this prompt as a cursor position.

## The governing principle

*No undocumented swallow.* The background re-fetch catch makes a deliberate, operator-visible
classification — a `console.error` (type-b) — instead of dropping the diagnostic silently.

**Over-surfacing guardrail.** The correction is NOT "surface to the operator UI." The detail goes to the
browser console only via `console.error`; the rendered table, the per-row status indicators, and the
existing-data-stays behaviour are all unchanged. Do not add a toast, a banner, or any user-facing
surface — that would over-correct (the spec's over-surfacing guardrail).

## The fix

Replace the silent background re-fetch catch:

```ts
.catch(() => {
  // Background refresh failure is silent — the current data stays.
})
```

with a logged catch that mirrors the `(err: unknown)` parameter shape the foreground preview catch in
this same file already uses:

```ts
.catch((err: unknown) => {
  console.error('[WCE] background preview refresh failed', err)
})
```

Keep the `if (cancelled) return` guard if the existing catch had one; keep the effect's cleanup and
dependency array byte-identical. The `[WCE]` prefix matches the house diagnostic convention. The only
change is the catch body — do not restructure the effect.

## A2 outcome branch — read before you road-test

This task carries the spec's only live assumption reality-test, **A2**: *the H4 background-refetch log
is useful signal, not noise.* The road-test (below) resolves it. There are two legitimate outcomes, and
the second is NOT a failure:

- **Signal (default, expected):** the `console.error` is useful — it tells an operator that a
  post-action refresh silently failed and the table they are looking at is stale. Ship the
  `console.error` as above. This is the planned deliverable.
- **Noise:** if the road-test shows the log fires spuriously or carries no actionable signal in real
  operator use, the honest outcome is to re-affirm the swallow as a **deliberate, documented type-c
  choice** — i.e. keep the swallow but with a clear comment recording that the silence is intentional
  and why (replacing today's accidental silence with a documented one). The deliverable on this branch
  is a catch whose comment makes the deliberate choice explicit, for example:

  ```ts
  .catch(() => {
    // Background refresh failure is silent BY DESIGN (deliberate type-c swallow): the
    // road-test (spec.md Assumption Validation Log, A2) found the log to be noise, not
    // operator signal — the current data stays and the per-row status indicator already
    // gives feedback. Do not upgrade to console.error.
  })
  ```

  Record this as a **Deviation** (`pre_approved: true`, `budget_counted: false` — it is a pre-planned
  outcome branch, not a runtime scope expansion) and explain the evidence. Do NOT treat "the deliverable
  became a comment instead of a `console.error`" as a failure — the plan pre-approves this branch.

State which branch you took, with the road-test evidence, in your handoff under a clearly named
`## A2 outcome decision: signal | noise` heading so the evaluator and the Phase 3 review can read it by
name.

## Test you must add (Vitest — MassMigrationPage.test.tsx)

Add one regression test to `src/admin/mass-migration/MassMigrationPage.test.tsx` asserting the
background re-fetch failure is logged. The test must exercise the **real** background-refresh path —
not call `console.error` directly — so it would fail against the unfixed (silent) code.

Shape (adapt to the file's actual harness, do not copy blindly):

- Spy on `console.error` with a module-stable spy: `const consoleErrorSpy = vi.spyOn(console, 'error')
  .mockImplementation(() => {})` inside the test (or a `beforeEach`-installed spy reset per test). The
  spy must be referentially stable and reset between tests (lesson `mock-referential-stability`,
  weight 3 — the existing file already resets via `vi.resetAllMocks()`; a `vi.spyOn` mock is cleared by
  that, so re-install the spy in the test body or after the reset). Restore it at test end.
- Drive the per-row Accept flow exactly as the existing "shows Applied indicator after Accept action"
  test does (select a section, submit preview, click Accept) so `onApplied` bumps `previewRefreshKey`
  and the background re-fetch effect fires — but queue the background re-fetch call to **reject**
  (`mockRejectedValueOnce(new Error('refresh failed'))`) in place of that test's final
  `mockResolvedValueOnce(PREVIEW_RESPONSE)`.
- Assert `console.error` was called with the `[WCE]`-prefixed message and the error. Use
  `waitFor(...)` to let the rejected promise settle. Mind the `setTimeout(600)` in the `onApplied`
  callback the existing test comments call out — the re-fetch may fire after a delay; use `waitFor`
  rather than a bare assertion.

If you took the **noise** branch (no `console.error`), invert this test accordingly: assert the catch is
reached but `console.error` is NOT called, and rename it to describe the documented-type-c behaviour
(lesson — the test must codify the behaviour the code actually has, not the behaviour the plan
predicted). Record the inversion in your handoff.

Match the existing mock discipline: module-level `mockApiFetch`, module-level response constants for
referential stability, `vi.resetAllMocks()` (not `clearAllMocks`) between tests.

## Bundle rebuild before the road-test (load-bearing)

The WordPress admin executes the **compiled JS bundle** in `dist/assets/`, NOT the TypeScript source. A
surgical Edit to `MassMigrationPage.tsx` is semantically inert in the browser until the bundle is
rebuilt (lesson `bundle-rebuild-precondition-for-typescript-regressions`, weight 5). Before the
agent-browser road-test, run:

```bash
npm run build:free && npm run build:premium
```

You may confirm the rebuild took effect by noting the `dist/assets/main-*.js` filename-hash transition
before and after. If you skip the rebuild, the road-test exercises stale code and the A2 verdict is
worthless.

## Road-test the log (agent-browser, NOT Playwright)

The A2 resolution is a **live-surface observation** on the running WordPress admin, using
**agent-browser** — it is NOT a committed Playwright spec (lesson
`live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 4). Do not author a Playwright
spec for this; the Vitest test above is the committed regression net.

Procedure (read `config/commands.json` for the exact URLs / credentials / login flow — the premium site
hosts the mass-migration page):

1. Bring the site up if needed (`make up SITE=premium`; `make isAccessible SITE=premium`) and log in via
   the `wp-login-flow` steps.
2. Navigate to the Mass Migration admin page. `snapshot -i` first, then act on `@ref`s — never pass
   label text to click/fill.
3. Force a background-refresh failure and observe whether `console.error` fires with a useful message.
   A practical way to force the failure: perform a per-row action (which triggers the background
   re-fetch), having arranged for the re-fetch to fail (e.g. via devtools request-blocking of
   `/wce/v1/migrations/preview`, or by observing a naturally-failing refresh). Capture the console
   output (a screenshot or the console log) as evidence.
4. Judge: is the logged line actionable signal (an operator would want to know the post-action view is
   stale) or noise (fires spuriously / carries nothing useful)? This is the A2 verdict.
5. `agent-browser close` when done to avoid stale sessions.

Record the road-test evidence and the signal/noise judgement under the `## A2 outcome decision` heading.
If the live site genuinely cannot be brought up or the failure cannot be forced, say so explicitly and
fall back to a reasoned verdict grounded in the code path (do not fabricate a road-test) — but state
clearly that the live observation was not obtained.

## How to work

Read before writing. Prefer a surgical `Edit` over a rewrite — the source change is a single catch
body. Batch independent Reads in one message; batch independent Edits in one message. Keep the change
minimal: one catch body plus one test. Do not refactor the effect, the other two catch sites, or
surrounding code.

`grep` is aliased to `rp` in this shell — never call `grep`/`grep -E` from Bash; use the Grep tool or
`rg` directly. For literal braces use `rg -F`.

You do NOT run the validation gate, type-check, lint, or build *as the verdict* — a separate evaluator
does that. (You DO run `build:free && build:premium` yourself as the road-test precondition, and may run
`npm run type-check` locally to catch a `(err: unknown)` slip before handoff.) You do NOT write progress
entries or update task status — a separate documentation agent does that. You do NOT run
`git commit`/`git add` — the orchestrator owns commits (read-only `git diff`/`git log` is fine). You do
NOT spawn sub-agents.

## Output

Return your summary following `handoff/generator-result.md`:

1. **What was implemented** — the catch-body change (with the actual current location), the Vitest test,
   and the road-test you ran.
2. **Files changed** — paths + brief description per change.
3. **A2 outcome decision: signal | noise** — the named heading with the road-test evidence and the
   signal/noise judgement; if `noise`, record the documented-type-c re-affirm and the matching test
   inversion.
4. **Deviations** — none expected on the signal branch; if you took the noise branch, record it as a
   deviation (`pre_approved: true`, `budget_counted: false`). Record any other divergence too.
5. **Lessons applied** — at minimum `bundle-rebuild-precondition-for-typescript-regressions` (rebuilt
   before the road-test; note the hash transition), `live-user-reproductions-belong-to-agent-browser-not-playwright`
   (road-test via agent-browser, no Playwright spec authored), `mock-referential-stability` (the
   `console.error` spy and `apiFetch` mocks), and `test-failures-never-out-of-scope` (you ran no
   gates as a verdict, but note any red state you observed at HEAD).

After all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format in `handoff/process-reflection.md`. Focus on
tool-call friction patterns (agent-browser session friction, build timing, mock-spy reset friction).
