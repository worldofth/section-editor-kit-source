# Evaluator Result: ms-7-1

## Mechanical Results

status:
  typecheck: passed  # root token not-applicable; marketing-scoped token below
  lint: not-applicable
  test: passed  # not in validations array; run anyway per prompt as cheap insurance
  build: passed
  browser: passed
  overall: passed

Root-repo `type-check`/`lint`/`test`/`build` tokens: `not-applicable` (Isolated Sub-Package profile; this task only touches `marketing-site/`). `validations: [marketing-type-check, marketing-build, browser]`.

- `marketing-type-check` (`cd marketing-site && npm run type-check`): exit 0. `astro check` — Result (46 files): 0 errors, 0 warnings, 0 hints.
- `marketing-build` (`cd marketing-site && npm run build`): exit 0. 7 pages built in 470ms, no errors.
- `marketing-test` (`cd marketing-site && npm run test`, not in `validations`, run anyway): exit 0. 2 test files, 53/53 tests passed — includes the voice-gate scan over `BaseLayout.astro`/`Analytics.astro` the generator flagged as fixed in-pass.

All three re-run clean, confirming the generator's own reported gate results independently.

## Browser Checkpoints

- **Phase 2 — Inert-without-key (no `PUBLIC_POSTHOG_KEY` in env)**
  - Static guard check: read `src/lib/analytics/index.ts` — `const key = import.meta.env.PUBLIC_POSTHOG_KEY; if (!key) return;` is the first statement in `initAnalytics`, before `bootstrapPostHog()`, before any `window.posthog` touch. The guard short-circuits before any network call, script injection, or global mutation — status: passed.
  - Build-time dead-code elimination: built with no key, inspected `dist/index.html`'s analytics `<script>` directly. Compiled body is `function e({wpOrgHost:e}){}e({wpOrgHost:...})` — Vite/esbuild statically resolved `import.meta.env.PUBLIC_POSTHOG_KEY` to `undefined`, proved the guard always true, and eliminated the entire function body. There is no code path in the shipped bundle that can reach the network. Status: passed.
  - Live browser (`agent-browser`, preview on port 4321, no key): registered a network-capture route, cleared the log, reloaded `/` — zero PostHog/analytics requests (only same-origin document/font/css/image requests). Cleared the log again, clicked the "Download the starter kit" link on `/starter-kit` — zero PostHog requests (only the `/downloads/starterkit-kit.zip` GET). Cleared the log again, clicked "Get the plugin on wp.org" (guarded with a capturing-phase `preventDefault` since the `.invalid` placeholder doesn't resolve) — zero PostHog requests at all (no requests captured). `agent-browser cookies get` returned empty throughout. Status: passed.
  - Preview torn down: `kill <pid>` + port-probe (`ss -ltnp | grep 4321` empty, `curl` to `localhost:4321` returned connection-refused/exit-non-200) confirmed teardown before Phase 3.

- **Phase 3 — Cookieless-with-test-key (`PUBLIC_POSTHOG_KEY=phc_test_dummy`, `PUBLIC_POSTHOG_HOST=https://eu.i.posthog.com`, throwaway only)**
  - Rebuilt; confirmed the bundled script now contains the full vendored PostHog bootstrap + real config object (no longer dead-code-eliminated).
  - Live network log on reload showed real outbound requests to `eu-assets.i.posthog.com/static/array.js`, `.../array/phc_test_dummy/config(.js)`, and a POST to `eu.i.posthog.com/flags/` — confirms the key flows through to PostHog's real EU infrastructure. These 404/fail against PostHog's servers because `phc_test_dummy` is not a provisioned project, which is expected and does not affect the in-browser `capture()` calls verified below.
  - Config readback via `window.posthog.config`: `cookieless_mode: "always"`, `persistence: "memory"`, `person_profiles: "never"`, `autocapture: false`, `disable_session_recording: true`, `capture_pageview: false`, `api_host: "https://eu.i.posthog.com"` — every field matches the handoff's stated config exactly.
  - `window.posthog.get_distinct_id()` → `"$posthog_cookieless"`, PostHog's own cookieless sentinel, not a generated per-visitor ID.
  - `document.cookie` → `""`, `localStorage`/`sessionStorage` key lists → `[]`, both before and after triggering events. No cookie set by the analytics path. Status: passed.
  - Patched `window.posthog.capture` to record call names, then clicked "Download the starter kit" on `/starter-kit` → recorded `kit_download`; clicked "Get the plugin on wp.org" (same `preventDefault` workaround) → recorded `outbound_wporg_click`. Both event names match the handoff's event map exactly. (The initial `$pageview` is fired synchronously at init before any patch point is reachable; its presence was instead confirmed via the static read of `index.ts` — `stub.capture(EVENT_PAGE_VIEW)` with `EVENT_PAGE_VIEW = '$pageview'` runs unconditionally right after `stub.init()` — and via the live `cookieless_mode`/config readback proving `init()` executed.)
  - Outbound detection mechanism: read `index.ts` lines ~118–124 — `new URL((anchor as HTMLAnchorElement).href).host === wpOrgHost`, a host comparison against the browser-resolved absolute URL, never a string-match against the `.invalid` placeholder literal. `wpOrgHost` itself is resolved server-side in `Analytics.astro`'s frontmatter via `new URL(wpOrgUrl).host` and passed through a `data-wporg-host` attribute — confirmed live (`data-wporg-host="wordpress-org.example.invalid"` present in rendered HTML) and confirmed the click fired `outbound_wporg_click` against that resolved host, proving the comparison is swap-safe (a real wp.org host would compare the same way). Status: passed.
  - Confirmed no real PostHog key and no `.env` file (committed or otherwise) exists anywhere in the tree: `find`/`ls` for `.env*` returned nothing; `rg` for `phc_[a-zA-Z0-9]` and `PUBLIC_POSTHOG_KEY\s*=` across the source tree (excluding `dist`/`node_modules`) returned nothing. Only the throwaway `phc_test_dummy` was ever used, passed as an inline env var, never written to a file.
  - Preview torn down: `kill <pid>` + port-probe confirmed teardown.

## Phase 4 — Cookieless-config ↔ Privacy-Notice reconciliation (A5)

Read `marketing-site/src/pages/privacy.astro` ("Analytics, without cookies" section) and `src/lib/analytics/index.ts`/`types.ts` directly (not just the handoff's claims) and verified each notice claim against the actual config and live-browser readback:

| `privacy.astro` claim | Config option | Verified how |
|---|---|---|
| "sets no cookies for analytics... derives a rotating hash on the server... Nothing is written to or read from your browser" | `cookieless_mode: 'always'` + `persistence: 'memory'` | Live: `document.cookie === ""`, `localStorage`/`sessionStorage` empty, `get_distinct_id() === "$posthog_cookieless"` (PostHog's own cookieless sentinel, not a generated per-visitor ID) |
| "without building a profile of you" | `person_profiles: 'never'` | Live: `window.posthog.config.person_profiles === 'never'` |
| "runs PostHog in its EU region" | `api_host` defaults to `https://eu.i.posthog.com` (`DEFAULT_POSTHOG_HOST` constant, overridable via `PUBLIC_POSTHOG_HOST`) | Source read + live: `window.posthog.config.api_host === 'https://eu.i.posthog.com'` |
| "with IP capture turned off" | Not a client-side init option — correctly flagged as a PostHog project-dashboard setting (Settings → Project → General), not something `posthog-js` init can control. `before_send` sets `$geoip_disable: true` as defense-in-depth (suppresses GeoIP *enrichment* only, not raw IP capture). | Verified this is in fact not a posthog-js client config surface (consistent with PostHog's documented architecture: IP retention is a server/project-level toggle). This is an honest, correctly-flagged deviation, not a contradiction — the task brief explicitly anticipates "or flag the discrepancy prominently in the handoff" for exactly this case. No High finding. |
| (implicit — explicit-events-only, no autocapture/replay mentioned) | `autocapture: false`, `disable_session_recording: true`, `capture_pageview: false` | Live: all three confirmed in `window.posthog.config` readback |

`privacy.astro` was **not** modified by the generator — confirmed via `git status --porcelain` (file absent from the changed-files list) and via `git diff` scope matching exactly the five files the handoff declares. No quiet weakening of the written notice occurred; the one genuine code/notice tension (`persistence: 'memory'`-only vs. the notice's "rotating hash on the server" language) was resolved by *adding* `cookieless_mode: 'always'` to the code (fixing the code to match the stronger written posture), per the task's own A5 instruction — not by softening the notice.

No High-or-above finding stands. No config contradicts a Privacy Notice claim. No cookie is set. No placeholder-literal outbound match exists.

## Verdict

verdict: pass
iteration: 1

All three validations-array gates are green (marketing-type-check, marketing-build, browser), plus the bonus marketing-test gate. The module is provably inert without a key at both the static-guard level and the build-output (dead-code-elimination) level, and confirmed live via zero network requests across load + Download click + wp.org click with no key. With a throwaway test key, all three events (`$pageview`, `kit_download`, `outbound_wporg_click`) fire with the exact names in the handoff's event map, the outbound detection is a swap-safe host comparison (not a placeholder-literal match), and no cookie/localStorage/sessionStorage is written anywhere — the cookieless posture is live-confirmed, not just configured. The A5 reconciliation holds for every Privacy Notice claim except IP-capture-off, which is honestly and correctly flagged as unenforceable from client code (exactly the outcome the task brief anticipates) rather than faked or silently dropped.
