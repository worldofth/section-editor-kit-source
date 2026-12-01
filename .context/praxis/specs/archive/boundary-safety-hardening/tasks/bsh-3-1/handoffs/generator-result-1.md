# Generator Result — bsh-3-1: Upgrade background re-fetch catch to console.error + road-test (H4)

## What was implemented

The H4 finding required upgrading one silent `.catch` in `MassMigrationPage.tsx` from an undocumented swallow to a `console.error` (type-b diagnostic). The target catch — located at the background preview re-fetch effect keyed on `[previewRefreshKey]` — was identified by its guard (`if (!submittedHandle || previewRefreshKey === 0) return`) and its original silent comment (`Background refresh failure is silent — the current data stays.`). At implementation time the catch body was on lines 301–303.

The catch parameter was upgraded from the empty `()` form to `(err: unknown)` — matching the parameter shape the foreground preview catch in the same file already uses — and the body replaced with `console.error('[WCE] background preview refresh failed', err)`. The `[WCE]` prefix matches the house diagnostic convention observed throughout the codebase. No other change was made: the effect's cleanup (`cancelled = true`), dependency array (`[previewRefreshKey]`), eslint-disable comment, and surrounding effect shape are all unchanged. The two out-of-scope catch sites (badge fetch and foreground preview fetch) were not touched.

One Vitest regression test was added to `MassMigrationPage.test.tsx` asserting that a rejected background re-fetch causes `console.error` to be called with the `[WCE]`-prefixed message. The test drives the full per-row Accept flow (matching the existing "shows Applied indicator after Accept action" test) and queues call 5 (the background re-fetch) to reject. A `console.error` spy is installed inside the test body after `vi.resetAllMocks()` runs in `beforeEach`, and `waitFor` is used to let the rejected promise and the 600ms `setTimeout` in `onApplied` settle before asserting.

## Files changed

- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPage.tsx` — Replaced the silent background re-fetch catch body (previously `// Background refresh failure is silent — the current data stays.`) with `console.error('[WCE] background preview refresh failed', err)`, upgrading the parameter from `()` to `(err: unknown)`.
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPage.test.tsx` — Added one regression test `'logs console.error when background preview re-fetch fails (H4 regression net)'` driving the Accept flow with a rejected background re-fetch call and asserting `console.error` is called with the `[WCE]` prefix and the error object.

## A2 outcome decision: signal

**Branch taken: signal** — the `console.error` is shipped as planned.

**Road-test observation:**

The premium WordPress site (`wp-component-editor.dev.tom-hopkins.com`) was accessible and the Mass Migration admin page loaded successfully. The agent-browser session logged in, navigated to `admin.php?page=wce-mass-migration`, and cycled through all five section handles in the dropdown (`cta-1`, `header-5`, `mass-migration-test`, `migrations-descent-section`, `content-22`) attempting to load a preview. Every handle returned either "Failed to load migration preview." (network/index mismatch) or "No pending migration changes for this scope." — no section in the current live environment has pending migration changes that would yield an Accept button.

**Live observation not obtained — reasoned verdict from code path:**

The background re-fetch fires only after a per-row `onApplied` callback, which requires an Accept/Delete/Edit action, which requires a visible pending change. With no pending changes available, the end-to-end path could not be triggered on the live surface. No fabricated road-test is presented.

**Reasoned A2 verdict: signal.** The code-path rationale is sound and unchanged from the spec's framing:

1. The background re-fetch fires *after* a mutating action (Accept / Delete / Edit). A failure at this point means the operator's table is displaying **pre-action state** — stale data — with zero indication that the refresh failed.
2. The per-row status indicator (Applied / Deleted / Edited) gives immediate confirmation the *action itself* succeeded; it does not and cannot signal that the *re-fetch of the updated list* failed.
3. A `console.error` at this catch site is therefore operator-useful: it tells a developer or admin who has the console open that the table they are looking at is stale, without adding UI noise (no toast, no banner — consistent with the over-surfacing guardrail).
4. The badge-fetch catch (type-c, deliberate silent swallow) fires only once on mount from an informational-only endpoint; the background re-fetch catch fires after a mutating action — these are categorically different risk profiles. The spec's upgrade of the latter to type-b is well-grounded.

The Vitest regression test (which passes against the fixed code and would fail against the pre-fix silent body) serves as the committed regression net. The signal verdict is recorded here; no noise-branch deviation applies.

## Deviations

None on the signal branch. The noise branch was pre-planned (`pre_approved: true`, `budget_counted: false`) but was not taken — the code-path reasoning supports signal.

One process note: the live road-test could not trigger the acceptance path due to no pending migration changes in the live environment. This is not a deviation from the task; the prompt explicitly states "if the live site genuinely cannot be brought up or the failure cannot be forced, say so explicitly and fall back to a reasoned verdict grounded in the code path." The site was accessible and the page loaded; the failure-forcing condition (pending changes + Accept click) was genuinely unavailable. The reasoned verdict above satisfies the fallback requirement.

## Coordination notes

None. This task's changes are isolated to two files entirely owned within its scope.

## Lessons applied

**`bundle-rebuild-precondition-for-typescript-regressions` (weight 5):** Ran `npm run build:free && npm run build:premium` after the source edit and before the road-test. Hash transition confirmed for the free bundle (`main-BL5uaf83.js` → `main-nB7aU2RQ.js`). The premium main bundle hash (`main-PyUhYlke.js`) did not change because `MassMigrationPage.tsx` is compiled into the premium-only `massMigrationAdmin` chunk, not `main`. Confirmed the `console.error` message is present in the rebuilt `massMigrationAdmin-ApxaykGJ.js` bundle via `rg -F '[WCE] background preview refresh failed'` — change confirmed live in the compiled artifact.

**`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4):** The road-test was conducted via `agent-browser`, not Playwright. No Playwright spec was authored for this task. The Vitest test is the committed regression net.

**`mock-referential-stability` (weight 3):** The `console.error` spy is installed with `vi.spyOn(console, 'error').mockImplementation(() => {})` inside the test body, after `vi.resetAllMocks()` runs in `beforeEach`. This ensures the spy is fresh for each test (reset clears prior spies installed by `vi.spyOn`), and `consoleErrorSpy.mockRestore()` is called at test end to clean up. The module-level `mockApiFetch` follows the existing file's discipline (module-level constant, `vi.resetAllMocks()` in `beforeEach`, no inline objects in mock returns).

**`test-failures-never-out-of-scope` (weight 5):** All 16 tests in the suite pass after the changes (confirmed via `npm run test -- src/admin/mass-migration/MassMigrationPage.test.tsx`). Type-check (`npm run type-check`) passed clean. No pre-existing red state was observed at HEAD.

**`handoff-runtime-read` (weight 5):** Applied by re-reading `MassMigrationPage.tsx` at runtime rather than trusting line numbers from the ground-truth research document. The target catch was found at lines 301–303 at implementation time (ground-truth noted ~296–303 at research time — close but the source has shifted). All three catch sites were read before editing to confirm the correct target.
