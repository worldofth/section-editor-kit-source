# Session: channel-plan--linkedin — wp-component-editor — 2026-h2 — v1

## Narrative

This was the first channel-plan instance of the cycle, settling the always-on plan for LinkedIn as `channel-plan --linkedin`. All three Consumes gates were satisfied — the foundation's Audience section (hard gate) grounded the tiered-audience check, and cx-journey-v1.md and voice.yaml (both soft gates) were present to inform touchpoint reasoning and register. The capacity cost table from capacity-envelope-v1 was on hand so the cost check ran against real numbers rather than estimates.

The `channel-fit` lens opened the session and produced its most important finding, because LinkedIn is the channel most at risk of failing a fit check for this audience: the Roots/Sage dev tier congregates on Mastodon, Bluesky, GitHub, and the Roots Discord far more than on LinkedIn, whose WordPress presence skews toward agencies and professional/business types closer to the deprioritised business-owner tier. Rather than defend LinkedIn as a dev-marketing channel, the subject reframed its role honestly: LinkedIn is primarily a **personal professional-presence** channel — posting to a network of former colleagues and some new contacts to grow the subject's own presence by showing what is being built and how the subject thinks about problem-solving — with SEK installs treated as a bonus rather than the objective. There is enough audience overlap to be worthwhile, but the intent differs from the dev-community channels.

That reframe changed LinkedIn's RACE tag. Where race-structuring tagged social generically as Engage-primary / Reach-secondary (fitting the dev-community channels), LinkedIn reaches a professional network that does not already know SEK, which makes it **Reach primary, Engage secondary** — awareness among new professional eyes over the subject's existing former-colleague relationships. This makes LinkedIn arguably SEK's one genuine reach-primary surface, a partial answer to the "reach has no primary surface" gap race-structuring flagged, even though the SEK reach it delivers is unproven and incidental to the subject's personal-presence goal.

The `channel-fit` disconfirmation test surfaced no hard metric: the subject wants to try LinkedIn for a few months and see how it feels, posting regardless. Rather than treat the absence of a disconfirming signal as a red flag, the session gave the experiential check spine by tying it to the first quarterly review — LinkedIn becomes a time-boxed trial with a real decision point, where the honest "how does this feel, and did anything come of it" review happens against the existing cadence rather than drifting indefinitely.

The `cadence-and-format` and `capacity-cost-check` lenses ran together because format drove cost. Cadence settled at a target of one post per week (the subject's third of the 3-posts-per-week social rhythm). On format, the subject slanted toward bespoke original professional posts ("show the act from my perspective") rather than pure cross-posts — which triggered the strict capacity-adversary posture, because a bespoke post costs roughly 60–120 minutes per week against a cross-post's 40–70, a delta of about 30–50 minutes per week or 2–3.5 hours per month, in an envelope that is full at ~7h/week with no slack. The arithmetic was named explicitly: bespoke-weekly LinkedIn would have to displace something, almost certainly the blog cadence, which is the subject's primary Act/reach engine — trading engine hours for a bonus channel. The subject resolved this not with a rigid commitment but with managed flex: run what makes sense without data, flex the blog cadence (3 toward 2 per month) and drop a LinkedIn post when time is short, and recalibrate once the review cadence produces real signal. LinkedIn is therefore the first channel to yield under time pressure, consistent with its bonus status, and the blog engine plus the dev-community channels are protected first.

The `time-to-results-expectation` lens set the honest expectation plainly: organic LinkedIn reach for niche technical content builds over months, and SEK installs specifically are likely near-zero for most of the cycle. Because the subject has defined installs as the bonus rather than the bar, this is acceptable — LinkedIn is judged on the personal-presence feel at the quarterly, not on install count.

---

```yaml
questions-deployed:
  - id: audience-already-there
    lens: channel-fit
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "LinkedIn is personal-presence-primary (former colleagues + some new); dev-tier overlap is partial; SEK installs incidental"
  - id: channel-fit-disconfirmation
    lens: channel-fit
    user-depth-flag: true
    confidence-on-answer: medium
    follow-up-emerged: "No hard disconfirming metric; experiential few-months trial, given spine by tying the review to the first quarterly"
  - id: primary-and-secondary-race-stage
    lens: race-stage-tagging
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Reach-primary / Engage-secondary, diverging from the generic Engage-primary social tag; LinkedIn is SEK's closest reach-primary surface"
  - id: cadence-and-format-commitment
    lens: cadence-and-format
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Target 1/week, droppable; format slants bespoke-original professional posts with cross-post-personal-frame as fallback; flexible per week"
  - id: cadence-against-envelope
    lens: capacity-cost-check
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Strict push-back on bespoke cost (~30-50 min/wk extra, envelope has no slack); resolved via managed flex — blog cadence and LinkedIn frequency are the buffers; recalibrate on data"
  - id: honest-time-to-results
    lens: time-to-results-expectation
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Slow (months); SEK installs near-zero for most of the cycle and incidental; judged on presence-feel at the quarterly, not install count"
lenses-touched:
  - channel-fit
  - cadence-and-format
  - race-stage-tagging
  - capacity-cost-check
  - time-to-results-expectation
assumption-tags:
  - decision: "LinkedIn is worth the light-touch investment this cycle as a personal-presence-primary trial with SEK reach/installs incidental and unproven; tagged Reach-primary but its SEK payoff is unvalidated, fit is judged experientially, cadence is flexed against blog work, and the keep/cut/adjust decision is deferred to the first quarterly when data exists"
    basis: assumption
    revisit: first-quarterly
provenance-citations:
  - foundation-section: "Audience"
  - discovery-session: "cx-journey-v1.md"
  - brand-artefact: "voice.yaml"
session-retrospective-notes: "LinkedIn plan for 2026-h2: personal-presence-primary channel, SEK benefit incidental; tagged Reach-primary/Engage-secondary (diverges from the generic social Engage-primary tag and is SEK's closest reach-primary surface). Cadence target 1/week, droppable (first channel to yield under time pressure, protecting the blog engine and the dev-community channels Bluesky/Mastodon). Format slants toward bespoke first-person professional posts with cross-post-with-personal-framing as fallback. Strict capacity check named the bespoke-post cost delta (~30-50 min/wk, ~2-3.5h/month) against a no-slack ~7h/week envelope; resolved via managed flex (blog 3->2/month and LinkedIn frequency as buffers) with recalibration deferred to the review cadence. Time-to-results honest: months, installs near-zero and incidental, judged on presence-feel at the quarterly. Next channel-plan instances to run: --bluesky, --mastodon (dev-community channels, Engage-primary per the generic social tag); Roots/Sage community presence is a candidate instance too. Hand-offs: repurposing ratio and the LinkedIn bespoke-vs-cross-post format decision -> content-system (repurposing-engine, production-workflow, editorial-calendar); the LinkedIn trial recalibration -> first quarterly review."
re-entry-markers: null
```
