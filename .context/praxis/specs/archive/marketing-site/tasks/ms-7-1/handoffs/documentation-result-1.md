# Documentation Result - ms-7-1

## Fields

### session_file
`.context/praxis/specs/marketing-site/progress/session-024.md`

### session_number
24

### commit_message
```
[ms-7-1]: feat - Add config-gated cookieless PostHog event hooks (inert without key)

Implemented a thin, framework-free analytics module at `marketing-site/src/lib/analytics/`
that wires three explicit PostHog events (page view, starter-kit download, outbound wp.org
click) through a single `<Analytics />` component mounted in `BaseLayout.astro`. The module
is inert without `PUBLIC_POSTHOG_KEY` — confirmed at both the static guard level (early
return before any side effect) and via dead-code elimination at build time (compiled script
body is an empty function). No live key is wired.

Five deviations were recorded:

1. `cookieless_mode: 'always'` substituted as primary mechanism instead of `persistence:
   'memory'`-only approach. PostHog's dedicated cookieless feature (server-side rotating-salt
   hashing, no client ID) directly implements the Privacy Notice's 'rotating hash on the
   server' language. Verified live via test key: `get_distinct_id()` returns PostHog's
   sentinel `$posthog_cookieless` and no cookies are written.

2. IP-capture-off cannot be honored by code; flagged rather than faked. IP-capture is a
   PostHog project dashboard setting, not a posthog-js init parameter.

3. `wpOrgHost` resolved server-side and passed via `data-wporg-host` attribute instead of
   direct client-side import. Astro/Vite only inlines `PUBLIC_`-prefixed env vars into the
   client bundle; a direct import would have frozen at the placeholder, breaking the
   outbound-click detector at launch.

4. Loader choice: vendored official PostHog snippet (unminified, `// @ts-nocheck`-isolated)
   rather than `npm install posthog-js`. No `package.json` dependency change.

5. Click-listener closure-staleness fix: re-read `window.posthog` per click instead of
   caching at init time. PostHog's async library load replaces `window.posthog` with a new
   object; the cached reference went stale, silently swallowing click-triggered events.

Assumption A5 (Cookieless PostHog config truly stores/reads nothing on-device) carries
forward with code-side evidence recorded: the module is inert without key (verified at
guard + build-output levels) and cookieless-verified with a test key (zero cookies written,
`get_distinct_id()` returns PostHog's cookieless sentinel). Live key + runtime data wiring
stays deferred to the follow-up spec. A5 remains Pending until the live configuration and
runtime account binding are complete.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

### task_status_intent_received
```yaml
status: passed
failure_count: 0
reason: ""
```

### task_status_change
```yaml
from: pending
to: passed
```

### phase_completed
`null` (Phase 7 has additional tasks pending: ms-7-2, ms-7-review)

### deviations_recorded
```yaml
- type: requirement_change
  description: "`cookieless_mode: 'always'` substituted as primary mechanism. PostHog's dedicated cookieless feature directly implements the Privacy Notice's 'rotating hash on the server' language."

- type: technical_constraint
  description: "IP-capture-off cannot be honored by code; flagged rather than faked. IP-capture is a PostHog project dashboard setting, not a posthog-js init parameter."

- type: technical_constraint
  description: "`wpOrgHost` resolved server-side via `data-wporg-host` attribute instead of direct client-side import. Astro/Vite only inlines `PUBLIC_`-prefixed env vars into the client bundle."

- type: implementation_approach
  description: "Loader choice: vendored official PostHog snippet (unminified, `// @ts-nocheck`-isolated) rather than `npm install posthog-js`. No `package.json` dependency change."

- type: technical_constraint
  description: "Click-listener closure-staleness fix: re-read `window.posthog` per click instead of caching at init time. PostHog's async library load replaces `window.posthog` with a new object."
```

### diagram_updates
`null` (Task has no diagrams)

### audit_summary
`null` (Task is not an audit)

## Assumption Log Audit Notes

**Spec audited:** `.context/praxis/specs/marketing-site/spec.md`

**Rows considered:** A1–A6 (all rows in the AVL)

**Rows updated:** A5 only

**A5 disposition:** Partial evidence recorded; status remains `Pending (follow-up spec)`. The code-side reconciliation against the Privacy Notice is complete and verified (inert without key at guard + build levels; cookieless-verified with test key: `get_distinct_id()` returns PostHog's sentinel `$posthog_cookieless`, no cookies written). Live key + runtime data wiring remains deferred to the follow-up spec (account provisioning and cross-infrastructure setup are outside ms-7-1 scope). The Validated When, Validation Method, and Outcome cells were updated to reflect code-side work completion. The coordination note was re-carried with annotation: "code-side cookieless config reconciled against Privacy Notice in ms-7-1; live key + runtime data wiring still owned by follow-up spec."

**A1–A4, A6:** No status changes required. A1 and A2 were confirmed in earlier phases; A3 was confirmed in Phase 3 and corroborated in Phase 4; A4 remains Pending as designed; A6 is confirmed as a maker decision. This task's evidence does not bear on any of these rows.

**git diff verification:** Ran `git diff -- .context/praxis/specs/marketing-site/spec.md` and confirmed the Assumption Validation Log's A5 row contains the code-side evidence update (Validated When, Validation Method, and Outcome cells changed; COORDINATION-NOTE reworded to reflect code-side completion).

## Coordination Notes

Greppable open notes in the progress session (session-024.md):

```
rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/marketing-site/progress/session-024.md
```

**Count:** 0 matches in the session file itself (the coordination note lives in the AVL row, not in free-prose session narrative).

**Notes carried forward in AVL:** 1 (the A5 coordination note, now annotated with code-side completion).

The A5 coordination note is embedded in the Assumption Validation Log's A5 row (per the AVL structure) rather than as a separate `COORDINATION-NOTE (open):` line in the session prose. This is the correct placement for AVL-scoped coordination notes — they are part of the row's Outcome cell, greppable via `rg 'COORDINATION-NOTE' spec.md`.

## Summary

Task ms-7-1 passed. The analytics module ships inert without a key and is cookieless-verified with a test key. Five deviations were recorded (4 budget-counted, 1 not counted). Assumption A5 carries forward with code-side evidence documented and live-key wiring explicitly deferred to a follow-up spec. No phase completion triggered (Phase 7 has additional pending tasks). Next task is ms-7-2 (OG images, sitemap, robots.txt, netlify.toml).
