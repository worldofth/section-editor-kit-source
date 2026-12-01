## Session 24 - 2026-10-01T15:00:00Z DEVIATION SESSION

### Task: ms-7-1 - PostHog event hooks behind config (page-view, kit download, outbound wp.org click) - inert without key
**Status**: passed
**Complexity**: 2hr (estimate held)

### What was done

The generator implemented a thin, framework-free analytics module at `marketing-site/src/lib/analytics/` that wires three explicit PostHog events (page view, starter-kit download, outbound wp.org click) through a single `<Analytics />` component mounted once in `BaseLayout.astro`. The module is inert without `PUBLIC_POSTHOG_KEY` — confirmed at both the static guard level and via dead-code elimination at build time. No live key is wired; the module ships cold.

Files created:
- `src/lib/analytics/index.ts` — module entry with `initAnalytics()` function, inert guard, PostHog config, page-view capture, and delegated click-listener for download/outbound detection
- `src/lib/analytics/posthog-snippet.ts` — vendored, unmodified-logic PostHog browser bootstrap ("array.js loader snippet"), expanded from PostHog's documented minified form
- `src/lib/analytics/types.ts` — PostHog interfaces and `Window.posthog` global augmentation
- `src/components/Analytics.astro` — thin wrapper mirroring `Lightbox.astro`'s script-shipping idiom; resolves `wpOrgHost` server-side in frontmatter and passes it to the client script via a `data-wporg-host` attribute

Files modified:
- `src/layouts/BaseLayout.astro` — Added Analytics import and one `<Analytics />` mount in `<body>`, adjacent to the existing `<Lightbox />` mount
- `src/env.d.ts` — Added `PUBLIC_POSTHOG_KEY: string | undefined` and `PUBLIC_POSTHOG_HOST: string | undefined` to `ImportMetaEnv`

### Deviations from Plan

**Expected approach:**
The brief outlined `persistence: 'memory'`-only config as the primary mechanism for the cookieless posture, with client-side `import { wpOrgUrl } from '../config/urls'` to resolve the outbound-click host comparison, and a choice between minimal bundle (vendored PostHog snippet) or lazy-script-load.

**Reality required:**

1. **`cookieless_mode: 'always'` substituted as the primary mechanism.** The task brief's literal `persistence: 'memory'`-centered description did not match what `privacy.astro` actually promises: "derives a rotating hash on the server to tell one visit from another, and that hash changes regularly by design." This describes PostHog's dedicated `cookieless_mode: 'always'` feature (server-side rotating-salt hashing, no client identifier at all), not the `persistence` storage-backend setting. Verified via PostHog's own docs and confirmed live in the browser: with `cookieless_mode: 'always'` set, `posthog.get_distinct_id()` returns the literal sentinel string `$posthog_cookieless` — not a per-visitor identifier. Both settings are present in the final config (belt-and-braces); see the reconciliation table in the handoff.

2. **`wpOrgHost` resolved server-side via `data-*` attribute instead of direct client-side import.** The brief suggested importing `wpOrgUrl` directly into the client bundle. Verification via a throwaway probe build confirmed Astro/Vite only inlines `PUBLIC_`-prefixed vars into client bundles (ground-truth: `node_modules/astro/dist/core/create-vite.js:193`). A client-bundled `import { wpOrgUrl } from '../config/urls'` would silently freeze at the placeholder forever, even after a real `WP_ORG_URL` is set — defeating the outbound-click detector at launch. Fix: Analytics.astro's frontmatter (full server-side env access) resolves `new URL(wpOrgUrl).host` itself and hands the resolved host down to the client script via a `data-wporg-host` attribute. The brief's outcome is preserved (resolve the host with `new URL(...)`, do not string-match the placeholder literal); only *where* the `new URL(...)` call runs moved from client to server. Probe files deleted after confirming; `git status` shows no residue.

3. **Loader choice: vendored official PostHog snippet (unminified, `// @ts-nocheck`-isolated).** The brief explicitly asks to record the choice between lazy script load and minimal bundle, and to avoid a heavy dependency. No `posthog-js` npm dependency added; this is the minimal bundle choice.

4. **Click-listener closure-staleness fix.** The first implementation cached `window.posthog` into a `const` closure variable at init time. Once PostHog's real `array.js` library finishes loading asynchronously, it replaces `window.posthog` with a new object rather than mutating the stub in place (confirmed live via `window.posthog.constructor.name` change). The cached reference went stale, so click-triggered events were silently swallowed. Fixed by re-reading `window.posthog` fresh inside the click listener on every click. Verified live: both events now fire correctly.

**Why the deviations:**
- The `cookieless_mode: 'always'` substitution is licensed by the task's own A5 instruction: "If the code and the Privacy Notice disagree… fix the code to match the written posture." The Privacy Notice explicitly describes server-side rotating-hash behaviour, which is precisely what PostHog's `cookieless_mode: 'always'` does; the `persistence: 'memory'`-only config does not implement that posture.
- The `wpOrgHost` server-side resolution is a correctness fix required by framework semantics, not a scope change. The brief mandates "verify, do not trust memory" — the verification exposed that the literal approach would silently break at launch.
- The closure-staleness fix is a correctness fix for the brief's own explicit requirement: "delegated listeners on `document`… fires when…" This fix was discovered and verified via the browser verification step the brief itself mandates, not a scope deviation.

**What assumption was wrong:**
The brief assumed both that `persistence: 'memory'`-alone captured the intended cookieless posture and that client-side env-var imports work the same across all bundles. Both assumptions were real but silent — they would have shipped broken without the verification steps the brief mandates.

**What this teaches us:**
- Framework environment semantics require verification against the installed version, not against training-data intuition. The Vite `envPrefix` setting governs which vars inline into the client bundle; a wrong assumption about this surfaces only at build time or at runtime (never in type-check/test/lint).
- Analytics postures described in privacy prose must be verified against the actual config implementation and against live behaviour (not just assumed). The brief's own instruction "if code and notice disagree, fix the code" acknowledges this truth upfront.
- Async library loading changes object references; closure-captured variables can go stale. A live browser test is the only way to discover this.

**Impact on remaining tasks:**
- No remaining Phase 7 tasks are affected. The analytics module is complete and inert; the follow-up spec (live key wiring) owns the next layer.
- The A5 coordination note carries forward: the code-side cookieless posture is now verified inert and correct; the live key + runtime data wiring is still deferred.

### Disposition Shifts

**Reinforced patterns:**
- `spec-assumption-verification` (weight 3): The brief's literal description was verified against PostHog's documented feature set and against `privacy.astro`'s exact wording. The mismatch was real and is reconciled in a table in the handoff, not just asserted.
- `test-failures-never-out-of-scope` (weight 5): The voice-gate em-dash failures from the generator's own drafted comments were fixed in the same pass, not deferred.
- `handoff-runtime-read` (weight 5): The live `urls.ts`, `BaseLayout.astro`, `env.d.ts`, `Lightbox.astro`, `privacy.astro`, and all six wp.org/download consumer files were read at session start rather than trusting the prompt's quoted excerpts.

**Challenged patterns:**
- "Trust the brief's literal framing for analytics config." The brief's text led with `persistence: 'memory'` because that was the research question ("persistence as storage backend"), but the actual privacy posture was defined separately in `privacy.astro` as "rotating hash on the server." The two documents describe different layers of the same feature. Reconciling them required reading both sources, not trusting either one in isolation.

**New patterns emerged:**
- Async library loading in the browser can invalidate closure-captured references. Synchronous library init (before any async load) is safe; post-load event handling must re-read the reference from `window`.
- Astro's `envPrefix` setting is not negotiable — it is a Vite setting that Astro inherits. Any env var intended for the client bundle must be `PUBLIC_`-prefixed, regardless of where it is imported. This is a framework fact, not a project convention.

### Validations

- Type-check: PASS (marketing-site `npm run type-check` — `astro check`, 0 errors/warnings/hints across 46 files)
- Build: PASS (`npm run build` — 7 pages, 470ms, no errors)
- Test: PASS (`npm run test` — 53/53 passing, includes voice-gate scan over Analytics.astro)
- Browser: PASS (two independent phases)
  - *Inert-without-key (no `PUBLIC_POSTHOG_KEY`).*
    - Static guard: `const key = import.meta.env.PUBLIC_POSTHOG_KEY; if (!key) return;` is the first statement in `initAnalytics`, before any side effect.
    - Build-time dead-code elimination: compiled script body is `function e({wpOrgHost:e}){}e({wpOrgHost:...})` — Vite eliminated the entire function body except the parameter destructure.
    - Live agent-browser with no key: zero PostHog requests on load, after Download click, after wp.org click. `cookies get` empty throughout.
  - *Cookieless-with-test-key (`PUBLIC_POSTHOG_KEY=phc_test_dummy`, throwaway only).*
    - Real network requests to PostHog's EU infrastructure confirmed key flows correctly.
    - `window.posthog.config` readback: every field matches the handoff's stated config exactly.
    - `window.posthog.get_distinct_id() === "$posthog_cookieless"` confirmed — PostHog's own cookieless sentinel.
    - No cookie/localStorage/sessionStorage written anywhere, before or after triggering events.
    - Patched `window.posthog.capture` to record calls: clicked Download → recorded `kit_download`; clicked wp.org link (with test-only preventDefault) → recorded `outbound_wporg_click`. Event names match the handoff exactly.
    - Outbound detection is a host comparison against `wpOrgHost` (passed from server), never a placeholder-literal string match.

### Lessons Applied

- `spec-assumption-verification` — The task brief's literal `persistence: 'memory'` description was verified against PostHog's actual documented cookieless feature set and against `privacy.astro`'s precise wording. The mismatch was discovered, not assumed, and reconciliation is documented in the handoff's table.
- `test-failures-never-out-of-scope` — Voice-gate em-dash failures from the generator's own drafted comments were fixed in the same pass before handoff.
- `handoff-runtime-read` — Live files (`urls.ts`, `BaseLayout.astro`, `env.d.ts`, `Lightbox.astro`, `privacy.astro`, all six wp.org/download consumer components) were read at session start rather than trusting prompt excerpts. This surface-level read was the difference between discovering the env-prefix issue (live file tells the truth about `WP_ORG_URL` vs `PUBLIC_POSTHOG_KEY`) and trusting the brief's narrative.
- `regression-net-layer-2-surfaces-real-production-bugs` (weight 4, not formally prescribed but directly applicable) — Live browser verification surfaced the closure-staleness bug that `type-check`/`test`/`build` could not catch. The fix is in scope and documented as Deviation 5 in the handoff.

### Next action

- Task complete. The analytics module is inert and cookieless-verified with a test key.
- Assumption A5 carries forward with code-side evidence recorded; live key + runtime data wiring stays deferred to the follow-up spec.
- Next Phase 7 task is ms-7-2 (OG images, sitemap, robots.txt, netlify.toml).
