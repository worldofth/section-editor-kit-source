# A headless browser is not a visitor

**What we learned**: A live check whose evidence is a third party's reaction to a visit (a form notification, an analytics event, a spam verdict) cannot rest on an automated browser alone, because those third parties filter automated visits out on purpose. Plan the human-browser path before the run: name the by-hand fallback in the prompt, and for client-side events add an in-page recorder so the agent's own session still proves the page's handlers fire.

**Origin story**: go-live Phase 8, codified at phase-8-review (Section 2 Suggested Action 1). Two tasks in one phase met the same filter from different vendors:

- gl-8-2: the orchestrator submitted the live contact form with agent-browser (2026-11-20 09:15 UTC). Netlify's Akismet screening held it as spam, so it never reached the Verified list and no notification email was sent. The manifest had anticipated the hold and named the by-hand fallback, and the maker's own submissions ("test 2" at 09:22, "test 3" at 09:24) carried the notification and Reply-To evidence (`runbook-result-2.md`).
- gl-8-3: posthog-js's bot filter (`_is_bot()` true for the `HeadlessChrome/145` user agent) sent no capture request from the agent-browser session, so the request lists showed no `$pageview` and no click events (`capture-result-3.md:16`). The maker generated the events from their own browser and read them in PostHog, and the orchestrator wrapped `window.posthog.capture` in the live page with a pass-through recorder to prove the outbound and download click handlers fire (`capture-result-3.md:141`).

**When it applies**:
- Any live check whose pass condition is something a third party does in response to a visit: a form host's notification or Verified listing, an analytics vendor's received events, a CDN's or WAF's challenge, a mail sent on submit.
- Prompts for those checks: name the by-hand fallback (who visits, from which browser, with tracker blockers off) and what the maker reads back, before the run, so the fallback is a planned path and not a counted iterate.
- Client-side event checks: add an in-page recorder (wrap the vendor's capture function so calls still pass through) to prove the handlers fire from the automated session, and take the received-event proof from the human visit.
- Recording: when the automated visit is filtered, record that as a finding about the filter (it is evidence the filter works), not as a failed check.

**Counter-examples**:
- Checks on what the host serves (headers, markup, redirects, storage writes made by first-party code): an automated browser reads those faithfully; see `live-checks-read-served-bytes`.
- Vendors with a documented test mode or a bot-filter switch the project controls: use it, and record that the check ran with the filter off.
- Never spoof a real user agent or bypass a vendor's bot or spam filter to force the automated path through; the filter is part of the live behaviour being verified.

**Validation**: Two instances in one phase (go-live gl-8-2, Akismet; gl-8-3, posthog-js `_is_bot()`), both recovered by a maker by-hand visit and, for gl-8-3, an in-page recorder; recorded at phase-8-review Section 2. Weight 2, category testing.
