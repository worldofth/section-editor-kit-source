# Session: channel-plan--bluesky — wp-component-editor — 2026-h2 — v1

## Narrative

This was the second channel-plan instance of the cycle, settling the always-on plan for Bluesky as `channel-plan --bluesky`. All three Consumes gates were satisfied (Audience hard gate, cx-journey-v1.md and voice.yaml soft gates), and the per-instance re-entry probe confirmed a fresh v1 scoped to bluesky — it never saw the linkedin artefact written earlier in the session. Bluesky diverged from LinkedIn as expected: where LinkedIn was personal-presence-primary and Reach-tagged with an observed relationship base, Bluesky is a dev-community channel whose fit rests on a weaker footing and whose cost is much lower.

The `channel-fit` lens produced the session's defining caveat. Asked where the audience actually spends attention, the subject was honest that the Bluesky/Mastodon choice rests on AI research rather than personal observation — the subject has not personally seen Roots/Sage/"WordPress-as-a-real-platform" conversations happening on Bluesky. That makes Bluesky's channel-fit an assumption, not evidence, and a weaker one than LinkedIn's relationship-based fit. It also carries a mild irony worth naming: the Roots/Sage audience is notably AI-skeptical, so trusting AI research to locate them is exactly the kind of claim that wants validating against real human signal before a cycle's hours are committed. The productive reframe was to treat the early cycle on Bluesky not as content delivery to a known audience but as a fit-finding probe — and, because Bluesky and Mastodon both take the same cross-posted content at low marginal cost, to run the two in parallel as a deliberate, affordable test of which community (if either) actually holds the audience, concentrating effort next cycle on whichever proves real.

The `channel-fit` disconfirmation test surfaced the subject's realistic read on organic-social timing: a new account needs a month or more of consistent posting before traction is even readable, so the plan is to post regardless of early interaction and let traction accrue over time. The subject added a strong tactical instinct — because this is a brand-new account, a bedding-in phase should precede posting: set up the account, curate good people to follow, and interact genuinely on others' posts first, to earn the reciprocity that makes early posts land rather than broadcasting into a void. The session placed that bedding-in in the ~1-month build runway, when marketing is near-zero anyway, turning otherwise-dead runway time into channel groundwork so the accounts are warm by launch. The fit check itself lands at the first quarterly, by which point bedding-in plus a month-plus of posting has generated signal worth judging.

The `cadence-and-format`, `capacity-cost-check`, and `sustainable-floor` lenses ran cleanly with none of the tension LinkedIn hit. Cadence settled at one post per week (Bluesky's third of the 3-posts-per-week social rhythm), above the sustainable floor and habit-forming. Format is a straight cross-post from the reasoning/blog cluster with light per-platform adaptation — one of the cheap cross-post channels the capacity envelope already accounted for, so no bespoke hours and no displacement fight. Bedding-in interactions fold into the 30–60-minute-per-post engagement budget and mostly occur in the free runway.

The `race-stage-tagging` lens confirmed rather than changed the tag. The session raised whether a cold account chasing growth is doing more Reach (discovery via reposts/feeds, follower growth) than Engage this cycle, but the subject declined to re-label: the RACE tag reflects how the posts are structured — the channel's intended role in the funnel — not the account's maturity, and a new account does not change that intent. Bluesky therefore holds the generic dev-community social tag, Engage primary / Reach secondary, consistent with race-structuring, with the early-reach reality of a cold account noted but not driving the label.

The `time-to-results-expectation` lens set the honest window: a month or more of consistent posting before traction is readable, judged over the quarter rather than week to week, with the parallel Bluesky/Mastodon test resolving at the first quarterly.

---

```yaml
questions-deployed:
  - id: audience-already-there
    lens: channel-fit
    user-depth-flag: true
    confidence-on-answer: medium
    follow-up-emerged: "Fit is AI-research-based, not personally observed; unvalidated; reframed as a probe run in parallel with Mastodon"
  - id: channel-fit-disconfirmation
    lens: channel-fit
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "No short-window metric; post consistently a month+ regardless; bedding-in (account setup, curated follows, interactions) first, ideally in the build runway; real check at first quarterly"
  - id: primary-and-secondary-race-stage
    lens: race-stage-tagging
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Engage-primary/Reach-secondary held; tag reflects post-structure intent, not account maturity; early-reach reality noted but not re-labelled"
  - id: cadence-and-format-commitment
    lens: cadence-and-format
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "1/week cross-post after a bedding-in phase; light per-platform adaptation; cheap cross-post channel"
  - id: cadence-against-envelope
    lens: capacity-cost-check
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Cheap cross-post; fits the costed social envelope; bedding-in folds into engagement budget and the free build runway; no displacement fight"
  - id: honest-time-to-results
    lens: time-to-results-expectation
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Month+ consistent posting before traction is readable; judged over the quarter; parallel Bluesky/Mastodon test resolves at first quarterly"
lenses-touched:
  - channel-fit
  - cadence-and-format
  - race-stage-tagging
  - capacity-cost-check
  - time-to-results-expectation
assumption-tags:
  - decision: "Bluesky channel-fit rests on AI research rather than observed audience behaviour and is unvalidated; run as a fit-finding probe in parallel with Mastodon (both cheap cross-post channels), with the keep / concentrate / drop decision deferred to the first quarterly on real engagement signal"
    basis: assumption
    revisit: first-quarterly
provenance-citations:
  - foundation-section: "Audience"
  - discovery-session: "cx-journey-v1.md"
  - brand-artefact: "voice.yaml"
session-retrospective-notes: "Bluesky plan for 2026-h2: dev-community channel, Engage-primary/Reach-secondary (unchanged from the generic social tag; the tag reflects post intent, not account age). Cadence 1/week cross-post, cheap (light adaptation), preceded by a bedding-in phase (account setup, curated follows, genuine interaction on others' posts) placed in the ~1-month build runway so the account is warm by launch. Key caveat: channel-fit rests on AI research, not personal observation, which is a weaker footing than LinkedIn and carries an AI-skeptical-audience irony worth validating against real human signal. Reframed as a fit-finding probe run in parallel with Mastodon (same cross-posted content = affordable two-channel test); post a month+ regardless of early interaction, judge over the quarter, decide keep/concentrate/drop at the first quarterly. Next channel-plan instance: --mastodon (the parallel probe partner; likely mirrors this plan closely). Hand-offs: cross-post repurposing -> content-system (repurposing-engine, editorial-calendar); the parallel Bluesky/Mastodon fit test -> first quarterly review."
re-entry-markers: null
```
