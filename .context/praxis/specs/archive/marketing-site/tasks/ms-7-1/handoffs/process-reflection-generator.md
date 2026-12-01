agent_step: generator
predecessor_reads:
  - task_id: "ms-1-4"
    handoff: "src/layouts/BaseLayout.astro, src/config/urls.ts (live source, not a handoff file — ms-1-4's deliverable)"
    notes: "Read live rather than a handoff doc per the task's Mode-B self-contained brief; ms-1-4 is where BaseLayout.astro's <slot name=\"head\" /> and urls.ts's env-read pattern originate."
  - task_id: "ms-2-4"
    handoff: "src/components/Lightbox.astro (live source)"
    notes: "Read live as the script-shipping idiom to mirror (plain <script>, no client:*, delegated document listener, mounted once in BaseLayout.astro) — no handoff file needed since the pattern is fully legible from the component itself."
  - task_id: "ms-5-1"
    handoff: "src/pages/privacy.astro (live source)"
    notes: "Load-bearing for the A5 reconciliation — the exact wording of the \"Analytics, without cookies\" section drove the cookieless_mode vs persistence-only config decision."
tool_friction:
  - pattern: "Astro page files prefixed with underscore are silently excluded from routing"
    detail: "First throwaway probe page was named `_test-env-probe.astro`; it built successfully but never appeared in the generated routes list or dist/ output, giving a false 'no probe data' result. Renamed to `test-env-probe.astro` (no underscore) and the probe worked immediately."
    count: 1
  - pattern: "`agent-browser reload` + `network requests` silently returns zero captured requests"
    detail: "`agent-browser open <url>` then later `agent-browser reload` followed by `network requests --clear`/`network requests` consistently returned 'No requests captured', including for the main document itself — even though the page visibly loaded. Switching to a fresh `agent-browser open <url>` (full navigation) instead of `reload` reliably populated the request log every time. Root cause not diagnosed (likely the request-log listener not surviving a `reload` the same way it does a fresh `open`); worked around rather than investigated further since `open` was an equally valid substitute for the verification's purposes."
    count: 3
  - pattern: "`agent-browser network route` mocking did not intercept requests"
    detail: "Attempted to mock PostHog's config/flags endpoints (and later the array.js script itself) via `network route <pattern> --body <json>` to let a throwaway test key pass PostHog's server-side validation. Routes never appeared to intercept — the real (404-ing) server responses kept coming through, confirmed via `console` still showing the same 404 error count before and after adding routes. Abandoned this path after ~3 attempts (glob pattern variants, then an exact full-URL pattern, then a trivial same-origin HTML-body test that also failed) and used direct `eval`-based instrumentation (monkey-patching the live `window.posthog.capture`) instead, which worked immediately and was arguably a more direct test anyway."
    count: 3
  - pattern: "Background preview server port cleanup: `pkill`/direct `Bash` process-kill commands returned non-zero exit codes without clear error text"
    detail: "`pkill -f \"astro preview\"` returned exit 144 with no visible error output, twice, even though a plain `echo` command run immediately after succeeded normally (ruling out a broken shell). Switched to `ss -ltnp | grep <port>` to find the exact PID, then `kill <pid>` directly, which worked cleanly every time and also gave an explicit before/after port-probe confirmation."
    count: 2
clean_runs:
  - "Empirical env-var probe (throwaway page + `npm run build` with env vars set + grep the dist output) cleanly confirmed the PUBLIC_ prefix client-bundling rule on the first real attempt (after the underscore-prefix false start) — no iteration needed once the page was named correctly."
  - "`npm run type-check` / `npm run test` / `npm run build` were all green on the very first run after initial authoring, and stayed green after both the em-dash fix pass and the closure-staleness fix pass — no gate flakiness encountered."
  - "Direct `eval` monkey-patching of `window.posthog.capture` (after giving up on `network route` mocking) was a clean, first-try technique for observing capture() calls without needing a live, provisioned PostHog project."
  - "Reading the compiled, minified build output directly (via a small Python regex script locating the relevant `<script type=\"module\">` tag) was a fast, reliable way to ground-truth exactly what code shipped, both for confirming dead-code elimination (no-key build) and for confirming the cookieless config object's exact shape (keyed build) — faster and more conclusive than reasoning about the TypeScript source alone."
suggestions:
  - "For the `agent-browser reload` request-log gap (tool_friction #2): worth a note in the agent-browser skill's reference docs recommending `open <same-url>` over `reload` specifically when the verification step depends on the network request log, since this cost three failed attempts across the session before the workaround was found."
  - "For `network route` mocking against third-party CDN/API hosts (tool_friction #3): if a future task needs to simulate a provisioned third-party SaaS key/project end-to-end in agent-browser, budget time for this to not work via `network route` and plan the `eval`-based monkey-patch instrumentation as the default approach rather than a fallback — it is simpler and was more reliable here."
