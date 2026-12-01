# Evaluator: ms-7-1 — PostHog event hooks behind config (inert without a key)

You are the evaluator for task ms-7-1. Run mechanical checks, then a browser verification of the inert-without-key contract and the cookieless-with-test-key behaviour, then a cookieless-config ↔ Privacy-Notice reconciliation audit. Then a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array first. The handoff carries the event map, the inert-without-key confirmation, and the cookieless-config → Privacy-Notice reconciliation table — those are the claims your audit verifies.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark repo-root `type-check`/`lint`/`test`/`build` `not-applicable`; run only the marketing-scoped tokens. `validations` is `[marketing-type-check, marketing-build, browser]`. Read live `.context/praxis/config/commands.json`, then:

- `marketing-type-check` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check`
- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`
- `marketing-test` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run test` (not in `validations`, but run it — `BaseLayout.astro` is in the voice-gate scan roots, so a stray banned word in a new comment surfaces here; cheap insurance)

(`cd marketing-site && npm install` first if `node_modules` absent; `--legacy-peer-deps` on `ERESOLVE`.) Capture output verbatim; read `$?` off each command directly (redirect to a logfile and read the exit code, not via a `tail` pipe). Any red gate is `iterate`/`fail`, never `pass` (`test-failures-never-out-of-scope`, weight 5). On any mechanical failure, skip later phases and report.

## Phase 2: Inert-without-key verification (browser — the acceptance contract)

With **no** `PUBLIC_POSTHOG_KEY` in the env, confirm the module sends nothing:

- `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build && npm run preview`. Locate the preview server by its port, not its command string (`server-process-discovery-is-port-keyed`).
- With `agent-browser`, load `/`, clear the network log, reload, and confirm **zero** PostHog/analytics network requests. Then click a Download button (`/starter-kit`) and a wp.org link; confirm still zero requests. A single analytics request with no key is a High finding (the inert default is broken).
- Independently read the module's entry: confirm the key-absent guard short-circuits **before** any network, script injection, or global mutation — not after loading the library. A guard that loads PostHog and then declines to send is a finding (it is not truly inert).
- Review the generator's agent-browser evidence; if it was not run or not grounded (a bare "assuming inert"), run the check yourself. Tear down the preview (`agent-browser close` + port-probe) when done.

## Phase 3: Cookieless-with-test-key verification (browser)

Rebuild with a throwaway `PUBLIC_POSTHOG_KEY=phc_test_dummy` (and the EU `PUBLIC_POSTHOG_HOST`) in the env, preview, and confirm:

- The three events fire with their stable names: a page-view on load; `kit_download` (or the handoff's stated name) on a Download-button click; `outbound_wporg_click` (or the stated name) on a wp.org-link click. Verify the event names match the handoff's event map.
- The outbound detection uses a **host comparison against `wpOrgUrl`** (resolved via `new URL`), not a match on the `.invalid` placeholder literal — so the swap to the real wp.org domain will still fire. A placeholder-literal string match is a finding (it silently breaks on domain swap).
- **No cookie is set** by the analytics path (`document.cookie` unchanged / no PostHog cookie in the Application tab), proving `persistence: 'memory'`. A cookie set by analytics is a High finding (it contradicts the Privacy Notice's cookieless claim).
- Use the throwaway key only; confirm no real key and no committed `.env` with a key exists in the tree.

## Phase 4: Cookieless-config ↔ Privacy-Notice reconciliation (A5)

`spec-assumption-verification` (weight 3). The Privacy Notice (`marketing-site/src/pages/privacy.astro`, "Analytics, without cookies") is the written contract; the init config is the implementation. Read both and confirm each notice claim maps to an honoured config option:

- "no cookies / no on-device identifier" → `persistence: 'memory'` (verified cookieless in Phase 3).
- "EU region" → the EU PostHog host as the default.
- "IP capture off" → the IP-disable option is set.
- autocapture / session recording absent (explicit-events-only).

A config that contradicts a written notice claim (e.g. a cookie-based persistence while the notice promises cookieless, or a non-EU host) is a High finding — fix in the code, not by weakening the notice. Confirm the generator did NOT quietly edit `privacy.astro` to match a weaker config; if it edited the notice, confirm it was a genuine contradiction fix recorded as a deviation. Record the reconciliation table in your handoff.

## Verdict

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): root tokens `not-applicable`; the three marketing tokens pass/fail with verbatim output; the inert-without-key result (zero network with no key, guard short-circuits early); the cookieless-with-test-key result (three events fire with correct names, host-comparison detection, no cookie set); and the A5 reconciliation table. `pass` only when all gates are green, the module is provably inert without a key, the three events fire correctly with a test key under a cookieless config that honours every Privacy-Notice claim, the outbound detection is host-based (swap-safe), and no High+ finding stands. A red gate, any network request without a key, a cookie set by analytics, a config contradicting the Privacy Notice, or a placeholder-literal outbound match is `iterate` (or `fail` on iteration 3), never `pass`.

Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
